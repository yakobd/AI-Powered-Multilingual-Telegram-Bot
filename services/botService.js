const telegramBot = require("node-telegram-bot-api");

const createBot = (token) => {
  if (!token) {
    throw new Error("Telegram bot token is required");
  }

  const bot = new telegramBot(token, { 
    polling: {
      interval: 300,
      autoStart: true,
      params: {
        timeout: 10
      }
    }
  });

  // Error handling for polling
  bot.on('polling_error', (error) => {
    console.error('Polling error:', error.message);
  });

  // Error handling for webhook
  bot.on('webhook_error', (error) => {
    console.error('Webhook error:', error.message);
  });

  // General error handling
  bot.on('error', (error) => {
    console.error('Bot error:', error.message);
  });

  console.log('✅ Telegram bot initialized successfully');
  return bot;
};

module.exports = { createBot };
