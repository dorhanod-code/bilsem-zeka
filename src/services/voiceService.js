export const voiceService = {
  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  stop() {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  },

  speak(text, { rate = 0.9 } = {}) {
    if (!this.isSupported() || !text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const turkishVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (turkishVoice) {
      utterance.voice = turkishVoice;
    }

    window.speechSynthesis.speak(utterance);
  },
};