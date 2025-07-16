import {GoogleGenAI} from '@google/genai';
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
console.log(GEMINI_API_KEY)

const ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});

export async function chatBot(question) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-001',
    contents:question,
    
    
  });
  return response.text;
//   console.log(response.text);
}
