const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const RULES_BY_LEVEL = {
  1: [['fill_flip']],
  2: [['rotate_90']],
  3: [['count_up'], ['count_down']],
  4: [['color_next'], ['inner_outer_swap']],
  5: [['fill_flip', 'rotate_90'], ['count_up', 'color_next'], ['inner_outer_swap', 'rotate_90']],
};

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function colorAfter(color, step = 1) {
  const index = COLORS.indexOf(color);
  return COLORS[(index + step) % COLORS.length];
}

function applyRule(visual, rule) {
  const result = { ...visual };
  if (rule === 'fill_flip') result.fill = result.fill === 'outline' ? 'solid' : 'outline';
  if (rule === 'rotate_90') result.rotation = ((result.rotation || 0) + 90) % 360;
  if (rule === 'count_up') result.count = Math.min(3, (result.count || 1) + 1);
  if (rule === 'count_down') result.count = Math.max(1, (result.count || 2) - 1);
  if (rule === 'color_next') result.color = colorAfter(result.color);
  if (rule === 'inner_outer_swap') {
    [result.shape, result.innerShape] = [result.innerShape || 'circle', result.shape];
    result.innerColor = result.color;
  }
  return result;
}

function applyRules(visual, rules) {
  return rules.reduce(applyRule, { ...visual });
}

function visualKey(visual) {
  return JSON.stringify({
    shape: visual.shape,
    color: visual.color,
    fill: visual.fill || 'solid',
    rotation: visual.rotation || 0,
    count: visual.count || 1,
    innerShape: visual.innerShape || null,
    innerColor: visual.innerColor || null,
  });
}

function makeChoices(answer, optionCount, random, index) {
  const candidates = [
    { ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' },
    { ...answer, rotation: ((answer.rotation || 0) + 90) % 360 },
    { ...answer, count: answer.count === 1 ? 2 : 1 },
    { ...answer, color: colorAfter(answer.color) },
    { ...answer, shape: SHAPES[(SHAPES.indexOf(answer.shape) + 1) % SHAPES.length] },
    {
      ...answer,
      innerShape: answer.innerShape ? SHAPES[(SHAPES.indexOf(answer.innerShape) + 1) % SHAPES.length] : 'diamond',
    },
  ];
  const answerKey = visualKey(answer);
  const seen = new Set([answerKey]);
  const distinct = [];
  for (const candidate of candidates) {
    const key = visualKey(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    distinct.push(candidate);
  }
  while (distinct.length < optionCount - 1) {
    const candidate = {
      ...answer,
      shape: SHAPES[(SHAPES.indexOf(answer.shape) + distinct.length + index + 1) % SHAPES.length],
      color: colorAfter(answer.color, distinct.length + 1),
      rotation: ((answer.rotation || 0) + distinct.length * 90 + 90) % 360,
    };
    const key = visualKey(candidate);
    if (!seen.has(key)) {
      seen.add(key);
      distinct.push(candidate);
    }
  }

  const choices = shuffle([
    { visualData: answer, correct: true },
    ...shuffle(distinct, random).slice(0, optionCount - 1).map((visualData) => ({ visualData, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optionIndex) => {
    const id = OPTION_IDS[optionIndex];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });
  return { options, correctOptionId };
}

function getRuleSet(level, index) {
  const choices = RULES_BY_LEVEL[level] || RULES_BY_LEVEL[5];
  return choices[index % choices.length];
}

function createSourceVisual(index, grade, rules) {
  const shape = SHAPES[(index + grade) % SHAPES.length];
  const color = COLORS[(index * 2 + grade) % COLORS.length];
  const visual = { shape, color, fill: index % 2 === 0 ? 'solid' : 'outline', rotation: 0, count: 1 };
  if (rules.includes('inner_outer_swap')) {
    visual.shape = SHAPES[(index + 1) % SHAPES.length];
    visual.innerShape = SHAPES[(index + 3) % SHAPES.length];
    visual.innerColor = colorAfter(color);
  }
  if (rules.includes('rotate_90')) visual.rotation = (index % 2) * 90;
  if (rules.includes('count_up')) visual.count = 1;
  if (rules.includes('count_down')) visual.count = 3;
  if (rules.includes('color_next')) visual.color = COLORS[(index + grade + 2) % COLORS.length];
  return visual;
}

export function generateAnalogyQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const rules = getRuleSet(normalizedLevel, index);
  const sourceA = createSourceVisual(index, normalizedGrade, rules);
  const resultA = applyRules(sourceA, rules);
  const sourceC = createSourceVisual(index + 2, normalizedGrade, rules);
  const answer = applyRules(sourceC, rules);
  const { options, correctOptionId } = makeChoices(answer, optionCount, random, index);
  const ruleLabel = rules.join('_and_');

  return {
    id: `visual_analogy_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'analogy',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    promptText: 'A’dan B’ye değişimi bul. Aynı değişimi C’ye uygula.',
    voiceText: 'A şeklinin B şekline nasıl dönüştüğüne bak. Aynı değişimi C şekline uygula.',
    visualData: { layout: 'sequence', sequence: [sourceA, resultA, sourceC, null] },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_analogy',
      transformation: ruleLabel,
      rules,
      answer,
    },
    explanation: 'A’dan B’ye uygulanan görsel değişim, C şekline de uygulanır.',
  };
}

export function generateAnalogyTour(grade = 1, level = 1, count = 10, random = Math.random) {
  return Array.from({ length: count }, (_, index) =>
    generateAnalogyQuestion(grade, level, index, random)
  );
}
