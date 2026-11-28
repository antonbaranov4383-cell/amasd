/**
 * Gifty Nifty — Менеджер прокси
 * Автоматически находит рабочие бесплатные прокси с наименьшим пингом
 */

const http = require('http');
const https = require('https');
const { HttpsProxyAgent } = require('https-proxy-agent');
const CONFIG = require('./config');

class ProxyManager {
  constructor() {
    this.proxies = [];
    this.bestProxy = null;
    this.checkInterval = null;
    this.isChecking = false;
  }

  /**
   * Загрузка списка бесплатных прокси из нескольких источников
   */
  async fetchProxyList() {
    const allProxies = new Set();

    for (const source of CONFIG.freeProxySources) {
      try {
        const proxies = await this._fetchFromSource(source);
        proxies.forEach(p => allProxies.add(p));
        console.log(`[Proxy] Загружено ${proxies.length} прокси из ${source.substring(0, 50)}...`);
      } catch (err) {
        console.log(`[Proxy] Ошибка загрузки из источника: ${err.message}`);
      }
    }

    const proxyArray = Array.from(allProxies);
    console.log(`[Proxy] Всего уникальных прокси: ${proxyArray.length}`);
    return proxyArray.slice(0, 50); // Берём максимум 50 для проверки
  }

  _fetchFromSource(url) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Timeout')), 10000);
      
      const client = url.startsWith('https') ? https : http;
      const req = client.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          clearTimeout(timeout);
          const proxies = data
            .split('\n')
            .map(line => line.trim())
            .filter(line => /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{2,5}$/.test(line));
          resolve(proxies);
        });
      });
      
      req.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
      
      req.setTimeout(10000, () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });
    });
  }

  /**
   * Проверка одного прокси — измеряем пинг
   */
  async checkProxy(proxy) {
    return new Promise((resolve) => {
      const [host, port] = proxy.split(':');
      const startTime = Date.now();
      const timeout = setTimeout(() => {
        resolve({ proxy, ping: Infinity, working: false });
      }, CONFIG.proxyTimeout);

      try {
        const agent = new HttpsProxyAgent(`http://${proxy}`);
        
        const req = https.get('https://api.telegram.org', { agent, timeout: CONFIG.proxyTimeout }, (res) => {
          clearTimeout(timeout);
          const ping = Date.now() - startTime;
          res.resume();
          resolve({ proxy, ping, working: res.statusCode < 500 });
        });

        req.on('error', () => {
          clearTimeout(timeout);
          resolve({ proxy, ping: Infinity, working: false });
        });

        req.setTimeout(CONFIG.proxyTimeout, () => {
          clearTimeout(timeout);
          req.destroy();
          resolve({ proxy, ping: Infinity, working: false });
        });
      } catch (err) {
        clearTimeout(timeout);
        resolve({ proxy, ping: Infinity, working: false });
      }
    });
  }

  /**
   * Массовая проверка прокси — находим лучший (минимальный пинг)
   */
  async findBestProxy() {
    if (this.isChecking) return this.bestProxy;
    this.isChecking = true;

    console.log('[Proxy] Начинаю поиск лучшего прокси...');
    
    try {
      const proxyList = await this.fetchProxyList();
      
      if (proxyList.length === 0) {
        console.log('[Proxy] Не удалось загрузить прокси. Работаем без прокси.');
        this.isChecking = false;
        return null;
      }

      // Проверяем прокси батчами по 10
      const batchSize = 10;
      const results = [];

      for (let i = 0; i < proxyList.length; i += batchSize) {
        const batch = proxyList.slice(i, i + batchSize);
        const batchResults = await Promise.all(batch.map(p => this.checkProxy(p)));
        results.push(...batchResults);
        
        const working = batchResults.filter(r => r.working);
        if (working.length > 0) {
          console.log(`[Proxy] Батч ${Math.floor(i/batchSize)+1}: найдено ${working.length} рабочих`);
        }
      }

      // Фильтруем рабочие и сортируем по пингу
      const workingProxies = results
        .filter(r => r.working && r.ping < Infinity)
        .sort((a, b) => a.ping - b.ping);

      this.proxies = workingProxies;

      if (workingProxies.length > 0) {
        this.bestProxy = workingProxies[0];
        console.log(`[Proxy] Лучший прокси: ${this.bestProxy.proxy} (пинг: ${this.bestProxy.ping}ms)`);
        console.log(`[Proxy] Всего рабочих прокси: ${workingProxies.length}`);
      } else {
        console.log('[Proxy] Не найдено рабочих прокси. Работаем напрямую.');
        this.bestProxy = null;
      }
    } catch (err) {
      console.error('[Proxy] Ошибка при поиске прокси:', err.message);
    }

    this.isChecking = false;
    return this.bestProxy;
  }

  /**
   * Получить HTTP-агент для текущего лучшего прокси
   */
  getAgent() {
    if (!this.bestProxy) return null;
    return new HttpsProxyAgent(`http://${this.bestProxy.proxy}`);
  }

  /**
   * Запустить периодическую проверку прокси
   */
  startAutoCheck() {
    console.log('[Proxy] Запуск автоматической проверки прокси...');
    
    // Первая проверка сразу
    this.findBestProxy().then(() => {
      // Затем по интервалу
      this.checkInterval = setInterval(() => {
        this.findBestProxy();
      }, CONFIG.proxyCheckInterval);
    });
  }

  /**
   * Остановить проверку
   */
  stopAutoCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  /**
   * Переключиться на следующий прокси (если текущий перестал работать)
   */
  switchToNextProxy() {
    if (this.proxies.length <= 1) {
      console.log('[Proxy] Нет альтернативных прокси, запускаю полную проверку...');
      return this.findBestProxy();
    }

    // Удаляем текущий и берём следующий
    this.proxies.shift();
    this.bestProxy = this.proxies[0];
    console.log(`[Proxy] Переключение на: ${this.bestProxy.proxy} (пинг: ${this.bestProxy.ping}ms)`);
    return Promise.resolve(this.bestProxy);
  }
}

module.exports = new ProxyManager();
