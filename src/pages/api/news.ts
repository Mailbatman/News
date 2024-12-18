import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { analyzeNewsContent } from '@/util/gemini';
import { categorizeNews, calculateRelevanceScore } from '@/util/newsCategories';
import { NewsArticle } from '@/types/news';

export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

const fetchWithTimeout = async (url: string, timeout = 15000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'NewsAnalyzer/1.0'
      }
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

const fetchWithRetry = async (url: string, retries = 3, delay = 1000) => {
  let lastError = null;
  
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Attempt ${i + 1} to fetch news`);
      
      const response = await fetchWithTimeout(url);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('News API error response:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        
        if (response.status === 429) {
          throw new Error('Rate limit exceeded');
        }
        
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      
      try {
        return JSON.parse(text);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', text);
        throw new Error('Invalid JSON response from News API');
      }
    } catch (error) {
      console.error(`Attempt ${i + 1} failed:`, error);
      lastError = error;
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  
  throw lastError || new Error('All retry attempts failed');
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set cache control headers
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(req, res);
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return res.status(401).json({ error: 'Authentication required' });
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
      
    const newsApiUrl = `https://newsapi.org/v2/everything?q="${encodeURIComponent(searchQuery)}"&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=10&excludeDomains=indiatimes.com,globenewswire.com,etfdailynews.com&apiKey=${process.env.GOOGLE_NEWS_API_KEY}`;
    
    const data = await fetchWithRetry(newsApiUrl);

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
    const processedArticles: NewsArticle[] = data.articles.map((article: any) => ({
      title: article.title || '',
      description: article.description || '',
      url: article.url || '',
      publishedAt: article.publishedAt || new Date().toISOString(),
      source: article.source?.name || new URL(article.url).hostname.replace('www.', ''),
      category: categorizeNews(article),
      relevanceScore: calculateRelevanceScore(article)
    }));

    // Prepare content for analysis
    const articlesContent = processedArticles
      .map(article => `${article.title}\n${article.description}`)
      .join('\n\n')
      .slice(0, 5000); // Limit content length for analysis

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

    // Perform analysis
    const analysis = await analyzeNewsContent(articlesContent, searchQuery).next();
    
    return res.status(200).json({
      articles: processedArticles,
      analysis: analysis.value,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error('API Error:', {
      message: error.message,
      stack: error.stack,
    });
    
    // Return appropriate error response
    if (error.message.includes('Rate limit')) {
      return res.status(429).json({ 
        error: 'Too many requests',
        message: 'Please try again later'
      });
    }
    
    return res.status(500).json({ 
      error: 'Internal server error', 
      message: 'Failed to fetch or process news data'
    });
  }
}