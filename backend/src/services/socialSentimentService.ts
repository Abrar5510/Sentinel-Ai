import axios from 'axios';

export class SocialSentimentService {
  async getSentiment(protocolName: string): Promise<number> {
    try {
      if (!process.env.NEWS_API_KEY) {
        return 50; // Neutral default
      }
      
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: `${protocolName} DeFi`,
          apiKey: process.env.NEWS_API_KEY,
          language: 'en',
          pageSize: 20
        }
      });
      
      if (!response.data.articles || response.data.articles.length === 0) {
        return 50;
      }
      
      const negativeWords = ['hack', 'exploit', 'rug', 'scam', 'risk'];
      const positiveWords = ['secure', 'growth', 'success', 'upgrade'];
      
      let positiveCount = 0;
      let negativeCount = 0;
      
      for (const article of response.data.articles) {
        const text = (article.title + ' ' + article.description).toLowerCase();
        
        if (negativeWords.some(w => text.includes(w))) negativeCount++;
        if (positiveWords.some(w => text.includes(w))) positiveCount++;
      }
      
      if (positiveCount + negativeCount === 0) return 50;
      
      return Math.round((positiveCount / (positiveCount + negativeCount)) * 100);
    } catch (error) {
      return 50;
    }
  }
}

export const socialSentimentService = new SocialSentimentService();
