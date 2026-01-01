# AI-Powered Telegram Idea Generator Bot

A sophisticated Telegram bot that generates creative ideas across multiple categories including topics, blog posts, social media content, captions, and startup concepts. Now supports **Amharic language** for Ethiopian users!

## 🚀 Features

- **Multiple Idea Categories**: Generate ideas for various purposes
  - 💡 General topics (Technology, Business, Health, Education, Entertainment)
  - 📝 Blog posts (Tech innovations, Startup strategies, Wellness tips, etc.)
  - 📱 Social media content (Viral trends, Engagement tips, Content ideas)
  - ✍️ Social media captions (Inspirational, Humorous, Promotional, etc.)
  - 🚀 Startup ideas (Tech startups, E-commerce, SaaS, Mobile apps, AI solutions)

- **🌐 Multi-Language Support**: 
  - 🇺🇸 English (Default)
  - 🇪🇹 አማርኛ (Amharic) - Full interface translation
  - Language preferences are saved per user
  - AI-generated ideas in user's preferred language

- **🤖 AI-Powered Ideas**: Integration with OpenAI for dynamic, creative idea generation
- **💾 Save & Organize**: Save your favorite ideas for later reference
- **📊 Personal Statistics**: Track your usage and favorite categories
- **🎯 Custom Ideas**: Describe what you need and get personalized suggestions
- **Interactive Navigation**: Easy-to-use button interface
- **Detailed Explanations**: Click any idea number to get comprehensive breakdown
- **Error Handling**: Robust error handling and graceful degradation

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Telegram Bot Token (from @BotFather)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd ai-powered-telegram-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the root directory
   - Add your Telegram bot token and OpenAI API key:
   ```
   TELEGRAM_TOKEN=your_bot_token_here
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   - **Note**: OpenAI API key is optional. Without it, the bot will use curated fallback ideas.

4. **Start the bot**
   ```bash
   npm start
   ```

## 🏗️ Project Structure

```
├── handlers/
│   ├── buttonsHandler.js      # Handles button interactions and idea generation
│   └── welcomeMessageHandler.js # Handles welcome messages and commands
├── services/
│   ├── botService.js          # Bot initialization and configuration
│   ├── languageService.js     # Multi-language support and translations
│   ├── openAIService.js       # AI-powered idea generation
│   ├── storageService.js      # Save/retrieve user ideas and preferences
│   └── analyticsService.js    # User statistics and analytics
├── data/                      # User data storage (auto-created)
├── .env                       # Environment variables (not in repo)
├── index.js                   # Main application entry point
├── package.json               # Project dependencies and scripts
└── README.md                  # This file
```

## 🎯 How It Works

### User Flow
1. User starts the bot with `/start` command
2. Bot displays welcome message in user's preferred language (defaults to English)
3. User can change language by clicking "🌐 Language" button
4. User selects a main category (Topics, Blog Posts, Social Media, etc.)
5. User selects a subcategory for more specific ideas
6. Bot generates and displays 5 ideas (AI-generated or curated) with action buttons
7. User can:
   - Click "1️⃣ Explain" through "5️⃣ Explain" for detailed business analysis
   - Click "💾 Save" buttons to save favorite ideas
   - Click "🔄 Get More Ideas" for completely new ideas
   - Click "🔀 Regenerate" to regenerate the current set
   - View saved ideas and personal statistics
   - Generate custom ideas by describing their needs

### Language Support
The bot automatically detects and saves user language preferences:
- **English**: Full interface and AI-generated ideas
- **Amharic (አማርኛ)**: Complete translation including:
  - All menu buttons and navigation
  - System messages and notifications
  - AI-generated ideas (when OpenAI is configured)
  - User statistics and saved ideas interface

### Code Architecture

**handlers/buttonsHandler.js**
- Contains the idea database organized by categories
- Handles all button interactions and callback queries
- Implements random idea selection and formatting
- Manages navigation between categories and subcategories

**handlers/welcomeMessageHandler.js**
- Processes welcome messages and commands
- Handles `/start` and `/help` commands
- Provides user-friendly introduction to the bot

**services/botService.js**
- Initializes the Telegram bot with proper configuration
- Sets up error handling for polling and webhooks
- Configures bot settings for optimal performance

**services/languageService.js**
- Manages multi-language support and translations
- Stores and retrieves user language preferences
- Provides text formatting with placeholder replacement
- Supports English and Amharic languages

**services/openAIService.js**
- Integrates with OpenAI API for dynamic idea generation
- Supports language-aware AI responses
- Provides comprehensive business analysis for ideas
- Falls back to curated ideas when API is unavailable

**services/storageService.js**
- Handles saving and retrieving user ideas
- Manages user statistics and preferences
- Provides data persistence across bot restarts

**services/analyticsService.js**
- Tracks user interactions and usage patterns
- Provides insights into popular categories
- Supports user statistics dashboard

**index.js**
- Main application entry point
- Sets up event listeners for messages and callback queries
- Implements graceful shutdown handling
- Validates environment variables

## 🔧 Customization

### Adding New Ideas
To add new ideas to any category, edit `handlers/buttonsHandler.js`:

1. Find the `ideaDatabase` object
2. Locate the appropriate category (e.g., `technology`, `business`, etc.)
3. Add new ideas to the array:

```javascript
technology: [
  "Your new tech idea here",
  "Another innovative concept",
  // ... existing ideas
],
```

### Adding New Categories
To add a completely new category:

1. **Add to main categories** in `mainCategories` array
2. **Add subcategories** in `subCategories` object
3. **Add ideas** in `ideaDatabase` object
4. **Update callback handling** in the `handleButton` function

### Modifying Bot Behavior
- **Change number of ideas**: Modify the `count` parameter in `getRandomIdeas()`
- **Customize messages**: Edit the message templates in `formatIdeasMessage()`
- **Add new commands**: Extend the `handleWelcomeMessage()` function

## 🚨 Error Handling

The bot includes comprehensive error handling:
- **Polling errors**: Automatically logged and handled
- **Callback query errors**: Graceful fallback with user notification
- **Missing environment variables**: Validation on startup
- **Graceful shutdown**: Proper cleanup on SIGINT/SIGTERM

## 📱 Bot Commands

- `/start` - Initialize the bot and show welcome message
- `/help` - Show help information and get started button

## 🔒 Security Considerations

- Keep your bot token secure and never commit it to version control
- The `.env` file is gitignored to prevent accidental token exposure
- Consider implementing rate limiting for production use
- Monitor bot usage and implement user restrictions if needed

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set up your production server
2. Install Node.js and npm
3. Clone the repository
4. Install dependencies: `npm install --production`
5. Set environment variables
6. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start index.js --name "idea-bot"
   ```

## 📊 Monitoring

The bot logs important events:
- ✅ Successful initialization
- ❌ Errors and exceptions
- 🔄 Polling status
- 🛑 Graceful shutdowns

Monitor these logs to ensure smooth operation.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Troubleshooting

**Bot not responding:**
- Check if the bot token is correct
- Verify internet connection
- Check console for error messages

**Ideas not showing:**
- Verify the `ideaDatabase` structure
- Check for typos in callback data
- Review console logs for errors

**Polling errors:**
- Restart the bot
- Check Telegram API status
- Verify bot token permissions

## 📞 Support

If you encounter issues or have questions:
1. Check the console logs for error messages
2. Verify your bot token and permissions
3. Review the troubleshooting section
4. Check Telegram Bot API documentation

---

**Happy idea generating! 💡**