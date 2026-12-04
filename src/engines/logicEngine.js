import { GRADE_RULES } from '../config/gradeRules';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const MEMORY_SYMBOLS = ['kırmızı yıldız', 'mavi daire', 'yeşil kare', 'turuncu üçgen', 'mor kalp'];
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

export function makeLogicQuestion(category, grade = 1, index = 0, difficulty = 1, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedDifficulty = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  let promptText;
  let answer;
  let explanation;
  let pool;
  let questionData = {};

  if (category === 'memory') {
    const length = Math.min(
      MEMORY_SYMBOLS.length,
      (normalizedGrade <= 2 ? 3 : 4) + (normalizedDifficulty >= 4 ? 1 : 0)
    );
    const sequence = shuffle(MEMORY_SYMBOLS, random).slice(0, length);
    answer = sequence[index % sequence.length];
    promptText = 'Gösterilen dizide bulunan öğe hangisidir?';
    explanation = `Doğru öğe dizideki “${answer}”dır.`;
    pool = MEMORY_SYMBOLS;
    questionData.sequence = sequence;
  } else if (category === 'spatial') {
    const faceIndex = index % 3;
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
    questionData.face = face;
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
    pool = ANTONYM_PAIRS.flat();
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

  const { options, correctOptionId } = makeOptions(answer, pool, optionCount, random);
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
    questionData,
  };
}

export function generateLogicTour(category, grade = 1, count = 10, difficulty = 1) {
  return Array.from({ length: count }, (_, index) =>
    makeLogicQuestion(category, grade, index, difficulty)
  );
}
