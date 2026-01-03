import { GoogleGenAI } from "@google/genai";
import { ModelType } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCellContent = async (
  prompt: string, 
  model: string = ModelType.GEMINI_FLASH
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        thinkingConfig: model.includes('pro') ? { thinkingBudget: 1024 } : undefined,
      }
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Error generating content: ${(error as Error).message}`;
  }
};

export const explainCode = async (code: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: ModelType.GEMINI_FLASH,
      contents: `Explain the following code briefly:\n\n\`\`\`\n${code}\n\`\`\``,
      config: {
        systemInstruction: "You are a helpful coding assistant. Be concise."
      }
    });
    return response.text || "Could not explain code.";
  } catch (error) {
    return "Error interpreting code.";
  }
};

export const generateSmartPresentation = async (
  sources: { id: string; label: string; content: string }[]
): Promise<{ title: string, content: string, type: string, section?: string }[]> => {
  try {
    const context = sources.map(s => `SOURCE (${s.label}):\n${s.content}`).join('\n\n---\n\n');
    
    const prompt = `
      You are an expert presentation architect. 
      Analyze the provided content sources (which may include notebooks, data logs, or notes).
      
      Task:
      1. Group related content into logical SECTIONS (e.g., "Introduction", "Methodology", "Timeline", "Key Insights", "Memory Lane").
      2. If timestamps or chronological data is present, order them by TIME.
      3. Extract key slides.
      
      Return a JSON array of slide objects. Each object must have:
      - 'title': string
      - 'content': string (markdown)
      - 'type': 'text' | 'list' | 'code'
      - 'section': string (The name of the thematic group)

      Source Material:
      ${context.slice(0, 15000)}
    `;

    const response = await ai.models.generateContent({
      model: ModelType.GEMINI_PRO,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Smart presentation compilation failed", error);
    return [
      { 
        title: "Compilation Error", 
        content: "Gemini could not auto-compile this content. Please check connections.", 
        type: 'text',
        section: "Error"
      }
    ];
  }
};

// Legacy support alias
export const curatePresentation = async (content: string) => {
  return generateSmartPresentation([{ id: 'legacy', label: 'Imported', content }]);
};