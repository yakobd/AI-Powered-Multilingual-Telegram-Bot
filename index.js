require("dotenv").config();

const { createBot } = require("./services/botService");
const { handleWelcomeMessage } = require("./handlers/welcomeMessageHandler");
const { handleButton } = require("./handlers/buttonsHandler");

// Validate environment variables
const Token = process.env.TELEGRAM_TOKEN;
if (!Token) {
  console.error("❌ Error: TELEGRAM_TOKEN is not set in environment variables");
  process.exit(1);
}

// Check OpenAI API key
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
  console.log("⚠️  OpenAI API key not configured. Bot will use fallback ideas only.");
} else {
  console.log("✅ OpenAI API key configured. AI-generated ideas will be available.");
}

try {
  // Initialize bot
  console.log("🔄 Initializing Telegram bot...");
  const bot = createBot(Token);

  // Set up event handlers
  console.log("🔄 Setting up event handlers...");
  bot.on("message", handleWelcomeMessage(bot));
  bot.on("callback_query", handleButton(bot));

  // Graceful shutdown handling
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down bot gracefully...');
    bot.stopPolling();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down bot gracefully...');
    bot.stopPolling();
    process.exit(0);
  });

  console.log("🚀 AI Idea Generator Bot is running successfully!");
  console.log("📱 Users can now interact with the bot on Telegram");
  console.log("💡 Bot supports both AI-generated and curated ideas");
  
} catch (error) {
  console.error("❌ Failed to start bot:", error.message);
  process.exit(1);
}
