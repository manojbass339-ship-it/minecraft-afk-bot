const express = require('express');
const mineflayer = require('mineflayer');

// 1. Mini Web Server (Required so Render & UptimeRobot stay awake)
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Minecraft AFK Bot is running!'));
app.listen(PORT, () => console.log(`Web server listening on port ${PORT}`));

// 2. Bot Configuration
const BOT_CONFIG = {
  host: 'mighty-forces.mcsh.gg',
  port: 25565,
  username: 'AFK_Guard',
  auth: 'offline'
};

let afkInterval;

function startBot() {
  const bot = mineflayer.createBot(BOT_CONFIG);

  bot.once('spawn', () => {
    console.log(`${BOT_CONFIG.username} joined mighty-forces.mcsh.gg!`);
    // Jump every 30 seconds to prevent AFK detection
    afkInterval = setInterval(() => {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
    }, 30000);
  });

  // Auto-rejoin 15 seconds after a server restart or disconnect
  bot.on('end', (reason) => {
    console.log(`Disconnected (${reason}). Rejoining in 15 seconds...`);
    clearInterval(afkInterval);
    setTimeout(startBot, 15000);
  });

  bot.on('kicked', (reason) => console.log('Kicked:', reason));
  bot.on('error', (err) => console.log('Error:', err.message));
}

startBot();
