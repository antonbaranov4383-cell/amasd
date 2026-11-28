/**
 * Gifty Nifty — Telegram Bot
 * Работает через прокси с автоматической проверкой
 */

const TelegramBot = require('node-telegram-bot-api');
const CONFIG = require('./config');
const proxyManager = require('./proxy-manager');

let bot = null;
let restartTimeout = null;

/**
 * Создание экземпляра бота с прокси или без
 */
function createBot() {
  const agent = proxyManager.getAgent();
  const options = { polling: true };
  
  if (agent) {
    options.request = { agent: agent };
    console.log(`[Bot] Запуск через прокси: ${proxyManager.bestProxy.proxy}`);
  } else {
    console.log('[Bot] Запуск без прокси (прямое подключение)');
  }

  const newBot = new TelegramBot(CONFIG.botToken, options);
  
  newBot.on('polling_error', async (err) => {
    console.error('[Bot] Ошибка polling:', err.message || err.code);
    
    // При ошибке — пробуем сменить прокси
    if (proxyManager.bestProxy) {
      console.log('[Bot] Переключаю прокси...');
      await proxyManager.switchToNextProxy();
      restartBot();
    }
  });

  return newBot;
}

/**
 * Перезапуск бота
 */
function restartBot() {
  if (restartTimeout) clearTimeout(restartTimeout);
  
  restartTimeout = setTimeout(async () => {
    console.log('[Bot] Перезапуск...');
    if (bot) {
      try {
        bot.stopPolling();
        bot.removeAllListeners();
      } catch (e) {}
    }
    bot = createBot();
    setupHandlers(bot);
  }, 3000);
}

/**
 * Обработчики команд бота
 */
function setupHandlers(bot) {
  // Стартовая команда
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const welcome = `
🌟 *Gifty Nifty* 🌟

Добро пожаловать в космический мир подарков!

🎁 Открывай кейсы и лови звёзды
🎮 Играй в мини-игры
⬆️ Улучшай предметы
🏆 Собирай коллекцию

✦ Твой стартовый баланс: 1000 звёзд

Выбери действие:
    `;

    bot.sendMessage(chatId, welcome, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎁 Открыть кейс', callback_data: 'cases' }],
          [{ text: '🎮 Игры', callback_data: 'games' }],
          [{ text: '⬆️ Апгрейд', callback_data: 'upgrade' }],
          [{ text: '🎁 Ежедневный бонус', callback_data: 'bonus' }],
          [{ text: '🌐 Открыть сайт', url: 'http://localhost:3000' }]
        ]
      }
    });
  });

  // Обработка callback-кнопок
  bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;

    switch (data) {
      case 'cases':
        showCases(chatId);
        break;
      case 'games':
        showGames(chatId);
        break;
      case 'upgrade':
        showUpgrade(chatId);
        break;
      case 'bonus':
        giveBonus(chatId, query.from.username || 'Игрок');
        break;
      default:
        if (data.startsWith('case_')) {
          openCase(chatId, data.replace('case_', ''));
        }
        break;
    }

    bot.answerCallbackQuery(query.id).catch(() => {});
  });

  // Команда статуса прокси
  bot.onText(/\/proxystatus/, (msg) => {
    const chatId = msg.chat.id;
    if (proxyManager.bestProxy) {
      bot.sendMessage(chatId, 
        `🔗 Прокси: ${proxyManager.bestProxy.proxy}\n` +
        `📡 Пинг: ${proxyManager.bestProxy.ping}ms\n` +
        `✅ Рабочих прокси: ${proxyManager.proxies.length}`
      );
    } else {
      bot.sendMessage(chatId, '🌐 Работаю без прокси (прямое подключение)');
    }
  });

  console.log('[Bot] Обработчики установлены ✓');
}

/**
 * Показать список кейсов
 */
function showCases(chatId) {
  const cases = [
    { id: 'dust', name: '🌌 Звёздная пыль', price: 0, label: 'Бесплатно' },
    { id: 'asteroid', name: '☄️ Астероид', price: 50, label: '50 ✦' },
    { id: 'nebula', name: '🌀 Туманность', price: 150, label: '150 ✦' },
    { id: 'supernova', name: '💥 Сверхновая', price: 400, label: '400 ✦' },
    { id: 'blackhole', name: '🕳️ Чёрная дыра', price: 900, label: '900 ✦' },
    { id: 'galaxy', name: '🌌 Галактика', price: 2000, label: '2000 ✦' }
  ];

  const keyboard = cases.map(c => [
    { text: `${c.name} — ${c.label}`, callback_data: `case_${c.id}` }
  ]);

  bot.sendMessage(chatId, '🎁 *Выбери кейс:*\n\nКаждый кейс содержит предметы разной редкости!', {
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: keyboard }
  });
}

/**
 * Открыть кейс
 */
function openCase(chatId, caseId) {
  const caseItems = {
    dust: [
      { name: 'Звёздный осколок', emoji: '💎', rarity: 'Обычный' },
      { name: 'Лунный кристалл', emoji: '🔮', rarity: 'Редкий' },
      { name: 'Пыль кометы', emoji: '✨', rarity: 'Обычный' }
    ],
    asteroid: [
      { name: 'Осколок метеорита', emoji: '🪨', rarity: 'Обычный' },
      { name: 'Хвост кометы', emoji: '☄️', rarity: 'Редкий' },
      { name: 'Плазма-сфера', emoji: '🔵', rarity: 'Эпик' },
      { name: 'Небесный жук', emoji: '🪲', rarity: 'Редкий' }
    ],
    nebula: [
      { name: 'Сердце туманности', emoji: '💜', rarity: 'Эпик' },
      { name: 'Кольцо Сатурна', emoji: '💫', rarity: 'Редкий' },
      { name: 'Пульсар', emoji: '💠', rarity: 'Эпик' },
      { name: 'Ледяная комета', emoji: '🧊', rarity: 'Редкий' }
    ],
    supernova: [
      { name: 'Корона сверхновой', emoji: '👑', rarity: 'Легенда' },
      { name: 'Искра Big Bang', emoji: '⚡', rarity: 'Эпик' },
      { name: 'Призма затмения', emoji: '🌈', rarity: 'Эпик' },
      { name: 'Золотая орбита', emoji: '🟡', rarity: 'Легенда' }
    ],
    blackhole: [
      { name: 'Диск галактики', emoji: '🌀', rarity: 'Легенда' },
      { name: 'Квантовый кот', emoji: '🐱', rarity: 'Мифик' },
      { name: 'Феникс созвездия', emoji: '🦅', rarity: 'Легенда' },
      { name: 'Тёмная материя', emoji: '⚫', rarity: 'Мифик' }
    ],
    galaxy: [
      { name: 'Сердце галактики', emoji: '💖', rarity: 'Мифик' },
      { name: 'Бесконечность', emoji: '♾️', rarity: 'Мифик' },
      { name: 'Корона сверхновой', emoji: '👑', rarity: 'Легенда' },
      { name: 'Космический дракон', emoji: '🐉', rarity: 'Мифик' }
    ]
  };

  const items = caseItems[caseId];
  if (!items) {
    bot.sendMessage(chatId, '❌ Кейс не найден');
    return;
  }

  // Случайный предмет
  const item = items[Math.floor(Math.random() * items.length)];
  
  const rarityColors = {
    'Обычный': '⬜',
    'Редкий': '🟦',
    'Эпик': '🟪',
    'Легенда': '🟨',
    'Мифик': '🟥'
  };

  bot.sendMessage(chatId, 
    `🎁 *Кейс открыт!*\n\n` +
    `${rarityColors[item.rarity]} Редкость: *${item.rarity}*\n` +
    `${item.emoji} *${item.name}*\n\n` +
    `Предмет добавлен в инвентарь! ✨`,
    { parse_mode: 'Markdown' }
  );
}

/**
 * Показать игры
 */
function showGames(chatId) {
  bot.sendMessage(chatId, '🎮 *Мини-игры:*\n\nИграй и зарабатывай звёзды!', {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: '☄️ Комета (Краш)', callback_data: 'game_crash' }],
        [{ text: '⭐ Созвездие (Мины)', callback_data: 'game_mines' }],
        [{ text: '⚔️ Дуэль', callback_data: 'game_duel' }],
        [{ text: '🔙 Назад', callback_data: 'cases' }]
      ]
    }
  });
}

/**
 * Показать апгрейд
 */
function showUpgrade(chatId) {
  bot.sendMessage(chatId, 
    '⬆️ *Спутник — Апгрейд*\n\n' +
    'Выбери предмет из инвентаря и попробуй улучшить его!\n' +
    'Чем дороже цель — тем меньше шанс.\n\n' +
    '🎯 Апгрейд доступен на сайте: http://localhost:3000',
    { parse_mode: 'Markdown' }
  );
}

/**
 * Выдать ежедневный бонус
 */
function giveBonus(chatId, username) {
  const bonusAmount = Math.floor(Math.random() * 450) + 50; // 50-500
  
  bot.sendMessage(chatId, 
    `🎁 *Ежедневный бонус!*\n\n` +
    `Ты получил *+${bonusAmount} ✦* звёзд!\n\n` +
    `Возвращайся через 24 часа за новым бонусом 🌟`,
    { parse_mode: 'Markdown' }
  );
}

/**
 * Запуск бота
 */
async function startBot() {
  console.log('[Bot] Инициализация...');
  
  // Ждём пока прокси-менеджер найдёт лучший прокси
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  bot = createBot();
  setupHandlers(bot);
  
  console.log('[Bot] Бот запущен ✓');
  return bot;
}

/**
 * Остановка бота
 */
function stopBot() {
  if (bot) {
    bot.stopPolling();
    bot.removeAllListeners();
  }
  proxyManager.stopAutoCheck();
}

module.exports = { startBot, stopBot };
