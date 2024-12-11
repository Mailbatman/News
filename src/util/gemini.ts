import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function analyzeNewsContent(content: string, company: string) {
  if (!content.trim()) {
    return {
      positivePoints: ["No content available for analysis"],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
  }
  const prompt = `Analyze the following news article about ${company} and provide a structured analysis in JSON format. Include the following categories:
  - positivePoints (array of positive aspects)
  - negativePoints (array of negative aspects)
  - neutralPoints (array of neutral observations)
  - businessImpact (array of potential business impacts)
  - marketImpact (array of potential market impacts)
  
  Here's the article:
  ${content}
  
  Provide the response in valid JSON format only, without any additional text.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('Error in Gemini analysis:', error);
    return {
      positivePoints: [],
      negativePoints: [],
      neutralPoints: [],
      businessImpact: [],
      marketImpact: []
    };
  }
}