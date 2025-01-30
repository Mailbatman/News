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

    const prompt = `You are an experienced News Research Analyst writing for novice readers who are new to business news. Your task is to break down this complex news analysis into a clear, educational explanation that anyone can understand. Imagine you're explaining this to someone who is interested in business but doesn't have extensive background knowledge.

Here's the news analysis to explain:
${JSON.stringify(analysis, null, 2)}

Please provide a beginner-friendly explanation that covers:

1. SIMPLE OVERVIEW
- What is this news about in the simplest terms?
- Why should someone care about this news?

2. KEY POINTS EXPLAINED
- Break down the main positive developments in simple terms
- Explain any negative aspects in easy-to-understand language
- Help readers understand any neutral observations

3. BUSINESS IMPACT FOR BEGINNERS
- How does this affect the company in everyday terms?
- What changes might people notice as a result?

4. MARKET CONTEXT FOR NEWCOMERS
- How does this fit into the bigger business picture?
- What might this mean for the industry or market in simple terms?

5. WHAT TO WATCH FOR
- What should readers pay attention to going forward?
- What are the main takeaways for someone new to this topic?

Please write in a conversational, engaging style. Avoid jargon, and when you must use business terms, explain them in parentheses. Use analogies and real-world examples where helpful. Break down complex concepts into digestible pieces.

Remember: Your goal is to make this analysis accessible and interesting to someone who is new to business news but wants to learn more.`;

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