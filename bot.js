const mineflayer = require('mineflayer');
const { Client: DiscordClient, GatewayIntentBits } = require('discord.js');
const Vec3 = require('vec3');

// Настройки Minecraft бота
const botOptions = {
  host: 'HOST',       // IP сервера, например 'localhost' или 'play.example.com'
  port: 28905,        // Порт сервера
  username: 'NICK',  // Ник бота
  auth: 'offline'     // 'offline' или 'microsoft'
};

// Настройки Discord
const DISCORD_TOKEN = 'DISCORD_TOKEN';  // Token Discord бота
const DISCORD_USER_ID = 'DISCORD_ID';  // Твой user ID для DM
const DETECTION_RADIUS = 50;  // Радиус обнаружения игроков в блоках

// Создаём Mineflayer бота
const bot = mineflayer.createBot(botOptions);

// Создаём Discord клиента
const discordClient = new DiscordClient({ intents: [GatewayIntentBits.DirectMessages] });
discordClient.login(DISCORD_TOKEN);

// Когда Discord клиент готов, логируем
discordClient.once('ready', () => {
  console.log(`Discord бот ${discordClient.user.tag} готов.`);
});

// Функция для отправки DM в Discord
async function sendToDiscord(message) {
  try {
    const user = await discordClient.users.fetch(DISCORD_USER_ID);
    await user.send(message);
    console.log(`Отправлено в DM: ${message}`);
  } catch (error) {
    console.error('Ошибка отправки в Discord:', error);
  }
}

// Когда бот заспавнится в мире
bot.once('spawn', () => {
  console.log(`Бот ${bot.username} заспавнился на сервере.`);
  
  // Периодическая проверка ближайших игроков (каждые 5 секунд)
  setInterval(() => {
    checkNearbyPlayers();
  }, 5000);
});

// Функция для проверки ближайших игроков
function checkNearbyPlayers() {
  const nearbyPlayers = [];
  
  // Проходим по всем известным сущностям
  for (const entityId in bot.entities) {
    const entity = bot.entities[entityId];
    
    // Проверяем, что это игрок, не сам бот и в радиусе
    if (entity.type === 'player' && 
        entity.username !== bot.username && 
        entity.position.distanceTo(bot.entity.position) <= DETECTION_RADIUS) {
      
      const time = new Date().toLocaleString();  // Время обнаружения
      const coords = entity.position;  // Координаты (Vec3)
      
      nearbyPlayers.push({
        username: entity.username,
        time: time,
        x: Math.floor(coords.x),
        y: Math.floor(coords.y),
        z: Math.floor(coords.z)
      });
    }
  }
  
  // Если нашли игроков, отправляем в Discord
  if (nearbyPlayers.length > 0) {
    nearbyPlayers.forEach(player => {
      const message = `Обнаружен игрок: ${player.username}\nВремя: ${player.time}\nКоординаты: X=${player.x}, Y=${player.y}, Z=${player.z}`;
      sendToDiscord(message);
    });
  } else {
    console.log('Нет ближайших игроков.');
  }
}

// Обработка ошибок и отключений
bot.on('error', (err) => console.error('Ошибка Minecraft бота:', err));
bot.on('end', () => {
  console.log('Бот отключился от сервера. Переподключение через 10 сек...');
  setTimeout(() => mineflayer.createBot(botOptions), 10000);  // Автореконнект
});





//MTQyOTM0MTM3NzIyMDg0MTU2NA.GWXnzK.-QZfMJj5jOtvzTZU0S_e8RXe57lxcMpYy6wnGc 28905 982991573568589874