import { GRADE_RULES } from '../config/gradeRules.js';
import { generatePictorialClassificationQuestion } from './pictorialEngine.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const DIR_SHAPES = ['arrow', 'triangle'];
const OUTER_SHAPES = ['circle', 'square', 'diamond'];
const INNER_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const FILLS = ['solid', 'outline', 'dotted'];
const SEGMENTS = ['top', 'right', 'bottom', 'left', 'diag1', 'diag2', 'midH', 'midV'];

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

function finalizeOddOneOut({
  grade,
  level,
  index,
  ruleMode,
  commonItems,
  oddItem,
  promptText,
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
    audioKey: 'prompt_odd',
    promptText,
    voiceText: promptText,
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

export function generateVisualClassificationQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));

  // Okumasız resimli kavram sınıflama karması (1-2. sınıfta %50, 3-4. sınıfta %33)
  const usePictorial = normalizedGrade <= 2 ? index % 2 === 1 : index % 3 === 2;
  if (usePictorial) {
    return generatePictorialClassificationQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const commonCount = optionCount - 1;

  // Level-gated rule pool (MEB BİLSEM Görsel Sınıflandırma / Farklı Olanı Bul)
  const rulesByLevel = {
    1: ['different_shape', 'different_fill', 'different_count'],
    2: ['different_shape', 'different_fill', 'different_count', 'different_rotation'],
    3: ['different_rotation', 'different_inner_shape', 'different_fill', 'different_count'],
    4: ['different_inner_shape', 'different_segment_count', 'different_rotation', 'same_outer_inner'],
    5: ['different_segment_count', 'same_outer_inner', 'different_inner_color', 'different_rotation'],
  };
  const pool = rulesByLevel[normalizedLevel] || rulesByLevel[1];
  const ruleMode = pool[(index + normalizedGrade) % pool.length];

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
      promptText: 'Diğerlerinden farklı olan şekli bul.',
      explanation: 'Diğer tüm seçenekler aynı geometrik şekilden oluşurken bu seçenekteki şekil farklıdır.',
      random,
    });
  }

  if (ruleMode === 'different_fill') {
    const [commonFill, oddFill] = pickN(FILLS, 2, random);
    const shapes = pickN(SHAPES, optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: shapes[i],
      color: colors[i],
      fill: commonFill,
    }));
    const oddItem = { shape: shapes[commonCount], color: colors[commonCount], fill: oddFill };
    const fillNames = { solid: 'içi dolu', outline: 'içi boş', dotted: 'ortası noktalı' };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      promptText: 'İç dolgu kuralına uymayan farklı şekli seç.',
      explanation: `Diğer tüm şekiller ${fillNames[commonFill]} iken doğru seçenek ${fillNames[oddFill]} olarak farklılaşır.`,
      random,
    });
  }

  if (ruleMode === 'different_count') {
    const counts = shuffle([1, 2, 3], random);
    const commonCountVal = counts[0];
    const oddCountVal = counts[1];
    const shapes = pickN(['circle', 'square', 'triangle', 'star', 'diamond'], optionCount, random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: shapes[i],
      color: colors[i],
      count: commonCountVal,
    }));
    const oddItem = {
      shape: shapes[commonCount],
      color: colors[commonCount],
      count: oddCountVal,
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      promptText: 'Adet kuralını bozan farklı seçeneği bul.',
      explanation: `Diğer tüm kartlarda ${commonCountVal} adet şekil varken bu kartta ${oddCountVal} adet şekil vardır.`,
      random,
    });
  }

  if (ruleMode === 'different_rotation') {
    const dirShape = DIR_SHAPES[(index + normalizedLevel) % DIR_SHAPES.length];
    const rots = shuffle([0, 90, 180, 270], random);
    const commonRot = rots[0];
    const oddRot = rots[1];
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: dirShape,
      color: colors[i],
      rotation: commonRot,
      fill: i % 2 === 0 ? 'solid' : 'outline',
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
      promptText: 'Yön bakımından diğerlerinden farklı olan şekli bul.',
      explanation: 'Renk ve dolgu değişse de diğer tüm şekiller aynı yöne bakmaktadır; yalnızca bu şekil farklı yöne dönüktür.',
      random,
    });
  }

  if (ruleMode === 'different_inner_shape') {
    const [commonInner, oddInner] = pickN(INNER_SHAPES, 2, random);
    const outerPool = shuffle([...OUTER_SHAPES, ...OUTER_SHAPES], random);
    const colors = pickN(COLORS, optionCount, random);
    const innerColor = COLORS[(index + 2) % COLORS.length];
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: outerPool[i],
      color: colors[i],
      innerShape: commonInner,
      innerColor,
    }));
    const oddItem = {
      shape: outerPool[commonCount],
      color: colors[commonCount],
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
      promptText: 'İçindeki şekil bakımından gruptan ayrılan seçeneği bul.',
      explanation: 'Dış şekiller ve renkler farklı olsa da diğer tüm seçeneklerin ortasındaki iç şekil aynıdır; yalnızca bu seçenekte farklıdır.',
      random,
    });
  }

  if (ruleMode === 'same_outer_inner') {
    // 3–4 tanesinde dış şekil ve iç şekil AYNI, 1 tanesinde FARKLI
    const bases = shuffle(['circle', 'square', 'diamond'], random);
    const colors = pickN(COLORS, optionCount, random);
    const commonItems = Array.from({ length: commonCount }, (_, i) => {
      const sh = bases[i % bases.length];
      return {
        shape: sh,
        color: colors[i],
        innerShape: sh,
        innerColor: COLORS[(i + 3) % COLORS.length],
      };
    });
    const oddOuter = bases[0];
    const oddInner = bases[1];
    const oddItem = {
      shape: oddOuter,
      color: colors[commonCount],
      innerShape: oddInner,
      innerColor: COLORS[(commonCount + 3) % COLORS.length],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      promptText: 'İç–dış şekil ilişkisine göre farklı olan seçeneği bul.',
      explanation: 'Diğer tüm seçeneklerde içteki şekil dıştaki şekille aynıdır; bu seçenekte ise iç ve dış şekil birbirinden farklıdır.',
      random,
    });
  }

  if (ruleMode === 'different_inner_color') {
    const colors = pickN(COLORS, optionCount, random);
    const outerPool = shuffle([...OUTER_SHAPES, ...OUTER_SHAPES], random);
    const innerPool = pickN(INNER_SHAPES, optionCount, random);
    // Diğerlerinde dış renk = iç renk, farklı olanda dış renk != iç renk
    const commonItems = Array.from({ length: commonCount }, (_, i) => ({
      shape: outerPool[i],
      color: colors[i],
      innerShape: innerPool[i],
      innerColor: colors[i],
    }));
    const oddItem = {
      shape: outerPool[commonCount],
      color: colors[commonCount],
      innerShape: innerPool[commonCount],
      innerColor: colors[0],
    };
    return finalizeOddOneOut({
      grade: normalizedGrade,
      level: normalizedLevel,
      index,
      ruleMode,
      commonItems,
      oddItem,
      promptText: 'İç ve dış renk uyumunu bozan farklı seçeneği bul.',
      explanation: 'Diğer tüm seçeneklerde iç şekil ile dış çerçeve aynı renktedir; yalnızca bu seçenekte iç şekil farklı renktedir.',
      random,
    });
  }

  // different_segment_count: 3–4 tanesinde aynı sayıda çizgi (örn. 3 çizgi), 1 tanesinde farklı sayıda (örn. 4 çizgi)
  const commonSegCount = normalizedLevel >= 5 ? 4 : 3;
  const oddSegCount = commonSegCount === 4 ? 3 : 4;
  const usedKeys = new Set();
  const makeUniqueSegs = (segCount) => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const segs = pickN(SEGMENTS, segCount, random).sort();
      const key = segs.join('|');
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        return segs;
      }
    }
    return SEGMENTS.slice(0, segCount);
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
    promptText: 'Çizgi sayısı kuralına uymayan farklı deseni bul.',
    explanation: `Diğer tüm desenler tam ${commonSegCount} çizgiden oluşurken bu desende ${oddSegCount} çizgi vardır.`,
    random,
  });
}
