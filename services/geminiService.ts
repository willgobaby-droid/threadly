import { GoogleGenAI } from "@google/genai";
import { Message } from '../types';

export async function summarizeContent(content: string): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize the following text in a concise paragraph (TL;DR format): \n\n${content}`,
      config: {
        temperature: 0.5,
        maxOutputTokens: 150,
        // FIX: Added thinkingConfig to reserve tokens for the final output when using maxOutputTokens with gemini-2.5-flash.
        thinkingConfig: { thinkingBudget: 50 },
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error summarizing content with Gemini:", error);
    return "Could not generate summary.";
  }
}

export async function summarizeConversation(messages: Message[], users: { [id: string]: string | undefined }): Promise<string> {
  if (messages.length === 0) return "The conversation is empty.";

  const formattedHistory = messages.map(msg => {
    const sender = users[msg.senderId] || 'Unknown User';
    return `${sender}: ${msg.content}`;
  }).join('\n');

  const prompt = `Please provide a brief summary of the following conversation:\n\n${formattedHistory}`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.6,
        maxOutputTokens: 200,
        thinkingConfig: { thinkingBudget: 100 },
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error summarizing conversation with Gemini:", error);
    return "Could not generate a summary for this conversation.";
  }
}