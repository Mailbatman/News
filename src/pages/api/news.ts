import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { analyzeNewsContent } from '@/util/gemini';
import { categorizeNews, calculateRelevanceScore } from '@/util/newsCategories';
import { NewsArticle } from '@/types/news';

export const config = {
  api: {
    responseLimit: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('News API request received:', {
    method: req.method,
    query: req.query,
    timestamp: new Date().toISOString()
  });

  if (req.method !== 'GET') {
    console.error('Invalid method:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(req, res);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { company } = req.query;

  if (!company) {
    return res.status(400).json({ error: 'Company parameter is required' });
  }

  try {
    if (!process.env.GOOGLE_NEWS_API_KEY) {
      console.error('GOOGLE_NEWS_API_KEY is not set');
      throw new Error('News API configuration error');
    }

    // Get date range from query parameters
    const dateRange = (req.query.dateRange as string) || 'week';
    const daysToSubtract = dateRange === 'day' ? 1 : dateRange === 'week' ? 7 : 30;
    
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - daysToSubtract);
    const fromDateStr = fromDate.toISOString().split('T')[0];
    
    // Clean and prepare the company name for search
    const searchQuery = (company as string)
      .replace(/\s+/g, ' ')  // normalize spaces
      .trim();
      
    const newsApiUrl = `https://newsapi.org/v2/everything?q="${encodeURIComponent(searchQuery)}"&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=10&excludeDomains=indiatimes.com,globenewswire.com,etfdailynews.com&apiKey=${process.env.GOOGLE_NEWS_API_KEY}`;
    
    console.log('Fetching news from URL:', newsApiUrl.replace(process.env.GOOGLE_NEWS_API_KEY!, '[REDACTED]'));
    const response = await fetch(newsApiUrl);
    const data = await response.json();
    
    console.log('News API Response:', {
      status: data.status,
      totalResults: data.totalResults,
      errorMessage: data.message,
    });

    if (data.status === 'error') {
      console.error('NewsAPI Error:', data);
      throw new Error(data.message || 'News API returned an error');
    }

    if (!data.articles || data.articles.length === 0) {
      return res.status(200).json({ 
        articles: [],
        analysis: null
      });
    }

    // Prepare content for analysis
    const articlesContent = data.articles
      .map((article: any) => {
        const content = [
          article.title,
          article.description,
          article.content
        ].filter(Boolean).join('\n');
        return content.trim();
      })
      .filter((content: string) => content.length > 0)
      .join('\n\n');

    if (!articlesContent) {
      return res.status(200).json({ 
        articles: [],
        analysis: null
      });
    }

    // Set up streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Process articles with categories and relevance scores
    const processedArticles: NewsArticle[] = data.articles.map((article: any) => ({
      title: article.title,
      description: article.description,
      url: article.url,
      publishedAt: article.publishedAt,
      source: article.source?.name || new URL(article.url).hostname.replace('www.', ''),
      category: categorizeNews(article),
      relevanceScore: calculateRelevanceScore(article)
    }));

    // Send articles first
    res.write(`data: ${JSON.stringify({
      type: 'articles',
      data: processedArticles
    })}\n\n`);

    // Start analysis with streaming
    console.log('Starting streaming analysis for:', company);
    const analysisGenerator = analyzeNewsContent(articlesContent, company as string);
    
    for await (const analysisUpdate of analysisGenerator) {
      res.write(`data: ${JSON.stringify({
        type: 'analysis',
        data: analysisUpdate
      })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Error fetching news:', error);
    if (!res.headersSent) {
      return res.status(500).json({ 
        error: 'Failed to fetch news',
        articles: [],
        analysis: {
          positivePoints: ["Error occurred while analyzing news"],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: [],
          marketImpact: []
        }
      });
    } else {
      res.write(`data: ${JSON.stringify({
        type: 'error',
        error: 'Failed to complete analysis'
      })}\n\n`);
      res.end();
    }
  }
}