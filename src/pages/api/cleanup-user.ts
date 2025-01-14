import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Add any cleanup logic here if needed
    // For example, clearing user-specific cache or temporary data
    
    return res.status(200).json({ message: 'Cleanup successful' });
  } catch (error) {
    console.error('Cleanup error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}