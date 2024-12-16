import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { createClient } from '@/util/supabase/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const supabase = createClient(req, res);
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError) {
      console.error('Authentication error:', authError);
      return res.status(401).json({ error: 'Authentication failed', details: authError.message });
    }

    if (!user) {
      return res.status(401).json({ error: 'No user found' });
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
      } catch (error: any) {
        console.error('Error fetching companies:', error);
        return res.status(500).json({ 
          error: 'Failed to fetch companies',
          details: error.message 
        });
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
          
          const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
          const host = req.headers.host || 'localhost:3000';
          const baseUrl = `${protocol}://${host}`;
          const newsApiUrl = `${baseUrl}/api/news?company=${encodeURIComponent(name)}`;
          
          console.log('Attempting to fetch news from:', newsApiUrl);
          
          const response = await fetch(newsApiUrl, {
            headers: {
              'Cookie': req.headers.cookie || '',
              'Content-Type': 'application/json',
              'Authorization': req.headers.authorization || '',
            },
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('News API Error:', {
              status: response.status,
              statusText: response.statusText,
              body: errorText
            });
          } else {
            const responseData = await response.json();
            console.log('Successfully fetched initial news for company:', {
              articleCount: responseData.articles?.length || 0,
              hasAnalysis: !!responseData.analysis
            });
          }
        } catch (newsError: any) {
          console.error('Error fetching initial news:', {
            error: newsError.message,
            stack: newsError.stack,
          });
          // Don't fail the company creation if news fetch fails
        }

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
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
}