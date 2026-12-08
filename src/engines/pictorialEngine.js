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
  // Yeni piktogramlar
  snowball: 'kar topu',
  melted_snowman: 'eriyen kardan adam',
  flower_bud: 'çiçek tomurcuğu',
  flower: 'çiçek',
  wilted_flower: 'solmuş çiçek',
  acorn: 'meşe palamudu',
  cake_batter: 'kek hamuru',
  cake: 'pasta',
  cake_slice: 'pasta dilimi',
  milk_bottle: 'süt şişesi',
  cheese: 'peynir',
  cow: 'inek',
  sheep: 'koyun',
  wool: 'yün yumağı',
  sweater: 'kazak',
  ice_cube: 'buz küpü',
  water_drop: 'su damlası',
  puddle: 'su birikintisi',
  leaf_green: 'yeşil yaprak',
  leaf_autumn: 'sonbahar yaprağı',
  clock: 'saat',
  scissors: 'makas',
  hammer: 'çekiç',
  nail: 'çivi',
  guitar: 'gitar',
  drum: 'davul',
  stethoscope: 'stetoskop',
  glasses: 'gözlük',
  eye: 'göz',
  ear: 'kulak',
  hand: 'el',
  foot: 'ayak',
  candle_tall: 'uzun mum',
  candle_short: 'erimiş mum',
  balloon_flat: 'sönük balon',
  balloon: 'şişmiş balon',
  banana_peeled: 'soyulmuş muz',
  pencil_stub: 'kısalmış kalem',
  honey_jar: 'bal kavanozu',
  orange_juice: 'portakal suyu',
  tadpole: 'iribaş',
  frog: 'kurbağa',
  wood_log: 'odun kütüğü',
  chair: 'sandalye',
  brick: 'tuğla',
  wall: 'duvar',
  moon_full: 'dolunay',
  rocket: 'roket',
  train: 'tren',
  soap: 'sabun',
  rainbow: 'gökkuşağı',
  watering_can: 'sulama kabı',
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
// 1. RESİMLİ KAVRAMSAL BENZEŞİM (PICTORIAL ANALOGY) — 30+ TEMİZ ÖRNEK
// ======================================================
const PICTORIAL_ANALOGIES = [
  // Seviye 1-2: Somut, doğrudan eşleşme
  {
    tier: 1,
    a: 'bird', b: 'nest', c: 'bee', answer: 'hive',
    distractors: ['tree', 'aquarium', 'house', 'cloud'],
    explanation: 'Kuş yuvada yaşar; arı da kovanda yaşar.',
  },
  {
    tier: 1,
    a: 'apple', b: 'apple_half', c: 'orange', answer: 'orange_half',
    distractors: ['pear', 'banana', 'cherry', 'apple'],
    explanation: 'Bütün elma ikiye bölününce yarım elma olur; bütün portakal da yarım portakal olur.',
  },
  {
    tier: 1,
    a: 'bird', b: 'nest', c: 'fish', answer: 'aquarium',
    distractors: ['hive', 'tree', 'car', 'house'],
    explanation: 'Kuşun yaşam yeri yuva, balığın yaşam yeri akvaryumdur.',
  },
  {
    tier: 1,
    a: 'raincloud', b: 'umbrella', c: 'sun', answer: 'hat',
    distractors: ['shoe', 'glove', 'sock', 'snowman'],
    explanation: 'Yağmurdan korunmak için şemsiye, güneşten korunmak için şapka kullanırız.',
  },
  {
    tier: 1,
    a: 'hand', b: 'glove', c: 'foot', answer: 'sock',
    distractors: ['hat', 'sweater', 'glasses', 'umbrella'],
    explanation: 'Ele eldiven giyilir; ayağa çorap giyilir.',
  },
  {
    tier: 1,
    a: 'eye', b: 'glasses', c: 'foot', answer: 'shoe',
    distractors: ['glove', 'hat', 'sweater', 'umbrella'],
    explanation: 'Göze gözlük takılır; ayağa ayakkabı giyilir.',
  },
  {
    tier: 1,
    a: 'key', b: 'lock', c: 'toothbrush', answer: 'tooth',
    distractors: ['soap', 'hand', 'foot', 'ear'],
    explanation: 'Anahtar kilide uygundur; diş fırçası da dişe uygundur.',
  },
  {
    tier: 1,
    a: 'hammer', b: 'nail', c: 'key', answer: 'lock',
    distractors: ['scissors', 'pencil', 'paintbrush', 'clock'],
    explanation: 'Çekiç çiviyle birlikte kullanılır; anahtar da kilitle birlikte kullanılır.',
  },
  {
    tier: 1,
    a: 'pencil', b: 'book', c: 'paintbrush', answer: 'palette',
    distractors: ['scissors', 'hammer', 'clock', 'glasses'],
    explanation: 'Kalem kitapla birlikte kullanılır; boya fırçası da boya paletiyle kullanılır.',
  },
  {
    tier: 1,
    a: 'egg', b: 'chick', c: 'seed', answer: 'sprout',
    distractors: ['acorn', 'leaf_autumn', 'apple', 'nest'],
    explanation: 'Yumurtadan civciv çıkar; tohumdan yeşil filiz çıkar.',
  },
  // Seviye 3-4: Hammadde-ürün, bütün-parça, dönüşüm ilişkileri
  {
    tier: 2,
    a: 'cow', b: 'milk_bottle', c: 'sheep', answer: 'wool',
    distractors: ['cheese', 'bread', 'egg', 'apple'],
    explanation: 'İnekten süt elde edilir; koyundan yün elde edilir.',
  },
  {
    tier: 2,
    a: 'wheat', b: 'bread', c: 'milk_bottle', answer: 'cheese',
    distractors: ['water_drop', 'carrot', 'apple', 'wool'],
    explanation: 'Buğdaydan ekmek yapılır; sütten peynir yapılır.',
  },
  {
    tier: 2,
    a: 'wool', b: 'sweater', c: 'dough', answer: 'bread',
    distractors: ['wheat', 'cheese', 'cake_slice', 'shoe'],
    explanation: 'Yünden kazak örülür; hamurdan ekmek pişirilir.',
  },
  {
    tier: 2,
    a: 'cake', b: 'cake_slice', c: 'apple', answer: 'apple_half',
    distractors: ['cake_batter', 'bread', 'pear', 'orange'],
    explanation: 'Bütün pastadan pasta dilimi kesilir; bütün elmadan yarım elma kesilir.',
  },
  {
    tier: 2,
    a: 'caterpillar', b: 'butterfly', c: 'flower_bud', answer: 'flower',
    distractors: ['leaf_green', 'tree', 'bee', 'seed'],
    explanation: 'Tırtıl gelişip kelebek olur; tomurcuk da açılıp çiçek olur.',
  },
  {
    tier: 2,
    a: 'acorn', b: 'tree', c: 'egg', answer: 'hen',
    distractors: ['nest', 'flower', 'rabbit', 'fish'],
    explanation: 'Meşe palamudu büyüyüp ağaç olur; yumurta da büyüyüp tavuk olur.',
  },
  {
    tier: 2,
    a: 'cake_batter', b: 'cake', c: 'dough', answer: 'bread',
    distractors: ['wheat', 'milk_bottle', 'cheese', 'apple'],
    explanation: 'Kek hamuru pişince pasta olur; ekmek hamuru pişince ekmek olur.',
  },
  {
    tier: 2,
    a: 'ice_cube', b: 'water_drop', c: 'snowman', answer: 'melted_snowman',
    distractors: ['snowball', 'cloud', 'sun', 'umbrella'],
    explanation: 'Buz küpü eriyince su damlası olur; kardan adam eriyince erimiş kardan adam olur.',
  },
  {
    tier: 2,
    a: 'hen', b: 'egg', c: 'cow', answer: 'milk_bottle',
    distractors: ['wool', 'bread', 'carrot', 'cheese'],
    explanation: 'Tavuk bize yumurta verir; inek de bize süt verir.',
  },
  {
    tier: 2,
    a: 'snowball', b: 'snowman', c: 'sapling', answer: 'tree',
    distractors: ['leaf_green', 'cloud', 'flower_bud', 'house'],
    explanation: 'Kar topundan kardan adam oluşur; fidandan büyük ağaç oluşur.',
  },
  // Seviye 5: Soyut / işlevsel / dolaylı ilişkiler
  {
    tier: 3,
    a: 'glass_empty', b: 'glass_full', c: 'seed', answer: 'tree',
    distractors: ['acorn', 'leaf_green', 'watering_can', 'cloud'],
    explanation: 'Boş bardak dolup tam haline ulaşır; küçük tohum da büyüyüp tam ağaç haline ulaşır.',
  },
  {
    tier: 3,
    a: 'leaf_green', b: 'leaf_autumn', c: 'flower', answer: 'wilted_flower',
    distractors: ['flower_bud', 'tree', 'sun', 'umbrella'],
    explanation: 'Yeşil yaprak zamanla sonbahar yaprağına döner; taze çiçek de zamanla solmuş çiçeğe döner.',
  },
  {
    tier: 3,
    a: 'ear', b: 'guitar', c: 'eye', answer: 'book',
    distractors: ['drum', 'stethoscope', 'pencil', 'scissors'],
    explanation: 'Kulakla gitar sesi dinlenir; gözle kitap okunur.',
  },
  {
    tier: 3,
    a: 'ice_cube', b: 'puddle', c: 'candle_tall', answer: 'candle_short',
    distractors: ['snowball', 'water_drop', 'clock', 'sun'],
    explanation: 'Buz küpü eriyip su birikintisine dönüşür; uzun mum da eriyip kısalmış muma dönüşür.',
  },
  {
    tier: 3,
    a: 'caterpillar', b: 'cocoon', c: 'cloud', answer: 'raincloud',
    distractors: ['sun', 'moon', 'umbrella', 'tree'],
    explanation: 'Tırtıldan sonraki aşama kozadır; beyaz buluttan sonraki aşama yağmur bulutudur.',
  },
  {
    tier: 3,
    a: 'rabbit', b: 'carrot', c: 'cat', answer: 'fish',
    distractors: ['banana', 'bread', 'cheese', 'acorn'],
    explanation: 'Tavşan havucu sever; kedi de balığı sever.',
  },
  {
    tier: 3,
    a: 'duck', b: 'fish', c: 'bird', answer: 'butterfly',
    distractors: ['cow', 'sheep', 'rabbit', 'car'],
    explanation: 'Ördek ve balık suda hareket eder; kuş ve kelebek havada uçar.',
  },
  {
    tier: 3,
    a: 'bee', b: 'flower', c: 'bird', answer: 'tree',
    distractors: ['aquarium', 'hive', 'fish', 'butterfly'],
    explanation: 'Arı çiçeğe konar; kuş da ağaca konar.',
  },
  {
    tier: 3,
    a: 'water_drop', b: 'puddle', c: 'snowball', answer: 'snowman',
    distractors: ['ice_cube', 'raincloud', 'umbrella', 'sun'],
    explanation: 'Su damlaları birleşip su birikintisi oluşturur; kar topları birleşip kardan adam oluşturur.',
  },
  {
    tier: 3,
    a: 'hand', b: 'scissors', c: 'foot', answer: 'bicycle',
    distractors: ['car', 'airplane', 'ship', 'train'],
    explanation: 'Makas elle çalıştırılır; bisiklet pedalı ayakla çevrilir.',
  },
  // Genişletilmiş Resimli Analoji Havuzu (+20 yeni örnek -> toplam 50)
  {
    tier: 1,
    a: 'cow', b: 'milk_bottle', c: 'bee', answer: 'honey_jar',
    distractors: ['cheese', 'orange_juice', 'bread', 'apple'],
    explanation: 'İnek süt üretir; arı ise bal üretir.',
  },
  {
    tier: 1,
    a: 'banana', b: 'banana_peeled', c: 'orange', answer: 'orange_half',
    distractors: ['apple', 'pear', 'cherry', 'carrot'],
    explanation: 'Muz soyulup yemeye hazır hâle gelir; portakal da kesilip yemeye hazır hâle gelir.',
  },
  {
    tier: 1,
    a: 'tooth', b: 'toothbrush', c: 'hand', answer: 'soap',
    distractors: ['glove', 'scissors', 'pencil', 'clock'],
    explanation: 'Dişler diş fırçasıyla temizlenir; eller sabunla temizlenir.',
  },
  {
    tier: 1,
    a: 'car', b: 'bus', c: 'airplane', answer: 'rocket',
    distractors: ['ship', 'train', 'bicycle', 'chair'],
    explanation: 'Araba ve otobüs karada gider; uçak ve roket gökyüzüne yükselir.',
  },
  {
    tier: 1,
    a: 'balloon_flat', b: 'balloon', c: 'glass_empty', answer: 'glass_full',
    distractors: ['glass_half', 'puddle', 'cloud', 'umbrella'],
    explanation: 'Sönük balon havayla dolar; boş bardak da suyla dolar.',
  },
  {
    tier: 1,
    a: 'egg', b: 'chick', c: 'tadpole', answer: 'frog',
    distractors: ['fish', 'duck', 'rabbit', 'butterfly'],
    explanation: 'Yumurtadan civciv gelişir; iribaştan kurbağa gelişir.',
  },
  {
    tier: 1,
    a: 'orange', b: 'orange_juice', c: 'wheat', answer: 'bread',
    distractors: ['apple', 'milk_bottle', 'cheese', 'honey_jar'],
    explanation: 'Portakaldan portakal suyu elde edilir; buğdaydan ekmek elde edilir.',
  },
  {
    tier: 2,
    a: 'tree', b: 'wood_log', c: 'sheep', answer: 'wool',
    distractors: ['sweater', 'chair', 'leaf_green', 'acorn'],
    explanation: 'Ağaçtan kütük (ahşap) elde edilir; koyundan yün elde edilir.',
  },
  {
    tier: 2,
    a: 'wood_log', b: 'chair', c: 'brick', answer: 'wall',
    distractors: ['tree', 'hammer', 'nail', 'key'],
    explanation: 'Odun kütüğünden sandalye yapılır; tuğlalardan duvar örülür.',
  },
  {
    tier: 2,
    a: 'candle_tall', b: 'candle_short', c: 'pencil', answer: 'pencil_stub',
    distractors: ['book', 'paintbrush', 'scissors', 'clock'],
    explanation: 'Uzun mum yandıkça kısalır; uzun kalem de açıldıkça kısalır.',
  },
  {
    tier: 2,
    a: 'watering_can', b: 'flower', c: 'paintbrush', answer: 'palette',
    distractors: ['pencil', 'book', 'scissors', 'clock'],
    explanation: 'Sulama kabı çiçeğin bakımı için kullanılır; boya fırçası paletle kullanılır.',
  },
  {
    tier: 2,
    a: 'brick', b: 'house', c: 'snowball', answer: 'snowman',
    distractors: ['wall', 'ice_cube', 'umbrella', 'tree'],
    explanation: 'Tuğlalar üst üste konup ev olur; kar topları üst üste konup kardan adam olur.',
  },
  {
    tier: 2,
    a: 'moon', b: 'moon_full', c: 'flower_bud', answer: 'flower',
    distractors: ['sun', 'cloud', 'rainbow', 'leaf_autumn'],
    explanation: 'Hilal büyüyüp dolunay olur; tomurcuk açılıp tam çiçek olur.',
  },
  {
    tier: 2,
    a: 'raincloud', b: 'rainbow', c: 'seed', answer: 'flower',
    distractors: ['snowman', 'ice_cube', 'umbrella', 'puddle'],
    explanation: 'Yağmur bulutundan sonra gökkuşağı ortaya çıkar; tohumdan sonra çiçek ortaya çıkar.',
  },
  {
    tier: 2,
    a: 'train', b: 'bus', c: 'ship', answer: 'fish',
    distractors: ['airplane', 'rocket', 'car', 'bicycle'],
    explanation: 'Tren ve otobüs karada yol alır; gemi ve balık suda ilerler.',
  },
  {
    tier: 3,
    a: 'clock', b: 'candle_short', c: 'sun', answer: 'melted_snowman',
    distractors: ['candle_tall', 'snowball', 'moon_full', 'umbrella'],
    explanation: 'Zaman geçtikçe mum eriyip kısalır; güneş ısıttıkça kardan adam erir.',
  },
  {
    tier: 3,
    a: 'bee', b: 'honey_jar', c: 'hen', answer: 'egg',
    distractors: ['milk_bottle', 'wool', 'cheese', 'bread'],
    explanation: 'Arı bal üretir; tavuk yumurta üretir.',
  },
  {
    tier: 3,
    a: 'stethoscope', b: 'ear', c: 'glasses', answer: 'eye',
    distractors: ['hand', 'foot', 'tooth', 'clock'],
    explanation: 'Stetoskop kulakla dinlemek içindir; gözlük gözle görmek içindir.',
  },
  {
    tier: 3,
    a: 'frog', b: 'water_drop', c: 'bird', answer: 'cloud',
    distractors: ['aquarium', 'puddle', 'fish', 'carrot'],
    explanation: 'Kurbağa suya yakındır; kuş gökyüzündeki bulutlara yakındır.',
  },
  {
    tier: 3,
    a: 'banana', b: 'banana_peeled', c: 'egg', answer: 'cracked_egg',
    distractors: ['hen', 'nest', 'apple_half', 'orange_half'],
    explanation: 'Muzun dış kabuğu soyulup açılır; yumurtanın da dış kabuğu çatlayıp açılır.',
  },
];

export function generatePictorialAnalogyQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  // Sınıf seviyesine göre zorluk bandı:
  // 1. sınıf: L1-3 sadece somut Tier 1, L4-5 en fazla Tier 2 (soyut Tier 3 gelmez)
  // 2. sınıf: L1-2 Tier 1, L3-4 Tier 1-2, L5 Tier 2-3
  // 3-4. sınıf: L1 Tier 1, L2-3 Tier 1-2, L4 Tier 2-3, L5 Tier 3
  let minTier = 1;
  let maxTier = 1;
  if (normalizedGrade === 1) {
    minTier = 1;
    maxTier = normalizedLevel <= 3 ? 1 : 2;
  } else if (normalizedGrade === 2) {
    minTier = normalizedLevel >= 5 ? 2 : 1;
    maxTier = normalizedLevel <= 2 ? 1 : normalizedLevel <= 4 ? 2 : 3;
  } else {
    minTier = normalizedLevel >= 5 ? 3 : normalizedLevel >= 4 ? 2 : 1;
    maxTier = normalizedLevel <= 1 ? 1 : normalizedLevel <= 3 ? 2 : 3;
  }

  const eligible = PICTORIAL_ANALOGIES.filter((entry) => entry.tier >= minTier && entry.tier <= maxTier);
  const pool = eligible.length > 0 ? eligible : PICTORIAL_ANALOGIES;
  const item = pool[(index + normalizedLevel * 3 + normalizedGrade + Math.floor(random() * pool.length)) % pool.length];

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
      tier: item.tier,
      a: item.a,
      b: item.b,
      c: item.c,
      answer: item.answer,
    },
    explanation: item.explanation,
  };
}

// ======================================================
// 2. RESİMLİ KAVRAM SINIFLAMA (PICTORIAL ODD-ONE-OUT) — 24 GRUP
// ======================================================
const PICTORIAL_CLASSIFICATION_GROUPS = [
  // Seviye 1-2: Temel kavram kümeleri
  {
    tier: 1,
    common: ['apple', 'pear', 'banana', 'cherry'],
    odd: 'carrot',
    explanation: 'Elma, armut, muz ve kiraz meyvedir; havuç ise sebzedir.',
  },
  {
    tier: 1,
    common: ['car', 'bus', 'bicycle', 'airplane'],
    odd: 'apple',
    explanation: 'Diğerlerinin hepsi taşıttır; elma ise meyvedir.',
  },
  {
    tier: 1,
    common: ['cat', 'dog', 'rabbit', 'elephant'],
    odd: 'fish',
    explanation: 'Kedi, köpek, tavşan ve fil karada yaşar; balık suda yaşar.',
  },
  {
    tier: 1,
    common: ['hat', 'shoe', 'sock', 'glove'],
    odd: 'book',
    explanation: 'Şapka, ayakkabı, çorap ve eldiven giyilen eşyalardır; kitap okunur.',
  },
  {
    tier: 1,
    common: ['sun', 'moon', 'cloud', 'raincloud'],
    odd: 'tree',
    explanation: 'Güneş, ay ve bulutlar gökyüzündedir; ağaç yeryüzündedir.',
  },
  {
    tier: 1,
    common: ['pencil', 'book', 'paintbrush', 'palette'],
    odd: 'banana',
    explanation: 'Kalem, kitap, fırça ve palet okul ve sanat gerecidir; muz yiyecektir.',
  },
  {
    tier: 1,
    common: ['apple', 'orange', 'cherry', 'pear'],
    odd: 'broccoli',
    explanation: 'Diğerlerinin hepsi meyvedir; brokoli ise sebzedir.',
  },
  {
    tier: 1,
    common: ['bread', 'cheese', 'cake', 'apple'],
    odd: 'key',
    explanation: 'Ekmek, peynir, pasta ve elma yiyecektir; anahtar yenmez.',
  },
  {
    tier: 1,
    common: ['cow', 'sheep', 'cat', 'dog'],
    odd: 'car',
    explanation: 'İnek, koyun, kedi ve köpek canlı hayvanlardır; araba taşıttır.',
  },
  {
    tier: 1,
    common: ['eye', 'ear', 'hand', 'foot'],
    odd: 'glasses',
    explanation: 'Göz, kulak, el ve ayak vücudumuzun bölümleridir; gözlük ise bir eşyadır.',
  },
  // Seviye 3-4: İşlev ve alt sınıf ayrımları
  {
    tier: 2,
    common: ['bird', 'bee', 'butterfly', 'airplane'],
    odd: 'ship',
    explanation: 'Diğerlerinin hepsi havada uçar; gemi ise denizde yüzer.',
  },
  {
    tier: 2,
    common: ['bird', 'duck', 'hen', 'chick'],
    odd: 'cat',
    explanation: 'Kuş, ördek, tavuk ve civciv kanatlı ve gagalı hayvanlardır; kedi değildir.',
  },
  {
    tier: 2,
    common: ['seed', 'sprout', 'sapling', 'tree'],
    odd: 'watering_can',
    explanation: 'Tohum, filiz, fidan ve ağaç canlı bitki aşamalarıdır; sulama kabı ise bahçe aracıdır.',
  },
  {
    tier: 2,
    common: ['car', 'bus', 'ship', 'airplane'],
    odd: 'elephant',
    explanation: 'Araba, otobüs, gemi ve uçak ulaşım aracıdır; fil canlı bir hayvandır.',
  },
  {
    tier: 2,
    common: ['sweater', 'hat', 'glove', 'sock'],
    odd: 'umbrella',
    explanation: 'Kazak, şapka, eldiven ve çorap doğrudan giyilir; şemsiye elde taşınır.',
  },
  {
    tier: 2,
    common: ['hammer', 'scissors', 'key', 'paintbrush'],
    odd: 'chair',
    explanation: 'Çekiç, makas, anahtar ve fırça elle kullanılan küçük araçlardır; sandalye ise mobilyadır.',
  },
  {
    tier: 2,
    common: ['flower', 'tree', 'leaf_green', 'sprout'],
    odd: 'snowman',
    explanation: 'Çiçek, ağaç, yaprak ve filiz bitkidir; kardan adam kardan yapılmıştır.',
  },
  {
    tier: 2,
    common: ['milk_bottle', 'cheese', 'bread', 'cake'],
    odd: 'glass_empty',
    explanation: 'Süt, peynir, ekmek ve pasta yenip içilen besinlerdir; boş bardak ise yalnızca kaptır.',
  },
  // Seviye 5: İnce kavramsal ayrımlar
  {
    tier: 3,
    common: ['car', 'bus', 'bicycle', 'house'],
    odd: 'cow',
    explanation: 'Araba, otobüs, bisiklet ve ev insan yapımı cansız varlıklardır; inek canlıdır.',
  },
  {
    tier: 3,
    common: ['ice_cube', 'snowball', 'snowman', 'raincloud'],
    odd: 'sun',
    explanation: 'Buz, kar topu, kardan adam ve yağmur bulutu soğuk/su döngüsüyle ilgilidir; güneş ısı ve ışık kaynağıdır.',
  },
  {
    tier: 3,
    common: ['dog', 'cat', 'cow', 'sheep'],
    odd: 'duck',
    explanation: 'Köpek, kedi, inek ve koyun dört ayaklı memeli hayvanlardır; ördek ise iki ayaklı kanatlı bir kuştur.',
  },
  {
    tier: 3,
    common: ['apple_half', 'orange_half', 'cake_slice', 'banana_peeled'],
    odd: 'apple',
    explanation: 'Diğer tüm yiyecekler kesilmiş, dilimlenmiş veya soyulmuştur; bütün elma ise hiç açılmamış tam hâldedir.',
  },
  {
    tier: 3,
    common: ['cow', 'sheep', 'hen', 'bee'],
    odd: 'elephant',
    explanation: 'İnek, koyun, tavuk ve arı besin/ürün (süt, yün, yumurta, bal) aldığımız çiftlik canlılarıdır; fil vahşi doğa hayvanıdır.',
  },
  {
    tier: 3,
    common: ['glasses', 'stethoscope', 'clock', 'scissors'],
    odd: 'carrot',
    explanation: 'Gözlük, stetoskop, saat ve makas insan yapımı aletlerdir; havuç doğal bir sebzedir.',
  },
  // Genişletilmiş Resimli Sınıflama Havuzu (+21 yeni grup -> toplam 45)
  {
    tier: 1,
    common: ['car', 'bus', 'train', 'bicycle'],
    odd: 'ship',
    explanation: 'Araba, otobüs, tren ve bisiklet karada gider; gemi denizde yüzer.',
  },
  {
    tier: 1,
    common: ['apple', 'banana', 'orange', 'pear'],
    odd: 'chair',
    explanation: 'Elma, muz, portakal ve armut meyvedir; sandalye eşyadır.',
  },
  {
    tier: 1,
    common: ['cat', 'dog', 'rabbit', 'frog'],
    odd: 'rocket',
    explanation: 'Kedi, köpek, tavşan ve kurbağa canlı hayvandır; roket uzay aracıdır.',
  },
  {
    tier: 1,
    common: ['milk_bottle', 'orange_juice', 'glass_full', 'water_drop'],
    odd: 'bread',
    explanation: 'Süt, portakal suyu, dolu bardak ve su damlası sıvıdır; ekmek katı yiyecektir.',
  },
  {
    tier: 1,
    common: ['sun', 'moon', 'moon_full', 'rainbow'],
    odd: 'brick',
    explanation: 'Güneş, ay, dolunay ve gökkuşağı gökyüzünde görülür; tuğla yapı malzemesidir.',
  },
  {
    tier: 1,
    common: ['bee', 'butterfly', 'caterpillar', 'bird'],
    odd: 'train',
    explanation: 'Arı, kelebek, tırtıl ve kuş doğadaki canlılardır; tren taşıttır.',
  },
  {
    tier: 1,
    common: ['honey_jar', 'cheese', 'bread', 'cake'],
    odd: 'soap',
    explanation: 'Bal, peynir, ekmek ve pasta yenir; sabun temizlik içindir.',
  },
  {
    tier: 2,
    common: ['soap', 'toothbrush', 'water_drop', 'tooth'],
    odd: 'hammer',
    explanation: 'Sabun, diş fırçası, su ve diş kişisel temizlikle ilgilidir; çekiç tamir aletidir.',
  },
  {
    tier: 2,
    common: ['brick', 'wall', 'house', 'wood_log'],
    odd: 'banana',
    explanation: 'Tuğla, duvar, ev ve kütük yapı/inşa ile ilgilidir; muz meyvedir.',
  },
  {
    tier: 2,
    common: ['fish', 'frog', 'tadpole', 'duck'],
    odd: 'hen',
    explanation: 'Balık, kurbağa, iribaş ve ördek suda yaşar veya yüzer; tavuk karada yaşar.',
  },
  {
    tier: 2,
    common: ['pencil', 'pencil_stub', 'book', 'scissors'],
    odd: 'cheese',
    explanation: 'Kalemler, kitap ve makas kırtasiye gerecidir; peynir yiyecektir.',
  },
  {
    tier: 2,
    common: ['airplane', 'rocket', 'bird', 'butterfly'],
    odd: 'train',
    explanation: 'Uçak, roket, kuş ve kelebek gökyüzünde uçar; tren rayda gider.',
  },
  {
    tier: 2,
    common: ['watering_can', 'seed', 'flower', 'tree'],
    odd: 'guitar',
    explanation: 'Sulama kabı, tohum, çiçek ve ağaç bahçe/bitki bakımıyla ilgilidir; gitar müzik aletidir.',
  },
  {
    tier: 2,
    common: ['candle_tall', 'candle_short', 'sun', 'moon_full'],
    odd: 'lock',
    explanation: 'Mumlar, güneş ve dolunay ışık saçar; kilit ışık kaynağı değildir.',
  },
  {
    tier: 3,
    common: ['bird', 'duck', 'bee', 'butterfly'],
    odd: 'fish',
    explanation: 'Kuş, ördek, arı ve kelebek kanatlı hayvanlardır; balık ise kanatsız su canlısıdır.',
  },
  {
    tier: 3,
    common: ['egg', 'tadpole', 'caterpillar', 'seed'],
    odd: 'chair',
    explanation: 'Yumurta, iribaş, tırtıl ve tohum büyüyüp dönüşen canlı aşamalarıdır; sandalye cansızdır.',
  },
  {
    tier: 3,
    common: ['balloon', 'snowball', 'orange', 'moon_full'],
    odd: 'brick',
    explanation: 'Balon, kar topu, portakal ve dolunay yuvarlak biçimlidir; tuğla köşelidir.',
  },
  {
    tier: 3,
    common: ['orange_juice', 'honey_jar', 'milk_bottle', 'cheese'],
    odd: 'nail',
    explanation: 'Portakal suyu, bal, süt ve peynir mutfakta bulunan besinlerdir; çivi metal yapı malzemesidir.',
  },
  {
    tier: 3,
    common: ['key', 'nail', 'hammer', 'scissors'],
    odd: 'wool',
    explanation: 'Anahtar, çivi, çekiç ve makas metal parça içerir; yün yumağı yumuşak liftir.',
  },
  {
    tier: 3,
    common: ['balloon_flat', 'glass_empty', 'candle_short', 'pencil_stub'],
    odd: 'candle_tall',
    explanation: 'Sönük balon, boş bardak, erimiş mum ve kısalmış kalem kullanılıp tükenmiş nesnelerdir; uzun mum ise tam ve eksiksizdir.',
  },
  {
    tier: 3,
    common: ['rainbow', 'raincloud', 'puddle', 'umbrella'],
    odd: 'snowman',
    explanation: 'Gökkuşağı, yağmur bulutu, su birikintisi ve şemsiye yağmurlu havayla ilgilidir; kardan adam karlı kış havasıyla ilgilidir.',
  },
];

const recentPictorialClassificationGroups = [];

function validatePictorialClassificationQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options)) return false;
  if (question.options.length !== expectedOptionCount) return false;
  if (!question.explanation || !question.promptText) return false;

  const seenIds = new Set();
  const seenPicts = new Set();
  let correctCount = 0;
  let oddPict = null;

  for (const opt of question.options) {
    if (!opt || !opt.id || seenIds.has(opt.id)) return false;
    seenIds.add(opt.id);
    const pic = opt.visualData?.pictogram;
    if (opt.visualData?.kind !== 'pictogram' || !pic || !PICTOGRAM_LABELS[pic]) return false;
    if (seenPicts.has(pic)) return false;
    seenPicts.add(pic);
    if (opt.id === question.correctOptionId) {
      correctCount += 1;
      oddPict = pic;
    }
  }

  return correctCount === 1 && oddPict === question.questionData?.odd;
}

function buildPictorialClassificationFromGroup(group, normalizedGrade, normalizedLevel, index, optionCount, random) {
  const uniqueCommon = [...new Set(group.common)].filter(
    (p) => p !== group.odd && Boolean(PICTOGRAM_LABELS[p])
  );
  const selectedCommon = shuffle(uniqueCommon, random).slice(0, optionCount - 1);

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
    promptText: 'Diğerlerinden farklı olan resmi bul.',
    voiceText: 'Resimlere dikkatlice bak. Diğerlerinden farklı olan resmi seç.',
    options,
    correctOptionId,
    questionData: {
      mode: 'pictorial_odd_one_out',
      ruleMode: 'pictorial_category',
      tier: group.tier,
      odd: group.odd,
    },
    explanation: group.explanation,
  };
}

export function generatePictorialClassificationQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  // Sınıf seviyesine göre zorluk bandı:
  // 1. sınıf: L1-3 yalnızca somut Tier 1, L4-5 en fazla Tier 2 (soyut Tier 3 gelmez)
  // 2. sınıf: L1-2 Tier 1, L3-4 Tier 1-2, L5 Tier 2-3
  // 3-4. sınıf: L1 Tier 1, L2-3 Tier 1-2, L4 Tier 2-3, L5 Tier 3
  let minTier = 1;
  let maxTier = 1;
  if (normalizedGrade === 1) {
    minTier = 1;
    maxTier = normalizedLevel <= 3 ? 1 : 2;
  } else if (normalizedGrade === 2) {
    minTier = normalizedLevel >= 5 ? 2 : 1;
    maxTier = normalizedLevel <= 2 ? 1 : normalizedLevel <= 4 ? 2 : 3;
  } else {
    minTier = normalizedLevel >= 5 ? 3 : normalizedLevel >= 4 ? 2 : 1;
    maxTier = normalizedLevel <= 1 ? 1 : normalizedLevel <= 3 ? 2 : 3;
  }

  const eligible = PICTORIAL_CLASSIFICATION_GROUPS.filter(
    (g) => g.tier >= minTier && g.tier <= maxTier && g.common.length >= optionCount - 1
  );
  const groupPool = eligible.length > 0 ? eligible : PICTORIAL_CLASSIFICATION_GROUPS;
  const startOffset = (index + normalizedLevel * 2 + normalizedGrade + Math.floor(random() * groupPool.length)) % groupPool.length;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidateIdx = (startOffset + attempt) % groupPool.length;
    const group = groupPool[candidateIdx];
    const groupKey = `${group.tier}:${group.odd}:${group.common.join(',')}`;

    // Tur içinde aynı resimli grubun art arda tekrarını önle
    if (
      random === Math.random &&
      attempt < groupPool.length - 1 &&
      groupPool.length > 4 &&
      recentPictorialClassificationGroups.includes(groupKey)
    ) {
      continue;
    }

    const question = buildPictorialClassificationFromGroup(
      group,
      normalizedGrade,
      normalizedLevel,
      index,
      optionCount,
      random
    );

    if (validatePictorialClassificationQuestion(question, optionCount)) {
      if (random === Math.random) {
        recentPictorialClassificationGroups.push(groupKey);
        if (recentPictorialClassificationGroups.length > 6) {
          recentPictorialClassificationGroups.shift();
        }
      }
      return question;
    }
  }

  return buildPictorialClassificationFromGroup(
    PICTORIAL_CLASSIFICATION_GROUPS[0],
    normalizedGrade,
    normalizedLevel,
    index,
    optionCount,
    random
  );
}

// ======================================================
// 3. GÖRSEL OLAY SIRALAMA (STORY / CAUSE-EFFECT ORDER) — 16 GERÇEK SÜREÇ
// ======================================================
const VISUAL_STORIES = [
  {
    id: 'plant_growth',
    tier: 1,
    frames: ['seed', 'sprout', 'sapling', 'tree'],
    distractors: ['apple', 'cloud', 'carrot', 'house'],
    explanation: 'Bitki önce tohumdur, sonra filizlenir, fidan olur ve sonunda büyük bir ağaca dönüşür.',
  },
  {
    id: 'chick_hatch',
    tier: 1,
    frames: ['egg', 'cracked_egg', 'chick', 'hen'],
    distractors: ['nest', 'duck', 'fish', 'butterfly'],
    explanation: 'Önce sağlam yumurta vardır, sonra yumurta çatlar, içinden civciv çıkar ve büyüyünce tavuk olur.',
  },
  {
    id: 'butterfly_life',
    tier: 1,
    frames: ['egg', 'caterpillar', 'cocoon', 'butterfly'],
    distractors: ['bee', 'bird', 'tree', 'apple'],
    explanation: 'Kelebeğin yaşam döngüsü: yumurta → tırtıl → koza → kelebek sırasıyla ilerler.',
  },
  {
    id: 'bread_making',
    tier: 1,
    frames: ['wheat', 'dough', 'bread'],
    distractors: ['apple', 'carrot', 'glass_full', 'tree'],
    explanation: 'Önce buğday toplanır, unla hamur yoğrulur ve pişirilince ekmek olur.',
  },
  {
    id: 'glass_filling',
    tier: 1,
    frames: ['glass_empty', 'glass_half', 'glass_full'],
    distractors: ['umbrella', 'raincloud', 'apple_half', 'aquarium'],
    explanation: 'Bardak önce boştur, sonra yarıya kadar dolar ve en sonunda tam dolar.',
  },
  {
    id: 'snowman_melt',
    tier: 1,
    frames: ['snowball', 'snowman', 'melted_snowman'],
    distractors: ['umbrella', 'cloud', 'hat', 'tree'],
    explanation: 'Kar topundan kardan adam yapılır, hava ısınınca kardan adam erir.',
  },
  {
    id: 'flower_bloom',
    tier: 1,
    frames: ['seed', 'flower_bud', 'flower', 'wilted_flower'],
    distractors: ['leaf_autumn', 'apple', 'bee', 'sun'],
    explanation: 'Tohumdan tomurcuk çıkar, tomurcuk açılıp çiçek olur, zamanla çiçek solar.',
  },
  {
    id: 'cake_baking',
    tier: 1,
    frames: ['cake_batter', 'cake', 'cake_slice'],
    distractors: ['bread', 'cheese', 'apple', 'milk_bottle'],
    explanation: 'Önce kek hamuru hazırlanır, fırında pasta olur ve kesilince pasta dilimi servis edilir.',
  },
  {
    id: 'milk_to_cheese',
    tier: 2,
    frames: ['cow', 'milk_bottle', 'cheese'],
    distractors: ['sheep', 'bread', 'egg', 'carrot'],
    explanation: 'İnekten süt sağılır, sütten de peynir yapılır.',
  },
  {
    id: 'wool_to_sweater',
    tier: 2,
    frames: ['sheep', 'wool', 'sweater'],
    distractors: ['cow', 'hat', 'shoe', 'glove'],
    explanation: 'Koyundan yün elde edilir, yün eğrilip yumak olur ve örülünce kazak yapılır.',
  },
  {
    id: 'ice_melting',
    tier: 2,
    frames: ['ice_cube', 'water_drop', 'puddle'],
    distractors: ['snowball', 'cloud', 'glass_full', 'umbrella'],
    explanation: 'Buz küpü ısınarak erir, su damlasına dönüşür ve yerde su birikintisi oluşturur.',
  },
  {
    id: 'rainy_day',
    tier: 2,
    frames: ['cloud', 'raincloud', 'umbrella', 'sun'],
    distractors: ['moon', 'hat', 'snowman', 'ship'],
    explanation: 'Önce bulutlar toplanır, yağmur yağar, şemsiye açılır ve yağmur bitince güneş açar.',
  },
  {
    id: 'fruit_cutting',
    tier: 2,
    frames: ['tree', 'apple', 'apple_half'],
    distractors: ['orange_half', 'carrot', 'pear', 'seed'],
    explanation: 'Elma önce ağaçta yetişir, bütün elma olarak toplanır ve kesilince yarım elma olur.',
  },
  {
    id: 'oak_life',
    tier: 3,
    frames: ['acorn', 'sprout', 'sapling', 'tree'],
    distractors: ['flower', 'leaf_autumn', 'apple', 'carrot'],
    explanation: 'Meşe palamudu toprağa düşer, filizlenir, fidan olur ve koca bir meşe ağacına dönüşür.',
  },
  {
    id: 'seasons_leaf',
    tier: 3,
    frames: ['sprout', 'leaf_green', 'leaf_autumn', 'snowman'],
    distractors: ['sun', 'flower', 'umbrella', 'apple'],
    explanation: 'İlkbaharda filiz çıkar, yazın yeşil yaprak olur, sonbaharda yaprak sararır ve kışın kar yağar.',
  },
  {
    id: 'water_cycle_rain',
    tier: 3,
    frames: ['cloud', 'raincloud', 'water_drop', 'puddle'],
    distractors: ['sun', 'ice_cube', 'snowball', 'tree'],
    explanation: 'Bulut yoğunlaşıp yağmur bulutu olur, yağmur damlaları yağar ve yerde su birikintisi oluşur.',
  },
  // Genişletilmiş Görsel Olay Sıralama Havuzu (+20 yeni senaryo -> toplam 36)
  {
    id: 'balloon_inflate',
    tier: 1,
    frames: ['balloon_flat', 'balloon', 'cloud'],
    distractors: ['umbrella', 'hat', 'shoe', 'apple'],
    explanation: 'Balon önce sönüktür, şişirilince büyür ve gökyüzündeki bulutlara doğru yükselir.',
  },
  {
    id: 'banana_eat',
    tier: 1,
    frames: ['tree', 'banana', 'banana_peeled'],
    distractors: ['apple', 'orange_half', 'carrot', 'bread'],
    explanation: 'Muz ağaçtan toplanır, bütün hâldedir ve yenmek için kabuğu soyulur.',
  },
  {
    id: 'orange_juicing',
    tier: 1,
    frames: ['orange', 'orange_half', 'orange_juice'],
    distractors: ['apple', 'milk_bottle', 'cheese', 'banana'],
    explanation: 'Bütün portakal ikiye kesilir ve sıkılınca bardakta portakal suyu olur.',
  },
  {
    id: 'honey_making',
    tier: 1,
    frames: ['flower', 'bee', 'hive', 'honey_jar'],
    distractors: ['milk_bottle', 'cheese', 'apple', 'bread'],
    explanation: 'Arı çiçekten polen toplar, kovanına taşır ve sonunda kavanozlara dolan bal oluşur.',
  },
  {
    id: 'frog_life',
    tier: 1,
    frames: ['egg', 'tadpole', 'frog'],
    distractors: ['fish', 'duck', 'butterfly', 'chick'],
    explanation: 'Kurbağanın yaşam döngüsü: önce yumurta, sonra suda yüzen iribaş ve büyüyünce kurbağa olur.',
  },
  {
    id: 'candle_burn',
    tier: 1,
    frames: ['candle_tall', 'clock', 'candle_short'],
    distractors: ['sun', 'ice_cube', 'pencil', 'hat'],
    explanation: 'Uzun mum yakılır, zaman geçtikçe eriyip kısa bir muma dönüşür.',
  },
  {
    id: 'pencil_wear',
    tier: 1,
    frames: ['pencil', 'book', 'pencil_stub'],
    distractors: ['scissors', 'paintbrush', 'key', 'clock'],
    explanation: 'Uzun kalemle kitap/defter dolduruldukça kalem açılır ve kısalır.',
  },
  {
    id: 'glass_drinking',
    tier: 1,
    frames: ['glass_full', 'glass_half', 'glass_empty'],
    distractors: ['orange_juice', 'milk_bottle', 'puddle', 'umbrella'],
    explanation: 'Dolu bardaktan su içildikçe önce yarıya iner, sonunda tamamen boşalır.',
  },
  {
    id: 'hand_washing',
    tier: 1,
    frames: ['hand', 'soap', 'water_drop'],
    distractors: ['glove', 'toothbrush', 'shoe', 'hat'],
    explanation: 'Eller sabunla köpürtülür ve suyla durulanarak tertemiz olur.',
  },
  {
    id: 'tooth_brushing',
    tier: 1,
    frames: ['apple', 'toothbrush', 'tooth'],
    distractors: ['soap', 'shoe', 'pencil', 'book'],
    explanation: 'Yemek/meyve yedikten sonra diş fırçasıyla dişler fırçalanır ve dişler parlar.',
  },
  {
    id: 'wood_to_chair',
    tier: 2,
    frames: ['tree', 'wood_log', 'hammer', 'chair'],
    distractors: ['brick', 'wall', 'house', 'book'],
    explanation: 'Ağaçtan elde edilen kütük marangoz aletleriyle işlenir ve sonunda sandalye yapılır.',
  },
  {
    id: 'brick_to_house',
    tier: 2,
    frames: ['brick', 'wall', 'house'],
    distractors: ['chair', 'wood_log', 'tree', 'car'],
    explanation: 'Tuğlalar dizilip duvar örülür, duvarlar birleşince ev inşa edilir.',
  },
  {
    id: 'watering_flower',
    tier: 2,
    frames: ['seed', 'watering_can', 'sprout', 'flower'],
    distractors: ['wilted_flower', 'umbrella', 'snowman', 'apple'],
    explanation: 'Tohum ekilir, sulama kabıyla sulanır, filizlenir ve sonunda güzel bir çiçek açar.',
  },
  {
    id: 'rainbow_after_rain',
    tier: 2,
    frames: ['cloud', 'raincloud', 'sun', 'rainbow'],
    distractors: ['moon', 'snowman', 'umbrella', 'tree'],
    explanation: 'Bulutlar yağmur yağdırır, ardından güneş açınca gökyüzünde gökkuşağı belirir.',
  },
  {
    id: 'day_to_night',
    tier: 2,
    frames: ['sun', 'cloud', 'moon', 'moon_full'],
    distractors: ['rainbow', 'umbrella', 'raincloud', 'clock'],
    explanation: 'Gündüz güneş parlar, akşam bulutların ardından ay doğar ve gece dolunay parlar.',
  },
  {
    id: 'painting_art',
    tier: 2,
    frames: ['palette', 'paintbrush', 'book'],
    distractors: ['pencil', 'scissors', 'hammer', 'clock'],
    explanation: 'Önce palete boya hazırlanır, fırçayla alınır ve resim defterine/kitaba boyanır.',
  },
  {
    id: 'ice_to_steam_sun',
    tier: 2,
    frames: ['ice_cube', 'sun', 'water_drop', 'puddle'],
    distractors: ['snowball', 'snowman', 'cloud', 'umbrella'],
    explanation: 'Buz küpü güneşin sıcaklığıyla eriyip damlalara dönüşür ve su birikintisi oluşturur.',
  },
  {
    id: 'apple_harvest_cut',
    tier: 3,
    frames: ['seed', 'tree', 'apple', 'apple_half'],
    distractors: ['orange_half', 'pear', 'carrot', 'flower'],
    explanation: 'Tohum büyüyüp elma ağacı olur, ağaçta bütün elma yetişir ve kesilince yarım elma olur.',
  },
  {
    id: 'baking_wheat_full',
    tier: 3,
    frames: ['seed', 'wheat', 'dough', 'bread'],
    distractors: ['cake', 'cheese', 'milk_bottle', 'apple'],
    explanation: 'Tohumdan buğday yetişir, buğday un olup hamur yoğrulur ve fırında ekmek pişer.',
  },
  {
    id: 'farm_to_cake',
    tier: 3,
    frames: ['hen', 'egg', 'cake_batter', 'cake'],
    distractors: ['bread', 'cheese', 'milk_bottle', 'apple'],
    explanation: 'Tavuktan yumurta alınır, kek hamuruna katılır ve fırında pasta pişirilir.',
  },
];

const recentStoryIds = [];
const recentSilhouetteIds = [];

export function validateStoryOrderQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const optPicts = question.options.map((opt) => opt.visualData?.pictogram).filter(Boolean);
  if (optPicts.length !== question.options.length || new Set(optPicts).size !== optPicts.length) return false;
  if (optPicts.some((p) => !PICTOGRAM_LABELS[p])) return false;

  const seq = question.visualData.sequence || [];
  const nullCount = seq.filter((cell) => cell === null).length;
  if (nullCount !== 1) return false;
  if (seq.some((cell) => cell !== null && !PICTOGRAM_LABELS[cell.pictogram])) return false;

  const expectedAnswer = question.questionData?.answer;
  return Boolean(expectedAnswer) && correctOpts[0].visualData?.pictogram === expectedAnswer;
}

function buildStoryOrderFromStory(story, normalizedGrade, normalizedLevel, index, optionCount, random) {
  const frames =
    normalizedGrade === 1 && normalizedLevel <= 2 && story.frames.length === 4
      ? [story.frames[0], story.frames[1], story.frames[3]]
      : story.frames;

  // Sınıf & seviye merdiveni:
  // L1 veya 1. Sınıf L1-2: son kare (doğal akış sonucu); L2: ilk veya son; L3-5: ara (neden-sonuç orta) kareler ağırlıklı
  const missingIdx =
    normalizedLevel === 1
      ? frames.length - 1
      : normalizedLevel === 2
        ? (index % 2 === 0 ? frames.length - 1 : 0)
        : normalizedLevel >= 4 && frames.length >= 3
          ? 1 + (index % (frames.length - 2))
          : (index + normalizedLevel) % frames.length;
  const answerPictogram = frames[missingIdx];

  // Yakın çeldirici: aynı hikayenin diğer zaman aşamaları + kavramsal ilişkili nesneler
  const otherStoryFrames = frames.filter((p) => p !== answerPictogram && PICTOGRAM_LABELS[p]);
  const validStoryDistractors = (story.distractors || []).filter((p) => p !== answerPictogram && PICTOGRAM_LABELS[p]);
  const distractorPool = [
    ...shuffle(otherStoryFrames, random).slice(0, Math.min(2, optionCount - 2)),
    ...shuffle(validStoryDistractors, random),
    ...shuffle(Object.keys(PICTOGRAM_LABELS), random),
  ].filter((p, idx, arr) => p !== answerPictogram && PICTOGRAM_LABELS[p] && arr.indexOf(p) === idx);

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
  const posRule = missingIdx === 0 ? 'story_start' : missingIdx === frames.length - 1 ? 'story_end' : 'story_middle';

  return {
    id: `story_order_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'story_order',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    ruleType: posRule,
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

export function generateStoryOrderQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  // Sınıf-temelli zorluk bandı
  let minTier = 1;
  let maxTier = 1;
  if (normalizedGrade === 1) {
    minTier = 1;
    maxTier = normalizedLevel <= 3 ? 1 : 2;
  } else if (normalizedGrade === 2) {
    minTier = normalizedLevel >= 5 ? 2 : 1;
    maxTier = normalizedLevel <= 2 ? 1 : normalizedLevel <= 4 ? 2 : 3;
  } else {
    minTier = normalizedLevel >= 4 ? 2 : 1;
    maxTier = normalizedLevel <= 1 ? 1 : normalizedLevel <= 3 ? 2 : 3;
  }

  const eligibleStories = VISUAL_STORIES.filter((s) => s.tier >= minTier && s.tier <= maxTier);
  const storyPool = eligibleStories.length > 0 ? eligibleStories : VISUAL_STORIES;
  const startIdx = (index + normalizedLevel * 2 + normalizedGrade + Math.floor(random() * storyPool.length)) % storyPool.length;

  for (let attempt = 0; attempt < Math.min(14, storyPool.length + 4); attempt += 1) {
    const story = storyPool[(startIdx + attempt) % storyPool.length];
    if (
      random === Math.random &&
      attempt < storyPool.length - 1 &&
      storyPool.length > 5 &&
      recentStoryIds.includes(story.id)
    ) {
      continue;
    }
    const candidate = buildStoryOrderFromStory(story, normalizedGrade, normalizedLevel, index, optionCount, random);
    if (validateStoryOrderQuestion(candidate, optionCount)) {
      if (random === Math.random) {
        recentStoryIds.push(story.id);
        if (recentStoryIds.length > 8) recentStoryIds.shift();
      }
      return candidate;
    }
  }

  return buildStoryOrderFromStory(VISUAL_STORIES[0], normalizedGrade, normalizedLevel, index, optionCount, random);
}

// ======================================================
// 4. NESNE SİLUETİ GÖLGE (PICTORIAL SILHOUETTE SHADOW)
// ======================================================
// Yalnızca yatay eksende kesinlikle asimetrik olan siluetler (yatay simetrik rocket/chair/umbrella çıkarıldı!)
const ASYMMETRIC_SILHOUETTES = [
  { id: 'bird', peers: ['duck', 'hen', 'airplane', 'fish'] },
  { id: 'rabbit', peers: ['cat', 'dog', 'elephant', 'duck'] },
  { id: 'elephant', peers: ['dog', 'cat', 'rabbit', 'cow'] },
  { id: 'cat', peers: ['dog', 'rabbit', 'hen', 'sheep'] },
  { id: 'dog', peers: ['cat', 'elephant', 'rabbit', 'cow'] },
  { id: 'duck', peers: ['bird', 'hen', 'fish', 'ship'] },
  { id: 'fish', peers: ['bird', 'duck', 'airplane', 'banana'] },
  { id: 'ship', peers: ['airplane', 'car', 'house', 'train'] },
  { id: 'airplane', peers: ['bird', 'ship', 'fish', 'car'] },
  { id: 'caterpillar', peers: ['fish', 'banana', 'carrot', 'duck'] },
  { id: 'hen', peers: ['duck', 'bird', 'rabbit', 'cat'] },
  { id: 'shoe', peers: ['sock', 'glove', 'car', 'ship'] },
  { id: 'key', peers: ['toothbrush', 'pencil', 'paintbrush', 'hammer'] },
  { id: 'guitar', peers: ['hammer', 'key', 'toothbrush', 'scissors'] },
  { id: 'hammer', peers: ['key', 'guitar', 'scissors', 'nail'] },
  { id: 'leaf_green', peers: ['water_drop', 'flower_bud', 'acorn', 'pear'] },
  { id: 'hand', peers: ['glove', 'foot', 'flower', 'tree'] },
  { id: 'watering_can', peers: ['ship', 'car', 'train', 'shoe'] },
  { id: 'train', peers: ['bus', 'car', 'ship', 'airplane'] },
];

export function validateSilhouetteShadowQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const srcPict = question.visualData.pictogram;
  const srcFlip = Boolean(question.visualData.flipX);
  if (!PICTOGRAM_LABELS[srcPict]) return false;

  const keys = question.options.map((opt) => {
    const vd = opt.visualData;
    if (!vd || !PICTOGRAM_LABELS[vd.pictogram]) return '';
    return `${vd.pictogram}|${Boolean(vd.flipX)}|${vd.rotation || 0}`;
  });
  if (keys.some((k) => !k) || new Set(keys).size !== keys.length) return false;

  const targetKey = `${srcPict}|${srcFlip}|0`;
  const matches = question.options.filter((opt) => {
    const vd = opt.visualData;
    return `${vd.pictogram}|${Boolean(vd.flipX)}|${vd.rotation || 0}` === targetKey;
  });
  return matches.length === 1 && matches[0].id === question.correctOptionId;
}

function buildSilhouetteQuestionFromEntry(entry, normalizedGrade, normalizedLevel, index, optionCount, random) {
  const sourceFlip = (index + normalizedLevel) % 2 === 1;

  const correctVisual = makePictogramVisual(entry.id, {
    silhouette: true,
    flipX: sourceFlip,
    rotation: 0,
  });

  const peerVisuals = entry.peers
    .filter((p) => p !== entry.id && PICTOGRAM_LABELS[p])
    .map((peer) => makePictogramVisual(peer, { silhouette: true, flipX: sourceFlip, rotation: 0 }));

  const flipTrap = makePictogramVisual(entry.id, { silhouette: true, flipX: !sourceFlip, rotation: 0 });
  const rot90 = makePictogramVisual(entry.id, { silhouette: true, flipX: sourceFlip, rotation: 90 });
  const rot180 = makePictogramVisual(entry.id, { silhouette: true, flipX: sourceFlip, rotation: 180 });
  const rot270 = makePictogramVisual(entry.id, { silhouette: true, flipX: sourceFlip, rotation: 270 });

  // 1-2. seviye: ayna yönü tuzağı + yakın nesneler + 90° dönüş; 3-5. seviye: yön ve döndürme tuzakları ağırlıklı
  const orderedDistractors = normalizedLevel <= 2
    ? [flipTrap, peerVisuals[0], peerVisuals[1], rot90, rot180, ...peerVisuals.slice(2)].filter(Boolean)
    : [flipTrap, rot90, rot180, rot270, peerVisuals[0], peerVisuals[1]].filter(Boolean);

  const seen = new Set([`${entry.id}|${sourceFlip}|0`]);
  const pickedDistractors = [];
  for (const cand of orderedDistractors) {
    const key = `${cand.pictogram}|${Boolean(cand.flipX)}|${cand.rotation || 0}`;
    if (!seen.has(key)) {
      seen.add(key);
      pickedDistractors.push(cand);
    }
    if (pickedDistractors.length >= optionCount - 1) break;
  }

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
    ruleType: 'silhouette_shadow',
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

export function generateSilhouetteShadowQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const startIdx = (index + normalizedLevel + normalizedGrade + Math.floor(random() * ASYMMETRIC_SILHOUETTES.length)) % ASYMMETRIC_SILHOUETTES.length;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const entry = ASYMMETRIC_SILHOUETTES[(startIdx + attempt) % ASYMMETRIC_SILHOUETTES.length];
    if (
      random === Math.random &&
      attempt < ASYMMETRIC_SILHOUETTES.length - 1 &&
      recentSilhouetteIds.includes(entry.id)
    ) {
      continue;
    }
    const candidate = buildSilhouetteQuestionFromEntry(entry, normalizedGrade, normalizedLevel, index, optionCount, random);
    if (validateSilhouetteShadowQuestion(candidate, optionCount)) {
      if (random === Math.random) {
        recentSilhouetteIds.push(entry.id);
        if (recentSilhouetteIds.length > 8) recentSilhouetteIds.shift();
      }
      return candidate;
    }
  }

  return buildSilhouetteQuestionFromEntry(ASYMMETRIC_SILHOUETTES[0], normalizedGrade, normalizedLevel, index, optionCount, random);
}

// ======================================================
// 5. ŞEKİL-ZEMİN / GÖMÜLÜ ŞEKİL BULMA (FIGURE-GROUND)
// ======================================================
const FG_SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon'];
const FG_PICTOGRAMS = [
  'apple', 'fish', 'bird', 'key', 'umbrella', 'tree', 'house', 'sun', 'moon', 'ship', 'car', 'hat',
  'flower', 'clock', 'guitar', 'scissors', 'hammer', 'glasses', 'cheese', 'sweater',
  'rocket', 'train', 'chair', 'balloon', 'frog', 'watering_can', 'honey_jar', 'rainbow',
];
const FG_COLORS = ['#1e293b', '#2563eb', '#dc2626', '#059669', '#9333ea', '#d97706'];

const LAYER_OFFSETS = [
  { dx: -10, dy: -8, scale: 0.78, rotation: 0 },
  { dx: 10, dy: 7, scale: 0.76, rotation: 0 },
  { dx: -6, dy: 11, scale: 0.72, rotation: 0 },
  { dx: 9, dy: -9, scale: 0.72, rotation: 0 },
  { dx: 0, dy: 0, scale: 0.82, rotation: 0 },
];

export function validateFigureGroundQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const layers = question.visualData.layers || [];
  if (layers.length < 2) return false;

  const usePictograms = Boolean(question.questionData?.usePictograms);
  const presentSet = new Set(layers.map((layer) => (usePictograms ? layer.pictogram : layer.shape)).filter(Boolean));
  if (presentSet.size !== layers.length) return false;

  const optItems = question.options.map((opt) => (usePictograms ? opt.visualData?.pictogram : opt.visualData?.shape));
  if (optItems.some((item) => !item) || new Set(optItems).size !== optItems.length) return false;
  if (usePictograms && optItems.some((p) => !PICTOGRAM_LABELS[p])) return false;

  const isMissingMode = question.questionData?.mode === 'find_missing_from_overlap';
  const validMatches = question.options.filter((opt) => {
    const key = usePictograms ? opt.visualData?.pictogram : opt.visualData?.shape;
    return isMissingMode ? !presentSet.has(key) : presentSet.has(key);
  });
  return validMatches.length === 1 && validMatches[0].id === question.correctOptionId;
}

function buildFigureGroundCandidate(normalizedGrade, normalizedLevel, index, optionCount, random) {
  // Sınıf & seviye merdiveni:
  // 1. Sınıf L1-2: yalnızca renkli nesne çizimleri + "içinde olanı bul"
  // 1. Sınıf L3-5: nesne + geometrik karışık, L4+'ta "içinde olmayanı bul" açılır
  // 2. Sınıf: L1-2 gömülü bulma; L3+ "içinde olmayan" açılır; L4+ tek renk (monokrom)
  // 3-4. Sınıf: L3+ monokrom, L4-5 geometrik şekillerde hafif açı döndürme
  const allowMissing = normalizedGrade === 1 ? normalizedLevel >= 4 : normalizedLevel >= 3;
  const allowGeometric = normalizedGrade === 1 ? normalizedLevel >= 3 : normalizedLevel >= 2 || normalizedGrade >= 3;
  const usePictograms = !allowGeometric ? true : index % 2 === 0;
  const findMissing = allowMissing && index % 3 === 2;

  const pool = usePictograms ? FG_PICTOGRAMS : FG_SHAPES;
  const shuffledPool = shuffle(pool, random);

  const maxAllowedLayers = Math.max(2, pool.length - (optionCount - 1));
  const targetLayerCount = normalizedGrade === 1
    ? (normalizedLevel <= 2 ? 2 : 3)
    : normalizedLevel === 1
      ? 2
      : normalizedLevel <= 3
        ? 3
        : 4;
  const layerCount = Math.min(maxAllowedLayers, targetLayerCount);

  let presentItems;
  let answerItem;
  let distractorItems;

  if (findMissing) {
    // İçinde olmayanı bul: tüm çeldiriciler kesinlikle çizimin içinde, yalnızca doğru cevap dışarıda
    const insideCount = Math.min(pool.length - 1, Math.max(3, optionCount - 1));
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
  const monochrome = normalizedGrade >= 3 ? normalizedLevel >= 3 : normalizedLevel >= 4;
  const rotateGeo = !usePictograms && normalizedGrade >= 3 && normalizedLevel >= 4;
  const angleOptions = [0, 15, -15, 25];

  const layers = presentItems.map((item, idx) => {
    const pos = offsets[idx % offsets.length];
    const color = monochrome ? '#1e293b' : colors[idx % colors.length];
    const rotation = rotateGeo ? angleOptions[(idx + index) % angleOptions.length] : 0;
    return usePictograms
      ? { pictogram: item, color, ...pos, rotation: 0 }
      : { shape: item, color, ...pos, rotation };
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

  const ruleType = `${findMissing ? 'fg_missing' : 'fg_embedded'}_${usePictograms ? 'pictogram' : 'shape'}`;

  return {
    id: `fig_ground_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'figure_ground',
    grade: normalizedGrade,
    level: normalizedLevel,
    difficulty: normalizedLevel,
    ruleType,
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

export function generateFigureGroundQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = buildFigureGroundCandidate(normalizedGrade, normalizedLevel, index, optionCount, random);
    if (validateFigureGroundQuestion(candidate, optionCount)) {
      return candidate;
    }
  }

  return buildFigureGroundCandidate(normalizedGrade, 1, 0, optionCount, random);
}

