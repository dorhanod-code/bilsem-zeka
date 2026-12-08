import { GRADE_RULES } from '../config/gradeRules.js';
import { generatePictorialClassificationQuestion } from './pictorialEngine.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon', 'pentagon', 'cross'];
const DIR_SHAPES = ['arrow', 'triangle', 'crescent', 'semicircle', 'l_shape', 'flag'];
const CHIRAL_SHAPES = ['l_shape', 'flag'];
const OUTER_SHAPES = ['circle', 'square', 'diamond', 'hexagon', 'pentagon'];
const NON_OUTER_INNER_SHAPES = ['triangle', 'star', 'cross'];
const INNER_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'cross'];
const COUNT_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];
const KNOWN_SHAPES = new Set([...SHAPES, ...DIR_SHAPES]);
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const HIGH_CONTRAST_FILLS = ['solid', 'outline'];
const BASIC_FILLS = ['solid', 'outline', 'dotted'];
const ADVANCED_FILLS = ['solid', 'outline', 'dotted', 'striped', 'half'];
const SEGMENTS = ['top', 'right', 'bottom', 'left', 'diag1', 'diag2', 'midH', 'midV'];
const QUAD_ADJACENT_PAIRS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 3],
];
const QUAD_DIAG_PAIRS = [
  [0, 2],
  [1, 3],
];
const DOT_CORNERS = [0, 2, 6, 8];
const DOT_EDGES = [1, 3, 5, 7];

// 3x3 ızgarada 3 noktalı düz doğrusal dizilimler (satırlar ve sütunlar)
const DOT_ROWS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
];
const DOT_COLS = [
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
];
const ALL_COLLINEAR_TRIPLES = new Set([
  '0,1,2',
  '3,4,5',
  '6,7,8',
  '0,3,6',
  '1,4,7',
  '2,5,8',
  '0,4,8',
  '2,4,6',
]);
// 3 noktalı kırık (doğrusal olmayan) L-benzeri konumlar
const DOT_NON_COLLINEAR_TRIPLES = [
  [0, 1, 4],
  [1, 2, 4],
  [0, 3, 4],
  [2, 5, 4],
  [3, 4, 6],
  [4, 5, 8],
  [4, 6, 7],
  [4, 7, 8],
  [0, 1, 5],
  [0, 3, 7],
  [1, 5, 8],
  [2, 3, 7],
];

// 3 çizgili (2 dış kenar + 1 orta eksen) çift simetrik (yatay & dikey) desenler
const SYMMETRIC_3SEG_SETS = [
  ['top', 'bottom', 'midH'],
  ['left', 'right', 'midV'],
  ['top', 'bottom', 'midV'],
  ['left', 'right', 'midH'],
];

// 3 çizgili (2 bitişik dış kenar + 1 orta eksen) sıfır simetri eksenli (asimetrik) desenler
const ASYMMETRIC_3SEG_SETS = [
  ['top', 'right', 'midH'],
  ['top', 'left', 'midH'],
  ['bottom', 'right', 'midH'],
  ['bottom', 'left', 'midH'],
  ['top', 'right', 'midV'],
  ['top', 'left', 'midV'],
  ['bottom', 'right', 'midV'],
  ['bottom', 'left', 'midV'],
];

const NEUTRAL_PROMPT = 'Diğerlerinden farklı olan şekli bul.';
const NEUTRAL_VOICE = 'Şekillere dikkatlice bak. Diğerlerinden farklı olan şekli seç.';
const MAX_VALIDATION_ATTEMPTS = 12;

// Tur içi art arda aynı geometrik kuralın gelmesini engelleyen hafif son-kural hafızası
const recentGeomRules = [];

// Sınıf seviyesine göre kademelendirilmiş MEB BİLSEM görsel sınıflandırma kuralları
const GRADE_1_RULES = {
  1: ['different_shape', 'different_size', 'different_fill'],
  2: ['different_shape', 'different_count', 'different_fill', 'different_size'],
  3: ['different_rotation', 'different_count', 'quad_slice_count', 'different_fill'],
  4: ['different_rotation', 'quad_slice_count', 'dots_corner_vs_edge', 'different_count'],
  5: ['different_inner_shape', 'dots_corner_vs_edge', 'quad_slice_count', 'different_rotation'],
};

const GRADE_2_RULES = {
  1: ['different_shape', 'different_fill', 'different_count', 'different_size'],
  2: ['different_rotation', 'different_count', 'quad_slice_count', 'different_fill'],
  3: ['dots_collinear', 'different_inner_shape', 'dots_corner_vs_edge', 'different_rotation', 'quad_slice_count'],
  4: ['same_outer_inner', 'quad_adjacent_vs_diag', 'dots_collinear', 'different_inner_shape', 'dots_corner_vs_edge'],
  5: ['different_inner_color', 'same_outer_inner', 'quad_adjacent_vs_diag', 'dots_collinear', 'different_segment_count'],
};

const GRADE_3_4_RULES = {
  1: ['different_shape', 'different_fill', 'different_count', 'different_rotation'],
  2: ['dots_collinear', 'different_rotation', 'different_inner_shape', 'quad_slice_count', 'dots_corner_vs_edge'],
  3: ['segment_symmetry', 'quad_adjacent_vs_diag', 'same_outer_inner', 'dots_collinear', 'different_inner_shape'],
  4: ['different_mirror', 'dual_rule_pairing', 'segment_symmetry', 'different_segment_count', 'same_outer_inner'],
  5: ['dual_rule_pairing', 'different_mirror', 'segment_symmetry', 'different_inner_color', 'different_segment_count'],
};

function randInt(max, random) {
  return Math.floor(random() * max);
}

function shuffle(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randInt(i + 1, random);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickN(items, count, random) {
  return shuffle(items, random).slice(0, count);
}

function differentColor(baseColor, step = 2) {
  const idx = COLORS.indexOf(baseColor);
  return COLORS[((idx === -1 ? 0 : idx) + step) % COLORS.length];
}

// Çizgi deseni için 4 kare yansıma ekseninde gerçek simetri testi
const SEG_REFLECTIONS = [
  // Dikey eksen (sol <-> sağ)
  { top: 'top', bottom: 'bottom', left: 'right', right: 'left', diag1: 'diag2', diag2: 'diag1', midH: 'midH', midV: 'midV' },
  // Yatay eksen (üst <-> alt)
  { top: 'bottom', bottom: 'top', left: 'left', right: 'right', diag1: 'diag2', diag2: 'diag1', midH: 'midH', midV: 'midV' },
  // Ana köşegen (diag1)
  { top: 'left', left: 'top', bottom: 'right', right: 'bottom', diag1: 'diag1', diag2: 'diag2', midH: 'midV', midV: 'midH' },
  // Ters köşegen (diag2)
  { top: 'right', right: 'top', bottom: 'left', left: 'bottom', diag1: 'diag1', diag2: 'diag2', midH: 'midV', midV: 'midH' },
];

function isSegmentSetSymmetric(segs) {
  if (!Array.isArray(segs) || segs.length === 0) return false;
  const origKey = [...segs].sort().join('|');
  return SEG_REFLECTIONS.some((map) => {
    const reflectedKey = segs.map((s) => map[s] || s).sort().join('|');
    return reflectedKey === origKey;
  });
}

function isDotTripleCollinear(dots) {
  if (!Array.isArray(dots) || dots.length !== 3) return false;
  const key = dots
    .map((d) => d.idx)
    .sort((a, b) => a - b)
    .join(',');
  return ALL_COLLINEAR_TRIPLES.has(key);
}

// Piksel-hassas görsel kimlik anahtarı: görsel olarak özdeş iki şıkkı kesin olarak yakalar
export function renderedClassificationKey(v) {
  if (!v || typeof v !== 'object') return 'INVALID';
  if (v.kind === 'pictogram') {
    return `pic:${v.pictogram || ''}:${v.color || ''}`;
  }
  if (v.kind === 'quad') {
    const slices = [...new Set(v.slices || [])].sort((a, b) => a - b).join(',');
    return `quad:${v.color || ''}:${slices}`;
  }
  if (v.kind === 'dots3x3') {
    const dots = (v.dots || [])
      .map((d) => `${d.idx}:${d.color || v.color || ''}`)
      .sort()
      .join('|');
    return `dots3x3:${v.color || ''}:${dots}`;
  }
  if (v.kind === 'segments') {
    const segs = [...new Set(v.segs || [])].sort().join(',');
    return `segments:${v.color || ''}:${segs}`;
  }

  const shape = v.shape || '';
  const fill = v.innerShape ? 'outline' : v.fill || 'solid';
  const count = v.count || 1;
  const scale = v.scale || 'md';
  const rotRaw = (((v.rotation || 0) % 360) + 360) % 360;
  let rot = rotRaw;
  let flipX = Boolean(v.flipX);
  let flipY = Boolean(v.flipY);

  if (fill !== 'half') {
    if (shape === 'circle') {
      rot = 0;
      flipX = false;
      flipY = false;
    } else if (shape === 'square' || shape === 'diamond' || shape === 'cross') {
      rot = rotRaw % 90;
      flipX = false;
      flipY = false;
    } else if (shape === 'hexagon') {
      rot = rotRaw % 60;
      flipX = false;
      flipY = false;
    } else if (shape === 'star' || shape === 'pentagon' || shape === 'triangle' || shape === 'arrow') {
      flipX = false;
    }
  }

  return [
    'shape',
    shape,
    v.color || '',
    fill,
    count,
    scale,
    rot,
    flipX ? 1 : 0,
    flipY ? 1 : 0,
    v.innerShape || '',
    v.innerShape ? v.innerColor || v.color || '' : '',
  ].join(':');
}

function isVisualRenderable(v) {
  if (!v || typeof v !== 'object') return false;
  if (v.kind === 'pictogram') return typeof v.pictogram === 'string' && v.pictogram.length > 0;
  if (v.kind === 'quad') {
    return Array.isArray(v.slices) && v.slices.length > 0 && v.slices.every((s) => s >= 0 && s <= 3);
  }
  if (v.kind === 'dots3x3') {
    return Array.isArray(v.dots) && v.dots.length > 0 && v.dots.every((d) => d && d.idx >= 0 && d.idx <= 8);
  }
  if (v.kind === 'segments') {
    return Array.isArray(v.segs) && v.segs.length > 0 && v.segs.every((s) => SEGMENTS.includes(s));
  }
  return typeof v.shape === 'string' && KNOWN_SHAPES.has(v.shape);
}

// Çalışma zamanı doğrulama kalkanı: kopya şık, eksik doğru cevap, boş görsel veya kural bozulmasını engeller
export function validateClassificationQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options)) return false;
  if (question.options.length !== expectedOptionCount) return false;
  if (!question.promptText || !question.explanation) return false;

  const idSet = new Set();
  const visualKeySet = new Set();
  let correctCount = 0;
  let correctOption = null;

  for (const opt of question.options) {
    if (!opt || !opt.id || idSet.has(opt.id)) return false;
    idSet.add(opt.id);
    if (!isVisualRenderable(opt.visualData)) return false;
    const key = renderedClassificationKey(opt.visualData);
    if (key === 'INVALID' || visualKeySet.has(key)) return false;
    visualKeySet.add(key);
    if (opt.id === question.correctOptionId) {
      correctCount += 1;
      correctOption = opt;
    }
  }

  if (correctCount !== 1 || !correctOption) return false;

  const ruleMode = question.questionData?.ruleMode || question.ruleType;
  const visuals = question.options.map((o) => o.visualData);
  const oddVisual = correctOption.visualData;

  if (ruleMode === 'dots_collinear') {
    const nonCollinear = visuals.filter((v) => !isDotTripleCollinear(v.dots));
    if (nonCollinear.length !== 1 || nonCollinear[0] !== oddVisual) return false;
  } else if (ruleMode === 'segment_symmetry') {
    const asymmetric = visuals.filter((v) => !isSegmentSetSymmetric(v.segs));
    if (asymmetric.length !== 1 || asymmetric[0] !== oddVisual) return false;
  } else if (ruleMode === 'dual_rule_pairing') {
    if (expectedOptionCount !== 5) return false;
    const countOnes = visuals.filter((v) => (v.count || 1) === 1).length;
    const solidFills = visuals.filter((v) => (v.fill || 'solid') === 'solid').length;
    // Tekil özelliklerde 4+1 ayrımı olmamalı (dağılım mutlaka 3:2 olmalı)
    if (!((countOnes === 3 || countOnes === 2) && (solidFills === 3 || solidFills === 2))) {
      return false;
    }
  } else if (ruleMode === 'different_mirror') {
    const trueFlips = visuals.filter((v) => Boolean(v.flipX)).length;
    const falseFlips = visuals.length - trueFlips;
    if (!((trueFlips === 1 && Boolean(oddVisual.flipX)) || (falseFlips === 1 && !oddVisual.flipX))) {
      return false;
    }
  }

  return true;
}

function finalizeOddOneOut({
  grade,
  level,
  index,
  ruleMode,
  commonItems,
  oddItem,
  explanation,
  random,
}) {
  const choices = shuffle(
    [
      { visualData: oddItem, correct: true },
      ...commonItems.map((visualData) => ({ visualData, correct: false })),
    ],
    random
  );
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, idx) => {
    const id = OPTION_IDS[idx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });

  return {
    id: `vclass_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_classification',
    grade,
    level,
    difficulty: level,
    ruleType: ruleMode,
    audioKey: 'prompt_odd',
    // MEB BİLSEM standardı: Soru metni kuralı asla ifşa etmez; öğrenci kuralı kendi keşfeder!
    promptText: NEUTRAL_PROMPT,
    voiceText: NEUTRAL_VOICE,
    explanation,
    options,
    correctOptionId,
    questionData: {
      mode: 'odd_one_out',
      ruleMode,
      oddItem,
    },
  };
}

function buildRuleQuestion({
  normalizedGrade,
  normalizedLevel,
  index,
  geomSeq,
  optionCount,
  ruleMode,
  random,
}) {
  const commonCount = optionCount - 1;

  if (ruleMode === 'different_shape') {
    const [commonShape, oddShape] = pickN(SHAPES, 2, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: commonShape,
      color: colors[i],
      fill: 'solid',
    }));
    const oddItem = { shape: oddShape, color: colors[commonCount], fill: 'solid' };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm seçenekler aynı geometrik şekilden oluşurken bu seçenekteki şekil farklıdır.',
      random,
    });
  }

  if (ruleMode === 'different_size') {
    const commonScale = geomSeq % 2 === 0 ? 'lg' : 'sm';
    const oddScale = commonScale === 'lg' ? 'sm' : 'lg';
    const shapes = pickN(SHAPES, optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: shapes[i],
      color: colors[i],
      fill: 'solid',
      scale: commonScale,
    }));
    const oddItem = {
      shape: shapes[commonCount],
      color: colors[commonCount],
      fill: 'solid',
      scale: oddScale,
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: commonScale === 'lg'
        ? 'Diğer tüm şekiller büyük boyuttayken yalnızca bu şekil küçük boyuttadır.'
        : 'Diğer tüm şekiller küçük boyuttayken yalnızca bu şekil büyük boyuttadır.',
      random,
    });
  }

  if (ruleMode === 'different_fill') {
    // 1. sınıf Seviye 1-2: yüksek kontrastlı içi dolu / içi boş ayrımı
    const fillPool = normalizedGrade === 1 && normalizedLevel <= 2
      ? HIGH_CONTRAST_FILLS
      : normalizedGrade >= 3 || normalizedLevel >= 4
        ? ADVANCED_FILLS
        : BASIC_FILLS;
    const [commonFill, oddFill] = pickN(fillPool, 2, random);
    const shapes = pickN(SHAPES, optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: shapes[i],
      color: colors[i],
      fill: commonFill,
    }));
    const oddItem = { shape: shapes[commonCount], color: colors[commonCount], fill: oddFill };
    const fillNames = {
      solid: 'içi dolu',
      outline: 'içi boş',
      dotted: 'ortası noktalı',
      striped: 'çizgili taramalı',
      half: 'yarısı boyalı',
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: `Diğer tüm şekiller ${fillNames[commonFill]} iken doğru seçenek ${fillNames[oddFill]} olarak farklılaşır.`,
      random,
    });
  }

  if (ruleMode === 'different_count') {
    const counts = shuffle([1, 2, 3], random);
    const commonCountVal = counts[0];
    const oddCountVal = counts[1];
    const shapes = pickN(COUNT_SHAPES, optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: shapes[i],
      color: colors[i],
      count: commonCountVal,
      fill: 'solid',
    }));
    const oddItem = {
      shape: shapes[commonCount],
      color: colors[commonCount],
      count: oddCountVal,
      fill: 'solid',
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: `Diğer tüm kartlarda ${commonCountVal} adet şekil varken bu kartta ${oddCountVal} adet şekil vardır.`,
      random,
    });
  }

  if (ruleMode === 'different_rotation') {
    const dirShape = DIR_SHAPES[(geomSeq + normalizedLevel) % DIR_SHAPES.length];
    const rots = shuffle([0, 90, 180, 270], random);
    const commonRot = rots[0];
    const oddRot = rots[1];
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: dirShape,
      color: colors[i],
      rotation: commonRot,
      fill: 'solid',
    }));
    const oddItem = {
      shape: dirShape,
      color: colors[commonCount],
      rotation: oddRot,
      fill: 'solid',
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Renkler farklı olsa da diğer tüm şekiller aynı yöne bakmaktadır; yalnızca bu şekil farklı yöne dönüktür.',
      random,
    });
  }

  // MEB BİLSEM KURALI: Zihinsel Döndürme vs Ayna Yansıması (Kiral Şekiller)
  if (ruleMode === 'different_mirror') {
    const chiralShape = CHIRAL_SHAPES[(geomSeq + normalizedGrade) % CHIRAL_SHAPES.length];
    const baseRots = shuffle([0, 90, 180, 270], random);
    const colors = pickN(COLORS, optionCount, random);
    const commonFlip = geomSeq % 2 === 0 ? false : true;
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: chiralShape,
      color: colors[i],
      rotation: baseRots[i % 4],
      flipX: commonFlip,
      flipY: false,
      fill: 'solid',
    }));
    const oddItem = {
      shape: chiralShape,
      color: colors[commonCount],
      rotation: baseRots[0],
      flipX: !commonFlip,
      flipY: false,
      fill: 'solid',
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm şekiller yalnızca döndürülerek birbirinin üzerine oturabilir; bu şekil ise ayna yansıması (ters çevrilmiş) olduğu için farklıdır.',
      random,
    });
  }

  // MEB BİLSEM KURALI: 2x2 Dilim Sayısı Sınıflandırması
  if (ruleMode === 'quad_slice_count') {
    const commonSlicesCount = geomSeq % 2 === 0 ? 1 : 2;
    const oddSlicesCount = commonSlicesCount === 1 ? 2 : 1;
    const colors = pickN(COLORS, optionCount, random);
    const singleSets = shuffle([[0], [1], [2], [3]], random);
    const pairSets = shuffle([[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3]], random);
    const commonPools = commonSlicesCount === 1 ? singleSets : pairSets;
    const oddPools = oddSlicesCount === 1 ? singleSets : pairSets;

    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      kind: 'quad',
      slices: commonPools[i],
      color: colors[i],
    }));
    const oddItem = {
      kind: 'quad',
      slices: oddPools[0],
      color: colors[commonCount],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: `Diğer tüm dairelerde tam ${commonSlicesCount} dilim boyalıyken bu dairede ${oddSlicesCount} dilim boyalıdır.`,
      random,
    });
  }

  // MEB BİLSEM KURALI: 2x2 Bitişik vs Çapraz (Karşılıklı) Dilimler
  if (ruleMode === 'quad_adjacent_vs_diag') {
    const colors = pickN(COLORS, optionCount, random);
    const adjPool = shuffle(QUAD_ADJACENT_PAIRS, random);
    const diagPool = shuffle(QUAD_DIAG_PAIRS, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      kind: 'quad',
      slices: adjPool[i],
      color: colors[i],
    }));
    const oddItem = {
      kind: 'quad',
      slices: diagPool[0],
      color: colors[commonCount],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm dairelerde boyalı 2 dilim yan yana (bitişik) dururken bu dairede boyalı dilimler birbirinin çaprazındadır.',
      random,
    });
  }

  // MEB BİLSEM KURALI: 3x3 Nokta Konumu (Köşe vs Kenar Ortası)
  if (ruleMode === 'dots_corner_vs_edge') {
    const cornersCommon = geomSeq % 2 === 0;
    const commonPositions = shuffle(cornersCommon ? DOT_CORNERS : DOT_EDGES, random);
    const oddPositions = shuffle(cornersCommon ? DOT_EDGES : DOT_CORNERS, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      kind: 'dots3x3',
      color: colors[i],
      dots: [{ idx: commonPositions[i], color: colors[i] }],
    }));
    const oddItem = {
      kind: 'dots3x3',
      color: colors[commonCount],
      dots: [{ idx: oddPositions[0], color: colors[commonCount] }],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: cornersCommon
        ? 'Diğer tüm kutularda renkli nokta bir köşede yer alırken bu kutuda kenar ortasındadır.'
        : 'Diğer tüm kutularda renkli nokta kenar ortasında yer alırken bu kutuda bir köşededir.',
      random,
    });
  }

  // YENİ MEB BİLSEM KURALI (2-4. Sınıf): 3x3 Doğrusal Hizalanma (Düz Sıra vs Kırık L-Konum)
  if (ruleMode === 'dots_collinear') {
    const colors = pickN(COLORS, optionCount, random);
    let commonLines;
    if (commonCount === 3) {
      // 4 şıkta ikincil yön çelişkisi olmaması için ya tüm 3 yatay satır ya da tüm 3 dikey sütun
      commonLines = shuffle(geomSeq % 2 === 0 ? DOT_ROWS : DOT_COLS, random);
    } else {
      // 5 şıkta tam 2 yatay + 2 dikey denge (2:2) -> tek fark doğrusal vs kırık!
      const twoRows = pickN(DOT_ROWS, 2, random);
      const twoCols = pickN(DOT_COLS, 2, random);
      commonLines = shuffle([...twoRows, ...twoCols], random);
    }
    const oddTriple = pickN(DOT_NON_COLLINEAR_TRIPLES, 1, random)[0];

    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      kind: 'dots3x3',
      color: colors[i],
      dots: commonLines[i].map((idx) => ({ idx, color: colors[i] })),
    }));
    const oddItem = {
      kind: 'dots3x3',
      color: colors[commonCount],
      dots: oddTriple.map((idx) => ({ idx, color: colors[commonCount] })),
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm kutularda 3 nokta tek bir düz çizgi üzerinde hizalanırken bu kutuda noktalar kırık bir biçimde dizilmiştir.',
      random,
    });
  }

  // YENİ MEB BİLSEM KURALI (3-4. Sınıf): Çizgi Deseninde Simetri vs Asimetri
  if (ruleMode === 'segment_symmetry') {
    const colors = pickN(COLORS, optionCount, random);
    const symPool = shuffle(SYMMETRIC_3SEG_SETS, random);
    const asymPool = shuffle(ASYMMETRIC_3SEG_SETS, random);

    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      kind: 'segments',
      segs: [...symPool[i]],
      color: colors[i],
    }));
    const oddItem = {
      kind: 'segments',
      segs: [...asymPool[0]],
      color: colors[commonCount],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Tüm desenlerde 3 çizgi vardır; ancak diğer tüm desenler simetrik (dengeli) iken bu desen simetrik değildir.',
      random,
    });
  }

  // YENİ MEB BİLSEM KURALI (3-4. Sınıf, 5 şık): Çift Özellik Eşleme Kuralı (Adet <-> Dolgu)
  if (ruleMode === 'dual_rule_pairing' && optionCount === 5) {
    const shapes = pickN(COUNT_SHAPES, optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const oneIsSolid = geomSeq % 2 === 0;
    const fillForOne = oneIsSolid ? 'solid' : 'outline';
    const fillForTwo = oneIsSolid ? 'outline' : 'solid';
    // 4 ortak kart: 2 adet (1, fillForOne) + 2 adet (2, fillForTwo) -> adet 2:2, dolgu 2:2
    const commonPairs = [
      { count: 1, fill: fillForOne },
      { count: 1, fill: fillForOne },
      { count: 2, fill: fillForTwo },
      { count: 2, fill: fillForTwo },
    ];
    // Tek bozan kart: (1, fillForTwo) veya (2, fillForOne) -> adet 3:2, dolgu 3:2, eşleme 4:1!
    const oddBreaksOne = randInt(2, random) === 0;
    const oddPair = oddBreaksOne
      ? { count: 1, fill: fillForTwo }
      : { count: 2, fill: fillForOne };

    const commonItems = commonPairs.map((pair, i) => ({
      shape: shapes[i],
      color: colors[i],
      count: pair.count,
      fill: pair.fill,
    }));
    const oddItem = {
      shape: shapes[4],
      color: colors[4],
      count: oddPair.count,
      fill: oddPair.fill,
    };

    const explanation = oneIsSolid
      ? 'Diğer tüm kartlarda 1 şekil içi dolu, 2 şekil içi boş çizilmiştir; yalnızca bu kart bu ikili kuralı bozar.'
      : 'Diğer tüm kartlarda 1 şekil içi boş, 2 şekil içi dolu çizilmiştir; yalnızca bu kart bu ikili kuralı bozar.';

    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation,
      random,
    });
  }

  if (ruleMode === 'different_inner_shape') {
    const [commonInner, oddInner] = pickN(NON_OUTER_INNER_SHAPES, 2, random);
    const outerPool = pickN(OUTER_SHAPES, optionCount, random);
    const innerColor = COLORS[(geomSeq + normalizedGrade) % COLORS.length];
    const outerColors = pickN(COLORS.filter((c) => c !== innerColor), optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: outerPool[i],
      color: outerColors[i],
      innerShape: commonInner,
      innerColor,
    }));
    const oddItem = {
      shape: outerPool[commonCount],
      color: outerColors[commonCount],
      innerShape: oddInner,
      innerColor,
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Dış şekiller ve renkler farklı olsa da diğer tüm seçeneklerin ortasındaki iç şekil aynıdır; yalnızca bu seçenekte farklıdır.',
      random,
    });
  }

  if (ruleMode === 'same_outer_inner') {
    const bases = shuffle(OUTER_SHAPES, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => {
      const sh = bases[i];
      return {
        shape: sh,
        color: colors[i],
        innerShape: sh,
        innerColor: differentColor(colors[i], 2),
      };
    });
    const oddOuter = bases[commonCount];
    const oddInner = bases[0];
    const oddItem = {
      shape: oddOuter,
      color: colors[commonCount],
      innerShape: oddInner,
      innerColor: differentColor(colors[commonCount], 2),
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm seçeneklerde içteki şekil dıştaki şekille aynıdır; bu seçenekte ise iç ve dış şekil birbirinden farklıdır.',
      random,
    });
  }

  if (ruleMode === 'different_inner_color') {
    const colors = pickN(COLORS, optionCount, random);
    const outerPool = pickN(OUTER_SHAPES, optionCount, random);
    const pickNonMatchingInner = (outer, usedSet) => {
      const candidates = shuffle(INNER_SHAPES.filter((s) => s !== outer), random);
      return candidates.find((s) => !usedSet.has(s)) || candidates[0];
    };
    const usedInners = new Set();
    const commonItems = Array.from({ length: commonCount }, (_, i) => {
      const inner = pickNonMatchingInner(outerPool[i], usedInners);
      usedInners.add(inner);
      return {
        shape: outerPool[i],
        color: colors[i],
        innerShape: inner,
        innerColor: colors[i],
      };
    });
    const oddInner = pickNonMatchingInner(outerPool[commonCount], usedInners);
    const oddItem = {
      shape: outerPool[commonCount],
      color: colors[commonCount],
      innerShape: oddInner,
      innerColor: differentColor(colors[commonCount], 2),
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      explanation: 'Diğer tüm seçeneklerde iç şekil ile dış çerçeve aynı renktedir; yalnızca bu seçenekte iç şekil farklı renktedir.',
      random,
    });
  }

  // different_segment_count
  const commonSegCount = normalizedLevel >= 5 ? 4 : 3;
  const oddSegCount = commonSegCount === 4 ? 3 : 4;
  const usedKeys = new Set();
  const makeUniqueSegs = (segCount) => {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const segs = pickN(SEGMENTS, segCount, random).sort();
      const key = segs.join('|');
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        return segs;
      }
    }
    const fallbackPool = SEGMENTS.slice(0, segCount);
    usedKeys.add(fallbackPool.join('|'));
    return fallbackPool;
  };
  const colors = pickN(COLORS, optionCount, random);
  const commonItems = Array.from({ length: commonCount }, (_, i) => ({
    kind: 'segments',
    segs: makeUniqueSegs(commonSegCount),
    color: colors[i],
  }));
  const oddItem = {
    kind: 'segments',
    segs: makeUniqueSegs(oddSegCount),
    color: colors[commonCount],
  };
  return finalizeOddOneOut({
    grade: normalizedGrade,
    level: normalizedLevel,
    index,
    ruleMode: 'different_segment_count',
    commonItems,
    oddItem,
    explanation: `Diğer tüm desenler tam ${commonSegCount} çizgiden oluşurken bu desende ${oddSegCount} çizgi vardır.`,
    random,
  });
}

// Sonsuz döngüye karşı deterministik güvenli yedek soru (en kötü durumda bile kusursuz soru üretir)
function buildSafeFallbackQuestion(normalizedGrade, normalizedLevel, index, optionCount, random) {
  const commonCount = optionCount - 1;
  const commonShape = SHAPES[index % SHAPES.length];
  const oddShape = SHAPES[(index + 1) % SHAPES.length];
  const commonItems = Array.from({ length: commonCount }, (_, i) => ({
    shape: commonShape,
    color: COLORS[i % COLORS.length],
    fill: 'solid',
  }));
  const oddItem = {
    shape: oddShape,
    color: COLORS[commonCount % COLORS.length],
    fill: 'solid',
  };
  return finalizeOddOneOut({
    grade: normalizedGrade,
    level: normalizedLevel,
    index,
    ruleMode: 'different_shape',
    commonItems,
    oddItem,
    explanation: 'Diğer tüm seçenekler aynı geometrik şekilden oluşurken bu seçenekteki şekil farklıdır.',
    random,
  });
}

export function generateVisualClassificationQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));

  // Okumasız resimli kavram sınıflama karması (1-2. sınıfta %50, 3-4. sınıfta %33)
  const usePictorial = normalizedGrade <= 2 ? index % 2 === 1 : index % 3 === 2;
  if (usePictorial) {
    return generatePictorialClassificationQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  // Geometrik soruların ardışık sırası: çift/tek index atlama hatasını önler, havuzdaki tüm kurallar eşit döner
  const geomSeq = normalizedGrade <= 2
    ? Math.floor(index / 2)
    : index - Math.floor((index + 1) / 3);

  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const gradeTable = normalizedGrade === 1
    ? GRADE_1_RULES
    : normalizedGrade === 2
      ? GRADE_2_RULES
      : GRADE_3_4_RULES;
  const rawPool = gradeTable[normalizedLevel] || gradeTable[1];
  // dual_rule_pairing yalnızca 5 şıklı (3-4. sınıf) düzende geçerlidir
  const pool = rawPool.filter((r) => r !== 'dual_rule_pairing' || optionCount === 5);

  let selectedRule = pool[(geomSeq + normalizedGrade) % pool.length];
  // Gerçek oyun oturumunda art arda aynı kural kalıbının gelmesini önle
  if (random === Math.random && pool.length > 1 && recentGeomRules.includes(selectedRule)) {
    const freshRule = pool.find((r) => !recentGeomRules.includes(r))
      || pool.find((r) => r !== recentGeomRules[recentGeomRules.length - 1]);
    if (freshRule) selectedRule = freshRule;
  }

  // Sınırlı yeniden deneme ve doğrulama döngüsü (kopya şık / boş görsel / kural ihlali koruması)
  for (let attempt = 0; attempt < MAX_VALIDATION_ATTEMPTS; attempt += 1) {
    const activeRule = attempt === 0
      ? selectedRule
      : pool[(pool.indexOf(selectedRule) + attempt) % pool.length];
    const candidate = buildRuleQuestion({
      normalizedGrade,
      normalizedLevel,
      index,
      geomSeq: geomSeq + attempt,
      optionCount,
      ruleMode: activeRule,
      random,
    });
    if (validateClassificationQuestion(candidate, optionCount)) {
      if (random === Math.random) {
        recentGeomRules.push(activeRule);
        if (recentGeomRules.length > 2) recentGeomRules.shift();
      }
      return candidate;
    }
  }

  return buildSafeFallbackQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
}
