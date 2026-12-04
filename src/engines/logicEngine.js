import { GRADE_RULES } from '../config/gradeRules';
import { generateAnalogyQuestion } from './analogyEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generateShadowReflectionQuestion } from './shadowEngine';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const CUBE_FACES = ['ön yüz', 'arka yüz', 'sol yüz', 'sağ yüz', 'üst yüz', 'alt yüz'];
const FOUNDATION_ANTONYM_PAIRS = [
  ['sıcak', 'soğuk'],
  ['büyük', 'küçük'],
  ['hızlı', 'yavaş'],
  ['gündüz', 'gece'],
  ['açık', 'kapalı'],
  ['kolay', 'zor'],
  ['yüksek', 'alçak'],
  ['uzun', 'kısa'],
  ['yakın', 'uzak'],
  ['ağır', 'hafif'],
  ['dolu', 'boş'],
  ['temiz', 'kirli'],
];
const STANDARD_ANTONYM_PAIRS = [
  ...FOUNDATION_ANTONYM_PAIRS.slice(0, 8),
  ['ıslak', 'kuru'],
  ['eski', 'yeni'],
  ['erken', 'geç'],
  ['az', 'çok'],
];
const ADVANCED_ANTONYM_PAIRS = [
  ['cömert', 'cimri'],
  ['cesur', 'korkak'],
  ['sabırlı', 'sabırsız'],
  ['düzenli', 'dağınık'],
  ['gürültülü', 'sessiz'],
  ['geniş', 'dar'],
  ['derin', 'sığ'],
  ['başlangıç', 'bitiş'],
  ['başarılı', 'başarısız'],
  ['nazik', 'kaba'],
  ['adil', 'haksız'],
  ['barış', 'savaş'],
];

function randomInt(max, random = Math.random) {
  return Math.floor(random() * max);
}

function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1, random);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getWordPairs(grade, difficulty) {
  const tier = grade <= 2
    ? (difficulty >= 4 ? 1 : 0)
    : (difficulty >= 3 ? 2 : 1);
  return [FOUNDATION_ANTONYM_PAIRS, STANDARD_ANTONYM_PAIRS, ADVANCED_ANTONYM_PAIRS][tier];
}

function makeOptions(answer, pool, optionCount, random) {
  const distinct = [...new Set([answer, ...pool.filter((value) => value !== answer)])];
  const selected = [answer, ...shuffle(distinct.filter((value) => value !== answer), random)
    .slice(0, optionCount - 1)];
  const options = shuffle(selected, random).map((value, index) => ({
    id: OPTION_IDS[index],
    value,
  }));
  return {
    options,
    correctOptionId: options.find((option) => option.value === answer).id,
  };
}

function getUnfoldedHolePattern(row, column) {
  return [
    [row, column],
    [row, 3 - column],
    [3 - row, column],
    [3 - row, 3 - column],
  ];
}

function getHolePatternKey(holes) {
  return holes.map(([row, column]) => `${row},${column}`).sort().join('|');
}

function makeMonotonicCubeStacks(random) {
  const stacks = [];
  for (let row = 0; row < 3; row += 1) {
    const heights = [];
    for (let column = 0; column < 3; column += 1) {
      const upperBound = Math.min(
        3,
        row > 0 ? stacks[row - 1][column] : 3,
        column > 0 ? heights[column - 1] : 3
      );
      heights.push(1 + randomInt(upperBound, random));
    }
    stacks.push(heights);
  }
  return stacks;
}

function makeCubeProjectionOptions(heights, optionCount, random) {
  const correct = heights.map((row) => Math.max(...row));
  const candidates = [];
  for (let column = 0; column < correct.length; column += 1) {
    for (const height of [1, 2, 3]) {
      if (height === correct[column]) continue;
      const candidate = [...correct];
      candidate[column] = height;
      candidates.push(candidate);
    }
  }
  const unique = new Map(
    shuffle(candidates, random).map((candidate) => [candidate.join(','), candidate])
  );
  const optionVisualData = {};
  const pool = [...unique.keys()].slice(0, optionCount - 1);
  pool.forEach((value) => {
    optionVisualData[value] = { kind: 'cube_projection', heights: value.split(',').map(Number) };
  });
  const answer = correct.join(',');
  optionVisualData[answer] = { kind: 'cube_projection', heights: correct };
  return { answer, pool, optionVisualData, correct };
}

function makePaperFoldOptions(cut, optionCount) {
  const patterns = [];
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      patterns.push(getUnfoldedHolePattern(row, column));
    }
  }
  const correct = getUnfoldedHolePattern(cut.row, cut.column);
  const correctKey = getHolePatternKey(correct);
  const distractors = patterns.filter((pattern) => getHolePatternKey(pattern) !== correctKey);
  if (optionCount > 4) {
    distractors.push([[0, 0], [1, 1], [2, 2], [3, 3]]);
  }
  const optionVisualData = {};
  const pool = distractors.slice(0, optionCount - 1).map((holes) => {
    const key = getHolePatternKey(holes);
    optionVisualData[key] = { kind: 'paper_holes', holes };
    return key;
  });
  const answer = correctKey;
  optionVisualData[answer] = { kind: 'paper_holes', holes: correct };
  return { answer, pool, optionVisualData, correct };
}

function transformCells(cells, mode) {
  const maxRow = Math.max(...cells.map(([row]) => row));
  const maxColumn = Math.max(...cells.map(([, column]) => column));
  const transformed = cells.map(([row, column]) => {
    if (mode === 'rotate_90') return [column, maxRow - row];
    if (mode === 'rotate_180') return [maxRow - row, maxColumn - column];
    if (mode === 'reflect_horizontal') return [row, maxColumn - column];
    return [maxRow - row, column];
  });
  const minRow = Math.min(...transformed.map(([row]) => row));
  const minColumn = Math.min(...transformed.map(([, column]) => column));
  return transformed
    .map(([row, column]) => [row - minRow, column - minColumn])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function cellsKey(cells) {
  return cells.map(([row, column]) => `${row},${column}`).join('|');
}

function makeTopViewQuestion(grade, level, index, optionCount, random) {
  const sourceCells = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]];
  const stacksFlat = Array(9).fill(0);
  sourceCells.forEach(([row, column]) => { stacksFlat[row * 3 + column] = 1; });
  const candidates = ['rotate_90', 'rotate_180', 'reflect_horizontal', 'reflect_vertical']
    .map((mode) => transformCells(sourceCells, mode))
    .filter((cells, candidateIndex, all) =>
      cellsKey(cells) !== cellsKey(sourceCells) &&
      all.findIndex((other) => cellsKey(other) === cellsKey(cells)) === candidateIndex
    );
  const candidateKeys = new Set([cellsKey(sourceCells), ...candidates.map(cellsKey)]);
  for (let row = 0; row < 3 && candidates.length < optionCount - 1; row += 1) {
    for (let column = 0; column < 3 && candidates.length < optionCount - 1; column += 1) {
      if (sourceCells.some(([sourceRow, sourceColumn]) => sourceRow === row && sourceColumn === column)) continue;
      const altered = [...sourceCells, [row, column]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const key = cellsKey(altered);
      if (!candidateKeys.has(key)) {
        candidateKeys.add(key);
        candidates.push(altered);
      }
    }
  }
  const choices = shuffle([
    { cells: sourceCells, correct: true },
    ...shuffle(candidates, random).slice(0, optionCount - 1).map((cells) => ({ cells, correct: false })),
  ], random);
  let correctOptionId = 'A';
  const options = choices.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: { kind: 'top_view', gridSize: 3, cells: choice.cells },
    };
  });
  return {
    id: `logic_spatial_top_${grade}_${level}_${index}_${Date.now()}`,
    category: 'spatial',
    grade,
    level,
    difficulty: level,
    promptText: 'Küp yığınına üstten bakınca hangi kareler dolu görünür?',
    voiceText: 'Küp yığınına tam üstten bak. Dolu karelerin görünüşünü seç.',
    explanation: 'Üstten görünüşte her sütunun en üstündeki küpün yeri görünür.',
    visualData: {
      kind: 'cube_stack',
      stacks: [stacksFlat.slice(0, 3), stacksFlat.slice(3, 6), stacksFlat.slice(6, 9)],
    },
    options,
    correctOptionId,
    questionData: { mode: 'cube_top_view', occupiedCells: sourceCells },
  };
}

function makeCubeNetQuestion(grade, level, index, optionCount, random) {
  const faces = [
    { id: 'A', row: 0, column: 1, color: '#2563eb', symbol: '●' },
    { id: 'B', row: 1, column: 0, color: '#dc2626', symbol: '▲' },
    { id: 'C', row: 1, column: 1, color: '#16a34a', symbol: '■' },
    { id: 'D', row: 1, column: 2, color: '#ea580c', symbol: '◆' },
    { id: 'E', row: 2, column: 1, color: '#9333ea', symbol: '★' },
    { id: 'F', row: 3, column: 1, color: '#0891b2', symbol: '✚' },
  ];
  const byId = Object.fromEntries(faces.map((face) => [face.id, face]));
  const choices = [
    { top: 'A', front: 'C', right: 'D', correct: true },
    { top: 'A', front: 'C', right: 'B' },
    { top: 'A', front: 'F', right: 'D' },
    { top: 'E', front: 'C', right: 'D' },
    { top: 'A', front: 'D', right: 'C' },
  ];
  const selected = shuffle([
    choices[0],
    ...shuffle(choices.slice(1), random).slice(0, optionCount - 1),
  ], random);
  let correctOptionId = 'A';
  const options = selected.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: {
        kind: 'cube_faces',
        top: byId[choice.top],
        front: byId[choice.front],
        right: byId[choice.right],
      },
    };
  });
  return {
    id: `logic_spatial_net_${grade}_${level}_${index}_${Date.now()}`,
    category: 'spatial',
    grade,
    level,
    difficulty: level,
    promptText: 'Küp açınımı katlanınca A üstte, C öndeyken sağ yüzde hangi işaret olur?',
    voiceText: 'A yüzü üstte ve C yüzü öndeyken, sağ yüzdeki işareti bul.',
    explanation: 'Açınım katlandığında B ile D, A ile E, C ile F karşılıklı yüzler olur.',
    visualData: { kind: 'cube_net', faces },
    options,
    correctOptionId,
    questionData: { mode: 'cube_net', topFace: 'A', frontFace: 'C', rightFace: 'D' },
  };
}

export function makeLogicQuestion(category, grade = 1, index = 0, difficulty = 1, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedDifficulty = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  if (category === 'memory') {
    return generateVisualMemoryQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'analogy') {
    return generateAnalogyQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'shadow_reflection') {
    return generateShadowReflectionQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  let promptText;
  let answer;
  let explanation;
  let pool;
  let questionData = {};
  let visualData = null;
  let optionVisualData = {};

  if (category === 'spatial') {
    const mode = index % 6;
    if (mode === 0) {
      const faceIndex = Math.floor(index / 4) % 3;
      const facePairs = [
        ['ön yüz', 'arka yüz'],
        ['sol yüz', 'sağ yüz'],
        ['üst yüz', 'alt yüz'],
      ];
      const [face, opposite] = facePairs[faceIndex];
      answer = opposite;
      promptText = `Bir küpte “${face}” yüzünün tam karşısında hangi yüz bulunur?`;
      explanation = `Küpün karşılıklı yüz çiftleri: ön-arka, sol-sağ ve üst-alt. Bu nedenle cevap “${opposite}”dır.`;
      pool = CUBE_FACES;
      questionData = { mode: 'opposite_faces', face };
    } else if (mode === 1) {
      const stacks = makeMonotonicCubeStacks(random);
      const total = stacks.flat().reduce((sum, height) => sum + height, 0);
      answer = total;
      promptText = 'Yığındaki bütün küpleri say. Alttaki, görünmeyen küpleri de unutma.';
      explanation = `Sütunlardaki küp yüksekliklerini topladığında ${total} küp eder.`;
      pool = [-2, -1, 1, 2, 3, 4]
        .map((offset) => total + offset)
        .filter((value) => value >= 1);
      visualData = { kind: 'cube_stack', stacks };
      questionData = { mode: 'cube_stack_count', total };
    } else if (mode === 2) {
      const heights = makeMonotonicCubeStacks(random);
      const projection = makeCubeProjectionOptions(heights, optionCount, random);
      answer = projection.answer;
      pool = projection.pool;
      optionVisualData = projection.optionVisualData;
      promptText = 'Küp yığınına sağdan bak. Her sıradaki en yüksek kuleyi gösteren görünümü seç.';
      explanation = `Sağ görünüşte her sıranın en yüksek sütunu alınır: ${projection.correct.join(', ')}.`;
      visualData = { kind: 'cube_stack', stacks: heights };
      questionData = { mode: 'cube_right_view', projection: projection.correct };
    } else if (mode === 3) {
      const cut = { row: randomInt(2, random), column: randomInt(2, random) };
      const paperFold = makePaperFoldOptions(cut, optionCount);
      answer = paperFold.answer;
      pool = paperFold.pool;
      optionVisualData = paperFold.optionVisualData;
      promptText = 'Kare kâğıt ortadan dikey ve yatay katlandı. Katlı kâğıttaki deliği açınca delikler nasıl görünür?';
      explanation = `Delik iki kat çizgisinde yansır ve açıldığında ${paperFold.correct.length} konumda görünür.`;
      visualData = { kind: 'paper_fold', cut };
      questionData = { mode: 'paper_folding', cut };
    } else if (mode === 4) {
      return makeTopViewQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    } else {
      return makeCubeNetQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    }
  } else if (category === 'number_sequence') {
    const modeCount = normalizedGrade <= 2 ? 4 : 7;
    const mode = index % modeCount;
    let sequence;
    let rule;
    if (mode === 0) {
      const step = 1 + ((index + normalizedDifficulty - 1) % 4);
      const start = 2 + (index % 5);
      sequence = Array.from({ length: 5 }, (_, position) => start + position * step);
      answer = start + sequence.length * step;
      rule = `Her adımda ${step} artar`;
    } else if (mode === 1) {
      const step = 1 + ((index + normalizedDifficulty) % 4);
      const start = 24 + (index % 5) * 2;
      sequence = Array.from({ length: 5 }, (_, position) => start - position * step);
      answer = start - sequence.length * step;
      rule = `Her adımda ${step} azalır`;
    } else if (mode === 2) {
      const start = 1 + (index % 3);
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + position);
      }
      answer = sequence[4] + 5;
      rule = 'Artış miktarı her adımda bir büyür';
    } else if (mode === 3) {
      const start = 2 + (index % 3);
      const steps = [3, -1];
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + steps[(position - 1) % 2]);
      }
      answer = sequence[4] + steps[0];
      rule = 'Sırayla 3 artar, 1 azalır';
    } else if (mode === 4) {
      const start = 2 + (index % 3);
      sequence = Array.from({ length: 5 }, (_, position) => start * (2 ** position));
      answer = sequence[4] * 2;
      rule = 'Her sayı ikiyle çarpılır';
    } else if (mode === 5) {
      sequence = Array.from({ length: 5 }, (_, position) => (position + 1) ** 2);
      answer = 36;
      rule = 'Sayılar sırasıyla 1’in, 2’nin, 3’ün ve sonraki sayıların kareleridir';
    } else {
      sequence = [1, 3, 6, 10, 15];
      answer = 21;
      rule = 'Her adımda sıradaki sayma sayısı eklenir';
    }
    promptText = `Sayı dizisindeki kuralı bul: ${sequence.join(', ')}, ?`;
    explanation = `${rule}. Sıradaki sayı ${answer}.`;
    pool = [answer - 1, answer + 1, answer - 2, answer + 2, answer - 3, answer + 3];
    questionData = {
      mode: ['increasing', 'decreasing', 'increasing_steps', 'alternating', 'multiplication', 'square_numbers', 'triangular_numbers'][mode],
      sequence,
      answer,
    };
  } else if (category === 'verbal_antonym') {
    const pairs = getWordPairs(normalizedGrade, normalizedDifficulty);
    const [word, expected] = pairs[index % pairs.length];
    answer = expected;
    promptText = `“${word}” kelimesinin zıt anlamlısı hangisidir?`;
    explanation = `“${word}” kelimesinin zıt anlamlısı “${expected}”dır.`;
    pool = pairs.flat().filter((candidate) => candidate !== word);
    questionData.word = word;
  } else {
    throw new Error(`Bilinmeyen mantık soru kategorisi: ${category}`);
  }

  const { options: generatedOptions, correctOptionId } = makeOptions(answer, pool, optionCount, random);
  const options = generatedOptions.map((option) => ({
    ...option,
    ...(optionVisualData[option.value] ? { visualData: optionVisualData[option.value] } : {}),
  }));
  return {
    id: `logic_${category}_${normalizedGrade}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    category,
    grade: normalizedGrade,
    level: normalizedDifficulty,
    difficulty: normalizedDifficulty,
    promptText,
    voiceText: promptText,
    explanation,
    options,
    correctOptionId,
    ...(visualData ? { visualData } : {}),
    questionData,
  };
}

export function generateLogicTour(category, grade = 1, count = 10, difficulty = 1, random = Math.random) {
  const indices = shuffle(Array.from({ length: count }, (_, index) => index), random);
  return indices.map((index) =>
    makeLogicQuestion(category, grade, index, difficulty, random)
  );
}
