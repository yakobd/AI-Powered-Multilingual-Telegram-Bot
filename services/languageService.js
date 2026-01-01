const fs = require('fs').promises;
const path = require('path');

class LanguageService {
  constructor() {
    this.dataDir = path.join(__dirname, '..', 'data');
    this.userLanguages = {}; // Cache for user language preferences
    this.ensureDataDirectory();
  }

  async ensureDataDirectory() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating data directory:', error.message);
    }
  }

  // Get user's language preference
  async getUserLanguage(userId) {
    if (this.userLanguages[userId]) {
      return this.userLanguages[userId];
    }

    try {
      const userFile = path.join(this.dataDir, `user_${userId}_language.json`);
      const data = await fs.readFile(userFile, 'utf8');
      const languageData = JSON.parse(data);
      this.userLanguages[userId] = languageData.language;
      return languageData.language;
    } catch (error) {
      // Default to English if no preference found
      this.userLanguages[userId] = 'en';
      return 'en';
    }
  }

  // Set user's language preference
  async setUserLanguage(userId, language) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_language.json`);
      const languageData = {
        language: language,
        updatedAt: new Date().toISOString()
      };
      
      await fs.writeFile(userFile, JSON.stringify(languageData, null, 2));
      this.userLanguages[userId] = language;
      return true;
    } catch (error) {
      console.error('Error saving language preference:', error.message);
      return false;
    }
  }

  // Get translated text
  getText(key, language = 'en') {
    const translations = {
      en: {
        // Welcome messages
        welcome_title: "👋 Hello {name}! Welcome to the AI-Powered Idea Generator Bot!",
        welcome_description: `🎯 What I can do for you:
• 💡 Generate ideas across multiple categories
• 🤖 Create custom ideas based on your specific needs
• 📝 Provide detailed explanations for any idea
• 💾 Save your favorite ideas for later
• 📊 Track your usage statistics

🚀 New Features:
• Custom Ideas: Describe what you need and get personalized suggestions
• Save & Organize: Bookmark ideas you love
• Detailed Explanations: Get implementation guides for any idea
• Personal Stats: Track your creative journey

Ready to spark your creativity? Click below to get started!`,
        
        // Buttons
        get_started: "🚀 Get Started",
        language_settings: "🌐 Language",
        back_to_menu: "⬅️ Back to Menu",
        back: "⬅️ Back",
        get_more_ideas: "🔄 Get More Ideas",
        regenerate: "🔀 Regenerate",
        explain: "Explain",
        save: "Save",
        
        // Categories
        topic_ideas: "💡 Topic Ideas",
        blog_post_ideas: "📝 Blog Post Ideas",
        social_media_content: "📱 Social Media Content",
        social_media_captions: "✍️ Social Media Captions",
        startup_ideas: "🚀 Startup Ideas",
        custom_ideas: "🎯 Custom Ideas",
        my_saved_ideas: "💾 My Saved Ideas",
        my_stats: "📊 My Stats",
        
        // Messages
        choose_category: "🎯 Choose a category to get started:",
        choose_language: "🌐 Choose your preferred language:",
        language_updated: "✅ Language updated successfully!",
        generating_ideas: "🤖 Generating ideas for you... Please wait!",
        idea_saved: "💾 Idea saved successfully!",
        idea_deleted: "🗑️ Idea deleted!",
        select_idea_explanation: "💡 Select an idea number for detailed explanation or get more ideas!",
        
        // Custom ideas
        custom_prompt_title: "🎯 Custom Idea Generation",
        custom_prompt_description: "Describe what kind of ideas you need and I'll generate them for you!\n\nExample: \"Ideas for a mobile app that helps students study better\"\n\nType your request:",
        
        // Saved ideas
        no_saved_ideas: "💾 My Saved Ideas\n\nYou haven't saved any ideas yet!\n\nStart exploring categories and save ideas you like by clicking the 💾 Save buttons.",
        
        // Stats
        your_stats: "📊 Your Bot Statistics",
        activity: "🎯 Activity:",
        total_interactions: "• Total interactions: {count}",
        ideas_saved: "• Ideas saved: {count}",
        member_since: "• Member since: {date}",
        category_usage: "📂 Category Usage:",
        no_activity: "No activity yet"
      },
      
      am: {
        // Welcome messages in Amharic
        welcome_title: "👋 ሰላም {name}! ወደ AI-Powered ሀሳብ ማመንጫ ቦት እንኳን በደህና መጡ!",
        welcome_description: `🎯 ለእርስዎ ማድረግ የምችለው:
• 💡 በተለያዩ ምድቦች ውስጥ ሀሳቦችን ማመንጨት
• 🤖 በእርስዎ ልዩ ፍላጎት መሰረት ሀሳቦችን መፍጠር
• 📝 ለማንኛውም ሀሳብ ዝርዝር ማብራሪያ መስጠት
• 💾 የሚወዷቸውን ሀሳቦች ለኋላ ማስቀመጥ
• 📊 የአጠቃቀም ስታቲስቲክስዎን መከታተል

🚀 አዳዲስ ባህሪያት:
• ብጁ ሀሳቦች: የሚፈልጉትን ይግለጹ እና ግላዊ ሀሳቦችን ያግኙ
• ማስቀመጥ እና ማደራጀት: የሚወዷቸውን ሀሳቦች ያስቀምጡ
• ዝርዝር ማብራሪያዎች: የትግበራ መመሪያዎችን ያግኙ
• የግል ስታቲስቲክስ: የፈጠራ ጉዞዎን ይከታተሉ

ፈጠራዎን ለማቀጣጠል ዝግጁ ነዎት? ለመጀመር ከታች ይጫኑ!`,
        
        // Buttons in Amharic
        get_started: "🚀 ጀምር",
        language_settings: "🌐 ቋንቋ",
        back_to_menu: "⬅️ ወደ ዋናው ሜኑ",
        back: "⬅️ ተመለስ",
        get_more_ideas: "🔄 ተጨማሪ ሀሳቦች",
        regenerate: "🔀 እንደገና ፍጠር",
        explain: "አብራራ",
        save: "አስቀምጥ",
        
        // Categories in Amharic
        topic_ideas: "💡 የርዕስ ሀሳቦች",
        blog_post_ideas: "📝 የብሎግ ፖስት ሀሳቦች",
        social_media_content: "📱 የማህበራዊ ሚዲያ ይዘት",
        social_media_captions: "✍️ የማህበራዊ ሚዲያ መግለጫዎች",
        startup_ideas: "🚀 የስታርት አፕ ሀሳቦች",
        custom_ideas: "🎯 ብጁ ሀሳቦች",
        my_saved_ideas: "💾 የተቀመጡ ሀሳቦቼ",
        my_stats: "📊 የእኔ ስታቲስቲክስ",
        
        // Messages in Amharic
        choose_category: "🎯 ለመጀመር ምድብ ይምረጡ:",
        choose_language: "🌐 የሚመርጡትን ቋንቋ ይምረጡ:",
        language_updated: "✅ ቋንቋ በተሳካ ሁኔታ ተዘምኗል!",
        generating_ideas: "🤖 ለእርስዎ ሀሳቦችን እያመነጨ ነው... እባክዎ ይጠብቁ!",
        idea_saved: "💾 ሀሳብ በተሳካ ሁኔታ ተቀምጧል!",
        idea_deleted: "🗑️ ሀሳብ ተሰርዟል!",
        select_idea_explanation: "💡 ለዝርዝር ማብራሪያ የሀሳብ ቁጥር ይምረጡ ወይም ተጨማሪ ሀሳቦችን ያግኙ!",
        
        // Custom ideas in Amharic
        custom_prompt_title: "🎯 ብጁ ሀሳብ ማመንጨት",
        custom_prompt_description: "የሚፈልጉትን ሀሳቦች ይግለጹ እና ለእርስዎ እፈጥራለሁ!\n\nምሳሌ: \"ተማሪዎች በተሻለ ሁኔታ እንዲያጠኑ የሚረዳ የሞባይል መተግበሪያ ሀሳቦች\"\n\nጥያቄዎን ይተይቡ:",
        
        // Saved ideas in Amharic
        no_saved_ideas: "💾 የተቀመጡ ሀሳቦቼ\n\nገና ምንም ሀሳቦች አላስቀመጡም!\n\nምድቦችን ማሰስ ይጀምሩ እና የሚወዷቸውን ሀሳቦች በ💾 አስቀምጥ ቁልፎች ያስቀምጡ።",
        
        // Stats in Amharic
        your_stats: "📊 የእርስዎ ቦት ስታቲስቲክስ",
        activity: "🎯 እንቅስቃሴ:",
        total_interactions: "• ጠቅላላ መስተጋብሮች: {count}",
        ideas_saved: "• የተቀመጡ ሀሳቦች: {count}",
        member_since: "• አባል ከሆኑበት ጊዜ: {date}",
        category_usage: "📂 የምድብ አጠቃቀም:",
        no_activity: "ገና እንቅስቃሴ የለም"
      }
    };

    const text = translations[language]?.[key] || translations['en'][key] || key;
    return text;
  }

  // Replace placeholders in text
  formatText(text, replacements = {}) {
    let formattedText = text;
    for (const [key, value] of Object.entries(replacements)) {
      formattedText = formattedText.replace(new RegExp(`{${key}}`, 'g'), value);
    }
    return formattedText;
  }
}

module.exports = new LanguageService();