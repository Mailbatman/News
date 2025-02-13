import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MAX_RETRIES = 3;
const TIMEOUT_MS = 60000; // 60 seconds timeout
const RETRY_DELAY_MS = 2000; // 2 seconds delay between retries

export async function* analyzeNewsContent(content: string, company: string) {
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

  const prompt = `You are an expert market and news analyst with deep experience in business impact analysis. Analyze the following news content about ${company} and provide a detailed, comprehensive assessment of their impact. Focus on identifying clear cause-and-effect relationships and distinguishing between business and market impacts.

Your analysis should be thorough and detailed, with each point containing at least 2-3 sentences of explanation. Consider both immediate and potential long-term implications. When describing impacts, provide specific details and context rather than general statements.

Format your response as a JSON object with these arrays:
{
  "positivePoints": [
    {
      "impact": "string describing the positive impact",
      "confidence": "High|Medium|Low",
      "cause": "what led to this impact",
      "effect": "resulting outcome"
    }
  ],
  "negativePoints": [
    {
      "impact": "string describing the negative impact",
      "confidence": "High|Medium|Low",
      "cause": "what led to this impact",
      "effect": "resulting outcome"
    }
  ],
  "neutralPoints": [
    {
      "observation": "string describing neutral observation",
      "confidence": "High|Medium|Low"
    }
  ],
  "businessImpact": [
    {
      "impact": "string describing business impact",
      "confidence": "High|Medium|Low",
      "cause": "what led to this impact",
      "effect": "resulting outcome"
    }
  ],
  "marketImpact": [
    {
      "impact": "string describing market impact",
      "confidence": "High|Medium|Low",
      "cause": "what led to this impact",
      "effect": "resulting outcome"
    }
  ]
}

For each impact, provide a confidence level (High, Medium, or Low) to indicate the certainty of the analysis. Focus on clear cause-and-effect relationships in your analysis.

News content to analyze:
${content}

Important: Ensure your response is a valid JSON object. Do not include any additional text or formatting.`;

  let retryCount = 0;

  while (retryCount < MAX_RETRIES) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.0-flash",
        generationConfig: {
          temperature: 0.7,
          topP: 0.8,
          topK: 40,
          candidateCount: 1,
          maxOutputTokens: 1024,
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

      // Create a promise that rejects after timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), TIMEOUT_MS);
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise
      ]);

      const response = await (result as any).response;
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

        return validatedResponse;

      } catch (parseError) {
        console.error('Error parsing Gemini response:', text);
        console.error('Parse error:', parseError);
        throw new Error('Failed to parse Gemini response');
      }
    } catch (error) {
      console.error(`Attempt ${retryCount + 1} failed:`, error);
      retryCount++;

      if (retryCount === MAX_RETRIES) {
        console.error('All retry attempts failed');
        return {
          positivePoints: ["Analysis failed after multiple attempts. Please try again later."],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: [],
          marketImpact: []
        };
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }

  // This should never be reached due to the retry logic above
  return {
    positivePoints: ["Analysis failed unexpectedly. Please try again later."],
    negativePoints: [],
    neutralPoints: [],
    businessImpact: [],
    marketImpact: []
  };
}
