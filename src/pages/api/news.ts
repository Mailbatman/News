import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { analyzeNewsContent } from '@/util/gemini';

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

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fromDate = sevenDaysAgo.toISOString().split('T')[0];
    
    // Clean and prepare the company name for search
    const searchQuery = (company as string)
      .replace(/\s+/g, ' ')  // normalize spaces
      .trim();
      
    const newsApiUrl = `https://newsapi.org/v2/everything?q="${encodeURIComponent(searchQuery)}"&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=10&apiKey=${process.env.GOOGLE_NEWS_API_KEY}`;
    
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
      return res.status(404).json({ 
        error: 'No news articles found',
        articles: [],
        analysis: {
          positivePoints: ["No news articles found for analysis"],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: [],
          marketImpact: []
        }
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
      return res.status(404).json({ 
        error: 'No valid content found for analysis',
        articles: [],
        analysis: {
          positivePoints: ["No valid content found for analysis"],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: [],
          marketImpact: []
        }
      });
    }

    console.log('Analyzing content length:', articlesContent.length);
    const analysis = await analyzeNewsContent(articlesContent, company as string);
    
    // Log the analysis for debugging
    console.log('Analysis for ' + company + ':', JSON.stringify(analysis, null, 2));

    if (!analysis || typeof analysis !== 'object') {
      throw new Error('Invalid analysis response');
    }

    // Return both the articles and the analysis
    return res.status(200).json({
      articles: data.articles.map((article: any) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        publishedAt: article.publishedAt,
        source: article.source?.name || new URL(article.url).hostname.replace('www.', ''),
      })),
      analysis
    });
  } catch (error) {
    console.error('Error fetching news:', error);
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
  }
}