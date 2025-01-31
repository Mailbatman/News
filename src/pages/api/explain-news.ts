import { NextApiRequest, NextApiResponse } from 'next';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { analysis } = req.body;

    if (!analysis) {
      return res.status(400).json({ error: 'Analysis data is required' });
    }

    const prompt = `You are a Senior Financial Analyst providing comprehensive market insights. Your task is to analyze and explain this news in a professional yet accessible manner, maintaining the sophistication expected in business communication while ensuring clarity for readers with varying levels of financial knowledge.

Here's the news analysis to explain:
${JSON.stringify(analysis, null, 2)}

Please provide a thorough analysis covering:

1. EXECUTIVE SUMMARY
- Provide a concise overview of the key developments
- Outline the strategic significance of this news
- Highlight material implications for stakeholders

2. ANALYTICAL BREAKDOWN
- Evaluate positive developments and their implications
- Assess potential risks and challenges
- Analyze neutral factors that warrant attention

3. BUSINESS IMPACT ANALYSIS
- Examine operational and financial implications
- Evaluate potential strategic shifts
- Project quantifiable outcomes where applicable

4. MARKET CONTEXT & INDUSTRY DYNAMICS
- Position this development within broader market trends
- Analyze competitive implications
- Assess industry-wide ramifications

5. STRATEGIC OUTLOOK
- Identify key metrics and indicators for monitoring
- Project potential scenarios and their implications
- Outline critical factors for stakeholder consideration

Maintain a professional tone while ensuring clarity. When introducing technical concepts, provide brief contextual explanations. Support analysis with relevant market examples where appropriate. Focus on delivering actionable insights while maintaining analytical rigor.

Remember: Your objective is to deliver sophisticated market analysis that remains accessible to readers with varying levels of financial expertise.`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-pro",
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ],
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const explanation = response.text();

    return res.status(200).json({ explanation });
  } catch (error) {
    console.error('Error in explain-news:', error);
    return res.status(500).json({ error: 'Failed to generate explanation' });
  }
}