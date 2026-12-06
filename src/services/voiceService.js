// Yerel MP3/WAV ses dosyalarına dayalı, çift klasörlü ve yedekli (fallback) ses servisi.
// - Leda (Çocuk) profili: önce /audio/leda/<dosya>.wav, yoksa /audio/<dosya>.mp3 (Emel) fallback
// - Diğer profiller: doğrudan /audio/<dosya>.mp3
// - Eşleşen dosya olmayan dinamik cümleler: window.speechSynthesis yedeği (Tolga çıkar, Emel/Google Türkçe öncelikli)
// Canlı Gemini TTS API çağrısı varsayılan değildir (kota/429 hatası alınmaz).

import { DEFAULT_VOICE_PROFILE_ID, getVoiceProfile } from '../config/voices';

export const SPEECH_RATE_PRESETS = {
  slow: 0.9,
  normal: 1.0,
  fast: 1.12,
};

const TTS_TIMEOUT_MS = 8000;
const ERROR_NOTICE_DURATION_MS = 3000;
const MAX_BLOB_CACHE = 150;

const AUDIO_BASE = '/audio';
const LEDA_BASE = '/audio/leda';

const WELCOME_CLIPS = ['welcome_owl', 'welcome_general'];
const CORRECT_CLIPS = ['correct_1', 'correct_2', 'correct_3', 'correct_4', 'correct_5'];
const WRONG_CLIPS = ['wrong_1', 'wrong_2', 'wrong_3'];
const PROMPT_CLIPS = {
  matrix: 'prompt_matrix',
  odd: 'prompt_odd',
  pattern: 'prompt_pattern',
  memory: 'prompt_memory',
  shadow: 'prompt_shadow',
  rotation: 'prompt_rotation',
  symmetry: 'prompt_symmetry',
  cube: 'prompt_cube',
  count: 'prompt_count',
};
const FINISH_CLIP = 'finish_great';
const SELECT_PROFILE_CLIP = 'select_profile';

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
    this.ttsMode = 'browser';
    this.engineModel = 'speechSynthesis';
    this.activeVoiceName = initialProfile.voiceName;
    this.activeVoiceLabel = initialProfile.label;

    this.listeners = new Set();
    this.stateListeners = new Set();

    this.sequenceToken = 0;
    this.lastPraiseIndex = -1;

    this.currentAudio = null;
    this.activeUtterance = null;
    this.errorTimer = null;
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

  // Hazır MP3/WAV klipini yerel klasörlerden çalar. Çift klasörlü fallback yapısı (Leda .wav -> Emel .mp3) içerir.
  playClip(baseName, { volume, playbackRate, token, force } = {}) {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }
      if (!this.enabled && !force) {
        resolve();
        return;
      }
      const checkToken = token !== undefined ? token : this.sequenceToken;
      if (checkToken !== this.sequenceToken) {
        resolve();
        return;
      }

      // Mevcut sesi anında durdur
      if (this.currentAudio) {
        try {
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
          this.currentAudio.onended = null;
          this.currentAudio.onerror = null;
        } catch {
          // yoksay
        }
        this.currentAudio = null;
      }

      const isLeda = this.voiceProfileId === 'cocuk';
      const cleanName = baseName.replace(/\.(mp3|wav)$/i, '');
      const ledaPath = `${LEDA_BASE}/${cleanName}.wav`;
      const emelPath = `${AUDIO_BASE}/${cleanName}.mp3`;

      let audio = null;
      const finalVolume = Math.max(0, Math.min(1, typeof volume === 'number' ? volume : this.volume));
      const finalRate = typeof playbackRate === 'number' ? playbackRate : 1.0;

      const cleanup = () => {
        if (audio) {
          audio.onended = null;
          audio.onerror = null;
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
        }
      };

      const finalize = () => {
        cleanup();
        if (checkToken === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        resolve();
      };

      const tryPlay = (src) => {
        audio = new Audio(src);
        audio.volume = finalVolume;
        audio.playbackRate = finalRate;
        this.currentAudio = audio;
        audio.onended = finalize;

        audio.play().catch((err) => {
          console.warn(`Ses çalınamadı (${src}):`, err);
          if (isLeda && src === ledaPath) {
            // Leda wav başarısızsa Emel mp3 dene
            tryPlay(emelPath);
          } else {
            finalize();
          }
        });

        audio.onerror = () => {
          if (isLeda && src === ledaPath) {
            tryPlay(emelPath);
          } else {
            finalize();
          }
        };
      };

      this._updateState({ isLoading: false, isSpeaking: true });
      tryPlay(isLeda ? ledaPath : emelPath);
    });
  }

  playWelcome(options = {}) {
    const token = this.sequenceToken;
    const file = WELCOME_CLIPS[Math.floor(Math.random() * WELCOME_CLIPS.length)];
    const playbackRate =
      typeof options.playbackRate === 'number'
        ? options.playbackRate
        : SPEECH_RATE_PRESETS[options.speed || this.ratePreset] || 1.0;
    return this.playClip(file, {
      volume: options.volume,
      playbackRate,
      token,
      force: options.force,
    });
  }

  playCorrect(options = {}) {
    const token = this.sequenceToken;
    const file = CORRECT_CLIPS[Math.floor(Math.random() * CORRECT_CLIPS.length)];
    return this.playClip(file, { ...options, token });
  }

  playWrong(options = {}) {
    const token = this.sequenceToken;
    const file = WRONG_CLIPS[Math.floor(Math.random() * WRONG_CLIPS.length)];
    return this.playClip(file, { ...options, token });
  }

  playPrompt(kind, options = {}) {
    const token = this.sequenceToken;
    const file = PROMPT_CLIPS[kind];
    if (!file) return Promise.resolve();
    return this.playClip(file, { ...options, token });
  }

  playFinish(options = {}) {
    const token = this.sequenceToken;
    return this.playClip(FINISH_CLIP, { ...options, token });
  }

  playSelectProfile(options = {}) {
    const token = this.sequenceToken;
    return this.playClip(SELECT_PROFILE_CLIP, { ...options, token });
  }

  playTest(options = {}) {
    // "Sesi Test Et": doğrudan welcome_owl klipini çalar
    const token = this.sequenceToken;
    const playbackRate =
      typeof options.playbackRate === 'number'
        ? options.playbackRate
        : SPEECH_RATE_PRESETS[options.speed || this.ratePreset] || 1.0;
    return this.playClip('welcome_owl', {
      volume: options.volume,
      playbackRate,
      token,
      force: options.force,
    });
  }

  // Tarayıcı speechSynthesis için ses seçimi: "Tolga" çıkar, "Emel" / "Google Türkçe" öncelikli
  _selectSynthesisVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const trVoices = voices.filter((v) =>
      String(v.lang || '').toLowerCase().startsWith('tr')
    );
    const nonTolga = trVoices.filter((v) => !/Tolga/i.test(String(v.name || '')));

    let selected = null;
    const preferred = nonTolga.find(
      (v) =>
        /Emel/i.test(String(v.name || '')) ||
        /Google Türkçe/i.test(String(v.name || ''))
    );
    if (preferred) selected = preferred;
    else if (nonTolga.length) selected = nonTolga[0];
    else if (trVoices.length) selected = trVoices[0];
    else if (voices.length) selected = voices[0];
    return selected;
  }

  speakSynthesis(text, { rate, volume, token } = {}) {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        resolve();
        return;
      }
      if (token !== undefined && token !== this.sequenceToken) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      utterance.rate = typeof rate === 'number' ? rate : 1.0;
      utterance.volume = typeof volume === 'number' ? volume : this.volume;

      const voice = this._selectSynthesisVoice();
      if (voice) {
        utterance.voice = voice;
        this.activeVoiceName = voice.name;
        this.activeVoiceLabel = voice.name;
      }

      this.activeUtterance = utterance;
      const finalize = () => {
        this.activeUtterance = null;
        if (token === undefined || token === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        resolve();
      };
      utterance.onend = finalize;
      utterance.onerror = finalize;

      this._updateState({ isLoading: false, isSpeaking: true });
      window.speechSynthesis.speak(utterance);
    });
  }

  stop() {
    this.sequenceToken += 1;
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
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // yoksay
      }
    }
    this.activeUtterance = null;
    this._updateState({ isSpeaking: false, isLoading: false });
  }

  async speak(text, options = {}) {
    const force = Boolean(options.force);
    if (typeof window === 'undefined' || (!this.enabled && !force)) return;

    const cleanText = sanitizeTurkishSpeech(text);

    if (!options._internalQueue) this.stop();
    const token = this.sequenceToken;

    const playbackRate =
      SPEECH_RATE_PRESETS[options.speed || this.ratePreset] || 1.0;
    const finalVolume =
      typeof options.volume === 'number'
        ? Math.max(0, Math.min(1, options.volume))
        : force
          ? Math.max(0.75, this.volume)
          : this.volume;

    const clipOptions = { volume: finalVolume, playbackRate, token };

    // 1) Belirtilmiş hazır MP3 klip
    if (options.clip) {
      await this.playClip(options.clip, clipOptions);
      return;
    }
    // 2) Tür bazlı hazır MP3 klip (karşılama, doğru/yanlış, yönerge, bitiş, profil seçimi)
    if (options.type === 'welcome') {
      await this.playWelcome({ ...clipOptions, force });
      return;
    }
    if (options.type === 'correct') {
      await this.playCorrect({ ...clipOptions, force });
      return;
    }
    if (options.type === 'wrong') {
      await this.playWrong({ ...clipOptions, force });
      return;
    }
    if (options.type === 'finish') {
      await this.playFinish({ ...clipOptions, force });
      return;
    }
    if (options.type === 'select_profile') {
      await this.playSelectProfile({ ...clipOptions, force });
      return;
    }
    if (options.type === 'prompt' && options.promptKind) {
      await this.playPrompt(options.promptKind, { ...clipOptions, force });
      return;
    }

    // 3) Eşleşen hazır MP3 dosyası olmayan dinamik cümle → speechSynthesis yedeği
    if (!cleanText) return;
    await this.speakSynthesis(cleanText, {
      rate: playbackRate,
      volume: finalVolume,
      token,
    });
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