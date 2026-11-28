/**
 * Gifty Nifty — Данные (предметы, кейсы, топы)
 */

const ITEMS = [
  { id: 'shard', name: 'Звёздный осколок', emoji: '💎', rarity: 'common', price: 15 },
  { id: 'crystal', name: 'Лунный кристалл', emoji: '🔮', rarity: 'rare', price: 45 },
  { id: 'tail', name: 'Хвост кометы', emoji: '☄️', rarity: 'rare', price: 50 },
  { id: 'ring', name: 'Кольцо Сатурна', emoji: '💫', rarity: 'rare', price: 55 },
  { id: 'plasma', name: 'Плазма-сфера', emoji: '🔵', rarity: 'epic', price: 120 },
  { id: 'lotus', name: 'Чёрный лотос', emoji: '🪷', rarity: 'epic', price: 140 },
  { id: 'heart', name: 'Сердце туманности', emoji: '💜', rarity: 'epic', price: 150 },
  { id: 'crown', name: 'Корона сверхновой', emoji: '👑', rarity: 'legend', price: 350 },
  { id: 'meteor', name: 'Осколок метеорита', emoji: '🪨', rarity: 'common', price: 10 },
  { id: 'beetle', name: 'Небесный жук', emoji: '🪲', rarity: 'rare', price: 40 },
  { id: 'pulsar', name: 'Пульсар', emoji: '💠', rarity: 'epic', price: 130 },
  { id: 'cat', name: 'Квантовый кот', emoji: '🐱', rarity: 'mythic', price: 800 },
  { id: 'orbit', name: 'Золотая орбита', emoji: '🟡', rarity: 'legend', price: 300 },
  { id: 'prism', name: 'Призма затмения', emoji: '🌈', rarity: 'epic', price: 160 },
  { id: 'disk', name: 'Диск галактики', emoji: '🌀', rarity: 'legend', price: 400 },
  { id: 'spark', name: 'Искра Big Bang', emoji: '⚡', rarity: 'epic', price: 170 },
  { id: 'ice', name: 'Ледяная комета', emoji: '🧊', rarity: 'rare', price: 60 },
  { id: 'phoenix', name: 'Феникс созвездия', emoji: '🦅', rarity: 'legend', price: 450 },
  { id: 'dragon', name: 'Космический дракон', emoji: '🐉', rarity: 'mythic', price: 1000 },
  { id: 'infinity', name: 'Бесконечность', emoji: '♾️', rarity: 'mythic', price: 1200 },
  { id: 'dust', name: 'Пыль кометы', emoji: '✨', rarity: 'common', price: 8 },
  { id: 'darkmatter', name: 'Тёмная материя', emoji: '⚫', rarity: 'mythic', price: 900 },
  { id: 'galaxyheart', name: 'Сердце галактики', emoji: '💖', rarity: 'mythic', price: 1500 }
];

const RARITY_NAMES = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпик',
  legend: 'Легенда',
  mythic: 'Мифик'
};

const RARITY_COLORS = {
  common: '#8fa3c8',
  rare: '#35c8f5',
  epic: '#7c5cff',
  legend: '#ffc24b',
  mythic: '#ff5c8a'
};

const CASES = [
  {
    id: 'dust',
    name: 'Звёздная пыль',
    emoji: '🌌',
    price: 0,
    free: true,
    items: [
      { itemId: 'dust', chance: 50 },
      { itemId: 'shard', chance: 30 },
      { itemId: 'meteor', chance: 15 },
      { itemId: 'crystal', chance: 5 }
    ]
  },
  {
    id: 'asteroid',
    name: 'Астероид',
    emoji: '☄️',
    price: 50,
    items: [
      { itemId: 'meteor', chance: 35 },
      { itemId: 'dust', chance: 20 },
      { itemId: 'beetle', chance: 20 },
      { itemId: 'tail', chance: 15 },
      { itemId: 'crystal', chance: 8 },
      { itemId: 'ice', chance: 2 }
    ]
  },
  {
    id: 'nebula',
    name: 'Туманность',
    emoji: '🌀',
    price: 150,
    items: [
      { itemId: 'tail', chance: 25 },
      { itemId: 'ring', chance: 20 },
      { itemId: 'ice', chance: 18 },
      { itemId: 'plasma', chance: 15 },
      { itemId: 'heart', chance: 12 },
      { itemId: 'pulsar', chance: 7 },
      { itemId: 'crown', chance: 3 }
    ]
  },
  {
    id: 'supernova',
    name: 'Сверхновая',
    emoji: '💥',
    price: 400,
    items: [
      { itemId: 'plasma', chance: 22 },
      { itemId: 'heart', chance: 18 },
      { itemId: 'spark', chance: 18 },
      { itemId: 'prism', chance: 17 },
      { itemId: 'pulsar', chance: 12 },
      { itemId: 'orbit', chance: 8 },
      { itemId: 'crown', chance: 4 },
      { itemId: 'disk', chance: 1 }
    ]
  },
  {
    id: 'blackhole',
    name: 'Чёрная дыра',
    emoji: '🕳️',
    price: 900,
    items: [
      { itemId: 'crown', chance: 25 },
      { itemId: 'orbit', chance: 20 },
      { itemId: 'disk', chance: 18 },
      { itemId: 'phoenix', chance: 15 },
      { itemId: 'spark', chance: 10 },
      { itemId: 'cat', chance: 7 },
      { itemId: 'darkmatter', chance: 4 },
      { itemId: 'dragon', chance: 1 }
    ]
  },
  {
    id: 'galaxy',
    name: 'Галактика',
    emoji: '🌠',
    price: 2000,
    items: [
      { itemId: 'disk', chance: 22 },
      { itemId: 'phoenix', chance: 20 },
      { itemId: 'crown', chance: 15 },
      { itemId: 'cat', chance: 14 },
      { itemId: 'darkmatter', chance: 12 },
      { itemId: 'dragon', chance: 10 },
      { itemId: 'infinity', chance: 5 },
      { itemId: 'galaxyheart', chance: 2 }
    ]
  }
];

const BOT_NAMES = [
  'StarHunter', 'CosmoWolf', 'NebulaKid', 'AstroFox', 'LunarBear',
  'VoidRunner', 'PlasmaKid', 'MeteorGirl', 'NovaStrike', 'GalaxyOwl',
  'QuantumCat', 'DarkPulsar', 'IceComet', 'SolarFlare', 'OrbitKing',
  'CosmicDust', 'StardustX', 'MoonWalker', 'VoidMaster', 'NeonStar'
];

const TOP_PLAYERS = [
  { name: 'CosmicDust', profit: 12450, favCase: 'Галактика' },
  { name: 'StarHunter', profit: 9870, favCase: 'Чёрная дыра' },
  { name: 'NebulaKid', profit: 8340, favCase: 'Сверхновая' },
  { name: 'VoidRunner', profit: 7120, favCase: 'Туманность' },
  { name: 'PlasmaKid', profit: 5890, favCase: 'Сверхновая' },
  { name: 'AstroFox', profit: 4560, favCase: 'Чёрная дыра' },
  { name: 'LunarBear', profit: 3980, favCase: 'Туманность' },
  { name: 'NovaStrike', profit: 3210, favCase: 'Астероид' },
  { name: 'MeteorGirl', profit: 2740, favCase: 'Сверхновая' },
  { name: 'GalaxyOwl', profit: 2100, favCase: 'Галактика' }
];
