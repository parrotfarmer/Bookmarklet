import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API route for AI bookmarklet generation / improvement
  app.post('/api/ai/generate-bookmarklet', async (req, res) => {
    try {
      const { prompt, existingCode } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const systemInstruction = `You are an expert JavaScript engineer specializing in writing robust, safe, self-contained bookmarklets.
Rules for bookmarklets:
1. Must be valid JavaScript code (optionally prefixed with javascript:).
2. Must handle strict mode, avoid polluting global scope (use local variables or try/catch).
3. Must work on any webpage without external dependencies unless using standard web APIs.
4. Return ONLY valid JSON with keys: "name" (short title), "description" (what it does), "code" (clean javascript code inside an IIFE, e.g. (function(){...})();).`;

      const userPrompt = existingCode
        ? `Improve or modify this bookmarklet script based on the request: "${prompt}".\nExisting Code:\n${existingCode}`
        : `Create a bookmarklet that accomplishes this task: "${prompt}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '{}';
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        parsed = {
          name: 'Custom Bookmarklet',
          description: prompt,
          code: `(function(){alert('Could not parse script.');})();`,
        };
      }

      res.json(parsed);
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate bookmarklet with AI' });
    }
  });

  // Vite middleware for frontend development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
