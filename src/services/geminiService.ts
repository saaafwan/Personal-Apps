import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeneratedWorkout {
  name: string;
  description: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    notes: string;
  }[];
}

export async function generatePersonalizedWorkout(userContext: string): Promise<GeneratedWorkout> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this user goal/context: "${userContext}", generate a personalized workout plan.`,
    config: {
      systemInstruction: `You are a world-class elite tactical fitness coach. 
      Analyze the user's needs and generate a structured workout in JSON format.
      Keep it intense but appropriate for their goal.
      The output MUST be a single JSON object.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Intense name for the workout" },
          description: { type: Type.STRING, description: "Brief motivation/logic" },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { type: Type.NUMBER },
                reps: { type: Type.STRING, description: "e.g. '8-10' or 'To failure'" },
                notes: { type: Type.STRING }
              },
              required: ["name", "sets", "reps", "notes"]
            }
          }
        },
        required: ["name", "description", "exercises"]
      }
    }
  });

  return JSON.parse(response.text);
}
