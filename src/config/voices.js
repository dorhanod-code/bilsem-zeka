// İlkokul yaş aralığına (6–10 yaş) özel yerel ses profilleri, dosya eşleştirme kuralları
// ve tarayıcı speechSynthesis Türkçe ses seçici yardımcıları.

export const GEMINI_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
export const DEFAULT_VOICE_PROFILE_ID = 'cocuk';

export const CHILD_VOICE_PROFILES = [
  {
    id: 'cocuk',
    label: 'Çocuk',
    shortLabel: 'Çocuk',
    displayVoiceName: 'Leda',
    displayLabel: 'Çocuk (Leda)',
    badge: 'Genç & Canlı · Leda',
    desc: 'Neşeli, genç ve canlı kâşif çocuk sesi',
    voiceName: 'Leda',
    audioSource: 'leda',
    shortCue: 'Neşeli ve canlı bir çocuk gibi Türkçe oku:',
  },
  {
    id: 'masalci',
    label: 'Masalcı',
    shortLabel: 'Masalcı',
    displayVoiceName: 'Emel',
    displayLabel: 'Masalcı (Emel)',
    badge: 'Sıcak & Akıcı · Emel',
    desc: 'Masal anlatır gibi merak uyandıran sıcak anlatıcı sesi',
    voiceName: 'Zephyr',
    audioSource: 'emel',
    shortCue: 'Sıcak bir masalcı gibi akıcı Türkçe oku:',
  },
  {
    id: 'kasif',
    label: 'Kâşif',
    shortLabel: 'Kâşif',
    displayVoiceName: 'Emel',
    displayLabel: 'Kâşif (Emel)',
    badge: 'Kıpır Kıpır · Emel',
    desc: 'Kıpır kıpır, oyun arkadaşı gibi eğlenceli kâşif sesi',
    voiceName: 'Puck',
    audioSource: 'emel',
    shortCue: 'Heyecanlı bir oyun arkadaşı gibi Türkçe oku:',
  },
  {
    id: 'ogretmen',
    label: 'Öğretmen',
    shortLabel: 'Öğretmen',
    displayVoiceName: 'Emel',
    displayLabel: 'Öğretmen (Emel)',
    badge: 'Yumuşak & Şefkatli · Emel',
    desc: 'Sıcak, şefkatli ve tane tane öğretmen sesi',
    voiceName: 'Sulafat',
    audioSource: 'emel',
    shortCue: 'Sıcak ve tane tane bir öğretmen gibi Türkçe oku:',
  },
];

// Arayüzde gösterilen iki ana yerel ses profili: önce Çocuk (Leda), en sonda Öğretmen (Emel)
export const PRIMARY_VOICE_PROFILES = CHILD_VOICE_PROFILES.filter(
  (item) => item.id === 'cocuk' || item.id === 'ogretmen'
);

// Eski kayıtlı profillerin veya doğrudan ses adlarının sorunsuz eşleşmesi
const VOICE_PROFILE_ALIASES = {
  neseli_kasif: 'cocuk',
  neseli_dost: 'cocuk',
  child_leda: 'cocuk',
  leda: 'cocuk',
  sicak_ogretmen: 'ogretmen',
  teacher_sulafat: 'ogretmen',
  sulafat: 'ogretmen',
  emel: 'ogretmen',
  masal_anlatici: 'masalci',
  storyteller_zephyr: 'masalci',
  zephyr: 'masalci',
  eglenceli_arkadas: 'kasif',
  enerjik_kasif: 'kasif',
  explorer_puck: 'kasif',
  puck: 'kasif',
};

export const TTS_TONE_INSTRUCTIONS = {
  welcome: 'Neşeli ve sıcak bir Türkçe ile oku:',
  celebration: 'Coşkulu ve gülümseyerek Türkçe oku:',
  question: 'İlkokul öğrencisine tane tane ve net Türkçe oku:',
  encouraging: 'Yumuşak ve cesaretlendirici bir Türkçe ile oku:',
  hint: 'Dostça ve yol gösterici bir Türkçe ile oku:',
  finish: 'Coşkulu ve tebrik eden bir Türkçe ile oku:',
};

export const LOCAL_AUDIO_KEYS = {
  WELCOME_OWL: 'welcome_owl',
  WELCOME_GENERAL: 'welcome_general',
  SELECT_PROFILE: 'select_profile',
  FINISH_GREAT: 'finish_great',
  CORRECT: ['correct_1', 'correct_2', 'correct_3', 'correct_4', 'correct_5'],
  WRONG: ['wrong_1', 'wrong_2', 'wrong_3'],
  PROMPTS: {
    matrix: 'prompt_matrix',
    visual_classification: 'prompt_odd',
    odd: 'prompt_odd',
    number_sequence: 'prompt_pattern',
    analogy: 'prompt_analogy',
    cipher: 'prompt_pattern',
    pattern: 'prompt_pattern',
    memory: 'prompt_memory',
    auditory_memory: 'prompt_memory',
    shadow_reflection: 'prompt_shadow',
    shadow: 'prompt_shadow',
    mental_rotation: 'prompt_rotation',
    rotate_look: 'prompt_rotation',
    rotation: 'prompt_rotation',
    symmetry: 'prompt_symmetry',
    spatial: 'prompt_cube',
    cube: 'prompt_cube',
    visual_attention: 'prompt_count',
    count: 'prompt_count',
    part_whole: 'prompt_part_puzzle',
    story_order: 'prompt_story_order',
    figure_ground: 'prompt_figure_ground',
  },
  SUBMODE_PROMPTS: {
    pictorial_analogy: 'prompt_pictorial_analogy',
    visual_analogy: 'prompt_analogy',
    pictorial_odd_one_out: 'prompt_pictorial_odd',
    story_missing_frame: 'prompt_story_order',
    silhouette_shadow: 'prompt_silhouette_shadow',
    reflection: 'prompt_reflection',
    reflection_double: 'prompt_reflection_double',
    find_embedded: 'prompt_figure_ground',
    find_missing_from_overlap: 'prompt_figure_ground_missing',
    cube_stack_count: 'prompt_cube_count',
    missing_to_prism: 'prompt_cube_missing',
    cube_right_view: 'prompt_cube_right',
    paper_folding: 'prompt_paper_fold',
    direct_top_view: 'prompt_cube_top',
    rotated_90_top_view: 'prompt_cube_top_rotate',
    cube_net: 'prompt_cube_net',
    opposite_faces: 'prompt_cube_opposite',
    part_union: 'prompt_part_union',
    part_xor: 'prompt_part_xor',
    missing_piece: 'prompt_part_missing',
    polyomino: 'prompt_part_puzzle',
    color_order: 'prompt_memory_order',
    changed_frame: 'prompt_memory_change',
    recall_present: 'prompt_memory_recall',
    position_recall: 'prompt_memory_position',
  },
};

// Alt-mod Leda .wav dosyası yoksa Emel'e düşmeden önce ana kategori Leda .wav dosyasını dene
const SUBMODE_LEDA_FALLBACKS = {
  prompt_pictorial_analogy: 'prompt_analogy',
  prompt_pictorial_odd: 'prompt_odd',
  prompt_silhouette_shadow: 'prompt_shadow',
  prompt_reflection: 'prompt_shadow',
  prompt_reflection_double: 'prompt_shadow',
  prompt_figure_ground_missing: 'prompt_figure_ground',
  prompt_cube_count: 'prompt_cube',
  prompt_cube_missing: 'prompt_cube',
  prompt_cube_right: 'prompt_cube',
  prompt_paper_fold: 'prompt_symmetry',
  prompt_cube_top: 'prompt_cube',
  prompt_cube_top_rotate: 'prompt_cube',
  prompt_cube_net: 'prompt_cube',
  prompt_cube_opposite: 'prompt_cube',
  prompt_part_union: 'prompt_part_puzzle',
  prompt_part_xor: 'prompt_part_puzzle',
  prompt_part_missing: 'prompt_part_puzzle',
  prompt_memory_order: 'prompt_memory',
  prompt_memory_change: 'prompt_memory',
  prompt_memory_recall: 'prompt_memory',
  prompt_memory_position: 'prompt_memory',
};

const VALID_AUDIO_KEY_RE = /^[a-z0-9_-]+$/i;

const AUDITORY_TOKEN_MAP = {
  ç: 'c_tr',
  ğ: 'g_tr',
  ı: 'i_tr',
  ö: 'o_tr',
  ş: 's_tr',
  ü: 'u_tr',
};

/**
 * İşitsel bellek rakam/harf öğelerini yerel ses anahtarına (`token_0..token_9`, `token_a..token_z`) çevirir.
 * Karşılığı olan `/audio/leda/token_*.wav` veya `/audio/token_*.mp3` yoksa otomatik tarayıcı TTS yedeğine düşer.
 */
export function resolveAuditoryTokenAudioKey(rawToken) {
  const cleaned = String(rawToken ?? '')
    .trim()
    .toLocaleLowerCase('tr-TR');
  if (!cleaned) return '';
  if (/^[0-9]$/.test(cleaned)) return `token_${cleaned}`;
  if (/^[a-z]$/.test(cleaned)) return `token_${cleaned}`;
  if (AUDITORY_TOKEN_MAP[cleaned]) return `token_${AUDITORY_TOKEN_MAP[cleaned]}`;
  return '';
}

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
  return (
    CHILD_VOICE_PROFILES.find((item) => item.id === DEFAULT_VOICE_PROFILE_ID) ||
    CHILD_VOICE_PROFILES[0]
  );
}

export function isLedaVoiceProfile(profileId) {
  const profile = getVoiceProfile(profileId);
  return profile.id === 'cocuk' || profile.audioSource === 'leda' || profile.voiceName === 'Leda';
}

export function getPrimaryVoiceProfile(profileId) {
  const targetId = isLedaVoiceProfile(profileId) ? 'cocuk' : 'ogretmen';
  return PRIMARY_VOICE_PROFILES.find((item) => item.id === targetId) || PRIMARY_VOICE_PROFILES[0];
}

/**
 * Seçili ses profiline göre yerel ses dosyası adaylarını öncelik sırasıyla döndürür:
 * - Leda (Çocuk): önce `/audio/leda/<dosyaAdi>.wav`, yoksa ana kategori `/audio/leda/<fallback>.wav`,
 *   en son çare olarak Emel `/audio/<dosyaAdi>.mp3`
 * - Diğer profiller: doğrudan `/audio/<dosyaAdi>.mp3`
 */
export function getLocalAudioCandidates(audioKey, voiceProfileId = DEFAULT_VOICE_PROFILE_ID) {
  const safeKey = typeof audioKey === 'string' ? audioKey.trim() : '';
  if (!safeKey || !VALID_AUDIO_KEY_RE.test(safeKey)) {
    return [];
  }
  if (isLedaVoiceProfile(voiceProfileId)) {
    const candidates = [`/audio/leda/${safeKey}.wav`];
    const fallbackKey = SUBMODE_LEDA_FALLBACKS[safeKey];
    if (fallbackKey && fallbackKey !== safeKey) {
      candidates.push(`/audio/leda/${fallbackKey}.wav`);
    }
    candidates.push(`/audio/${safeKey}.mp3`);
    if (fallbackKey && fallbackKey !== safeKey) {
      candidates.push(`/audio/${fallbackKey}.mp3`);
    }
    return candidates;
  }
  return [`/audio/${safeKey}.mp3`];
}

function pickRandomKey(pool, lastIndex = -1, randomFn = Math.random) {
  if (!Array.isArray(pool) || pool.length === 0) return { key: null, index: -1 };
  let idx = Math.floor(randomFn() * pool.length);
  if (idx < 0 || idx >= pool.length) idx = 0;
  if (pool.length > 1 && idx === lastIndex) {
    idx = (idx + 1) % pool.length;
  }
  return { key: pool[idx], index: idx };
}

/**
 * Bağlam (audioKey, tone, category, metin) bilgisinden çalınacak yerel ses anahtarını çözer.
 * Hazır ses dosyası olmayan dinamik cümleler için `{ key: null }` döndürür.
 */
export function resolveLocalAudioKey({
  text = '',
  audioKey = '',
  category = '',
  subMode = '',
  tone = '',
  mascotEmoji = '',
  dynamic = false,
  lastCorrectIndex = -1,
  lastWrongIndex = -1,
  randomFn = Math.random,
} = {}) {
  const explicitKey = typeof audioKey === 'string' ? audioKey.trim() : '';
  if (explicitKey && VALID_AUDIO_KEY_RE.test(explicitKey)) {
    return { key: explicitKey, lastCorrectIndex, lastWrongIndex };
  }

  if (dynamic || tone === 'hint') {
    return { key: null, lastCorrectIndex, lastWrongIndex };
  }

  if (tone === 'finish') {
    return { key: LOCAL_AUDIO_KEYS.FINISH_GREAT, lastCorrectIndex, lastWrongIndex };
  }

  if (tone === 'celebration') {
    const picked = pickRandomKey(LOCAL_AUDIO_KEYS.CORRECT, lastCorrectIndex, randomFn);
    return { key: picked.key, lastCorrectIndex: picked.index, lastWrongIndex };
  }

  if (tone === 'encouraging') {
    const picked = pickRandomKey(LOCAL_AUDIO_KEYS.WRONG, lastWrongIndex, randomFn);
    return { key: picked.key, lastCorrectIndex, lastWrongIndex: picked.index };
  }

  const lower = String(text || '')
    .toLocaleLowerCase('tr-TR')
    .trim();

  if (tone === 'welcome') {
    if (lower.includes('profilini seç') || lower.includes('kim çalışıyor')) {
      return { key: LOCAL_AUDIO_KEYS.SELECT_PROFILE, lastCorrectIndex, lastWrongIndex };
    }
    if (
      mascotEmoji === '🦉' ||
      lower.includes('baykuş') ||
      lower.includes('sesler harika çalışıyor')
    ) {
      return { key: LOCAL_AUDIO_KEYS.WELCOME_OWL, lastCorrectIndex, lastWrongIndex };
    }
    return { key: LOCAL_AUDIO_KEYS.WELCOME_GENERAL, lastCorrectIndex, lastWrongIndex };
  }

  // Alt-mod tabanlı soru yönergesi eşleştirme
  const normSubMode = typeof subMode === 'string' ? subMode.trim().toLowerCase() : '';
  if (normSubMode && LOCAL_AUDIO_KEYS.SUBMODE_PROMPTS[normSubMode]) {
    return {
      key: LOCAL_AUDIO_KEYS.SUBMODE_PROMPTS[normSubMode],
      lastCorrectIndex,
      lastWrongIndex,
    };
  }

  // Kategori tabanlı soru yönergesi eşleştirme
  const normCategory = typeof category === 'string' ? category.trim().toLowerCase() : '';
  if (normCategory && LOCAL_AUDIO_KEYS.PROMPTS[normCategory]) {
    return {
      key: LOCAL_AUDIO_KEYS.PROMPTS[normCategory],
      lastCorrectIndex,
      lastWrongIndex,
    };
  }

  // Metin tabanlı otomatik eşleştirme (kategori veya audioKey iletilmeyen çağrılar için)
  if (!lower) {
    return { key: null, lastCorrectIndex, lastWrongIndex };
  }

  if (lower.includes('profilini seç') || lower.includes('kim çalışıyor')) {
    return { key: LOCAL_AUDIO_KEYS.SELECT_PROFILE, lastCorrectIndex, lastWrongIndex };
  }

  if (
    lower.includes('harika bir çaba') ||
    lower.includes('harika çaba') ||
    lower.includes('bölümü tamamladın') ||
    lower.includes('turu tamamladın')
  ) {
    return { key: LOCAL_AUDIO_KEYS.FINISH_GREAT, lastCorrectIndex, lastWrongIndex };
  }

  if (lower.includes('merhaba') && lower.includes('baykuş')) {
    return { key: LOCAL_AUDIO_KEYS.WELCOME_OWL, lastCorrectIndex, lastWrongIndex };
  }

  if (
    lower.includes('merhaba') &&
    (lower.includes('macera') || lower.includes('hoş geldin') || lower.includes('hazır'))
  ) {
    return { key: LOCAL_AUDIO_KEYS.WELCOME_GENERAL, lastCorrectIndex, lastWrongIndex };
  }

  // Soru yönergesi metin desenleri
  if (lower.includes('matris') || lower.includes('satır ve sütun') || lower.includes('boş kutuya')) {
    return { key: 'prompt_matrix', lastCorrectIndex, lastWrongIndex };
  }
  if (
    lower.includes('farklı olan') ||
    lower.includes('diğerlerinden farklı') ||
    lower.includes('kuralı bozan')
  ) {
    return { key: 'prompt_odd', lastCorrectIndex, lastWrongIndex };
  }
  if (
    lower.includes('örüntü') ||
    lower.includes('sayı dizisi') ||
    lower.includes('sıradaki sayı') ||
    lower.includes('şifre') ||
    lower.includes('kodlama') ||
    lower.includes('ilk iki şekil')
  ) {
    return { key: 'prompt_pattern', lastCorrectIndex, lastWrongIndex };
  }
  if (
    lower.includes('hafıza') ||
    lower.includes('bellek') ||
    lower.includes('aklında tut') ||
    lower.includes('birazdan gizlenecek') ||
    lower.includes('hatırla')
  ) {
    return { key: 'prompt_memory', lastCorrectIndex, lastWrongIndex };
  }
  if (lower.includes('gölge') || lower.includes('silüet') || lower.includes('yansıma')) {
    return { key: 'prompt_shadow', lastCorrectIndex, lastWrongIndex };
  }
  if (lower.includes('döndür') || lower.includes('saat yönünde') || lower.includes('çevrilmiş')) {
    return { key: 'prompt_rotation', lastCorrectIndex, lastWrongIndex };
  }
  if (lower.includes('simetri') || lower.includes('ayna')) {
    return { key: 'prompt_symmetry', lastCorrectIndex, lastWrongIndex };
  }
  if (
    lower.includes('küp') ||
    lower.includes('üç boyutlu') ||
    lower.includes('3b') ||
    lower.includes('üstten görün') ||
    lower.includes('yandan görün')
  ) {
    return { key: 'prompt_cube', lastCorrectIndex, lastWrongIndex };
  }
  if (lower.includes('olayların oluş sırası') || lower.includes('olay sırasına')) {
    return { key: 'prompt_story_order', lastCorrectIndex, lastWrongIndex };
  }
  if (lower.includes('üst üste binmiş') || lower.includes('gizlenen şekil') || lower.includes('gizli olan şekli')) {
    return { key: 'prompt_figure_ground', lastCorrectIndex, lastWrongIndex };
  }
  if (
    lower.includes('kaç tane') ||
    lower.includes('hedef şekil') ||
    lower.includes('dikkatlice say') ||
    lower.includes('farkı bul')
  ) {
    return { key: 'prompt_count', lastCorrectIndex, lastWrongIndex };
  }

  return { key: null, lastCorrectIndex, lastWrongIndex };
}

/**
 * Tarayıcı speechSynthesis yedeği için Türkçe ses seçimi:
 * 1) "Tolga" sesini kesinlikle eler.
 * 2) Önce "Google Türkçe" ve diğer doğal kadın Türkçe seslerini seçer.
 * 3) Emel dışındaki diğer Türkçe sesleri dener.
 * 4) "Emel" sesini yalnızca başka uygun Türkçe ses yoksa en son çare olarak seçer.
 */
export function selectPreferredTurkishVoice(voices = []) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const isTolga = (voice) =>
    /tolga/i.test(String(voice?.name || '')) || /tolga/i.test(String(voice?.voiceURI || ''));

  const isEmel = (voice) =>
    /emel/i.test(String(voice?.name || '')) || /emel/i.test(String(voice?.voiceURI || ''));

  const isTurkish = (voice) => {
    const lang = String(voice?.lang || '').toLowerCase();
    const name = String(voice?.name || '').toLowerCase();
    return lang === 'tr' || lang.startsWith('tr-') || lang.startsWith('tr_') || /türkçe|turkish/i.test(name);
  };

  const allowed = voices.filter((v) => v && !isTolga(v));
  const turkish = allowed.filter(isTurkish);
  const nonEmelTurkish = turkish.filter((v) => !isEmel(v));

  const googleTurkish = nonEmelTurkish.find((v) => /google/i.test(String(v.name || '')));
  if (googleTurkish) return googleTurkish;

  const googleByName = allowed.find(
    (v) => !isEmel(v) && /google/i.test(String(v.name || '')) && /türkçe|turkish|tr/i.test(String(v.name || ''))
  );
  if (googleByName) return googleByName;

  const preferredFemale = nonEmelTurkish.find((v) =>
    /yelda|filiz|seda|aylin|zeynep|natural|online/i.test(String(v.name || ''))
  );
  if (preferredFemale) return preferredFemale;

  if (nonEmelTurkish[0]) return nonEmelTurkish[0];

  // En son çare: Emel
  const emelTurkish = turkish.find(isEmel);
  if (emelTurkish) return emelTurkish;

  const emelAny = allowed.find(isEmel);
  if (emelAny) return emelAny;

  return null;
}

export function buildChildTtsStyle({ voiceProfileId, tone = 'question' } = {}) {
  const profile = getVoiceProfile(voiceProfileId);
  const safeTone = normalizeTtsTone(tone);
  return safeTone === 'question' ? profile.shortCue : TTS_TONE_INSTRUCTIONS[safeTone];
}