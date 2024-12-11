import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

async function analyzeSentiment(text: string): Promise<'positive' | 'negative' | 'neutral'> {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  
  const prompt = `Analyze the sentiment of the following news article. Respond with exactly one word: 'positive', 'negative', or 'neutral'.\n\nArticle: ${text}`;
  
  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const sentiment = response.text().toLowerCase().trim();
    
    if (sentiment === 'positive' || sentiment === 'negative' || sentiment === 'neutral') {
      return sentiment as 'positive' | 'negative' | 'neutral';
    }
    return 'neutral';
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return 'neutral';
  }
}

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
    
    const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(company as string)}&language=en&from=${fromDate}&sortBy=publishedAt&pageSize=20&apiKey=${process.env.NEXT_PUBLIC_GOOGLE_NEWS_API_KEY}`;
    
    const response = await fetch(newsApiUrl);
    const data = await response.json();

    if (data.status === 'error') {
      throw new Error(data.message);
    }

    // Analyze sentiment for each article
    const articlesWithSentiment = await Promise.all(
      data.articles.map(async (article: any) => {
        const sentiment = await analyzeSentiment(article.title + ' ' + (article.description || ''));
        return {
          title: article.title,
          description: article.description,
          url: article.url,
          publishedAt: article.publishedAt,
          sentiment,
        };
      })
    );

    return res.status(200).json(articlesWithSentiment);
  } catch (error) {
    console.error('Error fetching news:', error);
    return res.status(500).json({ error: 'Failed to fetch news' });
  }
}