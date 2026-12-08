const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

const MOSAIC_FAMILIES = [
  'concentric',
  'diagonal_weave',
  'diamond_lattice',
  'corner_petals',
  'crossing_bands',
  'quadrant_arcs',
];

const MOSAIC_PALETTES = [
  ['#2563eb', '#f59e0b', '#10b981'],
  ['#dc2626', '#2563eb', '#f59e0b'],
  ['#9333ea', '#16a34a', '#ea580c'],
  ['#0891b2', '#e11d48', '#f59e0b'],
  ['#16a34a', '#9333ea', '#2563eb'],
  ['#ea580c', '#0891b2', '#7c3aed'],
];

// Her biri 3x3 ızgara içinde asimetrik bir bütün oluşturan 2 ve 3 parçalı yapboz şablonları
const POLYOMINO_TEMPLATES = [
  {
    pieces: [
      [[0, 0], [1, 0], [2, 0]],
      [[0, 0], [1, 0], [1, 1]],
    ],
    positioned: [
      [[0, 0], [1, 0], [2, 0]],
      [[0, 1], [1, 1], [1, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [0, 1], [1, 0]],
      [[0, 0], [1, 0], [1, 1]],
    ],
    positioned: [
      [[0, 0], [0, 1], [1, 0]],
      [[1, 1], [2, 1], [2, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [1, 0]],
    ],
    positioned: [
      [[0, 0], [0, 1], [0, 2]],
      [[1, 0], [2, 0]],
    ],
  },
  {
    pieces: [
      [[0, 1], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [2, 0]],
    ],
    positioned: [
      [[0, 1], [1, 0], [1, 1]],
      [[0, 2], [1, 2], [2, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[0, 0], [0, 1]],
    ],
    positioned: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[0, 1], [0, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [1, 0], [2, 0], [2, 1]],
      [[0, 0], [1, 0]],
    ],
    positioned: [
      [[0, 0], [1, 0], [2, 0], [2, 1]],
      [[0, 1], [1, 1]],
    ],
  },
  {
    pieces: [
      [[0, 0], [1, 0], [2, 0]],
      [[0, 0], [0, 1]],
      [[0, 0]],
    ],
    positioned: [
      [[0, 0], [1, 0], [2, 0]],
      [[1, 1], [1, 2]],
      [[2, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [0, 1]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 0]],
    ],
    positioned: [
      [[0, 0], [0, 1]],
      [[1, 0], [2, 0], [2, 1]],
      [[1, 2]],
    ],
  },
  {
    pieces: [
      [[0, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0]],
      [[0, 0], [0, 1]],
    ],
    positioned: [
      [[0, 0], [0, 1], [1, 1]],
      [[1, 0], [2, 0]],
      [[2, 1], [2, 2]],
    ],
  },
  {
    pieces: [
      [[0, 1], [1, 0], [1, 1], [1, 2]],
      [[0, 0]],
      [[0, 0]],
    ],
    positioned: [
      [[0, 1], [1, 0], [1, 1], [1, 2]],
      [[0, 0]],
      [[2, 2]],
    ],
  },
];

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function unionSlices(first, second) {
  return [...new Set([...first, ...second])].sort((a, b) => a - b);
}

function combineSlices(first, second, operation) {
  if (operation === 'xor') {
    return [
      ...first.filter((slice) => !second.includes(slice)),
      ...second.filter((slice) => !first.includes(slice)),
    ].sort((a, b) => a - b);
  }
  return unionSlices(first, second);
}

function normalizeSlices(slices) {
  return [...new Set((slices || []).filter((s) => s >= 0 && s <= 3))].sort((a, b) => a - b);
}

function makePartPair(firstCount, secondCount, operation) {
  for (let attempt = 0; attempt < 36; attempt += 1) {
    const first = normalizeSlices(shuffle([0, 1, 2, 3]).slice(0, firstCount));
    const second = normalizeSlices(shuffle([0, 1, 2, 3]).slice(0, secondCount));
    const result = combineSlices(first, second, operation);
    const hasSharedSlice = first.some((slice) => second.includes(slice));
    if (operation === 'xor') {
      if (result.length > 0 && hasSharedSlice) {
        return { first, second, result };
      }
    } else if (result.length > Math.max(first.length, second.length) || (!hasSharedSlice && result.length > 0)) {
      return { first, second, result };
    }
  }

  const first = Array.from({ length: firstCount }, (_, index) => index);
  const second = operation === 'xor'
    ? [
        first[0],
        ...Array.from({ length: Math.max(1, secondCount - 1) }, (_, index) => (index + firstCount) % 4),
      ]
    : Array.from({ length: secondCount }, (_, index) => (index + firstCount) % 4);
  const normFirst = normalizeSlices(first);
  const normSecond = normalizeSlices(second);
  return { first: normFirst, second: normSecond, result: combineSlices(normFirst, normSecond, operation) };
}

function makeDistinctDistractors(answerSlices, firstSlices, secondSlices, operation, optionCount) {
  const answer = normalizeSlices(answerSlices);
  const answerKey = answer.join(',');
  const complement = [0, 1, 2, 3].filter((s) => !answer.includes(s));

  // Güçlü BİLSEM yakın-çeldiricileri: yanlış işlem (XOR vs birleşim), tek kaynak parça, 1 dilim kaydırma/eksiltme
  const nearMissCandidates = [
    operation === 'xor' ? unionSlices(firstSlices, secondSlices) : combineSlices(firstSlices, secondSlices, 'xor'),
    normalizeSlices(firstSlices),
    normalizeSlices(secondSlices),
    normalizeSlices(answer.map((s) => (s + 1) % 4)),
    normalizeSlices(answer.map((s) => (s + 2) % 4)),
    complement,
  ];

  // +1 veya -1 dilim yakın çeldiricileri
  for (let s = 0; s < 4; s += 1) {
    if (!answer.includes(s)) {
      nearMissCandidates.push(normalizeSlices([...answer, s]));
    } else if (answer.length > 1) {
      nearMissCandidates.push(answer.filter((x) => x !== s));
    }
  }

  const fallbackPool = [
    [0], [1], [2], [3],
    [0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3],
    [0, 1, 2], [1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2, 3],
  ];

  const used = new Set([answerKey]);
  const result = [];

  const tryPush = (raw) => {
    const normalized = normalizeSlices(raw);
    if (normalized.length === 0) return;
    const key = normalized.join(',');
    if (!used.has(key)) {
      used.add(key);
      result.push(normalized);
    }
  };

  // Önce en güçlü 2 yakın-çeldiriciyi (yanlış işlem / tek kaynak), ardından kalanları karıştırarak seç
  nearMissCandidates.slice(0, 3).forEach((cand) => {
    if (result.length < optionCount - 1) tryPush(cand);
  });
  for (const cand of shuffle(nearMissCandidates.slice(3))) {
    if (result.length >= optionCount - 1) break;
    tryPush(cand);
  }
  for (const cand of shuffle(fallbackPool)) {
    if (result.length >= optionCount - 1) break;
    tryPush(cand);
  }

  return result.slice(0, optionCount - 1);
}

/**
 * GERÇEK MEB BİLSEM GÖRSEL DESEN / MOZAİK BÜTÜNLEME
 * Sürekli bir Raven geometrik halısından tek bir kare kesilir; çocuk kesilen
 * parçayı döndürmeden/aynalama yapmadan kenar devamlılığına bakarak seçer.
 */
function makeMosaicCompletionQuestion(grade, level, index, optionCount, preferredFamily = null) {
  const gridSize = grade === 1
    ? (level >= 4 ? 3 : 2)
    : grade === 2
      ? (level >= 3 ? 3 : 2)
      : (level >= 2 ? 3 : 2);
  const family = preferredFamily
    || MOSAIC_FAMILIES[(index + level * 2 + Math.floor(Math.random() * MOSAIC_FAMILIES.length)) % MOSAIC_FAMILIES.length];
  const palette = MOSAIC_PALETTES[(index + grade + level + Math.floor(Math.random() * MOSAIC_PALETTES.length)) % MOSAIC_PALETTES.length];
  const [primary, secondary, accent] = palette;
  const variant = (index + level) % 2;

  // Yalnızca köşe kareleri seçilir: merkez yönü tek olduğu için 0°/90°/180°/270° döndürmeler %100 görsel olarak farklıdır
  const missingSpots = gridSize === 2
    ? (grade === 1 && level === 1 ? [[1, 1]] : [[1, 1], [0, 1], [1, 0], [0, 0]])
    : [[2, 2], [0, 2], [2, 0], [0, 0]];
  const [missingRow, missingCol] = missingSpots[(index + Math.floor(Math.random() * missingSpots.length)) % missingSpots.length];

  const correctTile = {
    kind: 'mosaic_piece',
    family,
    primary,
    secondary,
    accent,
    variant,
    gridSize,
    tileRow: missingRow,
    tileCol: missingCol,
    tileRotation: 0,
    tileFlipX: false,
  };

  // Görsel çakışmasız çeldiriciler: yalnızca 90°/180°/270° döndürme ve renk takası (ayna/komşu köşe ikizliği engellenir)
  const rot90 = { ...correctTile, tileRotation: 90 };
  const rot180 = { ...correctTile, tileRotation: 180 };
  const rot270 = { ...correctTile, tileRotation: 270 };
  const swapPS = { ...correctTile, primary: secondary, secondary: primary };
  const swapPA = { ...correctTile, primary: accent, accent: primary };
  const swapSA = { ...correctTile, secondary: accent, accent: secondary };

  // 1. Sınıf L1-2: belirgin renk takası + 180°/90° dönüş; üst sınıflar/seviyeler: tüm 90°/180°/270° dönüşler + ince renk takası
  const prioritized = (grade === 1 && level <= 2) || level === 1
    ? [swapPS, rot180, rot90, swapPA, rot270, swapSA]
    : [rot90, rot180, rot270, swapPS, swapPA, swapSA];

  const seen = new Set([JSON.stringify(correctTile)]);
  const uniqueDistractors = [];
  for (const cand of prioritized) {
    const key = JSON.stringify(cand);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueDistractors.push(cand);
    }
    if (uniqueDistractors.length >= optionCount - 1) break;
  }

  const choices = shuffle([
    { visualData: correctTile, correct: true },
    ...uniqueDistractors.slice(0, optionCount - 1).map((visualData) => ({ visualData, correct: false })),
  ]);

  let correctOptionId = 'A';
  const options = choices.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });

  return {
    id: `pw_mosaic_${grade}_${level}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'part_whole',
    grade,
    difficulty: level,
    level,
    ruleType: 'mosaic_completion',
    audioKey: 'prompt_part_missing',
    promptText: 'Desendeki boş kareyi (?), çizgileri ve renkleri kesintisiz tamamlayan parça hangisidir?',
    voiceText: 'Desendeki eksik kareye hangi parça gelirse çizgiler ve renkler kesintisiz tamamlanır? Seç.',
    visualData: {
      layout: 'mosaic',
      mode: 'mosaic_completion',
      board: {
        kind: 'mosaic_pattern',
        family,
        primary,
        secondary,
        accent,
        variant,
        gridSize,
        missingRow,
        missingCol,
      },
    },
    options,
    correctOptionId,
    questionData: { mode: 'mosaic_completion', family, gridSize, missingRow, missingCol },
    explanation: 'Boş karenin üst, alt ve yan kenarlarından gelen çizgi ve renklerin döndürülmeden kesintisiz devam ettiği parça doğrudur.',
  };
}

function transformCells(cells, mode) {
  const maxRow = Math.max(...cells.map(([row]) => row));
  const maxColumn = Math.max(...cells.map(([, column]) => column));
  const transformed = cells.map(([row, column]) => {
    if (mode === 1) return [column, maxRow - row];
    if (mode === 2) return [maxRow - row, maxColumn - column];
    if (mode === 3) return [maxRow - row, column];
    if (mode === 4) return [maxColumn - column, row];
    return [row, maxColumn - column];
  });
  const minRow = Math.min(...transformed.map(([row]) => row));
  const minColumn = Math.min(...transformed.map(([, column]) => column));
  return transformed
    .map(([row, column]) => [row - minRow, column - minColumn])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function normalizeCells(cells) {
  const minRow = Math.min(...cells.map(([row]) => row));
  const minColumn = Math.min(...cells.map(([, column]) => column));
  return cells
    .map(([row, column]) => [row - minRow, column - minColumn])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function shapeKey(cells) {
  return cells.map(([row, column]) => `${row},${column}`).join('|');
}

function makePolyominoQuestion(grade, level, index, optionCount) {
  const pieceColorOffset = Math.floor(Math.random() * COLORS.length);
  // 1. Sınıf: 2 parçalı somut yapboz (L1-4); 2. Sınıf: L1-2 iki parçalı, L3+ karışık; 3-4. Sınıf: L3+ üç parçalı ağırlıklı
  const eligible = (grade === 1 && level <= 4) || level <= 2
    ? POLYOMINO_TEMPLATES.filter((t) => t.pieces.length === 2)
    : (grade >= 3 && level >= 3) || level >= 4
      ? POLYOMINO_TEMPLATES.filter((t) => t.pieces.length === 3)
      : POLYOMINO_TEMPLATES;
  const template = eligible[(Math.floor(Math.random() * eligible.length) + index + level) % eligible.length];

  const answerCells = normalizeCells(template.positioned.flat());

  const candidates = [
    transformCells(answerCells, 1),
    transformCells(answerCells, 2),
    transformCells(answerCells, 3),
    transformCells(answerCells, 4),
    transformCells(answerCells, 0),
    ...(answerCells.length > 2 ? [normalizeCells(answerCells.slice(1))] : []),
  ];

  const answerKey = shapeKey(answerCells);
  const wrong = [];
  const seen = new Set([answerKey]);
  candidates.forEach((cells) => {
    const key = shapeKey(cells);
    if (!seen.has(key) && cells.length > 0) {
      seen.add(key);
      wrong.push(cells);
    }
  });

  for (let row = 0; row < 3 && wrong.length < optionCount - 1; row += 1) {
    for (let column = 0; column < 3 && wrong.length < optionCount - 1; column += 1) {
      if (answerCells.some(([r, c]) => r === row && c === column)) continue;
      const expanded = normalizeCells([...answerCells, [row, column]]);
      const key = shapeKey(expanded);
      if (!seen.has(key)) {
        seen.add(key);
        wrong.push(expanded);
      }
    }
  }

  const choices = shuffle([
    { cells: answerCells, correct: true },
    ...shuffle(wrong).slice(0, optionCount - 1).map((cells) => ({ cells, correct: false })),
  ]);
  let correctOptionId = 'A';
  const options = choices.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: {
        kind: 'polyomino',
        gridSize: 3,
        silhouette: true,
        cells: choice.cells.map(([row, column]) => ({ row, column, color: '#111827' })),
      },
    };
  });
  return {
    id: `pw_polyomino_${grade}_${level}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'part_whole',
    grade,
    difficulty: level,
    level,
    ruleType: 'polyomino',
    audioKey: 'prompt_part_puzzle',
    promptText: 'Verilen parçaları döndürmeden birleştir. Oluşan bütünü seç.',
    voiceText: 'Parçaları döndürmeden bir araya getirince oluşan şekli bul.',
    visualData: {
      layout: 'polyomino',
      gridSize: 3,
      pieces: template.pieces.map((cells, pieceIndex) => ({
        gridSize: 3,
        color: COLORS[(pieceIndex + pieceColorOffset + level + index) % COLORS.length],
        cells: cells.map(([row, column]) => ({ row, column })),
      })),
    },
    options,
    correctOptionId,
    questionData: { mode: 'polyomino', answerCells },
    explanation: 'Parçaları döndürmeden ve üst üste bindirmeden birleştirdiğinde oluşan dış sınır doğru cevaptır.',
  };
}

function makeSliceQuestion(grade, level, index, optionCount) {
  const size = grade === 1 ? 2 : grade === 2 && level <= 3 ? 2 : 3;
  const sourceColor = COLORS[(index + level + Math.floor(Math.random() * COLORS.length)) % COLORS.length];
  // 1. sınıfta veya Seviye 1-2'de yalnızca birleştirme; 2-4. sınıf Seviye 3+ XOR açılır
  const operation = grade > 1 && level >= 3 && (index + level) % 2 === 0 ? 'xor' : 'union';

  let grid;
  let answerSlices;
  let refFirst;
  let refSecond;

  if (size === 2) {
    const pieceCount = grade === 1 && level <= 2 ? 1 : 2;
    const pair = makePartPair(pieceCount, pieceCount, operation);
    refFirst = pair.first;
    refSecond = pair.second;
    answerSlices = pair.result;
    grid = [
      [
        { kind: 'quad', slices: [], color: sourceColor },
        { kind: 'quad', slices: pair.first, color: sourceColor },
      ],
      [
        { kind: 'quad', slices: pair.second, color: sourceColor },
        null,
      ],
    ];
  } else {
    const firstCount = level >= 4 || grade === 4 ? 2 : 1;
    const topPair = makePartPair(firstCount, 2, operation);
    const middlePair = makePartPair(firstCount, 2, operation);
    const bottomPair = makePartPair(firstCount, 2, operation);
    refFirst = bottomPair.first;
    refSecond = bottomPair.second;
    answerSlices = bottomPair.result;
    grid = [
      [
        { kind: 'quad', slices: topPair.first, color: sourceColor },
        { kind: 'quad', slices: topPair.second, color: sourceColor },
        { kind: 'quad', slices: topPair.result, color: sourceColor },
      ],
      [
        { kind: 'quad', slices: middlePair.first, color: sourceColor },
        { kind: 'quad', slices: middlePair.second, color: sourceColor },
        { kind: 'quad', slices: middlePair.result, color: sourceColor },
      ],
      [
        { kind: 'quad', slices: bottomPair.first, color: sourceColor },
        { kind: 'quad', slices: bottomPair.second, color: sourceColor },
        null,
      ],
    ];
  }

  const ruleExample = grade === 2 && operation === 'xor'
    ? { first: [0, 1], second: [1, 2], result: [0, 2], color: sourceColor }
    : null;

  const wrongSlices = makeDistinctDistractors(answerSlices, refFirst, refSecond, operation, optionCount);
  const allOptions = shuffle([
    { isCorrect: true, slices: answerSlices },
    ...wrongSlices.map((slices) => ({ isCorrect: false, slices })),
  ]);
  let correctOptionId = 'A';
  const options = allOptions.map((option, optionIdx) => {
    const id = OPTION_IDS[optionIdx];
    if (option.isCorrect) correctOptionId = id;
    return {
      id,
      kind: 'quad',
      slices: option.slices,
      color: sourceColor,
    };
  });

  return {
    id: `pw_${grade}_${level}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'part_whole',
    grade,
    difficulty: level,
    level,
    ruleType: operation === 'xor' ? 'part_xor' : 'part_union',
    audioKey: operation === 'xor' ? 'prompt_part_xor' : 'prompt_part_union',
    promptText: operation === 'xor'
      ? 'Ortak dilimleri sil. Farklı kalan parçalar hangi seçenekte?'
      : 'Parçaları birleştirerek eksik sağ alt parçayı bul.',
    voiceText: operation === 'xor'
      ? 'Ortak dilimleri yok say. Farklı kalan parçaları bul.'
      : 'Birleşen parçaların dilimlerini inceleyip eksik parçayı seç.',
    visualData: {
      layout: 'part_whole',
      gridSize: size,
      grid,
      ...(ruleExample ? { ruleExample } : {}),
    },
    options,
    correctOptionId,
    questionData: { mode: 'slices', operation, answerSlices },
    explanation: operation === 'xor'
      ? `İlk iki parçadaki ortak dilimler iptal olur; farklı kalan ${answerSlices.length} dilimi seç.`
      : size === 2
        ? 'Sağ üst ve sol alt parçaların dilimleri birleştirilince eksik sağ alt parça oluşur.'
        : 'Her satırda ilk iki parçayı birleştirerek üçüncü parçayı oluştur. Eksik parça aynı kuralı izler.',
  };
}

function optionCanonicalKey(opt) {
  if (!opt) return '';
  if (opt.kind === 'quad') {
    return `quad:${normalizeSlices(opt.slices).join(',')}:${opt.color || ''}`;
  }
  const vd = opt.visualData;
  if (!vd) return '';
  if (vd.kind === 'mosaic_piece') {
    return `mosaic:${vd.family}:${vd.gridSize}:${vd.tileRow}:${vd.tileCol}:${vd.tileRotation}:${Boolean(vd.tileFlipX)}:${vd.primary}:${vd.secondary}:${vd.accent}:${vd.variant}`;
  }
  if (vd.kind === 'polyomino') {
    const cells = (vd.cells || []).map((c) => `${c.row},${c.column}`).sort().join('|');
    return `poly:${vd.gridSize}:${cells}`;
  }
  return JSON.stringify(vd);
}

export function validatePartWholeQuestion(question, expectedOptionCount) {
  if (!question || !Array.isArray(question.options) || !question.visualData) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  const correctOptions = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOptions.length !== 1) return false;

  const keys = question.options.map(optionCanonicalKey);
  if (keys.some((k) => !k) || new Set(keys).size !== keys.length) return false;

  const { layout } = question.visualData;
  if (layout === 'mosaic') {
    const board = question.visualData.board;
    if (!board || board.kind !== 'mosaic_pattern') return false;
    const maxIdx = (board.gridSize || 2) - 1;
    const isCorner = (board.missingRow === 0 || board.missingRow === maxIdx)
      && (board.missingCol === 0 || board.missingCol === maxIdx);
    if (!isCorner) return false;
    const exactMatches = question.options.filter((opt) => {
      const vd = opt.visualData;
      return vd?.kind === 'mosaic_piece'
        && !vd.tileFlipX
        && vd.tileRotation === 0
        && vd.tileRow === board.missingRow
        && vd.tileCol === board.missingCol
        && vd.primary === board.primary
        && vd.secondary === board.secondary
        && vd.accent === board.accent;
    });
    return exactMatches.length === 1 && exactMatches[0].id === question.correctOptionId;
  }

  if (layout === 'polyomino') {
    const pieces = question.visualData.pieces || [];
    if (pieces.length < 2) return false;
    const answerCells = question.questionData?.answerCells;
    if (!Array.isArray(answerCells) || answerCells.length === 0) return false;
    const ansKey = shapeKey(answerCells);
    const matches = question.options.filter((opt) => {
      const cells = opt.visualData?.cells || [];
      if (cells.length === 0) return false;
      const normalized = cells.map((c) => [c.row, c.column]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return shapeKey(normalized) === ansKey;
    });
    return matches.length === 1 && matches[0].id === question.correctOptionId;
  }

  if (layout === 'part_whole') {
    const flat = (question.visualData.grid || []).flat();
    const nullCount = flat.filter((cell) => cell === null).length;
    if (nullCount !== 1) return false;
    const ansSlices = normalizeSlices(question.questionData?.answerSlices);
    if (ansSlices.length === 0) return false;
    const ansKey = ansSlices.join(',');
    const matches = question.options.filter(
      (opt) => opt.kind === 'quad' && normalizeSlices(opt.slices).join(',') === ansKey
    );
    return matches.length === 1 && matches[0].id === question.correctOptionId;
  }

  return false;
}

function makeDeterministicFallback(grade, level, index, optionCount) {
  const family = MOSAIC_FAMILIES[index % MOSAIC_FAMILIES.length];
  return makeMosaicCompletionQuestion(grade, level, index, optionCount, family);
}

export function generatePartWholeTour(grade = 1, level = 1, count = 10) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const questions = [];
  const signatures = new Set();
  const usedMosaicFamilies = new Set();

  // Ardışık tekrar üretmeyen dengeli 5'li döngü (Mozaik %40, Dilimler %40, Yapboz %20-40)
  const modeCycle = normalizedLevel === 1
    ? ['mosaic', 'slices', 'polyomino', 'mosaic', 'slices']
    : ['mosaic', 'polyomino', 'slices', 'mosaic', 'slices'];

  const MAX_RETRIES_PER_SLOT = 24;

  for (let i = 0; i < count; i += 1) {
    const mode = modeCycle[(i + normalizedLevel - 1) % modeCycle.length];
    let accepted = null;

    for (let attempt = 0; attempt < MAX_RETRIES_PER_SLOT; attempt += 1) {
      let candidate;
      let sig;

      if (mode === 'mosaic') {
        const freshFamilies = MOSAIC_FAMILIES.filter((f) => !usedMosaicFamilies.has(f));
        const pool = freshFamilies.length > 0 ? freshFamilies : MOSAIC_FAMILIES;
        const pickedFamily = pool[(i + attempt + normalizedLevel) % pool.length];
        candidate = makeMosaicCompletionQuestion(normalizedGrade, normalizedLevel, i + attempt, optionCount, pickedFamily);
        sig = `mosaic|${candidate.questionData.family}|${candidate.questionData.gridSize}|${candidate.questionData.missingRow}|${candidate.questionData.missingCol}|${candidate.visualData.board.primary}`;
      } else if (mode === 'polyomino') {
        candidate = makePolyominoQuestion(normalizedGrade, normalizedLevel, i + attempt, optionCount);
        sig = `poly|${shapeKey(candidate.questionData.answerCells)}`;
      } else {
        candidate = makeSliceQuestion(normalizedGrade, normalizedLevel, i + attempt, optionCount);
        sig = `slices|${candidate.visualData.gridSize}|${candidate.questionData.operation}|${JSON.stringify(candidate.visualData.grid)}|${candidate.questionData.answerSlices.join('-')}`;
      }

      if (!validatePartWholeQuestion(candidate, optionCount)) continue;
      if (signatures.has(sig) && attempt < MAX_RETRIES_PER_SLOT - 4) continue;

      signatures.add(sig);
      if (mode === 'mosaic') usedMosaicFamilies.add(candidate.questionData.family);
      accepted = candidate;
      break;
    }

    if (!accepted) {
      accepted = makeDeterministicFallback(normalizedGrade, normalizedLevel, i, optionCount);
    }

    questions.push(accepted);
  }

  return questions;
}
