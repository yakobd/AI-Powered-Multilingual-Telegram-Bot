const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      console.warn('⚠️  OpenAI API key not configured. Using fallback ideas only.');
      this.openaiEnabled = false;
      return;
    }
    
    try {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
      this.openaiEnabled = true;
      console.log('✅ OpenAI service initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize OpenAI service:', error.message);
      this.openaiEnabled = false;
    }
  }

  async generateIdeas(category, subcategory, count = 5, language = 'en') {
    // If OpenAI is not enabled, use fallback ideas
    if (!this.openaiEnabled) {
      return this.getFallbackIdeas(category, subcategory, count);
    }

    try {
      const prompt = this.buildPrompt(category, subcategory, count, language);
      
      // Add randomization to prevent cached responses
      const randomSeed = Math.floor(Math.random() * 10000);
      const timestamp = Date.now();
      const enhancedPrompt = `${prompt}\n\nIMPORTANT: Generate completely unique and creative ideas. Avoid generic responses. Random seed: ${randomSeed}, Time: ${timestamp}`;
      
      const completion = await this.openai.chat.completions.create({
        model: "meta-llama/llama-3.2-3b-instruct:free",
        messages: [
          {
            role: "system",
            content: `You are a creative AI assistant that generates innovative and practical ideas. Always respond with exactly the requested number of ideas in a numbered list format. Make each idea unique, actionable, and engaging. Current session: ${timestamp}. Avoid repetitive or generic responses. ${language === 'am' ? 'Respond in Amharic language.' : 'Respond in English language.'}`
          },
          {
            role: "user",
            content: enhancedPrompt
          }
        ],
        max_tokens: 10000,
        temperature: 0.95, // Increased for more creativity
        presence_penalty: 0.4, // Higher to encourage new topics
        frequency_penalty: 0.4, // Higher to reduce repetition
      });

      const response = completion.choices[0].message.content;
      const ideas = this.parseIdeas(response);
      
      // If parsing failed or returned empty, use fallback
      if (ideas.length === 0 || ideas[0].includes('Unable to generate')) {
        return this.getFallbackIdeas(category, subcategory, count);
      }
      
      return ideas;
      
    } catch (error) {
      console.error('OpenAI API Error:', error.message);
      return this.getFallbackIdeas(category, subcategory, count);
    }
  }

  buildPrompt(category, subcategory, count, language = 'en') {
    const currentDate = new Date().toLocaleDateString();
    const languageInstruction = language === 'am' ? 'በአማርኛ ቋንቋ መልስ ስጥ። ' : '';
    
    const prompts = {
      // Topic Ideas - More specific and varied
      technology: `${languageInstruction}Generate ${count} cutting-edge technology discussion topics for ${currentDate}. Focus on: quantum computing applications, AI ethics, Web3 innovations, sustainable tech, biotech advances, space technology, robotics breakthroughs, and cybersecurity evolution. Make each topic unique and thought-provoking.`,
      business: `${languageInstruction}Generate ${count} modern business discussion topics for ${currentDate}. Cover: remote work evolution, sustainable business models, digital transformation strategies, startup ecosystems, gig economy trends, supply chain innovations, customer experience revolution, and data-driven decision making. Each should be actionable and current.`,
      health: `${languageInstruction}Generate ${count} comprehensive health and wellness topics for ${currentDate}. Include: mental health innovations, personalized nutrition, fitness technology, sleep science, stress management techniques, preventive healthcare, longevity research, and holistic wellness approaches. Make them practical and evidence-based.`,
      education: `${languageInstruction}Generate ${count} innovative educational topics for ${currentDate}. Focus on: personalized learning systems, educational technology, skill-based learning, online education evolution, microlearning strategies, gamification in education, AI tutoring, and future of credentials. Each should be forward-thinking.`,
      entertainment: `${languageInstruction}Generate ${count} entertainment industry topics for ${currentDate}. Cover: streaming platform innovations, interactive media, virtual concerts, gaming evolution, content creator economy, immersive experiences, social media trends, and digital storytelling. Make them engaging and current.`,
      
      // Blog Post Ideas - More specific and SEO-focused
      tech_innovations: `${languageInstruction}Generate ${count} compelling tech blog post titles for ${currentDate}. Focus on: "How [Technology] Will Transform [Industry] by 2025", "The Hidden Impact of [Tech Trend]", "[Number] Ways [Technology] is Revolutionizing [Field]", "Why [Tech Innovation] Matters for [Audience]", "The Future of [Technology]: What Experts Predict". Make them clickable and SEO-friendly.`,
      startup_strategies: `${languageInstruction}Generate ${count} startup strategy blog post titles for ${currentDate}. Include: "The [Number]-Step Guide to [Startup Challenge]", "How [Successful Startup] Overcame [Specific Problem]", "[Number] Mistakes Every Founder Makes in [Area]", "Why [Strategy] is the New [Old Strategy] for Startups", "The Complete Guide to [Startup Process]". Focus on actionable advice.`,
      wellness_tips: `${languageInstruction}Generate ${count} wellness blog post titles for ${currentDate}. Cover: "The Science Behind [Wellness Practice]", "[Number] Simple Ways to [Health Goal]", "How to [Wellness Action] in [Time Period]", "Why [Health Myth] is Wrong (And What to Do Instead)", "[Number] Signs You Need to [Health Action]". Make them relatable and actionable.`,
      learning_techniques: `${languageInstruction}Generate ${count} learning strategy blog post titles for ${currentDate}. Include: "The [Learning Method] That Changed My [Skill Area]", "[Number] Study Techniques That Actually Work", "How to Master [Skill] in [Time Period]", "The Psychology of [Learning Aspect]", "[Number] Mistakes That Kill Your Learning Progress". Focus on practical methods.`,
      creative_writing: `${languageInstruction}Generate ${count} creative writing blog post titles for ${currentDate}. Cover: "How to Write [Type] That Readers Can't Put Down", "[Number] Character Development Techniques from [Genre] Masters", "The Secret to [Writing Element] That Publishers Love", "Why Your [Writing Problem] Isn't Working (And How to Fix It)", "[Number] Writing Exercises to Improve Your [Skill]". Appeal to writers at all levels.`,
      
      // Social Media Content - More platform-specific
      viral_trends: `${languageInstruction}Generate ${count} viral social media content ideas for ${currentDate}. Focus on: trending challenges, behind-the-scenes content, user-generated campaigns, interactive polls, transformation stories, day-in-the-life content, educational carousels, and community-driven content. Make them platform-agnostic but engaging.`,
      engagement_tips: `${languageInstruction}Generate ${count} social media engagement strategies for ${currentDate}. Include: conversation starters, community building tactics, interactive story features, live session ideas, user-generated content campaigns, influencer collaboration methods, hashtag strategies, and audience retention techniques.`,
      content_ideas: `${languageInstruction}Generate ${count} creative social media content concepts for ${currentDate}. Cover: educational series, entertainment formats, inspirational campaigns, product showcases, community spotlights, trend adaptations, seasonal content, and interactive experiences. Make them versatile across platforms.`,
      hashtag_strategies: `${languageInstruction}Generate ${count} hashtag and discoverability strategies for ${currentDate}. Include: niche hashtag research methods, trending hashtag utilization, branded hashtag campaigns, community hashtag participation, cross-platform hashtag optimization, hashtag performance tracking, and audience-specific tagging strategies.`,
      community_building: `${languageInstruction}Generate ${count} community building strategies for ${currentDate}. Focus on: engagement rituals, exclusive content creation, member spotlight programs, collaborative projects, virtual events, feedback loops, loyalty programs, and authentic relationship building techniques.`,
      
      // Social Media Captions - More diverse and engaging
      inspirational: `${languageInstruction}Generate ${count} inspirational social media captions for ${currentDate}. Include motivational quotes with personal twists, success story snippets, overcoming challenges themes, goal-setting encouragement, mindset shifts, daily affirmations, progress celebration, and empowerment messages. Add relevant emojis.`,
      humorous: `${languageInstruction}Generate ${count} funny and witty social media captions for ${currentDate}. Cover: relatable daily struggles, trending meme adaptations, self-deprecating humor, observational comedy, wordplay and puns, situational humor, pop culture references, and light-hearted takes on common experiences.`,
      promotional: `${languageInstruction}Generate ${count} promotional social media captions for ${currentDate}. Include: value-first announcements, behind-the-scenes product stories, customer success highlights, limited-time offers, educational product benefits, social proof integration, call-to-action variations, and authentic brand storytelling.`,
      informative: `${languageInstruction}Generate ${count} informative social media captions for ${currentDate}. Cover: industry insights, how-to tips, myth-busting facts, trend explanations, educational statistics, quick tutorials, expert advice, and knowledge-sharing content that educates while entertaining.`,
      engaging: `${languageInstruction}Generate ${count} engaging social media captions for ${currentDate}. Include: thought-provoking questions, this-or-that polls, fill-in-the-blank prompts, controversial (but safe) opinions, personal experience shares, community challenges, storytelling hooks, and conversation starters.`,
      
      // Startup Ideas - More specific and market-focused
      tech_startups: `${languageInstruction}Generate ${count} innovative tech startup ideas for ${currentDate}. Focus on: AI-powered solutions for specific industries, blockchain applications beyond crypto, IoT innovations for smart cities, cybersecurity for remote work, developer tools and platforms, automation solutions, data analytics services, and emerging technology integrations.`,
      ecommerce: `${languageInstruction}Generate ${count} e-commerce business ideas for ${currentDate}. Include: sustainable product marketplaces, niche subscription services, personalized shopping experiences, social commerce platforms, local artisan networks, B2B procurement solutions, rental and sharing economy platforms, and innovative fulfillment models.`,
      saas: `${languageInstruction}Generate ${count} SaaS startup ideas for ${currentDate}. Cover: productivity and workflow tools, industry-specific management systems, collaboration platforms, analytics and reporting services, automation and integration tools, customer experience platforms, educational technology solutions, and vertical-specific software.`,
      mobile_apps: `${languageInstruction}Generate ${count} mobile app startup ideas for ${currentDate}. Focus on: health and wellness tracking, social networking innovations, productivity and organization tools, learning and skill development, local community building, financial management, entertainment and gaming, and lifestyle enhancement applications.`,
      ai_solutions: `${languageInstruction}Generate ${count} AI-powered startup ideas for ${currentDate}. Include: machine learning for specific industries, natural language processing applications, computer vision solutions, predictive analytics platforms, automated content creation, intelligent customer service, personalized recommendation engines, and AI-assisted decision making tools.`
    };

    return prompts[subcategory] || `${languageInstruction}Generate ${count} creative and innovative ideas related to ${subcategory} in the ${category} category. Make them practical, actionable, and relevant to current trends. Date: ${currentDate}. Be specific and avoid generic responses.`;
  }

  parseIdeas(response) {
    // Split by lines and filter out empty lines
    const lines = response.split('\n').filter(line => line.trim());
    
    // Extract ideas from numbered lists or bullet points
    const ideas = lines
      .map(line => {
        // Remove numbering, bullets, and extra whitespace
        return line
          .replace(/^\d+\.\s*/, '')
          .replace(/^[-•*]\s*/, '')
          .replace(/^["""]/, '')
          .replace(/["""]$/, '')
          .trim();
      })
      .filter(line => line.length > 10) // Filter out very short lines
      .slice(0, 8); // Limit to max 8 ideas
    
    return ideas.length > 0 ? ideas : [];
  }

  getFallbackIdeas(category, subcategory, count) {
    const fallbackIdeas = {
      // Technology fallbacks
      technology: [
        "The future of artificial intelligence in everyday applications",
        "Blockchain technology beyond cryptocurrency use cases",
        "Internet of Things and smart city development",
        "Cybersecurity challenges in remote work environments",
        "The impact of 5G on mobile and IoT technologies",
        "Quantum computing potential and current limitations",
        "Edge computing vs cloud computing trade-offs",
        "Augmented reality applications in education and training"
      ],
      
      // Business fallbacks
      business: [
        "Remote work strategies for distributed teams",
        "Customer retention in highly competitive markets",
        "Digital transformation for traditional businesses",
        "Sustainable business practices and profitability",
        "Leadership skills for the digital age",
        "Data-driven decision making frameworks",
        "Agile project management in non-tech industries",
        "Building company culture in hybrid work environments"
      ],
      
      // Health fallbacks
      health: [
        "Mental health awareness in workplace settings",
        "Evidence-based nutrition for busy professionals",
        "The science of sleep optimization",
        "Effective exercise routines for time-constrained schedules",
        "Stress management techniques that actually work",
        "Building sustainable healthy habits",
        "The gut-brain connection and mental wellness",
        "Preventive healthcare through lifestyle changes"
      ],
      
      // Education fallbacks
      education: [
        "Effective online learning strategies",
        "Microlearning for skill development",
        "The science of memory and retention",
        "Building a personal learning system",
        "Critical thinking in the information age",
        "Collaborative learning in digital environments",
        "Gamification in education and training",
        "Lifelong learning mindset development"
      ],
      
      // Entertainment fallbacks
      entertainment: [
        "The evolution of streaming platforms",
        "Interactive storytelling in digital media",
        "Gaming as a social connection platform",
        "Content creation as a career path",
        "Virtual and augmented reality entertainment",
        "The psychology of viral content",
        "Community building around entertainment brands",
        "The future of live entertainment experiences"
      ],
      
      // Blog post fallbacks
      tech_innovations: [
        "How AI is Transforming Customer Service in 2024",
        "The Rise of No-Code Development Platforms",
        "Blockchain Applications Beyond Cryptocurrency",
        "The Future of Work: Automation vs Human Skills",
        "Cybersecurity Trends Every Business Should Know",
        "Edge Computing: Bringing Processing Closer to Users",
        "The Internet of Things in Smart Cities",
        "Quantum Computing: What It Means for Businesses"
      ],
      
      startup_strategies: [
        "Building an MVP That Customers Actually Want",
        "Fundraising Strategies for First-Time Founders",
        "How to Validate Your Business Idea Quickly",
        "Scaling Your Startup Without Losing Company Culture",
        "Customer Acquisition Strategies That Work",
        "Managing Cash Flow in Your First Year",
        "Building Strategic Partnerships for Growth",
        "When and How to Pivot Your Startup"
      ],
      
      wellness_tips: [
        "10 Science-Backed Ways to Improve Your Sleep Quality",
        "The Complete Guide to Stress Management for Professionals",
        "How to Build Healthy Habits That Actually Stick",
        "The Truth About Popular Diet Trends",
        "Mental Health Strategies for Remote Workers",
        "Creating a Sustainable Exercise Routine",
        "The Power of Mindfulness in Daily Life",
        "Nutrition Myths Debunked by Science"
      ],
      
      learning_techniques: [
        "The Science of Effective Study Methods",
        "How to Learn Any Skill 10x Faster",
        "Memory Techniques Used by Memory Champions",
        "The Power of Spaced Repetition in Learning",
        "Active vs Passive Learning: What Works Better",
        "Building a Personal Knowledge Management System",
        "The Role of Sleep in Memory Consolidation",
        "How to Stay Motivated While Learning Online"
      ],
      
      creative_writing: [
        "Overcoming Writer's Block: 7 Proven Strategies",
        "Character Development: Creating Memorable Personalities",
        "World-Building Techniques for Fiction Writers",
        "The Art of Writing Compelling Dialogue",
        "Plot Structure: From Idea to Finished Story",
        "Finding Your Unique Writing Voice",
        "The Complete Guide to Self-Editing",
        "Building Suspense and Tension in Your Writing"
      ],
      
      // Social Media Content
      viral_trends: [
        "Behind-the-scenes content that builds authentic connections",
        "Day-in-the-life storytelling for personal brands",
        "Before and after transformation posts",
        "User-generated content campaign ideas",
        "Interactive polls and Q&A session formats",
        "Trending audio and music integration strategies",
        "Challenge creation and participation tactics",
        "Collaborative content with micro-influencers"
      ],
      
      engagement_tips: [
        "Ask thought-provoking questions in your captions",
        "Create interactive stories with polls and quizzes",
        "Respond to comments within the first hour",
        "Use trending hashtags strategically",
        "Share relatable personal experiences",
        "Create content that encourages saves and shares",
        "Host live sessions for real-time interaction",
        "Build community through consistent themes"
      ],
      
      content_ideas: [
        "Educational carousel posts that teach",
        "Quick tutorial videos under 60 seconds",
        "Motivational quote graphics with personal stories",
        "Product demonstration reels",
        "Customer testimonial and success story features",
        "Industry news commentary and hot takes",
        "Personal milestone and achievement celebrations",
        "Seasonal and holiday-themed content"
      ],
      
      hashtag_strategies: [
        "Mix popular and niche hashtags for better reach",
        "Create branded hashtag campaigns",
        "Research competitor hashtag usage patterns",
        "Use location-based hashtags for local discovery",
        "Rotate hashtag sets regularly to avoid shadowbanning",
        "Track hashtag performance with analytics",
        "Engage with hashtag communities authentically",
        "Create hashtag groups by content type"
      ],
      
      community_building: [
        "Feature community member spotlights regularly",
        "Create exclusive content for your followers",
        "Host virtual events and live meetups",
        "Establish a consistent posting schedule",
        "Share and celebrate user-generated content",
        "Create discussion-worthy conversation starters",
        "Respond authentically to all interactions",
        "Build partnerships with complementary creators"
      ],
      
      // Social Media Captions
      inspirational: [
        "Every small step forward is progress worth celebrating ✨",
        "Your potential is limitless when you believe in yourself 🌟",
        "Challenges are just opportunities wearing disguises 💪",
        "Success is built one consistent action at a time 🚀",
        "Your journey is unique - embrace every part of it 🌈",
        "Growth happens outside your comfort zone 🌱",
        "Today's efforts become tomorrow's achievements 🎯",
        "Believe in your dreams - they know the way 💫"
      ],
      
      humorous: [
        "When life gives you Monday, dip it in glitter ✨",
        "I'm not lazy, I'm on energy-saving mode 🔋",
        "Coffee: because adulting is hard ☕",
        "My bed and I are in a committed relationship 😴",
        "I followed my heart and it led me to the fridge 🍕",
        "Stressed, blessed, and coffee obsessed ☕",
        "I'm not arguing, I'm just explaining why I'm right 😏",
        "Life is short, smile while you still have teeth 😁"
      ],
      
      promotional: [
        "🚀 Exciting news! Our latest innovation is here",
        "✨ Limited time: 30% off with code SAVE30",
        "🎉 Join thousands who've already made the switch",
        "💡 Discover why experts are raving about this",
        "🔥 Flash sale: 48 hours only - don't miss out",
        "🌟 New arrival: The solution you've been waiting for",
        "📈 Real results: 95% see improvement in 30 days",
        "🎯 Ready to level up? Premium features now available"
      ],
      
      informative: [
        "📊 Did you know? 73% prefer transparent brands",
        "💡 Pro tip: Best posting times vary by platform",
        "🔍 Industry insight: Sustainability is the new standard",
        "📈 Trend alert: Personalization drives 40% more engagement",
        "🧠 Fun fact: Brains process visuals 60,000x faster than text",
        "⚡ Quick stat: 90% of mobile time is spent in apps",
        "🎯 Research shows: Authentic stories increase trust 65%",
        "📱 Update: AI is revolutionizing customer service"
      ],
      
      engaging: [
        "What's the best advice you'd give your younger self? 🤔",
        "Coffee or tea? Defend your choice below! ☕🍵",
        "If you could master any skill instantly, what would it be? ⚡",
        "Share your best productivity hack that actually works 📈",
        "What's your biggest win from this week? 🎉",
        "Which trend do you wish would make a comeback? 🔄",
        "Dream dinner guest - who and why? 🍽️",
        "Best purchase you've made this year? 💰"
      ],
      
      // Startup Ideas
      tech_startups: [
        "AI-powered code review and optimization platform",
        "Blockchain-based digital identity verification service",
        "IoT device management and security platform",
        "Machine learning model marketplace for developers",
        "Automated testing and deployment tools",
        "Developer productivity analytics dashboard",
        "API integration and management platform",
        "Cloud infrastructure cost optimization tool"
      ],
      
      ecommerce: [
        "Sustainable packaging solutions marketplace",
        "AI-powered personal shopping assistant",
        "Local artisan product discovery platform",
        "Eco-friendly subscription box service",
        "Virtual try-on technology for fashion",
        "Social commerce platform for creators",
        "B2B wholesale marketplace automation",
        "Customer review authenticity verification system"
      ],
      
      saas: [
        "Team collaboration and project management suite",
        "Customer support automation platform",
        "Social media content planning and analytics",
        "Automated invoice and payment processing",
        "Employee onboarding and training platform",
        "Data visualization and reporting tool",
        "Email marketing automation service",
        "Website performance monitoring dashboard"
      ],
      
      mobile_apps: [
        "Habit tracking with social accountability features",
        "Local event discovery and networking app",
        "Personal finance management for students",
        "AR-powered language learning platform",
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
        "AI-powered medical diagnosis assistance",
        "Smart recruitment and hiring platform",
        "Intelligent customer service chatbots",
        "Supply chain optimization algorithms"
      ]
    };

    const ideas = fallbackIdeas[subcategory] || fallbackIdeas[category] || fallbackIdeas.technology;
    return ideas.slice(0, count);
  }

  async generateDetailedExplanation(idea, category, subcategory) {
    // If OpenAI is not enabled, provide a comprehensive fallback explanation
    if (!this.openaiEnabled) {
      return this.getComprehensiveFallbackExplanation(idea, subcategory);
    }

    try {
      const prompt = this.buildExplanationPrompt(idea, category, subcategory);
      
      const completion = await this.openai.chat.completions.create({
        model: "meta-llama/llama-3.2-3b-instruct:free",
        messages: [
          {
            role: "system",
            content: "You are an expert business consultant and strategist who provides comprehensive, detailed explanations. Your responses should be thorough, practical, and actionable. Always provide extensive detail in each section as requested."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000, // Increased for longer explanations
        temperature: 0.7,
      });

      return completion.choices[0].message.content;
      
    } catch (error) {
      console.error('OpenAI Explanation Error:', error.message);
      return this.getComprehensiveFallbackExplanation(idea, subcategory);
    }
  }

  buildExplanationPrompt(idea, category, subcategory) {
    return `Provide a comprehensive, detailed explanation for this ${subcategory} idea: "${idea}"

Please structure your response with extensive detail in each section:

📋 **OVERVIEW** (150-200 words):
- What this idea is about in detail
- Why it matters in today's market/context
- Who the target audience is
- What problem it solves specifically
- Current market gap or opportunity

💡 **KEY BENEFITS & VALUE PROPOSITION** (200-250 words):
- Primary advantages and unique selling points
- Competitive advantages over existing solutions
- Short-term and long-term benefits
- ROI potential and value creation
- Impact on users/customers/market

🚀 **DETAILED IMPLEMENTATION STEPS** (300-400 words):
1. **Research & Planning Phase**: Market research, competitor analysis, user interviews
2. **Development/Creation Phase**: Technical requirements, resource allocation, timeline
3. **Testing & Validation Phase**: MVP development, user testing, feedback integration
4. **Launch & Marketing Phase**: Go-to-market strategy, marketing channels, partnerships
5. **Growth & Scaling Phase**: Expansion plans, optimization, feature development

⚠️ **CHALLENGES & SOLUTIONS** (200-250 words):
- Technical challenges and how to overcome them
- Market challenges and mitigation strategies
- Resource/funding challenges and solutions
- Competition challenges and differentiation
- Regulatory or compliance considerations

🎯 **SUCCESS METRICS & KPIs** (100-150 words):
- Key performance indicators to track
- Success benchmarks and milestones
- Revenue/growth projections
- User engagement metrics

💰 **MONETIZATION STRATEGIES** (150-200 words):
- Revenue model options
- Pricing strategies
- Multiple income streams
- Scalability of revenue model

🔮 **FUTURE OPPORTUNITIES** (100-150 words):
- Expansion possibilities
- Additional features or services
- Market evolution potential
- Long-term vision

Total target: 1200-1500 words. Be comprehensive, practical, and actionable.`;
  }

  getComprehensiveFallbackExplanation(idea, subcategory) {
    return `OVERVIEW

This ${subcategory} idea "${idea}" represents a significant opportunity in today's rapidly evolving digital landscape. The concept addresses a growing market need by leveraging current technology trends and consumer behavior patterns. The target audience includes both early adopters and mainstream users who are seeking innovative solutions to common problems.

The idea fills a crucial gap in the market where traditional approaches are becoming outdated or insufficient. With the increasing digitization of various industries, there's a clear demand for fresh, user-centric solutions that can adapt to changing market conditions.

KEY BENEFITS & VALUE PROPOSITION

The primary advantage of this concept lies in its ability to solve real-world problems while creating substantial value for users. Key benefits include:

• Efficiency Gains: Streamlines existing processes and reduces time-to-completion
• Cost Reduction: Offers more affordable alternatives to current solutions
• User Experience: Provides intuitive, user-friendly interfaces and interactions
• Scalability: Designed to grow with user needs and market demands
• Innovation: Introduces novel approaches that differentiate from competitors

The value proposition centers on delivering measurable improvements in productivity, cost-effectiveness, and user satisfaction. Long-term benefits include market leadership potential, recurring revenue opportunities, and the ability to expand into adjacent markets.

DETAILED IMPLEMENTATION STEPS

Phase 1: Research & Planning (Weeks 1-4)
- Conduct comprehensive market research and competitor analysis
- Perform user interviews and surveys to validate assumptions
- Define target personas and user journey mapping
- Create detailed project roadmap and resource requirements

Phase 2: Development/Creation (Weeks 5-16)
- Assemble core team with necessary skills and expertise
- Develop minimum viable product (MVP) with essential features
- Establish technical infrastructure and development processes
- Create brand identity and initial marketing materials

Phase 3: Testing & Validation (Weeks 17-20)
- Launch beta testing program with select user groups
- Collect and analyze user feedback and usage data
- Iterate on product features based on testing results
- Refine user experience and address technical issues

Phase 4: Launch & Marketing (Weeks 21-28)
- Execute go-to-market strategy across multiple channels
- Implement customer acquisition and retention programs
- Establish partnerships and distribution channels
- Monitor performance metrics and adjust strategies

Phase 5: Growth & Scaling (Ongoing)
- Expand feature set based on user demand
- Enter new market segments and geographic regions
- Optimize operations for increased efficiency
- Develop additional revenue streams and partnerships

CHALLENGES & SOLUTIONS

Technical Challenges: Complex development requirements may arise, requiring specialized expertise. Solution: Build strong technical team and consider strategic partnerships with technology providers.

Market Competition: Established players may have significant advantages. Solution: Focus on unique value proposition and superior user experience to differentiate.

Resource Constraints: Limited funding and personnel can slow progress. Solution: Prioritize essential features, seek strategic investors, and consider phased development approach.

User Adoption: Getting users to change existing behaviors can be difficult. Solution: Implement comprehensive onboarding, provide clear value demonstration, and offer incentives for early adoption.

SUCCESS METRICS & KPIs

Key performance indicators should include:
- User acquisition rate and cost per acquisition
- Monthly/annual recurring revenue growth
- User engagement and retention rates
- Customer satisfaction scores and Net Promoter Score
- Market share growth and competitive positioning
- Operational efficiency metrics and cost optimization

Success benchmarks include achieving product-market fit within 12 months, reaching profitability within 24 months, and establishing market leadership position within 36 months.

MONETIZATION STRATEGIES

Multiple revenue streams can be developed:
- Subscription Model: Recurring monthly/annual fees for ongoing access
- Freemium Approach: Basic free tier with premium paid features
- Transaction Fees: Commission on transactions facilitated through the platform
- Enterprise Licensing: Custom solutions for large organizations
- Advertising Revenue: Targeted advertising opportunities for relevant brands
- Data Insights: Anonymized market intelligence and analytics services

Pricing strategy should reflect value delivered while remaining competitive and accessible to target market segments.

FUTURE OPPORTUNITIES

Long-term expansion possibilities include:
- Geographic expansion into international markets
- Vertical integration into related service areas
- Platform evolution to support third-party developers
- AI and machine learning integration for enhanced capabilities
- Strategic acquisitions to accelerate growth and capabilities
- Development of complementary products and services

The concept has strong potential for evolution as market needs change and new technologies emerge, positioning it for sustained long-term growth and market relevance.`;
  }

  async generateDetailedExplanation(idea, category, subcategory) {
    // If OpenAI is not enabled, provide a comprehensive fallback explanation
    if (!this.openaiEnabled) {
      return this.getComprehensiveFallbackExplanation(idea, subcategory);
    }

    try {
      const prompt = this.buildExplanationPrompt(idea, category, subcategory);
      
      const completion = await this.openai.chat.completions.create({
        model: "meta-llama/llama-3.2-3b-instruct:free",
        messages: [
          {
            role: "system",
            content: "You are an expert business consultant and strategist who provides comprehensive, detailed explanations. Your responses should be thorough, practical, and actionable. Always provide extensive detail in each section as requested. Write at least 1000-1500 words."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2500, // Increased for longer explanations
        temperature: 0.7,
      });

      return completion.choices[0].message.content;
      
    } catch (error) {
      console.error('OpenAI Explanation Error:', error.message);
      return this.getComprehensiveFallbackExplanation(idea, subcategory);
    }
  }

  buildExplanationPrompt(idea, category, subcategory) {
    return `Provide a comprehensive, detailed business analysis for this ${subcategory} idea: "${idea}"

IMPORTANT: Write at least 1000-1500 words with extensive detail in each section.

Structure your response exactly like this:

📋 OVERVIEW (200-250 words):
- Detailed description of what this idea is about
- Why it matters in today's market context
- Target audience and demographics
- Specific problem it solves
- Market gap or opportunity it addresses
- Current industry landscape

💡 KEY BENEFITS & VALUE PROPOSITION (250-300 words):
- Primary advantages and unique selling points
- Competitive advantages over existing solutions
- Short-term benefits (0-12 months)
- Long-term benefits (1-5 years)
- ROI potential and value creation metrics
- Impact on users, customers, and market
- Differentiation factors

🚀 DETAILED IMPLEMENTATION ROADMAP (400-500 words):

Phase 1: Research & Planning (Weeks 1-6)
- Comprehensive market research methodology
- Competitor analysis framework
- User interviews and survey strategies
- Target persona development
- Technical feasibility assessment
- Resource requirement analysis

Phase 2: Development & Creation (Weeks 7-20)
- Team assembly and skill requirements
- MVP development approach
- Technical architecture decisions
- Design and user experience considerations
- Quality assurance processes
- Brand identity development

Phase 3: Testing & Validation (Weeks 21-26)
- Beta testing program structure
- User feedback collection methods
- Performance metrics tracking
- Iteration and improvement cycles
- Market validation strategies
- Risk mitigation approaches

Phase 4: Launch & Marketing (Weeks 27-35)
- Go-to-market strategy execution
- Marketing channel selection
- Customer acquisition tactics
- Partnership development
- Public relations approach
- Performance monitoring systems

Phase 5: Growth & Scaling (Ongoing)
- Feature expansion roadmap
- Market penetration strategies
- Geographic expansion plans
- Team scaling considerations
- Technology infrastructure scaling
- Revenue optimization tactics

⚠️ CHALLENGES & STRATEGIC SOLUTIONS (200-250 words):
- Technical implementation challenges and solutions
- Market competition analysis and differentiation strategies
- Resource and funding challenges with mitigation plans
- User adoption barriers and conversion strategies
- Regulatory or compliance considerations
- Operational scaling challenges
- Risk management approaches

🎯 SUCCESS METRICS & KPIs (150-200 words):
- User acquisition metrics and targets
- Revenue growth projections
- Market share objectives
- Customer satisfaction benchmarks
- Operational efficiency indicators
- Product performance metrics
- Financial sustainability markers
- Competitive positioning measures

💰 COMPREHENSIVE MONETIZATION STRATEGY (200-250 words):
- Primary revenue model analysis
- Secondary income stream opportunities
- Pricing strategy and market positioning
- Customer lifetime value optimization
- Revenue scaling projections
- Subscription vs one-time payment considerations
- Enterprise vs consumer pricing models
- International market pricing adaptations

🔮 FUTURE EXPANSION OPPORTUNITIES (150-200 words):
- Adjacent market opportunities
- Product line extension possibilities
- Technology evolution integration
- Strategic partnership potential
- Acquisition and merger opportunities
- International expansion roadmap
- Platform evolution possibilities
- Long-term vision and sustainability

Write in a professional, detailed manner with specific examples and actionable insights. Make each section comprehensive and valuable.`;
  }

  getComprehensiveFallbackExplanation(idea, subcategory) {
    return `📋 OVERVIEW

This ${subcategory} idea "${idea}" represents a significant strategic opportunity in today's rapidly evolving digital marketplace. The concept addresses a growing and underserved market need by leveraging current technology trends, consumer behavior shifts, and emerging business model innovations. 

The target audience encompasses both early technology adopters who are eager to embrace new solutions and mainstream users who are increasingly seeking more efficient, user-friendly alternatives to traditional approaches. This dual-market appeal provides a strong foundation for both initial traction and long-term scalability.

The idea fills a crucial gap in the current market landscape where traditional solutions are becoming increasingly outdated, inefficient, or unable to meet the evolving needs of modern consumers and businesses. With the accelerating pace of digital transformation across all industries, there is a clear and growing demand for innovative, user-centric solutions that can adapt quickly to changing market conditions and user preferences.

The market opportunity is particularly compelling given the current trends toward automation, personalization, and seamless user experiences. Industry analysis suggests that solutions in this space are experiencing rapid growth, with market projections indicating substantial expansion over the next 3-5 years.

💡 KEY BENEFITS & VALUE PROPOSITION

The primary competitive advantage of this concept lies in its ability to solve real-world problems while creating substantial, measurable value for users across multiple dimensions. The solution offers a unique combination of efficiency, cost-effectiveness, and user experience improvements that distinguish it from existing alternatives in the market.

Key benefits include significant efficiency gains through streamlined processes that can reduce task completion time by 40-60% compared to traditional methods. The solution offers substantial cost reduction opportunities, potentially providing 30-50% savings over existing alternatives while delivering superior results and user satisfaction.

The user experience advantage is particularly noteworthy, featuring intuitive interfaces, seamless workflows, and intelligent automation that reduces cognitive load and learning curves. This focus on usability ensures rapid adoption and high user retention rates, critical factors for long-term success.

Scalability represents another major advantage, with the solution designed from the ground up to grow efficiently with user needs and market demands. The architecture supports both horizontal scaling (more users) and vertical scaling (more features and capabilities) without compromising performance or user experience.

Innovation differentiation comes through the integration of cutting-edge technologies and methodologies that create unique value propositions not available in competing solutions. This technological advantage provides a sustainable competitive moat that becomes stronger over time.

Long-term benefits include the potential for market leadership, recurring revenue generation, brand recognition, and the ability to expand into adjacent markets and customer segments. The solution creates network effects that increase value as more users adopt the platform.

🚀 DETAILED IMPLEMENTATION ROADMAP

Phase 1: Research & Planning (Weeks 1-6)
The foundation phase begins with comprehensive market research utilizing both quantitative and qualitative methodologies. Primary research includes conducting 50-100 user interviews across target demographics, deploying market surveys to 1000+ potential users, and analyzing competitor offerings through detailed feature comparisons and pricing analysis.

Secondary research involves industry report analysis, trend identification, and regulatory landscape assessment. Technical feasibility studies examine infrastructure requirements, technology stack decisions, and integration possibilities with existing systems and platforms.

Resource planning includes team composition analysis, skill requirement identification, budget allocation across development phases, and timeline establishment with key milestones and deliverables clearly defined.

Phase 2: Development & Creation (Weeks 7-20)
Team assembly focuses on recruiting key personnel including technical leads, designers, product managers, and domain experts. The development approach emphasizes agile methodologies with 2-week sprints, continuous integration, and regular stakeholder feedback incorporation.

MVP development prioritizes core functionality that delivers immediate value while establishing the foundation for future feature expansion. Technical architecture decisions consider scalability, security, performance, and maintainability requirements.

Design and user experience work includes user journey mapping, wireframe development, prototype creation, and usability testing with target users. Brand identity development encompasses logo design, color schemes, messaging frameworks, and marketing material creation.

Phase 3: Testing & Validation (Weeks 21-26)
Beta testing program launches with 100-500 selected users representing key demographic segments. Feedback collection utilizes multiple channels including in-app surveys, user interviews, usage analytics, and support ticket analysis.

Performance monitoring tracks key metrics including user engagement, feature adoption, error rates, and user satisfaction scores. Iteration cycles incorporate user feedback into product improvements with weekly releases and continuous optimization.

Market validation includes pricing sensitivity analysis, feature prioritization studies, and competitive positioning refinement based on real user behavior and preferences.

Phase 4: Launch & Marketing (Weeks 27-35)
Go-to-market strategy execution includes coordinated launch across multiple channels with content marketing, social media campaigns, influencer partnerships, and public relations initiatives.

Customer acquisition tactics focus on both organic growth through SEO, content marketing, and referral programs, and paid acquisition through targeted advertising, partnership marketing, and event participation.

Partnership development establishes relationships with complementary service providers, technology integrators, and distribution channels that can accelerate market penetration and user acquisition.

Phase 5: Growth & Scaling (Ongoing)
Feature expansion follows user demand patterns and market opportunities, with quarterly releases introducing new capabilities and improvements. Market penetration strategies target new customer segments and geographic regions with localized approaches.

Team scaling supports growth with strategic hiring in engineering, sales, marketing, and customer success roles. Technology infrastructure scaling ensures performance and reliability as user base expands.

⚠️ CHALLENGES & STRATEGIC SOLUTIONS

Technical implementation challenges may include complex integration requirements, scalability bottlenecks, and security considerations. Solutions involve building strong technical teams, establishing robust development processes, and partnering with experienced technology providers when needed.

Market competition from established players requires clear differentiation through superior user experience, innovative features, and targeted marketing that highlights unique value propositions. Competitive intelligence and rapid iteration help maintain market position.

Resource and funding challenges are addressed through phased development approaches, strategic investor relationships, and revenue generation from early customers. Financial planning includes multiple funding scenarios and milestone-based resource allocation.

User adoption barriers are overcome through comprehensive onboarding programs, clear value demonstration, and incentive structures that encourage trial and continued usage. Customer success programs ensure user satisfaction and retention.

🎯 SUCCESS METRICS & KPIs

User acquisition metrics include monthly active users, customer acquisition cost, and conversion rates from trial to paid subscriptions. Revenue targets focus on monthly recurring revenue growth, customer lifetime value, and average revenue per user.

Product performance indicators track user engagement, feature adoption rates, and customer satisfaction scores. Operational metrics monitor system performance, support ticket resolution times, and team productivity measures.

Market positioning success is measured through brand awareness surveys, market share analysis, and competitive win rates in head-to-head evaluations.

💰 COMPREHENSIVE MONETIZATION STRATEGY

The primary revenue model combines subscription-based recurring revenue with usage-based pricing tiers that scale with customer value realization. Freemium approaches attract users while premium features drive conversion to paid plans.

Secondary revenue streams include enterprise licensing, professional services, training programs, and marketplace commissions. Pricing strategies reflect value delivered while remaining competitive and accessible to target market segments.

Revenue scaling projections show potential for 100-300% year-over-year growth in the first three years, with path to profitability within 18-24 months of launch.

🔮 FUTURE EXPANSION OPPORTUNITIES

Long-term expansion includes geographic market entry, vertical industry specialization, and platform evolution to support third-party developers and integrations. Strategic acquisition opportunities may accelerate growth and capability development.

Technology evolution integration ensures the solution remains current with emerging trends including artificial intelligence, machine learning, and automation technologies. The platform architecture supports continuous innovation and feature enhancement.

The concept demonstrates strong potential for sustained growth and market leadership through its combination of market opportunity, competitive advantages, and scalable business model. Success depends on execution excellence, market timing, and continuous adaptation to user needs and market conditions.`;
  }

  async generateCustomIdeas(userPrompt, count = 5, language = 'en') {
    if (!this.openaiEnabled) {
      return ["Please provide a valid OpenAI API key to use custom idea generation."];
    }

    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are a creative AI that generates innovative ideas based on user requests. Always provide exactly the requested number of ideas in a numbered list format. Make ideas practical, actionable, and relevant to the user's specific needs. ${language === 'am' ? 'Respond in Amharic language.' : 'Respond in English language.'}`
          },
          {
            role: "user",
            content: `${language === 'am' ? 'በአማርኛ ቋንቋ መልስ ስጥ። ' : ''}Generate ${count} creative and practical ideas for: ${userPrompt}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.8,
      });

      const response = completion.choices[0].message.content;
      return this.parseIdeas(response);
      
    } catch (error) {
      console.error('Custom OpenAI Generation Error:', error.message);
      return ["Unable to generate custom ideas at the moment. Please try again later."];
    }
  }

  async generateDetailedExplanation(idea, category, subcategory) {
    // If OpenAI is not enabled, provide a basic explanation
    if (!this.openaiEnabled) {
      return this.getFallbackExplanation(idea, subcategory);
    }

    try {
      const prompt = this.buildExplanationPrompt(idea, category, subcategory);
      
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a senior business consultant and startup advisor with expertise across multiple industries. Provide detailed, actionable explanations that entrepreneurs and creators can immediately implement. Focus on practical steps, real-world challenges, and specific resources. Structure your responses clearly with the requested sections."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      });

      return completion.choices[0].message.content;
      
    } catch (error) {
      console.error('OpenAI Explanation Error:', error.message);
      return this.getFallbackExplanation(idea, subcategory);
    }
  }

  buildExplanationPrompt(idea, category, subcategory) {
    return `Provide a comprehensive, actionable explanation for this ${subcategory} idea: "${idea}"

Please structure your response with these sections:

�  **Executive Summary**: 2-3 sentences explaining what this idea is and its core value proposition

� **Keye Benefits & Opportunities**:
- List 4-5 specific benefits this idea offers
- Include market opportunities and competitive advantages
- Mention target audience and their pain points this solves

🚀 **Detailed Implementation Roadmap**:
Phase 1 (Weeks 1-4): Initial setup and validation steps
Phase 2 (Months 2-3): Development and testing phase  
Phase 3 (Months 4-6): Launch and scaling strategies
Include specific actions, tools, and resources needed for each phase

💰 **Business Model & Monetization**:
- Revenue streams and pricing strategies
- Cost structure and investment requirements
- Break-even analysis and growth projections

⚠️ **Challenges & Risk Mitigation**:
- Technical, market, and operational challenges
- Specific strategies to overcome each challenge
- Contingency plans and alternative approaches

🎯 **Success Metrics & KPIs**:
- Key performance indicators to track
- Milestones and success benchmarks
- Tools for measuring progress

🔗 **Resources & Next Steps**:
- Recommended tools, platforms, and services
- Learning resources and skill requirements
- Immediate action items to get started

Keep the explanation comprehensive but practical, around 400-500 words total.`;
  }

  getFallbackExplanation(idea, subcategory) {
    const explanations = {
      // Technology explanations
      technology: `📋 OVERVIEW
This technology concept "${idea}" addresses the growing need for innovative solutions in our digital-first world. It leverages current technological trends to solve real-world problems and create value for users across various industries.

💡 KEY BENEFITS
• Innovation Leadership: Positions you at the forefront of technological advancement
• Market Opportunity: Addresses gaps in current technology solutions
• Scalability: Built to grow with increasing user demands
• Efficiency: Streamlines processes and reduces operational costs

🚀 IMPLEMENTATION STEPS
1. Research current technology landscape and identify opportunities
2. Develop proof of concept with core functionality
3. Test with early adopters and gather feedback
4. Iterate and scale based on market response

⚠️ POTENTIAL CHALLENGES
Technical complexity, rapid technology changes, and competition from established players. Focus on unique value proposition and user experience.`,

      business: `📋 OVERVIEW
This business concept "${idea}" targets current market opportunities and addresses specific customer pain points through innovative approaches to traditional business challenges.

�  KEY BENEFITS
• Solves real customer problems with measurable impact
• Market opportunity for sustainable growth
• Potential for recurring revenue streams
• Competitive advantage through differentiation

🚀 IMPLEMENTATION STEPS
1. Validate the problem with potential customers through research
2. Develop minimum viable solution with core features
3. Test business model with pilot customers
4. Scale operations based on validated customer feedback

⚠️ POTENTIAL CHALLENGES
Market validation, competition, and resource allocation. Start with customer research and build incrementally.`,

      health: `📋 OVERVIEW
This health and wellness concept "${idea}" addresses the growing focus on personal health and wellbeing in modern society. It combines evidence-based approaches with practical implementation.

💡 KEY BENEFITS
• Improves quality of life and health outcomes
• Addresses growing wellness market demand
• Preventive approach reduces long-term healthcare costs
• Scalable across different demographics

🚀 IMPLEMENTATION STEPS
1. Research scientific evidence and best practices
2. Develop user-friendly implementation methods
3. Test with focus groups and gather health data
4. Scale through partnerships with healthcare providers

⚠️ POTENTIAL CHALLENGES
Regulatory compliance, scientific validation, and behavior change resistance. Focus on evidence-based approaches and gradual implementation.`,

      education: `📋 OVERVIEW
This educational concept "${idea}" leverages modern learning science and technology to improve knowledge acquisition and skill development for learners of all ages.

💡 KEY BENEFITS
• Enhances learning effectiveness and retention
• Addresses diverse learning styles and needs
• Scalable across different educational contexts
• Measurable improvement in learning outcomes

🚀 IMPLEMENTATION STEPS
1. Research learning science and pedagogical best practices
2. Develop curriculum and learning materials
3. Pilot with test groups and measure learning outcomes
4. Scale through educational institutions and partnerships

⚠️ POTENTIAL CHALLENGES
Educational standards compliance, technology adoption, and measuring effectiveness. Focus on proven learning methodologies and clear metrics.`,

      entertainment: `📋 OVERVIEW
This entertainment concept "${idea}" taps into evolving consumer preferences for engaging, interactive, and personalized entertainment experiences in the digital age.

💡 KEY BENEFITS
• Meets growing demand for innovative entertainment
• Creates engaging user experiences and community
• Multiple monetization opportunities
• Scalable across different platforms and demographics

🚀 IMPLEMENTATION STEPS
1. Research audience preferences and entertainment trends
2. Develop engaging content and user experience
3. Test with target audience and gather engagement data
4. Scale through content partnerships and platform expansion

⚠️ POTENTIAL CHALLENGES
Content creation costs, audience acquisition, and platform competition. Focus on unique value proposition and community building.`,

      // Blog post explanations
      tech_innovations: `📋 OVERVIEW
This blog post idea "${idea}" addresses the need for accessible, informative content about cutting-edge technology trends and their practical applications.

💡 KEY BENEFITS
• Establishes thought leadership in technology space
• Attracts engaged audience interested in innovation
• Creates shareable, valuable content for professionals
• Builds authority and credibility in tech industry

🚀 IMPLEMENTATION STEPS
1. Research latest technology trends and developments
2. Interview experts and gather unique insights
3. Create comprehensive, well-researched content
4. Promote through relevant channels and communities

⚠️ POTENTIAL CHALLENGES
Keeping up with rapid tech changes, technical accuracy, and standing out in crowded content space. Focus on unique angles and expert insights.`,

      startup_strategies: `📋 OVERVIEW
This startup-focused blog post "${idea}" provides actionable insights for entrepreneurs navigating the challenges of building and scaling new businesses.

💡 KEY BENEFITS
• Provides valuable guidance for entrepreneur audience
• Builds authority in startup and business space
• Creates networking opportunities with founders
• Generates leads for business services

🚀 IMPLEMENTATION STEPS
1. Research successful startup case studies and strategies
2. Interview experienced entrepreneurs and investors
3. Create actionable, practical content with examples
4. Share in entrepreneur communities and networks

⚠️ POTENTIAL CHALLENGES
Balancing theoretical knowledge with practical experience, avoiding generic advice, and reaching target audience. Focus on specific, actionable insights.`,

      wellness_tips: `📋 OVERVIEW
This wellness blog post "${idea}" addresses the growing interest in health optimization and provides practical, science-based guidance for better living.

💡 KEY BENEFITS
• Serves growing wellness-conscious audience
• Provides actionable health improvement strategies
• Builds trust through evidence-based content
• Creates opportunities for wellness partnerships

🚀 IMPLEMENTATION STEPS
1. Research scientific studies and wellness best practices
2. Consult with health professionals for accuracy
3. Create practical, implementable wellness strategies
4. Share through health and wellness communities

⚠️ POTENTIAL CHALLENGES
Medical accuracy, avoiding health claims, and cutting through wellness noise. Focus on evidence-based, practical approaches.`,

      learning_techniques: `📋 OVERVIEW
This learning-focused blog post "${idea}" helps readers improve their ability to acquire new skills and knowledge more effectively.

💡 KEY BENEFITS
• Addresses universal need for better learning methods
• Appeals to students, professionals, and lifelong learners
• Creates evergreen, valuable content
• Builds authority in education and development space

🚀 IMPLEMENTATION STEPS
1. Research cognitive science and learning psychology
2. Test techniques and gather effectiveness data
3. Create step-by-step implementation guides
4. Share in educational and professional communities

⚠️ POTENTIAL CHALLENGES
Scientific accuracy, individual learning differences, and measuring effectiveness. Focus on proven, adaptable techniques.`,

      creative_writing: `📋 OVERVIEW
This creative writing blog post "${idea}" helps aspiring and experienced writers improve their craft and overcome common writing challenges.

💡 KEY BENEFITS
• Serves dedicated writing community audience
• Provides practical writing improvement strategies
• Builds authority in creative writing space
• Creates opportunities for writing course sales

🚀 IMPLEMENTATION STEPS
1. Research writing techniques and successful author methods
2. Interview published authors and writing experts
3. Create practical exercises and examples
4. Share in writing communities and workshops

⚠️ POTENTIAL CHALLENGES
Subjective nature of writing advice, diverse writing styles, and competitive content space. Focus on practical, tested techniques.`,

      // Social Media Content explanations
      viral_trends: `📋 OVERVIEW
This viral social media content idea "${idea}" leverages current platform algorithms and user behavior to maximize reach and engagement.

💡 KEY BENEFITS
• Increases brand visibility and reach exponentially
• Builds engaged community around your content
• Creates opportunities for partnerships and collaborations
• Drives traffic and conversions through viral exposure

🚀 IMPLEMENTATION STEPS
1. Research current trending topics and formats
2. Create authentic, shareable content with unique angle
3. Optimize posting timing and hashtag strategy
4. Engage actively with audience to boost algorithm performance

⚠️ POTENTIAL CHALLENGES
Algorithm changes, content saturation, and maintaining authenticity while trending. Focus on genuine value and community building.`,

      engagement_tips: `📋 OVERVIEW
This social media engagement strategy "${idea}" focuses on building meaningful connections and interactions with your audience across platforms.

💡 KEY BENEFITS
• Increases audience loyalty and community strength
• Improves content visibility through algorithm boost
• Creates opportunities for user-generated content
• Builds trust and brand authority through authentic interaction

🚀 IMPLEMENTATION STEPS
1. Analyze audience behavior and preferences
2. Develop consistent engagement protocols and responses
3. Create interactive content formats and calls-to-action
4. Monitor and respond to community feedback regularly

⚠️ POTENTIAL CHALLENGES
Time investment, maintaining consistency, and scaling personal engagement. Focus on authentic interactions and community building systems.`,

      // Social Media Captions explanations
      inspirational: `📋 OVERVIEW
This inspirational social media caption "${idea}" aims to motivate and uplift your audience while building emotional connection with your brand.

💡 KEY BENEFITS
• Creates emotional connection with audience
• Increases engagement through relatable content
• Builds positive brand association and loyalty
• Encourages sharing and community building

🚀 IMPLEMENTATION STEPS
1. Identify audience pain points and aspirations
2. Craft authentic, personal messages with universal appeal
3. Include relevant visuals and calls-to-action
4. Monitor engagement and adjust tone based on response

⚠️ POTENTIAL CHALLENGES
Avoiding clichés, maintaining authenticity, and resonating across diverse audiences. Focus on genuine experiences and universal truths.`,

      // Startup Ideas explanations
      tech_startups: `📋 OVERVIEW
This tech startup idea "${idea}" leverages emerging technologies to solve specific market problems and create scalable business opportunities.

💡 KEY BENEFITS
• Addresses growing market demand for tech solutions
• High scalability potential with digital products
• Opportunity for significant return on investment
• Potential for rapid growth and market disruption

🚀 IMPLEMENTATION STEPS
1. Validate market need through customer research
2. Develop minimum viable product with core features
3. Secure initial funding and build technical team
4. Launch, iterate, and scale based on user feedback

⚠️ POTENTIAL CHALLENGES
Technical complexity, funding requirements, and intense competition. Focus on unique value proposition and strong execution.`,

      ecommerce: `📋 OVERVIEW
This e-commerce business idea "${idea}" capitalizes on online shopping trends and consumer behavior to create profitable retail opportunities.

💡 KEY BENEFITS
• Access to global market without physical limitations
• Lower overhead costs compared to traditional retail
• Scalable business model with automation potential
• Multiple revenue streams and partnership opportunities

🚀 IMPLEMENTATION STEPS
1. Research target market and competitor landscape
2. Source products and establish supply chain relationships
3. Build e-commerce platform and payment systems
4. Launch marketing campaigns and optimize conversions

⚠️ POTENTIAL CHALLENGES
Inventory management, shipping logistics, and customer acquisition costs. Focus on niche markets and exceptional customer experience.`
    };

    return explanations[subcategory] || explanations.business;
  }

  // Method to check if OpenAI is available
  isOpenAIEnabled() {
    return this.openaiEnabled;
  }
}

module.exports = new OpenAIService();