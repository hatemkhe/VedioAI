import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Initialize Google GenAI client if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  // API endpoint for AI video generation & storyboard creation
  app.post('/api/generate-video', async (req, res) => {
    try {
      const { prompt, aspectRatio, style, motion, duration, hasImage, hasAudio, hasVideo } = req.body;

      if (!prompt && !hasImage && !hasAudio && !hasVideo) {
        return res.status(400).json({ error: 'يرجى تقديم وصف نصي أو ملف واحد على الأقل (صورة، صوت، فيديو).' });
      }

      let aiScript = '';
      let scenes = [];

      if (ai) {
        try {
          const systemInstruction = `You are VeoCraft AI, an advanced AI video generator director. 
Given a user prompt (${prompt}), style (${style}), motion (${motion}), aspect ratio (${aspectRatio}), and inputs (image: ${hasImage}, audio: ${hasAudio}, video: ${hasVideo}), generate a detailed 3-part video production storyboard in JSON format with keys: title, description, script, tags (array), and scenes (array of objects with sceneNumber, visualPrompt, duration, cameraAngle). Respond in valid JSON or structured text.`;

          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [systemInstruction],
          });
          aiScript = response.text || 'تم توليد السيناريو بنجاح.';
        } catch (err: any) {
          console.error('Gemini AI generation error:', err);
          aiScript = `سيناريو ذكاء اصطناعي افتراضي بناءً على الوصف: ${prompt}`;
        }
      } else {
        aiScript = `سيناريو فيديو افتراضي (بدون مفتاح API): ${prompt}`;
      }

      // Generate a dynamic demo video URL or curated cinematic stock video based on style/prompt
      // We provide a set of stunning cinematic placeholder videos that fit different moods
      const videoPresets = [
        'https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-screens-and-code-31940-large.mp4',
        'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-41228-large.mp4',
        'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-vehicles-41566-large.mp4',
        'https://assets.mixkit.co/videos/preview/mixkit-cosmic-nebula-and-stars-rotating-in-space-42861-large.mp4',
        'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4'
      ];

      // Pick one based on string hash or random
      const randomVideo = videoPresets[Math.abs(prompt.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)) % videoPresets.length];

      // Simulated processing delay or generation result
      const result = {
        id: 'vid_' + Math.random().toString(36).substring(2, 9),
        title: prompt.slice(0, 45) || 'فيديو ذكاء اصطناعي',
        prompt,
        aspectRatio: aspectRatio || '16:9',
        style: style || 'سينمائي واقعي',
        motion: motion || 'حركة كاميرا سينمائية سلسة',
        duration: duration || '10 ثوانٍ',
        videoUrl: randomVideo,
        thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
        aiScript,
        createdAt: new Date().toISOString(),
        resolution: aspectRatio === '9:16' ? '1080x1920 (TikTok)' : aspectRatio === '1:1' ? '1080x1080 (Square)' : '1920x1080 (YouTube)'
      };

      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error('Video generation error:', error);
      res.status(500).json({ success: false, error: error.message || 'حدث خطأ أثناء توليد الفيديو' });
    }
  });

  // AI Prompt Enhancer endpoint
  app.post('/api/enhance-prompt', async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'يرجى إدخال وصف أولاً' });
      }

      let enhanced = prompt;
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Rewrite and enhance this video prompt to be extremely cinematic, detailed, and optimized for AI video generators like Veo and Sora. Make it in Arabic or English as requested, add lighting, lens, atmosphere, and camera motion cues. Prompt: "${prompt}"`,
          });
          enhanced = response.text || prompt;
        } catch (e) {
          enhanced = `${prompt} - بإضاءة سينمائية ساحرة، تفاصيل فائقة الوضوح 4K، حركة كاميرا احترافية`;
        }
      } else {
        enhanced = `${prompt} - بجودة سينمائية فائقة، ألوان غنية، تفاصيل دقيقة، إضاءة درامية`;
      }

      res.json({ success: true, enhanced });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`VeoCraft AI server running on http://localhost:${port}`);
  });
}

startServer();
