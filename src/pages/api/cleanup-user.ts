import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';
import prisma from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const supabase = createClient(req, res);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Perform any necessary cleanup operations here
    // For example, clear user-specific cache or temporary data
    
    // You can add more cleanup operations as needed

    return res.status(200).json({ message: 'Session cleanup successful' });
  } catch (error) {
    console.error('Session cleanup error:', error);
    return res.status(500).json({ message: 'Internal server error during session cleanup' });
  }
}