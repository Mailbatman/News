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

    const prompt = `You are a Senior Financial Analyst providing comprehensive market insights. Analyze the following news and return a structured JSON response following this exact format:

{
  "executiveSummary": {
    "overview": "string",
    "strategicSignificance": "string",
    "stakeholderImplications": "string"
  },
  "analyticalBreakdown": {
    "positiveDevelopments": ["string"],
    "risksAndChallenges": ["string"],
    "neutralFactors": ["string"]
  },
  "businessImpactAnalysis": {
    "operationalImplications": ["string"],
    "strategicShifts": ["string"],
    "quantifiableOutcomes": ["string"]
  },
  "marketContext": {
    "marketTrends": ["string"],
    "competitiveImplications": ["string"],
    "industryRamifications": ["string"]
  },
  "strategicOutlook": {
    "keyMetrics": ["string"],
    "potentialScenarios": ["string"],
    "criticalFactors": ["string"]
  }
}

Here's the news analysis to explain:
${JSON.stringify(analysis, null, 2)}

Guidelines:
- Maintain professional and sophisticated language
- Provide detailed, actionable insights
- Support analysis with specific examples where relevant
- Keep each point concise but informative
- Ensure all arrays contain 2-4 items
- Format response as valid JSON

Remember: Focus on delivering sophisticated market analysis while maintaining clarity for readers with varying levels of financial expertise.`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-pro-002",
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
    let text = response.text();
    
    try {
      // Remove markdown code block markers if present
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      // Remove "JSON" prefix if present
      text = text.replace(/^JSON\s*/, '');
      // Trim any whitespace
      text = text.trim();
      
      const explanation = JSON.parse(text);
      
      // Validate the structure matches our type
      if (!explanation.executiveSummary || !explanation.analyticalBreakdown || 
          !explanation.businessImpactAnalysis || !explanation.marketContext || 
          !explanation.strategicOutlook) {
        throw new Error('Invalid response structure');
      }
      
      console.log('Parsed explanation output:', JSON.stringify(explanation, null, 2));
      return res.status(200).json(explanation);
    } catch (error) {
      console.error('Error parsing AI response:', error);
      console.error('Raw response:', text);
      return res.status(500).json({ error: 'Failed to parse AI response' });
    }
  } catch (error) {
    console.error('Error in explain-news:', error);
    return res.status(500).json({ error: 'Failed to generate explanation' });
  }
}