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
  // Simetrik desenlerde eksik şık kalmaması için deterministik yedek mutasyonlar
  let fallbackAttempt = 0;
  while (wrong.length < optionCount - 1 && fallbackAttempt < 30) {
    fallbackAttempt += 1;
    const alt = mutate((grid) => {
      const flat = grid.flat();
      const occupiedIdx = flat.map((c, idx) => (c ? idx : -1)).filter((idx) => idx >= 0);
      const pickCellIdx = occupiedIdx[fallbackAttempt % occupiedIdx.length];
      const cell = flat[pickCellIdx];
      if (fallbackAttempt % 2 === 0) {
        cell.color = COLORS[(COLORS.indexOf(cell.color) + 1 + Math.floor(fallbackAttempt / 2)) % COLORS.length];
      } else {
        cell.shape = SHAPES[(SHAPES.indexOf(cell.shape) + 1 + Math.floor(fallbackAttempt / 2)) % SHAPES.length];
      }
    });
    const key = gridKey(alt);
    if (!used.has(key)) {
      used.add(key);
      wrong.push(alt);
    }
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
  let seqFallback = 0;
  while (wrong.length < optionCount - 1 && seqFallback < 25) {
    seqFallback += 1;
    const pos = seqFallback % sequence.length;
    const alt = sequence.map((item, idx) =>
      idx === pos
        ? {
            ...item,
            color: COLORS[(COLORS.indexOf(item.color) + 1 + Math.floor(seqFallback / sequence.length)) % COLORS.length],
          }
        : item
    );
    const key = keyOf(alt);
    if (!used.has(key)) {
      used.add(key);
      wrong.push(alt);
    }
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
    audioKey: 'prompt_memory',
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
    audioKey: 'prompt_memory_order',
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
    audioKey: 'prompt_memory_change',
    promptText: 'İlk deseni aklında tut. Birazdan değişen kareyi bulacaksın.',
    voiceText: 'İlk desene dikkatlice bak ve aklında tut. Birazdan değişen tek kareyi bulacaksın.',
    visualData: { layout: 'memory_change', before, after },
    options,
    correctOptionId,
    questionData: { mode: 'changed_frame', changedIndex, previewDurationSec },
    explanation: `Değişen kare ${Math.floor(changedIndex / 3) + 1}. satır, ${changedIndex % 3 + 1}. sütundadır.`,
  };
}

function makeRecallPresentQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const groupSize = Math.min(5, grade + 2);
  const pickedShapes = shuffle(SHAPES, random).slice(0, groupSize);
  const pickedColors = shuffle(COLORS, random).slice(0, groupSize);
  const sequence = pickedShapes.map((shape, idx) => ({
    shape,
    color: pickedColors[idx],
    fill: level >= 4 && idx % 2 === 1 ? 'outline' : 'solid',
  }));
  const target = sequence[(index + level) % sequence.length];
  const shownKeys = new Set(sequence.map((item) => `${item.shape}|${item.color}|${item.fill}`));
  const distractors = [];
  const usedKeys = new Set([`${target.shape}|${target.color}|${target.fill}`]);

  const tryAdd = (cand) => {
    const key = `${cand.shape}|${cand.color}|${cand.fill}`;
    if (!shownKeys.has(key) && !usedKeys.has(key)) {
      usedKeys.add(key);
      distractors.push(cand);
    }
  };

  // Aynı şeklin farklı rengi veya gruptaki rengin farklı şekli -> güçlü BİLSEM çeldiricisi
  for (const c of shuffle(COLORS, random)) {
    tryAdd({ ...target, color: c });
    if (distractors.length >= optionCount - 1) break;
  }
  for (const s of shuffle(SHAPES, random)) {
    for (const c of shuffle(COLORS, random)) {
      tryAdd({ shape: s, color: c, fill: target.fill });
      if (distractors.length >= optionCount - 1) break;
    }
    if (distractors.length >= optionCount - 1) break;
  }

  const choices = shuffle([
    { visualData: target, correct: true },
    ...distractors.slice(0, optionCount - 1).map((visualData) => ({ visualData, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, idx) => {
    const id = OPTION_IDS[idx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });

  return {
    audioKey: 'prompt_memory_recall',
    promptText: 'Gösterilen şekilleri renkleriyle birlikte aklında tut. Hangisi bu grupta vardı?',
    voiceText: 'Gösterilen şekilleri renkleriyle birlikte aklında tut. Az sonra hangisinin grupta olduğunu seçeceksin.',
    visualData: { layout: 'sequence', sequence },
    options,
    correctOptionId,
    questionData: { mode: 'recall_present', previewDurationSec, target },
    explanation: 'Doğru seçenek hem şekil hem renk bakımından az önce gösterilen grupta birebir yer alan şekildir.',
  };
}

function makeStarPositionQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const occupiedCount = Math.min(7, grade + 2 + Math.floor(level / 2));
  const positions = shuffle(Array.from({ length: 9 }, (_, pos) => pos), random).slice(0, occupiedCount);
  const starCell = positions[0];
  const otherShapes = SHAPES.filter((s) => s !== 'star');
  const flat = Array(9).fill(null);
  flat[starCell] = { shape: 'star', color: '#ea580c', fill: 'solid' };
  positions.slice(1).forEach((pos, idx) => {
    flat[pos] = {
      shape: otherShapes[(idx + index) % otherShapes.length],
      color: COLORS[(idx + grade + level) % COLORS.length],
      fill: 'solid',
    };
  });
  const grid = gridFromFlat(flat);
  const { options, correctOptionId } = makePositionOptions(starCell, optionCount, random);
  const row = Math.floor(starCell / 3) + 1;
  const col = (starCell % 3) + 1;

  return {
    audioKey: 'prompt_memory_position',
    promptText: 'Tablodaki turuncu yıldızın yerini aklında tut. Yıldız hangi karedeydi?',
    voiceText: 'Tablodaki turuncu yıldızın hangi karede olduğunu aklında tut.',
    visualData: { layout: 'grid', gridSize: 3, grid },
    options,
    correctOptionId,
    questionData: { mode: 'position_recall', previewDurationSec, targetCell: starCell },
    explanation: `Turuncu yıldız ${row}. satır, ${col}. sütundaki karede yer alıyordu.`,
  };
}

export function generateVisualMemoryQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const baseSec = VISUAL_MEMORY_SECONDS_BY_GRADE[normalizedGrade] || 5;
  const previewDurationSec = Math.max(3, baseSec - (normalizedLevel >= 4 ? 1 : 0));
  const optionCount = GRADE_RULES[normalizedGrade].optionsCount;
  const mode = index < 3 ? (index + normalizedLevel - 1) % 3 : index % 5;
  const parts = mode === 0
    ? makeShapePositionQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
    : mode === 1
      ? makeColorOrderQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
      : mode === 2
        ? makeChangedFrameQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
        : mode === 3
          ? makeRecallPresentQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random)
          : makeStarPositionQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random);

  return {
    id: `visual_memory_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'memory',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    ...parts,
  };
}
