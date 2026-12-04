export const CATEGORIES = {
  // BİLSEM Testleri
  matrix: { id: 'matrix', label: 'Matris ve Örüntü', group: 'test', activeInMvp: true },
  analogy: { id: 'analogy', label: 'Benzeşim (Analoji)', group: 'test', activeInMvp: false },
  cipher: { id: 'cipher', label: 'Şifreleme ve Kodlama', group: 'test', activeInMvp: false },
  part_whole: { id: 'part_whole', label: 'Parça – Bütün', group: 'test', activeInMvp: false },
  memory: { id: 'memory', label: 'Kısa Süreli Bellek', group: 'test', activeInMvp: false },
  spatial: { id: 'spatial', label: 'Üç Boyutlu Düşünme & Küp', group: 'test', activeInMvp: false },
  shadow_reflection: { id: 'shadow_reflection', label: 'Gölge ve Yansıma', group: 'test', activeInMvp: false },
  number_sequence: { id: 'number_sequence', label: 'Sayı Dizisi ve Mantık', group: 'test', activeInMvp: false },
  verbal_antonym: { id: 'verbal_antonym', label: 'Eş – Zıt Anlamlı Kelimeler', group: 'test', activeInMvp: false },

  // Eğlenceli Atölye (İnteraktif Oyunlar)
  symmetry: { id: 'symmetry', label: 'Simetri Aynası', group: 'workshop', activeInMvp: false },
  rotate_look: { id: 'rotate_look', label: 'Dön Bak', group: 'workshop', activeInMvp: false },
  constellation: { id: 'constellation', label: 'Aklımdaki Takımyıldızı', group: 'workshop', activeInMvp: false },
  memory_wheel: { id: 'memory_wheel', label: 'Hafıza Çarkı', group: 'workshop', activeInMvp: false },
  balance_scale: { id: 'balance_scale', label: 'Teraziyi Dengele', group: 'workshop', activeInMvp: false },
  rhythm_repeat: { id: 'rhythm_repeat', label: 'Ritim Tekrarı', group: 'workshop', activeInMvp: false },
};

export const GRADE_RULES = {
  1: {
    grade: 1,
    label: '1. Sınıf',
    optionsCount: 4,
    examQuestionCount: 25,
    timePerQuestionSec: 45,
    autoVoice: true,
    voiceLockedOn: true,
    matrix: { gridSize: 2, maxRules: 1 },
    memory: { showDurationSec: 5, minItems: 2, maxItems: 3 },
    cipher: { symbolCount: 3, sequenceLength: 3 },
  },
  2: {
    grade: 2,
    label: '2. Sınıf',
    optionsCount: 4,
    examQuestionCount: 30,
    timePerQuestionSec: 45,
    autoVoice: true,
    voiceLockedOn: false,
    matrix: { gridSize: 3, maxRules: 1 },
    memory: { showDurationSec: 5, minItems: 3, maxItems: 4 },
    cipher: { symbolCount: 4, sequenceLength: 3 },
  },
  3: {
    grade: 3,
    label: '3. Sınıf',
    optionsCount: 5,
    examQuestionCount: 35,
    timePerQuestionSec: 50,
    autoVoice: false,
    voiceLockedOn: false,
    matrix: { gridSize: 3, maxRules: 2 },
    memory: { showDurationSec: 4, minItems: 4, maxItems: 5 },
    cipher: { symbolCount: 4, sequenceLength: 4 },
  },
  4: {
    grade: 4,
    label: '4. Sınıf',
    optionsCount: 5,
    examQuestionCount: 40,
    timePerQuestionSec: 55,
    autoVoice: false,
    voiceLockedOn: false,
    matrix: { gridSize: 3, maxRules: 3 },
    memory: { showDurationSec: 4, minItems: 5, maxItems: 6 },
    cipher: { symbolCount: 5, sequenceLength: 5 },
  },
};

export const APP_MODES = {
  PRACTICE: { id: 'practice', label: 'Konu Alıştırması', timed: false, showHints: true },
  DAILY: { id: 'daily', label: 'Günlük Antrenman', timed: false, showHints: true, questionCount: 12 },
  EXAM: { id: 'exam', label: 'BİLSEM Deneme Sınavı', timed: true, showHints: false },
};