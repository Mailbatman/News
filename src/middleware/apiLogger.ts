import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@/util/supabase/api';

export async function apiLogger(
  req: NextApiRequest,
  res: NextApiResponse,
  originalHandler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>
) {
  const startTime = Date.now();
  const supabase = createClient(req, res);
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return originalHandler(req, res);
  }

  // Create a modified response object to capture the response
  const originalJson = res.json;
  let responseBody: any;

  res.json = function (body: any) {
    responseBody = body;
    return originalJson.call(this, body);
  };

  try {
    // Execute the original handler
    await originalHandler(req, res);

    // Log the API call
    const logData = {
      endpoint: req.url || '',
      method: req.method || 'UNKNOWN',
      request: {
        body: req.body,
        query: req.query,
        headers: req.headers,
      },
      response: responseBody,
      duration: Date.now() - startTime,
    };

    // Send log to our logging endpoint
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/debug-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logData),
    });

  } catch (error) {
    // Log error if handler fails
    const logData = {
      endpoint: req.url || '',
      method: req.method || 'UNKNOWN',
      request: {
        body: req.body,
        query: req.query,
        headers: req.headers,
      },
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      },
      duration: Date.now() - startTime,
    };

    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/debug-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logData),
    });

    throw error;
  }
}