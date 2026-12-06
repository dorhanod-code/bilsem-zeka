import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  DEFAULT_VOICE_PROFILE_ID,
  GEMINI_TTS_MODEL,
  buildChildTtsStyle,
  getVoiceProfile,
  normalizeTtsTone,
} from './src/config/voices.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const SERVER_TTS_TIMEOUT_MS = 7500;

let cachedApiKey = '';
let cachedTtsAi = null;

function getTtsAi() {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  if (!apiKey) return null;
  if (cachedTtsAi && cachedApiKey === apiKey) {
    return cachedTtsAi;
  }
  cachedApiKey = apiKey;
  cachedTtsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedTtsAi;
}

const MAX_CACHE_ITEMS = 250;
const audioCache = new Map();

function getCachedAudio(key) {
  if (!audioCache.has(key)) return null;
  const val = audioCache.get(key);
  audioCache.delete(key);
  audioCache.set(key, val);
  return val;
}

function setCachedAudio(key, entry) {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ITEMS) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, entry);
}

// 24000 Hz, 16-bit, mono ham PCM verisinin başına geçerli 44 byte RIFF/WAVE başlığı ekler
function pcm16ToWavBuffer(rawBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  if (
    rawBuffer.length >= 12 &&
    rawBuffer.toString('ascii', 0, 4) === 'RIFF' &&
    rawBuffer.toString('ascii', 8, 12) === 'WAVE'
  ) {
    return rawBuffer;
  }

  const dataSize = rawBuffer.length;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0, 4, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 4, 'ascii');
  header.write('fmt ', 12, 4, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // Linear PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 4, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, rawBuffer]);
}

function parseSampleRateFromMime(mimeType = '') {
  const match = String(mimeType).match(/rate=(\d+)/i);
  const parsed = match ? Number(match[1]) : 24000;
  return Number.isFinite(parsed) && parsed >= 8000 && parsed <= 96000 ? parsed : 24000;
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error('Ses servisi zaman aşımına uğradı.');
      err.status = 504;
      err.code = 'TIMEOUT';
      reject(err);
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function synthesizeChildVoice({ text, voiceProfileId, tone }) {
  const ttsAi = getTtsAi();
  if (!ttsAi) {
    const err = new Error(
      'GEMINI_API_KEY tanımlı değil. Settings > Secrets bölümünden Gemini API anahtarınızı ekleyin.'
    );
    err.status = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  const profile = getVoiceProfile(voiceProfileId || DEFAULT_VOICE_PROFILE_ID);
  const safeTone = normalizeTtsTone(tone);
  const stylePrompt = buildChildTtsStyle({
    voiceProfileId: profile.id,
    tone: safeTone,
  });

  const requestAudio = async (inputText) =>
    withTimeout(
      ttsAi.models.generateContent({
        model: GEMINI_TTS_MODEL,
        contents: [
          {
            role: 'user',
            parts: [{ text: inputText }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: profile.voiceName,
              },
            },
          },
        },
      }),
      SERVER_TTS_TIMEOUT_MS
    );

  let response = await requestAudio(`${stylePrompt} ${text}`);
  let parts = response.candidates?.[0]?.content?.parts || [];
  let audioPart = parts.find((part) => part?.inlineData?.data);

  // Model stil önekiyle ses döndürmediyse doğrudan saf metinle hızlıca bir kez dene
  if (!audioPart?.inlineData?.data) {
    response = await requestAudio(text);
    parts = response.candidates?.[0]?.content?.parts || [];
    audioPart = parts.find((part) => part?.inlineData?.data);
  }

  const base64Audio = audioPart?.inlineData?.data;
  const mimeType = audioPart?.inlineData?.mimeType || 'audio/L16;codec=pcm;rate=24000';

  if (!base64Audio) {
    const err = new Error('Ses şu an yanıt vermedi, tekrar dene.');
    err.status = 502;
    err.code = 'EMPTY_AUDIO';
    throw err;
  }

  const rawBytes = Buffer.from(base64Audio, 'base64');
  const sampleRate = parseSampleRateFromMime(mimeType);
  const wavBuffer = pcm16ToWavBuffer(rawBytes, sampleRate, 1, 16);

  return {
    buffer: wavBuffer,
    contentType: 'audio/wav',
    engine: GEMINI_TTS_MODEL,
    voiceName: profile.voiceName,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const publicAudioDir = path.join(__dirname, 'public', 'audio');
  const distAudioDir = path.join(__dirname, 'dist', 'audio');

  // Yerel ses dosyalarını (/audio/leda/*.wav ve /audio/*.mp3) public/audio klasöründen sun
  app.use(
    '/audio',
    express.static(publicAudioDir, {
      maxAge: IS_PROD ? '1d' : 0,
      fallthrough: true,
    })
  );
  if (IS_PROD) {
    app.use(
      '/audio',
      express.static(distAudioDir, {
        maxAge: '1d',
        fallthrough: true,
      })
    );
  }
  // Eksik ses dosyalarında SPA index.html dönmek yerine anında 404 döndür (Emel MP3 / speechSynthesis yedeği için)
  app.use('/audio', (_req, res) => {
    res.status(404).end();
  });

  app.get('/api/health', (_req, res) => {
    const geminiReady = Boolean(getTtsAi());
    res.json({
      ok: true,
      audioMode: 'local',
      localAudioReady: true,
      ttsReady: true,
      geminiTtsReady: geminiReady,
      ttsEngine: 'local-audio',
    });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        return res.status(400).json({ error: 'Seslendirilecek metin boş olamaz.' });
      }
      const text = rawText.slice(0, 420);
      const profile = getVoiceProfile(req.body?.voiceProfileId || DEFAULT_VOICE_PROFILE_ID);
      const tone = normalizeTtsTone(req.body?.tone);

      // sesAdi + metin anahtarıyla hızlı sunucu önbelleği
      const cacheKey = `${profile.voiceName}::${text}`;
      const cached = getCachedAudio(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('X-TTS-Cache', 'HIT');
        res.setHeader('X-TTS-Engine', cached.engine);
        res.setHeader('X-TTS-Voice', cached.voiceName);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(cached.buffer);
      }

      const result = await synthesizeChildVoice({
        text,
        voiceProfileId: profile.id,
        tone,
      });

      setCachedAudio(cacheKey, result);
      res.setHeader('Content-Type', result.contentType);
      res.setHeader('X-TTS-Cache', 'MISS');
      res.setHeader('X-TTS-Engine', result.engine);
      res.setHeader('X-TTS-Voice', result.voiceName);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(result.buffer);
    } catch (error) {
      const rawStatus = Number(error?.status) || 500;
      const rawMessage = String(error?.message || '');
      const isQuota =
        rawStatus === 429 ||
        rawMessage.includes('RESOURCE_EXHAUSTED') ||
        rawMessage.toLowerCase().includes('quota');
      const status = isQuota ? 429 : rawStatus;
      const code = isQuota ? 'QUOTA_EXCEEDED' : error?.code || '';
      const message = isQuota
        ? 'Gemini TTS günlük ücretsiz kotası doldu.'
        : rawMessage || 'Ses şu an yanıt vermedi, tekrar dene.';

      if (code === 'MISSING_API_KEY' || code === 'TIMEOUT' || code === 'QUOTA_EXCEEDED') {
        console.warn('[Gemini TTS API]', status, code, message);
      } else {
        console.error('[Gemini TTS API Error]', status, code, message);
      }
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
        ...(code ? { code } : {}),
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // HMR/WebSocket kapalıyken /@vite/client'ın erişilemeyen port 24678'e WebSocket açmasını engelle;
    // Vite'ın CSS enjeksiyonu (updateStyle/removeStyle) ve hot context API'sini koru.
    const NO_WS_VITE_CLIENT = `
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay extends (globalThis.HTMLElement || class {}) {}
`.trim();

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(NO_WS_VITE_CLIENT);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api/') &&
        !req.path.startsWith('/audio/')
      ) {
        return res.sendFile(path.join(distDir, 'index.html'));
      }
      return next();
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BİLSEM Zeka Atölyesi sunucusu http://0.0.0.0:${PORT} üzerinde hazır.`);
  });
}

createServer().catch((err) => {
  console.error('Sunucu başlatılamadı:', err);
  process.exit(1);
});
