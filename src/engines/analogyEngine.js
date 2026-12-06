import { generatePictorialAnalogyQuestion } from './pictorialEngine.js';

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const DIR_SHAPES = ['arrow', 'triangle'];
const OUTER_SHAPES = ['circle', 'square', 'diamond'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

const RULES_BY_LEVEL = {
  1: [['fill_flip'], ['scale_up'], ['color_next']],
  2: [['rotate_90'], ['scale_down'], ['rotate_180']],
  3: [['count_up'], ['count_down'], ['fill_dotted']],
  4: [['color_next'], ['inner_outer_swap'], ['fill_flip', 'scale_up']],
  5: [
    ['fill_flip', 'rotate_90'],
    ['count_up', 'color_next'],
    ['inner_outer_swap', 'rotate_90'],
    ['count_down', 'fill_flip'],
    ['scale_up', 'color_next'],
  ],
};

const RULE_EXPLANATIONS = {
  fill_flip: 'şeklin içi doluyken boşalır (veya boşken dolar)',
  rotate_90: 'şekil saat yönünde çeyrek tur (90°) döner',
  rotate_180: 'şekil yarım tur (180°) ters döner',
  count_up: 'şeklin sayısı 1 artar',
  count_down: 'şeklin sayısı 1 azalır',
  color_next: 'şeklin rengi bir sonraki renge geçer',
  scale_up: 'şekil küçükten büyüğe büyür',
  scale_down: 'şekil büyükten küçüğe küçülür',
  fill_dotted: 'şeklin ortasına nokta dolgusu gelir',
  inner_outer_swap: 'dış şekil ile iç şekil yer değiştirir',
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
  if (rule === 'fill_dotted') result.fill = result.fill === 'dotted' ? 'solid' : 'dotted';
  if (rule === 'rotate_90') result.rotation = ((result.rotation || 0) + 90) % 360;
  if (rule === 'rotate_180') result.rotation = ((result.rotation || 0) + 180) % 360;
  if (rule === 'count_up') result.count = Math.min(3, (result.count || 1) + 1);
  if (rule === 'count_down') result.count = Math.max(1, (result.count || 2) - 1);
  if (rule === 'scale_up') result.scale = result.scale === 'sm' ? 'lg' : 'lg';
  if (rule === 'scale_down') result.scale = result.scale === 'lg' ? 'sm' : 'sm';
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
    scale: visual.scale || 'md',
    innerShape: visual.innerShape || null,
    innerColor: visual.innerColor || null,
  });
}

function makeChoices(answer, optionCount, random, index, rules) {
  const usesRotation = rules.includes('rotate_90') || rules.includes('rotate_180');
  const usesScale = rules.includes('scale_up') || rules.includes('scale_down');
  const candidates = [
    { ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' },
    usesRotation
      ? { ...answer, rotation: ((answer.rotation || 0) + 90) % 360 }
      : { ...answer, color: colorAfter(answer.color, 2) },
    usesRotation
      ? { ...answer, rotation: ((answer.rotation || 0) + 180) % 360 }
      : { ...answer, count: answer.count === 1 ? 2 : 1 },
    usesScale
      ? { ...answer, scale: answer.scale === 'lg' ? 'sm' : 'lg' }
      : { ...answer, color: colorAfter(answer.color) },
    { ...answer, shape: SHAPES[(SHAPES.indexOf(answer.shape) + 1) % SHAPES.length] },
    {
      ...answer,
      innerShape: answer.innerShape ? SHAPES[(SHAPES.indexOf(answer.innerShape) + 1) % SHAPES.length] : 'diamond',
    },
    { ...answer, fill: answer.fill === 'dotted' ? 'outline' : 'dotted' },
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
  const usesRotation = rules.includes('rotate_90') || rules.includes('rotate_180');
  const shape = usesRotation
    ? DIR_SHAPES[(index + grade) % DIR_SHAPES.length]
    : SHAPES[(index + grade) % SHAPES.length];
  const color = COLORS[(index * 2 + grade) % COLORS.length];
  const visual = {
    shape,
    color,
    fill: index % 2 === 0 ? 'solid' : 'outline',
    rotation: 0,
    count: 1,
    scale: 'md',
  };
  if (rules.includes('inner_outer_swap')) {
    visual.shape = OUTER_SHAPES[(index + 1) % OUTER_SHAPES.length];
    visual.innerShape = usesRotation
      ? DIR_SHAPES[(index + grade) % DIR_SHAPES.length]
      : SHAPES[(index + 3) % SHAPES.length];
    if (visual.innerShape === visual.shape) {
      visual.innerShape = 'star';
    }
    visual.innerColor = colorAfter(color);
  }
  if (usesRotation) visual.rotation = (index % 4) * 90;
  if (rules.includes('count_up')) visual.count = 1;
  if (rules.includes('count_down')) visual.count = 3;
  if (rules.includes('scale_up')) visual.scale = 'sm';
  if (rules.includes('scale_down')) visual.scale = 'lg';
  if (rules.includes('fill_dotted')) visual.fill = 'solid';
  if (rules.includes('color_next')) visual.color = COLORS[(index + grade + 2) % COLORS.length];
  return visual;
}

function buildRuleExplanation(rules) {
  const parts = rules.map((r) => RULE_EXPLANATIONS[r]).filter(Boolean);
  if (parts.length === 0) return 'A’dan B’ye uygulanan görsel değişim, C şekline de uygulanır.';
  if (parts.length === 1) {
    return `A’dan B’ye geçerken ${parts[0]}. Aynı değişim C şekline uygulandığında doğru cevap oluşur.`;
  }
  return `A’dan B’ye iki kural birlikte işler: ${parts.join(' ve ayrıca ')}. Aynı kuralları C şekline uygula.`;
}

export function generateAnalogyQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));

  // Okuma gerektirmeyen BİLSEM resimli kavramsal benzeşim karması (1-2. sınıfta %50, 3-4. sınıfta %33)
  const usePictorial = normalizedGrade <= 2 ? index % 2 === 1 : index % 3 === 2;
  if (usePictorial) {
    return generatePictorialAnalogyQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const rules = getRuleSet(normalizedLevel, index);
  const sourceA = createSourceVisual(index, normalizedGrade, rules);
  const resultA = applyRules(sourceA, rules);
  const sourceC = createSourceVisual(index + 1, normalizedGrade, rules);
  const answer = applyRules(sourceC, rules);
  const { options, correctOptionId } = makeChoices(answer, optionCount, random, index, rules);
  const ruleLabel = rules.join('_and_');

  return {
    id: `visual_analogy_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'analogy',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    audioKey: 'prompt_analogy',
    promptText: 'A’dan B’ye değişimi bul. Aynı değişimi C’ye uygula.',
    voiceText: 'A şeklinin B şekline nasıl dönüştüğüne bak. Aynı değişimi C şekline uygula.',
    visualData: {
      layout: 'sequence',
      relationStyle: 'analogy',
      sequence: [sourceA, resultA, sourceC, null],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_analogy',
      transformation: ruleLabel,
      rules,
      answer,
    },
    explanation: buildRuleExplanation(rules),
  };
}

export function generateAnalogyTour(grade = 1, level = 1, count = 10, random = Math.random) {
  return Array.from({ length: count }, (_, index) =>
    generateAnalogyQuestion(grade, level, index, random)
  );
}
