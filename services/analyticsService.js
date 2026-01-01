const fs = require('fs').promises;
const path = require('path');

class AnalyticsService {
  constructor() {
    this.dataDir = path.join(__dirname, '..', 'data');
    this.analyticsFile = path.join(this.dataDir, 'analytics.json');
    this.ensureDataDirectory();
  }

  async ensureDataDirectory() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating data directory:', error.message);
    }
  }

  async trackEvent(userId, event, data = {}) {
    try {
      let analytics = {};
      
      try {
        const fileData = await fs.readFile(this.analyticsFile, 'utf8');
        analytics = JSON.parse(fileData);
      } catch (error) {
        // File doesn't exist, start fresh
      }

      if (!analytics.users) analytics.users = {};
      if (!analytics.events) analytics.events = [];
      if (!analytics.stats) analytics.stats = {};

      // Track user activity
      if (!analytics.users[userId]) {
        analytics.users[userId] = {
          firstSeen: new Date().toISOString(),
          totalEvents: 0,
          categories: {},
          lastActive: new Date().toISOString()
        };
      }

      analytics.users[userId].totalEvents++;
      analytics.users[userId].lastActive = new Date().toISOString();

      // Track category usage
      if (data.category) {
        analytics.users[userId].categories[data.category] = 
          (analytics.users[userId].categories[data.category] || 0) + 1;
      }

      // Track global events
      analytics.events.push({
        userId,
        event,
        data,
        timestamp: new Date().toISOString()
      });

      // Keep only last 1000 events
      if (analytics.events.length > 1000) {
        analytics.events = analytics.events.slice(-1000);
      }

      // Update global stats
      analytics.stats.totalUsers = Object.keys(analytics.users).length;
      analytics.stats.totalEvents = analytics.events.length;
      analytics.stats.lastUpdated = new Date().toISOString();

      await fs.writeFile(this.analyticsFile, JSON.stringify(analytics, null, 2));
    } catch (error) {
      console.error('Error tracking event:', error.message);
    }
  }

  async getUserStats(userId) {
    try {
      const fileData = await fs.readFile(this.analyticsFile, 'utf8');
      const analytics = JSON.parse(fileData);
      
      const userStats = analytics.users[userId];
      if (!userStats) {
        return { totalEvents: 0, categories: {}, firstSeen: null, lastActive: null };
      }

      return userStats;
    } catch (error) {
      return { totalEvents: 0, categories: {}, firstSeen: null, lastActive: null };
    }
  }

  async getGlobalStats() {
    try {
      const fileData = await fs.readFile(this.analyticsFile, 'utf8');
      const analytics = JSON.parse(fileData);
      
      return analytics.stats || { totalUsers: 0, totalEvents: 0 };
    } catch (error) {
      return { totalUsers: 0, totalEvents: 0 };
    }
  }
}

module.exports = new AnalyticsService();