import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { createClient } from '@/util/supabase/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const supabase = createClient(req, res);
    
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('Authentication error:', authError);
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (req.method === 'GET') {
      try {
        const logs = await prisma.aPILog.findMany({
          where: {
            userId: user.id
          },
          orderBy: {
            timestamp: 'desc'
          },
          take: 100 // Limit to last 100 logs
        });
        
        return res.status(200).json({ logs });
      } catch (error) {
        console.error('Error fetching API logs:', error);
        return res.status(500).json({ error: `Failed to fetch API logs: ${error.message}` });
      }
    }

    if (req.method === 'POST') {
      try {
        const { endpoint, method, request, response, error } = req.body;
        
        const log = await prisma.aPILog.create({
          data: {
            userId: user.id,
            endpoint,
            method,
            request: request || {},
            response: response || {},
            error: error || null
          }
        });
        
        return res.status(200).json(log);
      } catch (error) {
        console.error('Error creating API log:', error);
        return res.status(500).json({ error: `Failed to create API log: ${error.message}` });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Unexpected error in debug-logs API:', error);
    return res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
}