const openaiService = require('../services/openaiService');
const storageService = require('../services/storageService');
const analyticsService = require('../services/analyticsService');
const languageService = require('../services/languageService');

// Store user sessions with their current ideas
const userSession = {};

// Store current ideas for explanations
const userIdeas = {};

// Store user states for custom prompts
const userStates = {};

// Main categories for idea generation (updated with new features)
const getMainCategories = (language = 'en') => [
  { text: languageService.getText('topic_ideas', language), callback_data: "main_topic" },
  { text: languageService.getText('blog_post_ideas', language), callback_data: "main_blogPost" },
  { text: languageService.getText('social_media_content', language), callback_data: "main_socialMedia" },
  { text: languageService.getText('social_media_captions', language), callback_data: "main_captions" },
  { text: languageService.getText('startup_ideas', language), callback_data: "main_startup" },
  { text: languageService.getText('custom_ideas', language), callback_data: "custom_prompt" },
  { text: languageService.getText('my_saved_ideas', language), callback_data: "view_saved" },
  { text: "📚 My Explanations", callback_data: "view_explanations" },
  { text: languageService.getText('my_stats', language), callback_data: "view_stats" },
  { text: languageService.getText('language_settings', language), callback_data: "language_settings" }
];

// Subcategories for each main category
const getSubCategories = (language = 'en') => ({
  topic: [
    { text: "🔬 Technology", callback_data: "sub_technology" },
    { text: "💼 Business", callback_data: "sub_business" },
    { text: "🏥 Health & Wellness", callback_data: "sub_health" },
    { text: "📚 Education", callback_data: "sub_education" },
    { text: "🎬 Entertainment", callback_data: "sub_entertainment" },
  ],
  blogPost: [
    { text: "🔧 Tech Innovations", callback_data: "sub_tech_innovations" },
    { text: "📈 Startup Strategies", callback_data: "sub_startup_strategies" },
    { text: "💪 Wellness Tips", callback_data: "sub_wellness_tips" },
    { text: "🧠 Learning Techniques", callback_data: "sub_learning_techniques" },
    { text: "🎭 Creative Writing", callback_data: "sub_creative_writing" },
  ],
  socialMedia: [
    { text: "🔥 Viral Trends", callback_data: "sub_viral_trends" },
    { text: "👥 Engagement Tips", callback_data: "sub_engagement_tips" },
    { text: "💡 Content Ideas", callback_data: "sub_content_ideas" },
    { text: "#️⃣ Hashtag Strategies", callback_data: "sub_hashtag_strategies" },
    { text: "🤝 Community Building", callback_data: "sub_community_building" },
  ],
  captions: [
    { text: "✨ Inspirational", callback_data: "sub_inspirational" },
    { text: "😄 Humorous", callback_data: "sub_humorous" },
    { text: "📢 Promotional", callback_data: "sub_promotional" },
    { text: "📊 Informative", callback_data: "sub_informative" },
    { text: "🎯 Engaging Questions", callback_data: "sub_engaging" },
  ],
  startup: [
    { text: "💻 Tech Startups", callback_data: "sub_tech_startups" },
    { text: "🛒 E-commerce", callback_data: "sub_ecommerce" },
    { text: "☁️ SaaS Solutions", callback_data: "sub_saas" },
    { text: "📱 Mobile Apps", callback_data: "sub_mobile_apps" },
    { text: "🤖 AI Solutions", callback_data: "sub_ai_solutions" },
  ],
});

// Idea database - organized by subcategories
const ideaDatabase = {
  // Technology ideas
  technology: [
    "AI-powered personal productivity assistant",
    "Blockchain-based digital identity verification",
    "IoT smart home automation system",
    "Machine learning for predictive maintenance",
    "Quantum computing applications in cryptography",
    "AR/VR educational platforms",
    "Edge computing for real-time data processing",
    "5G network optimization tools"
  ],
  
  // Business ideas
  business: [
    "Sustainable supply chain management",
    "Remote team collaboration strategies",
    "Customer retention through personalization",
    "Digital transformation for small businesses",
    "Data-driven decision making frameworks",
    "Agile project management methodologies",
    "Employee wellness and productivity programs",
    "Market analysis using social media insights"
  ],
  
  // Health & Wellness ideas
  health: [
    "Mental health tracking mobile app",
    "Personalized nutrition planning system",
    "Telemedicine platform for rural areas",
    "Fitness gamification for motivation",
    "Sleep optimization using wearable tech",
    "Stress management through mindfulness",
    "Chronic disease management tools",
    "Community-based wellness challenges"
  ],
  
  // Education ideas
  education: [
    "Adaptive learning algorithms for students",
    "Virtual reality classroom experiences",
    "Peer-to-peer tutoring platforms",
    "Gamified language learning apps",
    "Professional skill development programs",
    "Interactive coding bootcamps",
    "AI-powered essay feedback systems",
    "Microlearning for busy professionals"
  ],
  
  // Entertainment ideas
  entertainment: [
    "Interactive storytelling platforms",
    "AI-generated music composition tools",
    "Virtual concert experiences",
    "Collaborative gaming environments",
    "Personalized content recommendation engines",
    "Augmented reality art installations",
    "Social media content creation tools",
    "Podcast discovery and curation systems"
  ],
  
  // Blog post ideas by subcategory
  tech_innovations: [
    "The Future of Artificial Intelligence in Everyday Life",
    "How Blockchain is Revolutionizing Digital Transactions",
    "The Rise of Edge Computing: What You Need to Know",
    "Quantum Computing: Breaking Down the Basics",
    "5G Technology: Transforming Mobile Connectivity",
    "Internet of Things: Smart Cities of Tomorrow",
    "Cybersecurity Trends to Watch in 2024",
    "The Evolution of Cloud Computing Services"
  ],
  
  startup_strategies: [
    "Building a Minimum Viable Product (MVP) That Works",
    "Fundraising Strategies for Early-Stage Startups",
    "How to Validate Your Business Idea Before Launch",
    "Scaling Your Startup: When and How to Grow",
    "Building a Strong Company Culture from Day One",
    "Customer Acquisition Strategies That Actually Work",
    "The Importance of Product-Market Fit",
    "Managing Cash Flow in Your First Year"
  ],
  
  wellness_tips: [
    "10 Simple Ways to Improve Your Daily Wellness Routine",
    "The Science Behind Mindfulness and Stress Reduction",
    "Nutrition Myths Debunked by Science",
    "Creating a Work-Life Balance That Actually Works",
    "The Benefits of Regular Exercise on Mental Health",
    "Sleep Hygiene: Tips for Better Rest",
    "Building Healthy Habits That Stick",
    "Managing Anxiety in a Fast-Paced World"
  ],
  
  learning_techniques: [
    "The Science of Effective Study Methods",
    "How to Learn Any Skill Faster",
    "Memory Techniques Used by Memory Champions",
    "The Power of Spaced Repetition in Learning",
    "Active Learning vs. Passive Learning: What Works Better",
    "How to Stay Motivated While Learning Online",
    "The Role of Sleep in Memory Consolidation",
    "Building a Personal Learning System"
  ],
  
  creative_writing: [
    "Overcoming Writer's Block: Proven Strategies",
    "Character Development: Creating Memorable Personalities",
    "World-Building Techniques for Fiction Writers",
    "The Art of Writing Compelling Dialogue",
    "Plot Structure: From Idea to Finished Story",
    "Finding Your Unique Writing Voice",
    "The Editing Process: From First Draft to Final",
    "Building Suspense and Tension in Your Writing"
  ],
  
  // Social Media Content ideas
  viral_trends: [
    "Behind-the-scenes content creation process",
    "Day-in-the-life storytelling format",
    "Before and after transformation posts",
    "User-generated content campaigns",
    "Interactive polls and Q&A sessions",
    "Trending audio and music integration",
    "Challenge participation and creation",
    "Collaborative content with influencers"
  ],
  
  engagement_tips: [
    "Ask thought-provoking questions in captions",
    "Create interactive stories with polls",
    "Respond to comments within the first hour",
    "Use trending hashtags strategically",
    "Share relatable personal experiences",
    "Create content that encourages saves",
    "Host live sessions for real-time interaction",
    "Build community through consistent themes"
  ],
  
  content_ideas: [
    "Educational carousel posts",
    "Quick tutorial videos",
    "Motivational quote graphics",
    "Product demonstration reels",
    "Customer testimonial features",
    "Industry news commentary",
    "Personal milestone celebrations",
    "Seasonal and holiday content"
  ],
  
  hashtag_strategies: [
    "Mix popular and niche hashtags",
    "Create branded hashtag campaigns",
    "Research competitor hashtag usage",
    "Use location-based hashtags",
    "Rotate hashtag sets regularly",
    "Track hashtag performance metrics",
    "Engage with hashtag communities",
    "Create hashtag groups by content type"
  ],
  
  community_building: [
    "Feature community member spotlights",
    "Create exclusive content for followers",
    "Host virtual events and meetups",
    "Establish consistent posting schedule",
    "Share user-generated content regularly",
    "Create discussion-worthy content",
    "Respond authentically to all interactions",
    "Build partnerships with other creators"
  ],
  
  // Social Media Captions
  inspirational: [
    "Every small step forward is progress worth celebrating 🌟",
    "Your potential is limitless when you believe in yourself ✨",
    "Challenges are opportunities in disguise 💪",
    "Success is built one consistent action at a time 🚀",
    "Your journey is unique, embrace every part of it 🌈",
    "Growth happens outside your comfort zone 🌱",
    "Today's efforts are tomorrow's achievements 🎯",
    "Believe in your dreams, they know the way 💫"
  ],
  
  humorous: [
    "When life gives you Monday, dip it in glitter and sparkle all week ✨",
    "I'm not lazy, I'm on energy-saving mode 🔋",
    "Coffee: because adulting is hard ☕",
    "My bed and I have a special relationship. We're perfect for each other 😴",
    "I followed my heart, and it led me to the fridge 🍕",
    "Stressed, blessed, and coffee obsessed ☕",
    "I'm not arguing, I'm just explaining why I'm right 😏",
    "Life is short, smile while you still have teeth 😁"
  ],
  
  promotional: [
    "🚀 Exciting news! Our latest product is here to transform your [industry] experience",
    "✨ Limited time offer: Get 30% off your first order with code SAVE30",
    "🎉 Join thousands of satisfied customers who've already made the switch",
    "💡 Discover why industry experts are raving about our innovative solution",
    "🔥 Flash sale alert! 48 hours only - don't miss out on these incredible deals",
    "🌟 New arrival spotlight: The product you've been waiting for is finally here",
    "📈 See real results: 95% of our customers report improved [benefit] within 30 days",
    "🎯 Ready to level up? Our premium features are now available to everyone"
  ],
  
  informative: [
    "📊 Did you know? 73% of consumers prefer brands that are transparent about their processes",
    "💡 Pro tip: The best time to post on social media varies by platform and audience",
    "🔍 Industry insight: Sustainable practices are becoming the new standard",
    "📈 Market trend: Personalization is driving 40% more customer engagement",
    "🧠 Fun fact: The human brain processes visual information 60,000x faster than text",
    "⚡ Quick stat: Mobile users spend 90% of their time in apps vs mobile web",
    "🎯 Research shows: Authentic storytelling increases brand trust by 65%",
    "📱 Technology update: AI is revolutionizing how we approach customer service"
  ],
  
  engaging: [
    "What's the one piece of advice you'd give your younger self? 🤔",
    "Coffee or tea? Defend your choice in the comments! ☕🍵",
    "If you could master any skill instantly, what would it be? ⚡",
    "What's your go-to productivity hack that actually works? 📈",
    "Share your biggest win from this week, no matter how small! 🎉",
    "What's one trend you wish would make a comeback? 🔄",
    "If you could have dinner with anyone, who would it be and why? 🍽️",
    "What's the best purchase you've made this year? 💰"
  ],
  
  // Startup Ideas by subcategory
  tech_startups: [
    "AI-powered code review and optimization platform",
    "Blockchain-based digital identity verification service",
    "IoT device management and security platform",
    "Machine learning model marketplace",
    "Automated testing and deployment tools",
    "Developer productivity analytics dashboard",
    "API integration and management platform",
    "Cloud infrastructure cost optimization tool"
  ],
  
  ecommerce: [
    "Sustainable packaging solutions marketplace",
    "AI-powered personal shopping assistant",
    "Local artisan product discovery platform",
    "Subscription box for eco-friendly products",
    "Virtual try-on technology for fashion",
    "Social commerce platform for creators",
    "B2B wholesale marketplace automation",
    "Customer review authenticity verification"
  ],
  
  saas: [
    "Team collaboration and project management suite",
    "Customer support automation platform",
    "Social media content planning and analytics",
    "Invoice and payment processing system",
    "Employee onboarding and training platform",
    "Data visualization and reporting tool",
    "Email marketing automation service",
    "Website performance monitoring dashboard"
  ],
  
  mobile_apps: [
    "Habit tracking with social accountability",
    "Local event discovery and networking",
    "Personal finance management for students",
    "Language learning through AR/VR",
    "Mental health and wellness companion",
    "Skill-sharing and tutoring marketplace",
    "Sustainable living challenge app",
    "Professional networking for remote workers"
  ],
  
  ai_solutions: [
    "Automated content generation for marketers",
    "Predictive maintenance for manufacturing",
    "Personalized learning path recommendations",
    "Fraud detection for financial services",
    "Medical diagnosis assistance tool",
    "Smart recruitment and hiring platform",
    "Automated customer service chatbots",
    "Supply chain optimization algorithms"
  ]
};

// Helper function to get ideas from OpenAI or fallback database
const getIdeas = async (category, subcategory, count = 5, language = 'en') => {
  try {
    // Try to get AI-generated ideas first
    const aiIdeas = await openaiService.generateIdeas(category, subcategory, count, language);
    
    // If AI ideas are available and valid, use them
    if (aiIdeas && aiIdeas.length > 0 && !aiIdeas[0].includes('Unable to generate')) {
      return aiIdeas;
    }
  } catch (error) {
    console.error('Error getting AI ideas:', error.message);
  }
  
  // Fallback to static database
  return getRandomIdeas(subcategory, count, language);
};

// Helper function to get random ideas from static database (fallback)
const getRandomIdeas = (category, count = 5, language = 'en') => {
  const ideas = ideaDatabase[category] || [];
  if (ideas.length === 0) {
    return language === 'am' ? 
      ["ለዚህ ምድብ ገና ሀሳቦች አይገኙም።"] : 
      ["No ideas available for this category yet."];
  }
  
  const shuffled = [...ideas].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, ideas.length));
};

// Helper function to format ideas for display with action buttons
const formatIdeasMessage = (ideas, categoryName, isAIGenerated = false) => {
  const formattedIdeas = ideas.map((idea, index) => `${index + 1}. ${idea}`).join('\n\n');
  const sourceIndicator = isAIGenerated ? '🤖 AI-Generated' : '💡 Curated';
  
  return `${sourceIndicator} ${categoryName} ideas:\n\n${formattedIdeas}\n\n💡 Select an idea number for detailed explanation or get more ideas!`;
};

// Helper function to create idea selection buttons with save option
const createIdeaActionButtons = (ideas, subcategory, language = 'en') => {
  const ideaButtons = [];
  
  // Create number buttons for each idea (max 4 per row)
  for (let i = 0; i < Math.min(ideas.length, 8); i++) {
    if (i % 4 === 0) ideaButtons.push([]);
    ideaButtons[ideaButtons.length - 1].push({
      text: `${i + 1}️⃣ ${languageService.getText('explain', language)}`,
      callback_data: `explain_${subcategory}_${i}`
    });
  }
  
  // Add save buttons (max 4 per row)
  const saveButtons = [];
  for (let i = 0; i < Math.min(ideas.length, 8); i++) {
    if (i % 4 === 0) saveButtons.push([]);
    saveButtons[saveButtons.length - 1].push({
      text: `💾 ${languageService.getText('save', language)} ${i + 1}`,
      callback_data: `save_${subcategory}_${i}`
    });
  }
  
  ideaButtons.push(...saveButtons);
  
  // Add action buttons
  ideaButtons.push([
    { text: languageService.getText('get_more_ideas', language), callback_data: `sub_${subcategory}` },
    { text: languageService.getText('regenerate', language), callback_data: `regen_${subcategory}` }
  ]);
  
  ideaButtons.push([
    { text: languageService.getText('back', language), callback_data: "get_started" }
  ]);
  
  return ideaButtons;
};

// Main button handler function
const handleButton = (bot) => async (callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;
  const messageId = callbackQuery.message.message_id;

  // Answer callback query to remove loading state
  bot.answerCallbackQuery(callbackQuery.id);

  try {
    // Get user's language preference
    const userLanguage = await languageService.getUserLanguage(chatId);
    
    // Track user interaction
    await analyticsService.trackEvent(chatId, 'button_click', { action: data });

    if (data === "get_started") {
      // Show main categories
      const mainCategories = getMainCategories(userLanguage);
      bot.editMessageText(languageService.getText('choose_category', userLanguage), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: mainCategories.map(category => [category])
        },
      });
    }
    else if (data === "language_settings") {
      // Show language selection
      bot.editMessageText(languageService.getText('choose_language', userLanguage), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: [
            [{ text: "🇺🇸 English", callback_data: "set_lang_en" }],
            [{ text: "🇪🇹 አማርኛ (Amharic)", callback_data: "set_lang_am" }],
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
    }
    else if (data.startsWith("set_lang_")) {
      // Handle language change
      const newLanguage = data.replace("set_lang_", "");
      await languageService.setUserLanguage(chatId, newLanguage);
      
      bot.editMessageText(languageService.getText('language_updated', newLanguage), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: [
            [{ text: languageService.getText('back_to_menu', newLanguage), callback_data: "get_started" }]
          ]
        }
      });
    }
    else if (data === "custom_prompt") {
      // Handle custom idea generation
      userStates[chatId] = { waitingForPrompt: true };
      bot.editMessageText(languageService.getText('custom_prompt_description', userLanguage), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: [
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
    }
    else if (data === "view_saved") {
      // Show saved ideas
      const savedIdeas = await storageService.getSavedIdeas(chatId, 10);
      
      if (savedIdeas.length === 0) {
        bot.editMessageText(languageService.getText('no_saved_ideas', userLanguage), {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [
              [{ text: languageService.getText('get_started', userLanguage), callback_data: "get_started" }]
            ]
          }
        });
      } else {
        const savedList = savedIdeas.map((item, index) => 
          `${index + 1}. **${item.idea}**\n   📂 ${item.category} → ${item.subcategory}\n   📅 ${new Date(item.savedAt).toLocaleDateString()}`
        ).join('\n\n');
        
        const buttons = [];
        for (let i = 0; i < Math.min(savedIdeas.length, 5); i++) {
          if (i % 2 === 0) buttons.push([]);
          buttons[buttons.length - 1].push({
            text: `🗑️ Delete ${i + 1}`,
            callback_data: `delete_saved_${savedIdeas[i].id}`
          });
        }
        
        buttons.push([{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]);
        
        bot.editMessageText(`💾 **${languageService.getText('my_saved_ideas', userLanguage)}** (Last 10)\n\n${savedList}`, {
          chat_id: chatId,
          message_id: messageId,
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: buttons }
        });
      }
    }
    else if (data === "view_stats") {
      // Show user statistics
      const userStats = await analyticsService.getUserStats(chatId);
      const savedStats = await storageService.getUserStats(chatId);
      
      const categoryList = Object.entries(userStats.categories || {})
        .map(([cat, count]) => `• ${cat}: ${count} times`)
        .join('\n') || languageService.getText('no_activity', userLanguage);
      
      const statsMessage = `${languageService.getText('your_stats', userLanguage)}\n\n${languageService.getText('activity', userLanguage)}\n${languageService.formatText(languageService.getText('total_interactions', userLanguage), { count: userStats.totalEvents })}\n${languageService.formatText(languageService.getText('ideas_saved', userLanguage), { count: savedStats.totalSaved })}\n• Explanations saved: ${savedStats.totalExplanations}\n${languageService.formatText(languageService.getText('member_since', userLanguage), { date: userStats.firstSeen ? new Date(userStats.firstSeen).toLocaleDateString() : 'Today' })}\n\n${languageService.getText('category_usage', userLanguage)}\n${categoryList}`;
      
      bot.editMessageText(statsMessage, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
    } 
    else if (data.startsWith("main_")) {
      // Handle main category selection
      const categoryType = data.replace("main_", "");
      const subCategories = getSubCategories(userLanguage);
      const subcategoryList = subCategories[categoryType];
      
      if (subcategoryList) {
        const backButton = [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }];
        bot.editMessageText(`📂 Choose a ${categoryType} subcategory:`, {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [...subcategoryList.map(sub => [sub]), backButton]
          },
        });
      }
    }
    else if (data.startsWith("sub_") || data.startsWith("regen_")) {
      // Show loading message
      bot.editMessageText(languageService.getText('generating_ideas', userLanguage), {
        chat_id: chatId,
        message_id: messageId,
      });

      // Handle subcategory selection and generate ideas
      const subcategory = data.replace("sub_", "").replace("regen_", "");
      const categoryName = subcategory.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      // Determine main category for OpenAI service
      const mainCategory = getMainCategoryFromSubcategory(subcategory);
      
      // Get ideas (AI-generated or fallback)
      const ideas = await getIdeas(mainCategory, subcategory, 5, userLanguage);
      const isAIGenerated = openaiService.isOpenAIEnabled();
      
      // Store ideas for this user
      userIdeas[chatId] = {
        ideas: ideas,
        subcategory: subcategory,
        category: mainCategory
      };
      
      // Track idea generation
      await analyticsService.trackEvent(chatId, 'ideas_generated', { 
        category: mainCategory, 
        subcategory: subcategory,
        count: ideas.length 
      });
      
      const actionButtons = createIdeaActionButtons(ideas, subcategory, userLanguage);
      
      bot.editMessageText(formatIdeasMessage(ideas, categoryName, isAIGenerated), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: actionButtons
        },
      });
    }
    else if (data.startsWith("explain_")) {
      // Handle detailed explanation request
      const parts = data.split("_");
      const subcategory = parts.slice(1, -1).join("_");
      const ideaIndex = parseInt(parts[parts.length - 1]);
      
      const userIdeaData = userIdeas[chatId];
      if (!userIdeaData || !userIdeaData.ideas[ideaIndex]) {
        bot.editMessageText("❌ Idea not found. Please generate new ideas first.", {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: {
            inline_keyboard: [[{ text: languageService.getText('get_more_ideas', userLanguage), callback_data: "get_started" }]]
          }
        });
        return;
      }
      
      // Show loading message for explanation
      bot.editMessageText("🧠 Generating detailed explanation... Please wait!", {
        chat_id: chatId,
        message_id: messageId,
      });
      
      const selectedIdea = userIdeaData.ideas[ideaIndex];
      const explanation = await openaiService.generateDetailedExplanation(
        selectedIdea, 
        userIdeaData.category, 
        subcategory
      );
      
      const explanationMessage = `💡 Detailed Business Analysis\n\nIdea: ${selectedIdea}\n\n${explanation}`;
      
      bot.editMessageText(explanationMessage, {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: [
            [{ text: "💾 Save This Explanation", callback_data: `save_explanation_${subcategory}_${ideaIndex}` }],
            [{ text: languageService.getText('back', userLanguage), callback_data: `sub_${subcategory}` }],
            [{ text: languageService.getText('back_to_menu', userLanguage), callback_data: "get_started" }]
          ]
        }
      });
    }
    else if (data.startsWith("save_")) {
      // Handle save idea request
      const parts = data.split("_");
      const subcategory = parts.slice(1, -1).join("_");
      const ideaIndex = parseInt(parts[parts.length - 1]);
      
      const userIdeaData = userIdeas[chatId];
      if (!userIdeaData || !userIdeaData.ideas[ideaIndex]) {
        bot.answerCallbackQuery(callbackQuery.id, { text: "❌ Idea not found!" });
        return;
      }
      
      const selectedIdea = userIdeaData.ideas[ideaIndex];
      const saved = await storageService.saveIdea(
        chatId, 
        selectedIdea, 
        userIdeaData.category, 
        subcategory
      );
      
      if (saved) {
        await analyticsService.trackEvent(chatId, 'idea_saved', { 
          category: userIdeaData.category, 
          subcategory: subcategory 
        });
        bot.answerCallbackQuery(callbackQuery.id, { text: languageService.getText('idea_saved', userLanguage) });
      } else {
        bot.answerCallbackQuery(callbackQuery.id, { text: "❌ Failed to save idea. Try again." });
      }
    }
    else if (data.startsWith("delete_saved_")) {
      // Handle delete saved idea
      const ideaId = parseInt(data.replace("delete_saved_", ""));
      const deleted = await storageService.deleteIdea(chatId, ideaId);
      
      if (deleted) {
        bot.answerCallbackQuery(callbackQuery.id, { text: languageService.getText('idea_deleted', userLanguage) });
        // Refresh the saved ideas view
        setTimeout(() => {
          handleButton(bot)({ ...callbackQuery, data: "view_saved" });
        }, 500);
      } else {
        bot.answerCallbackQuery(callbackQuery.id, { text: "❌ Failed to delete idea." });
      }
    }
    else if (data === "back_to_main") {
      // Handle back to main categories
      const mainCategories = getMainCategories(userLanguage);
      bot.editMessageText(languageService.getText('choose_category', userLanguage), {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {
          inline_keyboard: mainCategories.map(category => [category])
        },
      });
    }
  } catch (error) {
    console.error('Error handling button callback:', error);
    bot.editMessageText("❌ Sorry, something went wrong. Please try again by typing /start", {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔄 Try Again", callback_data: "get_started" }]
        ]
      }
    });
  }
};

// Helper function to map subcategories to main categories
const getMainCategoryFromSubcategory = (subcategory) => {
  const categoryMap = {
    // Topic subcategories
    'technology': 'topic',
    'business': 'topic', 
    'health': 'topic',
    'education': 'topic',
    'entertainment': 'topic',
    
    // Blog post subcategories
    'tech_innovations': 'blogPost',
    'startup_strategies': 'blogPost',
    'wellness_tips': 'blogPost',
    'learning_techniques': 'blogPost',
    'creative_writing': 'blogPost',
    
    // Social media subcategories
    'viral_trends': 'socialMedia',
    'engagement_tips': 'socialMedia',
    'content_ideas': 'socialMedia',
    'hashtag_strategies': 'socialMedia',
    'community_building': 'socialMedia',
    
    // Caption subcategories
    'inspirational': 'captions',
    'humorous': 'captions',
    'promotional': 'captions',
    'informative': 'captions',
    'engaging': 'captions',
    
    // Startup subcategories
    'tech_startups': 'startup',
    'ecommerce': 'startup',
    'saas': 'startup',
    'mobile_apps': 'startup',
    'ai_solutions': 'startup'
  };
  
  return categoryMap[subcategory] || 'topic';
};

module.exports = { handleButton };