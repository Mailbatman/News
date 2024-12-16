import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { createClient } from '@/util/supabase/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const supabase = createClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user exists in our database
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!dbUser) {
      // Create user if they don't exist
      await prisma.user.create({
        data: {
          id: user.id,
          email: user.email || '',
          name: user.user_metadata?.name || 'Anonymous',
        },
      });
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
        return res.status(200).json(companies);
      } catch (error) {
        console.error('Error fetching companies:', error);
        return res.status(500).json({ error: 'Failed to fetch companies' });
      }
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

        // Trigger initial news fetch for the new company
        try {
          console.log('Starting initial news fetch for company:', name);
          console.log('Request headers:', JSON.stringify(req.headers, null, 2));
          
          const baseUrl = process.env.VERCEL_URL ? 
            `https://${process.env.VERCEL_URL}` : 
            'http://localhost:3000';
          const newsApiUrl = `${baseUrl}/api/news?company=${encodeURIComponent(name)}`;
          
          console.log('Attempting to fetch news from:', newsApiUrl);
          
          const response = await fetch(newsApiUrl, {
            headers: {
              cookie: req.headers.cookie || '', // Forward auth cookies
              'Content-Type': 'application/json',
              'Authorization': req.headers.authorization || '',
              'x-debug-company-add': 'true', // Debug header to track requests from company addition
            },
          });
          
          console.log('News API Response Status:', response.status);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('News API Error Response:', {
              status: response.status,
              statusText: response.statusText,
              body: errorText
            });
            throw new Error(`News API responded with status ${response.status}: ${errorText}`);
          }
          
          const responseData = await response.json();
          console.log('News API Response Data:', {
            articleCount: responseData.articles?.length || 0,
            hasAnalysis: !!responseData.analysis
          });
          
        } catch (newsError) {
          console.error('Detailed error fetching initial news:', {
            error: newsError,
            message: newsError.message,
            stack: newsError.stack,
          });
        }

        return res.status(201).json(company);
      } catch (error) {
        console.error('Error creating company:', error);
        return res.status(500).json({ error: 'Failed to create company' });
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
      } catch (error) {
        console.error('Error deleting company:', error);
        return res.status(500).json({ error: 'Failed to delete company' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}