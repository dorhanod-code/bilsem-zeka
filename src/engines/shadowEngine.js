import { generateSilhouetteShadowQuestion } from './pictorialEngine.js';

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

function makeOptions(correctCells, gridSize, optionCount, random) {
  const answerKey = shapeKey(correctCells);
  const modes = ['rotate_90', 'rotate_180', 'rotate_270', 'reflect_horizontal', 'reflect_vertical'];
  const unique = new Map();
  for (const mode of modes) {
    const cells = transform(correctCells, mode);
    const key = shapeKey(cells);
    if (key !== answerKey && !unique.has(key)) unique.set(key, cells);
  }
  // Yeterli çeldirici oluşmazsa tek hücre ekleme/çıkarma ile yakın çeldirici üret
  for (const cell of correctCells) {
    for (const [rowOffset, columnOffset] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const row = cell.row + rowOffset;
      const column = cell.column + columnOffset;
      if (row < 0 || column < 0 || row >= gridSize || column >= gridSize) continue;
      if (correctCells.some((item) => item.row === row && item.column === column)) continue;
      const altered = normalize([...correctCells, { row, column }]);
      const alteredKey = shapeKey(altered);
      if (alteredKey !== answerKey && !unique.has(alteredKey)) unique.set(alteredKey, altered);
      if (unique.size >= optionCount + 1) break;
    }
    if (unique.size >= optionCount + 1) break;
  }
  // Güvenlik ağı: tek hücre silerek benzersiz çeldirici ekle
  for (let removeIdx = 0; removeIdx < correctCells.length && unique.size < optionCount - 1; removeIdx += 1) {
    const reduced = normalize(correctCells.filter((_, idx) => idx !== removeIdx));
    const reducedKey = shapeKey(reduced);
    if (reducedKey !== answerKey && !unique.has(reducedKey)) unique.set(reducedKey, reduced);
  }

  const distractors = shuffle([...unique.values()], random).slice(0, optionCount - 1);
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

export function generateShadowReflectionQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));

  // Gerçekçi nesne silueti gölge sorularını gölge-yansıma akışına harmanla
  if (index % 4 === 0) {
    return generateSilhouetteShadowQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const gridSize = normalizedLevel >= 4 || (normalizedGrade >= 3 && normalizedLevel >= 3) ? 4 : 3;
  const pool = gridSize === 3 ? SHAPES_3X3 : SHAPES_4X4;

  const templateIdx = Math.floor(random() * pool.length + index + normalizedLevel) % pool.length;
  const baseRotation = BASE_ROTATIONS[Math.floor(random() * BASE_ROTATIONS.length + index) % BASE_ROTATIONS.length];
  const colorOffset = (index + normalizedLevel + normalizedGrade) % COLORS.length;

  const raw = pool[templateIdx].map(([row, column]) => ({ row, column }));
  const rotatedBase = transform(raw, baseRotation);
  const sourceCells = colorCells(rotatedBase, false, colorOffset);

  // Seviye 1: saf gölge eşleştirme; Seviye 2: gölge + dikey ayna (sağ-sol); Seviye 3+: dikey, yatay ve çift yansıma
  const mode = normalizedLevel === 1
    ? 'shadow'
    : index % 2 === 0
      ? 'shadow'
      : 'reflection';
  const useDouble = mode === 'reflection' && normalizedLevel >= 3 && (normalizedGrade >= 2 || normalizedLevel >= 4) && index % 4 === 3;
  const axis = normalizedLevel <= 2
    ? 'vertical'
    : useDouble
      ? 'double'
      : index % 4 < 2
        ? 'vertical'
        : 'horizontal';
  const targetCells = mode === 'shadow'
    ? sourceCells.map(({ row, column }) => ({ row, column }))
    : transform(
      sourceCells,
      axis === 'double'
        ? 'reflect_double'
        : axis === 'vertical'
          ? 'reflect_horizontal'
          : 'reflect_vertical'
    ).map(({ row, column }) => ({ row, column }));

  const { options, correctOptionId } = makeOptions(targetCells, gridSize, optionCount, random);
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
