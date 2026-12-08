import { GRADE_RULES } from '../config/gradeRules.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon', 'pentagon', 'cross', 'crescent'];
const DIR_SHAPES = ['arrow', 'triangle', 'crescent', 'semicircle'];
const INNER_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'cross'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const BASIC_FILLS = ['solid', 'outline', 'dotted'];
const ADVANCED_FILLS = ['solid', 'outline', 'dotted', 'striped', 'half'];
const CORNER_POSITIONS = ['tl', 'tr', 'bl', 'br'];
const FRAMES = ['solid', 'dashed', 'double'];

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
  const candidates = [answer - 1, answer + 1, answer - 2, answer + 2, answer + 3, answer - 3]
    .filter((n) => n >= 1 && n !== answer);
  const unique = [...new Set(candidates)];
  // Önce ±1 yakın çeldiricileri garanti et, ardından kalanları karıştır
  const near = unique.filter((n) => Math.abs(n - answer) === 1);
  const far = shuffle(unique.filter((n) => Math.abs(n - answer) > 1), random);
  const distractors = [...near, ...far].slice(0, optionCount - 1);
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
  const ansRow = Math.floor(answerCell / gridSize);
  const ansCol = answerCell % gridSize;

  // BİLSEM yakın-konum çeldiricileri: aynı satır/sütun ve komşu kareler öncelikli
  const adjacent = [];
  const sameRowOrCol = [];
  const others = [];
  for (let idx = 0; idx < total; idx += 1) {
    if (idx === answerCell) continue;
    const r = Math.floor(idx / gridSize);
    const c = idx % gridSize;
    const dr = Math.abs(r - ansRow);
    const dc = Math.abs(c - ansCol);
    if (dr <= 1 && dc <= 1) {
      adjacent.push(idx);
    } else if (r === ansRow || c === ansCol) {
      sameRowOrCol.push(idx);
    } else {
      others.push(idx);
    }
  }

  const picked = [
    ...shuffle(adjacent, random),
    ...shuffle(sameRowOrCol, random),
    ...shuffle(others, random),
  ].slice(0, optionCount - 1);

  const all = shuffle([answerCell, ...picked], random);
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

function isSameCellTarget(cell, target) {
  return (
    cell?.shape === target.shape &&
    cell?.color === target.color &&
    (cell?.fill || 'solid') === (target.fill || 'solid') &&
    (cell?.rotation || 0) === (target.rotation || 0)
  );
}

// MOD 1: Sembol Arama / Hedef Sayma (WISC-IV Sembol Arama & BİLSEM Dikkat)
function makeCountTargetQuestion(grade, level, index, optionCount, random) {
  const gridSize = (grade === 1 && level <= 3) || (grade <= 2 && level <= 2) ? 3 : 4;
  const totalCells = gridSize * gridSize;
  const shapePool = grade === 1 && level <= 2 ? SHAPES.slice(0, 6) : level <= 2 ? SHAPES.slice(0, 7) : SHAPES;
  const fillPool = level >= 4 ? ADVANCED_FILLS : BASIC_FILLS;

  const targetShape = shapePool[(index + level + randInt(shapePool.length, random)) % shapePool.length];
  const targetColor = COLORS[(index + grade + randInt(COLORS.length, random)) % COLORS.length];
  const useFillRule = level >= 3;
  const targetFill = useFillRule ? fillPool[(index + level) % fillPool.length] : 'solid';
  const useRotationRule = (grade >= 2 && level >= 4) || (grade === 1 && level === 5);
  const targetRotation = useRotationRule && DIR_SHAPES.includes(targetShape)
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

  // L1-2'de dolgu/yön tuzağı eklenmez (yönergeyle %100 tutarlı); L3+'ta dolgu ve yön çeldiricileri açılır
  const distractorPool = [
    { ...target, color: COLORS[(COLORS.indexOf(targetColor) + 1) % COLORS.length] },
    { ...target, color: COLORS[(COLORS.indexOf(targetColor) + 2) % COLORS.length] },
    { ...target, shape: shapePool[(shapePool.indexOf(targetShape) + 1) % shapePool.length] },
    { ...target, shape: shapePool[(shapePool.indexOf(targetShape) + 2) % shapePool.length] },
    ...(useFillRule
      ? [{ ...target, fill: fillPool[(fillPool.indexOf(targetFill) + 1) % fillPool.length] }]
      : []),
    ...(useRotationRule && DIR_SHAPES.includes(targetShape)
      ? [
          { ...target, rotation: (targetRotation + 90) % 360 },
          { ...target, rotation: (targetRotation + 180) % 360 },
        ]
      : []),
  ].filter((cand) => !isSameCellTarget(cand, target));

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
  const promptText = useRotationRule && DIR_SHAPES.includes(targetShape)
    ? 'Yukarıdaki hedef şeklin (aynı şekil, renk, dolgu ve yönle) tabloda kaç tane olduğunu bul.'
    : useFillRule
      ? 'Yukarıdaki hedef şeklin (aynı şekil, renk ve dolguyla) tabloda kaç tane olduğunu bul.'
      : 'Yukarıdaki hedef şekilden tabloda tam kaç tane var?';

  return {
    id: `vatt_count_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_attention',
    grade,
    level,
    difficulty: level,
    ruleType: 'count_target',
    audioKey: 'prompt_count',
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
  const gridSize = grade === 1
    ? (level >= 5 ? 4 : 3)
    : level >= 4 || (grade >= 3 && level >= 3)
      ? 4
      : 3;
  const totalCells = gridSize * gridSize;
  const shapePool = grade === 1 && level <= 2 ? SHAPES.slice(0, 6) : level <= 2 ? SHAPES.slice(0, 7) : SHAPES;
  const baseFlat = Array.from({ length: totalCells }, (_, i) => {
    const sh = shapePool[(i + index + level) % shapePool.length];
    return {
      shape: sh,
      color: COLORS[(i * 2 + grade + index) % COLORS.length],
      fill: level >= 4 && i % 3 === 0 ? 'striped' : level >= 3 && i % 3 === 0 ? 'outline' : 'solid',
      rotation: grade >= 2 && level >= 4 && DIR_SHAPES.includes(sh) ? 90 * (i % 4) : 0,
    };
  });

  const diffCell = randInt(totalCells, random);
  const afterFlat = baseFlat.map((cell, i) => {
    if (i !== diffCell) return { ...cell };
    // 3-4. sınıf L4-5 yönlü şekilde 90° döndürme farkı (üst düzey görsel dikkat)
    if (grade >= 3 && level >= 4 && DIR_SHAPES.includes(cell.shape) && index % 2 === 1) {
      return {
        ...cell,
        rotation: ((cell.rotation || 0) + 90) % 360,
      };
    }
    if (level >= 4) {
      return {
        ...cell,
        fill: cell.fill === 'solid' ? 'half' : cell.fill === 'striped' ? 'dotted' : 'solid',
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
      shape: shapePool[(shapePool.indexOf(cell.shape) + 1) % shapePool.length],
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
    ruleType: 'spot_difference',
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

// MOD 3: GERÇEK MEB GÖRSEL DİKKAT — BİREBİR EŞİNİ BUL (Exact Visual Discrimination)
function makeExactMatchQuestion(grade, level, index, optionCount, random) {
  const shapePool = level >= 3
    ? [...DIR_SHAPES, 'hexagon', 'pentagon', 'star', 'diamond']
    : ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
  // exact_match kartında her zaman iç şekil olduğundan dotted merkez noktası iç şeklin altında kalır; belirgin dolgular kullanılır
  const fillPool = ['solid', 'outline', 'striped', 'half'];

  const outerShape = shapePool[(index + level + randInt(shapePool.length, random)) % shapePool.length];
  const colorIdx = (index + grade + randInt(COLORS.length, random)) % COLORS.length;
  const outerColor = COLORS[colorIdx];
  const innerColor = COLORS[(colorIdx + 2) % COLORS.length];
  const dotColor = COLORS[(colorIdx + 3) % COLORS.length];

  const fill = level >= 3 ? fillPool[randInt(fillPool.length, random)] : 'solid';
  const allowRotation = DIR_SHAPES.includes(outerShape) && (level >= 2 || grade >= 3);
  const rotation = allowRotation ? [0, 90, 180, 270][randInt(4, random)] : 0;
  const innerShape = INNER_SHAPES[(index + level + randInt(INNER_SHAPES.length, random)) % INNER_SHAPES.length];
  const cornerPos = CORNER_POSITIONS[randInt(CORNER_POSITIONS.length, random)];
  const outerFrame = level >= 4 ? FRAMES[randInt(FRAMES.length, random)] : 'solid';
  const hasCornerDot = level >= 2 || grade >= 2;

  const target = {
    kind: 'exact_match_card',
    shape: outerShape,
    color: outerColor,
    fill,
    rotation,
    innerShape,
    innerColor,
    cornerDot: hasCornerDot ? { position: cornerPos, color: dotColor } : null,
    outerFrame,
  };

  const otherColor = COLORS[(colorIdx + 1) % COLORS.length];
  const otherInnerColor = COLORS[(colorIdx + 4) % COLORS.length];
  const otherDotColor = COLORS[(colorIdx + 5) % COLORS.length];
  const otherInnerShape = INNER_SHAPES[(INNER_SHAPES.indexOf(innerShape) + 1) % INNER_SHAPES.length];
  const otherOuterShape = shapePool[(shapePool.indexOf(outerShape) + 1) % shapePool.length];
  const otherCornerPos = CORNER_POSITIONS[(CORNER_POSITIONS.indexOf(cornerPos) + 1) % CORNER_POSITIONS.length];
  const otherCornerPos2 = CORNER_POSITIONS[(CORNER_POSITIONS.indexOf(cornerPos) + 2) % CORNER_POSITIONS.length];
  const otherFill = fillPool[(fillPool.indexOf(fill) + 1) % fillPool.length];
  const otherFrame = FRAMES[(FRAMES.indexOf(outerFrame) + 1) % FRAMES.length];

  // Her çeldirici hedeften YALNIZCA TEK BİR İNCE DETAYLA ayrılır!
  const candidatePool = [];
  if (hasCornerDot) {
    candidatePool.push({ ...target, cornerDot: { position: otherCornerPos, color: dotColor } });
    candidatePool.push({ ...target, cornerDot: { position: cornerPos, color: otherDotColor } });
  }
  candidatePool.push({ ...target, innerShape: otherInnerShape });
  candidatePool.push({ ...target, innerColor: otherInnerColor });
  if (allowRotation) {
    candidatePool.push({ ...target, rotation: (rotation + 90) % 360 });
    candidatePool.push({ ...target, rotation: (rotation + 180) % 360 });
  }
  if (level >= 3) {
    candidatePool.push({ ...target, fill: otherFill });
  }
  if (level >= 4) {
    candidatePool.push({ ...target, outerFrame: otherFrame });
    if (hasCornerDot) {
      candidatePool.push({ ...target, cornerDot: { position: otherCornerPos2, color: dotColor } });
    }
  }
  candidatePool.push({ ...target, color: otherColor });
  candidatePool.push({ ...target, shape: otherOuterShape });

  const seen = new Set([JSON.stringify(target)]);
  const wrongItems = [];
  for (const cand of shuffle(candidatePool, random)) {
    const key = JSON.stringify(cand);
    if (!seen.has(key)) {
      seen.add(key);
      wrongItems.push(cand);
    }
    if (wrongItems.length >= optionCount - 1) break;
  }

  const choices = shuffle(
    [
      { visualData: target, correct: true },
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
    id: `vatt_exact_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_attention',
    grade,
    level,
    difficulty: level,
    ruleType: 'exact_match',
    promptText: 'Yukarıdaki hedef kartın her detayıyla birebir aynısı hangi seçenekte?',
    voiceText: hasCornerDot
      ? 'Yukarıdaki kartın iç şekline, yönüne, rengine ve köşe noktasına dikkat et. Birebir aynısını seç.'
      : 'Yukarıdaki kartın dış şekline, iç şekline ve renklerine dikkat et. Birebir aynısını seç.',
    explanation: hasCornerDot
      ? 'Doğru kart dış şekil, iç desen, renk, yön ve köşe noktası bakımından hedef kartla eksiksiz eşleşir; diğer şıkların her birinde küçük bir detay farklıdır.'
      : 'Doğru kart dış şekil, iç şekil ve renkler bakımından hedef kartla eksiksiz eşleşir; diğer şıkların her birinde bir detay farklıdır.',
    visualData: {
      layout: 'single',
      item: target,
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'exact_match',
      target,
    },
  };
}

export function validateVisualAttentionQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const optKeys = question.options.map((opt) => (
    opt.visualData !== undefined ? JSON.stringify(opt.visualData) : String(opt.value)
  ));
  if (new Set(optKeys).size !== optKeys.length) return false;

  const mode = question.questionData?.mode;
  if (mode === 'count_target') {
    const { target, grid } = question.visualData;
    if (!target || !Array.isArray(grid)) return false;
    const flat = grid.flat();
    const counted = flat.filter((cell) => isSameCellTarget(cell, target)).length;
    return counted === question.questionData.targetCount && Number(correctOpts[0].value) === counted;
  }

  if (mode === 'spot_difference') {
    const before = (question.visualData.before || []).flat();
    const after = (question.visualData.after || []).flat();
    if (before.length === 0 || before.length !== after.length) return false;
    let diffCount = 0;
    let diffIdx = -1;
    for (let i = 0; i < before.length; i += 1) {
      if (JSON.stringify(before[i]) !== JSON.stringify(after[i])) {
        diffCount += 1;
        diffIdx = i;
      }
    }
    return diffCount === 1 && diffIdx === question.questionData.diffCell && correctOpts[0].visualData?.cell === diffIdx;
  }

  if (mode === 'exact_match') {
    const targetKey = JSON.stringify(question.visualData.item);
    const matches = question.options.filter((opt) => JSON.stringify(opt.visualData) === targetKey);
    return matches.length === 1 && matches[0].id === question.correctOptionId;
  }

  return false;
}

export function generateVisualAttentionQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const mode = index % 3;

  const build = (offset) => {
    if (mode === 0) {
      return makeCountTargetQuestion(normalizedGrade, normalizedLevel, index + offset, optionCount, random);
    }
    if (mode === 1) {
      return makeSpotDifferenceQuestion(normalizedGrade, normalizedLevel, index + offset, optionCount, random);
    }
    return makeExactMatchQuestion(normalizedGrade, normalizedLevel, index + offset, optionCount, random);
  };

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = build(attempt);
    if (validateVisualAttentionQuestion(candidate, optionCount)) {
      return candidate;
    }
  }

  return makeCountTargetQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
}
