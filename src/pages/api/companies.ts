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
          const newsApiUrl = `${process.env.VERCEL_URL || `http://localhost:3000`}/api/news?company=${encodeURIComponent(name)}`;
          await fetch(newsApiUrl, {
            headers: {
              cookie: req.headers.cookie || '', // Forward auth cookies
            },
          });
        } catch (newsError) {
          console.error('Error fetching initial news:', newsError);
          // Don't fail the company creation if news fetch fails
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