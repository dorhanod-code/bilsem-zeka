import { GRADE_RULES } from '../config/gradeRules';

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const DIR_SHAPES = ['arrow', 'triangle'];
const OUTER_SHAPES = ['circle', 'square', 'diamond'];
const INNER_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond'];

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea'];
const FILLS = ['solid', 'outline', 'dotted'];
const SCALES = ['sm', 'md', 'lg'];
const COUNTS = [1, 2, 3];
const ROTATIONS = [0, 90, 180, 270];
const ALL_SEGMENTS = ['top', 'right', 'bottom', 'left', 'diag1', 'diag2', 'midH', 'midV'];

export const MATRIX_LEVEL_INFO = [
  {
    level: 1,
    title: 'Seviye 1: Temel Kurallar',
    desc: 'Tek renk, şekil dağılımı ve basit sıralı örüntüler',
  },
  {
    level: 2,
    title: 'Seviye 2: Adet, Boyut ve Yön',
    desc: '1-2-3 adet artışı, küçük-orta-büyük ve 90° döndürme',
  },
  {
    level: 3,
    title: 'Seviye 3: Çift Kural Birleşimi',
    desc: 'İki kuralın aynı anda değiştiği BİLSEM tabloları',
  },
  {
    level: 4,
    title: 'Seviye 4: İç İçe Şekil ve Konum',
    desc: 'Çift katmanlı şekiller ve tablonun farklı yerinde boşluk',
  },
  {
    level: 5,
    title: 'Seviye 5: Ustalık (Üçlü Kural)',
    desc: 'Üç değişkenin birlikte işlediği ayırt edici sorular',
  },
];

function randInt(max) {
  return Math.floor(Math.random() * max);
}

function pick(arr) {
  return arr[randInt(arr.length)];
}

function pickOther(arr, excludeList) {
  const filtered = arr.filter((item) => !excludeList.includes(item));
  return filtered.length > 0 ? pick(filtered) : pick(arr);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickN(arr, n) {
  return shuffle(arr).slice(0, n);
}

function makeLatinPattern() {
  const rows = shuffle([0, 1, 2]);
  const columns = shuffle([0, 1, 2]);
  const step = pick([1, 2]);
  return (row, column) => (rows[row] + step * columns[column]) % 3;
}

function normalizeCell(cell) {
  if (cell?.kind === 'segments') {
    return {
      kind: 'segments',
      segs: [...new Set(cell.segs || [])].sort(),
      color: cell.color || COLORS[0],
    };
  }
  return {
    shape: cell.shape || 'circle',
    color: cell.color || COLORS[0],
    rotation: (((cell.rotation || 0) % 360) + 360) % 360,
    fill: cell.fill || 'solid',
    count: cell.count || 1,
    scale: cell.scale || 'md',
    innerShape: cell.innerShape || null,
    innerColor: cell.innerColor || null,
  };
}

function cellKey(c) {
  const n = normalizeCell(c);
  if (n.kind === 'segments') {
    return `segments|${n.color}|${n.segs.join(',')}`;
  }
  return `${n.shape}|${n.color}|${n.rotation}|${n.fill}|${n.count}|${n.scale}|${n.innerShape || '-'}|${n.innerColor || '-'}`;
}

function buildSegmentOptions(answer, optionsCount, extraCandidates = []) {
  const used = new Set([cellKey(answer)]);
  const distractors = [];
  const tryAdd = (segs) => {
    if (distractors.length >= optionsCount - 1) return;
    const clean = [...new Set(segs)].sort();
    if (clean.length === 0) return;
    const cand = { kind: 'segments', segs: clean, color: answer.color };
    const key = cellKey(cand);
    if (!used.has(key)) {
      used.add(key);
      distractors.push(cand);
    }
  };

  extraCandidates.forEach((segs) => tryAdd(segs));

  // Yakın çeldiriciler: 1 çizgi ekle, 1 çizgi çıkar veya 1 çizgiyi değiştir
  for (const seg of shuffle(ALL_SEGMENTS)) {
    if (!answer.segs.includes(seg)) {
      tryAdd([...answer.segs, seg]);
      if (answer.segs.length > 1) {
        const dropIdx = randInt(answer.segs.length);
        tryAdd([...answer.segs.filter((_, i) => i !== dropIdx), seg]);
      }
    } else if (answer.segs.length > 1) {
      tryAdd(answer.segs.filter((s) => s !== seg));
    }
    if (distractors.length >= optionsCount - 1) break;
  }

  let guard = 0;
  while (distractors.length < optionsCount - 1 && guard < 40) {
    guard += 1;
    tryAdd(pickN(ALL_SEGMENTS, 2 + randInt(4)));
  }

  const all = shuffle([answer, ...distractors]);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const answerKey = cellKey(answer);
  let correctOptionId = 'A';
  const options = all.map((item, idx) => {
    const id = letters[idx];
    if (cellKey(item) === answerKey) correctOptionId = id;
    return { id, visualData: item };
  });
  return { options, correctOptionId };
}

function buildOptions(answerRaw, optionsCount, hints = {}) {
  const answer = normalizeCell(answerRaw);
  if (answer.kind === 'segments') {
    return buildSegmentOptions(answer, optionsCount, hints.extraSegCandidates || []);
  }
  const used = new Set([cellKey(answer)]);
  const distractors = [];

  const shapePool = hints.shapes || SHAPES;
  const colorPool = hints.colors || COLORS;
  const fillPool = hints.fills || FILLS;
  const rotPool = hints.rotations || ROTATIONS;
  const countPool = hints.counts || COUNTS;
  const scalePool = hints.scales || SCALES;
  const innerShapePool = hints.innerShapes || INNER_SHAPES;
  const innerColorPool = hints.innerColors || COLORS;

  const tryAdd = (candidateRaw) => {
    if (distractors.length >= optionsCount - 1) return;
    const cand = normalizeCell(candidateRaw);
    const key = cellKey(cand);
    if (!used.has(key)) {
      used.add(key);
      distractors.push(cand);
    }
  };

  // Önce tek özelliği değiştiren yakın çeldiriciler üret
  const mutations = shuffle([
    () => tryAdd({ ...answer, color: pick(colorPool) }),
    () => tryAdd({ ...answer, shape: pick(shapePool) }),
    () => {
      if (hints.useRotation) tryAdd({ ...answer, rotation: pick(rotPool) });
    },
    () => {
      if (hints.useFill) tryAdd({ ...answer, fill: pick(fillPool) });
    },
    () => {
      if (hints.useCount) tryAdd({ ...answer, count: pick(countPool) });
    },
    () => {
      if (hints.useScale) tryAdd({ ...answer, scale: pick(scalePool) });
    },
    () => {
      if (hints.useInner) tryAdd({ ...answer, innerShape: pick(innerShapePool) });
    },
    () => {
      if (hints.useInner) tryAdd({ ...answer, innerColor: pick(innerColorPool) });
    },
  ]);

  for (let round = 0; round < 4 && distractors.length < optionsCount - 1; round++) {
    mutations.forEach((fn) => fn());
  }

  // Hâlâ eksik varsa çift değişkenli çeldirici ekle
  let guard = 0;
  while (distractors.length < optionsCount - 1 && guard < 80) {
    guard++;
    tryAdd({
      ...answer,
      shape: Math.random() < 0.5 ? pick(shapePool) : answer.shape,
      color: Math.random() < 0.6 ? pick(colorPool) : answer.color,
      rotation: hints.useRotation && Math.random() < 0.5 ? pick(rotPool) : answer.rotation,
      fill: hints.useFill && Math.random() < 0.5 ? pick(fillPool) : answer.fill,
      count: hints.useCount && Math.random() < 0.5 ? pick(countPool) : answer.count,
      scale: hints.useScale && Math.random() < 0.5 ? pick(scalePool) : answer.scale,
      innerShape: hints.useInner && Math.random() < 0.5 ? pick(innerShapePool) : answer.innerShape,
      innerColor: hints.useInner && Math.random() < 0.5 ? pick(innerColorPool) : answer.innerColor,
    });
  }

  // Kesin güvenlik ağı: dar havuzda eksik şık kalırsa genel havuzdan tamamla
  if (distractors.length < optionsCount - 1) {
    for (const s of shuffle(SHAPES)) {
      for (const c of shuffle(COLORS)) {
        tryAdd({ ...answer, shape: s, color: c });
        if (distractors.length >= optionsCount - 1) break;
      }
      if (distractors.length >= optionsCount - 1) break;
    }
  }

  const all = shuffle([answer, ...distractors]);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const answerKey = cellKey(answer);
  let correctOptionId = 'A';

  const options = all.map((item, idx) => {
    const id = letters[idx];
    if (cellKey(item) === answerKey) correctOptionId = id;
    return { id, visualData: item };
  });

  return { options, correctOptionId };
}

function finalizeGridQuestion({ grid, grade, difficulty, allowRandomBlank, explanation, hints, ruleType = null }) {
  const size = grid.length;
  let blankR = size - 1;
  let blankC = size - 1;

  // 4. sınıfta Seviye 2'den itibaren tablonun farklı konumlarında boşluk çıkar
  if (size === 3 && (allowRandomBlank || (grade === 4 && difficulty >= 2))) {
    const spots = [
      [2, 2],
      [2, 1],
      [1, 2],
      [1, 1],
      [0, 2],
      [2, 0],
    ];
    [blankR, blankC] = pick(spots);
  }

  const answer = normalizeCell(grid[blankR][blankC]);
  const maskedGrid = grid.map((row, r) =>
    row.map((cell, c) => (r === blankR && c === blankC ? null : normalizeCell(cell)))
  );

  const optionsCount = GRADE_RULES[grade]?.optionsCount || 4;
  const { options, correctOptionId } = buildOptions(answer, optionsCount, hints);

  return {
    id: `mtx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'matrix',
    grade,
    difficulty,
    ...(ruleType ? { ruleType } : {}),
    promptText: 'Soru işareti (?) olan kutuya hangi şekil gelmelidir?',
    voiceText: 'Tablodaki kuralı bul. Soru işareti yerine hangi şekil gelmelidir?',
    visualData: {
      layout: 'grid',
      gridSize: size,
      grid: maskedGrid,
    },
    options,
    correctOptionId,
    explanation,
  };
}

function makeSegmentOverlayGrid(operation, grade, difficulty) {
  const color = pick(COLORS);
  const rows = [0, 1, 2].map(() => {
    const shuffled = shuffle(ALL_SEGMENTS);
    if (operation === 'xor') {
      // 1 ortak (çakışan) çizgi + 1-2 benzersiz çizgi -> XOR'da ortak silinir, benzersizler kalır
      const shared = shuffled.slice(0, 1 + randInt(2));
      const onlyLeft = shuffled.slice(shared.length, shared.length + 1 + randInt(2));
      const onlyRight = shuffled.slice(shared.length + onlyLeft.length, shared.length + onlyLeft.length + 1 + randInt(2));
      const leftSegs = [...shared, ...onlyLeft].sort();
      const rightSegs = [...shared, ...onlyRight].sort();
      const resultSegs = [...onlyLeft, ...onlyRight].sort();
      const unionSegs = [...shared, ...onlyLeft, ...onlyRight].sort();
      return {
        cells: [
          { kind: 'segments', segs: leftSegs, color },
          { kind: 'segments', segs: rightSegs, color },
          { kind: 'segments', segs: resultSegs, color },
        ],
        distractors: [unionSegs, shared, leftSegs, rightSegs],
      };
    }
    // Union: 1. kutu + 2. kutu çizgileri birleşir
    const leftSegs = shuffled.slice(0, 2).sort();
    const rightSegs = shuffled.slice(2, 4).sort();
    const resultSegs = [...new Set([...leftSegs, ...rightSegs])].sort();
    return {
      cells: [
        { kind: 'segments', segs: leftSegs, color },
        { kind: 'segments', segs: rightSegs, color },
        { kind: 'segments', segs: resultSegs, color },
      ],
      distractors: [leftSegs, rightSegs, shuffled.slice(0, 3), shuffled.slice(1, 5)],
    };
  });

  const grid = rows.map((row) => row.cells);
  return finalizeGridQuestion({
    grid,
    grade,
    difficulty,
    allowRandomBlank: false,
    ruleType: operation === 'xor' ? 'segment_xor' : 'segment_union',
    explanation:
      operation === 'xor'
        ? 'Her satırda ilk iki şekil üst üste konur: çakışan aynı çizgiler silinir, yalnızca farklı olan çizgiler kalır.'
        : 'Her satırda ilk iki kutudaki çizgiler üst üste birleştirilerek üçüncü kutudaki şekil oluşturulur.',
    hints: { extraSegCandidates: rows[2].distractors },
  });
}

function finalizeSequenceQuestion({ sequence, grade, difficulty, explanation, hints, ruleType = null }) {
  const answer = normalizeCell(sequence[sequence.length - 1]);
  const masked = sequence.map((cell, idx) =>
    idx === sequence.length - 1 ? null : normalizeCell(cell)
  );

  const optionsCount = GRADE_RULES[grade]?.optionsCount || 4;
  const { options, correctOptionId } = buildOptions(answer, optionsCount, hints);

  return {
    id: `seq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'matrix',
    grade,
    difficulty,
    ruleType,
    promptText: 'Sıradaki kuralı bul! Soru işareti (?) yerine hangisi gelmelidir?',
    voiceText: 'Soldan sağa giden örüntüyü incele. Sıradaki kutuya hangi şekil gelmelidir?',
    visualData: {
      layout: 'sequence',
      sequence: masked,
    },
    options,
    correctOptionId,
    explanation,
  };
}

// ======================================================
// SEVİYE 1: TEMEL TEK KURAL
// ======================================================
function genLevel1(grade) {
  if (grade === 1) {
    const mode = pick(['shape_color', 'fill', 'seq_ab']);
    if (mode === 'shape_color') {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      const grid = [
        [{ shape: s0, color: c0 }, { shape: s0, color: c1 }],
        [{ shape: s1, color: c0 }, { shape: s1, color: c1 }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 1,
        allowRandomBlank: false,
        explanation: 'Her satırda şekil aynı kalır, sağ sütuna geçince renk değişir.',
        hints: {
          shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
          colors: [c0, c1, pickOther(COLORS, [c0, c1])],
        },
      });
    }
    if (mode === 'fill') {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      const grid = [
        [{ shape: s0, color: c0, fill: 'solid' }, { shape: s0, color: c0, fill: 'outline' }],
        [{ shape: s1, color: c1, fill: 'solid' }, { shape: s1, color: c1, fill: 'outline' }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 1,
        allowRandomBlank: false,
        explanation: 'Sol taraftaki şekillerin içi dolu, sağ taraftakilerin içi boştur.',
        hints: { shapes: [s0, s1], colors: [c0, c1], fills: ['solid', 'outline'], useFill: true },
      });
    }
    const [s0, s1] = pickN(SHAPES, 2);
    const [c0, c1] = pickN(COLORS, 2);
    const a = { shape: s0, color: c0 };
    const b = { shape: s1, color: c1 };
    return finalizeSequenceQuestion({
      sequence: [a, b, a, b],
      grade,
      difficulty: 1,
      explanation: 'İki şekil birer atlayarak (birinci, ikinci, birinci, ikinci) sırayla tekrar ediyor.',
      hints: {
        shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
        colors: [c0, c1, pickOther(COLORS, [c0, c1])],
      },
    });
  }

  // 2-4. Sınıflar Seviye 1
  const mode = pick(['latin_shape', 'latin_color', 'seq_abc']);
  if (mode === 'latin_shape') {
    const shapes3 = pickN(SHAPES, 3);
    const col = pick(COLORS);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({ shape: shapes3[pattern(r, c)], color: col }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 1,
      allowRandomBlank: false,
      explanation: 'Her satırda ve sütunda 3 farklı şeklin her biri tam 1 kez yer alır.',
      hints: { shapes: shapes3, colors: [col, pickOther(COLORS, [col])] },
    });
  }
  if (mode === 'latin_color') {
    const sh = pick(SHAPES);
    const colors3 = pickN(COLORS, 3);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({ shape: sh, color: colors3[pattern(r, c)] }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 1,
      allowRandomBlank: false,
      explanation: 'Şekiller aynıdır; her satırda ve sütunda 3 farklı renk 1 kez kullanılır.',
      hints: { shapes: [sh, pickOther(SHAPES, [sh])], colors: colors3 },
    });
  }

  const shapes3 = pickN(SHAPES, 3);
  const colors3 = pickN(COLORS, 3);
  const items = [0, 1, 2].map((i) => ({ shape: shapes3[i], color: colors3[i] }));
  return finalizeSequenceQuestion({
    sequence: [items[0], items[1], items[2], items[0], items[1]],
    grade,
    difficulty: 1,
    explanation: 'Üç farklı şekil aynı sırayla başa dönerek tekrar ediyor.',
    hints: { shapes: shapes3, colors: colors3 },
  });
}

// ======================================================
// SEVİYE 2: ADET ARTIŞI, BOYUT DEĞİŞİMİ VE 90° DÖNDÜRME
// ======================================================
function genLevel2(grade) {
  if (grade === 1) {
    const mode = pick(['count_2x2', 'size_2x2', 'rot_2x2', 'seq_rot']);
    if (mode === 'count_2x2') {
      const [s0, s1] = pickN(['circle', 'square', 'triangle', 'star'], 2);
      const [c0, c1] = pickN(COLORS, 2);
      const grid = [
        [{ shape: s0, color: c0, count: 1 }, { shape: s0, color: c0, count: 2 }],
        [{ shape: s1, color: c1, count: 1 }, { shape: s1, color: c1, count: 2 }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 2,
        allowRandomBlank: false,
        explanation: 'Soldan sağa geçince her satırdaki şeklin sayısı 1 taneden 2 taneye çıkar.',
        hints: { shapes: [s0, s1], colors: [c0, c1], counts: [1, 2, 3], useCount: true },
      });
    }
    if (mode === 'size_2x2') {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      const grid = [
        [{ shape: s0, color: c0, scale: 'sm' }, { shape: s0, color: c0, scale: 'lg' }],
        [{ shape: s1, color: c1, scale: 'sm' }, { shape: s1, color: c1, scale: 'lg' }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 2,
        allowRandomBlank: false,
        explanation: 'Sol sütundaki şekiller küçük, sağ sütundaki aynı şekiller büyüktür.',
        hints: { shapes: [s0, s1], colors: [c0, c1], scales: ['sm', 'md', 'lg'], useScale: true },
      });
    }
    if (mode === 'rot_2x2') {
      const sh = pick(DIR_SHAPES);
      const [c0, c1] = pickN(COLORS, 2);
      const start = pick(ROTATIONS);
      const grid = [
        [{ shape: sh, color: c0, rotation: start }, { shape: sh, color: c0, rotation: start + 90 }],
        [{ shape: sh, color: c1, rotation: start + 90 }, { shape: sh, color: c1, rotation: start + 180 }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 2,
        allowRandomBlank: false,
        explanation: 'Soldan sağa geçerken şekil saat yönünde bir çeyrek tur (90°) döner.',
        hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
      });
    }
    const sh = pick(DIR_SHAPES);
    const col = pick(COLORS);
    const start = pick(ROTATIONS);
    return finalizeSequenceQuestion({
      sequence: [0, 1, 2, 3].map((i) => ({ shape: sh, color: col, rotation: start + i * 90 })),
      grade,
      difficulty: 2,
      explanation: 'Şekil her adımda saat yönünde 90° (çeyrek tur) dönüyor.',
      hints: { shapes: [sh], colors: [col, pickOther(COLORS, [col])], useRotation: true },
    });
  }

  // 2-4. Sınıflar Seviye 2
  const mode = pick(['count_3x3', 'size_3x3', 'rot_3x3', 'seq_rot']);
  if (mode === 'count_3x3') {
    const shapes3 = pickN(['circle', 'square', 'triangle', 'star', 'diamond'], 3);
    const colors3 = pickN(COLORS, 3);
    const reverse = Math.random() < 0.35;
    const order = reverse ? [3, 2, 1] : [1, 2, 3];
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({ shape: shapes3[r], color: colors3[r], count: order[c] }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 2,
      allowRandomBlank: false,
      explanation: reverse
        ? 'Her satırda aynı şekil bulunur ve soldan sağa şekil sayısı 3, 2, 1 şeklinde azalır.'
        : 'Her satırda aynı şekil bulunur ve soldan sağa şekil sayısı 1, 2, 3 şeklinde artar.',
      hints: { shapes: shapes3, colors: colors3, counts: [1, 2, 3], useCount: true },
    });
  }
  if (mode === 'size_3x3') {
    const shapes3 = pickN(SHAPES, 3);
    const colors3 = pickN(COLORS, 3);
    const reverse = Math.random() < 0.35;
    const order = reverse ? ['lg', 'md', 'sm'] : ['sm', 'md', 'lg'];
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({ shape: shapes3[r], color: colors3[r], scale: order[c] }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 2,
      allowRandomBlank: false,
      explanation: reverse
        ? 'Her satırda şekiller soldan sağa doğru büyükten küçüğe küçülür.'
        : 'Her satırda şekiller soldan sağa doğru küçükten büyüğe büyür.',
      hints: { shapes: shapes3, colors: colors3, scales: SCALES, useScale: true },
    });
  }
  if (mode === 'rot_3x3') {
    const sh = pick(DIR_SHAPES);
    const colors3 = pickN(COLORS, 3);
    const start = pick(ROTATIONS);
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({ shape: sh, color: colors3[r], rotation: start + c * 90 }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 2,
      allowRandomBlank: false,
      explanation: 'Her satırda renk sabit kalır; şekil soldan sağa her adımda 90° saat yönünde döner.',
      hints: { shapes: [sh], colors: colors3, useRotation: true },
    });
  }

  const sh = pick(DIR_SHAPES);
  const col = pick(COLORS);
  const start = pick(ROTATIONS);
  return finalizeSequenceQuestion({
    sequence: [0, 1, 2, 3].map((i) => ({ shape: sh, color: col, rotation: start + i * 90 })),
    grade,
    difficulty: 2,
    explanation: 'Şekil soldan sağa her kutuda saat yönünde 90° dönüyor.',
    hints: { shapes: [sh], colors: [col, pickOther(COLORS, [col])], useRotation: true },
  });
}

// ======================================================
// SEVİYE 3: ÇİFT KURAL BİRLEŞİMİ
// ======================================================
function genLevel3(grade) {
  if (grade === 1) {
    const mode = pick(['g1_color_fill', 'g1_seq_double']);
    if (mode === 'g1_color_fill') {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      const grid = [
        [{ shape: s0, color: c0, fill: 'solid' }, { shape: s0, color: c1, fill: 'outline' }],
        [{ shape: s1, color: c0, fill: 'solid' }, { shape: s1, color: c1, fill: 'outline' }],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 3,
        allowRandomBlank: false,
        explanation: 'Soldan sağa geçince hem renk değişiyor hem de şeklin içi boşalıyor.',
        hints: { shapes: [s0, s1], colors: [c0, c1], fills: ['solid', 'outline'], useFill: true },
      });
    }
    const sh = pick(DIR_SHAPES);
    const [c0, c1] = pickN(COLORS, 2);
    const start = pick(ROTATIONS);
    return finalizeSequenceQuestion({
      sequence: [0, 1, 2, 3].map((i) => ({
        shape: sh,
        color: i % 2 === 0 ? c0 : c1,
        rotation: start + i * 90,
      })),
      grade,
      difficulty: 3,
      explanation: 'Şekil her adımda 90° dönerken iki renk de sırayla değişiyor.',
      hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
    });
  }

  // 2-4. Sınıflar Seviye 3
  const mode = pick(['shape_color', 'color_rot', 'count_color', 'seq_double', 'segment_union']);
  if (mode === 'segment_union') {
    return makeSegmentOverlayGrid('union', grade, 3);
  }
  if (mode === 'shape_color') {
    const shapes3 = pickN(SHAPES, 3);
    const colors3 = pickN(COLORS, 3);
    const shapePattern = makeLatinPattern();
    const colorPattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: shapes3[shapePattern(r, c)],
        color: colors3[colorPattern(r, c)],
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 3,
      allowRandomBlank: false,
      explanation: 'Her satır ve sütunda hem 3 farklı şekil hem de 3 farklı renk tam 1 kez yer alır.',
      hints: { shapes: shapes3, colors: colors3 },
    });
  }
  if (mode === 'color_rot') {
    const sh = pick(DIR_SHAPES);
    const colors3 = pickN(COLORS, 3);
    const start = pick(ROTATIONS);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: sh,
        color: colors3[pattern(r, c)],
        rotation: start + c * 90,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 3,
      allowRandomBlank: false,
      explanation: 'Her satırda 3 renk 1 kez kullanılır ve şekil soldan sağa 90° saat yönünde döner.',
      hints: { shapes: [sh], colors: colors3, useRotation: true },
    });
  }
  if (mode === 'count_color') {
    const shapes3 = pickN(['circle', 'square', 'triangle', 'star'], 3);
    const colors3 = pickN(COLORS, 3);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: shapes3[r],
        color: colors3[pattern(r, c)],
        count: c + 1,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 3,
      allowRandomBlank: false,
      explanation: 'Her satırda adet 1-2-3 diye artarken 3 farklı renk de her satır ve sütunda 1 kez bulunur.',
      hints: { shapes: shapes3, colors: colors3, counts: COUNTS, useCount: true },
    });
  }

  const sh = pick(DIR_SHAPES);
  const [c0, c1] = pickN(COLORS, 2);
  const start = pick(ROTATIONS);
  return finalizeSequenceQuestion({
    sequence: [0, 1, 2, 3].map((i) => ({
      shape: sh,
      color: i % 2 === 0 ? c0 : c1,
      rotation: start + i * 90,
    })),
    grade,
    difficulty: 3,
    explanation: 'Şekil her adımda 90° saat yönünde dönerken renk de iki renk arasında sırayla değişir.',
    hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
  });
}

// ======================================================
// SEVİYE 4: İÇ İÇE ÇİFT ŞEKİL VE RASTGELE BOŞLUK
// ======================================================
function genLevel4(grade) {
  if (grade === 1) {
    const mode = pick(['g1_nested', 'g1_size_color']);
    if (mode === 'g1_nested') {
      const [o0, o1] = pickN(OUTER_SHAPES, 2);
      const [i0, i1] = pickN(INNER_SHAPES, 2);
      const [oc, ic] = pickN(COLORS, 2);
      const grid = [
        [
          { shape: o0, color: oc, innerShape: i0, innerColor: ic },
          { shape: o0, color: oc, innerShape: i1, innerColor: ic },
        ],
        [
          { shape: o1, color: oc, innerShape: i0, innerColor: ic },
          { shape: o1, color: oc, innerShape: i1, innerColor: ic },
        ],
      ];
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: 4,
        allowRandomBlank: false,
        explanation: 'Dışarıdaki büyük şekil satıra göre, içindeki küçük şekil ise sütuna göre değişir.',
        hints: {
          shapes: [o0, o1],
          colors: [oc],
          innerShapes: [i0, i1, pickOther(INNER_SHAPES, [i0, i1])],
          innerColors: [ic],
          useInner: true,
        },
      });
    }
    const [s0, s1] = pickN(SHAPES, 2);
    const [c0, c1] = pickN(COLORS, 2);
    const grid = [
      [{ shape: s0, color: c0, scale: 'sm' }, { shape: s0, color: c1, scale: 'lg' }],
      [{ shape: s1, color: c0, scale: 'sm' }, { shape: s1, color: c1, scale: 'lg' }],
    ];
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 4,
      allowRandomBlank: false,
      explanation: 'Soldan sağa geçerken şekil hem renk değiştiriyor hem de büyüyor.',
      hints: { shapes: [s0, s1], colors: [c0, c1], scales: ['sm', 'md', 'lg'], useScale: true },
    });
  }

  // 2-4. Sınıflar Seviye 4 (Rastgele ? konumu aktif)
  const mode = pick(['nested_3x3', 'size_shape_3x3', 'count_shape_3x3', 'seq_rot_fill', 'seq_rot_45', 'segment_xor']);
  if (mode === 'segment_xor') {
    return makeSegmentOverlayGrid('xor', grade, 4);
  }
  if (mode === 'nested_3x3') {
    const outer3 = shuffle(OUTER_SHAPES);
    const inner3 = pickN(INNER_SHAPES, 3);
    const [oc, ic] = pickN(COLORS, 2);
    const outerPattern = makeLatinPattern();
    const innerPattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: outer3[outerPattern(r, c)],
        color: oc,
        innerShape: inner3[innerPattern(r, c)],
        innerColor: ic,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 4,
      allowRandomBlank: true,
      explanation: 'Her satır ve sütunda hem 3 dış şekil hem de 3 iç şekil tam 1 kez yer alır.',
      hints: {
        shapes: outer3,
        colors: [oc],
        innerShapes: inner3,
        innerColors: [ic],
        useInner: true,
      },
    });
  }
  if (mode === 'size_shape_3x3') {
    const shapes3 = pickN(SHAPES, 3);
    const colors3 = pickN(COLORS, 3);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: shapes3[pattern(r, c)],
        color: colors3[r],
        scale: SCALES[c],
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 4,
      allowRandomBlank: true,
      explanation: 'Her satırda 3 farklı şekil 1 kez bulunur ve soldan sağa boyut küçükten büyüğe artar.',
      hints: { shapes: shapes3, colors: colors3, scales: SCALES, useScale: true },
    });
  }
  if (mode === 'count_shape_3x3') {
    const shapes3 = pickN(['circle', 'square', 'triangle', 'star'], 3);
    const col = pick(COLORS);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: shapes3[pattern(r, c)],
        color: col,
        count: r + 1,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 4,
      allowRandomBlank: true,
      explanation: 'Yukarıdan aşağıya şekil sayısı 1-2-3 diye artar; her satır ve sütunda 3 şekil 1 kez yer alır.',
      hints: { shapes: shapes3, colors: [col], counts: COUNTS, useCount: true },
    });
  }

  if (mode === 'seq_rot_45') {
    const shape = pick(['triangle', 'diamond', 'arrow', 'star']);
    const color = pick(COLORS);
    const start = pick([0, 45, 90, 135, 180, 225, 270, 315]);
    return finalizeSequenceQuestion({
      sequence: Array.from({ length: 5 }, (_, index) => ({
        shape,
        color,
        rotation: start + index * 45,
      })),
      grade,
      difficulty: 4,
      ruleType: 'rotation_45',
      explanation: 'Şekil her adımda saat yönünde 45° döner.',
      hints: {
        shapes: [shape],
        colors: [color],
        rotations: Array.from({ length: 8 }, (_, index) => index * 45),
        useRotation: true,
      },
    });
  }

  const sh = pick(DIR_SHAPES);
  const col = pick(COLORS);
  const start = pick(ROTATIONS);
  return finalizeSequenceQuestion({
    sequence: [0, 1, 2, 3].map((i) => ({
      shape: sh,
      color: col,
      rotation: start + i * 90,
      fill: i % 2 === 0 ? 'solid' : 'outline',
    })),
    grade,
    difficulty: 4,
    explanation: 'Şekil her kutuda 90° saat yönünde dönerken bir dolu bir boş şeklinde değişiyor.',
    hints: { shapes: [sh], colors: [col], fills: ['solid', 'outline'], useRotation: true, useFill: true },
  });
}

// ======================================================
// SEVİYE 5: ÜÇLÜ KURAL (AYIRT EDİCİ BİLSEM)
// ======================================================
function genLevel5(grade) {
  if (grade === 1) {
    const [o0, o1] = pickN(OUTER_SHAPES, 2);
    const [i0, i1] = pickN(INNER_SHAPES, 2);
    const [c0, c1, ic] = pickN(COLORS, 3);
    const grid = [
      [
        { shape: o0, color: c0, innerShape: i0, innerColor: ic },
        { shape: o0, color: c1, innerShape: i1, innerColor: ic },
      ],
      [
        { shape: o1, color: c0, innerShape: i0, innerColor: ic },
        { shape: o1, color: c1, innerShape: i1, innerColor: ic },
      ],
    ];
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 5,
      allowRandomBlank: false,
      explanation: 'Dış şekil satıra göre aynı kalır; sağ sütuna geçince hem dış renk hem iç şekil değişir.',
      hints: {
        shapes: [o0, o1],
        colors: [c0, c1],
        innerShapes: [i0, i1],
        innerColors: [ic],
        useInner: true,
      },
    });
  }

  // 2-4. Sınıflar Seviye 5 (3 kural + rastgele ? konumu + XOR çizgi matrisi)
  const mode = pick(['triple_scf', 'triple_rcf', 'triple_nested', 'triple_count_cf', 'segment_xor']);
  if (mode === 'segment_xor') {
    return makeSegmentOverlayGrid('xor', grade, 5);
  }
  if (mode === 'triple_scf') {
    const shapes3 = pickN(SHAPES, 3);
    const colors3 = pickN(COLORS, 3);
    const shapePattern = makeLatinPattern();
    const colorPattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: shapes3[shapePattern(r, c)],
        color: colors3[colorPattern(r, c)],
        fill: FILLS[c],
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 5,
      allowRandomBlank: true,
      explanation: 'Her satırda 3 şekil ve 3 renk 1 kez yer alır; ayrıca sütunlar sırayla dolu, boş ve noktalıdır.',
      hints: { shapes: shapes3, colors: colors3, fills: FILLS, useFill: true },
    });
  }
  if (mode === 'triple_rcf') {
    const sh = pick(DIR_SHAPES);
    const colors3 = pickN(COLORS, 3);
    const start = pick(ROTATIONS);
    const pattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: sh,
        color: colors3[pattern(r, c)],
        fill: FILLS[r],
        rotation: start + (r + c) * 90,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 5,
      allowRandomBlank: true,
      explanation: 'Şekil hem sağa hem aşağı 90° döner, her satırda 3 renk 1 kez geçer ve her satırın dolgusu farklıdır.',
      hints: { shapes: [sh], colors: colors3, fills: FILLS, useRotation: true, useFill: true },
    });
  }
  if (mode === 'triple_nested') {
    const outer3 = shuffle(OUTER_SHAPES);
    const inner3 = pickN(INNER_SHAPES, 3);
    const colors4 = pickN(COLORS, 4);
    const outerColors = colors4.slice(0, 3);
    const innerCol = colors4[3];
    const outerPattern = makeLatinPattern();
    const innerPattern = makeLatinPattern();
    const grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        shape: outer3[outerPattern(r, c)],
        color: outerColors[r],
        innerShape: inner3[innerPattern(r, c)],
        innerColor: innerCol,
      }))
    );
    return finalizeGridQuestion({
      grid,
      grade,
      difficulty: 5,
      allowRandomBlank: true,
      explanation: 'Her satırın dış rengi sabittir; her satır ve sütunda 3 dış şekil ile 3 iç şekil 1 kez yer alır.',
      hints: {
        shapes: outer3,
        colors: outerColors,
        innerShapes: inner3,
        innerColors: [innerCol],
        useInner: true,
      },
    });
  }

  const shapes3 = pickN(['circle', 'square', 'triangle', 'star'], 3);
  const colors3 = pickN(COLORS, 3);
  const pattern = makeLatinPattern();
  const grid = [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => ({
      shape: shapes3[r],
      color: colors3[pattern(r, c)],
      fill: FILLS[r],
      count: c + 1,
    }))
  );
  return finalizeGridQuestion({
    grid,
    grade,
    difficulty: 5,
    allowRandomBlank: true,
    explanation: 'Soldan sağa adet 1-2-3 artar, her satırda şekil ve dolgu sabit kalırken 3 renk 1 kez kullanılır.',
    hints: { shapes: shapes3, colors: colors3, fills: FILLS, counts: COUNTS, useFill: true, useCount: true },
  });
}

export function generateMatrixQuestion(grade = 1, difficulty = 1) {
  const g = Math.min(4, Math.max(1, Number(grade) || 1));
  const lvl = Math.min(5, Math.max(1, Number(difficulty) || 1));

  switch (lvl) {
    case 1:
      return genLevel1(g);
    case 2:
      return genLevel2(g);
    case 3:
      return genLevel3(g);
    case 4:
      return genLevel4(g);
    default:
      return genLevel5(g);
  }
}

// 10 soruluk ustalık turu: %70 hedef seviye + %30 önceki seviyelerden sarmal tekrar (tekrarsız)
export function generateMatrixTour(grade = 1, targetLevel = 1, length = 10) {
  const lvl = Math.min(5, Math.max(1, Number(targetLevel) || 1));
  const reviewCount = lvl === 1 ? 0 : Math.round(length * 0.3);
  const targetCount = length - reviewCount;

  const levels = [];
  for (let i = 0; i < targetCount; i++) levels.push(lvl);
  for (let i = 0; i < reviewCount; i++) {
    const prevLvl = 1 + randInt(lvl - 1);
    levels.push(prevLvl);
  }

  const usedSignatures = new Set();
  return shuffle(levels).map((qLvl) => {
    let chosen = generateMatrixQuestion(grade, qLvl);
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const sig = JSON.stringify(chosen.visualData);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return chosen;
      }
      chosen = generateMatrixQuestion(grade, qLvl);
    }
    usedSignatures.add(JSON.stringify(chosen.visualData));
    return chosen;
  });
}

// BİLSEM Mini Deneme merdiveni: Isınma (1-2) -> Gövde (3) -> Ayırt Edici (4-5) (tekrarsız)
export function generateMiniExamQuestions(grade = 1, length = 10) {
  const ladder = [1, 2, 3, 3, 3, 3, 4, 4, 5, 5];
  const usedSignatures = new Set();
  return Array.from({ length }, (_, idx) => {
    const qLvl = ladder[idx] || 5;
    let chosen = generateMatrixQuestion(grade, qLvl);
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const sig = JSON.stringify(chosen.visualData);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return chosen;
      }
      chosen = generateMatrixQuestion(grade, qLvl);
    }
    usedSignatures.add(JSON.stringify(chosen.visualData));
    return chosen;
  });
}