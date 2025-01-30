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

    const prompt = `You are an news researcher. Analyze the following summary of news analysis and provide a clear, step-by-step explanation of the news and its implications. Focus on explaining the reasoning behind each impact and how different aspects are connected.

Here's the analysis to explain:
${JSON.stringify(analysis, null, 2)}

Please provide a clear explanation that covers:
1. Overview of the situation
2. Analysis of positive impacts and their reasoning
3. Analysis of negative impacts and their reasoning
4. Business implications and why they matter
5. Market implications and their significance

Format the response in clear sections with headers and explanations in plain language that any business reader can understand. Make sure to connect the dots between different aspects of the analysis.`;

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