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

// Test function to make a sample API call
const makeTestCall = async () => {
  const testQuery = "Apple Inc";
  const testDateRange = "week";
  console.log("\n=== MAKING TEST API CALL ===\n");
  return await fetchNewsApiAi(testQuery, testDateRange);
};

const fetchNewsApiAi = async (query: string, dateRange: string, categories?: string | string[]) => {
  // Add timeout to fetch
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, 60000); // 60 second timeout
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

  console.log('NewsAPI Request Parameters:', {
    url: 'https://eventregistry.org/api/v1/article/getArticles',
    query: query,
    dateRange: dateRange,
    dateStart: params.dateStart,
    hasApiKey: !!process.env.NEWSAPI_AI_KEY
  });

  try {
    const response = await fetch('https://eventregistry.org/api/v1/article/getArticles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(params),
      signal: controller.signal
    });
    
    // Clear the timeout since the request completed
    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('NewsAPI Error Response:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: errorText
      });
      throw new Error(`NewsAPI.ai error: ${response.status}. Details: ${errorText}`);
    }

    const data = await response.json();
    
    // Log successful response structure
    console.log('NewsAPI Success Response Structure:', {
      hasArticles: !!data.articles,
      totalResults: data.articles?.results?.length || 0,
      firstArticleTitle: data.articles?.results?.[0]?.title || null
    });
    
    return data;
  } catch (error: any) {
    // Clear the timeout in case of error
    clearTimeout(timeout);
    
    console.error('NewsAPI Request Failed:', {
      error: error.message,
      stack: error.stack,
      query: query,
      dateRange: dateRange
    });
    throw error;
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // For test purposes, log the environment variable (partially)
  const apiKeyPreview = process.env.NEWSAPI_AI_KEY ? 
    `${process.env.NEWSAPI_AI_KEY.substring(0, 4)}...${process.env.NEWSAPI_AI_KEY.substring(process.env.NEWSAPI_AI_KEY.length - 4)}` : 
    'not set';
  console.log('\nAPI Key Preview:', apiKeyPreview);
  
  // Make a test call if test=true is in the query parameters
  if (req.query.test === 'true') {
    try {
      console.log('\n=== STARTING TEST CALL ===\n');
      const testResult = await makeTestCall();
      return res.status(200).json({
        testParameters: {
          query: "Apple Inc",
          dateRange: "week",
          apiKeyPresent: !!process.env.NEWSAPI_AI_KEY
        },
        testResponse: testResult
      });
    } catch (error: any) {
      console.error('\n=== TEST CALL FAILED ===\n', error);
      return res.status(500).json({
        error: 'Test call failed',
        details: error.message
      });
    }
  }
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

    // Process articles with enhanced metadata and handle potential errors
    const processedArticles: NewsArticle[] = data.articles.results.map((article: any) => {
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
        console.error('Error processing article:', error);
        // Return a safe fallback object that matches the NewsArticle interface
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
    });

    // Prepare content for analysis
    const articlesContent = processedArticles
      .map(article => `${article.title}\n${article.description}`)
      .join('\n\n')
      .slice(0, 5000);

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