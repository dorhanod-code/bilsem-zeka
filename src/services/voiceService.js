// Yalnızca Gemini TTS (gemini-2.5-flash-preview-tts) kullanan hızlı, zaman aşımı korumalı ve önbellekli seslendirme servisi.
// Tarayıcı speechSynthesis yedeği devre dışıdır; hatalar console.error ve 3 saniyelik bildirimle gösterilir.

import {
  DEFAULT_VOICE_PROFILE_ID,
  GEMINI_TTS_MODEL,
  getVoiceProfile,
  normalizeTtsTone,
} from '../config/voices';

export const SPEECH_RATE_PRESETS = {
  slow: 0.9,
  normal: 1.0,
  fast: 1.12,
};

const TTS_TIMEOUT_MS = 8000;
const ERROR_NOTICE_DURATION_MS = 3000;
const MAX_BLOB_CACHE = 150;

const PRAISE_POOL = [
  'Harika yakaladın!',
  'Süper dikkat!',
  'Çok güzel düşündün!',
  'Aferin, kuralı hemen fark ettin!',
  'Şahane, çok güzel ilerliyorsun!',
  'Bravo, tam isabet!',
];

const STREAK_PRAISE_POOL = [
  (n) => `Muhteşem! Üst üste ${n} soruda harika dikkat gösterdin!`,
  (n) => `İnanılmaz bir seri! Tam ${n} soruyu arka arkaya çözdün!`,
  (n) => `Süper gidiyorsun! ${n} sorudur çok güzel odaklandın!`,
];

// Ham 24000 Hz, 16-bit mono PCM verisi gelirse geçerli 44 byte WAV başlığı ekler
function ensureWavBlob(arrayBuffer, sampleRate = 24000) {
  const bytes = new Uint8Array(arrayBuffer);
  const isAlreadyWav =
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x41 && // A
    bytes[10] === 0x56 && // V
    bytes[11] === 0x45; // E

  if (isAlreadyWav) {
    return new Blob([bytes], { type: 'audio/wav' });
  }

  const numChannels = 1;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = bytes.byteLength;
  const wavBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(wavBuffer, 44).set(bytes);
  return new Blob([wavBuffer], { type: 'audio/wav' });
}

export function sanitizeTurkishSpeech(rawText) {
  if (!rawText) return '';
  return String(rawText)
    .replace(/360\s*°/g, 'üç yüz altmış derece')
    .replace(/270\s*°/g, 'iki yüz yetmiş derece')
    .replace(/180\s*°/g, 'yüz seksen derece')
    .replace(/90\s*°/g, 'doksan derece')
    .replace(/(\d+)\s*°/g, '$1 derece')
    .replace(/\b3B\b/gi, 'üç boyutlu')
    .replace(/\b2B\b/gi, 'iki boyutlu')
    .replace(/\bSv\.?\s*(\d+)/gi, 'seviye $1')
    .replace(/(\d+)\s*×\s*(\d+)/g, '$1 çarpı $2')
    .replace(/(\d+)\s*sn\b/gi, '$1 saniye')
    .replace(/%\s*(\d+)/g, 'yüzde $1')
    .replace(/[·•]/g, ', ')
    .replace(/[—–]/g, ', ')
    .replace(/\s*\/\s*/g, ' veya ')
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

class VoiceService {
  constructor() {
    this.enabled = true;
    this.ratePreset = 'normal';
    this.volume = 0.9;
    this.voiceProfileId = DEFAULT_VOICE_PROFILE_ID;
    this.grade = 1;

    const initialProfile = getVoiceProfile(this.voiceProfileId);
    this.isSpeaking = false;
    this.isLoading = false;
    this.lastError = null;
    this.ttsMode = 'gemini';
    this.engineModel = GEMINI_TTS_MODEL;
    this.activeVoiceName = initialProfile.voiceName;
    this.activeVoiceLabel = initialProfile.label;

    this.listeners = new Set();
    this.stateListeners = new Set();

    this.sequenceToken = 0;
    this.lastPraiseIndex = -1;

    this.currentAudio = null;
    this.activeAbort = null;
    this.activePlaybackResolve = null;
    this.errorTimer = null;
    // Bellek içi ses önbelleği: `${voiceName}::${cleanText}` -> Blob URL
    this.blobCache = new Map();
  }

  configure({ enabled, rate, volume, voiceProfileId, grade } = {}) {
    if (typeof enabled === 'boolean') {
      this.enabled = enabled;
      if (!enabled) this.stop();
    }
    if (rate && SPEECH_RATE_PRESETS[rate]) {
      this.ratePreset = rate;
      if (this.currentAudio) {
        this.currentAudio.playbackRate = SPEECH_RATE_PRESETS[rate];
      }
    }
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      this.volume = Math.max(0, Math.min(1, volume));
      if (this.currentAudio) {
        this.currentAudio.volume = this.volume;
      }
    }
    if (voiceProfileId) {
      const profile = getVoiceProfile(voiceProfileId);
      this.voiceProfileId = profile.id;
      this._updateState({
        activeVoiceName: profile.voiceName,
        activeVoiceLabel: profile.label,
      });
    }
    if ([1, 2, 3, 4].includes(Number(grade))) {
      this.grade = Number(grade);
    }
  }

  getConfig() {
    return {
      enabled: this.enabled,
      ratePreset: this.ratePreset,
      rateValue: SPEECH_RATE_PRESETS[this.ratePreset] || 1.0,
      volume: this.volume,
      voiceProfileId: this.voiceProfileId,
      grade: this.grade,
    };
  }

  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isLoading: this.isLoading,
      lastError: this.lastError,
      ttsMode: this.ttsMode,
      engineModel: this.engineModel,
      activeVoiceName: this.activeVoiceName,
      activeVoiceLabel: this.activeVoiceLabel,
    };
  }

  clearError() {
    if (this.errorTimer && typeof window !== 'undefined') {
      window.clearTimeout(this.errorTimer);
      this.errorTimer = null;
    }
    this._updateState({ lastError: null });
  }

  _showTemporaryError(message) {
    if (this.errorTimer && typeof window !== 'undefined') {
      window.clearTimeout(this.errorTimer);
      this.errorTimer = null;
    }
    this._updateState({ lastError: message });
    if (typeof window !== 'undefined') {
      this.errorTimer = window.setTimeout(() => {
        this.errorTimer = null;
        this._updateState({ lastError: null });
      }, ERROR_NOTICE_DURATION_MS);
    }
  }

  _emitState() {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(this.isSpeaking);
      } catch {
        // yoksay
      }
    });
    this.stateListeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch {
        // yoksay
      }
    });
  }

  _updateState(patch) {
    let changed = false;
    if ('isSpeaking' in patch && this.isSpeaking !== Boolean(patch.isSpeaking)) {
      this.isSpeaking = Boolean(patch.isSpeaking);
      changed = true;
    }
    if ('isLoading' in patch && this.isLoading !== Boolean(patch.isLoading)) {
      this.isLoading = Boolean(patch.isLoading);
      changed = true;
    }
    if ('lastError' in patch && this.lastError !== patch.lastError) {
      this.lastError = patch.lastError;
      changed = true;
    }
    if ('activeVoiceName' in patch && this.activeVoiceName !== patch.activeVoiceName) {
      this.activeVoiceName = patch.activeVoiceName;
      changed = true;
    }
    if ('activeVoiceLabel' in patch && this.activeVoiceLabel !== patch.activeVoiceLabel) {
      this.activeVoiceLabel = patch.activeVoiceLabel;
      changed = true;
    }
    if (changed) this._emitState();
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    listener(this.isSpeaking);
    return () => {
      this.listeners.delete(listener);
    };
  }

  subscribeState(listener) {
    if (typeof listener !== 'function') return () => {};
    this.stateListeners.add(listener);
    listener(this.getState());
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  isSupported() {
    return typeof window !== 'undefined' && typeof Audio !== 'undefined';
  }

  pickPraise(streak = 1) {
    if (streak >= 3 && streak % 2 === 1) {
      const fn =
        STREAK_PRAISE_POOL[
          (streak + Math.floor(Math.random() * 3)) % STREAK_PRAISE_POOL.length
        ];
      return fn(streak);
    }
    let idx = Math.floor(Math.random() * PRAISE_POOL.length);
    if (idx === this.lastPraiseIndex) {
      idx = (idx + 1) % PRAISE_POOL.length;
    }
    this.lastPraiseIndex = idx;
    return PRAISE_POOL[idx];
  }

  // sesAdi + metin anahtarıyla 0 ms bellek önbelleği
  _cacheKey(voiceName, cleanText) {
    return `${voiceName}::${cleanText}`;
  }

  _getBlobUrl(key) {
    if (!this.blobCache.has(key)) return null;
    const url = this.blobCache.get(key);
    this.blobCache.delete(key);
    this.blobCache.set(key, url);
    return url;
  }

  _storeBlobUrl(key, url) {
    if (this.blobCache.has(key)) {
      this.blobCache.delete(key);
    } else if (this.blobCache.size >= MAX_BLOB_CACHE) {
      const oldestKey = this.blobCache.keys().next().value;
      if (oldestKey) {
        const oldUrl = this.blobCache.get(oldestKey);
        this.blobCache.delete(oldestKey);
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {
          // yoksay
        }
      }
    }
    this.blobCache.set(key, url);
  }

  async _fetchGeminiAudioUrl({ text, voiceProfileId, tone, signal }) {
    const profile = getVoiceProfile(voiceProfileId);
    const safeTone = normalizeTtsTone(tone);
    const key = this._cacheKey(profile.voiceName, text);
    const cached = this._getBlobUrl(key);
    if (cached) return cached;

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voiceProfileId: profile.id,
        voiceName: profile.voiceName,
        tone: safeTone,
      }),
      signal,
    });

    if (!response.ok) {
      let errMessage = 'Ses şu an yanıt vermedi, tekrar dene.';
      let errCode = '';
      try {
        const payload = await response.json();
        if (payload?.error) errMessage = payload.error;
        if (payload?.code) errCode = payload.code;
      } catch {
        // yoksay
      }
      const err = new Error(errMessage);
      err.status = response.status;
      err.code = errCode;
      throw err;
    }

    const arrayBuffer = await response.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('Ses verisi boş döndü, tekrar dene.');
    }

    const wavBlob = ensureWavBlob(arrayBuffer, 24000);
    const objectUrl = URL.createObjectURL(wavBlob);
    this._storeBlobUrl(key, objectUrl);
    return objectUrl;
  }

  prefetch(text, options = {}) {
    if (typeof window === 'undefined' || !text) return;
    const cleanText = sanitizeTurkishSpeech(text);
    if (!cleanText) return;
    const profile = getVoiceProfile(options.voiceProfileId || this.voiceProfileId);
    const key = this._cacheKey(profile.voiceName, cleanText);
    if (this._getBlobUrl(key)) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TTS_TIMEOUT_MS);
    this._fetchGeminiAudioUrl({
      text: cleanText,
      voiceProfileId: profile.id,
      tone: normalizeTtsTone(options.tone),
      signal: controller.signal,
    })
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));
  }

  stop() {
    this.sequenceToken += 1;
    if (this.activeAbort) {
      try {
        this.activeAbort.abort();
      } catch {
        // yoksay
      }
      this.activeAbort = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.onplay = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // yoksay
      }
      this.currentAudio = null;
    }
    if (this.activePlaybackResolve) {
      const done = this.activePlaybackResolve;
      this.activePlaybackResolve = null;
      done();
    }
    this._updateState({ isSpeaking: false, isLoading: false });
  }

  async _playAudioUrl(url, { volume, playbackRate, token, internalQueue }) {
    if (token !== this.sequenceToken) return;

    const audio = new Audio(url);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.playbackRate = playbackRate;
    this.currentAudio = audio;

    const cleanup = () => {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      if (this.currentAudio === audio) {
        this.currentAudio = null;
      }
      this.activePlaybackResolve = null;
    };

    const endedPromise = new Promise((resolve, reject) => {
      let settled = false;
      const safeResolve = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      };
      this.activePlaybackResolve = safeResolve;

      audio.onended = () => {
        if (!internalQueue && token === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        safeResolve();
      };
      audio.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Ses dosyası oynatılamadı.'));
      };
    });

    try {
      // Tarayıcı otomatik oynatma engelini await ile yakala ve yükleme kilidini anında aç
      await audio.play();
      if (token !== this.sequenceToken) {
        audio.pause();
        cleanup();
        return;
      }
      this._updateState({ isLoading: false, isSpeaking: true });
    } catch (playErr) {
      cleanup();
      if (token === this.sequenceToken) {
        this._updateState({ isLoading: false, isSpeaking: false });
      }
      throw playErr;
    }

    await endedPromise;
  }

  async speak(text, options = {}) {
    const force = Boolean(options.force);
    if (typeof window === 'undefined' || !text || (!this.enabled && !force)) {
      return;
    }

    const cleanText = sanitizeTurkishSpeech(text);
    if (!cleanText) return;

    // Yeni tıklamada devam eden eski API isteğini ve çalan sesi anında iptal et
    if (!options._internalQueue) {
      this.stop();
    }

    const token = this.sequenceToken;
    const profile = getVoiceProfile(options.voiceProfileId || this.voiceProfileId);
    const tone = normalizeTtsTone(options.tone);
    const playbackRate =
      SPEECH_RATE_PRESETS[options.speed || this.ratePreset] || 1.0;
    const finalVolume =
      typeof options.volume === 'number'
        ? Math.max(0, Math.min(1, options.volume))
        : force
          ? Math.max(0.75, this.volume)
          : this.volume;

    this._updateState({
      activeVoiceName: profile.voiceName,
      activeVoiceLabel: profile.label,
    });

    const cacheKey = this._cacheKey(profile.voiceName, cleanText);
    const cachedUrl = this._getBlobUrl(cacheKey);

    let controller = null;
    let timeoutId = null;
    let timedOut = false;

    try {
      let audioUrl = cachedUrl;

      if (!audioUrl) {
        this._updateState({ isLoading: true });
        controller = new AbortController();
        this.activeAbort = controller;

        timeoutId = window.setTimeout(() => {
          timedOut = true;
          try {
            controller.abort();
          } catch {
            // yoksay
          }
        }, TTS_TIMEOUT_MS);

        audioUrl = await this._fetchGeminiAudioUrl({
          text: cleanText,
          voiceProfileId: profile.id,
          tone,
          signal: controller.signal,
        });
      }

      if (token !== this.sequenceToken) return;

      await this._playAudioUrl(audioUrl, {
        volume: finalVolume,
        playbackRate,
        token,
        internalQueue: Boolean(options._internalQueue),
      });
    } catch (error) {
      const isUserCancelled =
        !timedOut && (token !== this.sequenceToken || error?.name === 'AbortError');
      if (isUserCancelled) {
        return;
      }

      const isAutoplayBlocked = error?.name === 'NotAllowedError';
      const userMessage = timedOut
        ? 'Ses şu an yanıt vermedi, tekrar dene.'
        : isAutoplayBlocked
          ? 'Sesi duymak için butona tekrar dokun.'
          : error?.code === 'MISSING_API_KEY' || error?.code === 'QUOTA_EXCEEDED'
            ? error.message
            : 'Ses şu an yanıt vermedi, tekrar dene.';

      console.error('[Gemini TTS Hatası]', {
        model: GEMINI_TTS_MODEL,
        voice: profile.voiceName,
        timedOut,
        error: error?.message || userMessage,
        raw: error,
      });

      this._showTemporaryError(userMessage);
    } finally {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      if (controller && this.activeAbort === controller) {
        this.activeAbort = null;
      }
      // Hata, zaman aşımı veya iptal ne olursa olsun yükleme kilidini mutlaka kapat
      if (token === this.sequenceToken) {
        this._updateState({ isLoading: false });
      }
    }
  }

  async speakSequence(items = [], options = {}) {
    if (typeof window === 'undefined' || !Array.isArray(items) || items.length === 0) return;
    const force = Boolean(options.force);
    if (!this.enabled && !force) return;

    this.stop();
    const myToken = this.sequenceToken;
    const pauseMs = typeof options.pauseMs === 'number' ? options.pauseMs : 420;
    const onItem = typeof options.onItem === 'function' ? options.onItem : null;

    this._updateState({ isSpeaking: true });
    try {
      for (let i = 0; i < items.length; i += 1) {
        if (myToken !== this.sequenceToken) break;
        if (onItem) onItem(i, items[i]);
        await this.speak(String(items[i]), {
          ...options,
          force,
          _internalQueue: true,
        });
        if (myToken !== this.sequenceToken) break;
        if (i < items.length - 1 && pauseMs > 0) {
          await new Promise((r) => window.setTimeout(r, pauseMs));
        }
      }
    } finally {
      if (myToken === this.sequenceToken) {
        this._updateState({ isSpeaking: false, isLoading: false });
      }
    }
  }
}

export const voiceService = new VoiceService();