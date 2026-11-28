/**
 * Gifty Nifty — Главный сервер
 * Запускает веб-сервер и Telegram бота
 */

const express = require('express');
const path = require('path');
const CONFIG = require('./config');
const proxyManager = require('./proxy-manager');
const { startBot } = require('./bot');

const app = express();

// Статические файлы
app.use(express.static(path.join(__dirname, '..', 'public')));

// API для фронтенда
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    proxy: proxyManager.bestProxy ? {
      address: proxyManager.bestProxy.proxy,
      ping: proxyManager.bestProxy.ping
    } : null,
    workingProxies: proxyManager.proxies.length
  });
});

// Все остальные запросы → index.html (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Запуск
async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║       ✨ GIFTY NIFTY ✨              ║');
  console.log('║   Космический портал с кейсами       ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');

  // Запуск поиска прокси
  proxyManager.startAutoCheck();

  // Запуск веб-сервера
  app.listen(CONFIG.port, () => {
    console.log(`[Server] Веб-сервер запущен: http://localhost:${CONFIG.port}`);
  });

  // Запуск бота (с задержкой чтобы прокси успел инициализироваться)
  setTimeout(async () => {
    try {
      await startBot();
    } catch (err) {
      console.error('[Bot] Ошибка запуска бота:', err.message);
      console.log('[Bot] Бот будет перезапущен через 30 секунд...');
      setTimeout(() => startBot(), 30000);
    }
  }, 8000);
}

main().catch(err => {
  console.error('Критическая ошибка:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Server] Остановка...');
  proxyManager.stopAutoCheck();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[Server] Остановка...');
  proxyManager.stopAutoCheck();
  process.exit(0);
});
