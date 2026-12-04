const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea'];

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

export function generatePartWholeTour(grade = 1, level = 1, count = 10) {
  const size = grade <= 2 ? 2 : 3;
  const optionCount = grade <= 2 ? 4 : 5;
  const questions = [];
  const signatures = new Set();

  for (let i = 0; i < count; i += 1) {
    let grid;
    let answerSlices;
    let sourceColor = COLORS[(i + level) % COLORS.length];

    if (size === 2) {
      const topRight = shuffle([0, 1, 2, 3]).slice(0, grade === 1 ? 1 : 2);
      const bottomLeft = shuffle([0, 1, 2, 3]).slice(0, grade === 1 ? 1 : 2);
      answerSlices = unionSlices(topRight, bottomLeft);
      grid = [
        [
          { kind: 'quad', slices: [], color: sourceColor },
          { kind: 'quad', slices: topRight, color: sourceColor },
        ],
        [
          { kind: 'quad', slices: bottomLeft, color: sourceColor },
          null,
        ],
      ];
    } else {
      const topLeft = shuffle([0, 1, 2, 3]).slice(0, grade === 4 ? 2 : 1);
      const topMiddle = shuffle([0, 1, 2, 3]).slice(0, 2);
      const middleLeft = shuffle([0, 1, 2, 3]).slice(0, grade === 4 ? 2 : 1);
      const middleMiddle = shuffle([0, 1, 2, 3]).slice(0, 2);
      const topRight = unionSlices(topLeft, topMiddle);
      const middleRight = unionSlices(middleLeft, middleMiddle);
      const bottomLeft = shuffle([0, 1, 2, 3]).slice(0, grade === 4 ? 2 : 1);
      const bottomMiddle = shuffle([0, 1, 2, 3]).slice(0, 2);
      answerSlices = unionSlices(bottomLeft, bottomMiddle);
      grid = [
        [
          { kind: 'quad', slices: topLeft, color: sourceColor },
          { kind: 'quad', slices: topMiddle, color: sourceColor },
          { kind: 'quad', slices: topRight, color: sourceColor },
        ],
        [
          { kind: 'quad', slices: middleLeft, color: sourceColor },
          { kind: 'quad', slices: middleMiddle, color: sourceColor },
          { kind: 'quad', slices: middleRight, color: sourceColor },
        ],
        [
          { kind: 'quad', slices: bottomLeft, color: sourceColor },
          { kind: 'quad', slices: bottomMiddle, color: sourceColor },
          null,
        ],
      ];
    }

    const signature = `${size}|${JSON.stringify(grid)}|${answerSlices.join('-')}`;
    if (signatures.has(signature)) {
      i -= 1;
      continue;
    }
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
      promptText: 'Parçaları birleştirerek eksik sağ alt yapboz parçasını bul.',
      voiceText: 'Birleşen parçaların dilimlerini inceleyip eksik parçayı seç.',
      visualData: {
        layout: 'part_whole',
        gridSize: size,
        grid,
      },
      options,
      correctOptionId,
      explanation:
        size === 2
          ? 'Sağ üst ve sol alt parçaların dilimleri birleştirilince eksik sağ alt parça oluşur.'
          : 'Her satırda ilk iki parçayı birleştirerek üçüncü parçayı oluştur. Eksik parça aynı kuralı izler.',
    });
  }

  return questions;
}
