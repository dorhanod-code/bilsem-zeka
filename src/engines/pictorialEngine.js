// Okumasız Piktografik (Resimli SVG) BİLSEM Soru Motorları:
// 1) Resimli Kavramsal Benzeşim (Pictorial Analogy)
// 2) Resimli Kavram Sınıflama (Pictorial Odd-One-Out)
// 3) Görsel Olay Sıralama (Story / Cause-Effect Sequencing)
// 4) Nesne Silueti Gölge (Silhouette Shadow)
// 5) Şekil-Zemin / Gömülü Şekil Bulma (Figure-Ground Perception)

import { GRADE_RULES } from '../config/gradeRules.js';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PICTOGRAM_LABELS = {
  bird: 'kuş',
  bee: 'arı',
  fish: 'balık',
  cat: 'kedi',
  dog: 'köpek',
  rabbit: 'tavşan',
  duck: 'ördek',
  elephant: 'fil',
  butterfly: 'kelebek',
  caterpillar: 'tırtıl',
  cocoon: 'koza',
  apple: 'bütün elma',
  apple_half: 'yarım elma',
  orange: 'bütün portakal',
  orange_half: 'yarım portakal',
  pear: 'armut',
  banana: 'muz',
  cherry: 'kiraz',
  carrot: 'havuç',
  broccoli: 'brokoli',
  nest: 'kuş yuvası',
  hive: 'arı kovanı',
  aquarium: 'akvaryum',
  sun: 'güneş',
  moon: 'ay',
  cloud: 'bulut',
  raincloud: 'yağmur bulutu',
  umbrella: 'şemsiye',
  seed: 'tohum',
  sprout: 'filiz',
  sapling: 'fidan',
  tree: 'ağaç',
  egg: 'yumurta',
  cracked_egg: 'çatlayan yumurta',
  chick: 'civciv',
  hen: 'tavuk',
  car: 'araba',
  bus: 'otobüs',
  bicycle: 'bisiklet',
  ship: 'gemi',
  airplane: 'uçak',
  pencil: 'kalem',
  book: 'kitap',
  paintbrush: 'boya fırçası',
  palette: 'boya paleti',
  key: 'anahtar',
  lock: 'kilit',
  hat: 'şapka',
  shoe: 'ayakkabı',
  sock: 'çorap',
  glove: 'eldiven',
  tooth: 'diş',
  toothbrush: 'diş fırçası',
  wheat: 'buğday',
  dough: 'hamur',
  bread: 'ekmek',
  glass_empty: 'boş bardak',
  glass_half: 'yarı dolu bardak',
  glass_full: 'dolu bardak',
  snowman: 'kardan adam',
  house: 'ev',
};

function makePictogramVisual(pictogram, extra = {}) {
  return {
    kind: 'pictogram',
    pictogram,
    label: PICTOGRAM_LABELS[pictogram] || pictogram,
    ...extra,
  };
}

// ======================================================
// 1. RESİMLİ KAVRAMSAL BENZEŞİM (PICTORIAL ANALOGY)
// ======================================================
const PICTORIAL_ANALOGIES = [
  {
    a: 'bird', b: 'nest', c: 'bee', answer: 'hive',
    distractors: ['tree', 'aquarium', 'house', 'cloud'],
    explanation: 'Kuş yuvada yaşar; arı da kovanda yaşar.',
  },
  {
    a: 'apple', b: 'apple_half', c: 'orange', answer: 'orange_half',
    distractors: ['pear', 'banana', 'cherry', 'apple'],
    explanation: 'Bütün elma ikiye bölününce yarım elma olur; bütün portakal da yarım portakal olur.',
  },
  {
    a: 'bird', b: 'nest', c: 'fish', answer: 'aquarium',
    distractors: ['hive', 'tree', 'car', 'house'],
    explanation: 'Kuşun yaşam yeri yuva, balığın yaşam yeri sudur (akvaryum).',
  },
  {
    a: 'raincloud', b: 'umbrella', c: 'sun', answer: 'hat',
    distractors: ['shoe', 'glove', 'snowman', 'key'],
    explanation: 'Yağmurda şemsiye kullanırız, güneşli havada başımıza şapka takarız.',
  },
  {
    a: 'caterpillar', b: 'butterfly', c: 'seed', answer: 'tree',
    distractors: ['apple', 'carrot', 'cloud', 'egg'],
    explanation: 'Tırtıl büyüyüp kelebek olur; tohum da büyüyüp ağaç olur.',
  },
  {
    a: 'pencil', b: 'book', c: 'paintbrush', answer: 'palette',
    distractors: ['key', 'bread', 'car', 'shoe'],
    explanation: 'Kalem kitapla birlikte kullanılır; boya fırçası da boya paletiyle kullanılır.',
  },
  {
    a: 'key', b: 'lock', c: 'toothbrush', answer: 'tooth',
    distractors: ['apple', 'book', 'hat', 'sock'],
    explanation: 'Anahtar kilidi açar; diş fırçası da dişi temizler.',
  },
  {
    a: 'egg', b: 'chick', c: 'seed', answer: 'sprout',
    distractors: ['bread', 'apple', 'fish', 'nest'],
    explanation: 'Yumurtadan civciv çıkar; tohumdan ise yeşil filiz çıkar.',
  },
  {
    a: 'wheat', b: 'bread', c: 'apple', answer: 'apple_half',
    distractors: ['carrot', 'tree', 'glass_full', 'dough'],
    explanation: 'Buğdaydan ekmek elde edilir; elma kesilince yarım elma elde edilir.',
  },
  {
    a: 'sock', b: 'shoe', c: 'glove', answer: 'hat',
    distractors: ['car', 'fish', 'book', 'apple'],
    explanation: 'Çorap ve ayakkabı ayağa giyilir; eldiven ve şapka da soğuktan korunmak için giyilen eşyalardır.',
  },
  {
    a: 'car', b: 'bus', c: 'ship', answer: 'airplane',
    distractors: ['tree', 'house', 'carrot', 'dog'],
    explanation: 'Araba ve otobüs kara taşıtıdır; gemi ve uçak ise kara dışındaki (deniz/hava) taşıtlardır.',
  },
  {
    a: 'glass_empty', b: 'glass_full', c: 'seed', answer: 'tree',
    distractors: ['egg', 'lock', 'cloud', 'pencil'],
    explanation: 'Boş bardak dolup tam bardağa ulaşır; küçük tohum da büyüyüp koca ağaca ulaşır.',
  },
];

export function generatePictorialAnalogyQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const item = PICTORIAL_ANALOGIES[(index + normalizedLevel + normalizedGrade) % PICTORIAL_ANALOGIES.length];

  const wrongPool = shuffle(item.distractors, random).slice(0, optionCount - 1);
  const choices = shuffle([
    { pictogram: item.answer, correct: true },
    ...wrongPool.map((p) => ({ pictogram: p, correct: false })),
  ], random);

  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optIdx) => {
    const id = OPTION_IDS[optIdx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: makePictogramVisual(choice.pictogram) };
  });

  return {
    id: `pict_analogy_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'analogy',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    audioKey: 'prompt_pictorial_analogy',
    promptText: 'İlk iki resim arasındaki ilişkiyi bul. Aynı ilişkiyle soru işareti yerine hangisi gelmeli?',
    voiceText: 'İlk iki resim arasındaki ilişkiye bak. Aynı ilişkiyle soru işareti yerine hangi resim gelmeli?',
    visualData: {
      layout: 'sequence',
      relationStyle: 'analogy',
      sequence: [
        makePictogramVisual(item.a),
        makePictogramVisual(item.b),
        makePictogramVisual(item.c),
        null,
      ],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'pictorial_analogy',
      a: item.a,
      b: item.b,
      c: item.c,
      answer: item.answer,
    },
    explanation: item.explanation,
  };
}

// ======================================================
// 2. RESİMLİ KAVRAM SINIFLAMA (PICTORIAL ODD-ONE-OUT)
// ======================================================
const PICTORIAL_CLASSIFICATION_GROUPS = [
  {
    common: ['apple', 'pear', 'banana', 'cherry'],
    odd: 'carrot',
    explanation: 'Elma, armut, muz ve kiraz meyvedir; havuç ise sebzedir.',
  },
  {
    common: ['car', 'bus', 'bicycle', 'car'],
    uniqueCommon: ['car', 'bus', 'bicycle', 'house'],
    items: ['car', 'bus', 'bicycle', 'shoe'],
    useStrict: true,
    strictCommon: ['car', 'bus', 'bicycle', 'airplane'],
    odd: 'apple',
    explanation: 'Diğerlerinin hepsi taşıttır; elma ise yiyecektir (meyve).',
  },
  {
    common: ['cat', 'dog', 'rabbit', 'elephant'],
    odd: 'fish',
    explanation: 'Kedi, köpek, tavşan ve fil karada yaşar; balık suda yaşar.',
  },
  {
    common: ['bird', 'bee', 'butterfly', 'airplane'],
    odd: 'ship',
    explanation: 'Diğerlerinin hepsi havada uçar; gemi ise denizde yüzer.',
  },
  {
    common: ['hat', 'shoe', 'sock', 'glove'],
    odd: 'book',
    explanation: 'Şapka, ayakkabı, çorap ve eldiven giyilen eşyalardır; kitap okunur.',
  },
  {
    common: ['sun', 'moon', 'cloud', 'raincloud'],
    odd: 'tree',
    explanation: 'Güneş, ay ve bulutlar gökyüzünde bulunur; ağaç ise yeryüzündedir.',
  },
  {
    common: ['pencil', 'book', 'paintbrush', 'palette'],
    odd: 'banana',
    explanation: 'Kalem, kitap, fırça ve palet okul/sanat gerecidir; muz yiyecektir.',
  },
  {
    common: ['apple', 'orange', 'cherry', 'pear'],
    odd: 'broccoli',
    explanation: 'Diğerlerinin hepsi meyvedir; brokoli ise sebzedir.',
  },
  {
    common: ['bird', 'duck', 'hen', 'chick'],
    odd: 'cat',
    explanation: 'Kuş, ördek, tavuk ve civciv kanatlı/gagalı hayvanlardır; kedi değildir.',
  },
  {
    common: ['seed', 'sprout', 'sapling', 'tree'],
    odd: 'bus',
    explanation: 'Tohum, filiz, fidan ve ağaç bitkilerle ilgilidir; otobüs ise taşıttır.',
  },
  {
    common: ['car', 'bus', 'ship', 'airplane'],
    odd: 'elephant',
    explanation: 'Araba, otobüs, gemi ve uçak ulaşım aracıdır; fil ise canlı bir hayvandır.',
  },
  {
    common: ['bread', 'apple', 'carrot', 'cherry'],
    odd: 'key',
    explanation: 'Ekmek, elma, havuç ve kiraz yiyecektir; anahtar yenmez.',
  },
];

export function generatePictorialClassificationQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const group = PICTORIAL_CLASSIFICATION_GROUPS[(index + normalizedLevel + normalizedGrade) % PICTORIAL_CLASSIFICATION_GROUPS.length];
  const commonPool = group.useStrict ? group.strictCommon : group.common;
  const selectedCommon = shuffle(commonPool, random).slice(0, optionCount - 1);

  const choices = shuffle([
    { pictogram: group.odd, correct: true },
    ...selectedCommon.map((p) => ({ pictogram: p, correct: false })),
  ], random);

  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optIdx) => {
    const id = OPTION_IDS[optIdx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: makePictogramVisual(choice.pictogram) };
  });

  return {
    id: `pict_odd_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'visual_classification',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    audioKey: 'prompt_pictorial_odd',
    promptText: 'Diğerlerinden farklı bir gruba ait olan resmi bul.',
    voiceText: 'Resimlere dikkatlice bak. Diğerlerinden farklı gruba ait olan resmi seç.',
    options,
    correctOptionId,
    questionData: {
      mode: 'pictorial_odd_one_out',
      ruleMode: 'pictorial_category',
      odd: group.odd,
    },
    explanation: group.explanation,
  };
}

// ======================================================
// 3. GÖRSEL OLAY SIRALAMA (STORY / CAUSE-EFFECT ORDER)
// ======================================================
const VISUAL_STORIES = [
  {
    id: 'plant_growth',
    frames: ['seed', 'sprout', 'sapling', 'tree'],
    distractors: ['apple', 'cloud', 'carrot', 'house'],
    explanation: 'Bitki önce tohumdur, sonra filizlenir, fidan olur ve sonunda büyük bir ağaca dönüşür.',
  },
  {
    id: 'chick_hatch',
    frames: ['egg', 'cracked_egg', 'chick', 'hen'],
    distractors: ['nest', 'duck', 'fish', 'butterfly'],
    explanation: 'Önce sağlam yumurta vardır, sonra yumurta çatlar, içinden civciv çıkar ve büyüyünce tavuk olur.',
  },
  {
    id: 'butterfly_life',
    frames: ['egg', 'caterpillar', 'cocoon', 'butterfly'],
    distractors: ['bee', 'bird', 'tree', 'apple'],
    explanation: 'Kelebeğin yaşam döngüsü: yumurta → tırtıl → koza → kelebek sırasıyla ilerler.',
  },
  {
    id: 'bread_making',
    frames: ['wheat', 'dough', 'bread'],
    distractors: ['apple', 'carrot', 'glass_full', 'tree'],
    explanation: 'Önce buğday toplanır, unla hamur yoğrulur ve pişirilince ekmek olur.',
  },
  {
    id: 'glass_filling',
    frames: ['glass_empty', 'glass_half', 'glass_full'],
    distractors: ['umbrella', 'raincloud', 'apple_half', 'aquarium'],
    explanation: 'Bardak önce boştur, sonra yarıya kadar dolar ve en sonunda tam dolar.',
  },
  {
    id: 'rainy_day',
    frames: ['cloud', 'raincloud', 'umbrella', 'sun'],
    distractors: ['moon', 'hat', 'snowman', 'ship'],
    explanation: 'Önce bulutlar toplanır, yağmur yağar, şemsiye açılır ve yağmur bitince güneş açar.',
  },
  {
    id: 'paint_art',
    frames: ['palette', 'paintbrush', 'book'],
    distractors: ['key', 'lock', 'shoe', 'apple'],
    explanation: 'Önce paletten boya hazırlanır, fırçaya alınır ve resim defterine/kitaba boyanır.',
  },
  {
    id: 'getting_dressed',
    frames: ['sock', 'shoe', 'bicycle'],
    distractors: ['umbrella', 'tooth', 'bread', 'fish'],
    explanation: 'Dışarı çıkmak için önce çorap, sonra ayakkabı giyilir ve bisiklete binilir.',
  },
  {
    id: 'fruit_cutting',
    frames: ['tree', 'apple', 'apple_half'],
    distractors: ['orange_half', 'carrot', 'pear', 'seed'],
    explanation: 'Elma önce ağaçta yetişir, bütün elma olarak toplanır ve kesilince yarım elma olur.',
  },
  {
    id: 'open_door',
    frames: ['lock', 'key', 'house'],
    distractors: ['car', 'book', 'hat', 'ship'],
    explanation: 'Kapalı kilidi açmak için anahtar kullanılır ve böylece eve girilir.',
  },
];

export function generateStoryOrderQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  // 1. sınıfta ve Seviye 1-2'de 3 kareli veya 4 kareli hikâyelerden 1 eksik kare seçme
  const eligibleStories =
    normalizedLevel >= 3
      ? VISUAL_STORIES.filter((s) => s.frames.length >= 3)
      : VISUAL_STORIES;
  const story = eligibleStories[(index + normalizedLevel + normalizedGrade) % eligibleStories.length];

  const frames =
    normalizedGrade === 1 && normalizedLevel <= 2 && story.frames.length === 4
      ? [story.frames[0], story.frames[1], story.frames[3]]
      : story.frames;

  // Eksik kare pozisyonu: başlangıç, orta veya bitiş
  const missingIdx =
    normalizedLevel === 1
      ? frames.length - 1
      : (index + normalizedLevel) % frames.length;
  const answerPictogram = frames[missingIdx];

  // Çeldiriciler: hikâyenin kendi diğer karelerinden 1-2 tanesi (sıra tuzağı) + tematik çeldiriciler
  const otherStoryFrames = frames.filter((p) => p !== answerPictogram);
  const distractorPool = [
    ...shuffle(otherStoryFrames, random).slice(0, Math.min(2, optionCount - 2)),
    ...shuffle(story.distractors, random),
  ].filter((p, idx, arr) => p !== answerPictogram && arr.indexOf(p) === idx);

  const choices = shuffle([
    { pictogram: answerPictogram, correct: true },
    ...distractorPool.slice(0, optionCount - 1).map((p) => ({ pictogram: p, correct: false })),
  ], random);

  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optIdx) => {
    const id = OPTION_IDS[optIdx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: makePictogramVisual(choice.pictogram) };
  });

  const sequence = frames.map((p, idx) => (idx === missingIdx ? null : makePictogramVisual(p)));

  return {
    id: `story_order_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'story_order',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    audioKey: 'prompt_story_order',
    promptText: 'Olayların oluş sırasına göre soru işareti yerine hangi resim gelmelidir?',
    voiceText: 'Resimlerdeki olay sırasına bak. Soru işareti yerine hangi resim gelmelidir?',
    visualData: {
      layout: 'sequence',
      relationStyle: 'story',
      sequence,
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'story_missing_frame',
      storyId: story.id,
      missingIdx,
      frames,
      answer: answerPictogram,
    },
    explanation: story.explanation,
  };
}

// ======================================================
// 4. NESNE SİLUETİ GÖLGE (PICTORIAL SILHOUETTE SHADOW)
// ======================================================
// Asimetrik ve kulak/kuyruk/gaga/burun yönü açıkça seçilebilen nesneler
const ASYMMETRIC_SILHOUETTES = [
  { id: 'bird', peers: ['duck', 'hen', 'airplane', 'fish'] },
  { id: 'rabbit', peers: ['cat', 'dog', 'elephant', 'duck'] },
  { id: 'elephant', peers: ['dog', 'cat', 'rabbit', 'car'] },
  { id: 'cat', peers: ['dog', 'rabbit', 'hen', 'duck'] },
  { id: 'dog', peers: ['cat', 'elephant', 'rabbit', 'hen'] },
  { id: 'duck', peers: ['bird', 'hen', 'fish', 'ship'] },
  { id: 'fish', peers: ['bird', 'duck', 'airplane', 'banana'] },
  { id: 'ship', peers: ['airplane', 'car', 'umbrella', 'house'] },
  { id: 'airplane', peers: ['bird', 'ship', 'fish', 'car'] },
  { id: 'caterpillar', peers: ['fish', 'banana', 'carrot', 'duck'] },
  { id: 'hen', peers: ['duck', 'bird', 'rabbit', 'cat'] },
  { id: 'shoe', peers: ['sock', 'glove', 'car', 'ship'] },
  { id: 'key', peers: ['toothbrush', 'pencil', 'paintbrush', 'carrot'] },
  { id: 'umbrella', peers: ['tree', 'hat', 'ship', 'bell'] },
];

export function generateSilhouetteShadowQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const entry = ASYMMETRIC_SILHOUETTES[(index + normalizedLevel + normalizedGrade) % ASYMMETRIC_SILHOUETTES.length];
  const sourceFlip = (index + normalizedLevel) % 2 === 1;

  const correctVisual = makePictogramVisual(entry.id, {
    silhouette: true,
    flipX: sourceFlip,
    rotation: 0,
  });

  // MEB tipi güçlü gölge çeldiricileri: yatay ters (ayna), 90°/180° dönük, ve benzer siluetli başka nesne
  const distractorCandidates = [
    makePictogramVisual(entry.id, { silhouette: true, flipX: !sourceFlip, rotation: 0 }),
    makePictogramVisual(entry.id, { silhouette: true, flipX: sourceFlip, rotation: 90 }),
    makePictogramVisual(entry.id, { silhouette: true, flipX: sourceFlip, rotation: 180 }),
    ...entry.peers
      .filter((p) => PICTOGRAM_LABELS[p])
      .slice(0, 2)
      .map((peer) => makePictogramVisual(peer, { silhouette: true, flipX: sourceFlip, rotation: 0 })),
  ];

  // Seviye 1'de önce farklı nesneleri ve ters yönü karıştır; ileri seviyede yön/dönüş çeldiricileri ağırlıklı olsun
  const orderedDistractors =
    normalizedLevel <= 2
      ? [distractorCandidates[0], distractorCandidates[3], distractorCandidates[4], distractorCandidates[1], distractorCandidates[2]].filter(Boolean)
      : distractorCandidates;

  const pickedDistractors = orderedDistractors.slice(0, optionCount - 1);
  const choices = shuffle([
    { visualData: correctVisual, correct: true },
    ...pickedDistractors.map((visualData) => ({ visualData, correct: false })),
  ], random);

  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optIdx) => {
    const id = OPTION_IDS[optIdx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });

  return {
    id: `silhouette_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'shadow_reflection',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    audioKey: 'prompt_silhouette_shadow',
    promptText: 'Renkli resmin yönü ve duruşu birebir aynı olan siyah gölgesini bul.',
    voiceText: 'Renkli resme dikkatlice bak. Yönü ve duruşu aynı olan siyah gölgeyi seç.',
    visualData: makePictogramVisual(entry.id, {
      silhouette: false,
      flipX: sourceFlip,
      rotation: 0,
    }),
    options,
    correctOptionId,
    questionData: {
      mode: 'silhouette_shadow',
      pictogram: entry.id,
      flipX: sourceFlip,
    },
    explanation: `Doğru gölge ${PICTOGRAM_LABELS[entry.id] || 'nesnenin'} dış çizgisi ve baktığı yönle birebir aynıdır; ters dönmüş veya farklı şekilleri eleyerek bulabilirsin.`,
  };
}

// ======================================================
// 5. ŞEKİL-ZEMİN / GÖMÜLÜ ŞEKİL BULMA (FIGURE-GROUND)
// ======================================================
const FG_SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon'];
const FG_PICTOGRAMS = ['apple', 'fish', 'bird', 'key', 'umbrella', 'tree', 'house', 'sun', 'moon', 'ship', 'car', 'hat'];
const FG_COLORS = ['#1e293b', '#2563eb', '#dc2626', '#059669', '#9333ea', '#d97706'];

const LAYER_OFFSETS = [
  { dx: -10, dy: -8, scale: 0.78, rotation: 0 },
  { dx: 10, dy: 7, scale: 0.76, rotation: 0 },
  { dx: -6, dy: 11, scale: 0.72, rotation: 0 },
  { dx: 9, dy: -9, scale: 0.72, rotation: 0 },
  { dx: 0, dy: 0, scale: 0.82, rotation: 0 },
];

export function generateFigureGroundQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  // Seviye 1-2: piktogram ağırlıklı; Seviye 3-5: geometrik + piktogram karma & "içinde YOKTUR" modu
  const usePictograms = normalizedLevel <= 2 || index % 2 === 0;
  const findMissing = normalizedLevel >= 3 && index % 3 === 2;
  const pool = usePictograms ? FG_PICTOGRAMS : FG_SHAPES;
  const shuffledPool = shuffle(pool, random);

  const maxAllowedLayers = Math.max(2, pool.length - (optionCount - 1));
  const layerCount = Math.min(
    maxAllowedLayers,
    findMissing ? optionCount - 1 : 4,
    Math.max(3, normalizedLevel >= 4 ? 4 : 3)
  );

  // Eğer "findMissing" ise: (optionCount - 1) seçenek çizimin İÇİNDE, 1 seçenek DIŞINDA.
  // Eğer "findEmbedded" ise: 1 seçenek çizimin İÇİNDE, (optionCount - 1) seçenek DIŞINDA.
  let presentItems;
  let answerItem;
  let distractorItems;

  if (findMissing) {
    const insideCount = Math.max(3, optionCount - 1);
    presentItems = shuffledPool.slice(0, insideCount);
    answerItem = shuffledPool[insideCount];
    distractorItems = presentItems.slice(0, optionCount - 1);
  } else {
    presentItems = shuffledPool.slice(0, layerCount);
    answerItem = presentItems[0];
    distractorItems = shuffledPool.slice(layerCount, layerCount + optionCount - 1);
  }

  const offsets = shuffle(LAYER_OFFSETS, random);
  const colors = shuffle(FG_COLORS, random);

  const layers = presentItems.map((item, idx) => {
    const pos = offsets[idx % offsets.length];
    const color = normalizedLevel >= 4 ? '#1e293b' : colors[idx % colors.length];
    return usePictograms
      ? { pictogram: item, color, ...pos }
      : { shape: item, color, ...pos };
  });

  const makeOptVisual = (item) =>
    usePictograms
      ? makePictogramVisual(item, { wireframe: false })
      : { shape: item, color: '#334155', fill: 'outline' };

  const choices = shuffle([
    { item: answerItem, correct: true },
    ...distractorItems.map((item) => ({ item, correct: false })),
  ], random);

  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optIdx) => {
    const id = OPTION_IDS[optIdx];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: makeOptVisual(choice.item) };
  });

  const promptText = findMissing
    ? 'Aşağıdakilerden hangisi üst üste binmiş çizimin içinde YOKTUR?'
    : 'Üst üste binmiş çizimlerin içinde gizlenen şekil hangisidir?';

  const voiceText = findMissing
    ? 'Üst üste binmiş çizgilere dikkatlice bak. Hangi şekil bu çizimin içinde yoktur?'
    : 'Üst üste binmiş çizgilere dikkatlice bak. Bu çizimin içinde gizli olan şekli bul.';

  return {
    id: `fig_ground_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'figure_ground',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    audioKey: findMissing ? 'prompt_figure_ground_missing' : 'prompt_figure_ground',
    promptText,
    voiceText,
    visualData: {
      kind: 'figure_ground',
      layers,
    },
    options,
    correctOptionId,
    questionData: {
      mode: findMissing ? 'find_missing_from_overlap' : 'find_embedded',
      usePictograms,
      presentItems,
      answerItem,
    },
    explanation: findMissing
      ? 'Diğer tüm şekiller karmaşık çizimin içinde üst üste yer alırken, doğru seçenekteki şekil çizimde hiç bulunmaz.'
      : 'Karmaşık çizgileri tek tek dış sınırlarından takip ettiğinde yalnızca doğru seçenekteki şeklin çizimin içinde gizli olduğunu görebilirsin.',
  };
}
