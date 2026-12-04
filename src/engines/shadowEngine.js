const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a'];
const BASE_CELLS_3 = [
  [0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1],
];
const BASE_CELLS_4 = [
  [0, 0], [0, 1], [1, 1], [1, 2], [2, 2],
  [2, 3], [3, 1], [3, 3],
];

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
  return cells.map((cell) => ({
    ...cell,
    row: cell.row - minRow,
    column: cell.column - minColumn,
  })).sort((a, b) => a.row - b.row || a.column - b.column);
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
  return normalize(cells);
}

function shapeKey(cells) {
  return cells.map(({ row, column }) => `${row},${column}`).join('|');
}

function colorCells(cells, silhouette = false, offset = 0) {
  return cells.map((cell, index) => ({
    ...cell,
    color: silhouette ? '#111827' : COLORS[(index + offset) % COLORS.length],
    symbol: silhouette ? null : ['circle', 'triangle', 'diamond'][index % 3],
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
  for (const cell of correctCells) {
    for (const [rowOffset, columnOffset] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const row = cell.row + rowOffset;
      const column = cell.column + columnOffset;
      if (row < 0 || column < 0 || row >= gridSize || column >= gridSize) continue;
      if (correctCells.some((item) => item.row === row && item.column === column)) continue;
      const altered = [...correctCells, { row, column }].sort((a, b) => a.row - b.row || a.column - b.column);
      const alteredKey = shapeKey(altered);
      if (alteredKey !== answerKey && !unique.has(alteredKey)) unique.set(alteredKey, altered);
      if (unique.size >= optionCount - 1) break;
    }
    if (unique.size >= optionCount - 1) break;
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
  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const gridSize = normalizedLevel >= 4 ? 4 : 3;
  const raw = gridSize === 3 ? BASE_CELLS_3 : BASE_CELLS_4;
  const shifted = raw.map(([row, column], cellIndex) => ({
    row,
    column,
    color: COLORS[(cellIndex + index) % COLORS.length],
    symbol: ['circle', 'triangle', 'diamond'][cellIndex % 3],
  }));
  const sourceCells = normalize(shifted);
  const mode = index % 2 === 0 ? 'shadow' : 'reflection';
  const axis = index % 4 < 2 ? 'vertical' : 'horizontal';
  const targetCells = mode === 'shadow'
    ? sourceCells
    : transform(sourceCells, axis === 'vertical' ? 'reflect_horizontal' : 'reflect_vertical');
  const { options, correctOptionId } = makeOptions(targetCells, gridSize, optionCount, random);
  const promptText = mode === 'shadow'
    ? 'Renkli şeklin tam siyah gölgesini bul.'
    : `Renkli şekli ${axis === 'vertical' ? 'dikey' : 'yatay'} eksene göre aynala.`;

  return {
    id: `shadow_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'shadow_reflection',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    promptText,
    voiceText: promptText,
    visualData: {
      kind: 'polyomino',
      gridSize,
      cells: sourceCells,
      silhouette: false,
    },
    options,
    correctOptionId,
    questionData: {
      mode,
      axis,
      sourceCells,
      answerCells: targetCells,
    },
    explanation: mode === 'shadow'
      ? 'Gölgenin dış sınırı, renkli parçaların oluşturduğu şekille aynıdır.'
      : `Yansıma ${axis === 'vertical' ? 'dikey' : 'yatay'} eksene göre alınır; şeklin parçaları eksene göre yer değiştirir.`,
  };
}
