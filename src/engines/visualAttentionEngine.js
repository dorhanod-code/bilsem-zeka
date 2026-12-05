import { GRADE_RULES } from '../config/gradeRules.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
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

function makeNumericOptions(answer, optionCount, random) {
  const candidates = [answer - 2, answer - 1, answer + 1, answer + 2, answer + 3]
    .filter((n) => n >= 1 && n !== answer);
  const distractors = shuffle([...new Set(candidates)], random).slice(0, optionCount - 1);
  const all = shuffle([answer, ...distractors], random);
  let correctOptionId = OPTION_IDS[0];
  const options = all.map((value, idx) => {
    const id = OPTION_IDS[idx];
    if (value === answer) correctOptionId = id;
    return { id, value };
  });
  return { options, correctOptionId };
}

function makeGridMarkerOptions(answerCell, gridSize, optionCount, random) {
  const total = gridSize * gridSize;
  const others = shuffle(
    Array.from({ length: total }, (_, i) => i).filter((i) => i !== answerCell),
    random
  ).slice(0, optionCount - 1);
  const all = shuffle([answerCell, ...others], random);
  let correctOptionId = OPTION_IDS[0];
  const options = all.map((cell, idx) => {
    const id = OPTION_IDS[idx];
    if (cell === answerCell) correctOptionId = id;
    return {
      id,
      visualData: { kind: 'grid_marker', gridSize, cell },
    };
  });
  return { options, correctOptionId };
}

// MOD 1: Sembol Arama / Hedef Sayma (WISC-IV Sembol Arama & BİLSEM Dikkat)
function makeCountTargetQuestion(grade, level, index, optionCount, random) {
  const gridSize = level >= 3 || grade >= 3 ? 4 : 3;
  const totalCells = gridSize * gridSize;
  const targetShape = SHAPES[(index + level) % SHAPES.length];
  const targetColor = COLORS[(index + grade) % COLORS.length];
  const targetFill = level >= 3 ? FILLS[(index + level) % FILLS.length] : 'solid';
  const targetRotation =
    level >= 4 && (targetShape === 'arrow' || targetShape === 'triangle')
      ? [0, 90, 180, 270][(index + grade) % 4]
      : 0;

  const target = {
    shape: targetShape,
    color: targetColor,
    fill: targetFill,
    rotation: targetRotation,
  };

  const minCount = gridSize === 3 ? 2 : 3;
  const maxCount = gridSize === 3 ? 5 : 7;
  const targetCount = minCount + randInt(maxCount - minCount + 1, random);

  const distractorPool = [
    { ...target, color: COLORS[(COLORS.indexOf(targetColor) + 1) % COLORS.length] },
    { ...target, color: COLORS[(COLORS.indexOf(targetColor) + 2) % COLORS.length] },
    { ...target, shape: SHAPES[(SHAPES.indexOf(targetShape) + 1) % SHAPES.length] },
    { ...target, shape: SHAPES[(SHAPES.indexOf(targetShape) + 2) % SHAPES.length] },
    { ...target, fill: FILLS[(FILLS.indexOf(targetFill) + 1) % FILLS.length] },
    ...(targetShape === 'arrow' || targetShape === 'triangle'
      ? [{ ...target, rotation: (targetRotation + 90) % 360 }, { ...target, rotation: (targetRotation + 180) % 360 }]
      : []),
  ];

  const flat = [
    ...Array.from({ length: targetCount }, () => ({ ...target })),
    ...Array.from({ length: totalCells - targetCount }, (_, i) => ({
      ...distractorPool[(i + randInt(distractorPool.length, random)) % distractorPool.length],
    })),
  ];
  const shuffledFlat = shuffle(flat, random);
  const grid = Array.from({ length: gridSize }, (_, r) =>
    shuffledFlat.slice(r * gridSize, (r + 1) * gridSize)
  );

  const { options, correctOptionId } = makeNumericOptions(targetCount, optionCount, random);
  const promptText =
    level >= 3
      ? 'Yukarıdaki hedef şeklin (aynı şekil, renk ve dolguyla) tabloda kaç tane olduğunu bul.'
      : 'Yukarıdaki hedef şekilden tabloda tam kaç tane var?';

  return {
    id: `vatt_count_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_attention',
    grade,
    level,
    difficulty: level,
    promptText,
    voiceText: promptText,
    explanation: `Tablo satır satır tarandığında hedef şekille birebir aynı olan toplam ${targetCount} kare bulunur.`,
    visualData: {
      layout: 'attention_search',
      target,
      gridSize,
      grid,
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'count_target',
      target,
      targetCount,
      gridSize,
    },
  };
}

// MOD 2: İki Tablo Arasındaki Tek Farkı Bul (Görsel Ayırt Etme)
function makeSpotDifferenceQuestion(grade, level, index, optionCount, random) {
  const gridSize = level >= 4 || (grade >= 3 && level >= 3) ? 4 : 3;
  const totalCells = gridSize * gridSize;
  const baseFlat = Array.from({ length: totalCells }, (_, i) => ({
    shape: SHAPES[(i + index + level) % SHAPES.length],
    color: COLORS[(i * 2 + grade + index) % COLORS.length],
    fill: level >= 3 && i % 3 === 0 ? 'outline' : 'solid',
    rotation: level >= 4 && (SHAPES[(i + index + level) % SHAPES.length] === 'arrow') ? 90 * (i % 4) : 0,
  }));

  const diffCell = randInt(totalCells, random);
  const afterFlat = baseFlat.map((cell, i) => {
    if (i !== diffCell) return { ...cell };
    if (level >= 4) {
      return {
        ...cell,
        fill: cell.fill === 'solid' ? 'dotted' : 'solid',
      };
    }
    if (level >= 2) {
      return {
        ...cell,
        color: COLORS[(COLORS.indexOf(cell.color) + 1) % COLORS.length],
      };
    }
    return {
      ...cell,
      shape: SHAPES[(SHAPES.indexOf(cell.shape) + 1) % SHAPES.length],
    };
  });

  const before = Array.from({ length: gridSize }, (_, r) =>
    baseFlat.slice(r * gridSize, (r + 1) * gridSize)
  );
  const after = Array.from({ length: gridSize }, (_, r) =>
    afterFlat.slice(r * gridSize, (r + 1) * gridSize)
  );

  const { options, correctOptionId } = makeGridMarkerOptions(diffCell, gridSize, optionCount, random);
  const diffRow = Math.floor(diffCell / gridSize) + 1;
  const diffCol = (diffCell % gridSize) + 1;

  return {
    id: `vatt_diff_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_attention',
    grade,
    level,
    difficulty: level,
    promptText: 'İki tabloyu dikkatlice karşılaştır. Farklı olan tek kare hangisidir?',
    voiceText: 'İki tabloyu karşılaştır ve farklı olan tek karenin yerini seç.',
    explanation: `İki tablo arasında yalnızca ${diffRow}. satır, ${diffCol}. sütundaki kare farklıdır.`,
    visualData: {
      layout: 'memory_change',
      gridSize,
      before,
      after,
      labels: ['Tablo 1', 'Tablo 2'],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'spot_difference',
      diffCell,
      gridSize,
    },
  };
}

// MOD 3: Görsel Akış / Adım Adım Tamamlama (Neden-Sonuç / Çizgi Büyüme Akışı)
function makeVisualProgressionQuestion(grade, level, index, optionCount, random) {
  const color = COLORS[(index + grade) % COLORS.length];
  const order = shuffle(SEGMENTS, random);
  const startCount = level >= 3 ? 2 : 1;
  const step = 1;
  const seqLength = 4;
  const blankIdx = level >= 4 ? 1 + (index % 2) : seqLength - 1;

  const fullSeq = Array.from({ length: seqLength }, (_, i) => ({
    kind: 'segments',
    segs: order.slice(0, startCount + i * step).sort(),
    color,
  }));
  const answer = fullSeq[blankIdx];
  const masked = fullSeq.map((item, i) => (i === blankIdx ? null : item));

  const usedKeys = new Set([answer.segs.join('|')]);
  const wrongItems = [];
  const tryAdd = (segs) => {
    const sorted = [...new Set(segs)].sort();
    const key = sorted.join('|');
    if (sorted.length > 0 && !usedKeys.has(key)) {
      usedKeys.add(key);
      wrongItems.push({ kind: 'segments', segs: sorted, color });
    }
  };

  // Yakın çeldiriciler: bir çizgi fazla, bir çizgi eksik veya yanlış çizgi eklenmiş
  tryAdd(order.slice(0, answer.segs.length + 1));
  if (answer.segs.length > 1) tryAdd(order.slice(0, answer.segs.length - 1));
  for (let shift = 1; shift < SEGMENTS.length && wrongItems.length < optionCount - 1; shift += 1) {
    const mutated = [...answer.segs.slice(0, -1), order[(answer.segs.length + shift) % SEGMENTS.length]];
    tryAdd(mutated);
  }

  const choices = shuffle(
    [
      { visualData: answer, correct: true },
      ...wrongItems.slice(0, optionCount - 1).map((visualData) => ({ visualData, correct: false })),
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
    id: `vatt_prog_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_attention',
    grade,
    level,
    difficulty: level,
    promptText: 'Görsel akışta her adımda şekle yeni bir çizgi ekleniyor. Boş kutuya hangisi gelmelidir?',
    voiceText: 'Görsel akışı takip et. Her adımda eklenen çizgiye göre boş kutuya hangi şekil gelmelidir?',
    explanation: `Her adımda önceki şekil korunarak 1 yeni çizgi eklenir; soru işareti olan kutuda toplam ${answer.segs.length} çizgi olmalıdır.`,
    visualData: {
      layout: 'sequence',
      sequence: masked,
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_progression',
      blankIdx,
      answer,
    },
  };
}

export function generateVisualAttentionQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  const mode = index % 3;
  if (mode === 0) {
    return makeCountTargetQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
  }
  if (mode === 1) {
    return makeSpotDifferenceQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
  }
  return makeVisualProgressionQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
}
