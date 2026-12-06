const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea'];
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const FILLS = ['solid', 'outline', 'dotted'];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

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

function makeDistinctDistractors(answerSlices, row, col, size, optionCount) {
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

function makeMissingPieceQuestion(grade, level, index, optionCount) {
  const gridSize = grade <= 2 ? 2 : 3;
  const colorOffset = (Math.floor(Math.random() * COLORS.length) + Math.floor(index / 3) + level) % COLORS.length;
  const shapeOffset = (Math.floor(Math.random() * SHAPES.length) + Math.floor(index / 3) + grade) % SHAPES.length;
  const useFillRule = level >= 3 && index % 2 === 1;

  const cellAt = (row, column) => ({
    shape: SHAPES[(column + shapeOffset) % SHAPES.length],
    color: COLORS[(row + colorOffset) % COLORS.length],
    fill: useFillRule ? FILLS[row % FILLS.length] : 'solid',
  });

  const grid = Array.from({ length: gridSize }, (_, row) =>
    Array.from({ length: gridSize }, (_, column) =>
      row === gridSize - 1 && column === gridSize - 1 ? null : cellAt(row, column)
    )
  );
  const answer = cellAt(gridSize - 1, gridSize - 1);
  const candidates = [
    answer,
    { ...answer, color: COLORS[(COLORS.indexOf(answer.color) + 1) % COLORS.length] },
    { ...answer, shape: SHAPES[(SHAPES.indexOf(answer.shape) + 1) % SHAPES.length] },
    useFillRule
      ? { ...answer, fill: FILLS[(FILLS.indexOf(answer.fill) + 1) % FILLS.length] }
      : { ...answer, color: COLORS[(COLORS.indexOf(answer.color) + 2) % COLORS.length] },
    { ...answer, shape: SHAPES[(SHAPES.indexOf(answer.shape) + 2) % SHAPES.length] },
    { ...answer, color: COLORS[(COLORS.indexOf(answer.color) + 3) % COLORS.length] },
  ];
  const unique = [...new Map(candidates.map((item) => [JSON.stringify(item), item])).values()];
  const choices = shuffle([
    { visualData: answer, correct: true },
    ...unique.filter((item) => JSON.stringify(item) !== JSON.stringify(answer))
      .slice(0, optionCount - 1)
      .map((visualData) => ({ visualData, correct: false })),
  ]);
  let correctOptionId = 'A';
  const options = choices.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });
  return {
    id: `pw_missing_${grade}_${level}_${index}_${Date.now()}`,
    category: 'part_whole',
    grade,
    difficulty: level,
    level,
    audioKey: 'prompt_part_missing',
    promptText: useFillRule
      ? 'Her satırda renk ve dolgu, her sütunda şekil aynı kalıyor. Eksik taşı bul.'
      : 'Her satırda renk, her sütunda şekil aynı kalıyor. Eksik taşı bul.',
    voiceText: useFillRule
      ? 'Satırların rengine ve dolgusuna, sütunların şekline bak. Eksik taşı seç.'
      : 'Satırların renklerine ve sütunların şekillerine bak. Eksik taşı seç.',
    visualData: { layout: 'part_whole', mode: 'missing_piece', gridSize, grid },
    options,
    correctOptionId,
    questionData: { mode: 'missing_piece', answer },
    explanation: useFillRule
      ? 'Eksik taşın rengi ve dolgu türü satırdaki, şekli ise sütundaki diğer taşlarla aynı olmalıdır.'
      : 'Eksik taşın rengi satırdaki, şekli ise sütundaki diğer taşlarla aynı olmalıdır.',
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
  const eligible = level <= 2
    ? POLYOMINO_TEMPLATES.filter((t) => t.pieces.length === 2)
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

  // Eksik çeldirici kalırsa 3x3 ızgaraya tek kare ekleyerek benzersiz çeldirici tamamla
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
    id: `pw_polyomino_${grade}_${level}_${index}_${Date.now()}`,
    category: 'part_whole',
    grade,
    difficulty: level,
    level,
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
  const size = grade <= 2 ? 2 : 3;
  const optionCount = grade <= 2 ? 4 : 5;
  const questions = [];
  const signatures = new Set();
  let duplicateAttempts = 0;

  for (let i = 0; i < count; i += 1) {
    const mode = (i + level - 1) % 3;
    if (mode === 1) {
      questions.push(makeMissingPieceQuestion(grade, level, i, optionCount));
      continue;
    }
    if (mode === 2) {
      questions.push(makePolyominoQuestion(grade, level, i, optionCount));
      continue;
    }
    let grid;
    let answerSlices;
    let sourceColor = COLORS[(i + level) % COLORS.length];
    const operation = grade > 1 && (i + level) % 2 === 0 ? 'xor' : 'union';

    if (size === 2) {
      const pieceCount = grade === 1 ? 1 : 2;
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
      const firstCount = grade === 4 ? 2 : 1;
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

    const ruleExample = grade === 2 && operation === 'xor'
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
      (i + level) % 4,
      size,
      optionCount
    );
    const allOptions = shuffle([
      { isCorrect: true, slices: answerSlices },
      ...wrongSlices.map((slices) => ({ isCorrect: false, slices })),
    ]);
    const letters = ['A', 'B', 'C', 'D', 'E'];
    let correctOptionId = 'A';
    const options = allOptions.map((option, index) => {
      const id = letters[index];
      if (option.isCorrect) correctOptionId = id;
      return {
        id,
        kind: 'quad',
        slices: option.slices,
        color: sourceColor,
      };
    });

    questions.push({
      id: `pw_${grade}_${level}_${i}_${Date.now()}`,
      category: 'part_whole',
      grade,
      difficulty: level,
      level,
      audioKey: operation === 'xor' ? 'prompt_part_xor' : 'prompt_part_union',
      promptText: operation === 'xor'
        ? 'Ortak dilimleri sil. Farklı kalan parçalar hangi seçenekte?'
        : 'Parçaları birleştirerek eksik sağ alt yapboz parçasını bul.',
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
