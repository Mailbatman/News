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

// Enhanced logging utility
const logApiEvent = (eventType: string, data: any) => {
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({
    timestamp,
    eventType,
    ...data
  }));
};

const fetchNewsApiAi = async (query: string, dateRange: string, categories?: string | string[]) => {
  const requestId = Math.random().toString(36).substring(7);
  logApiEvent('newsapi_request_start', { requestId, query, dateRange });

  // Increased timeout to 120 seconds
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
    logApiEvent('newsapi_request_timeout', { requestId, query, dateRange });
  }, 110000); // Reduced to 110 seconds to ensure we respond before Vercel's 120s limit

  const daysToSubtract = dateRange === 'day' ? 1 : dateRange === 'week' ? 7 : 30;
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - daysToSubtract);
  const dateStartStr = fromDate.toISOString().split('T')[0];

  const params = {
    ...(categories && { categoryUri: categories }),
    keyword: query,
    keywordLoc: "body,title",
    dateStart: dateStartStr,
    lang: "eng",
    ignoreKeyword: "share price",
    ignoreKeywordLoc: "body,title",
    isDuplicateFilter: "skipDuplicates",
    resultType: "articles",
    articlesSortBy: "date",
    articlesCount: 20,
    articlesSortByAsc: false,
    articlesArticleBodyLen: -1,
    articleHasImage: true,
    apiKey: process.env.NEWSAPI_AI_KEY,
    dataType: ["news", "pr"],
    includeArticleCategories: true,
    includeArticleLocation: true,
    includeArticleSentiment: true
  };

  logApiEvent('newsapi_request_params', {
    requestId,
    url: 'https://eventregistry.org/api/v1/article/getArticles',
    query,
    dateRange,
    dateStart: params.dateStart,
    hasApiKey: !!process.env.NEWSAPI_AI_KEY
  });

  try {
    const startTime = Date.now();
    const response = await fetch('https://eventregistry.org/api/v1/article/getArticles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(params),
      signal: controller.signal
    });
    
    clearTimeout(timeout);
    const responseTime = Date.now() - startTime;
    
    logApiEvent('newsapi_response_received', {
      requestId,
      status: response.status,
      responseTime,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      const errorText = await response.text();
      logApiEvent('newsapi_error_response', {
        requestId,
        status: response.status,
        statusText: response.statusText,
        errorText
      });
      throw new Error(`NewsAPI.ai error: ${response.status}. Details: ${errorText}`);
    }

    const data = await response.json();
    
    logApiEvent('newsapi_success_response', {
      requestId,
      articleCount: data.articles?.results?.length || 0,
      responseTime
    });
    
    return data;
  } catch (error: any) {
    clearTimeout(timeout);
    
    logApiEvent('newsapi_request_failed', {
      requestId,
      errorMessage: error.message,
      errorStack: error.stack,
      query,
      dateRange
    });
    throw error;
  }
};

const processArticle = (article: any): NewsArticle => {
  try {
    return {
      title: article.title || '',
      description: article.description || '',
      url: article.url || '',
      publishedAt: article.dateTime || new Date().toISOString(),
      source: article.source?.title || (article.url ? new URL(article.url).hostname.replace('www.', '') : 'Unknown Source'),
      category: categorizeNews(article) || 'Other',
      relevanceScore: calculateRelevanceScore(article) || 0,
      sentiment: article.sentiment || 0,
      location: article.location || null,
      industry: article.categories?.filter((c: any) => c.type === 'industry')?.[0]?.label || null
    };
  } catch (error) {
    logApiEvent('article_processing_error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      articleTitle: article.title
    });
    return {
      title: article.title || 'Untitled',
      description: article.body || article.description || 'No description available',
      url: article.url || '#',
      publishedAt: article.dateTime || new Date().toISOString(),
      source: 'Unknown Source',
      category: 'Other',
      relevanceScore: 0,
      sentiment: 0,
      location: null,
      industry: null
    };
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const requestId = Math.random().toString(36).substring(7);
  const startTime = Date.now();

  logApiEvent('api_request_start', {
    requestId,
    method: req.method,
    query: req.query,
    headers: req.headers
  });

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  if (req.method !== 'GET') {
    logApiEvent('api_method_not_allowed', { requestId, method: req.method });
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = createClient(req, res);
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    logApiEvent('api_authentication_failed', { requestId, error: authError });
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { company } = req.query;

  if (!company) {
    logApiEvent('api_missing_parameter', { requestId, parameter: 'company' });
    return res.status(400).json({ error: 'Company parameter is required' });
  }

  try {
    if (!process.env.NEWSAPI_AI_KEY) {
      throw new Error('NEWSAPI_AI_KEY is not set');
    }

    const dateRange = (req.query.dateRange as string) || 'week';
    const searchQuery = (company as string)
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const categories = req.query.categories ? 
      Array.isArray(req.query.categories) ? 
        req.query.categories : 
        [req.query.categories as string] : 
      undefined;

    const data = await fetchNewsApiAi(searchQuery, dateRange, categories);

    if (!data.articles || !data.articles.results || data.articles.results.length === 0) {
      logApiEvent('api_no_articles_found', { requestId, company: searchQuery });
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

    const processedArticles: NewsArticle[] = data.articles.results.map(processArticle);

    const articlesContent = processedArticles
      .map(article => `${article.title}\n${article.description}`)
      .join('\n\n')
      .slice(0, 5000);

    if (!articlesContent) {
      logApiEvent('api_no_content_for_analysis', { requestId });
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

    const analysis = await analyzeNewsContent(articlesContent, searchQuery).next();
    
    const responseTime = Date.now() - startTime;
    logApiEvent('api_request_complete', {
      requestId,
      responseTime,
      articleCount: processedArticles.length
    });

    return res.status(200).json({
      articles: processedArticles,
      analysis: analysis.value,
      timestamp: Date.now()
    });

  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    logApiEvent('api_request_error', {
      requestId,
      errorMessage: error.message,
      errorStack: error.stack,
      responseTime
    });
    
    if (error.message.includes('Rate limit')) {
      return res.status(429).json({ 
        error: 'Too many requests',
        message: 'Please try again later'
      });
    }
    
    // If we have processed articles but analysis failed (including timeout),
    // return the articles with empty analysis
    if (typeof processedArticles !== 'undefined' && processedArticles.length > 0) {
      logApiEvent('api_partial_success', {
        requestId,
        articleCount: processedArticles.length,
        error: error.message
      });
      
      return res.status(200).json({
        articles: processedArticles,
        analysis: {
          positivePoints: [],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: ['Analysis unavailable at the moment'],
          marketImpact: []
        },
        error: error.name === 'AbortError' ? 
          'Analysis timed out but articles are available' : 
          'Analysis failed but articles are available'
      });
    }
    
    // If we have no articles at all, return appropriate error
    if (error.name === 'AbortError') {
      return res.status(504).json({
        error: 'Gateway Timeout',
        message: 'The request took too long to complete'
      });
    }
    
    return res.status(500).json({ 
      error: 'Internal server error', 
      message: 'Failed to fetch or process news data'
    });
  }
}