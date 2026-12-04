import { generateCipherTour } from './cipherEngine';
import { generateMatrixQuestion } from './matrixEngine';
import { GRADE_RULES } from '../config/gradeRules';

export const TABLET_SIMULATION_COUNTS = [40, 49];
export const TABLET_SIMULATION_SECONDS_BY_GRADE = {
  1: 60,
  2: 55,
  3: 50,
  4: 45,
};
export const VISUAL_MEMORY_SECONDS_BY_GRADE = {
  1: 5,
  2: 5,
  3: 5,
  4: 4,
};
export const UNOFFICIAL_CUTOFF_REFERENCES = {
  1: 34,
  2: 39,
  3: 42,
};

const AREAS = ['matrix', 'cipher', 'memory'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function patternSignature(grid) {
  return JSON.stringify(grid);
}

function rotateGrid(grid, rotation) {
  const flat = grid.flat();
  const rotated = Array(9).fill(null);
  flat.forEach((cell, index) => {
    if (!cell) return;
    const row = Math.floor(index / 3);
    const column = index % 3;
    const target = rotation === 90
      ? column * 3 + (2 - row)
      : (2 - row) * 3 + (2 - column);
    rotated[target] = cell;
  });
  return [rotated.slice(0, 3), rotated.slice(3, 6), rotated.slice(6, 9)];
}

function recolorFirstTile(grid) {
  const copy = grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const firstTile = copy.flat().find(Boolean);
  firstTile.color = COLORS[(COLORS.indexOf(firstTile.color) + 1) % COLORS.length];
  return copy;
}

function changeFirstShape(grid) {
  const copy = grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const firstTile = copy.flat().find(Boolean);
  firstTile.shape = SHAPES[(SHAPES.indexOf(firstTile.shape) + 1) % SHAPES.length];
  return copy;
}

function moveFirstTile(grid) {
  const copy = grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const flat = copy.flat();
  const sourceIndex = flat.findIndex(Boolean);
  const targetIndex = flat.findIndex((cell) => !cell);
  if (targetIndex < 0) return recolorFirstTile(copy);
  flat[targetIndex] = flat[sourceIndex];
  flat[sourceIndex] = null;
  return [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)];
}

function makeMemoryOptions(answerGrid, optionCount) {
  const candidates = shuffle([
    rotateGrid(answerGrid, 90),
    rotateGrid(answerGrid, 180),
    recolorFirstTile(answerGrid),
    changeFirstShape(answerGrid),
    moveFirstTile(answerGrid),
  ]);
  const answerKey = patternSignature(answerGrid);
  const unique = new Set([answerKey]);
  const wrongGrids = [];

  for (const candidate of candidates) {
    const key = patternSignature(candidate);
    if (!unique.has(key)) {
      unique.add(key);
      wrongGrids.push(candidate);
    }
    if (wrongGrids.length === optionCount - 1) break;
  }

  const choices = shuffle([
    { grid: answerGrid, correct: true },
    ...wrongGrids.map((grid) => ({ grid, correct: false })),
  ]).slice(0, optionCount);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, index) => {
    const id = OPTION_IDS[index];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: { layout: 'grid', gridSize: 3, grid: choice.grid },
    };
  });

  return { options, correctOptionId };
}

export function generateVisualMemoryQuestion(grade, level) {
  const normalizedGrade = Number(grade);
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[normalizedGrade];
  if (!previewDurationSec) throw new RangeError('Sınıf düzeyi 1–4 arasında olmalıdır.');
  const optionCount = GRADE_RULES[normalizedGrade].optionsCount;

  const symbolCount = Math.min(8, normalizedGrade + 2 + Math.floor((normalizedLevel - 1) / 2));
  const positions = shuffle(Array.from({ length: 9 }, (_, index) => index)).slice(0, symbolCount);
  const flatGrid = Array(9).fill(null);
  positions.forEach((position, index) => {
    flatGrid[position] = {
      shape: SHAPES[(index + normalizedLevel) % SHAPES.length],
      color: COLORS[(index * 2 + normalizedGrade + normalizedLevel) % COLORS.length],
    };
  });
  const grid = [flatGrid.slice(0, 3), flatGrid.slice(3, 6), flatGrid.slice(6, 9)];
  const { options, correctOptionId } = makeMemoryOptions(grid, optionCount);

  return {
    id: `tablet_memory_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'memory',
    difficulty: normalizedLevel,
    level: normalizedLevel,
    promptText: 'Görsel deseni aklında tut ve aynı olan seçeneği bul.',
    visualData: { layout: 'grid', gridSize: 3, grid },
    options,
    correctOptionId,
    questionData: { previewDurationSec },
  };
}

export function generateTabletSimulationQuestions(grade, questionCount) {
  const normalizedGrade = Number(grade);
  if (!TABLET_SIMULATION_SECONDS_BY_GRADE[normalizedGrade]) {
    throw new RangeError('Sınıf düzeyi 1–4 arasında olmalıdır.');
  }
  if (!TABLET_SIMULATION_COUNTS.includes(questionCount)) {
    throw new RangeError('Soru sayısı 40 veya 49 olmalıdır.');
  }

  return Array.from({ length: questionCount }, (_, index) => {
    const level = Math.min(5, Math.floor((index * 5) / questionCount) + 1);
    const area = AREAS[index % AREAS.length];

    if (area === 'matrix') {
      return {
        ...generateMatrixQuestion(normalizedGrade, level),
        simulationLevel: level,
      };
    }
    if (area === 'cipher') {
      const cipherLevel = normalizedGrade === 1 ? Math.min(2, level) : level;
      return {
        ...generateCipherTour(normalizedGrade, cipherLevel, 1)[0],
        difficulty: level,
        simulationLevel: level,
        sourceLevel: cipherLevel,
      };
    }
    return {
      ...generateVisualMemoryQuestion(normalizedGrade, level),
      simulationLevel: level,
    };
  });
}
