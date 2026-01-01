const openaiService = require('../services/openaiService');
const analyticsService = require('../services/analyticsService');
const languageService = require('../services/languageService');

// Import user states from button handler
const userStates = {};

const handleWelcomeMessage = (bot) => async (msg) => {
  const chatId = msg.chat.id;
  const userName = msg.from.first_name || "there";
  
  // Get user's language preference
  const userLanguage = await languageService.getUserLanguage(chatId);
  
  // Track user message
  await analyticsService.trackEvent(chatId, 'message_sent', { text: msg.text });
  
  // Handle custom prompt input
  if (userStates[chatId]?.waitingForPrompt && msg.text && !msg.text.startsWith('/')) {
    userStates[chatId].waitingForPrompt = false;
    
    // Show loading message
    const loadingMsg = await bot.sendMessage(chatId, languageService.getText('generating_ideas', userLanguage));
    
    try {
      const customIdeas = await openaiService.generateCustomIdeas(msg.text, 5, userLanguage);
      
      const formattedIdeas = customIdeas.map((idea, index) => `${index + 1}. ${idea}`).join('\n\n');
      const responseMessage = `🎯 Custom Ideas for: "${msg.text}"\n\n${formattedIdeas}\n\n💡 These ideas were generated specifically for your request!`;
      
      await bot.editMessageText(responseMessage, {
        chat_id: chatId,
        message_id: loadingMsg.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: languageService.getText('get_more_ideas', userLanguage), callback_data: "custom_prompt" }],
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
      
      await analyticsService.trackEvent(chatId, 'custom_ideas_generated', { prompt: msg.text });
      
    } catch (error) {
      await bot.editMessageText("❌ Sorry, I couldn't generate ideas for that request. Please try again with a different prompt.", {
        chat_id: chatId,
        message_id: loadingMsg.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: "🔄 Try Again", callback_data: "custom_prompt" }],
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
    }
    return;
  }
  
  // Handle different message types
  if (msg.text === '/start' || msg.text === '/help') {
    const welcomeMessage = languageService.formatText(
      languageService.getText('welcome_title', userLanguage), 
      { name: userName }
    ) + '\n\n' + languageService.getText('welcome_description', userLanguage);

    bot.sendMessage(chatId, welcomeMessage, {
      reply_markup: {
        inline_keyboard: [
          [{ text: languageService.getText('get_started', userLanguage), callback_data: "get_started" }],
        ],
      },
    });
  } else {
    // Handle other text messages
    const helpMessage = `🤖 I'm here to help you generate amazing ideas! 

Use /start to begin or click the button below:`;
    
    bot.sendMessage(chatId, helpMessage, {
      reply_markup: {
        inline_keyboard: [
          [{ text: languageService.getText('get_started', userLanguage), callback_data: "get_started" }],
        ],
      },
    });
  }
};

module.exports = { handleWelcomeMessage };
