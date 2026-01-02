
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecipes = async (ingredients: string[]): Promise<Recipe[]> => {
  const prompt = `Act as a world-class chef. Given the following list of pantry items: ${ingredients.join(", ")}, 
  generate 4 unique and creative recipe alternatives. For each recipe, include a catchy name, a brief description, 
  a list of necessary ingredients (including standard kitchen staples like salt/oil), and step-by-step instructions.
  Ensure the recipes are diverse (e.g., different cuisines or techniques).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            ingredients: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            instructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            prepTime: { type: Type.STRING }
          },
          required: ["name", "description", "ingredients", "instructions", "prepTime"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text);
    return data.map((r: any, index: number) => ({
      ...r,
      id: r.id || `recipe-${index}-${Date.now()}`,
      votes: { likes: 0, dislikes: 0 },
      comments: []
    }));
  } catch (error) {
    console.error("Failed to parse recipes", error);
    throw new Error("Could not generate recipes. Please try again.");
  }
};
