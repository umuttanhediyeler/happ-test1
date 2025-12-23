import { GoogleGenAI } from "@google/genai";

// Initialize the client. 
// Note: In a real production app, ensure the key is restricted or proxied.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateProfessionalMessage = async (
  projectTitle: string, 
  userSkills: string[]
): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `
      I am a university student applying for a project called "${projectTitle}".
      My skills are: ${userSkills.join(', ')}.
      Write a short, professional, and friendly 2-sentence application message in Turkish.
      It should sound authentic to a student context, not overly corporate.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Merhaba, projeniz ilgimi çekti. Detayları konuşabilir miyiz?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Merhaba, projeniz ilgimi çekti. Detayları konuşabilir miyiz?";
  }
};

export const generateIcebreaker = async (
  interest: string
): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `
      Write a fun, short (1 sentence) icebreaker message in Turkish for a dating/friendship app.
      The context is university students in Istanbul.
      The recipient is interested in: "${interest}".
      Do not include quotes.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Selam, ortak ilgi alanlarımız var gibi görünüyor!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Selam, ortak ilgi alanlarımız var gibi görünüyor!";
  }
};