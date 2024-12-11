import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function analyzeNewsContent(content: string, company: string) {
  console.log('Starting Gemini analysis for:', company);
  if (!content.trim()) {
    console.log('No content provided for analysis');
    return {
      positivePoints: ["No content available for analysis"],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
  }

  const prompt = `You are a business news analyst. Analyze the following news content about ${company} and provide a comprehensive analysis. Focus on extracting key insights and implications.

Format your response as a JSON object with these arrays:
{
  "positivePoints": [list of positive aspects, developments, and achievements],
  "negativePoints": [list of challenges, risks, and concerns],
  "neutralPoints": [list of objective facts and developments],
  "businessImpact": [list of potential effects on company operations and strategy],
  "marketImpact": [list of potential effects on market position and stock performance]
}

Each point should be a clear, concise statement. Aim for 3-5 points per category when possible.

News content to analyze:
${content}

Respond only with the JSON object, no additional text.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      const parsedResponse = JSON.parse(text);
      // Validate the response structure
      const expectedKeys = ['positivePoints', 'negativePoints', 'neutralPoints', 'businessImpact', 'marketImpact'];
      const hasAllKeys = expectedKeys.every(key => Array.isArray(parsedResponse[key]));
      
      if (!hasAllKeys) {
        console.error('Invalid response structure:', parsedResponse);
        throw new Error('Invalid response structure');
      }
      
      return parsedResponse;
    } catch (parseError) {
      console.error('Error parsing Gemini response:', text);
      console.error('Parse error:', parseError);
      throw parseError;
    }
  } catch (error) {
    console.error('Error in Gemini analysis:', error);
    return {
      positivePoints: ["Error analyzing content. Please try again."],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
  }
}