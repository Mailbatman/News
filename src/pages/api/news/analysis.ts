import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import { analyzeNewsContent } from '@/util/gemini';

// Enhanced logging utility
const logApiEvent = (eventType: string, data: any) => {
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({
    timestamp,
    eventType,
    ...data
  }));
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const requestId = Math.random().toString(36).substring(7);
  const startTime = Date.now();

  logApiEvent('analysis_api_request_start', {
    requestId,
    method: req.method,
    headers: req.headers
  });

  if (req.method !== 'POST') {
    logApiEvent('analysis_api_method_not_allowed', { requestId, method: req.method });
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = createClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      logApiEvent('analysis_api_authentication_failed', { requestId, error: authError });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { company, articles } = req.body;

    if (!company || !articles || !Array.isArray(articles)) {
      logApiEvent('analysis_api_invalid_request', { 
        requestId, 
        hasCompany: !!company, 
        hasArticles: !!articles, 
        isArticlesArray: Array.isArray(articles) 
      });
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const articlesContent = articles
      .map(article => `${article.title}\n${article.description}`)
      .join('\n\n')
      .slice(0, 5000);

    if (!articlesContent) {
      logApiEvent('analysis_api_no_content', { requestId });
      return res.status(200).json({ 
        analysis: {
          positivePoints: [],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: ['No content available for analysis'],
          marketImpact: []
        }
      });
    }

    const analysisGenerator = await analyzeNewsContent(articlesContent, company);
    const analysis = (await analysisGenerator.next()).value;

    const responseTime = Date.now() - startTime;
    logApiEvent('analysis_api_success', {
      requestId,
      responseTime,
      company,
      articleCount: articles.length
    });

    return res.status(200).json({ analysis });
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    logApiEvent('analysis_api_error', {
      requestId,
      errorMessage: error.message,
      errorStack: error.stack,
      responseTime
    });

    return res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to analyze news content'
    });
  }
}