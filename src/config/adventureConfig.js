// Macera Yolu — 5 Biyom, 16 Durak, Atölye Mini Görevleri, Bölge Finalleri ve Saf Kural Motoru

export const ADVENTURE_ZONES = [
  {
    id: 'rocket_valley',
    name: 'Roket Vadisi',
    shortLabel: 'Vadi',
    emoji: '🚀',
    scrollY: 0,
    yStart: 0,
    yEnd: 485,
    accent: '#0284c7',
    badgeClass: 'bg-sky-600/95 text-white border-sky-200',
    pillActiveClass: 'bg-sky-600 text-white shadow-xs',
    description: 'Başlangıç fırlatma rampası ve temel örüntüler',
  },
  {
    id: 'windmill_hills',
    name: 'Yel Değirmeni',
    shortLabel: 'Değirmen',
    emoji: '🌾',
    scrollY: 475,
    yStart: 485,
    yEnd: 885,
    accent: '#d97706',
    badgeClass: 'bg-amber-600/95 text-white border-amber-200',
    pillActiveClass: 'bg-amber-600 text-white shadow-xs',
    description: 'Rüzgârlı tepelerde ayna simetrisi ve şifreler',
  },
  {
    id: 'sunflower_garden',
    name: 'Ayçiçeği Bahçesi',
    shortLabel: 'Bahçe',
    emoji: '🌻',
    scrollY: 875,
    yStart: 885,
    yEnd: 1275,
    accent: '#ca8a04',
    badgeClass: 'bg-yellow-500/95 text-amber-950 border-yellow-200',
    pillActiveClass: 'bg-yellow-500 text-amber-950 shadow-xs',
    description: 'Güneşli patikalarda bellek ve yıldız takımyıldızları',
  },
  {
    id: 'pine_forest',
    name: 'Çam Ormanı',
    shortLabel: 'Orman',
    emoji: '🌲',
    scrollY: 1265,
    yStart: 1275,
    yEnd: 1685,
    accent: '#059669',
    badgeClass: 'bg-emerald-600/95 text-white border-emerald-200',
    pillActiveClass: 'bg-emerald-600 text-white shadow-xs',
    description: 'Serin orman geçidinde denge, uzam ve gizli şekiller',
  },
  {
    id: 'star_summit',
    name: 'Yıldız Zirvesi',
    shortLabel: 'Zirve',
    emoji: '✨',
    scrollY: 1645,
    yStart: 1685,
    yEnd: 2120,
    accent: '#7c3aed',
    badgeClass: 'bg-violet-600/95 text-white border-violet-200',
    pillActiveClass: 'bg-violet-600 text-white shadow-xs',
    description: 'Galaksi zirvesinde ustalık ve büyük final sandığı',
  },
];

// Not: 5, 10, 14 ve 16. durakların ödül kimlikleri mevcut kullanıcı profilleriyle tam uyumludur.
export const ADVENTURE_NODES = [
  {
    step: 1,
    x: 34,
    y: 92,
    type: 'mission',
    level: 1,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 20,
    zoneId: 'rocket_valley',
    zone: 'Roket Vadisi',
    title: 'İlk Keşif',
    focusCategories: ['matrix', 'visual_classification', 'visual_attention'],
    storyLine: 'Roketimiz kalkışa hazır! İlk şekil ipuçlarını çözüp fırlatma kapısını birlikte açalım.',
  },
  {
    step: 2,
    x: 54,
    y: 196,
    type: 'mission',
    level: 1,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 20,
    zoneId: 'rocket_valley',
    zone: 'Roket Vadisi',
    title: 'Renk İzi',
    focusCategories: ['visual_attention', 'analogy', 'story_order'],
    storyLine: 'Vadideki renkli taşlar bir hikâye anlatıyor! Sırayı ve gizli bağlantıyı yakala.',
  },
  {
    step: 3,
    x: 68,
    y: 298,
    type: 'mission',
    level: 1,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 25,
    zoneId: 'rocket_valley',
    zone: 'Roket Vadisi',
    title: 'Şekil Köprüsü',
    focusCategories: ['part_whole', 'matrix', 'figure_ground'],
    storyLine: 'Köprünün eksik taşlarını birleştirip karşı kıyıya güvenle geçelim!',
  },
  {
    step: 4,
    x: 56,
    y: 416,
    type: 'mission',
    level: 2,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 35,
    zoneId: 'rocket_valley',
    zone: 'Roket Vadisi',
    title: 'Roket Kulesi Finali',
    isZoneBoss: true,
    nextZoneName: 'Yel Değirmeni',
    focusCategories: ['matrix', 'part_whole', 'cipher'],
    storyLine: 'Roket Vadisinin büyük kulesine geldik! Bu finali geçince Yel Değirmeni yolu açılacak.',
  },
  {
    step: 5,
    x: 38,
    y: 556,
    type: 'egg',
    bonusStars: 40,
    zoneId: 'windmill_hills',
    zone: 'Yel Değirmeni',
    title: 'Sürpriz Yumurta #1',
    storyLine: 'Rüzgârın getirdiği parlak bir sürpriz yumurta buldun! Dokun ve içindeki ödülü aç.',
  },
  {
    step: 6,
    x: 32,
    y: 676,
    type: 'workshop',
    workshopGameId: 'symmetry',
    level: 1,
    questionCount: 3,
    minCorrect: 2,
    bonusStars: 30,
    zoneId: 'windmill_hills',
    zone: 'Yel Değirmeni',
    title: 'Rüzgâr Aynası',
    workshopLabel: 'Simetri Atölyesi',
    storyLine: 'Yel değirmeninin camları rüzgârda karıştı! Ayna çizgisinin diğer yanını tamamla.',
  },
  {
    step: 7,
    x: 52,
    y: 806,
    type: 'mission',
    level: 2,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 40,
    zoneId: 'windmill_hills',
    zone: 'Yel Değirmeni',
    title: 'Değirmen Şifresi Finali',
    isZoneBoss: true,
    nextZoneName: 'Ayçiçeği Bahçesi',
    focusCategories: ['cipher', 'shadow_reflection', 'analogy'],
    storyLine: 'Değirmen ustasının gizli şifresini çöz! Başarınca Ayçiçeği Bahçesi seni bekliyor.',
  },
  {
    step: 8,
    x: 68,
    y: 966,
    type: 'mission',
    level: 3,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 30,
    zoneId: 'sunflower_garden',
    zone: 'Ayçiçeği Bahçesi',
    title: 'Ayçiçeği Yolu',
    focusCategories: ['memory', 'visual_classification', 'story_order'],
    storyLine: 'Altın ayçiçekleri arasında gizli desenler parlıyor! Dikkatle bak ve aklında tut.',
  },
  {
    step: 9,
    x: 62,
    y: 1094,
    type: 'workshop',
    workshopGameId: 'constellation',
    level: 1,
    questionCount: 3,
    minCorrect: 2,
    bonusStars: 35,
    zoneId: 'sunflower_garden',
    zone: 'Ayçiçeği Bahçesi',
    title: 'Yıldız Bahçesi',
    workshopLabel: 'Takımyıldız Atölyesi',
    storyLine: 'Bahçenin üstünde minik yıldızlar sırayla yanıyor! Işık sırasını aklında tutup dokun.',
  },
  {
    step: 10,
    x: 42,
    y: 1206,
    type: 'chest',
    bonusStars: 60,
    zoneId: 'sunflower_garden',
    zone: 'Ayçiçeği Bahçesi',
    title: 'Bahçe Hazinesi',
    storyLine: 'Ayçiçeklerinin ortasında ışıldayan bir hazine sandığı var! Ödülünü toplamaya hazır mısın?',
  },
  {
    step: 11,
    x: 34,
    y: 1362,
    type: 'mission',
    level: 3,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 35,
    zoneId: 'pine_forest',
    zone: 'Çam Ormanı',
    title: 'Çam Geçidi',
    focusCategories: ['spatial', 'figure_ground', 'shadow_reflection'],
    storyLine: 'Serin Çam Ormanına hoş geldin! Küpleri say ve ağaçların ardındaki gizli şekilleri yakala.',
  },
  {
    step: 12,
    x: 46,
    y: 1492,
    type: 'workshop',
    workshopGameId: 'balance_scale',
    level: 2,
    questionCount: 3,
    minCorrect: 2,
    bonusStars: 40,
    zoneId: 'pine_forest',
    zone: 'Çam Ormanı',
    title: 'Orman Terazisi',
    workshopLabel: 'Denge Atölyesi',
    storyLine: 'Orman köprüsünü açmak için dev teraziyi dengelemeliyiz! Doğru ağırlığı bul.',
  },
  {
    step: 13,
    x: 66,
    y: 1620,
    type: 'mission',
    level: 4,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 45,
    zoneId: 'pine_forest',
    zone: 'Çam Ormanı',
    title: 'Orman Kalesi Finali',
    isZoneBoss: true,
    nextZoneName: 'Yıldız Zirvesi',
    focusCategories: ['matrix', 'spatial', 'part_whole', 'cipher'],
    storyLine: 'Ormanın en eski bilge kapısındayız! Bu finali geçersen Yıldız Zirvesine yükselirsin.',
  },
  {
    step: 14,
    x: 62,
    y: 1762,
    type: 'egg',
    bonusStars: 50,
    zoneId: 'star_summit',
    zone: 'Yıldız Zirvesi',
    title: 'Sürpriz Yumurta #2',
    storyLine: 'Yıldız tozlarıyla parlayan nadir bir sürpriz yumurta! İçinde yeni bir yol arkadaşı olabilir.',
  },
  {
    step: 15,
    x: 44,
    y: 1882,
    type: 'mission',
    level: 4,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 45,
    zoneId: 'star_summit',
    zone: 'Yıldız Zirvesi',
    title: 'Yıldız Kapısı',
    focusCategories: ['matrix', 'analogy', 'memory', 'figure_ground'],
    storyLine: 'Zirveden hemen önceki son geçit! Tüm süper güçlerini kullan ve Yıldız Kapısını aç.',
  },
  {
    step: 16,
    x: 50,
    y: 2016,
    type: 'mission',
    level: 5,
    questionCount: 5,
    minCorrect: 3,
    bonusStars: 100,
    zoneId: 'star_summit',
    zone: 'Yıldız Zirvesi',
    title: 'Büyük Zirve Finali',
    isZoneBoss: true,
    isFinal: true,
    focusCategories: ['matrix', 'cipher', 'spatial', 'part_whole', 'analogy'],
    storyLine: 'İşte Büyük Zirve! Son 5 bilmeceyi çöz, Büyük Final Sandığını aç ve Galaksi Kâşifi ol!',
  },
];

export const ENDLESS_GALAXY_NODE = {
  step: 17,
  type: 'mission',
  isEndless: true,
  level: 5,
  questionCount: 5,
  minCorrect: 3,
  bonusStars: 40,
  zoneId: 'star_summit',
  zone: 'Sonsuz Galaksi',
  title: 'Sonsuz Galaksi Görevi',
  focusCategories: ['matrix', 'cipher', 'spatial', 'part_whole', 'analogy', 'figure_ground', 'memory'],
  storyLine: 'Zirveyi fethettin! Şimdi sınırsız yıldız kazanabileceğin Sonsuz Galaksi turu başlıyor.',
};

export const WEEKLY_CHEST_REWARD = {
  step: 'weekly',
  boxType: 'chest',
  title: 'Haftalık Kâşif Sandığı',
  subtitle: 'Bu hafta 3 macera görevini tamamladığın için özel hazine!',
  stars: 75,
  avatar: null,
  coupon: null,
};

export const GRADE_1_READING_HEAVY_CATEGORIES = new Set(['verbal_antonym', 'number_sequence']);

export const PLAYABLE_ADVENTURE_NODES = ADVENTURE_NODES.filter(
  (node) => node.type === 'mission' || node.type === 'workshop'
);

export const MAX_ADVENTURE_MASTERY_STARS = PLAYABLE_ADVENTURE_NODES.length * 3; // 13 * 3 = 39

export function getZoneForNode(node) {
  if (!node) return ADVENTURE_ZONES[0];
  return (
    ADVENTURE_ZONES.find((z) => z.id === node.zoneId || z.name === node.zone) ||
    ADVENTURE_ZONES[0]
  );
}

export function getNextAdventureNode(step) {
  return ADVENTURE_NODES.find((node) => node.step === step + 1) || null;
}

/**
 * 1. sınıfta okuma gerektiren kategorileri eler; durağın focusCategories listesini
 * önceliklendirerek uygun soru havuzunu döndürür.
 */
export function getEligibleAdventureCategories(grade, focusCategories = [], allActiveCategories = []) {
  const safeAll = (allActiveCategories || []).filter((cat) =>
    grade === 1 ? !GRADE_1_READING_HEAVY_CATEGORIES.has(cat) : true
  );
  const safeFocus = (focusCategories || []).filter(
    (cat) => safeAll.includes(cat) && (grade === 1 ? !GRADE_1_READING_HEAVY_CATEGORIES.has(cat) : true)
  );
  if (safeFocus.length > 0) {
    // Önce odak kategorileri, sonra diğer uygun kategoriler (çeşitlilik için)
    const rest = safeAll.filter((cat) => !safeFocus.includes(cat));
    return { primary: safeFocus, fallback: rest, all: [...safeFocus, ...rest] };
  }
  return { primary: safeAll, fallback: [], all: safeAll };
}

/**
 * Durağın seviyesi (nodeLevel 1..5) ile öğrencinin uyarlanabilir zorluğunu (1..5) harmanlar.
 * Böylece Durak 1 gerçekten sakin, Durak 15-16 gerçek ustalık hissi verir.
 */
export function computeBlendedAdventureDifficulty(nodeLevel = 1, adaptiveDifficulty = 1) {
  const clampedNode = Math.min(5, Math.max(1, Number(nodeLevel) || 1));
  const clampedAdaptive = Math.min(5, Math.max(1, Number(adaptiveDifficulty) || 1));
  const blended = Math.round(clampedNode * 0.6 + clampedAdaptive * 0.4);
  return Math.min(5, Math.max(1, blended));
}

/**
 * Adil yıldız ve geçme kuralı:
 * - 5 soruluk görev (minCorrect: 3): 3/5 = 1⭐ Geçti, 4/5 = 2⭐ Geçti, 5/5 = 3⭐ Geçti, <=2 = 0⭐ Tekrar
 * - 3 turluk atölye görevi (minCorrect: 2): 2/3 = 2⭐ Geçti, 3/3 = 3⭐ Geçti, <=1 = 0⭐ Tekrar
 */
export function evaluateAdventureOutcome({ correct = 0, total = 5, minCorrect = 3 }) {
  const safeTotal = Math.max(1, Number(total) || 1);
  const safeCorrect = Math.min(safeTotal, Math.max(0, Number(correct) || 0));
  const safeMin = Math.min(safeTotal, Math.max(1, Number(minCorrect) || 1));
  const passed = safeCorrect >= safeMin;

  if (!passed) {
    return { passed: false, earnedLevelStars: 0 };
  }

  if (safeCorrect >= safeTotal) {
    return { passed: true, earnedLevelStars: 3 };
  }

  const ratio = safeCorrect / safeTotal;
  if (ratio >= 0.65) {
    return { passed: true, earnedLevelStars: 2 };
  }
  return { passed: true, earnedLevelStars: 1 };
}

/**
 * Pazartesi başlangıçlı ISO hafta anahtarı üretir (örn. "2026-W49").
 */
export function getIsoWeekKey(dateInput = new Date()) {
  const d = new Date(dateInput);
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWeeklyChestState(profile, now = new Date()) {
  const weekKey = getIsoWeekKey(now);
  const weekStartMs = new Date(now).getTime() - 7 * 24 * 60 * 60 * 1000;
  const weeklyGoal = 3;
  const history = Array.isArray(profile?.adventureHistory) ? profile.adventureHistory : [];
  const weeklyProgress = history.filter((item) => {
    const t = new Date(item?.date).getTime();
    return Number.isFinite(t) && t >= weekStartMs;
  }).length;
  const weeklyClaimed = profile?.adventureWeeklyClaimedKey === weekKey;
  const canClaimWeeklyChest = weeklyProgress >= weeklyGoal && !weeklyClaimed;

  return {
    weekKey,
    weeklyGoal,
    weeklyProgress,
    weeklyClaimed,
    canClaimWeeklyChest,
  };
}

export function computeAdventureMastery(profile) {
  const starsMap = profile?.adventureStars || {};
  let earnedStars = 0;
  let perfectStops = 0;
  let nextImprovableNode = null;
  const unlockedStep = profile?.adventureStep || 1;

  for (const node of PLAYABLE_ADVENTURE_NODES) {
    const s = Math.min(3, Math.max(0, Number(starsMap[node.step]) || 0));
    earnedStars += s;
    if (s >= 3) {
      perfectStops += 1;
    } else if (!nextImprovableNode && node.step <= unlockedStep) {
      nextImprovableNode = node;
    }
  }

  return {
    earnedStars,
    maxStars: MAX_ADVENTURE_MASTERY_STARS,
    perfectStops,
    totalPlayableStops: PLAYABLE_ADVENTURE_NODES.length,
    nextImprovableNode,
    isAllPerfect: perfectStops >= PLAYABLE_ADVENTURE_NODES.length,
    isSeasonComplete: unlockedStep > 16,
  };
}
