import { GRADE_RULES } from '../config/gradeRules';
import { generateAnalogyQuestion } from './analogyEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generateShadowReflectionQuestion } from './shadowEngine';
import { generateVisualClassificationQuestion } from './visualClassificationEngine';
import { generateVisualAttentionQuestion } from './visualAttentionEngine';
import { generateFigureGroundQuestion, generateStoryOrderQuestion } from './pictorialEngine';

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
  ['tatlı', 'acı'],
  ['sert', 'yumuşak'],
  ['kalın', 'ince'],
  ['doğru', 'yanlış'],
];

const STANDARD_ANTONYM_PAIRS = [
  ['ıslak', 'kuru'],
  ['eski', 'yeni'],
  ['erken', 'geç'],
  ['az', 'çok'],
  ['aydınlık', 'karanlık'],
  ['sağlam', 'çürük'],
  ['taze', 'bayat'],
  ['dost', 'düşman'],
  ['içeri', 'dışarı'],
  ['yukarı', 'aşağı'],
  ['sevinç', 'üzüntü'],
  ['ucuz', 'pahalı'],
  ['zengin', 'fakir'],
  ['canlı', 'cansız'],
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
  ['iyimser', 'kötümser'],
  ['somut', 'soyut'],
  ['aktif', 'pasif'],
  ['yapay', 'doğal'],
];

const FOUNDATION_SYNONYM_PAIRS = [
  ['al', 'kırmızı'],
  ['ak', 'beyaz'],
  ['kara', 'siyah'],
  ['konuk', 'misafir'],
  ['okul', 'mektep'],
  ['öğretmen', 'muallim'],
  ['yıl', 'sene'],
  ['armağan', 'hediye'],
  ['doktor', 'hekim'],
  ['ev', 'konut'],
];

const STANDARD_SYNONYM_PAIRS = [
  ['tümce', 'cümle'],
  ['sözcük', 'kelime'],
  ['yurt', 'vatan'],
  ['bayrak', 'sancak'],
  ['rüya', 'düş'],
  ['hatıra', 'anı'],
  ['öykü', 'hikâye'],
  ['sınav', 'imtihan'],
  ['yanıt', 'cevap'],
  ['soru', 'sual'],
  ['fayda', 'yarar'],
  ['doğa', 'tabiat'],
];

const ADVANCED_SYNONYM_PAIRS = [
  ['biçim', 'şekil'],
  ['kanıt', 'delil'],
  ['yöntem', 'metot'],
  ['amaç', 'hedef'],
  ['sebep', 'neden'],
  ['görev', 'vazife'],
  ['öneri', 'teklif'],
  ['koşul', 'şart'],
  ['etki', 'tesir'],
  ['özgün', 'orijinal'],
  ['evren', 'kâinat'],
  ['bilgin', 'âlim'],
];

// BİLSEM kavramsal sınıflandırma (farklı olanı bul) havuzu
const CLASSIFICATION_GROUPS = {
  foundation: [
    { items: ['elma', 'armut', 'muz', 'çilek'], odd: 'havuç', reason: 'Diğerleri meyve, havuç ise sebzedir.' },
    { items: ['kedi', 'köpek', 'tavşan', 'at'], odd: 'kartal', reason: 'Diğerleri karada yürüyen memelilerdir, kartal ise kuştur.' },
    { items: ['kalem', 'silgi', 'defter', 'cetvel'], odd: 'yastık', reason: 'Diğerleri okul gereçleridir, yastık değildir.' },
    { items: ['araba', 'otobüs', 'kamyon', 'bisiklet'], odd: 'gemi', reason: 'Diğerleri kara taşıtı, gemi ise deniz taşıtıdır.' },
    { items: ['kırmızı', 'mavi', 'sarı', 'yeşil'], odd: 'üçgen', reason: 'Diğerleri renk, üçgen ise geometrik şekildir.' },
    { items: ['yaz', 'kış', 'ilkbahar', 'sonbahar'], odd: 'pazartesi', reason: 'Diğerleri mevsim, pazartesi ise gündür.' },
  ],
  standard: [
    { items: ['üçgen', 'kare', 'dikdörtgen', 'beşgen'], odd: 'daire', reason: 'Diğerlerinin köşeleri vardır, dairenin köşesi yoktur.' },
    { items: ['keman', 'gitar', 'piyano', 'flüt'], odd: 'fırça', reason: 'Diğerleri müzik aleti, fırça ise resim aracıdır.' },
    { items: ['mars', 'venüs', 'jüpiter', 'satürn'], odd: 'güneş', reason: 'Diğerleri gezegen, Güneş ise yıldızdır.' },
    { items: ['göz', 'kulak', 'burun', 'dil'], odd: 'dirsek', reason: 'Diğerleri duyu organıdır, dirsek değildir.' },
    { items: ['balina', 'yunus', 'köpekbalığı', 'ahtapot'], odd: 'penguen', reason: 'Diğerleri sadece suda yaşar, penguen karada da yürüyen bir kuştur.' },
    { items: ['doktor', 'hemşire', 'eczacı', 'diş hekimi'], odd: 'mimar', reason: 'Diğerleri sağlık alanı meslekleridir, mimar değildir.' },
  ],
  advanced: [
    { items: ['demir', 'bakır', 'altın', 'gümüş'], odd: 'plastik', reason: 'Diğerleri doğal metaldir, plastik yapay bir maddedir.' },
    { items: ['mikroskop', 'teleskop', 'büyüteç', 'dürbün'], odd: 'terazi', reason: 'Diğerleri görüntü büyüten optik araçlardır, terazi kütle ölçer.' },
    { items: ['roman', 'öykü', 'masal', 'şiir'], odd: 'sözlük', reason: 'Diğerleri edebi metin türüdür, sözlük başvuru kaynağıdır.' },
    { items: ['buz', 'kar', 'dolu', 'kırağı'], odd: 'buhar', reason: 'Diğerleri suyun katı hâlidir, buhar gaz hâlidir.' },
    { items: ['kare', 'küp', 'prizma', 'silindir'], odd: 'çizgi', reason: 'Diğerleri kapalı geometrik yapılardır, çizgi tek boyutludur.' },
    { items: ['pusula', 'harita', 'kutup yıldızı', 'GPS'], odd: 'termometre', reason: 'Diğerleri yön bulmaya yarar, termometre sıcaklık ölçer.' },
  ],
};

// BİLSEM sözel analoji (kavram ilişkisi) havuzu
const VERBAL_ANALOGIES = {
  foundation: [
    { a: 'Kuş', b: 'Yuva', c: 'Arı', answer: 'Kovan', pool: ['Kovan', 'Ağaç', 'Deniz', 'Mağara', 'Tarla'], reason: 'Kuş yuvada, arı kovanda yaşar.' },
    { a: 'Göz', b: 'Görmek', c: 'Kulak', answer: 'Duymak', pool: ['Duymak', 'Koşmak', 'Koklamak', 'Yemek', 'Tutmak'], reason: 'Göz görme, kulak duyma organıdır.' },
    { a: 'Gece', b: 'Ay', c: 'Gündüz', answer: 'Güneş', pool: ['Güneş', 'Bulut', 'Yağmur', 'Kar', 'Rüzgâr'], reason: 'Gece Ay, gündüz Güneş görünür.' },
    { a: 'Balık', b: 'Yüzmek', c: 'Kuş', answer: 'Uçmak', pool: ['Uçmak', 'Kazmak', 'Sürünmek', 'Atlamak', 'Uyumak'], reason: 'Balık yüzerek, kuş uçarak hareket eder.' },
    { a: 'Ekmek', b: 'Fırın', c: 'İlaç', answer: 'Eczane', pool: ['Eczane', 'Manav', 'Okul', 'Park', 'Liman'], reason: 'Ekmek fırından, ilaç eczaneden alınır.' },
  ],
  standard: [
    { a: 'Ressam', b: 'Fırça', c: 'Yazar', answer: 'Kalem', pool: ['Kalem', 'Çekiç', 'Makas', 'Keman', 'Düdük'], reason: 'Ressam fırça ile, yazar kalem ile eser üretir.' },
    { a: 'Kitap', b: 'Kütüphane', c: 'Tablo', answer: 'Müze', pool: ['Müze', 'Stadyum', 'Hastane', 'İstasyon', 'Mutfak'], reason: 'Kitaplar kütüphanede, tablolar müzede sergilenir.' },
    { a: 'Ağaç', b: 'Orman', c: 'Yıldız', answer: 'Galaksi', pool: ['Galaksi', 'Bulut', 'Okyanus', 'Kıta', 'Dağ'], reason: 'Çok sayıda ağaç ormanı, çok sayıda yıldız galaksiyi oluşturur.' },
    { a: 'Termometre', b: 'Sıcaklık', c: 'Saat', answer: 'Zaman', pool: ['Zaman', 'Ağırlık', 'Uzunluk', 'Renk', 'Ses'], reason: 'Termometre sıcaklığı, saat zamanı ölçer.' },
    { a: 'Kaptan', b: 'Gemi', c: 'Pilot', answer: 'Uçak', pool: ['Uçak', 'Tren', 'Otobüs', 'Bisiklet', 'Taksi'], reason: 'Kaptan gemiyi, pilot uçağı yönetir.' },
  ],
  advanced: [
    { a: 'Tohum', b: 'Ağaç', c: 'Tırtıl', answer: 'Kelebek', pool: ['Kelebek', 'Karınca', 'Arı', 'Örümcek', 'Yılan'], reason: 'Tohum büyüyüp ağaca, tırtıl başkalaşım geçirip kelebeğe dönüşür.' },
    { a: 'Nota', b: 'Melodi', c: 'Harf', answer: 'Kelime', pool: ['Kelime', 'Sayı', 'Resim', 'Renk', 'Soru'], reason: 'Notalar birleşerek melodiyi, harfler birleşerek kelimeyi oluşturur.' },
    { a: 'Mimar', b: 'Plan', c: 'Yönetmen', answer: 'Senaryo', pool: ['Senaryo', 'Tuğla', 'Boya', 'Sahne', 'Bilet'], reason: 'Mimar plana göre, yönetmen senaryoya göre eserini kurar.' },
    { a: 'Pusula', b: 'Yön', c: 'Takvim', answer: 'Tarih', pool: ['Tarih', 'Hız', 'Kütle', 'Hacim', 'Sıcaklık'], reason: 'Pusula yönü, takvim tarihi gösterir.' },
    { a: 'Kök', b: 'Bitki', c: 'Temel', answer: 'Bina', pool: ['Bina', 'Çatı', 'Pencere', 'Bahçe', 'Yol'], reason: 'Kök bitkiyi, temel binayı ayakta tutar.' },
  ],
};

// 10 farklı asimetrik 3x3 küp üstten görünüş şablonu
const TOP_VIEW_FOOTPRINTS = [
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [2, 1]],
  [[0, 1], [0, 2], [1, 0], [1, 1], [2, 0]],
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]],
  [[0, 2], [1, 0], [1, 1], [1, 2], [2, 0]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 0]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2]],
  [[0, 1], [1, 1], [1, 2], [2, 0], [2, 1]],
  [[0, 0], [0, 2], [1, 0], [1, 1], [2, 1]],
  [[0, 1], [0, 2], [1, 2], [2, 0], [2, 1]],
];

// Matematiksel olarak doğrulanmış 6 farklı gerçek küp açınımı:
// Hepsi katlandığında A=Üst, C=Ön, D=Sağ, B=Sol, E=Alt, F=Arka olacak şekilde haritalanır.
const CUBE_NET_LAYOUTS = [
  // 0: Klasik Haç / T açınımı
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'B', row: 1, column: 0 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  // 1: Kaydırılmış T (F altta değil üstte B'nin üstünde değil, D'nin altında değil; B solda aşağıda)
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'B', row: 2, column: 0 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  // 2: Bayrak açınımı (D altta E'nin sağında)
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'B', row: 1, column: 0 },
    { id: 'C', row: 1, column: 1 },
    { id: 'E', row: 2, column: 1 },
    { id: 'D', row: 2, column: 2 },
    { id: 'F', row: 3, column: 1 },
  ],
  // 3: Simetrik kaydırmalı (B yukarıda A'nın solunda, D ortada C'nin sağında)
  [
    { id: 'B', row: 0, column: 0 },
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  // 4: Çapraz kulaklı (B yukarıda A'nın solunda, D aşağıda E'nin sağında)
  [
    { id: 'B', row: 0, column: 0 },
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'E', row: 2, column: 1 },
    { id: 'D', row: 2, column: 2 },
    { id: 'F', row: 3, column: 1 },
  ],
  // 5: Alt kulaklı (B altta F'nin solunda, D ortada C'nin sağında)
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'B', row: 3, column: 0 },
    { id: 'F', row: 3, column: 1 },
  ],
];

const CUBE_PALETTE = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const CUBE_SYMBOLS = ['●', '▲', '■', '◆', '★', '✚'];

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

function getTierKey(grade, difficulty) {
  if (grade <= 1 || (grade === 2 && difficulty <= 2)) return 'foundation';
  if (grade === 2 || (grade === 3 && difficulty <= 2)) return 'standard';
  return 'advanced';
}

function getWordPairs(grade, difficulty) {
  const tier = getTierKey(grade, difficulty);
  if (tier === 'foundation') return FOUNDATION_ANTONYM_PAIRS;
  if (tier === 'standard') return STANDARD_ANTONYM_PAIRS;
  return ADVANCED_ANTONYM_PAIRS;
}

function getSynonymPairs(grade, difficulty) {
  const tier = getTierKey(grade, difficulty);
  if (tier === 'foundation') return FOUNDATION_SYNONYM_PAIRS;
  if (tier === 'standard') return STANDARD_SYNONYM_PAIRS;
  return ADVANCED_SYNONYM_PAIRS;
}

function makeOptions(answer, pool, optionCount, random) {
  const distinct = [...new Set([answer, ...pool.filter((value) => value !== answer)])];
  const selected = [
    answer,
    ...shuffle(distinct.filter((value) => value !== answer), random).slice(0, optionCount - 1),
  ];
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
    if (mode === 'rotate_270') return [maxColumn - column, row];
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
  const footprintIdx = (randomInt(TOP_VIEW_FOOTPRINTS.length, random) + index + level) % TOP_VIEW_FOOTPRINTS.length;
  const sourceCells = TOP_VIEW_FOOTPRINTS[footprintIdx]
    .map(([r, c]) => [r, c])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const stacksFlat = Array(9).fill(0);
  sourceCells.forEach(([row, column], cellIdx) => {
    // Yüksekliği 1-2 arasında değiştirerek 3B görünümü zenginleştir (üstten görünüş değişmez)
    stacksFlat[row * 3 + column] = level >= 3 && (cellIdx + row) % 2 === 0 ? 2 : 1;
  });

  // İleri seviye: 90 derece saat yönünde döndürülmüş üstten görünüş (zihinsel döndürme)
  const rotate90Top = grade >= 3 && level >= 4 && index >= 5;
  const targetCells = rotate90Top ? transformCells(sourceCells, 'rotate_90') : sourceCells;

  const candidates = ['rotate_90', 'rotate_180', 'rotate_270', 'reflect_horizontal', 'reflect_vertical']
    .map((mode) => transformCells(sourceCells, mode))
    .concat(rotate90Top ? [sourceCells] : [])
    .filter((cells, candidateIndex, all) =>
      cellsKey(cells) !== cellsKey(targetCells) &&
      all.findIndex((other) => cellsKey(other) === cellsKey(cells)) === candidateIndex
    );
  const candidateKeys = new Set([cellsKey(targetCells), ...candidates.map(cellsKey)]);
  for (let row = 0; row < 3 && candidates.length < optionCount - 1; row += 1) {
    for (let column = 0; column < 3 && candidates.length < optionCount - 1; column += 1) {
      if (targetCells.some(([targetRow, targetColumn]) => targetRow === row && targetColumn === column)) continue;
      const altered = [...targetCells, [row, column]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const key = cellsKey(altered);
      if (!candidateKeys.has(key)) {
        candidateKeys.add(key);
        candidates.push(altered);
      }
    }
  }
  const choices = shuffle([
    { cells: targetCells, correct: true },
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
    audioKey: rotate90Top ? 'prompt_cube_top_rotate' : 'prompt_cube_top',
    promptText: rotate90Top
      ? 'Küp yığınının üstten görünüşü saat yönünde 90° döndürülürse hangisi elde edilir?'
      : 'Küp yığınına tam üstten bakınca hangi kareler dolu görünür?',
    voiceText: rotate90Top
      ? 'Küp yığınının üstten görünüşünü zihninde saat yönünde çeyrek tur döndür ve doğru seçeneği bul.'
      : 'Küp yığınına tam üstten bak. Dolu karelerin görünüşünü seç.',
    explanation: rotate90Top
      ? 'Önce dolu karelerin üstten planını çıkar, sonra tabloyu saat yönünde 90 derece (bir çeyrek tur) döndür.'
      : 'Üstten görünüşte küplerin yüksekliği değil, yalnızca hangi karelerin dolu olduğu görünür.',
    visualData: {
      kind: 'cube_stack',
      stacks: [stacksFlat.slice(0, 3), stacksFlat.slice(3, 6), stacksFlat.slice(6, 9)],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'cube_top_view',
      subMode: rotate90Top ? 'rotated_90_top_view' : 'direct_top_view',
      occupiedCells: targetCells,
    },
  };
}

function makeCubeNetQuestion(grade, level, index, optionCount, random) {
  const layoutIdx = (randomInt(CUBE_NET_LAYOUTS.length, random) + index + level) % CUBE_NET_LAYOUTS.length;
  const shuffledColors = shuffle(CUBE_PALETTE, random);
  const shuffledSymbols = shuffle(CUBE_SYMBOLS, random);
  const faces = CUBE_NET_LAYOUTS[layoutIdx].map((face, faceIdx) => ({
    ...face,
    color: shuffledColors[faceIdx],
    symbol: shuffledSymbols[faceIdx],
  }));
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
    audioKey: 'prompt_cube_net',
    promptText: `Küp açınımı katlanınca ${byId.A.symbol} üstte, ${byId.C.symbol} önde olursa hangi küp oluşur?`,
    voiceText: 'Küp açınımını zihninde katla. Üst, ön ve sağ yüzleri doğru eşleşen küpü seç.',
    explanation: `Açınım katlandığında ${byId.B.symbol} ile ${byId.D.symbol}, ${byId.A.symbol} ile ${byId.E.symbol}, ${byId.C.symbol} ile ${byId.F.symbol} karşılıklı yüzler olur; sağ yüzde ${byId.D.symbol} görünür.`,
    visualData: { kind: 'cube_net', faces },
    options,
    correctOptionId,
    questionData: { mode: 'cube_net', layoutIdx, topFace: 'A', frontFace: 'C', rightFace: 'D' },
  };
}

export function makeLogicQuestion(category, grade = 1, index = 0, difficulty = 1, random = Math.random, config = {}) {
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
  if (category === 'visual_classification') {
    return generateVisualClassificationQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'visual_attention') {
    return generateVisualAttentionQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'story_order') {
    return generateStoryOrderQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'figure_ground') {
    return generateFigureGroundQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  let promptText;
  let answer;
  let explanation;
  let pool;
  let questionData = {};
  let visualData = null;
  let optionVisualData = {};
  let audioKey = '';

  if (category === 'spatial') {
    const visualOnly = Boolean(config?.visualOnly) || normalizedGrade === 1;
    // 1. sınıfta ve Saf Görsel Modda yalnızca görsel (metinsiz) uzamsal sorular üretilir
    const rawMode = index % 6;
    const mode = visualOnly && rawMode === 0 ? 1 : rawMode;
    if (mode === 0) {
      const faceIndex = (Math.floor(index / 6) + normalizedDifficulty) % 3;
      const facePairs = [
        ['ön yüz', 'arka yüz'],
        ['sol yüz', 'sağ yüz'],
        ['üst yüz', 'alt yüz'],
      ];
      const flip = (index + normalizedGrade) % 2 === 1;
      const [face, opposite] = flip ? [facePairs[faceIndex][1], facePairs[faceIndex][0]] : facePairs[faceIndex];
      answer = opposite;
      audioKey = 'prompt_cube_opposite';
      promptText = `Bir küpte “${face}” yüzünün tam karşısında hangi yüz bulunur?`;
      explanation = `Küpün karşılıklı yüz çiftleri: ön-arka, sol-sağ ve üst-alt. Bu nedenle cevap “${opposite}”dır.`;
      pool = CUBE_FACES;
      questionData = { mode: 'opposite_faces', face };
    } else if (mode === 1) {
      const stacks = makeMonotonicCubeStacks(random);
      const total = stacks.flat().reduce((sum, height) => sum + height, 0);
      const askMissing = !visualOnly && index >= 7 && total < 27;
      if (askMissing) {
        const targetVolume = 27;
        const missing = targetVolume - total;
        answer = missing;
        audioKey = 'prompt_cube_missing';
        promptText = 'Bu yapıyı 3×3×3 boyutunda eksiksiz büyük bir küpe tamamlamak için en az kaç küp daha gerekir?';
        explanation = `Tam bir 3×3×3 küp 27 birim küpten oluşur. Yapıda ${total} küp olduğu için 27 − ${total} = ${missing} küp daha gerekir.`;
        pool = [-3, -2, -1, 1, 2, 3, 4]
          .map((offset) => missing + offset)
          .filter((value) => value >= 1);
        visualData = { kind: 'cube_stack', stacks };
        questionData = { mode: 'cube_stack_count', subMode: 'missing_to_prism', total, missing };
      } else {
        answer = total;
        audioKey = 'prompt_cube_count';
        promptText = 'Yığındaki bütün küpleri say. Alttaki, görünmeyen küpleri de unutma.';
        explanation = `Sütunlardaki küp yüksekliklerini topladığında ${total} küp eder.`;
        pool = [-2, -1, 1, 2, 3, 4]
          .map((offset) => total + offset)
          .filter((value) => value >= 1);
        visualData = { kind: 'cube_stack', stacks };
        questionData = { mode: 'cube_stack_count', total };
      }
    } else if (mode === 2) {
      const heights = makeMonotonicCubeStacks(random);
      const projection = makeCubeProjectionOptions(heights, optionCount, random);
      answer = projection.answer;
      pool = projection.pool;
      optionVisualData = projection.optionVisualData;
      audioKey = 'prompt_cube_right';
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
      audioKey = 'prompt_paper_fold';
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
      const step = 2 + ((index + normalizedDifficulty + randomInt(3, random)) % 6);
      const start = 2 + randomInt(9, random);
      sequence = Array.from({ length: 5 }, (_, position) => start + position * step);
      answer = start + sequence.length * step;
      rule = `Her adımda +${step} artar`;
    } else if (mode === 1) {
      const step = 2 + ((index + normalizedDifficulty + randomInt(3, random)) % 5);
      const start = step * 6 + 4 + randomInt(10, random);
      sequence = Array.from({ length: 5 }, (_, position) => start - position * step);
      answer = start - sequence.length * step;
      rule = `Her adımda -${step} azalır`;
    } else if (mode === 2) {
      const start = 1 + randomInt(6, random);
      const firstJump = 1 + (normalizedDifficulty >= 3 ? randomInt(2, random) : 0);
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + firstJump + position - 1);
      }
      answer = sequence[4] + firstJump + 4;
      rule = `Artış miktarı her adımda 1 büyür (+${firstJump}, +${firstJump + 1}, +${firstJump + 2}, …)`;
    } else if (mode === 3) {
      const stepPairs = [[3, -1], [4, -2], [5, -2], [4, -1], [6, -2]];
      const steps = stepPairs[(index + normalizedDifficulty + randomInt(stepPairs.length, random)) % stepPairs.length];
      const start = 3 + randomInt(6, random);
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + steps[(position - 1) % 2]);
      }
      answer = sequence[4] + steps[0];
      rule = `Sırayla +${steps[0]} artar, ${steps[1]} azalır`;
    } else if (mode === 4) {
      const multiplier = normalizedDifficulty >= 4 && index % 2 === 1 ? 3 : 2;
      const start = multiplier === 3 ? 1 + randomInt(2, random) : 2 + randomInt(4, random);
      sequence = Array.from({ length: 5 }, (_, position) => start * (multiplier ** position));
      answer = sequence[4] * multiplier;
      rule = `Her sayı ${multiplier} ile çarpılır`;
    } else if (mode === 5) {
      const offset = 1 + randomInt(3, random);
      sequence = Array.from({ length: 5 }, (_, position) => (position + offset) ** 2);
      answer = (5 + offset) ** 2;
      rule = `Sayılar sırasıyla ${offset}’den başlayarak ardışık sayıların kareleridir`;
    } else {
      const offset = 1 + randomInt(3, random);
      sequence = Array.from({ length: 5 }, (_, position) => {
        const n = position + offset;
        return (n * (n + 1)) / 2;
      });
      const nextN = 5 + offset;
      answer = (nextN * (nextN + 1)) / 2;
      rule = `Üçgensel sayı dizisi: artışlar sırasıyla +${offset + 1}, +${offset + 2}, +${offset + 3}… şeklinde büyür`;
    }
    promptText = `Sayı dizisindeki kuralı bul: ${sequence.join(', ')}, ?`;
    explanation = `${rule}. Sıradaki sayı ${answer}.`;
    const spread = answer > 30 ? [-4, -2, -1, 1, 2, 4, 6] : [-3, -2, -1, 1, 2, 3, 4];
    pool = spread.map((delta) => answer + delta).filter((v) => v > 0);
    questionData = {
      mode: ['increasing', 'decreasing', 'increasing_steps', 'alternating', 'multiplication', 'square_numbers', 'triangular_numbers'][mode],
      sequence,
      answer,
    };
  } else if (category === 'verbal_antonym') {
    const tier = getTierKey(normalizedGrade, normalizedDifficulty);
    // 4 gerçek BİLSEM sözel türü: Zıt Anlam, Eş Anlam, Sınıflandırma (Farklı Olan), Sözel Analoji
    const verbalMode = index % 4;

    if (verbalMode === 0) {
      const pairs = getWordPairs(normalizedGrade, normalizedDifficulty);
      const [word, expected] = pairs[(Math.floor(index / 4) + normalizedDifficulty + randomInt(pairs.length, random)) % pairs.length];
      answer = expected;
      promptText = `“${word}” kelimesinin zıt anlamlısı hangisidir?`;
      explanation = `“${word}” kelimesinin zıt anlamlısı “${expected}” kelimesidir.`;
      pool = pairs.flat().filter((candidate) => candidate !== word);
      questionData = { mode: 'antonym', word };
    } else if (verbalMode === 1) {
      const pairs = getSynonymPairs(normalizedGrade, normalizedDifficulty);
      const [word, expected] = pairs[(Math.floor(index / 4) + normalizedDifficulty + randomInt(pairs.length, random)) % pairs.length];
      answer = expected;
      promptText = `“${word}” kelimesinin eş anlamlısı hangisidir?`;
      explanation = `“${word}” ve “${expected}” aynı anlama gelen eş anlamlı kelimelerdir.`;
      pool = pairs.flat().filter((candidate) => candidate !== word);
      questionData = { mode: 'synonym', word };
    } else if (verbalMode === 2) {
      const groups = CLASSIFICATION_GROUPS[tier];
      const group = groups[(Math.floor(index / 4) + normalizedDifficulty + randomInt(groups.length, random)) % groups.length];
      answer = group.odd;
      promptText = 'Aşağıdaki kavramlardan hangisi diğerlerinden farklı bir gruba aittir?';
      explanation = group.reason;
      pool = group.items;
      questionData = { mode: 'classification', odd: group.odd };
    } else {
      const analogies = VERBAL_ANALOGIES[tier];
      const item = analogies[(Math.floor(index / 4) + normalizedDifficulty + randomInt(analogies.length, random)) % analogies.length];
      answer = item.answer;
      promptText = `“${item.a} → ${item.b}” ilişkisi gibi, “${item.c} → ?” yerine hangisi gelmelidir?`;
      explanation = item.reason;
      pool = item.pool;
      questionData = { mode: 'verbal_analogy', a: item.a, b: item.b, c: item.c };
    }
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
    ...(audioKey ? { audioKey } : {}),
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
