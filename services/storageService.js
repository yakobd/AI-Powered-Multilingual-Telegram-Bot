const fs = require('fs').promises;
const path = require('path');

class StorageService {
  constructor() {
    this.dataDir = path.join(__dirname, '..', 'data');
    this.ensureDataDirectory();
  }

  async ensureDataDirectory() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating data directory:', error.message);
    }
  }

  async saveIdea(userId, idea, category, subcategory) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_saved.json`);
      let savedIdeas = [];
      
      try {
        const data = await fs.readFile(userFile, 'utf8');
        savedIdeas = JSON.parse(data);
      } catch (error) {
        // File doesn't exist, start with empty array
      }

      const ideaData = {
        id: Date.now(),
        idea,
        category,
        subcategory,
        savedAt: new Date().toISOString(),
        timestamp: Date.now()
      };

      savedIdeas.unshift(ideaData); // Add to beginning
      
      // Keep only last 50 ideas per user
      if (savedIdeas.length > 50) {
        savedIdeas = savedIdeas.slice(0, 50);
      }

      await fs.writeFile(userFile, JSON.stringify(savedIdeas, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving idea:', error.message);
      return false;
    }
  }

  async getSavedIdeas(userId, limit = 10) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_saved.json`);
      const data = await fs.readFile(userFile, 'utf8');
      const savedIdeas = JSON.parse(data);
      return savedIdeas.slice(0, limit);
    } catch (error) {
      return [];
    }
  }

  async deleteIdea(userId, ideaId) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_saved.json`);
      const data = await fs.readFile(userFile, 'utf8');
      let savedIdeas = JSON.parse(data);
      
      savedIdeas = savedIdeas.filter(idea => idea.id !== ideaId);
      await fs.writeFile(userFile, JSON.stringify(savedIdeas, null, 2));
      return true;
    } catch (error) {
      console.error('Error deleting idea:', error.message);
      return false;
    }
  }

  async saveExplanation(userId, idea, explanation, category, subcategory) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_explanations.json`);
      let savedExplanations = [];
      
      try {
        const data = await fs.readFile(userFile, 'utf8');
        savedExplanations = JSON.parse(data);
      } catch (error) {
        // File doesn't exist, start with empty array
      }

      const explanationData = {
        id: Date.now(),
        idea,
        explanation,
        category,
        subcategory,
        savedAt: new Date().toISOString(),
        timestamp: Date.now()
      };

      savedExplanations.unshift(explanationData); // Add to beginning
      
      // Keep only last 30 explanations per user
      if (savedExplanations.length > 30) {
        savedExplanations = savedExplanations.slice(0, 30);
      }

      await fs.writeFile(userFile, JSON.stringify(savedExplanations, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving explanation:', error.message);
      return false;
    }
  }

  async getSavedExplanations(userId, limit = 10) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_explanations.json`);
      const data = await fs.readFile(userFile, 'utf8');
      const savedExplanations = JSON.parse(data);
      return savedExplanations.slice(0, limit);
    } catch (error) {
      return [];
    }
  }

  async deleteExplanation(userId, explanationId) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_explanations.json`);
      const data = await fs.readFile(userFile, 'utf8');
      let savedExplanations = JSON.parse(data);
      
      savedExplanations = savedExplanations.filter(exp => exp.id !== explanationId);
      await fs.writeFile(userFile, JSON.stringify(savedExplanations, null, 2));
      return true;
    } catch (error) {
      console.error('Error deleting explanation:', error.message);
      return false;
    }
  }

  async getUserStats(userId) {
    try {
      const userFile = path.join(this.dataDir, `user_${userId}_saved.json`);
      const explanationsFile = path.join(this.dataDir, `user_${userId}_explanations.json`);
      
      let savedIdeas = [];
      let savedExplanations = [];
      
      try {
        const data = await fs.readFile(userFile, 'utf8');
        savedIdeas = JSON.parse(data);
      } catch (error) {
        // File doesn't exist
      }
      
      try {
        const data = await fs.readFile(explanationsFile, 'utf8');
        savedExplanations = JSON.parse(data);
      } catch (error) {
        // File doesn't exist
      }
      
      const categoryStats = {};
      savedIdeas.forEach(idea => {
        categoryStats[idea.category] = (categoryStats[idea.category] || 0) + 1;
      });

      return {
        totalSaved: savedIdeas.length,
        totalExplanations: savedExplanations.length,
        categoryBreakdown: categoryStats,
        lastSaved: savedIdeas[0]?.savedAt || null,
        lastExplanation: savedExplanations[0]?.savedAt || null
      };
    } catch (error) {
      return { 
        totalSaved: 0, 
        totalExplanations: 0, 
        categoryBreakdown: {}, 
        lastSaved: null,
        lastExplanation: null 
      };
    }
  }
}

module.exports = new StorageService();