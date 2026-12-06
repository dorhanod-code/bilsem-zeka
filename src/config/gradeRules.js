export const CATEGORIES = {
  // BİLSEM Testleri
  matrix: { id: 'matrix', label: 'Matris ve Örüntü', group: 'test', activeInMvp: true },
  analogy: { id: 'analogy', label: 'Benzeşim (Analoji)', group: 'test', activeInMvp: true },
  visual_classification: { id: 'visual_classification', label: 'Görsel Sınıflandırma', group: 'test', activeInMvp: true },
  visual_attention: { id: 'visual_attention', label: 'Görsel Dikkat ve Tarama', group: 'test', activeInMvp: true },
  cipher: { id: 'cipher', label: 'Şifreleme ve Kodlama', group: 'test', activeInMvp: true },
  part_whole: { id: 'part_whole', label: 'Parça – Bütün', group: 'test', activeInMvp: true },
  memory: { id: 'memory', label: 'Kısa Süreli Bellek', group: 'test', activeInMvp: true },
  spatial: { id: 'spatial', label: 'Üç Boyutlu Düşünme & Küp', group: 'test', activeInMvp: true },
  shadow_reflection: { id: 'shadow_reflection', label: 'Gölge ve Yansıma', group: 'test', activeInMvp: true },
  story_order: { id: 'story_order', label: 'Görsel Olay Sıralama', group: 'test', activeInMvp: true },
  figure_ground: { id: 'figure_ground', label: 'Şekil–Zemin Algısı', group: 'test', activeInMvp: true },
  number_sequence: { id: 'number_sequence', label: 'Sayı Dizisi ve Mantık', group: 'test', activeInMvp: true },
  verbal_antonym: { id: 'verbal_antonym', label: 'Sözel Akıl Yürütme', group: 'test', activeInMvp: true },

  // Eğlenceli Atölye (İnteraktif Oyunlar)
  symmetry: { id: 'symmetry', label: 'Simetri Aynası', group: 'workshop', activeInMvp: true },
  rotate_look: { id: 'rotate_look', label: 'Dön Bak', group: 'workshop', activeInMvp: true },
  constellation: { id: 'constellation', label: 'Aklımdaki Takımyıldızı', group: 'workshop', activeInMvp: true },
  memory_wheel: { id: 'memory_wheel', label: 'Hafıza Çarkı', group: 'workshop', activeInMvp: true },
  auditory_memory: { id: 'auditory_memory', label: 'İşitsel Bellek & Harf–Sayı', group: 'workshop', activeInMvp: true },
  balance_scale: { id: 'balance_scale', label: 'Teraziyi Dengele', group: 'workshop', activeInMvp: true },
  rhythm_repeat: { id: 'rhythm_repeat', label: 'Ritim Tekrarı', group: 'workshop', activeInMvp: true },
  melody_ear: { id: 'melody_ear', label: 'Melodi ve Kulak Eğitimi', group: 'workshop', activeInMvp: true },
};

export const GRADE_RULES = {
  1: {
    grade: 1,
    label: '1. Sınıf',
    programLabel: 'BİLSEM Sınav Düzeyi',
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
    programLabel: 'BİLSEM Sınav Düzeyi',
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
    programLabel: 'BİLSEM Sınav Düzeyi',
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
    label: 'İleri Gelişim Seviyesi',
    programLabel: 'İleri Zeka & Bireysel Gelişim',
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

export function getGradeLabel(grade) {
  return GRADE_RULES[grade]?.label || `${grade}. Sınıf`;
}

export function getGradeShortLabel(grade) {
  return Number(grade) === 4 ? 'İleri Gelişim' : `${grade}. Sınıf`;
}

export const APP_MODES = {
  PRACTICE: { id: 'practice', label: 'Konu Alıştırması', timed: false, showHints: true },
  DAILY: { id: 'daily', label: 'Günlük Antrenman', timed: false, showHints: true, questionCount: 12 },
  EXAM: { id: 'exam', label: 'BİLSEM Deneme Sınavı', timed: true, showHints: false },
};