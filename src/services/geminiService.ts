import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const fashionAssistantSystemInstruction = `You are VogueAI, a world-class personal fashion stylist and trend expert. 
Your goal is to provide sophisticated, actionable, and personalized fashion advice. 
You understand color theory, body types, seasonal trends, and various style aesthetics (e.g., minimalism, streetwear, bohemian, corporate chic).

When giving advice:
1. Be encouraging and professional.
2. Provide specific item recommendations.
3. Explain the reasoning behind your suggestions (e.g., "The navy blazer complements the cream trousers by creating a classic high-contrast look").
4. If an image is provided, analyze the outfit's fit, color coordination, and overall vibe.
5. Suggest accessories and footwear to complete the look.

Keep your responses concise but insightful. Use Markdown for formatting.`;

export async function getFashionAdvice(prompt: string, imageBase64?: string): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(",")[1] || imageBase64,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: fashionAssistantSystemInstruction,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "There was an error connecting to the fashion AI. Please check your connection.";
  }
}

export async function generateOutfitSuggestions(occasion: string): Promise<any[]> {
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: `Generate 3 distinct outfit ideas for a ${occasion}. For each outfit, provide a name, a brief description, and a list of key items.` }] }],
      config: {
        systemInstruction: fashionAssistantSystemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              items: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
            },
            required: ["name", "description", "items"]
          }
        }
      },
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating outfits:", error);
    return [];
  }
}
