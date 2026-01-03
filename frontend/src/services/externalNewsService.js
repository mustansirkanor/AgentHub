// src/services/externalNewsService.js
import axios from 'axios'

const NEWSDATA_API_KEY = import.meta.env.VITE_NEWSDATA_API_KEY || 'YOUR_API_KEY_HERE'
const NEWSDATA_BASE_URL = 'https://newsdata.io/api/1'

class ExternalNewsService {
  // Fetch AI/Tech news from NewsData.io
  async getAINews(limit = 10) {
    try {
      const response = await axios.get(`${NEWSDATA_BASE_URL}/news`, {
        params: {
          apikey: NEWSDATA_API_KEY,
          q: 'artificial intelligence OR machine learning OR AI agents',
          language: 'en',
          category: 'technology',
          size: limit
        }
      })
      
      return response.data.results.map(article => ({
        id: article.article_id,
        title: article.title,
        description: article.description,
        url: article.link,
        image: article.image_url,
        source: article.source_id,
        publishedAt: article.pubDate,
        category: 'AI & Technology'
      }))
    } catch (error) {
      console.error('NewsData API error:', error)
      return []
    }
  }

  // Fetch learning resources from Dev.to (no API key needed)
  async getDevToArticles(tag = 'ai', limit = 10) {
    try {
      const response = await axios.get('https://dev.to/api/articles', {
        params: {
          tag: tag,
          per_page: limit,
          top: 7 // Get articles from last 7 days
        }
      })
      
      return response.data.map(article => ({
        id: article.id,
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.cover_image || article.social_image,
        author: article.user.name,
        publishedAt: article.published_at,
        readTime: `${article.reading_time_minutes} min read`,
        tags: article.tag_list,
        reactions: article.public_reactions_count
      }))
    } catch (error) {
      console.error('Dev.to API error:', error)
      return []
    }
  }

  // Fetch HackerNews top stories (completely free)
  async getHackerNewsStories(limit = 10) {
    try {
      // Get top story IDs
      const topStoriesResponse = await axios.get(
        'https://hacker-news.firebaseio.com/v0/topstories.json'
      )
      const topStoryIds = topStoriesResponse.data.slice(0, limit)
      
      // Fetch details for each story
      const storyPromises = topStoryIds.map(id =>
        axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
      )
      const stories = await Promise.all(storyPromises)
      
      return stories.map(response => ({
        id: response.data.id,
        title: response.data.title,
        url: response.data.url || `https://news.ycombinator.com/item?id=${response.data.id}`,
        author: response.data.by,
        score: response.data.score,
        comments: response.data.descendants || 0,
        publishedAt: new Date(response.data.time * 1000).toISOString()
      }))
    } catch (error) {
      console.error('HackerNews API error:', error)
      return []
    }
  }

  // Fetch multiple ML/AI-related Dev.to articles
  async getMLLearningResources() {
    try {
      const tags = ['machinelearning', 'ai', 'python', 'deeplearning']
      const articlesPerTag = 3
      
      const allArticles = await Promise.all(
        tags.map(tag => this.getDevToArticles(tag, articlesPerTag))
      )
      
      // Flatten and remove duplicates
      const uniqueArticles = allArticles
        .flat()
        .reduce((acc, article) => {
          if (!acc.find(a => a.id === article.id)) {
            acc.push(article)
          }
          return acc
        }, [])
        .slice(0, 12) // Limit to 12 articles
      
      return uniqueArticles
    } catch (error) {
      console.error('Error fetching learning resources:', error)
      return []
    }
  }

  // Combined news feed (NewsData + HackerNews)
  async getCombinedNewsFeed(limit = 15) {
    try {
      const [aiNews, hnStories] = await Promise.all([
        this.getAINews(Math.ceil(limit / 2)),
        this.getHackerNewsStories(Math.ceil(limit / 2))
      ])
      
      // Merge and sort by date
      const combined = [
        ...aiNews,
        ...hnStories.map(story => ({
          ...story,
          description: `${story.score} points • ${story.comments} comments`,
          image: null,
          source: 'HackerNews',
          category: 'Tech News'
        }))
      ].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      
      return combined.slice(0, limit)
    } catch (error) {
      console.error('Error fetching combined feed:', error)
      return []
    }
  }
}

export const externalNewsService = new ExternalNewsService()
