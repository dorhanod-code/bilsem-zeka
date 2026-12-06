import { CATEGORIES, GRADE_RULES, getGradeLabel } from '../config/gradeRules.js';

const RANK_TIERS = [
  { name: 'Meraklı Kâşif', min: 0, icon: '🌱', next: 100 },
  { name: 'Dikkat Dedektifi', min: 100, icon: '🔍', next: 250 },
  { name: 'Örüntü Avcısı', min: 250, icon: '🧩', next: 500 },
  { name: 'Mantık Kaptanı', min: 500, icon: '🧭', next: 1000 },
  { name: 'Zeka Ustası', min: 1000, icon: '🏆', next: null },
];

function getRankSummary(stars = 0) {
  let current = RANK_TIERS[0];
  for (const r of RANK_TIERS) {
    if (stars >= r.min) current = r;
  }
  return current;
}

export const COGNITIVE_DOMAINS = [
  {
    id: 'visual',
    label: 'Görsel Akıl Yürütme',
    categories: ['matrix', 'analogy', 'visual_classification', 'story_order'],
  },
  {
    id: 'spatial',
    label: 'Uzamsal-Görsel Zekâ',
    categories: ['part_whole', 'spatial', 'shadow_reflection', 'symmetry', 'rotate_look', 'figure_ground'],
  },
  {
    id: 'memory',
    label: 'Kısa Süreli Bellek',
    categories: ['memory', 'memory_wheel', 'constellation'],
  },
  {
    id: 'attention',
    label: 'Dikkat ve İşlem Hızı',
    categories: ['visual_attention', 'cipher', 'number_sequence', 'balance_scale'],
  },
  {
    id: 'auditory_verbal',
    label: 'Sözel, İşitsel & Müziksel',
    categories: ['verbal_antonym', 'auditory_memory', 'rhythm_repeat', 'melody_ear'],
  },
];

const CORE_TEST_CATEGORIES = [
  'matrix',
  'cipher',
  'part_whole',
  'analogy',
  'visual_classification',
  'visual_attention',
  'spatial',
  'shadow_reflection',
  'memory',
  'number_sequence',
  'story_order',
  'figure_ground',
];

const GRADE_TARGET_SECONDS = {
  1: 28,
  2: 24,
  3: 20,
  4: 18,
};

const WEEK_DAYS = [
  { key: 'mon', label: 'Pazartesi', short: 'Pzt' },
  { key: 'tue', label: 'Salı', short: 'Sal' },
  { key: 'wed', label: 'Çarşamba', short: 'Çar' },
  { key: 'thu', label: 'Perşembe', short: 'Per' },
  { key: 'fri', label: 'Cuma', short: 'Cum' },
  { key: 'sat', label: 'Cumartesi', short: 'Cmt' },
  { key: 'sun', label: 'Pazar', short: 'Paz' },
];

export function getCurrentWeekKey(now = new Date()) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-W-${m}-${d}`;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function analyzeBilsemReadiness(profile) {
  const grade = Number(profile?.grade) || 1;
  const stats = profile?.stats || {};
  const targetSec = GRADE_TARGET_SECONDS[grade] || 24;

  const categoryRows = Object.values(CATEGORIES).map((cat) => {
    const s = stats[cat.id] || {
      solved: 0,
      correct: 0,
      totalTimeMs: 0,
      difficulty: 1,
      adaptiveDifficulty: 1,
      fastWrongCount: 0,
      slowCorrectCount: 0,
    };
    const solved = Number(s.solved) || 0;
    const correct = Number(s.correct) || 0;
    const totalTimeMs = Number(s.totalTimeMs) || 0;
    const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;
    const avgSecNum = solved > 0 ? totalTimeMs / solved / 1000 : null;
    return {
      ...cat,
      ...s,
      solved,
      correct,
      totalTimeMs,
      accuracy,
      avgSecNum,
      avgSec: avgSecNum !== null ? avgSecNum.toFixed(1) : '-',
    };
  });

  const totalSolved = categoryRows.reduce((sum, row) => sum + row.solved, 0);
  const totalCorrect = categoryRows.reduce((sum, row) => sum + row.correct, 0);
  const totalTimeMs = categoryRows.reduce((sum, row) => sum + row.totalTimeMs, 0);
  const overallAccuracy = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;
  const overallAvgSec = totalSolved > 0 ? totalTimeMs / totalSolved / 1000 : 0;

  const fastWrongCount = categoryRows.reduce((sum, row) => sum + (Number(row.fastWrongCount) || 0), 0);
  const slowCorrectCount = categoryRows.reduce((sum, row) => sum + (Number(row.slowCorrectCount) || 0), 0);

  const domainScores = COGNITIVE_DOMAINS.map((domain) => {
    const rows = domain.categories
      .map((catId) => categoryRows.find((r) => r.id === catId))
      .filter(Boolean);
    const solved = rows.reduce((sum, r) => sum + r.solved, 0);
    const correct = rows.reduce((sum, r) => sum + r.correct, 0);
    const timeMs = rows.reduce((sum, r) => sum + r.totalTimeMs, 0);
    const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;
    const avgSec = solved > 0 ? (timeMs / solved / 1000).toFixed(1) : '-';
    let status = 'Başlanmadı';
    if (solved > 0) {
      if (accuracy >= 85) status = 'Üst Düzey';
      else if (accuracy >= 70) status = 'Güçlü';
      else if (accuracy >= 55) status = 'Gelişiyor';
      else status = 'Destek Gerekli';
    }
    return {
      ...domain,
      solved,
      correct,
      accuracy,
      avgSec,
      status,
    };
  });

  // Core BİLSEM breadth: how many of the 8 core modules have been practiced (>=3 questions)
  const corePracticed = CORE_TEST_CATEGORIES.filter((catId) => {
    const row = categoryRows.find((r) => r.id === catId);
    return row && row.solved >= 3;
  }).length;
  const coverageScore = Math.round((corePracticed / CORE_TEST_CATEGORIES.length) * 100);

  // Speed discipline: peaks when avgSec is close to or below targetSec without high impulsive errors
  let speedScore = 0;
  if (totalSolved > 0) {
    const ratio = overallAvgSec / targetSec;
    const rawPace = ratio <= 1 ? 100 : clamp(Math.round(100 - (ratio - 1) * 45), 30, 100);
    const impulsivePenalty = totalSolved >= 5 ? clamp(Math.round((fastWrongCount / totalSolved) * 120), 0, 35) : 0;
    speedScore = clamp(rawPace - impulsivePenalty, 15, 100);
  }

  // Adaptive mastery average across practiced test modules
  const practicedTestRows = categoryRows.filter((r) => r.group === 'test' && r.solved > 0);
  const avgAdaptive = practicedTestRows.length
    ? practicedTestRows.reduce((sum, r) => sum + (Number(r.adaptiveDifficulty) || Number(r.difficulty) || 1), 0) /
      practicedTestRows.length
    : 1;
  const masteryScore = practicedTestRows.length ? clamp(Math.round(((avgAdaptive - 1) / 4) * 100), 10, 100) : 0;

  const hasEnoughData = totalSolved >= 10;
  const readinessIndex = hasEnoughData
    ? clamp(
        Math.round(overallAccuracy * 0.48 + speedScore * 0.18 + coverageScore * 0.2 + masteryScore * 0.14),
        1,
        99
      )
    : Math.round(overallAccuracy * 0.5);

  let percentileLabel = 'Veri Toplanıyor';
  let estimatedTopPercent = null;
  let bandTitle = 'İlk Değerlendirme Aşaması';
  let bandTone = 'slate';
  let bandSummary =
    'Güvenilir bir BİLSEM hazırlık tahmini için en az 10 soru çözülmesi gerekir. Farklı modüllerde kısa turlarla başlayın.';

  if (hasEnoughData) {
    if (readinessIndex >= 86) {
      estimatedTopPercent = 10;
      percentileLabel = 'Tahmini İlk %10 Bandı';
      bandTitle = 'Üst Düzey BİLSEM Hazırlığı';
      bandTone = 'emerald';
      bandSummary =
        'Doğruluk, tempo ve modül çeşitliliği çok güçlü. Süreli tablet simülasyonlarıyla sınav dayanıklılığı korunabilir.';
    } else if (readinessIndex >= 74) {
      estimatedTopPercent = 20;
      percentileLabel = 'Tahmini İlk %20 Bandı';
      bandTitle = 'Güçlü Aday Seviyesi';
      bandTone = 'indigo';
      bandSummary =
        'Temel BİLSEM becerileri sağlam. Eksik kalan 1–2 modülü tamamlayıp süre yönetimini keskinleştirmek büyük fark yaratır.';
    } else if (readinessIndex >= 58) {
      estimatedTopPercent = 35;
      percentileLabel = 'Tahmini İlk %35 Bandı';
      bandTitle = 'Gelişen Hazırlık Temposu';
      bandTone = 'amber';
      bandSummary =
        'Düzenli pratikle hızlı yükseliş potansiyeli var. Zayıf alanlarda kural açıklamalarını incelemek doğruluğu hızla artırır.';
    } else {
      estimatedTopPercent = 60;
      percentileLabel = 'Temel Oluşum Bandı';
      bandTitle = 'Temel Becerileri Güçlendirme';
      bandTone = 'rose';
      bandSummary =
        'Önce süre baskısı olmadan Seviye 1–2 keşif turları ve Hata Kutusu tekrarlarıyla temel örüntü refleksi oturtulmalıdır.';
    }
  }

  let pacingProfile = {
    title: 'Başlangıç Gözlemi',
    desc: 'Hız ve dikkat dengesini ölçmek için birkaç tur daha tamamlayın.',
    tone: 'slate',
  };
  if (hasEnoughData) {
    const fastWrongRatio = fastWrongCount / totalSolved;
    const slowCorrectRatio = slowCorrectCount / totalSolved;
    if (fastWrongCount >= 4 && fastWrongRatio >= 0.15) {
      pacingProfile = {
        title: 'Hızlı ama Dürtüsel Eğilim',
        desc: `8 saniyenin altında ${fastWrongCount} yanlış yapıldı. Şıkları elemek için kısa duraksama alışkanlığı kazandırın.`,
        tone: 'amber',
      };
    } else if (slowCorrectCount >= 4 && slowCorrectRatio >= 0.2) {
      pacingProfile = {
        title: 'Dikkatli ama Yavaş Tempo',
        desc: `${slowCorrectCount} soruda 40 sn üzeri doğru yanıt verildi. Günde 1 süreli mini denemeyle karar hızı artırılabilir.`,
        tone: 'sky',
      };
    } else {
      pacingProfile = {
        title: 'Dengeli ve Kontrollü Tempo',
        desc: `Ortalama ${overallAvgSec.toFixed(1)} sn/soru hızıyla ${getGradeLabel(grade)} hedef temposuna (${targetSec} sn) uyumlu ilerliyor.`,
        tone: 'emerald',
      };
    }
  }

  const solvedCategories = categoryRows.filter((r) => r.solved > 0);
  const strongestCategory = solvedCategories.length
    ? [...solvedCategories].sort((a, b) => b.accuracy - a.accuracy || b.solved - a.solved)[0]
    : null;
  const weakestTestCategories = categoryRows
    .filter((r) => r.group === 'test')
    .sort((a, b) => {
      if (a.solved === 0 && b.solved > 0) return -1;
      if (b.solved === 0 && a.solved > 0) return 1;
      return a.accuracy - b.accuracy;
    });

  return {
    grade,
    targetSec,
    totalSolved,
    totalCorrect,
    overallAccuracy,
    overallAvgSec,
    fastWrongCount,
    slowCorrectCount,
    hasEnoughData,
    readinessIndex,
    coverageScore,
    corePracticed,
    coreTotal: CORE_TEST_CATEGORIES.length,
    speedScore,
    masteryScore,
    estimatedTopPercent,
    percentileLabel,
    bandTitle,
    bandTone,
    bandSummary,
    pacingProfile,
    domainScores,
    categoryRows,
    strongestCategory,
    weakestTestCategories,
  };
}

export function buildWeeklyCoachTasks(profile, analytics = null) {
  const report = analytics || analyzeBilsemReadiness(profile);
  const weak1 = report.weakestTestCategories[0] || { label: 'Matris ve Örüntü', solved: 0, accuracy: 0 };
  const weak2 = report.weakestTestCategories[1] || { label: 'Parça – Bütün', solved: 0, accuracy: 0 };
  const weak3 = report.weakestTestCategories[2] || { label: 'Küp ve Perspektif', solved: 0, accuracy: 0 };
  const mistakeCount = Array.isArray(profile?.mistakes) ? profile.mistakes.length : 0;
  const dailyGoal = Number(profile?.dailyGoal) || 10;

  const taskTemplates = [
    {
      title: `${weak1.label} Odak Turu`,
      duration: '12 dk',
      tag: 'Öncelikli Alan',
      detail:
        weak1.solved === 0
          ? 'Seviye 1 ile ilk keşif turunu tamamla ve kural açıklamalarını dinle.'
          : `Mevcut doğruluk %${weak1.accuracy}. 10 soruluk turda kuralı sesli açıklayarak ilerle.`,
    },
    {
      title: 'Kısa Süreli Bellek & Dikkat Atölyesi',
      duration: '10 dk',
      tag: 'Atölye',
      detail: 'Bellek Çarkı veya Yıldız Haritası atölyesinde 1 tam tur + 1 Simetri Aynası pratiği.',
    },
    {
      title: `${weak2.label} Gelişim Pratiği`,
      duration: '12 dk',
      tag: 'Görsel-Uzamsal',
      detail:
        weak2.solved === 0
          ? 'Bu modülde ilk 10 soruyu süre baskısı olmadan çöz.'
          : `Doğruluk %${weak2.accuracy}. Şık eleme yöntemini kullanarak doğruluğu %80 üzerine taşı.`,
    },
    {
      title: mistakeCount > 0 ? `Hata Kutusu Temizliği (${mistakeCount} soru)` : 'Macera Haritası Görevi',
      duration: '10 dk',
      tag: 'Aralıklı Tekrar',
      detail:
        mistakeCount > 0
          ? 'Hata Kutusunda biriken en az 5 soruyu açıklamalarına bakarak yeniden çöz.'
          : 'Macera Haritasında sıradaki 1 durağı tamamla ve yıldız sandığını aç.',
    },
    {
      title: `${weak3.label} + Sözel / Sayısal Akıl`,
      duration: '15 dk',
      tag: 'Karma Mantık',
      detail: `${weak3.label} turuna ek olarak Sayı Dizisi veya Eş–Zıt Anlamda 1 hızlı ısınma turu (${dailyGoal} soru).`,
    },
    {
      title: 'BİLSEM Süreli Deneme Provası',
      duration: '20 dk',
      tag: 'Sınav Provası',
      detail:
        report.fastWrongCount >= 4
          ? '1 Mini Deneme çöz; her soruda şık işaretlemeden önce en az 10 saniye kontrol et.'
          : '1 Mini Deneme veya 40 soruluk Tablet Simülasyonu ile gerçek sınav temposunu dene.',
    },
    {
      title: 'Haftalık Değerlendirme & Dinlenme',
      duration: '10 dk',
      tag: 'Ödül & Yansıma',
      detail: 'Haftanın en güçlü alanını kutla, Veli Panelinden gelişim eğrisini incele ve yeni hedef belirle.',
    },
  ];

  return WEEK_DAYS.map((day, idx) => ({
    ...day,
    ...taskTemplates[idx],
  }));
}

export function buildCertificateSummary(profile, analytics = null) {
  const report = analytics || analyzeBilsemReadiness(profile);
  const rank = getRankSummary(profile?.stars || 0);
  const gradeLabel = getGradeLabel(profile?.grade || 1);
  const programLabel = GRADE_RULES[profile?.grade || 1]?.programLabel || 'BİLSEM Gelişim Programı';
  const issueDate = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const seed = `${profile?.id || 'ogrenci'}-${report.totalSolved}-${profile?.stars || 0}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 999983;
  }
  const serialCode = `BZA-${new Date().getFullYear()}-${String(Math.abs(hash)).padStart(6, '0')}`;

  return {
    studentName: profile?.name || 'Öğrenci',
    avatar: profile?.avatar || '🦁',
    gradeLabel,
    programLabel,
    rankName: rank.name,
    rankIcon: rank.icon,
    stars: profile?.stars || 0,
    totalSolved: report.totalSolved,
    overallAccuracy: report.overallAccuracy,
    readinessIndex: report.readinessIndex,
    hasEnoughData: report.hasEnoughData,
    bandTitle: report.bandTitle,
    percentileLabel: report.percentileLabel,
    strongestLabel: report.strongestCategory?.label || 'Çok Yönlü Keşif',
    dayStreak: profile?.dayStreak || 0,
    issueDate,
    serialCode,
  };
}
