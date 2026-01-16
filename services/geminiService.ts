
import { GoogleGenAI } from "@google/genai";
import { Merchant } from "../types";

// Always use the apiKey from process.env directly during initialization.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIRecommendations = async (query: string, merchants: Merchant[]): Promise<string> => {
  if (!process.env.API_KEY) return "AI insights currently unavailable.";

  try {
    // Fixed: replaced m.category with m.categoryId as Merchant type uses categoryId
    const merchantData = merchants.map(m => `${m.name} (${m.categoryId}): ${m.description}`).join('\n');
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an AI assistant for KOODI, a premium merchant directory and verification platform in Rwanda. 
      The user is asking: "${query}"
      Based on our verified merchant network:
      ${merchantData}
      
      Recommend the most suitable merchant and provide a compelling reason why. Keep it professional, concise, and helpful. Max 3 sentences.`,
    });

    return response.text || "No recommendations found.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not fetch KOODI insights at this time.";
  }
};
