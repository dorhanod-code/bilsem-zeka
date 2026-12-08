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

function getAdjacentCells(cellIdx, gridSize = 3) {
  const row = Math.floor(cellIdx / gridSize);
  const col = cellIdx % gridSize;
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
        neighbors.push(nr * gridSize + nc);
      }
    }
  }
  return neighbors;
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
      flat[target] = { ...cell };
    });
    return gridFromFlat(flat);
  };

  const mutate = (change) => {
    const copy = answerGrid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
    change(copy);
    return copy;
  };

  const occupiedIndices = answerGrid
    .flat()
    .map((cell, idx) => (cell ? idx : -1))
    .filter((idx) => idx >= 0);

  const pickOccupied = (offset = 0) => occupiedIndices[offset % occupiedIndices.length];

  // 1 kare komşuya kaydırma (en güçlü BİLSEM uzamsal bellek yakın çeldiricisi)
  const slideOneStep = () => {
    const flat = answerGrid.flat().map((c) => (c ? { ...c } : null));
    for (const from of shuffle(occupiedIndices, random)) {
      const emptyNeighbors = getAdjacentCells(from, 3).filter((n) => !flat[n]);
      if (emptyNeighbors.length > 0) {
        const to = emptyNeighbors[0];
        [flat[from], flat[to]] = [flat[to], flat[from]];
        return gridFromFlat(flat);
      }
    }
    const from = flat.findIndex(Boolean);
    const to = flat.findIndex((cell) => !cell);
    if (from >= 0 && to >= 0) [flat[from], flat[to]] = [flat[to], flat[from]];
    return gridFromFlat(flat);
  };

  const candidates = shuffle([
    slideOneStep(),
    mutate((grid) => {
      const flat = grid.flat();
      const idx = pickOccupied(Math.floor(random() * occupiedIndices.length));
      const cell = flat[idx];
      cell.color = COLORS[(COLORS.indexOf(cell.color) + 1) % COLORS.length];
    }),
    mutate((grid) => {
      const flat = grid.flat();
      const idx = pickOccupied(1 + Math.floor(random() * occupiedIndices.length));
      const cell = flat[idx];
      cell.shape = SHAPES[(SHAPES.indexOf(cell.shape) + 1) % SHAPES.length];
    }),
    rotate(answerGrid, 90),
    rotate(answerGrid, 180),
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

  let fallbackAttempt = 0;
  while (wrong.length < optionCount - 1 && fallbackAttempt < 30) {
    fallbackAttempt += 1;
    const alt = mutate((grid) => {
      const flat = grid.flat();
      const pickCellIdx = occupiedIndices[fallbackAttempt % occupiedIndices.length];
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
  const swapAt = (pos) => {
    const copy = sequence.map((item) => ({ ...item }));
    if (pos >= 0 && pos + 1 < copy.length) {
      [copy[pos], copy[pos + 1]] = [copy[pos + 1], copy[pos]];
    }
    return copy;
  };
  const rotate = (source, amount) => source.map((_, index) => ({ ...source[(index + amount) % source.length] }));

  // Önce komşu yer değişimi (BİLSEM sıralı bellek yakın çeldiricisi), ardından ters/kaydırma ve tek renk hatası
  const candidates = [
    swapAt(0),
    swapAt(Math.max(0, sequence.length - 2)),
    ...(sequence.length >= 4 ? [swapAt(1)] : []),
    [...sequence].reverse().map((item) => ({ ...item })),
    rotate(sequence, 1),
    sequence.map((item, index) => (
      index === sequence.length - 1
        ? { ...item, color: COLORS[(COLORS.indexOf(item.color) + 1) % COLORS.length] }
        : { ...item }
    )),
  ];

  const keyOf = (items) => JSON.stringify(items);
  const used = new Set([keyOf(sequence)]);
  const wrong = [];
  for (const candidate of shuffle(candidates, random)) {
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
    const alt = sequence.map((item, idx) => (
      idx === pos
        ? {
            ...item,
            color: COLORS[(COLORS.indexOf(item.color) + 1 + Math.floor(seqFallback / sequence.length)) % COLORS.length],
          }
        : { ...item }
    ));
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

function makePositionOptions(answerIndex, optionCount, random, preferredPool = []) {
  // Komşu ve dolu kareleri önceleyerek gerçek BİLSEM yakın-konum çeldiricileri üret
  const neighbors = shuffle(getAdjacentCells(answerIndex, 3), random);
  const preferred = shuffle(preferredPool.filter((idx) => idx !== answerIndex), random);
  const rest = shuffle(Array.from({ length: 9 }, (_, i) => i).filter((i) => i !== answerIndex), random);

  const used = new Set([answerIndex]);
  const distractors = [];
  for (const candidate of [...preferred.filter((c) => neighbors.includes(c)), ...neighbors, ...preferred, ...rest]) {
    if (!used.has(candidate)) {
      used.add(candidate);
      distractors.push(candidate);
    }
    if (distractors.length >= optionCount - 1) break;
  }

  const choices = shuffle([answerIndex, ...distractors], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((position, index) => {
    const id = OPTION_IDS[index];
    if (position === answerIndex) correctOptionId = id;
    return { id, visualData: { kind: 'grid_marker', gridSize: 3, cell: position } };
  });
  return { options, correctOptionId };
}

function makeShapePositionQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const occupiedCount = grade === 1
    ? (level <= 2 ? 3 : level <= 4 ? 4 : 5)
    : grade === 2
      ? (level <= 2 ? 4 : level <= 4 ? 5 : 6)
      : Math.min(7, grade + 2 + Math.floor((level - 1) / 2));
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
    ruleType: 'shape_position',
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
  // Mobil şık kutularında taşmayı önlemek ve sınıf merdivenini netleştirmek için maks. 5 öğe
  const length = grade === 1
    ? (level <= 3 ? 3 : 4)
    : grade === 2
      ? (level === 1 ? 3 : level <= 4 ? 4 : 5)
      : (level <= 2 ? 4 : 5);
  const colorIndexes = shuffle(Array.from({ length: COLORS.length }, (_, item) => item), random).slice(0, length);
  const shapeIndexes = shuffle(Array.from({ length: SHAPES.length }, (_, item) => item), random).slice(0, length);
  const sequence = colorIndexes.map((colorIndex, itemIndex) => ({
    shape: SHAPES[shapeIndexes[itemIndex]],
    color: COLORS[colorIndex],
    scale: 'sm',
  }));
  const { options, correctOptionId } = makeSequenceOptions(sequence, optionCount, random);
  return {
    ruleType: 'color_order',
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
  const occupiedCount = grade === 1
    ? (level <= 2 ? 3 : 4)
    : grade === 2
      ? (level <= 2 ? 4 : 5)
      : (level <= 3 ? 5 : 6);
  const occupied = shuffle(Array.from({ length: 9 }, (_, cell) => cell), random).slice(0, occupiedCount);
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
  const afterFlat = beforeFlat.map((cell) => (cell ? { ...cell } : null));

  // 1. Sınıf ve L1-2: şekil+renk birlikte değişir (net kontrast); L3+: tek nitelik (renk veya şekil) incelikli değişim
  if (grade === 1 || level <= 2) {
    afterFlat[changedIndex] = {
      shape: SHAPES[(SHAPES.indexOf(changedCell.shape) + 1) % SHAPES.length],
      color: COLORS[(COLORS.indexOf(changedCell.color) + 1) % COLORS.length],
    };
  } else if ((index + level) % 2 === 0) {
    afterFlat[changedIndex] = {
      ...changedCell,
      color: COLORS[(COLORS.indexOf(changedCell.color) + 1) % COLORS.length],
    };
  } else {
    afterFlat[changedIndex] = {
      ...changedCell,
      shape: SHAPES[(SHAPES.indexOf(changedCell.shape) + 1) % SHAPES.length],
    };
  }

  const after = gridFromFlat(afterFlat);
  const { options, correctOptionId } = makePositionOptions(changedIndex, optionCount, random, occupied);
  return {
    ruleType: 'changed_frame',
    audioKey: 'prompt_memory_change',
    promptText: 'İlk deseni aklında tut. Birazdan değişen kareyi bulacaksın.',
    voiceText: 'İlk desene dikkatlice bak ve aklında tut. Birazdan değişen tek kareyi bulacaksın.',
    visualData: { layout: 'memory_change', before, after },
    options,
    correctOptionId,
    questionData: { mode: 'changed_frame', changedIndex, previewDurationSec },
    explanation: `Değişen kare ${Math.floor(changedIndex / 3) + 1}. satır, ${(changedIndex % 3) + 1}. sütundadır.`,
  };
}

function makeRecallPresentQuestion(grade, level, index, optionCount, previewDurationSec, random) {
  const groupSize = grade === 1
    ? (level <= 2 ? 3 : 4)
    : Math.min(5, grade + 2);
  const pickedShapes = shuffle(SHAPES, random).slice(0, groupSize);
  const pickedColors = shuffle(COLORS, random).slice(0, groupSize);
  const sequence = pickedShapes.map((shape, idx) => ({
    shape,
    color: pickedColors[idx],
    fill: grade >= 2 && level >= 4 && idx % 2 === 1 ? 'outline' : 'solid',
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
      return true;
    }
    return false;
  };

  // Gerçek BİLSEM şekil-renk eşleştirme (binding) çeldiricileri: hedef şeklini sızdırmaz!
  const otherItems = sequence.filter((item) => item.shape !== target.shape);
  const unseenShapes = SHAPES.filter((s) => !pickedShapes.includes(s));
  const unseenColors = COLORS.filter((c) => !pickedColors.includes(c));

  // 1) Gruptaki başka bir şekil + hedefin rengi (çapraz eşleştirme tuzağı)
  if (otherItems.length > 0) {
    tryAdd({ shape: otherItems[0].shape, color: target.color, fill: target.fill });
  }
  // 2) Hedefin şekli + gruptaki başka bir öğenin rengi (çapraz eşleştirme tuzağı)
  if (otherItems.length > 0) {
    tryAdd({ shape: target.shape, color: otherItems[otherItems.length - 1].color, fill: target.fill });
  }
  // 3) Gruptaki başka iki öğenin çapraz şekil+rengi veya görülmemiş şekil + grup rengi
  if (otherItems.length >= 2) {
    tryAdd({ shape: otherItems[1].shape, color: otherItems[0].color, fill: target.fill });
  } else if (unseenShapes.length > 0) {
    tryAdd({ shape: unseenShapes[0], color: target.color, fill: target.fill });
  }
  // 4) İleri seviyede dolgu değişimi veya görülmemiş renk/şekil karması
  if (distractors.length < optionCount - 1 && grade >= 2 && level >= 4) {
    tryAdd({ ...target, fill: target.fill === 'solid' ? 'outline' : 'solid' });
  }
  if (distractors.length < optionCount - 1 && unseenShapes.length > 0 && otherItems.length > 0) {
    tryAdd({ shape: unseenShapes[0], color: otherItems[0].color, fill: target.fill });
  }
  if (distractors.length < optionCount - 1 && unseenColors.length > 0) {
    tryAdd({ shape: otherItems[0]?.shape || target.shape, color: unseenColors[0], fill: target.fill });
  }

  for (const s of shuffle(SHAPES, random)) {
    for (const c of shuffle(COLORS, random)) {
      if (distractors.length >= optionCount - 1) break;
      tryAdd({ shape: s, color: c, fill: target.fill });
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
    ruleType: 'recall_present',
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
  const occupiedCount = grade === 1
    ? (level <= 2 ? 3 : 4)
    : Math.min(7, grade + 2 + Math.floor(level / 2));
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
  const { options, correctOptionId } = makePositionOptions(starCell, optionCount, random, positions);
  const row = Math.floor(starCell / 3) + 1;
  const col = (starCell % 3) + 1;

  return {
    ruleType: 'position_recall',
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

export function validateMemoryQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const optKeys = question.options.map((opt) => JSON.stringify(opt.visualData));
  if (new Set(optKeys).size !== optKeys.length) return false;

  const mode = question.questionData?.mode;
  if (mode === 'changed_frame') {
    const before = (question.visualData.before || []).flat();
    const after = (question.visualData.after || []).flat();
    if (before.length !== 9 || after.length !== 9) return false;
    let diffs = 0;
    let diffIdx = -1;
    for (let i = 0; i < 9; i += 1) {
      if (JSON.stringify(before[i]) !== JSON.stringify(after[i])) {
        diffs += 1;
        diffIdx = i;
      }
    }
    return diffs === 1 && correctOpts[0].visualData?.cell === diffIdx;
  }

  if (mode === 'recall_present') {
    const seq = question.visualData.sequence || [];
    const shownSet = new Set(seq.map((item) => `${item.shape}|${item.color}|${item.fill || 'solid'}`));
    const matchingOpts = question.options.filter((opt) => {
      const vd = opt.visualData;
      return shownSet.has(`${vd?.shape}|${vd?.color}|${vd?.fill || 'solid'}`);
    });
    return matchingOpts.length === 1 && matchingOpts[0].id === question.correctOptionId;
  }

  if (mode === 'color_order') {
    const seq = question.visualData.sequence || [];
    if (seq.length < 3 || seq.length > 5) return false;
    const seqKey = JSON.stringify(seq);
    const matches = question.options.filter((opt) => JSON.stringify(opt.visualData?.sequence) === seqKey);
    return matches.length === 1 && matches[0].id === question.correctOptionId;
  }

  if (mode === 'shape_position') {
    const gridStr = JSON.stringify(question.visualData.grid);
    const matches = question.options.filter((opt) => JSON.stringify(opt.visualData?.grid) === gridStr);
    return matches.length === 1 && matches[0].id === question.correctOptionId;
  }

  if (mode === 'position_recall') {
    const targetCell = question.questionData?.targetCell;
    const flat = (question.visualData.grid || []).flat();
    return flat[targetCell]?.shape === 'star' && correctOpts[0].visualData?.cell === targetCell;
  }

  return false;
}

export function generateVisualMemoryQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const baseSec = VISUAL_MEMORY_SECONDS_BY_GRADE[normalizedGrade] || 5;
  const previewDurationSec = Math.max(3, baseSec - (normalizedLevel >= 4 ? 1 : 0));
  const optionCount = GRADE_RULES[normalizedGrade].optionsCount;
  // 5 mod tam döngü: art arda aynı mod gelmez, her 5 soruda tüm 5 bellek becerisi dengeli gelir
  const mode = (index + normalizedLevel - 1) % 5;

  const buildByMode = (m, idxOffset) => (
    m === 0
      ? makeShapePositionQuestion(normalizedGrade, normalizedLevel, index + idxOffset, optionCount, previewDurationSec, random)
      : m === 1
        ? makeColorOrderQuestion(normalizedGrade, normalizedLevel, index + idxOffset, optionCount, previewDurationSec, random)
        : m === 2
          ? makeChangedFrameQuestion(normalizedGrade, normalizedLevel, index + idxOffset, optionCount, previewDurationSec, random)
          : m === 3
            ? makeRecallPresentQuestion(normalizedGrade, normalizedLevel, index + idxOffset, optionCount, previewDurationSec, random)
            : makeStarPositionQuestion(normalizedGrade, normalizedLevel, index + idxOffset, optionCount, previewDurationSec, random)
  );

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const parts = buildByMode(mode, attempt);
    const question = {
      id: `visual_memory_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
      category: 'memory',
      grade: normalizedGrade,
      difficulty: normalizedLevel,
      level: normalizedLevel,
      ...parts,
    };
    if (validateMemoryQuestion(question, optionCount)) {
      return question;
    }
  }

  // Güvenli deterministik yedek
  const fallbackParts = makeStarPositionQuestion(normalizedGrade, normalizedLevel, index, optionCount, previewDurationSec, random);
  return {
    id: `visual_memory_fb_${normalizedGrade}_${normalizedLevel}_${index}_${Date.now()}`,
    category: 'memory',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    ...fallbackParts,
  };
}
