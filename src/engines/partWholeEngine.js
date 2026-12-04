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
  let duplicateAttempts = 0;

  for (let i = 0; i < count; i += 1) {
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
      questionData: { operation, answerSlices },
      explanation: operation === 'xor'
        ? `İlk iki parçadaki ortak dilimler iptal olur; farklı kalan ${answerSlices.length} dilimi seç.`
        : size === 2
          ? 'Sağ üst ve sol alt parçaların dilimleri birleştirilince eksik sağ alt parça oluşur.'
          : 'Her satırda ilk iki parçayı birleştirerek üçüncü parçayı oluştur. Eksik parça aynı kuralı izler.',
    });
  }

  return questions;
}
