import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function* analyzeNewsContent(content: string, company: string) {
  console.log('Starting Gemini analysis for:', company);
  if (!content.trim()) {
    console.log('No content provided for analysis');
    yield {
      positivePoints: ["No content available for analysis"],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
    return;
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

Important: Ensure your response is a valid JSON object. Do not include any additional text or formatting.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('Raw Gemini response:', text);

    // Try to extract JSON if the response contains additional text
    let jsonText = text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    try {
      const parsedResponse = JSON.parse(jsonText);
      
      // Validate and ensure all required arrays exist
      const defaultStructure = {
        positivePoints: [],
        negativePoints: [],
        neutralPoints: [],
        businessImpact: [],
        marketImpact: []
      };

      const validatedResponse = {
        ...defaultStructure,
        ...parsedResponse
      };

      // Ensure all fields are arrays
      Object.keys(validatedResponse).forEach(key => {
        if (!Array.isArray(validatedResponse[key])) {
          validatedResponse[key] = [validatedResponse[key]].filter(Boolean);
        }
      });

      // Yield each section separately to simulate streaming
      const sections = [
        { positivePoints: validatedResponse.positivePoints },
        { negativePoints: validatedResponse.negativePoints },
        { neutralPoints: validatedResponse.neutralPoints },
        { businessImpact: validatedResponse.businessImpact },
        { marketImpact: validatedResponse.marketImpact }
      ];

      for (const section of sections) {
        yield {
          ...defaultStructure,
          ...section
        };
        // Add a small delay to simulate streaming
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Finally yield the complete response
      yield validatedResponse;

    } catch (parseError) {
      console.error('Error parsing Gemini response:', text);
      console.error('Parse error:', parseError);
      yield {
        positivePoints: ["Error parsing analysis results"],
        negativePoints: [],
        neutralPoints: [],
        businessImpact: [],
        marketImpact: []
      };
    }
  } catch (error) {
    console.error('Error in Gemini analysis:', error);
    yield {
      positivePoints: ["Error analyzing content. Please try again."],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
  }
}