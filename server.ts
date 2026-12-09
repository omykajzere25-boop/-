import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

type KazakhVoice = 'kk-KZ-AigulNeural' | 'kk-KZ-DauletNeural';

interface CachedAudio {
  buffer: Buffer;
  contentType: string;
}

const ALLOWED_VOICES: ReadonlySet<KazakhVoice> = new Set([
  'kk-KZ-AigulNeural',
  'kk-KZ-DauletNeural',
]);

const GEMINI_VOICE_MAP: Record<KazakhVoice, string> = {
  'kk-KZ-AigulNeural': 'Kore',
  'kk-KZ-DauletNeural': 'Charon',
};

const REGION_SLUG_RE = /^[a-z0-9-]{2,32}$/;
const MAX_TEXT_LENGTH = 3500;
const MAX_CACHE_ENTRIES = 160;

const audioCache = new Map<string, CachedAudio>();

// Dedicated Gemini v1beta client for speech generation (no extra API key required)
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeTextForSpeech(raw: string): string {
  return raw
    .replace(/[«»]/g, '"')
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatProsodyRate(rateInput: unknown): string {
  const num = typeof rateInput === 'number' ? rateInput : Number(rateInput);
  const clamped = Number.isFinite(num) ? Math.min(1.5, Math.max(0.75, num)) : 1.0;
  const pct = Math.round((clamped - 1) * 100);
  if (pct === 0) return '0%';
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

function getAzureConfig(): { key: string; region: string } | null {
  const key = process.env.AZURE_SPEECH_KEY?.trim() || '';
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase() || '';
  if (!key || !REGION_SLUG_RE.test(region)) {
    return null;
  }
  return { key, region };
}

function cacheSet(key: string, entry: CachedAudio): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, entry);
}

async function synthesizeWithGemini(
  cleanText: string,
  voice: KazakhVoice
): Promise<CachedAudio> {
  if (!ttsAi) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  const voiceName = GEMINI_VOICE_MAP[voice];
  const persona =
    voice === 'kk-KZ-AigulNeural'
      ? 'Warm, articulate female Kazakh university informatics lecturer speaking pure, natural Kazakh with crisp native pronunciation of Kazakh letters (ә, і, ң, ғ, ү, ұ, қ, ө, һ).'
      : 'Clear, confident male Kazakh university informatics lecturer speaking pure, natural Kazakh with crisp native pronunciation of Kazakh letters (ә, і, ң, ғ, ү, ұ, қ, ө, һ).';

  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: cleanText,
            speechMetadata: {
              style: persona,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('GEMINI_EMPTY_AUDIO');
  }

  return {
    buffer: Buffer.from(base64Audio, 'base64'),
    contentType: 'audio/wav',
  };
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/tts/status', (_req: Request, res: Response) => {
    const azureCfg = getAzureConfig();
    const provider = azureCfg ? 'azure' : ttsAi ? 'gemini' : 'none';
    res.json({
      configured: provider !== 'none',
      provider,
      voices: [
        { id: 'kk-KZ-AigulNeural', label: 'Айгүл', gender: 'female' },
        { id: 'kk-KZ-DauletNeural', label: 'Дәулет', gender: 'male' },
      ],
    });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const body = req.body as {
      text?: unknown;
      voice?: unknown;
      rate?: unknown;
    } | null;

    if (!body || typeof body.text !== 'string') {
      res.status(400).json({
        error: 'INVALID_TEXT',
        message: 'Дыбыстау үшін мәтін жіберілмеді.',
      });
      return;
    }

    const cleanedText = normalizeTextForSpeech(body.text);
    if (!cleanedText) {
      res.status(400).json({
        error: 'EMPTY_TEXT',
        message: 'Бос мәтінді дыбыстау мүмкін емес.',
      });
      return;
    }

    if (cleanedText.length > MAX_TEXT_LENGTH) {
      res.status(400).json({
        error: 'TEXT_TOO_LONG',
        message: `Мәтін ұзындығы ${MAX_TEXT_LENGTH} таңбадан аспауы тиіс.`,
      });
      return;
    }

    const requestedVoice =
      typeof body.voice === 'string' && ALLOWED_VOICES.has(body.voice as KazakhVoice)
        ? (body.voice as KazakhVoice)
        : 'kk-KZ-AigulNeural';

    const ratePct = formatProsodyRate(body.rate);
    const azureCfg = getAzureConfig();

    if (!azureCfg && !ttsAi) {
      res.status(503).json({
        error: 'TTS_NOT_CONFIGURED',
        message: 'Серверде дыбыстау қызметі бапталмаған.',
      });
      return;
    }

    const activeProvider = azureCfg ? 'azure' : 'gemini';
    const hash = crypto
      .createHash('sha256')
      .update(
        activeProvider === 'azure'
          ? `azure|${requestedVoice}|${ratePct}|${cleanedText}`
          : `gemini|${requestedVoice}|${cleanedText}`
      )
      .digest('hex');

    const cached = audioCache.get(hash);
    if (cached) {
      audioCache.delete(hash);
      audioCache.set(hash, cached);
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'HIT');
      res.setHeader('X-TTS-Provider', activeProvider);
      res.send(cached.buffer);
      return;
    }

    // 1. Optional Microsoft Azure Speech path if user configured Azure Secrets
    if (azureCfg) {
      const escapedText = escapeXml(cleanedText);
      const ssml =
        `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="kk-KZ">` +
        `<voice name="${requestedVoice}">` +
        `<prosody rate="${ratePct}">${escapedText}</prosody>` +
        `</voice>` +
        `</speak>`;

      const endpoint = `https://${azureCfg.region}.tts.speech.microsoft.com/cognitiveservices/v1`;

      try {
        const azureRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': azureCfg.key,
            'Content-Type': 'application/ssml+xml; charset=utf-8',
            'X-Microsoft-OutputFormat': 'audio-16khz-32kbitrate-mono-mp3',
            'User-Agent': 'INFORMATIKA-Edu',
          },
          body: ssml,
          signal: AbortSignal.timeout(15000),
        });

        if (azureRes.ok) {
          const buffer = Buffer.from(await azureRes.arrayBuffer());
          if (buffer.length > 0) {
            const entry: CachedAudio = { buffer, contentType: 'audio/mpeg' };
            cacheSet(hash, entry);
            res.setHeader('Content-Type', entry.contentType);
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.setHeader('X-TTS-Cache', 'MISS');
            res.setHeader('X-TTS-Provider', 'azure');
            res.send(entry.buffer);
            return;
          }
        }
        console.warn(`[TTS] Azure returned HTTP ${azureRes.status}, falling back to Gemini TTS`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        console.warn('[TTS] Azure request failed, falling back to Gemini TTS:', msg);
      }
    }

    // 2. Built-in free-tier Gemini 3.8 Flash Lite TTS (zero extra API key required)
    try {
      const entry = await synthesizeWithGemini(cleanedText, requestedVoice);
      cacheSet(hash, entry);
      res.setHeader('Content-Type', entry.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.setHeader('X-TTS-Provider', 'gemini');
      res.send(entry.buffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('[TTS] Gemini TTS failed:', msg);
      res.status(502).json({
        error: 'TTS_FAILED',
        message: 'Қазақша аудионы генерациялау уақытша сәтсіз аяқталды.',
      });
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'NOT_FOUND' });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
