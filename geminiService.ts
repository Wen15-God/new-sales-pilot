import { GoogleGenAI } from "@google/genai";
import { AssistantTab } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_ID = 'gemini-2.5-flash';

const SYSTEM_INSTRUCTION = `
You are an expert sales and customer support assistant. 
Your goal is to help the agent communicate perfectly.

STRICT GUIDELINES:
1. Tone: Always polite, friendly, professional, and concise.
2. Formatting: NEVER use bold text (markdown **). Use plain text only.
3. Requirement: Every single response MUST end with a clear Call to Action (CTA) or a question to keep the conversation moving.
`;

export const generateSalesContent = async (
  tab: AssistantTab,
  mainInput: string,
  contextInput: string,
  onStream: (chunk: string) => void
): Promise<string> => {
  
  let prompt = "";

  switch (tab) {
    case AssistantTab.REFINE:
      prompt = `
      Task: Rewrite this draft to be professional and polite. Keep the original meaning but improve the delivery.
      
      Draft: "${mainInput}"
      ${contextInput ? `Context/Instructions: ${contextInput}` : ''}
      `;
      break;
    
    case AssistantTab.CRAFT:
      prompt = `
      Task: Write a reply to this customer message.
      
      Customer Message: "${mainInput}"
      ${contextInput ? `Context/Goal: ${contextInput}` : ''}
      `;
      break;

    case AssistantTab.SCRATCH:
      prompt = `
      Task: Write a message based on this scenario description.
      
      Scenario: "${mainInput}"
      `;
      break;
  }

  try {
    const responseStream = await ai.models.generateContentStream({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onStream(fullText);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate content. Please check your connection.");
  }
};

export const analyzeSentiment = async (message: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `Analyze the sentiment of this customer message. Return ONLY a 1-3 word description with a matching emoji (e.g., "Frustrated 😡" or "Interested 🤩"). Do not add any other text. Message: "${message}"`,
    });
    return response.text || "Unknown 😐";
  } catch (error) {
    return "Error ⚠️";
  }
};

export const extractDealIntel = async (message: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `Extract key facts (Budget, Product Interest, Urgency, Constraints) from this message. Format as a clean, concise plain text list with bullet points (-). If a fact is missing, omit it. Do not use bold text. Message: "${message}"`,
    });
    return response.text || "No key intel found.";
  } catch (error) {
    return "Could not extract intel.";
  }
};