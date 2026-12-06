// Yumuşak marimba/kalimba tınılı Web Audio efekt ve müzik servisi

const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

class SoundService {
  constructor() {
    this.ctx = null;
    this.masterVolume = 0.7;
    this.enabled = true;
    this.unlockBound = false;
    this._bindUnlockGesture();
  }

  _bindUnlockGesture() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  configure({ enabled, volume } = {}) {
    if (typeof enabled === 'boolean') {
      this.enabled = enabled;
    }
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      this.masterVolume = Math.max(0, Math.min(1, volume));
    }
  }

  setVolume(vol) {
    if (typeof vol === 'number' && Number.isFinite(vol)) {
      this.masterVolume = Math.max(0, Math.min(1, vol));
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  getContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _effectiveVolume(force = false) {
    if (!force && !this.enabled) return 0;
    if (force) return Math.max(0.45, this.masterVolume || 0.7);
    return this.masterVolume;
  }

  // Yumuşak alçak geçiren filtreli ve hafif harmonikli marimba/kalimba tonu
  _playWarmTone(
    freq,
    {
      duration = 0.24,
      delay = 0,
      gainPeak = 0.18,
      wave = 'triangle',
      cutoff = 2400,
      harmonic = 0.16,
      slideToFreq = null,
      force = false,
    } = {}
  ) {
    const vol = this._effectiveVolume(force);
    if (vol <= 0.005) return;

    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delay;
      const end = start + duration;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, start);
      filter.Q.setValueAtTime(0.8, start);
      filter.connect(ctx.destination);

      const mainOsc = ctx.createOscillator();
      const mainGain = ctx.createGain();
      mainOsc.type = wave;
      mainOsc.frequency.setValueAtTime(freq, start);
      if (slideToFreq) {
        mainOsc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), end);
      }

      const scaledPeak = Math.max(0.001, gainPeak * vol);
      mainGain.gain.setValueAtTime(0.0008, start);
      mainGain.gain.exponentialRampToValueAtTime(scaledPeak, start + 0.016);
      mainGain.gain.exponentialRampToValueAtTime(0.0008, end);

      mainOsc.connect(mainGain);
      mainGain.connect(filter);
      mainOsc.start(start);
      mainOsc.stop(end + 0.02);

      // Hafif üst doğuşkan (sıcak ahşap/zil parlaklığı)
      if (harmonic > 0) {
        const overOsc = ctx.createOscillator();
        const overGain = ctx.createGain();
        overOsc.type = 'sine';
        overOsc.frequency.setValueAtTime(freq * 2, start);
        overGain.gain.setValueAtTime(0.0006, start);
        overGain.gain.exponentialRampToValueAtTime(Math.max(0.0008, scaledPeak * harmonic), start + 0.012);
        overGain.gain.exponentialRampToValueAtTime(0.0006, start + duration * 0.65);

        overOsc.connect(overGain);
        overGain.connect(filter);
        overOsc.start(start);
        overOsc.stop(start + duration * 0.7);
      }
    } catch {
      // Ses başlatılamazsa sessizce devam et
    }
  }

  // Atölye müzik ve ritim oyunları için ortak nota çalıcı
  playNote(freq, duration = 0.34, { wave = 'triangle', force = false, gain = 0.2 } = {}) {
    this._playWarmTone(freq, {
      duration,
      gainPeak: gain,
      wave,
      cutoff: 2800,
      harmonic: 0.2,
      force,
    });
  }

  // Yumuşak ahşap dokunma sesi
  playClick() {
    this._playWarmTone(540, {
      duration: 0.065,
      gainPeak: 0.1,
      wave: 'sine',
      cutoff: 1800,
      harmonic: 0.12,
      slideToFreq: 680,
    });
  }

  // Seri arttıkça pentatonik olarak yükselen sıcak başarı tınısı
  playCorrect(streak = 1) {
    const step = Math.max(0, Math.min(PENTATONIC_SCALE.length - 2, (Number(streak) || 1) - 1));
    const root = PENTATONIC_SCALE[step];
    const fifth = root * 1.25;
    const octave = root * 1.5;

    this._playWarmTone(root, { duration: 0.18, delay: 0, gainPeak: 0.17, wave: 'triangle' });
    this._playWarmTone(fifth, { duration: 0.22, delay: 0.08, gainPeak: 0.18, wave: 'triangle' });
    if (streak >= 3) {
      this._playWarmTone(octave, {
        duration: 0.32,
        delay: 0.16,
        gainPeak: 0.19,
        wave: 'sine',
        cutoff: 3400,
      });
    }
  }

  // Ürkütmeyen, sıcak ve yumuşak "tekrar dene" çift tonu (keskin sawtooth yok)
  playWrong() {
    this._playWarmTone(290, {
      duration: 0.16,
      delay: 0,
      gainPeak: 0.13,
      wave: 'sine',
      cutoff: 750,
      harmonic: 0,
      slideToFreq: 245,
    });
    this._playWarmTone(225, {
      duration: 0.22,
      delay: 0.11,
      gainPeak: 0.12,
      wave: 'triangle',
      cutoff: 650,
      harmonic: 0,
      slideToFreq: 195,
    });
  }

  // Hafıza tahtası gizlendiğinde çalan nazik sinyal
  playMemoryHide() {
    this._playWarmTone(660, { duration: 0.14, delay: 0, gainPeak: 0.11, wave: 'sine', cutoff: 2000 });
    this._playWarmTone(495, { duration: 0.18, delay: 0.09, gainPeak: 0.1, wave: 'sine', cutoff: 1800 });
  }

  // Zamanlı sınavın son 5 saniyesinde yumuşak ahşap tik sesi
  playTick() {
    this._playWarmTone(880, {
      duration: 0.04,
      delay: 0,
      gainPeak: 0.075,
      wave: 'sine',
      cutoff: 1600,
      harmonic: 0,
    });
  }

  // Tur veya sandık kutlama melodisi
  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playWarmTone(n, {
        duration: idx === notes.length - 1 ? 0.55 : 0.2,
        delay: idx * 0.11,
        gainPeak: 0.19,
        wave: 'triangle',
        cutoff: 3200,
      });
    });
  }

  // Günlük hedef tamamlandığında parıltılı kutlama akoru
  playDailyComplete() {
    const notes = [523.25, 659.25, 783.99, 880, 1046.5];
    notes.forEach((n, idx) => {
      this._playWarmTone(n, {
        duration: 0.34,
        delay: idx * 0.085,
        gainPeak: 0.17,
        wave: 'sine',
        cutoff: 3600,
      });
    });
  }

  // Sürpriz yumurta / sandık sallanma ve kilit açma tınısı
  playUnlock() {
    const notes = [440.0, 554.37, 659.25];
    notes.forEach((n, idx) => {
      this._playWarmTone(n, {
        duration: 0.16,
        delay: idx * 0.08,
        gainPeak: 0.15,
        wave: 'triangle',
        cutoff: 2800,
      });
    });
  }

  // Sürpriz yumurta veya hazine sandığı açıldığında parıltılı kutlama akoru
  playChest() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this._playWarmTone(n, {
        duration: idx === notes.length - 1 ? 0.55 : 0.22,
        delay: idx * 0.075,
        gainPeak: 0.18,
        wave: idx >= 3 ? 'sine' : 'triangle',
        cutoff: 3800,
      });
    });
  }

  // Ses karakteri değiştirildiğinde her karaktere özgü kısa imza tınısı
  playVoiceCue(voiceProfileId) {
    const cues = {
      cocuk: [659.25, 880.0],
      ogretmen: [440.0, 523.25],
      masalci: [523.25, 659.25],
      kasif: [587.33, 987.77],
    };
    const pair = cues[voiceProfileId] || cues.cocuk;
    this._playWarmTone(pair[0], { duration: 0.14, delay: 0, gainPeak: 0.12, wave: 'triangle' });
    this._playWarmTone(pair[1], { duration: 0.18, delay: 0.08, gainPeak: 0.13, wave: 'sine' });
  }
}

export const soundService = new SoundService();