import { GRADE_RULES } from '../config/gradeRules';

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
export const VISUAL_MEMORY_SECONDS_BY_GRADE = { 1: 5, 2: 5, 3: 5, 4: 4 };

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function gridFromFlat(flat) {
  return [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)];
}

function gridKey(grid) {
  return JSON.stringify(grid);
}

function makeGridOptions(answerGrid, optionCount, random) {
  const rotate = (grid, degrees) => {
    const flat = Array(9).fill(null);
    grid.flat().forEach((cell, index) => {
      if (!cell) return;
      const row = Math.floor(index / 3);
      const column = index % 3;
      const target = degrees === 90
        ? column * 3 + (2 - row)
        : (2 - row) * 3 + (2 - column);
      flat[target] = cell;
    });
    return gridFromFlat(flat);
  };
  const mutate = (change) => {
    const copy = answerGrid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
    change(copy);
    return copy;
  };
  const candidates = shuffle([
    rotate(answerGrid, 90),
    rotate(answerGrid, 180),
    mutate((grid) => {
      const cell = grid.flat().find(Boolean);
      cell.color = COLORS[(COLORS.indexOf(cell.color) + 1) % COLORS.length];
    }),
    mutate((grid) => {
      const cell = grid.flat().find(Boolean);
      cell.shape = SHAPES[(SHAPES.indexOf(cell.shape) + 1) % SHAPES.length];
    }),
    (() => {
      const flat = answerGrid.flat();
      const from = flat.findIndex(Boolean);
      const to = flat.findIndex((cell) => !cell);
      if (to >= 0) [flat[from], flat[to]] = [flat[to], flat[from]];
      return gridFromFlat(flat);
    })(),
  ], random);
  const used = new Set([gridKey(answerGrid)]);
  const wrong = [];
  for (const grid of candidates) {
    const key = gridKey(grid);
    if (!used.has(key)) {
      used.add(key);
      wrong.push(grid);
    }
    if (wrong.length === optionCount - 1) break;
  }
  const choices = shuffle([
    { grid: answerGrid, correct: true },
    ...wrong.map((grid) => ({ grid, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, index) => {
    const id = OPTION_IDS[index];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: { layout: 'grid', gridSize: 3, grid: choice.grid } };
  });
  return { options, correctOptionId };
}

function makeSequenceOptions(sequence, optionCount, random) {
  const rotate = (source, amount) => source.map((_, index) => source[(index + amount) % source.length]);
  const candidates = [
    rotate(sequence, 1),
    rotate(sequence, Math.max(1, Math.floor(sequence.length / 2))),
    [...sequence].reverse(),
    sequence.map((item, index) => index === 0 ? { ...item, color: COLORS[(COLORS.indexOf(item.color) + 1) % COLORS.length] } : item),
    sequence.length > 1
      ? [sequence[1], sequence[0], ...sequence.slice(2)]
      : rotate(sequence, 1),
  ];
  const keyOf = (items) => JSON.stringify(items);
  const used = new Set([keyOf(sequence)]);
  const wrong = [];
  for (const candidate of candidates) {
    const key = keyOf(candidate);
    if (!used.has(key)) {
      used.add(key);
      wrong.push(candidate);
    }
    if (wrong.length === optionCount - 1) break;
  }
  const choices = shuffle([
    { sequence, correct: true },
    ...wrong.map((item) => ({ sequence: item, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, index) => {
    const id = OPTION_IDS[index];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: { layout: 'sequence', sequence: choice.sequence } };
  });
  return { options, correctOptionId };
}

function makePositionOptions(answerIndex, optionCount, random) {
  const positions = shuffle(Array.from({ length: 9 }, (_, index) => index), random)
    .slice(0, optionCount);
  if (!positions.includes(answerIndex)) positions[0] = answerIndex;
  const choices = shuffle(positions, random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((position, index) => {
    const id = OPTION_IDS[index];
    if (position === answerIndex) correctOptionId = id;
    return { id, visualData: { kind: 'grid_marker', gridSize: 3, cell: position } };
  });
  return { options, correctOptionId };
}

function makeShapePositionQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const occupiedCount = Math.min(8, grade + 2 + Math.floor((level - 1) / 2));
  const positions = shuffle(Array.from({ length: 9 }, (_, position) => position), random)
    .slice(0, occupiedCount);
  const flat = Array(9).fill(null);
  positions.forEach((position, cellIndex) => {
    flat[position] = {
      shape: SHAPES[(cellIndex + level + index) % SHAPES.length],
      color: COLORS[(cellIndex * 2 + grade + level + index) % COLORS.length],
    };
  });
  const grid = gridFromFlat(flat);
  const { options, correctOptionId } = makeGridOptions(grid, optionCount, random);
  return {
    promptText: 'Deseni aklında tut. Birazdan aynısını seçeceksin.',
    voiceText: 'Desene dikkatlice bak ve aklında tut.',
    visualData: { layout: 'grid', gridSize: 3, grid },
    options,
    correctOptionId,
    questionData: { mode: 'shape_position', previewDurationSec },
    explanation: 'Doğru seçenek şekilleri ve konumları gösterilen desenle aynı olan seçenektir.',
  };
}

function makeColorOrderQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const length = Math.min(6, grade + 2 + Math.floor((level - 1) / 2));
  const colorIndexes = shuffle(Array.from({ length: COLORS.length }, (_, item) => item), random).slice(0, length);
  const sequence = colorIndexes.map((colorIndex, itemIndex) => ({
    shape: SHAPES[(itemIndex + grade + index) % SHAPES.length],
    color: COLORS[colorIndex],
    scale: 'sm',
  }));
  const { options, correctOptionId } = makeSequenceOptions(sequence, optionCount, random);
  return {
    promptText: 'Renkli şekillerin sırasını aklında tut.',
    voiceText: 'Renkli şekillerin sırasına dikkatlice bak ve aklında tut.',
    visualData: { layout: 'sequence', sequence },
    options,
    correctOptionId,
    questionData: { mode: 'color_order', previewDurationSec },
    explanation: 'Doğru sıra, gösterilen renkli şekillerin sırasıyla aynıdır.',
  };
}

function makeChangedFrameQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const occupied = shuffle(Array.from({ length: 9 }, (_, cell) => cell), random).slice(0, 5);
  const beforeFlat = Array(9).fill(null);
  occupied.forEach((position, itemIndex) => {
    beforeFlat[position] = {
      shape: SHAPES[(itemIndex + index + grade) % SHAPES.length],
      color: COLORS[(itemIndex + level + index) % COLORS.length],
    };
  });
  const before = gridFromFlat(beforeFlat);
  const changedIndex = occupied[index % occupied.length];
  const changedCell = beforeFlat[changedIndex];
  const afterFlat = [...beforeFlat];
  afterFlat[changedIndex] = {
    shape: SHAPES[(SHAPES.indexOf(changedCell.shape) + 1) % SHAPES.length],
    color: COLORS[(COLORS.indexOf(changedCell.color) + 1) % COLORS.length],
  };
  const after = gridFromFlat(afterFlat);
  const { options, correctOptionId } = makePositionOptions(changedIndex, optionCount, random);
  return {
    promptText: 'İki desendeki değişen kareyi bul.',
    voiceText: 'İlk ve ikinci deseni karşılaştır. Değişen kareyi bul.',
    visualData: { layout: 'memory_change', before, after },
    options,
    correctOptionId,
    questionData: { mode: 'changed_frame', changedIndex, previewDurationSec },
    explanation: `Değişen kare ${Math.floor(changedIndex / 3) + 1}. satır, ${changedIndex % 3 + 1}. sütundadır.`,
  };
}

export function generateVisualMemoryQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[normalizedGrade];
  const optionCount = GRADE_RULES[normalizedGrade].optionsCount;
  const mode = (index + normalizedLevel - 1) % 3;
  const parts = mode === 0
    ? makeShapePositionQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
    : mode === 1
      ? makeColorOrderQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
      : makeChangedFrameQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random);

  return {
    id: `visual_memory_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'memory',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    ...parts,
  };
}
