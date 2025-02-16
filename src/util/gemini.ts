import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MAX_RETRIES = 3;
const TIMEOUT_MS = 110000; // 110 seconds timeout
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

  const prompt = `You are an expert market and news analyst with deep experience in business impact analysis. Analyze the following news content about ${company}, focusing on the **direct, company-specific** impacts. Provide a detailed, comprehensive assessment of these impacts, distinguishing between **business-specific effects** and **broader market trends**. Your analysis should focus exclusively on how the news is likely to affect ${company}, considering both **immediate consequences** and **potential long-term outcomes**.

Your analysis should include clear, specific examples based on the news content. Avoid speculative statements or overly general trends that could apply to any company. Each point should be supported by reasoning that justifies the impact on ${company} in particular. Include at least 2-3 sentences per point.

Format your response as a JSON object with the following arrays:

{
  "positivePoints": [
    {
      "impact": "Describe the **positive impact** identified in the news specific to ${company}",
      "confidence": "High|Medium|Low (based on the clarity and specificity of supporting details)",
      "cause": "Explain the specific event or factor that led to this positive impact",
      "effect": "Describe the tangible outcome or benefit that this impact has for ${company}"
    }
  ],
  "negativePoints": [
    {
      "impact": "Describe the **negative impact** identified in the news specific to ${company}",
      "confidence": "High|Medium|Low (based on the clarity and specificity of supporting details)",
      "cause": "Explain the specific event or factor that led to this negative impact",
      "effect": "Describe the tangible negative consequence or risk this poses to ${company}"
    }
  ],
  "neutralPoints": [
    {
      "observation": "Provide a neutral observation directly related to ${company} that  doesn't significantly impact ${company}",
      "confidence": "High|Medium|Low (based on the clarity and specificity of supporting details)",
      "cause": "Explain the specific event or factor that led to this neutral observation",
      "effect": "Describe any potential implications, even if they don't significantly impact ${company}"
    }
  ],
  "businessImpact": [
    {
      "impact": "Describe the direct **business impact** on ${company} (e.g., operational, financial, reputational)",
      "confidence": "High|Medium|Low (based on the evidence provided)",
      "cause": "Explain the event or factor leading to this impact",
      "effect": "Describe the outcome or consequence for ${company}'s business operations, strategy, or outlook"
    }
  ],
  "marketImpact": [
    {
      "impact": "Describe the broader **market impact** of the news, if relevant, on the **industry or sector** where ${company} operates",
      "confidence": "High|Medium|Low (based on the clarity and specificity of supporting details)",
      "cause": "Explain the broader market or industry trend that influenced ${company}",
      "effect": "Describe how this market impact may indirectly influence ${company}'s position or outlook"
    }
  ]
}

For each impact, assign a **confidence level** (High, Medium, or Low) based on the **clarity and specificity** of the cause-and-effect relationship, and the **relevance to ${company}**. Focus on specific examples and avoid generalizations that don't directly impact ${company}.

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
