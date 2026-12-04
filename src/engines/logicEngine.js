import { GRADE_RULES } from '../config/gradeRules';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const MEMORY_SYMBOLS = [
  'kırmızı yıldız',
  'mavi daire',
  'yeşil kare',
  'turuncu üçgen',
  'mor kalp',
  'sarı elmas',
  'pembe ay',
  'turkuaz yıldız',
  'turuncu daire',
  'mor kare',
  'mavi kalp',
  'yeşil üçgen',
];
const CUBE_FACES = ['ön yüz', 'arka yüz', 'sol yüz', 'sağ yüz', 'üst yüz', 'alt yüz'];
const ANTONYM_PAIRS = [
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
const ANALOGY_PAIRS = [
  ['kuş', 'uçmak', 'balık', 'yüzmek'],
  ['kalem', 'yazmak', 'fırça', 'boyamak'],
  ['terzi', 'dikmek', 'marangoz', 'yontmak'],
  ['arı', 'vızıldamak', 'kedi', 'miyavlamak'],
  ['makas', 'kesmek', 'süpürge', 'süpürmek'],
  ['güneş', 'aydınlatmak', 'ısıtıcı', 'ısıtmak'],
  ['şemsiye', 'yağmurdan korumak', 'güneş gözlüğü', 'ışıktan korumak'],
  ['kitap', 'okumak', 'müzik', 'dinlemek'],
  ['fırın', 'pişirmek', 'buzdolabı', 'soğutmak'],
  ['saat', 'zamanı göstermek', 'termometre', 'ısıyı ölçmek'],
];
const REFLECTIONS = [
  { axis: 'dikey', source: '←', answer: '→', prompt: 'Dikey aynada' },
  { axis: 'yatay', source: '↑', answer: '↓', prompt: 'Yatay aynada' },
  { axis: 'dikey', source: '→', answer: '←', prompt: 'Dikey aynada' },
  { axis: 'yatay', source: '↓', answer: '↑', prompt: 'Yatay aynada' },
  { axis: 'dikey', source: '↗', answer: '↖', prompt: 'Dikey aynada' },
  { axis: 'yatay', source: '↗', answer: '↘', prompt: 'Yatay aynada' },
  { axis: 'dikey', source: '↙', answer: '↘', prompt: 'Dikey aynada' },
  { axis: 'yatay', source: '↖', answer: '↙', prompt: 'Yatay aynada' },
];
const ARROWS = ['←', '→', '↑', '↓', '↖', '↗', '↙', '↘'];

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

function makeVisibleCubeStacks(random) {
  const heights = shuffle(
    Array.from({ length: 9 }, () => 1 + randomInt(3, random)),
    random
  ).sort((a, b) => b - a);
  return Array.from({ length: 3 }, (_, row) => heights.slice(row * 3, row * 3 + 3));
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

export function makeLogicQuestion(category, grade = 1, index = 0, difficulty = 1, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedDifficulty = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  let promptText;
  let answer;
  let explanation;
  let pool;
  let questionData = {};
  let visualData = null;
  let optionVisualData = {};

  if (category === 'memory') {
    const length = Math.min(
      MEMORY_SYMBOLS.length,
      (normalizedGrade <= 2 ? 3 : 4) + (normalizedDifficulty >= 4 ? 1 : 0)
    );
    const sequence = shuffle(MEMORY_SYMBOLS, random).slice(0, length);
    answer = sequence[index % sequence.length];
    promptText = 'Gösterilen dizide bulunan öğe hangisidir?';
    explanation = `Doğru öğe dizideki “${answer}”dır.`;
    pool = MEMORY_SYMBOLS.filter((symbol) => !sequence.includes(symbol));
    questionData.sequence = sequence;
  } else if (category === 'spatial') {
    const mode = index % 4;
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
      const stacks = makeVisibleCubeStacks(random);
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
      const heights = makeVisibleCubeStacks(random);
      const projection = makeCubeProjectionOptions(heights, optionCount, random);
      answer = projection.answer;
      pool = projection.pool;
      optionVisualData = projection.optionVisualData;
      promptText = 'Küp yığınına sağdan bak. Her sıradaki en yüksek kuleyi gösteren görünümü seç.';
      explanation = `Sağ görünüşte her sıranın en yüksek sütunu alınır: ${projection.correct.join(', ')}.`;
      visualData = { kind: 'cube_stack', stacks: heights };
      questionData = { mode: 'cube_right_view', projection: projection.correct };
    } else {
      const cut = { row: randomInt(2, random), column: randomInt(2, random) };
      const paperFold = makePaperFoldOptions(cut, optionCount);
      answer = paperFold.answer;
      pool = paperFold.pool;
      optionVisualData = paperFold.optionVisualData;
      promptText = 'Kare kâğıt ortadan dikey ve yatay katlandı. Katlı kâğıttaki deliği açınca delikler nasıl görünür?';
      explanation = `Delik iki kat çizgisinde yansır ve açıldığında ${paperFold.correct.length} konumda görünür.`;
      visualData = { kind: 'paper_fold', cut };
      questionData = { mode: 'paper_folding', cut };
    }
  } else if (category === 'shadow_reflection') {
    const reflection = REFLECTIONS[index % REFLECTIONS.length];
    answer = reflection.answer;
    promptText = `${reflection.source} oku ${reflection.prompt} yansıtılıyor. Ok hangi yönü gösterir?`;
    explanation = `Aynada ${reflection.axis === 'dikey' ? 'sağ ve sol' : 'üst ve alt'} yönler yer değiştirir; sonuç “${answer}” olur.`;
    pool = ARROWS;
    questionData.axis = reflection.axis;
  } else if (category === 'number_sequence') {
    const start = normalizedGrade <= 2 ? 2 : 5;
    const step = 1 + ((index + normalizedDifficulty - 1) % Math.min(5, normalizedGrade + 1));
    const sequence = Array.from({ length: 5 }, (_, position) => start + position * step);
    answer = start + sequence.length * step;
    promptText = `Sayı dizisindeki kuralı bul: ${sequence.join(', ')}, ?`;
    explanation = `Dizi her adımda ${step} artıyor; sıradaki sayı ${answer}.`;
    pool = [answer - step, answer + step, answer - 2 * step, answer + 2 * step];
    questionData.sequence = sequence;
  } else if (category === 'verbal_antonym') {
    const [word, expected] = ANTONYM_PAIRS[index % ANTONYM_PAIRS.length];
    answer = expected;
    promptText = `“${word}” kelimesinin zıt anlamlısı hangisidir?`;
    explanation = `“${word}” kelimesinin zıt anlamlısı “${expected}”dır.`;
    pool = ANTONYM_PAIRS.flat().filter((candidate) => candidate !== word);
    questionData.word = word;
  } else if (category === 'analogy') {
    const [left, relation, right, relationAnswer] = ANALOGY_PAIRS[index % ANALOGY_PAIRS.length];
    answer = relationAnswer;
    promptText = `${left} → ${relation}. ${right} → ?`;
    explanation = `İlk eşleştirmedeki ilişki korunur: ${right} için doğru eylem “${relationAnswer}”dır.`;
    pool = ANALOGY_PAIRS.map((pair) => pair[3]);
    questionData.relation = relation;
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

export function generateLogicTour(category, grade = 1, count = 10, difficulty = 1) {
  return Array.from({ length: count }, (_, index) =>
    makeLogicQuestion(category, grade, index, difficulty)
  );
}
