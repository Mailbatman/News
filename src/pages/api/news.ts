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

const fetchWithRetry = async (url: string, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Attempt ${i + 1} to fetch news from:`, url.replace(/apiKey=([^&]+)/, 'apiKey=[REDACTED]'));
      
      const response = await fetch(url);
      console.log('Raw response status:', response.status);
      console.log('Raw response headers:', JSON.stringify(Object.fromEntries(response.headers.entries())));
      
      const text = await response.text(); // Get raw response text
      console.log('Raw response body:', text);
      
      let data;
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        throw new Error(`Invalid JSON response: ${text}`);
      }
      
      if (response.status === 429) {
        console.error('Rate limit response:', data);
        throw new Error(`Rate limit exceeded: ${JSON.stringify(data)}`);
      }
      
      if (data.status === 'error') {
        console.error('API error response:', data);
        throw new Error(`News API error: ${data.message || JSON.stringify(data)}`);
      }
      
      return data;
    } catch (error) {
      console.error(`Attempt ${i + 1} failed:`, error);
      if (i === retries - 1) throw error;
      console.log(`Waiting ${delay * (i + 1)}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set headers for SSE and disable caching
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable Nginx buffering
  
  console.log('News API request received:', {
    method: req.method,
    query: req.query,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(req, res);
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError) {
    console.error('Auth error:', authError);
    return res.status(401).json({ error: 'Authentication error', details: authError });
  }

  if (!user) {
    return res.status(401).json({ error: 'No user found' });
  }

  const { company } = req.query;

  if (!company) {
    return res.status(400).json({ error: 'Company parameter is required' });
  }

  try {
    if (!process.env.GOOGLE_NEWS_API_KEY) {
      throw new Error('GOOGLE_NEWS_API_KEY is not set');
    }

    const dateRange = (req.query.dateRange as string) || 'week';
    const daysToSubtract = dateRange === 'day' ? 1 : dateRange === 'week' ? 7 : 30;
    
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - daysToSubtract);
    const fromDateStr = fromDate.toISOString().split('T')[0];
    
    // Clean and prepare the company name for search
    const searchQuery = (company as string)
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, ' ')     // normalize spaces
      .trim();
      
    console.log('Prepared search query:', searchQuery);
      
    const newsApiUrl = `https://newsapi.org/v2/everything?q="${encodeURIComponent(searchQuery)}"&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=10&excludeDomains=indiatimes.com,globenewswire.com,etfdailynews.com&apiKey=${process.env.GOOGLE_NEWS_API_KEY}`;
    
    const data = await fetchWithRetry(newsApiUrl);

    console.log('News API Response:', {
      status: data.status,
      totalResults: data.totalResults,
      articlesCount: data.articles?.length
    });

    if (!data.articles || data.articles.length === 0) {
      return res.status(200).json({ 
        articles: [],
        analysis: {
          positivePoints: [],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: ['No recent news found for this company'],
          marketImpact: []
        }
      });
    }

    // Process articles with categories and relevance scores
    const processedArticles: NewsArticle[] = data.articles.map((article: any) => {
      console.log('Processing article:', {
        title: article.title,
        url: article.url,
        source: article.source?.name
      });
      
      return {
        title: article.title || '',
        description: article.description || '',
        url: article.url || '',
        publishedAt: article.publishedAt || new Date().toISOString(),
        source: article.source?.name || new URL(article.url).hostname.replace('www.', ''),
        category: categorizeNews(article),
        relevanceScore: calculateRelevanceScore(article)
      };
    });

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

    console.log('Articles content length:', articlesContent.length);

    if (!articlesContent) {
      return res.status(200).json({ 
        articles: processedArticles,
        analysis: {
          positivePoints: [],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: ['No content available for analysis'],
          marketImpact: []
        }
      });
    }

    // Set up streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send articles first
    res.write(`data: ${JSON.stringify({
      type: 'articles',
      data: processedArticles
    })}\n\n`);

    // Start analysis with streaming
    console.log('Starting streaming analysis for:', searchQuery);
    const analysisGenerator = analyzeNewsContent(articlesContent, searchQuery);
    
    for await (const analysisUpdate of analysisGenerator) {
      console.log('Analysis update:', analysisUpdate);
      res.write(`data: ${JSON.stringify({
        type: 'analysis',
        data: analysisUpdate
      })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (error: any) {
    console.error('Detailed error:', {
      message: error.message,
      stack: error.stack,
      cause: error.cause,
    });
    
    // Let the error propagate to see the full stack trace
    throw error;
  }
}