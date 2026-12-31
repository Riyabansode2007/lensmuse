import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeImageWithAI } from './analyze.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Configure CORS (same-origin by default in production)
const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

// Parse JSON body in memory only. Images are NEVER written to disk or stored.
app.use(express.json({ limit: '12mb' }));

// Health & capability check (never exposes secrets)
app.get('/api/health', (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const aiConfigured = apiKey.length > 0 && apiKey !== 'your_gemini_api_key_here';
  res.json({
    ok: true,
    service: 'LensMuse API',
    aiConfigured,
    model: GEMINI_MODEL,
    storesPhotos: false,
  });
});

// Analyze a photo sent from the browser as a base64 data URL.
// Held strictly in RAM for the duration of this single request.
app.post('/api/analyze', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(503).json({
        code: 'NO_API_KEY',
        error:
          'No Gemini API key is configured on the server yet. Add GEMINI_API_KEY to your .env file to enable live AI photo critiques.',
      });
    }

    const { image, context } = req.body || {};
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({
        code: 'INVALID_IMAGE',
        error: 'Please upload a valid JPEG, PNG, or WebP image to analyze.',
      });
    }

    const match = image.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({
        code: 'UNSUPPORTED_FORMAT',
        error: 'Unsupported image format. Please use JPEG, PNG, or WebP.',
      });
    }

    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const base64Data = match[2];

    // Guard against unusually large payloads (~8MB raw binary)
    if (base64Data.length > 11_000_000) {
      return res.status(413).json({
        code: 'IMAGE_TOO_LARGE',
        error: 'The image preview is too large for analysis. Please try a smaller photo.',
      });
    }

    const sanitizedContext =
      typeof context === 'string' ? context.trim().slice(0, 200) : '';

    const result = await analyzeImageWithAI({
      base64Data,
      mimeType,
      apiKey,
      model: GEMINI_MODEL,
      userContext: sanitizedContext,
    });

    return res.json(result);
  } catch (err) {
    console.error('[LensMuse] Analysis error:', err?.message || err);
    const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 502;
    return res.status(status).json({
      code: err?.code || 'ANALYSIS_FAILED',
      error:
        err?.publicMessage ||
        'We could not complete the AI analysis right now. Please try again in a moment.',
    });
  }
});

// Serve built React app in production (single-service deployment)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Handle oversized JSON payloads cleanly
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      code: 'PAYLOAD_TOO_LARGE',
      error: 'The uploaded image is too large. Please choose a smaller image.',
    });
  }
  return next(err);
});

app.listen(PORT, () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const hasKey = apiKey.length > 0 && apiKey !== 'your_gemini_api_key_here';
  console.log(`\n  LensMuse server listening on http://localhost:${PORT}`);
  console.log(`  AI Vision status: ${hasKey ? `Ready (${GEMINI_MODEL})` : 'Not configured (add GEMINI_API_KEY in .env)'}`);
  console.log('  Privacy mode: In-memory only — photos are never stored on disk.\n');
});
