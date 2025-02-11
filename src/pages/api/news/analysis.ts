import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import prisma from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = createClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('Auth error:', authError);
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { company, articles } = req.body;

    if (!company || !articles || !Array.isArray(articles)) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    // Here you would implement your analysis logic
    // For now, we'll return a simple analysis based on article sentiment
    const analysis = {
      positivePoints: articles
        .filter(a => a.sentiment > 0)
        .map(a => ({
          impact: a.title,
          confidence: 'Medium',
          cause: a.description,
        })),
      negativePoints: articles
        .filter(a => a.sentiment < 0)
        .map(a => ({
          impact: a.title,
          confidence: 'Medium',
          cause: a.description,
        })),
      neutralPoints: articles
        .filter(a => a.sentiment === 0)
        .map(a => ({
          observation: a.title,
          confidence: 'Medium',
        })),
      businessImpact: [],
      marketImpact: [],
    };

    return res.status(200).json({ analysis });
  } catch (error) {
    console.error('Analysis error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}