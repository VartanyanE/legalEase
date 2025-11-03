// backend/services/llmClient.js

import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Call LLM to analyze the extracted contract text
export async function callLLM(prompt) {
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a legal document explainer. Return structured JSON with fields: summary, checklist, risks.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
    });

    const text = response.choices[0].message.content.trim();

    try {
      // Try parsing as JSON if model outputs structured data
      return JSON.parse(text);
    } catch {
      // Fallback to raw string if parsing fails
      return text;
    }
  } catch (error) {
    console.error('❌ LLM call failed:', error.message);
    throw new Error('LLM analysis failed');
  }
}