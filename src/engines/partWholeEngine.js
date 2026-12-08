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
    return [...first.filter((slice) => !second.includes(slice)), ...second.filter((slice) => !first.includes(slice))]
      .sort((a, b) => a - b);
  }
  return unionSlices(first, second);
}

function makePartPair(firstCount, secondCount, operation) {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const first = shuffle([0, 1, 2, 3]).slice(0, firstCount);
    const second = shuffle([0, 1, 2, 3]).slice(0, secondCount);
    const result = combineSlices(first, second, operation);
    const hasSharedSlice = first.some((slice) => second.includes(slice));
    if (operation !== 'xor' || (result.length > 0 && hasSharedSlice)) {
      return { first, second, result };
    }
  }

  const first = Array.from({ length: firstCount }, (_, index) => index);
  const second = [
    first[0],
    ...Array.from({ length: secondCount - 1 }, (_, index) => (index + firstCount) % 4),
  ];
  return { first, second, result: combineSlices(first, second, operation) };
}

function makeDistinctDistractors(answerSlices, row, col, optionCount) {
  const candidates = [
    [...answerSlices].reverse(),
    [row],
    [col],
    [row, (col + 1) % 4],
    [0, 1],
    [1, 2],
    [2, 3],
    [0, 3],
    [0, 2],
    [1, 3],
    [0, 1, 2],
    [1, 2, 3],
  ];
  const answerKey = answerSlices.join(',');
  const used = new Set([answerKey]);
  const result = [];

  for (const slices of shuffle(candidates)) {
    const normalized = [...new Set(slices)].sort((a, b) => a - b);
    const key = normalized.join(',');
    if (!used.has(key)) {
      used.add(key);
      result.push(normalized);
    }
    if (result.length >= optionCount - 1) break;
  }

  let slice = 0;
  while (result.length < optionCount - 1) {
    const normalized = [slice % 4];
    const key = normalized.join(',');
    if (!used.has(key)) {
      used.add(key);
      result.push(normalized);
    }
    slice += 1;
  }

  return result;
}

/**
 * GERÇEK MEB BİLSEM GÖRSEL DESEN / MOZAİK BÜTÜNLEME
 * Sürekli bir Raven geometrik halısından tek bir kare kesilir; çocuk kesilen
 * parçayı döndürmeden/aynalama yapmadan kenar devamlılığına bakarak seçer.
 */
function makeMosaicCompletionQuestion(grade, level, index, optionCount) {
  const gridSize = level >= 3 ? 3 : 2;
  const family = MOSAIC_FAMILIES[(index + level * 2 + Math.floor(Math.random() * MOSAIC_FAMILIES.length)) % MOSAIC_FAMILIES.length];
  const palette = MOSAIC_PALETTES[(index + grade + level + Math.floor(Math.random() * MOSAIC_PALETTES.length)) % MOSAIC_PALETTES.length];
  const [primary, secondary, accent] = palette;
  const variant = (index + level) % 2;

  // Yalnızca köşe kareleri seçilir: merkez yönü tek olduğu için 0°/90°/180°/270° döndürmeler %100 görsel olarak farklıdır
  const missingSpots = gridSize === 2
    ? (level === 1 ? [[1, 1]] : [[1, 1], [0, 1], [1, 0], [0, 0]])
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

  // L1-2: renk takası + belirgin 180°/90° dönüş; L3-5: tüm 90°/180°/270° dönüşler + ince renk takası
  const prioritized = level <= 2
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
  // Seviye 1-2: 2 parçalı sade yapboz; Seviye 3: karışık; Seviye 4-5: 3 parçalı ileri yapboz ağırlıklı
  const eligible = level <= 2
    ? POLYOMINO_TEMPLATES.filter((t) => t.pieces.length === 2)
    : level >= 4
      ? POLYOMINO_TEMPLATES.filter((t) => t.pieces.length === 3)
      : POLYOMINO_TEMPLATES;
  const template = eligible[(Math.floor(Math.random() * eligible.length) + index + level) % eligible.length];

  const baseCells = normalizeCells(template.positioned.flat());
  const answerCells = baseCells;

  const candidates = [
    transformCells(answerCells, 1),
    transformCells(answerCells, 2),
    transformCells(answerCells, 3),
    transformCells(answerCells, 4),
    transformCells(answerCells, 0),
    normalizeCells(answerCells.slice(1)),
  ];

  const answerKey = shapeKey(answerCells);
  const wrong = [];
  const seen = new Set([answerKey]);
  candidates.forEach((cells) => {
    const key = shapeKey(cells);
    if (!seen.has(key)) {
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

export function generatePartWholeTour(grade = 1, level = 1, count = 10) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const size = normalizedGrade <= 2 && normalizedLevel <= 3 ? 2 : normalizedGrade === 1 ? 2 : 3;
  const optionCount = normalizedGrade <= 2 ? 4 : 5;
  const questions = [];
  const signatures = new Set();
  let duplicateAttempts = 0;

  for (let i = 0; i < count; i += 1) {
    // 5 seviyeli kademeli dağılım:
    // L1: Mozaik + Birleştirme dilimleri + 2'li Yapboz (XOR yok)
    // L2+: Mozaik (en güçlü MEB becerisi %40) + Dilimler + Yapboz
    const modeCycle = normalizedLevel === 1
      ? ['mosaic', 'slices', 'polyomino', 'mosaic', 'slices']
      : ['mosaic', 'polyomino', 'slices', 'mosaic', 'slices'];
    const mode = modeCycle[(i + normalizedLevel - 1) % modeCycle.length];

    if (mode === 'mosaic') {
      const candidate = makeMosaicCompletionQuestion(normalizedGrade, normalizedLevel, i, optionCount);
      const sig = `mosaic|${candidate.questionData.family}|${candidate.questionData.gridSize}|${candidate.questionData.missingRow}|${candidate.questionData.missingCol}|${candidate.visualData.board.primary}`;
      if (signatures.has(sig) && duplicateAttempts < 40) {
        duplicateAttempts += 1;
        i -= 1;
        continue;
      }
      duplicateAttempts = 0;
      signatures.add(sig);
      questions.push(candidate);
      continue;
    }

    if (mode === 'polyomino') {
      const candidate = makePolyominoQuestion(normalizedGrade, normalizedLevel, i, optionCount);
      const sig = `poly|${shapeKey(candidate.questionData.answerCells)}`;
      if (signatures.has(sig) && duplicateAttempts < 25) {
        duplicateAttempts += 1;
        i -= 1;
        continue;
      }
      duplicateAttempts = 0;
      signatures.add(sig);
      questions.push(candidate);
      continue;
    }

    let grid;
    let answerSlices;
    const sourceColor = COLORS[(i + normalizedLevel) % COLORS.length];
    // Seviye 1-2 veya 1. sınıfta sadece birleştirme; Seviye 3+ (2-4. sınıf) XOR açılır
    const operation = normalizedGrade > 1 && normalizedLevel >= 3 && (i + normalizedLevel) % 2 === 0 ? 'xor' : 'union';

    if (size === 2) {
      const pieceCount = normalizedGrade === 1 && normalizedLevel <= 2 ? 1 : 2;
      const pair = makePartPair(pieceCount, pieceCount, operation);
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
      const firstCount = normalizedLevel >= 4 || normalizedGrade === 4 ? 2 : 1;
      const topPair = makePartPair(firstCount, 2, operation);
      const middlePair = makePartPair(firstCount, 2, operation);
      const bottomPair = makePartPair(firstCount, 2, operation);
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

    const ruleExample = normalizedGrade === 2 && operation === 'xor'
      ? { first: [0, 1], second: [1, 2], result: [0, 2], color: sourceColor }
      : null;
    const signature = `${size}|${operation}|${JSON.stringify(grid)}|${answerSlices.join('-')}`;
    if (signatures.has(signature)) {
      duplicateAttempts += 1;
      if (duplicateAttempts > 100) {
        throw new Error(`Parça-bütün turunda ${count} benzersiz soru üretilemedi.`);
      }
      i -= 1;
      continue;
    }
    duplicateAttempts = 0;
    signatures.add(signature);

    const wrongSlices = makeDistinctDistractors(
      answerSlices,
      i % 4,
      (i + normalizedLevel) % 4,
      optionCount
    );
    const allOptions = shuffle([
      { isCorrect: true, slices: answerSlices },
      ...wrongSlices.map((slices) => ({ isCorrect: false, slices })),
    ]);
    const letters = ['A', 'B', 'C', 'D', 'E'];
    let correctOptionId = 'A';
    const options = allOptions.map((option, optionIdx) => {
      const id = letters[optionIdx];
      if (option.isCorrect) correctOptionId = id;
      return {
        id,
        kind: 'quad',
        slices: option.slices,
        color: sourceColor,
      };
    });

    questions.push({
      id: `pw_${normalizedGrade}_${normalizedLevel}_${i}_${Date.now()}`,
      category: 'part_whole',
      grade: normalizedGrade,
      difficulty: normalizedLevel,
      level: normalizedLevel,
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
    });
  }

  return questions;
}
