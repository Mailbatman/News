import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { analyzeNewsContent } from '@/util/gemini';

export const config = {
  api: {
    responseLimit: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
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
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fromDate = sevenDaysAgo.toISOString().split('T')[0];
    
    const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(company as string)}&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=10&apiKey=${process.env.NEXT_PUBLIC_GOOGLE_NEWS_API_KEY}`;
    
    const response = await fetch(newsApiUrl);
    const data = await response.json();

    if (data.status === 'error') {
      throw new Error(data.message);
    }

    if (!data.articles || data.articles.length === 0) {
      return res.status(404).json({ error: 'No news articles found' });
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
      return res.status(404).json({ error: 'No valid content found for analysis' });
    }

    console.log('Analyzing content length:', articlesContent.length);
    const analysis = await analyzeNewsContent(articlesContent, company as string);
    
    // Log the analysis for debugging
    console.log('Analysis for ' + company + ':', JSON.stringify(analysis, null, 2));

    // Return both the articles and the analysis
    return res.status(200).json({
      articles: data.articles.map((article: any) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        publishedAt: article.publishedAt,
      })),
      analysis
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return res.status(500).json({ error: 'Failed to fetch news' });
  }
}