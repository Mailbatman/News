import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const MAX_RETRIES = 3;
const TIMEOUT_MS = 60000; // 60 seconds timeout
const RETRY_DELAY_MS = 2000; // 2 seconds delay between retries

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

  let retryCount = 0;

  while (retryCount < MAX_RETRIES) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-pro",
        generationConfig: {
          temperature: 0.3, // Lower temperature for more focused and consistent responses
          topP: 0.95, // Increased for better coverage of high-probability tokens
          topK: 20, // Reduced for more focused business-relevant responses
          candidateCount: 2, // Generate multiple candidates for better quality control
          maxOutputTokens: 1024, // Ensure comprehensive analysis without being too verbose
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
        return; // Success, exit the retry loop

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
        yield {
          positivePoints: ["Analysis failed after multiple attempts. Please try again later."],
          negativePoints: [],
          neutralPoints: [],
          businessImpact: [],
          marketImpact: []
        };
        return;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}