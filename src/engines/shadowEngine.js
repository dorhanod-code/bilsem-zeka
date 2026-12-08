import { generateSilhouetteShadowQuestion, validateSilhouetteShadowQuestion } from './pictorialEngine.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const SYMBOLS = ['circle', 'triangle', 'diamond', 'star'];

// Her biri dikey/yatay eksende asimetrik olacak şekilde doğrulanmış 3x3 ve 4x4 şekil havuzu
const SHAPES_3X3 = [
  [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2]],
  [[0, 1], [0, 2], [1, 0], [1, 1], [2, 0]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [1, 2]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [2, 1]],
  [[0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1]],
];

const SHAPES_4X4 = [
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 1], [3, 3]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [2, 1], [3, 2], [2, 2]],
  [[0, 1], [0, 2], [1, 1], [1, 3], [2, 0], [2, 1], [2, 2], [3, 0]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [0, 2]],
  [[0, 2], [0, 3], [1, 1], [1, 2], [2, 0], [2, 1], [2, 3], [3, 0]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [2, 3], [3, 0], [3, 2]],
  [[0, 1], [1, 0], [1, 1], [1, 2], [2, 2], [3, 1], [3, 2], [3, 3]],
];

const BASE_ROTATIONS = ['identity', 'rotate_90', 'rotate_180', 'rotate_270'];

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function normalize(cells) {
  const minRow = Math.min(...cells.map((cell) => cell.row));
  const minColumn = Math.min(...cells.map((cell) => cell.column));
  return cells
    .map((cell) => ({
      ...cell,
      row: cell.row - minRow,
      column: cell.column - minColumn,
    }))
    .sort((a, b) => a.row - b.row || a.column - b.column);
}

function transform(cells, mode) {
  const maxRow = Math.max(...cells.map((cell) => cell.row));
  const maxColumn = Math.max(...cells.map((cell) => cell.column));
  if (mode === 'rotate_90') {
    return normalize(cells.map((cell) => ({ ...cell, row: cell.column, column: maxRow - cell.row })));
  }
  if (mode === 'rotate_180') {
    return normalize(cells.map((cell) => ({ ...cell, row: maxRow - cell.row, column: maxColumn - cell.column })));
  }
  if (mode === 'rotate_270') {
    return normalize(cells.map((cell) => ({ ...cell, row: maxColumn - cell.column, column: cell.row })));
  }
  if (mode === 'reflect_horizontal') {
    return normalize(cells.map((cell) => ({ ...cell, column: maxColumn - cell.column })));
  }
  if (mode === 'reflect_vertical') {
    return normalize(cells.map((cell) => ({ ...cell, row: maxRow - cell.row })));
  }
  if (mode === 'reflect_double') {
    return normalize(
      cells.map((cell) => ({
        ...cell,
        row: maxRow - cell.row,
        column: maxColumn - cell.column,
      }))
    );
  }
  return normalize(cells);
}

function shapeKey(cells) {
  return cells.map(({ row, column }) => `${row},${column}`).join('|');
}

function colorCells(cells, silhouette = false, offset = 0) {
  return cells.map((cell, index) => ({
    ...cell,
    color: silhouette ? '#111827' : COLORS[(index + offset) % COLORS.length],
    symbol: silhouette ? null : SYMBOLS[(index + offset) % SYMBOLS.length],
  }));
}

function makeOptions(correctCells, sourcePlainCells, mode, axis, gridSize, optionCount, random) {
  const answerKey = shapeKey(correctCells);
  const unique = new Map();

  const tryAdd = (cells) => {
    const norm = normalize(cells.map(({ row, column }) => ({ row, column })));
    const key = shapeKey(norm);
    if (norm.length > 0 && key !== answerKey && !unique.has(key)) {
      unique.set(key, norm);
    }
  };

  // BİLSEM yakın-çeldiricileri: yansımada önce yansıtılmamış orijinal şekil + yanlış eksen yansıması + 90°/270° döndürmeler
  if (mode === 'reflection') {
    tryAdd(sourcePlainCells); // #1 tuzak: yansıtmayı unutan öğrenci
    if (axis === 'vertical') {
      tryAdd(transform(sourcePlainCells, 'reflect_vertical')); // yanlış eksen (yatay)
      tryAdd(transform(sourcePlainCells, 'reflect_double'));
    } else if (axis === 'horizontal') {
      tryAdd(transform(sourcePlainCells, 'reflect_horizontal')); // yanlış eksen (dikey)
      tryAdd(transform(sourcePlainCells, 'reflect_double'));
    } else {
      tryAdd(transform(sourcePlainCells, 'reflect_horizontal'));
      tryAdd(transform(sourcePlainCells, 'reflect_vertical'));
    }
    tryAdd(transform(sourcePlainCells, 'rotate_90'));
    tryAdd(transform(sourcePlainCells, 'rotate_270'));
  } else {
    // Saf gölge: birebir aynı alana sahip döndürülmüş/aynalanmış tuzaklar öncelikli
    for (const m of shuffle(['reflect_horizontal', 'reflect_vertical', 'rotate_90', 'rotate_180', 'rotate_270'], random)) {
      tryAdd(transform(correctCells, m));
    }
  }

  // Yeterli çeldirici oluşmazsa tek hücre ekleme/çıkarma ile yakın çeldirici üret
  if (unique.size < optionCount - 1) {
    for (const cell of correctCells) {
      for (const [rowOffset, columnOffset] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const row = cell.row + rowOffset;
        const column = cell.column + columnOffset;
        if (row < 0 || column < 0 || row >= gridSize || column >= gridSize) continue;
        if (correctCells.some((item) => item.row === row && item.column === column)) continue;
        tryAdd([...correctCells, { row, column }]);
        if (unique.size >= optionCount) break;
      }
      if (unique.size >= optionCount) break;
    }
  }
  for (let removeIdx = 0; removeIdx < correctCells.length && unique.size < optionCount - 1; removeIdx += 1) {
    tryAdd(correctCells.filter((_, idx) => idx !== removeIdx));
  }

  // Öncelikli ilk 2 yakın çeldiriciyi koru, kalanları rastgele çeşitlendir
  const allCandidates = [...unique.values()];
  const distractors = mode === 'reflection'
    ? [...allCandidates.slice(0, Math.min(2, optionCount - 1)), ...shuffle(allCandidates.slice(2), random)].slice(0, optionCount - 1)
    : shuffle(allCandidates, random).slice(0, optionCount - 1);

  const choices = shuffle([
    { cells: correctCells, correct: true },
    ...distractors.map((cells) => ({ cells, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, index) => {
    const id = OPTION_IDS[index];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: {
        kind: 'polyomino',
        gridSize,
        silhouette: true,
        cells: colorCells(choice.cells, true),
      },
    };
  });
  return { options, correctOptionId };
}

export function validateShadowQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (question.questionData?.mode === 'silhouette_shadow') {
    return validateSilhouetteShadowQuestion(question, expectedOptionCount);
  }
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const optKeys = question.options.map((opt) => shapeKey(opt.visualData?.cells || []));
  if (optKeys.some((k) => !k) || new Set(optKeys).size !== optKeys.length) return false;

  const expectedKey = shapeKey(question.questionData?.answerCells || []);
  if (!expectedKey) return false;
  const matches = question.options.filter((opt) => shapeKey(opt.visualData?.cells || []) === expectedKey);
  return matches.length === 1 && matches[0].id === question.correctOptionId;
}

function buildPolyominoShadowQuestion(normalizedGrade, normalizedLevel, index, optionCount, random) {
  const gridSize = normalizedGrade === 1
    ? 3
    : normalizedGrade === 2
      ? (normalizedLevel >= 4 ? 4 : 3)
      : (normalizedLevel >= 2 ? 4 : 3);
  const pool = gridSize === 3 ? SHAPES_3X3 : SHAPES_4X4;

  const templateIdx = (Math.floor(random() * pool.length) + index + normalizedLevel) % pool.length;
  const baseRotation = BASE_ROTATIONS[(Math.floor(random() * BASE_ROTATIONS.length) + index) % BASE_ROTATIONS.length];
  const colorOffset = (index + normalizedLevel + normalizedGrade) % COLORS.length;

  const raw = pool[templateIdx].map(([row, column]) => ({ row, column }));
  const rotatedBase = transform(raw, baseRotation);
  const sourcePlainCells = rotatedBase.map(({ row, column }) => ({ row, column }));
  const sourceCells = colorCells(rotatedBase, false, colorOffset);

  // Sınıf merdiveni:
  // 1. Sınıf L1-2: saf gölge; 1. Sınıf L3-5: gölge + dikey ayna (çift ayna yok)
  // 2. Sınıf: L1-2 gölge + dikey ayna; L3-4 yatay ayna eklenir; L5 çift ayna
  // 3-4. Sınıf: L1 gölge + dikey; L2+ dikey/yatay; L3+ çift yansıma
  const allowReflection = normalizedGrade === 1 ? normalizedLevel >= 3 : normalizedLevel >= 2 || normalizedGrade >= 3;
  const mode = !allowReflection
    ? 'shadow'
    : index % 2 === 0
      ? 'shadow'
      : 'reflection';

  const allowHorizontal = normalizedGrade === 2 ? normalizedLevel >= 3 : normalizedGrade >= 3 && normalizedLevel >= 2;
  const allowDouble = normalizedGrade === 2 ? normalizedLevel >= 5 : normalizedGrade >= 3 && normalizedLevel >= 3;

  const axis = mode === 'shadow'
    ? null
    : allowDouble && index % 4 === 3
      ? 'double'
      : allowHorizontal && index % 4 === 1 && (index + normalizedLevel) % 2 === 1
        ? 'horizontal'
        : 'vertical';

  const targetCells = mode === 'shadow'
    ? sourcePlainCells
    : transform(
      sourcePlainCells,
      axis === 'double'
        ? 'reflect_double'
        : axis === 'vertical'
          ? 'reflect_horizontal'
          : 'reflect_vertical'
    ).map(({ row, column }) => ({ row, column }));

  // Yansıma sonucu orijinalle çakışan nadir durumları ele (validate yeniden üretir)
  const { options, correctOptionId } = makeOptions(
    targetCells,
    sourcePlainCells,
    mode,
    axis,
    gridSize,
    optionCount,
    random
  );

  const promptText = mode === 'shadow'
    ? 'Renkli şeklin tam siyah gölgesini bul.'
    : axis === 'double'
      ? 'Renkli şekli önce dikey, sonra yatay aynadan (çift yansıma) geçirince hangi görüntü oluşur?'
      : `Renkli şekli ${axis === 'vertical' ? 'dikey' : 'yatay'} ayna çizgisine göre yansıt.`;

  return {
    id: `shadow_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'shadow_reflection',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    ruleType: mode === 'shadow' ? 'shadow_polyomino' : `reflection_${axis}`,
    audioKey: mode === 'shadow'
      ? 'prompt_shadow'
      : axis === 'double'
        ? 'prompt_reflection_double'
        : 'prompt_reflection',
    promptText,
    voiceText: promptText,
    visualData: {
      kind: 'polyomino',
      gridSize,
      cells: sourceCells,
      silhouette: false,
      mirrorAxis: mode === 'reflection' ? axis : null,
    },
    options,
    correctOptionId,
    questionData: {
      mode,
      axis,
      templateIdx,
      sourceCells,
      answerCells: targetCells,
    },
    explanation: mode === 'shadow'
      ? 'Gölge, renkli şeklin dış sınırıyla birebir aynıdır; döndürülmemiş ve ters çevrilmemiş olan siyah silüeti seç.'
      : axis === 'double'
        ? 'Çift yansımada hem sağ-sol hem üst-alt tersine döner (şekil 180° dönmüş gibi görünür).'
        : axis === 'vertical'
          ? 'Dikey aynada sağ ve sol uçlar yer değiştirir; aynaya yakın kareler yine aynaya yakın kalır.'
          : 'Yatay aynada üst ve alt kısımlar ters döner; ayna çizgisine yakın kareler karşı tarafta da çizgiye yakın olur.',
  };
}

export function generateShadowReflectionQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = normalizedGrade <= 2 ? 4 : 5;

  // 1. Sınıf L1-2'de siluet gölge ↔ blok gölge dönüşümlü (sıfır ardışık tekrar); üst seviyelerde her 4 soruda bir nesne silueti
  const useSilhouette = normalizedGrade === 1 && normalizedLevel <= 2
    ? index % 2 === 0
    : index % 4 === 0;

  if (useSilhouette) {
    return generateSilhouetteShadowQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = buildPolyominoShadowQuestion(normalizedGrade, normalizedLevel, index + attempt * 2, optionCount, random);
    if (validateShadowQuestion(candidate, optionCount)) {
      return candidate;
    }
  }

  return buildPolyominoShadowQuestion(normalizedGrade, normalizedLevel, index, optionCount, random);
}
