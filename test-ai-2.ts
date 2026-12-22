import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();
async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  console.log("Calling AI...");
  try {
    const res = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello',
    });
    console.log("Response:", res.text);
  } catch (e: any) {
    console.error('Error:', e.message);
  }
}
run();
