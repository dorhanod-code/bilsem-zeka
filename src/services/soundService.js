let audioCtx = null;

function getContext() {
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

function playTone(freq, startTime, duration, type = 'sine', volume = 0.14) {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export const soundService = {
  playClick() {
    const ctx = getContext();
    if (!ctx) return;
    playTone(520, ctx.currentTime, 0.06, 'sine', 0.08);
  },

  playCorrect() {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(523.25, now, 0.14, 'triangle', 0.14);
    playTone(659.25, now + 0.09, 0.16, 'triangle', 0.14);
    playTone(783.99, now + 0.18, 0.28, 'triangle', 0.16);
  },

  playWrong() {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone(330, now, 0.16, 'sine', 0.12);
    playTone(260, now + 0.14, 0.24, 'sine', 0.12);
  },

  playFanfare() {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, now + idx * 0.1, idx === 3 ? 0.4 : 0.16, 'triangle', 0.15);
    });
  },
};