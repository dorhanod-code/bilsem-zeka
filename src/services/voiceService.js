// Yerel ses dosyalarını (public/audio) öncelikli kullanan, üst üste binmeyen
// ve dinamik cümlelerde Emel / Google Türkçe speechSynthesis yedeğine geçen seslendirme servisi.

import {
  DEFAULT_VOICE_PROFILE_ID,
  getLocalAudioCandidates,
  getVoiceProfile,
  resolveAuditoryTokenAudioKey,
  resolveLocalAudioKey,
  selectPreferredTurkishVoice,
} from '../config/voices';

export const SPEECH_RATE_PRESETS = {
  slow: 0.9,
  normal: 1.0,
  fast: 1.12,
};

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
    this.ttsMode = 'local';
    this.engineModel = 'local-audio';
    this.activeVoiceName = initialProfile.voiceName;
    this.activeVoiceLabel = initialProfile.label;

    this.listeners = new Set();
    this.stateListeners = new Set();

    this.sequenceToken = 0;
    this.lastPraiseIndex = -1;
    this.lastCorrectAudioIndex = -1;
    this.lastWrongAudioIndex = -1;

    this.currentAudio = null;
    this.currentUtterance = null;
    this.activePlaybackResolve = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // yoksay
      }
    }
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
    this._updateState({ lastError: null });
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
    return (
      typeof window !== 'undefined' &&
      (typeof Audio !== 'undefined' || 'speechSynthesis' in window)
    );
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

  prefetch() {
    // Yerel ses dosyaları anlık çalındığı için canlı API ön-yüklemesine gerek yok.
  }

  _stopCurrentPlaybackOnly() {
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
    if (this.currentUtterance) {
      try {
        this.currentUtterance.onstart = null;
        this.currentUtterance.onend = null;
        this.currentUtterance.onerror = null;
      } catch {
        // yoksay
      }
      this.currentUtterance = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // yoksay
      }
    }
    if (this.activePlaybackResolve) {
      const done = this.activePlaybackResolve;
      this.activePlaybackResolve = null;
      done();
    }
  }

  stop() {
    this.sequenceToken += 1;
    this._stopCurrentPlaybackOnly();
    this._updateState({ isSpeaking: false, isLoading: false, lastError: null });
  }

  _playLocalAudioUrl(url, { volume, playbackRate, token, internalQueue }) {
    return new Promise((resolve, reject) => {
      if (typeof Audio === 'undefined') {
        reject(new Error('Audio API desteklenmiyor.'));
        return;
      }
      if (token !== this.sequenceToken) {
        resolve('cancelled');
        return;
      }

      // Önceki çalan sesin üstüne binmesini önle
      this._stopCurrentPlaybackOnly();

      const audio = new Audio(url);
      const safeVolume = Math.max(0, Math.min(1, volume));
      audio.preload = 'auto';
      audio.volume = safeVolume;
      audio.playbackRate = playbackRate;
      this.currentAudio = audio;

      let settled = false;
      let loadTimer = null;
      const clearLoadTimer = () => {
        if (loadTimer !== null && typeof window !== 'undefined') {
          window.clearTimeout(loadTimer);
          loadTimer = null;
        }
      };

      const cleanup = () => {
        clearLoadTimer();
        audio.onloadedmetadata = null;
        audio.oncanplay = null;
        audio.onplay = null;
        audio.onended = null;
        audio.onerror = null;
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        if (this.activePlaybackResolve === safeCancelResolve) {
          this.activePlaybackResolve = null;
        }
      };

      const safeCancelResolve = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve('cancelled');
      };

      this.activePlaybackResolve = safeCancelResolve;

      if (typeof window !== 'undefined') {
        loadTimer = window.setTimeout(() => {
          if (settled) return;
          settled = true;
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch {
            // yoksay
          }
          cleanup();
          reject(new Error(`Yerel ses zaman aşımına uğradı: ${url}`));
        }, 3000);
      }

      audio.onloadedmetadata = () => {
        audio.volume = safeVolume;
        audio.playbackRate = playbackRate;
      };

      audio.oncanplay = () => {
        clearLoadTimer();
      };

      audio.onplay = () => {
        clearLoadTimer();
        audio.volume = safeVolume;
        audio.playbackRate = playbackRate;
        if (token === this.sequenceToken) {
          this._updateState({ isLoading: false, isSpeaking: true, lastError: null });
        }
      };

      audio.onended = () => {
        if (settled) return;
        settled = true;
        cleanup();
        if (!internalQueue && token === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        resolve('played');
      };

      audio.onerror = () => {
        if (settled) return;
        settled = true;
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // yoksay
        }
        cleanup();
        reject(new Error(`Yerel ses yüklenemedi: ${url}`));
      };

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.catch((err) => {
            if (settled) return;
            settled = true;
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch {
              // yoksay
            }
            cleanup();
            if (err?.name === 'NotAllowedError') {
              if (token === this.sequenceToken) {
                this._updateState({ isLoading: false, isSpeaking: false });
              }
              resolve('blocked');
              return;
            }
            reject(err || new Error(`Ses çalınamadı: ${url}`));
          });
        }
      } catch (err) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(err);
        }
      }
    });
  }

  _speakWithBrowserTTS(cleanText, { volume, playbackRate, token, internalQueue }) {
    return new Promise((resolve) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        if (!internalQueue && token === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        resolve();
        return;
      }

      if (token !== this.sequenceToken) {
        resolve();
        return;
      }

      this._stopCurrentPlaybackOnly();

      const synth = window.speechSynthesis;
      let voices = [];
      try {
        voices = synth.getVoices() || [];
      } catch {
        voices = [];
      }

      const selectedVoice = selectPreferredTurkishVoice(voices);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = selectedVoice?.lang || 'tr-TR';
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.volume = Math.max(0, Math.min(1, volume));
      utterance.rate = Math.max(0.5, Math.min(2, playbackRate));
      utterance.pitch = 1.04;

      this.currentUtterance = utterance;

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        utterance.onstart = null;
        utterance.onend = null;
        utterance.onerror = null;
        if (this.currentUtterance === utterance) {
          this.currentUtterance = null;
        }
        if (this.activePlaybackResolve === finish) {
          this.activePlaybackResolve = null;
        }
        if (!internalQueue && token === this.sequenceToken) {
          this._updateState({ isSpeaking: false, isLoading: false });
        }
        resolve();
      };

      this.activePlaybackResolve = finish;

      utterance.onstart = () => {
        if (token === this.sequenceToken) {
          this._updateState({ isLoading: false, isSpeaking: true, lastError: null });
        }
      };

      utterance.onend = finish;
      utterance.onerror = finish;

      try {
        synth.speak(utterance);
      } catch {
        finish();
      }
    });
  }

  async speak(text, options = {}) {
    const force = Boolean(options.force);
    const hasExplicitKey = Boolean(options.audioKey);
    if (typeof window === 'undefined' || (!text && !hasExplicitKey) || (!this.enabled && !force)) {
      return;
    }

    const cleanText = sanitizeTurkishSpeech(text || '');
    if (!cleanText && !hasExplicitKey) return;

    // Yeni ses başlamadan önce çalan mevcut sesi mutlaka durdur (üst üste binme engeli)
    if (!options._internalQueue) {
      this.stop();
    } else {
      this._stopCurrentPlaybackOnly();
    }

    const token = this.sequenceToken;
    const profile = getVoiceProfile(options.voiceProfileId || this.voiceProfileId);
    const playbackRate =
      typeof options.playbackRate === 'number' && Number.isFinite(options.playbackRate)
        ? Math.max(0.5, Math.min(2, options.playbackRate))
        : SPEECH_RATE_PRESETS[options.speed || this.ratePreset] || 1.0;
    const finalVolume =
      typeof options.volume === 'number' && Number.isFinite(options.volume)
        ? Math.max(0, Math.min(1, options.volume))
        : force
          ? Math.max(0.75, this.volume)
          : this.volume;

    this._updateState({
      activeVoiceName: profile.voiceName,
      activeVoiceLabel: profile.label,
      lastError: null,
    });

    const resolved = resolveLocalAudioKey({
      text: cleanText,
      audioKey: options.audioKey,
      category: options.category,
      subMode: options.subMode,
      tone: options.tone,
      mascotEmoji: options.mascotEmoji,
      dynamic: Boolean(options.dynamic),
      lastCorrectIndex: this.lastCorrectAudioIndex,
      lastWrongIndex: this.lastWrongAudioIndex,
    });

    this.lastCorrectAudioIndex = resolved.lastCorrectIndex;
    this.lastWrongAudioIndex = resolved.lastWrongIndex;

    const candidates = resolved.key ? getLocalAudioCandidates(resolved.key, profile.id) : [];

    try {
      for (const candidateUrl of candidates) {
        if (token !== this.sequenceToken) return;
        try {
          const outcome = await this._playLocalAudioUrl(candidateUrl, {
            volume: finalVolume,
            playbackRate,
            token,
            internalQueue: Boolean(options._internalQueue),
          });
          if (outcome === 'played' || outcome === 'cancelled' || outcome === 'blocked') {
            return;
          }
        } catch {
          // Dosya bulunamadıysa veya yüklenemediyse bir sonraki adaya (Emel MP3 -> speechSynthesis) düş
        }
      }

      if (token !== this.sequenceToken || !cleanText) return;

      await this._speakWithBrowserTTS(cleanText, {
        volume: finalVolume,
        playbackRate,
        token,
        internalQueue: Boolean(options._internalQueue),
      });
    } finally {
      if (token === this.sequenceToken) {
        this._updateState({ isLoading: false });
      }
    }
  }

  /**
   * "Sesi Test Et" butonu için: seçili profile göre `welcome_owl` dosyasını
   * güncel ses seviyesi (volume) ve okuma hızı (playbackRate) ile çalar.
   */
  testVoice(options = {}) {
    const fallbackText =
      options.text || 'Merhaba kâşif! Ben Bilge Baykuş. Sesler harika çalışıyor!';
    return this.speak(fallbackText, {
      ...options,
      audioKey: 'welcome_owl',
      tone: 'welcome',
      force: true,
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
        const tokenKey = resolveAuditoryTokenAudioKey(items[i]);
        await this.speak(String(items[i]), {
          ...options,
          audioKey: tokenKey || '',
          dynamic: !tokenKey,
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