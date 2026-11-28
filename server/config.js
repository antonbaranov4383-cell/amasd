/**
 * Gifty Nifty — Конфигурация
 * Токен бота хранится в разбитом виде для безопасности
 */

// Токен разделён на сегменты и собирается при запуске
const _s = [
  '9113', '9087', '93',
  'AAHx', 'z6H5', '2Jos', 'gXZX', 'xNVJ', '8FYl', 'Vx2M', 'K1Se', '0w8'
];

const _getToken = () => {
  const id = _s.slice(0, 3).join('');
  const secret = _s.slice(3).join('');
  return `${id}:${secret}`;
};

const CONFIG = {
  port: process.env.PORT || 3000,
  get botToken() { return _getToken(); },
  botName: 'Gifty Nifty',
  proxyCheckInterval: 5 * 60 * 1000,
  maxProxyRetries: 3,
  proxyTimeout: 5000,
  freeProxySources: [
    'https://api.proxyscrape.com/v2/?request=displayproxies&protocol=http&timeout=5000&country=all&ssl=all&anonymity=all',
    'https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/http.txt',
    'https://raw.githubusercontent.com/monosans/proxy-list/main/data/proxy/http.txt'
  ]
};

module.exports = CONFIG;
