/**
 * Gifty Nifty — Telegram Bot (без зависимостей)
 * Прямые HTTP запросы к Telegram API
 */

const https = require('https');
const CONFIG = require('./config');

let updateOffset = 0;
let isPolling = false;

/**
 * HTTP запрос к Telegram API
 */
function telegramRequest(method, params = {}) {
  return new Promise((resolve, reject) => {
    const url = `https://api.telegram.org/bot${CONFIG.botToken}/${method}`;
    const postData = JSON.stringify(params);

    const options = {
      hostname: 'api.telegram.org',
      path: `/bot${CONFIG.botToken}/${method}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.ok) {
            resolve(result.result);
          } else {
            reject(new Error(result.description || 'API error'));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Отправить сообщение
 */
function sendMessage(chatId, text, options = {}) {
  return telegramRequest('sendMessage', {
    chat_id: chatId,
    text: text,
    parse_mode: 'Markdown',
    ...options
  });
}

/**
 * Обработка команд
 */
async function handleMessage(message) {
  const chatId = message.chat.id;
  const text = message.text || '';

  if (text === '/start') {
    const welcome = `
🌟 *Gifty Nifty* 🌟

Добро пожаловать в космический мир подарков!

🎁 Открывай кейсы и лови звёзды
🎮 Играй в мини-игры
⬆️ Улучшай предметы
🏆 Собирай коллекцию

✦ Твой стартовый баланс: 1000 звёзд

Выбери действие:`;

    await sendMessage(chatId, welcome, {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎁 Открыть кейс', callback_data: 'cases' }],
          [{ text: '🎮 Игры', callback_data: 'games' }],
          [{ text: '🌐 Открыть сайт', url: 'http://localhost:3000' }]
        ]
      }
    });
  } else if (text === '/proxystatus') {
    await sendMessage(chatId, '🌐 Бот работает напрямую (без прокси)');
  }
}

/**
 * Обработка callback кнопок
 */
async function handleCallback(query) {
  const chatId = query.message.chat.id;
  const data = query.data;

  try {
    await telegramRequest('answerCallbackQuery', { callback_query_id: query.id });

    if (data === 'cases') {
      await sendMessage(chatId, '🎁 *Выбери кейс:*\n\nНа сайте: http://localhost:3000#cases');
    } else if (data === 'games') {
      await sendMessage(chatId, '🎮 *Мини-игры:*\n\nИграй на сайте: http://localhost:3000#games');
    }
  } catch (err) {
    console.error('[Bot] Callback error:', err.message);
  }
}

/**
 * Polling обновлений
 */
async function poll() {
  if (!isPolling) return;

  try {
    const updates = await telegramRequest('getUpdates', {
      offset: updateOffset,
      timeout: 30
    });

    for (const update of updates) {
      updateOffset = update.update_id + 1;

      if (update.message) {
        await handleMessage(update.message);
      } else if (update.callback_query) {
        await handleCallback(update.callback_query);
      }
    }
  } catch (err) {
    console.error('[Bot] Polling error:', err.message);
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  poll();
}

/**
 * Запуск бота
 */
async function startBot() {
  console.log('[Bot] Starting...');
  isPolling = true;
  poll();
  console.log('[Bot] Started ✓');
}

/**
 * Остановка бота
 */
function stopBot() {
  isPolling = false;
}

module.exports = { startBot, stopBot };
