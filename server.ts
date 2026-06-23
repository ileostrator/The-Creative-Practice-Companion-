/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Google Gen AI to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        aiClient = new GoogleGenAI({ apiKey });
      } catch (e) {
        console.error('Error initializing GoogleGenAI:', e);
      }
    }
  }
  return aiClient;
}

// 1. API: HEALTH / METADATA
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  });
});

// 2. API: GENERATE CHOSEN PRACTICE PROMPT
app.post('/api/prompts/generate-smart', async (req, res) => {
  const { category, currentSkills, difficulty } = req.body;
  const client = getAIClient();

  if (!client) {
    return res.json({
      success: false,
      error: 'API key is missing or invalid. Using offline prompt bank.',
      isFallback: true
    });
  }

  try {
    const promptMessage = `
    You are the Creative Practice Companion AI, designed to defeat artist decision fatigue.
    Generate a laser-focused, structured, time-bounded daily creative exercise.
    The response MUST be valid JSON strictly matching this schema:
    {
      "title": "A short engaging title in Portuguese",
      "description": "Concrete exercise description, actionable advice, and strict execution instructions. Write in Portuguese.",
      "skillsGained": ["Category Skill (e.g. Gesture, Anatomy, Composition, Typography, Layout, Concept Development)"],
      "timeLimitMinutes": 10 to 30,
      "difficulty": "Easy" | "Medium" | "Hard"
    }

    Parameters:
    - Target Category Type: "${category}" (can be live_drawing, study_drawing, design, creativity, or surprise)
      - If "live_drawing", generate a drawing study of a physical object, hand/body part, or environment in front of the artist in the same room.
      - If "study_drawing", generate a construction study drawing challenge (e.g. gesture, anatomy, perspective, volumes, value, compositions).
    - Underdeveloped Skills to boost: ${JSON.stringify(currentSkills || [])}
    - Difficulty level: "${difficulty || 'Medium'}"

    Ensure the exercise is active, repetitive, and deliberate. Do not provide high-level fluff. Give a specific practice challenge.
    Do not wrap in markdown \`\`\`json tags, just output the clean JSON object.
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptMessage,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text?.trim() || '{}';
    const parsed = JSON.parse(text);

    return res.json({
      success: true,
      prompt: {
        id: 'smart_' + Date.now(),
        category: category,
        type: category === 'live_drawing' ? 'Live Drawing' : category === 'study_drawing' ? 'Study Drawing' : category === 'design' ? 'Design Exploration' : 'Creativity Challenge',
        title: parsed.title || 'Exercício Inovador',
        description: parsed.description || 'Pratique contornos rápidos com foco em proporções.',
        difficulty: parsed.difficulty || difficulty || 'Medium',
        skillsGained: parsed.skillsGained || ['Concept Development'],
        timeLimitMinutes: parsed.timeLimitMinutes || 15
      }
    });
  } catch (error: any) {
    console.error('Error generating smart prompt with Gemini:', error);
    return res.json({
      success: false,
      error: error.message || 'Erro ao comunicar com o modelo Gemini.',
      isFallback: true
    });
  }
});

// 3. API: CREATE OR EDIT IMAGES (using Imagen or Gemini model)
app.post('/api/image/generate', async (req, res) => {
  const { prompt, editInstruction, originalImageBase64 } = req.body;
  const client = getAIClient();

  if (!client) {
    return res.json({
      success: false,
      error: 'GEMINI_API_KEY não configurada na plataforma. Por favor, adicione sua chave de API nas configurações.'
    });
  }

  try {
    // If we have an edit instruction and an original image, let's treat this as an image-to-image/editing request
    if (originalImageBase64 && editInstruction) {
      // In @google/genai, editing can use the multimodal capabilities or specialized image models.
      // Usually, editing instructions can be sent to gemini-2.5-flash which yields beautiful descriptive guidance, 
      // or we can generate a brand new image styled after the instruction. 
      // Let's call the image generation model with a merged prompt for a high-quality outcome!
      const mergedPrompt = `Edit study drawing based on: "${editInstruction}". Original sketch description was: "${prompt}". Highly artistic drawing style, clean vector strokes, pencil sketch, perfect rendering.`;
      
      const response = await client.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: mergedPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (response && response.generatedImages && response.generatedImages[0]) {
        const imageBuffer = response.generatedImages[0].image.imageBytes;
        return res.json({
          success: true,
          imageBase64: `data:image/jpeg;base64,${imageBuffer}`,
          isEdit: true
        });
      }
    } else {
      // Direct text-to-image generation
      const finalPrompt = `A high quality, professional artist study drawing skeleton or design masterpiece about: ${prompt}. Artistic rendering style, graphite pencils, conceptual draft with grid lines, high-contrast flat layout.`;
      
      const response = await client.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: finalPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (response && response.generatedImages && response.generatedImages[0]) {
        const imageBuffer = response.generatedImages[0].image.imageBytes;
        return res.json({
          success: true,
          imageBase64: `data:image/jpeg;base64,${imageBuffer}`,
          isEdit: false
        });
      }
    }

    throw new Error('Não foi possível obter uma resposta de imagem do modelo Imagen.');
  } catch (error: any) {
    console.error('Error generating image via Gemini Imagen API:', error);
    
    // We provide a beautiful developer-friendly response that can guide them
    return res.json({
      success: false,
      error: `Erro ao gerar imagem: ${error.message || 'Erro de comunicação api'}. Certifique-se de que sua conta e chave possuem acesso ao modelo 'imagen-3.0-generate-002'.`
    });
  }
});

// 4. VITE SERVING MIDDLEWARE SETUP
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Practice Companion] Dedicated server online at http://0.0.0.0:${PORT}`);
  });
}

startServer();
