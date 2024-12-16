import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { createClient } from '@/util/supabase/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // For SSE, we need to disable Next.js body parsing
  if (req.method === 'GET') {
    // @ts-ignore
    res.socket.server.timeout = 0;
    // @ts-ignore
    res.socket.setNoDelay(true);
  }

  // Enable CORS and set SSE headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Handle preflight request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Set SSE headers for GET requests
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError) {
      console.error('Authentication error:', authError);
      if (req.method === 'GET') {
        res.write(`data: ${JSON.stringify({ error: 'Authentication failed', details: authError.message })}\n\n`);
        res.end();
      } else {
        res.status(401).json({ error: 'Authentication failed', details: authError.message });
      }
      return;
    }

    if (!user) {
      if (req.method === 'GET') {
        res.write(`data: ${JSON.stringify({ error: 'No user found' })}\n\n`);
        res.end();
      } else {
        res.status(401).json({ error: 'No user found' });
      }
      return;
    }

    // Check if user exists in our database
    let dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!dbUser) {
      // Create user if they don't exist
      try {
        dbUser = await prisma.user.create({
          data: {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.name || 'Anonymous',
          },
        });
        console.log('Created new user:', dbUser.id);
      } catch (createError: any) {
        console.error('Error creating user:', createError);
        if (req.method === 'GET') {
          res.write(`data: ${JSON.stringify({ error: 'Failed to create user', details: createError.message })}\n\n`);
          res.end();
        } else {
          res.status(500).json({ error: 'Failed to create user', details: createError.message });
        }
        return;
      }
    }

    if (req.method === 'GET') {
      try {
        const companies = await prisma.company.findMany({
          where: {
            userId: user.id,
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
        
        // Send the companies as SSE
        res.write(`data: ${JSON.stringify(companies)}\n\n`);
        res.end();
      } catch (error: any) {
        console.error('Error fetching companies:', error);
        res.write(`data: ${JSON.stringify({ error: 'Failed to fetch companies', details: error.message })}\n\n`);
        res.end();
      }
      return;
    }

    if (req.method === 'POST') {
      try {
        const { name } = req.body;
        if (!name) {
          return res.status(400).json({ error: 'Company name is required' });
        }

        // Check if company already exists for this user
        const existingCompany = await prisma.company.findFirst({
          where: {
            name: { equals: name, mode: 'insensitive' },
            userId: user.id,
          },
        });

        if (existingCompany) {
          return res.status(400).json({ error: 'Company already exists in your list' });
        }
        
        const company = await prisma.company.create({
          data: {
            name,
            userId: user.id,
          },
        });

        return res.status(201).json(company);
      } catch (error: any) {
        console.error('Error creating company:', error);
        return res.status(500).json({ 
          error: 'Failed to create company',
          details: error.message 
        });
      }
    }

    if (req.method === 'DELETE') {
      try {
        const { id } = req.query;
        if (!id || typeof id !== 'string') {
          return res.status(400).json({ error: 'Company ID is required' });
        }

        // Verify the company belongs to the user
        const company = await prisma.company.findFirst({
          where: {
            id: id,
            userId: user.id,
          },
        });

        if (!company) {
          return res.status(404).json({ error: 'Company not found' });
        }

        await prisma.company.delete({
          where: {
            id: id,
          },
        });

        return res.status(200).json({ message: 'Company deleted successfully' });
      } catch (error: any) {
        console.error('Error deleting company:', error);
        return res.status(500).json({ 
          error: 'Failed to delete company',
          details: error.message 
        });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Server error:', error);
    if (req.method === 'GET') {
      res.write(`data: ${JSON.stringify({ error: 'Internal server error', details: error.message })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      });
    }
  }
}