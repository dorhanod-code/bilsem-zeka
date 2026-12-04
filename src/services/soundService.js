let audioCtx = null;
let masterVolume = 1;

export function setSoundVolume(volume) {
  const parsed = Number(volume);
  masterVolume = Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 1;
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.14, type = 'sine', delay = 0, volume = 0.12) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume * masterVolume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ses hatası ekran geçişini engellemesin
  }
}

export const soundService = {
  setVolume: setSoundVolume,

  playClick() {
    playTone(520, 0.06, 'sine', 0, 0.08);
  },

  playCorrect() {
    playTone(523.25, 0.12, 'triangle', 0, 0.14);
    playTone(659.25, 0.16, 'triangle', 0.09, 0.14);
  },

  playWrong() {
    playTone(260, 0.14, 'sawtooth', 0, 0.09);
    playTone(210, 0.18, 'sawtooth', 0.11, 0.09);
  },

  playUnlock() {
    playTone(392, 0.12, 'triangle', 0, 0.12);
    playTone(523.25, 0.14, 'triangle', 0.1, 0.13);
    playTone(659.25, 0.24, 'triangle', 0.21, 0.14);
  },

  playChest() {
    playTone(523.25, 0.1, 'triangle', 0, 0.12);
    playTone(659.25, 0.1, 'triangle', 0.08, 0.13);
    playTone(783.99, 0.1, 'triangle', 0.16, 0.14);
    playTone(1046.5, 0.32, 'triangle', 0.24, 0.16);
  },

  playDailyComplete() {
    playTone(659.25, 0.12, 'sine', 0, 0.12);
    playTone(880, 0.16, 'sine', 0.1, 0.14);
    playTone(987.77, 0.22, 'triangle', 0.22, 0.14);
  },

  playFanfare() {
    playTone(523.25, 0.14, 'triangle', 0, 0.14);
    playTone(659.25, 0.14, 'triangle', 0.11, 0.14);
    playTone(783.99, 0.14, 'triangle', 0.22, 0.14);
    playTone(1046.5, 0.28, 'triangle', 0.33, 0.16);
  },
};