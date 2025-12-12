import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define the response schema strictly to ensure Gemini returns exactly what we need for the UI.
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    overallScore: {
      type: Type.NUMBER,
      description: "A score from 0 to 100 indicating overall product satisfaction.",
    },
    sentimentCount: {
      type: Type.OBJECT,
      properties: {
        positive: { type: Type.NUMBER },
        neutral: { type: Type.NUMBER },
        negative: { type: Type.NUMBER },
      },
      required: ["positive", "neutral", "negative"],
    },
    keyTopics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Top 5 main topics mentioned in the reviews (e.g., Battery, Price, Support).",
    },
    summary: {
      type: Type.STRING,
      description: "A concise executive summary of all comments in Portuguese.",
    },
    comments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          originalText: { type: Type.STRING },
          sentiment: { 
            type: Type.STRING, 
            enum: ["POSITIVE", "NEUTRAL", "NEGATIVE"] 
          },
          highlight: { type: Type.STRING, description: "A very short phrase explaining why this sentiment was chosen." }
        },
        required: ["originalText", "sentiment", "highlight"],
      },
    },
  },
  required: ["overallScore", "sentimentCount", "keyTopics", "summary", "comments"],
};

export const analyzeComments = async (rawText: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const model = "gemini-2.5-flash";

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Analise os seguintes comentários de produtos. Retorne um JSON estrito seguindo o schema fornecido. Os comentários são: \n\n${rawText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "Você é um especialista em análise de satisfação do cliente (Customer Experience). Analise os textos em Português. Seja preciso na classificação de sentimento.",
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("No data returned from Gemini.");
    }

    const result = JSON.parse(jsonText) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};