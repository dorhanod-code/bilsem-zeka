// İlkokul yaş aralığına (6–10 yaş) özel 4 farklı Gemini TTS (gemini-2.5-flash-preview-tts) ses profili.
// Hem sunucu (/api/tts) hem istemci arayüzü tarafından ortak kullanılır.

export const GEMINI_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
export const DEFAULT_VOICE_PROFILE_ID = 'cocuk';

export const CHILD_VOICE_PROFILES = [
  {
    id: 'cocuk',
    label: 'Çocuk',
    shortLabel: 'Çocuk',
    badge: 'Genç & Canlı · Leda',
    desc: 'Neşeli, genç ve canlı kâşif çocuk sesi',
    voiceName: 'Leda',
    shortCue: 'Neşeli ve canlı bir çocuk gibi Türkçe oku:',
  },
  {
    id: 'ogretmen',
    label: 'Öğretmen',
    shortLabel: 'Öğretmen',
    badge: 'Yumuşak & Şefkatli · Sulafat',
    desc: 'Sıcak, şefkatli ve tane tane öğretmen sesi',
    voiceName: 'Sulafat',
    shortCue: 'Sıcak ve tane tane bir öğretmen gibi Türkçe oku:',
  },
  {
    id: 'masalci',
    label: 'Masalcı',
    shortLabel: 'Masalcı',
    badge: 'Sıcak & Akıcı · Zephyr',
    desc: 'Masal anlatır gibi merak uyandıran sıcak anlatıcı sesi',
    voiceName: 'Zephyr',
    shortCue: 'Sıcak bir masalcı gibi akıcı Türkçe oku:',
  },
  {
    id: 'kasif',
    label: 'Kâşif',
    shortLabel: 'Kâşif',
    badge: 'Kıpır Kıpır · Puck',
    desc: 'Kıpır kıpır, oyun arkadaşı gibi eğlenceli kâşif sesi',
    voiceName: 'Puck',
    shortCue: 'Heyecanlı bir oyun arkadaşı gibi Türkçe oku:',
  },
];

// Eski kayıtlı profillerin veya doğrudan Gemini ses adlarının sorunsuz eşleşmesi
const VOICE_PROFILE_ALIASES = {
  neseli_kasif: 'cocuk',
  neseli_dost: 'cocuk',
  leda: 'cocuk',
  sicak_ogretmen: 'ogretmen',
  sulafat: 'ogretmen',
  masal_anlatici: 'masalci',
  zephyr: 'masalci',
  eglenceli_arkadas: 'kasif',
  enerjik_kasif: 'kasif',
  puck: 'kasif',
};

// Hızlı ses üretimi için her bağlamda tek kısa cümlelik Türkçe ton talimatı
export const TTS_TONE_INSTRUCTIONS = {
  welcome: 'Neşeli ve sıcak bir Türkçe ile oku:',
  celebration: 'Coşkulu ve gülümseyerek Türkçe oku:',
  question: 'İlkokul öğrencisine tane tane ve net Türkçe oku:',
  encouraging: 'Yumuşak ve cesaretlendirici bir Türkçe ile oku:',
  hint: 'Dostça ve yol gösterici bir Türkçe ile oku:',
};

export function normalizeTtsTone(tone) {
  if (typeof tone === 'string' && TTS_TONE_INSTRUCTIONS[tone]) {
    return tone;
  }
  return 'question';
}

export function getVoiceProfile(profileId) {
  if (typeof profileId === 'string' && profileId.trim()) {
    const raw = profileId.trim();
    const direct = CHILD_VOICE_PROFILES.find((item) => item.id === raw);
    if (direct) return direct;
    const aliasedId = VOICE_PROFILE_ALIASES[raw.toLowerCase()];
    if (aliasedId) {
      const mapped = CHILD_VOICE_PROFILES.find((item) => item.id === aliasedId);
      if (mapped) return mapped;
    }
  }
  return CHILD_VOICE_PROFILES[0];
}

// Modelin hızlı yanıt vermesi için en fazla tek kısa cümle döndürür
export function buildChildTtsStyle({ voiceProfileId, tone = 'question' } = {}) {
  const profile = getVoiceProfile(voiceProfileId);
  const safeTone = normalizeTtsTone(tone);
  return safeTone === 'question'
    ? profile.shortCue
    : TTS_TONE_INSTRUCTIONS[safeTone];
}
