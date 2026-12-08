import { GRADE_RULES } from '../config/gradeRules';

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon', 'pentagon', 'cross'];
const DIR_SHAPES = ['arrow', 'triangle', 'crescent', 'semicircle'];
const DIR_45_SHAPES = ['arrow', 'crescent', 'semicircle'];
const OUTER_SHAPES = ['circle', 'square', 'diamond', 'hexagon'];
const INNER_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'cross'];

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea'];
const FILLS = ['solid', 'outline', 'dotted'];
const RAVEN_FILLS = ['solid', 'outline', 'dotted', 'striped', 'half'];
const SCALES = ['sm', 'md', 'lg'];
const COUNTS = [1, 2, 3];
const ROTATIONS = [0, 90, 180, 270];
const ALL_SEGMENTS = ['top', 'right', 'bottom', 'left', 'diag1', 'diag2', 'midH', 'midV'];
const DOT_PERIMETER = [0, 1, 2, 5, 8, 7, 6, 3];
const DOT_CORNERS = [0, 2, 8, 6];
const DOT_EDGES = [1, 5, 7, 3];

export const MATRIX_LEVEL_INFO = [
  {
    level: 1,
    title: 'Seviye 1 · Temel Kurallar',
    badge: 'Başlangıç',
    desc: '3×3 Latin karesinde şekil/renk dağılımı ve temel sıralı örüntüler (ABC, AABB)',
  },
  {
    level: 2,
    title: 'Seviye 2 · Adet, Boyut, Yön ve Konum',
    badge: 'Gelişiyor',
    desc: '1-2-3 adet artışı, ölçek değişimi, 90° dönüş, dilim ve nokta hareketi',
  },
  {
    level: 3,
    title: 'Seviye 3 · Çift Kural & Birleştirme',
    badge: 'Orta',
    desc: 'Satır ve sütunda iki bağımsız özellik, çeyrek dilim ve çizgi birleştirme (OR)',
  },
  {
    level: 4,
    title: 'Seviye 4 · Raven Süperpozisyon & İç İçe',
    badge: 'İleri',
    desc: 'Çizgi kesişimi (AND), fark (XOR), hücre içi nokta kayması, 45° dönüş ve iç içe şekiller',
  },
  {
    level: 5,
    title: 'Seviye 5 · BİLSEM Ustalık (Çoklu Kural)',
    badge: 'Uzman',
    desc: 'Raven dokulu dolgular, çift nokta yörüngesi, çift periyotlu örüntü ve üçlü kural',
  },
];

const MATRIX_LEVEL_INFO_GRADE_1 = [
  {
    level: 1,
    title: 'Seviye 1 · Temel Eşleşme ve Sıra',
    badge: 'Başlangıç',
    desc: '2×2 tabloda renk ve dolgu kuralı ile temel ikili sıralı örüntüler',
  },
  {
    level: 2,
    title: 'Seviye 2 · Adet, Boyut ve Yön',
    badge: 'Gelişiyor',
    desc: '2×2 tabloda 1-2 adet artışı, küçük-büyük ölçek, 90° dönüş ve çeyrek dilim',
  },
  {
    level: 3,
    title: 'Seviye 3 · İkili Değişim ve Konum',
    badge: 'Orta',
    desc: 'Aynı anda iki özelliğin değiştiği 2×2 tablolar ve köşe gezen nokta örüntüsü',
  },
  {
    level: 4,
    title: 'Seviye 4 · İç İçe Şekiller & İlk 3×3',
    badge: 'İleri',
    desc: 'Dış-iç şekil eşleşmesi, üçlü sıra örüntüsü ve tek kurallı 3×3 tablolar',
  },
  {
    level: 5,
    title: 'Seviye 5 · 1. Sınıf BİLSEM Ustalık',
    badge: 'Uzman',
    desc: '3×3 tabloda adet, boyut ve 90° dönüş ile çift kurallı iç içe şekiller',
  },
];

const MATRIX_LEVEL_INFO_GRADE_2 = [
  {
    level: 1,
    title: 'Seviye 1 · Temel Kurallar',
    badge: 'Başlangıç',
    desc: '3×3 tabloda tek renk/şekil dağılımı ve ABC / AABB sıralı örüntüler',
  },
  {
    level: 2,
    title: 'Seviye 2 · Adet, Boyut ve Yön',
    badge: 'Gelişiyor',
    desc: '1-2-3 adet artışı, boyut değişimi, 90° dönüş ve hücre içi nokta hareketi',
  },
  {
    level: 3,
    title: 'Seviye 3 · Çift Özellik & Dilim',
    badge: 'Orta',
    desc: 'Aynı anda iki özelliğin değiştiği 3×3 tablolar ve dilim birleştirme',
  },
  {
    level: 4,
    title: 'Seviye 4 · İç İçe & Çizgi Birleştirme',
    badge: 'İleri',
    desc: 'Çift katmanlı şekiller, nokta kayması ve çizgi birleştirme (OR)',
  },
  {
    level: 5,
    title: 'Seviye 5 · 2. Sınıf BİLSEM Ustalık',
    badge: 'Uzman',
    desc: 'Çizgi kesişimi (AND), fark (XOR), dokulu dolgular ve üçlü kurallar',
  },
];

export function getMatrixLevelInfo(grade = 3) {
  const g = Number(grade) || 3;
  if (g <= 1) return MATRIX_LEVEL_INFO_GRADE_1;
  if (g === 2) return MATRIX_LEVEL_INFO_GRADE_2;
  return MATRIX_LEVEL_INFO;
}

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
  for (let i = copy.length - 1; i > 0; i -= 1) {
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

// Ortogonal (Graeco-Latin) 3x3 ikilisi: 9 hücrede her (özellik1, özellik2) çifti tam 1 kez görünür, asla tek kurala kilitlenmez
function makeOrthogonalLatinPatterns() {
  const rows = shuffle([0, 1, 2]);
  const columns = shuffle([0, 1, 2]);
  const swap = Math.random() < 0.5;
  const p1 = (row, column) => (rows[row] + columns[column]) % 3;
  const p2 = (row, column) => (rows[row] + 2 * columns[column]) % 3;
  return swap ? [p2, p1] : [p1, p2];
}

function normalizeCell(cell) {
  if (cell?.kind === 'segments') {
    return {
      kind: 'segments',
      segs: [...new Set(cell.segs || [])].sort(),
      color: cell.color || COLORS[0],
    };
  }
  if (cell?.kind === 'quad') {
    return {
      kind: 'quad',
      slices: [...new Set(cell.slices || [])].sort((a, b) => a - b),
      color: cell.color || COLORS[0],
    };
  }
  if (cell?.kind === 'dots3x3') {
    const cleanDots = (cell.dots || [])
      .map((d) => ({ idx: Number(d.idx), color: d.color || cell.color || COLORS[0] }))
      .sort((a, b) => a.idx - b.idx || String(a.color).localeCompare(String(b.color)));
    return {
      kind: 'dots3x3',
      dots: cleanDots,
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
  if (n.kind === 'quad') {
    return `quad|${n.color}|${n.slices.join(',')}`;
  }
  if (n.kind === 'dots3x3') {
    return `dots3x3|${n.dots.map((d) => `${d.idx}:${d.color}`).join(',')}`;
  }
  return `${n.shape}|${n.color}|${n.rotation}|${n.fill}|${n.count}|${n.scale}|${n.innerShape || '-'}|${n.innerColor || '-'}`;
}

function packOptions(answer, distractors) {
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

  return packOptions(answer, distractors);
}

function buildQuadOptions(answer, optionsCount, extraCandidates = []) {
  const used = new Set([cellKey(answer)]);
  const distractors = [];
  const tryAdd = (slices) => {
    if (distractors.length >= optionsCount - 1) return;
    const clean = [...new Set(slices)].filter((s) => s >= 0 && s <= 3).sort((a, b) => a - b);
    if (clean.length === 0) return;
    const cand = { kind: 'quad', slices: clean, color: answer.color };
    const key = cellKey(cand);
    if (!used.has(key)) {
      used.add(key);
      distractors.push(cand);
    }
  };

  extraCandidates.forEach((slices) => tryAdd(slices));

  // Önce aynı sayıda dilimli döndürülmüş çeldiriciler
  for (const shift of shuffle([1, 2, 3])) {
    tryAdd(answer.slices.map((s) => (s + shift) % 4));
  }
  // Ardından 1 dilim ekle/çıkar veya tümleyen
  const complement = [0, 1, 2, 3].filter((s) => !answer.slices.includes(s));
  if (complement.length > 0) tryAdd(complement);

  for (const s of shuffle([0, 1, 2, 3])) {
    if (!answer.slices.includes(s)) tryAdd([...answer.slices, s]);
    else if (answer.slices.length > 1) tryAdd(answer.slices.filter((x) => x !== s));
  }

  // Tüm 15 boş-olmayan alt küme güvenlik ağı
  const allMasks = shuffle(Array.from({ length: 15 }, (_, i) => i + 1));
  for (const mask of allMasks) {
    if (distractors.length >= optionsCount - 1) break;
    const slices = [0, 1, 2, 3].filter((bit) => mask & (1 << bit));
    tryAdd(slices);
  }

  return packOptions(answer, distractors);
}

function buildDotsOptions(answer, optionsCount, extraCandidates = []) {
  const used = new Set([cellKey(answer)]);
  const distractors = [];
  const tryAdd = (dots) => {
    if (distractors.length >= optionsCount - 1) return;
    const uniqueIdxs = new Set(dots.map((d) => d.idx));
    if (uniqueIdxs.size !== dots.length) return;
    const cand = normalizeCell({ kind: 'dots3x3', dots, color: answer.color });
    const key = cellKey(cand);
    if (!used.has(key)) {
      used.add(key);
      distractors.push(cand);
    }
  };

  extraCandidates.forEach((dots) => tryAdd(dots));

  if (answer.dots.length === 1) {
    const dot = answer.dots[0];
    const perimPos = DOT_PERIMETER.indexOf(dot.idx);
    if (perimPos !== -1) {
      // Yakın çeldiriciler: bir önceki / sonraki adım ve karşı köşe
      for (const delta of shuffle([1, -1, 2, -2, 4, 3, -3])) {
        const nextIdx = DOT_PERIMETER[(perimPos + delta + 8) % 8];
        tryAdd([{ idx: nextIdx, color: dot.color }]);
      }
    }
    for (const idx of shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])) {
      tryAdd([{ idx, color: dot.color }]);
    }
  } else if (answer.dots.length === 2) {
    const [d1, d2] = answer.dots;
    // Renk takası, tek nokta kaydırma, her iki noktayı ters/ileri kaydırma
    tryAdd([{ idx: d2.idx, color: d1.color }, { idx: d1.idx, color: d2.color }]);
    const shiftOn = (idx, list, delta) => {
      const pos = list.indexOf(idx);
      return pos === -1 ? (idx + delta + 9) % 9 : list[(pos + delta + list.length) % list.length];
    };
    for (const delta of shuffle([1, -1, 2])) {
      tryAdd([{ idx: shiftOn(d1.idx, DOT_PERIMETER, delta), color: d1.color }, d2]);
      tryAdd([d1, { idx: shiftOn(d2.idx, DOT_PERIMETER, delta), color: d2.color }]);
      tryAdd([
        { idx: shiftOn(d1.idx, DOT_CORNERS, delta), color: d1.color },
        { idx: shiftOn(d2.idx, DOT_EDGES, -delta), color: d2.color },
      ]);
    }
    let guard = 0;
    while (distractors.length < optionsCount - 1 && guard < 40) {
      guard += 1;
      const [i1, i2] = pickN([0, 1, 2, 3, 4, 5, 6, 7, 8], 2);
      tryAdd([{ idx: i1, color: d1.color }, { idx: i2, color: d2.color }]);
    }
  }

  return packOptions(answer, distractors);
}

function buildOptions(answerRaw, optionsCount, hints = {}) {
  const answer = normalizeCell(answerRaw);
  if (answer.kind === 'segments') {
    return buildSegmentOptions(answer, optionsCount, hints.extraSegCandidates || []);
  }
  if (answer.kind === 'quad') {
    return buildQuadOptions(answer, optionsCount, hints.extraQuadCandidates || []);
  }
  if (answer.kind === 'dots3x3') {
    return buildDotsOptions(answer, optionsCount, hints.extraDotCandidates || []);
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

  for (let round = 0; round < 4 && distractors.length < optionsCount - 1; round += 1) {
    mutations.forEach((fn) => fn());
  }

  // Hâlâ eksik varsa çift değişkenli çeldirici ekle
  let guard = 0;
  while (distractors.length < optionsCount - 1 && guard < 80) {
    guard += 1;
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

  return packOptions(answer, distractors);
}

function finalizeGridQuestion({
  grid,
  grade,
  difficulty,
  allowRandomBlank = undefined,
  explanation,
  hints,
  ruleType = null,
  modeKey = null,
}) {
  const size = grid.length;
  let blankR = size - 1;
  let blankC = size - 1;

  // allowRandomBlank === false kesin kilittir (OR/AND/XOR gibi yönlü satır işlemlerinde 4. sınıfta bile sağ-alt sonuç kutusu korunur)
  const useRandomBlank =
    size === 3 &&
    allowRandomBlank !== false &&
    (allowRandomBlank === true || (grade === 4 && difficulty >= 2));

  if (useRandomBlank) {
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
    ...(modeKey ? { questionData: { mode: modeKey } } : {}),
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

function finalizeSequenceQuestion({ sequence, grade, difficulty, explanation, hints, ruleType = null, modeKey = null }) {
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
    ...(ruleType ? { ruleType } : {}),
    ...(modeKey ? { questionData: { mode: modeKey } } : {}),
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
// RAVEN SÜPERPOZİSYON: OR (BİRLEŞTİRME), AND (KESİŞİM), XOR (FARK)
// ======================================================
function makeSegmentOverlayGrid(operation, grade, difficulty) {
  const color = pick(COLORS);
  const rows = [0, 1, 2].map(() => {
    const shuffled = shuffle(ALL_SEGMENTS);
    if (operation === 'xor') {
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
    if (operation === 'intersection') {
      // Kesişim (AND): 2 ortak çizgi + sol/sağa özel 1-2 çizgi -> 3. kutuda yalnızca ortaklar kalır
      const shared = shuffled.slice(0, 2);
      const onlyLeft = shuffled.slice(2, 3 + randInt(2));
      const onlyRight = shuffled.slice(2 + onlyLeft.length, 2 + onlyLeft.length + 1 + randInt(2));
      const leftSegs = [...shared, ...onlyLeft].sort();
      const rightSegs = [...shared, ...onlyRight].sort();
      const resultSegs = [...shared].sort();
      const unionSegs = [...shared, ...onlyLeft, ...onlyRight].sort();
      const xorSegs = [...onlyLeft, ...onlyRight].sort();
      return {
        cells: [
          { kind: 'segments', segs: leftSegs, color },
          { kind: 'segments', segs: rightSegs, color },
          { kind: 'segments', segs: resultSegs, color },
        ],
        distractors: [xorSegs, unionSegs, leftSegs, rightSegs],
      };
    }
    // Union (OR): 1. kutu + 2. kutu çizgileri birleşir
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
  const ruleMap = {
    union: {
      ruleType: 'segment_union',
      modeKey: 'segment_union',
      explanation: 'Her satırda ilk iki kutudaki çizgiler üst üste birleştirilerek üçüncü kutudaki şekil oluşturulur.',
    },
    intersection: {
      ruleType: 'segment_intersection',
      modeKey: 'segment_intersection',
      explanation: 'Her satırda ilk iki şekil üst üste konur: yalnızca her iki kutuda da ortak bulunan çizgiler üçüncü kutuda kalır.',
    },
    xor: {
      ruleType: 'segment_xor',
      modeKey: 'segment_xor',
      explanation: 'Her satırda ilk iki şekil üst üste konur: çakışan aynı çizgiler silinir, yalnızca farklı olan çizgiler kalır.',
    },
  };
  const meta = ruleMap[operation] || ruleMap.union;

  return finalizeGridQuestion({
    grid,
    grade,
    difficulty,
    allowRandomBlank: false,
    ruleType: meta.ruleType,
    modeKey: meta.modeKey,
    explanation: meta.explanation,
    hints: { extraSegCandidates: rows[2].distractors },
  });
}

// ======================================================
// ÇEYREK DAİRE DİLİM ÖRÜNTÜSÜ & BİRLEŞİM MATRİSİ (QUAD)
// ======================================================
function makeQuadRotationSequence(grade, difficulty) {
  const color = pick(COLORS);
  const twoSlices = difficulty >= 2 && grade >= 2 && Math.random() < 0.45;
  const start = randInt(4);
  const dir = difficulty >= 3 && Math.random() < 0.35 ? -1 : 1;
  const seq = [0, 1, 2, 3, 4].map((step) => {
    const s0 = (((start + step * dir) % 4) + 4) % 4;
    const slices = twoSlices ? [s0, (s0 + 1) % 4] : [s0];
    return { kind: 'quad', slices, color };
  });
  return finalizeSequenceQuestion({
    sequence: seq,
    grade,
    difficulty,
    ruleType: 'quad_pattern',
    modeKey: 'quad_seq_rot',
    explanation:
      dir === 1
        ? 'Boyalı daire dilimi her kutuda saat yönünde bir çeyrek tur ilerliyor.'
        : 'Boyalı daire dilimi her kutuda saat yönünün tersine bir çeyrek tur ilerliyor.',
    hints: {},
  });
}

function makeQuadUnionGrid(grade, difficulty) {
  const color = pick(COLORS);
  const rows = [0, 1, 2].map(() => {
    const perm = shuffle([0, 1, 2, 3]);
    const leftCount = 1 + randInt(2); // 1 veya 2 dilim
    const rightCount = leftCount === 1 ? 1 + randInt(2) : 1; // toplam 2 veya 3 dilim
    const left = perm.slice(0, leftCount).sort((a, b) => a - b);
    const right = perm.slice(leftCount, leftCount + rightCount).sort((a, b) => a - b);
    const result = [...left, ...right].sort((a, b) => a - b);
    const missing = [0, 1, 2, 3].filter((s) => !result.includes(s));
    return {
      cells: [
        { kind: 'quad', slices: left, color },
        { kind: 'quad', slices: right, color },
        { kind: 'quad', slices: result, color },
      ],
      distractors: [left, right, missing, [0, 1, 2, 3]],
    };
  });

  return finalizeGridQuestion({
    grid: rows.map((r) => r.cells),
    grade,
    difficulty,
    allowRandomBlank: false,
    ruleType: 'quad_union',
    modeKey: 'quad_union_grid',
    explanation: 'Her satırda ilk iki dairedeki boyalı dilimler birleştirilerek üçüncü daire oluşturuluyor.',
    hints: { extraQuadCandidates: rows[2].distractors },
  });
}

// ======================================================
// HÜCRE İÇİ KONUM / NOKTA HAREKETİ (DOTS3X3)
// ======================================================
function makeDotsSequence(grade, difficulty, cornersOnly = false) {
  const color = pick(COLORS);
  const track = cornersOnly ? DOT_CORNERS : DOT_PERIMETER;
  const start = randInt(track.length);
  const stepSize = cornersOnly ? 1 : difficulty >= 3 && Math.random() < 0.35 ? 2 : 1;
  const seq = [0, 1, 2, 3, 4].map((i) => ({
    kind: 'dots3x3',
    color,
    dots: [{ idx: track[(start + i * stepSize) % track.length], color }],
  }));
  return finalizeSequenceQuestion({
    sequence: seq,
    grade,
    difficulty,
    ruleType: 'dots_move',
    modeKey: cornersOnly ? 'dots_seq_corners' : 'dots_seq_cw',
    explanation: cornersOnly
      ? 'Renkli nokta her kutuda saat yönünde bir sonraki köşeye geçiyor.'
      : stepSize === 2
        ? 'Renkli nokta her kutuda dış kenar boyunca saat yönünde 2 adım atlayarak ilerliyor.'
        : 'Renkli nokta her kutuda dış kenar boyunca saat yönünde 1 adım ilerliyor.',
    hints: {},
  });
}

function makeDotsShiftGrid(grade, difficulty) {
  const color = pick(COLORS);
  const usePerimeter = Math.random() < 0.5;
  let grid;
  let explanation;

  if (usePerimeter) {
    const start = randInt(8);
    const rowJump = pick([1, 2]);
    grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => ({
        kind: 'dots3x3',
        color,
        dots: [{ idx: DOT_PERIMETER[(start + r * rowJump + c) % 8], color }],
      }))
    );
    explanation = 'Renkli nokta kutunun kenarları boyunca sağa geçtikçe saat yönünde 1 adım ilerliyor.';
  } else {
    const startR = randInt(3);
    const startC = randInt(3);
    grid = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => {
        const dotR = (startR + r) % 3;
        const dotC = (startC + c) % 3;
        return {
          kind: 'dots3x3',
          color,
          dots: [{ idx: dotR * 3 + dotC, color }],
        };
      })
    );
    explanation = 'Nokta soldan sağa geçince bir sütun sağa, yukarıdan aşağı inince bir satır aşağı kayıyor.';
  }

  return finalizeGridQuestion({
    grid,
    grade,
    difficulty,
    allowRandomBlank: grade >= 4 || difficulty >= 4,
    ruleType: 'dots_move',
    modeKey: 'dots_grid_shift',
    explanation,
    hints: {},
  });
}

function makeDualDotsGrid(grade, difficulty) {
  // İki farklı renkte nokta: biri 4 köşede (+1 saat yönü), diğeri 4 kenar ortasında (-1 saat yönü tersi) -> sıfır çakışma!
  const [c1, c2] = pickN(COLORS, 2);
  const startCorner = randInt(4);
  const startEdge = randInt(4);
  const grid = [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => {
      const cornerIdx = DOT_CORNERS[(startCorner + r + c) % 4];
      const edgeIdx = DOT_EDGES[(((startEdge + r - c) % 4) + 4) % 4];
      return {
        kind: 'dots3x3',
        color: c1,
        dots: [
          { idx: cornerIdx, color: c1 },
          { idx: edgeIdx, color: c2 },
        ],
      };
    })
  );
  return finalizeGridQuestion({
    grid,
    grade,
    difficulty,
    allowRandomBlank: true,
    ruleType: 'dots_dual_move',
    modeKey: 'dots_dual_move',
    explanation: 'Köşedeki nokta saat yönünde, kenar ortasındaki ikinci renk nokta ise ters yönde düzenli olarak ilerliyor.',
    hints: {},
  });
}

// ======================================================
// ORTAK ÖRÜNTÜ (SEQUENCE) ÜRETİCİLERİ
// ======================================================
function makeSeqAB(grade, difficulty) {
  const [s0, s1] = pickN(SHAPES, 2);
  const [c0, c1] = pickN(COLORS, 2);
  const a = { shape: s0, color: c0 };
  const b = { shape: s1, color: c1 };
  // 4 görünür + ? -> [A, B, A, B, ?] (kesin ABAB kuralı)
  return finalizeSequenceQuestion({
    sequence: [a, b, a, b, a],
    grade,
    difficulty,
    ruleType: 'sequence',
    modeKey: 'seq_ab',
    explanation: 'İki şekil birer atlayarak (birinci, ikinci, birinci, ikinci) sırayla tekrar ediyor.',
    hints: {
      shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
      colors: [c0, c1, pickOther(COLORS, [c0, c1])],
    },
  });
}

function makeSeqAAB(grade, difficulty) {
  const [s0, s1] = pickN(SHAPES, 2);
  const [c0, c1] = pickN(COLORS, 2);
  const a = { shape: s0, color: c0 };
  const b = { shape: s1, color: c1 };
  // [A, A, B, A, A, ?] -> cevap B
  return finalizeSequenceQuestion({
    sequence: [a, a, b, a, a, b],
    grade,
    difficulty,
    ruleType: 'sequence',
    modeKey: 'seq_aab',
    explanation: 'İlk şekil art arda iki kez, ardından ikinci şekil bir kez gelerek (A-A-B) tekrar ediyor.',
    hints: {
      shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
      colors: [c0, c1, pickOther(COLORS, [c0, c1])],
    },
  });
}

function makeSeqAABB(grade, difficulty) {
  const [s0, s1] = pickN(SHAPES, 2);
  const [c0, c1] = pickN(COLORS, 2);
  const a = { shape: s0, color: c0 };
  const b = { shape: s1, color: c1 };
  // [A, A, B, B, A, ?] -> cevap A
  return finalizeSequenceQuestion({
    sequence: [a, a, b, b, a, a],
    grade,
    difficulty,
    ruleType: 'sequence',
    modeKey: 'seq_aabb',
    explanation: 'Her şekil ikişer kez art arda gelerek (A-A-B-B) örüntüyü oluşturuyor.',
    hints: {
      shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
      colors: [c0, c1, pickOther(COLORS, [c0, c1])],
    },
  });
}

function makeSeqABC(grade, difficulty) {
  const shapes3 = pickN(SHAPES, 3);
  const colors3 = pickN(COLORS, 3);
  const items = [0, 1, 2].map((i) => ({ shape: shapes3[i], color: colors3[i] }));
  // 5 görünür + ? -> [A, B, C, A, B, ?] -> cevap C (tam 2 döngü)
  return finalizeSequenceQuestion({
    sequence: [items[0], items[1], items[2], items[0], items[1], items[2]],
    grade,
    difficulty,
    ruleType: 'sequence',
    modeKey: 'seq_abc',
    explanation: 'Üç farklı şekil aynı sırayla (1-2-3, 1-2-3) başa dönerek tekrar ediyor.',
    hints: { shapes: shapes3, colors: colors3 },
  });
}

function makeSeqCountCycle(grade, difficulty) {
  const [s0, s1] = pickN(['circle', 'square', 'triangle', 'star'], 2);
  const [c0, c1] = pickN(COLORS, 2);
  const counts = [1, 2, 3, 1, 2, 3];
  return finalizeSequenceQuestion({
    sequence: counts.map((count, i) => ({
      shape: s0,
      color: i % 2 === 0 ? c0 : c1,
      count,
    })),
    grade,
    difficulty,
    ruleType: 'count',
    modeKey: 'seq_count_cycle',
    explanation: 'Şekil sayısı 1-2-3 şeklinde başa dönerek artarken renk de iki renk arasında sırayla değişiyor.',
    hints: { shapes: [s0, s1], colors: [c0, c1], counts: COUNTS, useCount: true },
  });
}

function makeSeqDualPeriod(grade, difficulty) {
  // Şekil 3'lü döngü (A-B-C-A-B-?), renk/dolgu 2'li döngü (X-Y-X-Y-X-?) -> 6. kutuda (C, Y)
  const shapes3 = pickN(SHAPES, 3);
  const [c0, c1] = pickN(COLORS, 2);
  const fills2 = pickN(RAVEN_FILLS, 2);
  const seq = [0, 1, 2, 3, 4, 5].map((i) => ({
    shape: shapes3[i % 3],
    color: i % 2 === 0 ? c0 : c1,
    fill: fills2[i % 2],
  }));
  return finalizeSequenceQuestion({
    sequence: seq,
    grade,
    difficulty,
    ruleType: 'dual_period',
    modeKey: 'seq_dual_period',
    explanation: 'Şekiller 3’lü döngüyle (1-2-3) ilerlerken renk ve dolgu 2’li döngüyle birer atlayarak değişiyor.',
    hints: { shapes: shapes3, colors: [c0, c1], fills: fills2, useFill: true },
  });
}

// ======================================================
// MOD BAZLI MATRİS & ÖRÜNTÜ ÜRETİCİSİ
// ======================================================
function getModesFor(grade, level) {
  if (grade <= 1) {
    if (level === 1) return ['g1_shape_color', 'g1_fill', 'seq_ab', 'seq_aab'];
    if (level === 2) return ['g1_count_2x2', 'g1_size_2x2', 'g1_rot_2x2', 'seq_rot', 'quad_seq_rot'];
    if (level === 3) return ['g1_color_fill', 'g1_count_color', 'g1_rot_color', 'seq_double', 'dots_seq_corners'];
    if (level === 4) return ['g1_nested', 'g1_size_color', 'latin_shape', 'latin_color', 'seq_abc'];
    return ['g1_nested_color', 'count_3x3', 'size_3x3', 'rot_3x3', 'seq_count_cycle'];
  }
  if (grade === 2) {
    if (level === 1) return ['latin_shape', 'latin_color', 'seq_abc', 'seq_aabb'];
    if (level === 2) return ['count_3x3', 'size_3x3', 'rot_3x3', 'seq_rot', 'dots_seq_cw'];
    if (level === 3) return ['shape_color', 'color_rot', 'count_color', 'quad_union_grid', 'seq_double'];
    if (level === 4) return ['nested_3x3', 'size_shape_3x3', 'count_shape_3x3', 'dots_grid_shift', 'segment_union'];
    return ['triple_scf', 'triple_nested', 'segment_intersection', 'segment_xor', 'seq_rot_fill'];
  }
  // 3. ve 4. Sınıflar: Tam MEB BİLSEM Raven Merdiveni
  if (level === 1) return ['latin_shape', 'latin_color', 'seq_abc', 'seq_aabb'];
  if (level === 2) return ['count_3x3', 'size_3x3', 'rot_3x3', 'dots_seq_cw', 'quad_seq_rot'];
  if (level === 3) return ['shape_color', 'color_rot', 'count_color', 'segment_union', 'quad_union_grid', 'seq_double'];
  if (level === 4) return ['nested_3x3', 'size_shape_3x3', 'count_shape_3x3', 'dots_grid_shift', 'segment_intersection', 'segment_xor', 'seq_rot_45'];
  return ['triple_scf', 'triple_rcf', 'triple_nested', 'triple_count_cf', 'dots_dual_move', 'segment_xor', 'seq_dual_period'];
}

function generateByMode(mode, grade, level) {
  switch (mode) {
    // --- 1. SINIF 2x2 ÖZEL MODLARI ---
    case 'g1_shape_color': {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0 }, { shape: s0, color: c1 }],
          [{ shape: s1, color: c0 }, { shape: s1, color: c1 }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'shape_color',
        modeKey: mode,
        explanation: 'Her satırda şekil aynı kalır, sağ sütuna geçince renk değişir.',
        hints: {
          shapes: [s0, s1, pickOther(SHAPES, [s0, s1])],
          colors: [c0, c1, pickOther(COLORS, [c0, c1])],
        },
      });
    }
    case 'g1_fill': {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, fill: 'solid' }, { shape: s0, color: c0, fill: 'outline' }],
          [{ shape: s1, color: c1, fill: 'solid' }, { shape: s1, color: c1, fill: 'outline' }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'fill',
        modeKey: mode,
        explanation: 'Sol taraftaki şekillerin içi dolu, sağ taraftakilerin içi boştur.',
        hints: { shapes: [s0, s1], colors: [c0, c1], fills: ['solid', 'outline'], useFill: true },
      });
    }
    case 'g1_count_2x2': {
      const [s0, s1] = pickN(['circle', 'square', 'triangle', 'star'], 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, count: 1 }, { shape: s0, color: c0, count: 2 }],
          [{ shape: s1, color: c1, count: 1 }, { shape: s1, color: c1, count: 2 }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'count',
        modeKey: mode,
        explanation: 'Soldan sağa geçince her satırdaki şeklin sayısı 1 taneden 2 taneye çıkar.',
        hints: { shapes: [s0, s1], colors: [c0, c1], counts: [1, 2, 3], useCount: true },
      });
    }
    case 'g1_size_2x2': {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, scale: 'sm' }, { shape: s0, color: c0, scale: 'lg' }],
          [{ shape: s1, color: c1, scale: 'sm' }, { shape: s1, color: c1, scale: 'lg' }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'size',
        modeKey: mode,
        explanation: 'Sol sütundaki şekiller küçük, sağ sütundaki aynı şekiller büyüktür.',
        hints: { shapes: [s0, s1], colors: [c0, c1], scales: ['sm', 'md', 'lg'], useScale: true },
      });
    }
    case 'g1_rot_2x2': {
      const sh = pick(DIR_SHAPES);
      const [c0, c1] = pickN(COLORS, 2);
      const start = pick(ROTATIONS);
      return finalizeGridQuestion({
        grid: [
          [{ shape: sh, color: c0, rotation: start }, { shape: sh, color: c0, rotation: start + 90 }],
          [{ shape: sh, color: c1, rotation: start + 90 }, { shape: sh, color: c1, rotation: start + 180 }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Soldan sağa geçerken şekil saat yönünde bir çeyrek tur (90°) döner.',
        hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
      });
    }
    case 'g1_color_fill': {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, fill: 'solid' }, { shape: s0, color: c1, fill: 'outline' }],
          [{ shape: s1, color: c0, fill: 'solid' }, { shape: s1, color: c1, fill: 'outline' }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'fill',
        modeKey: mode,
        explanation: 'Soldan sağa geçince hem renk değişiyor hem de şeklin içi boşalıyor.',
        hints: { shapes: [s0, s1], colors: [c0, c1], fills: ['solid', 'outline'], useFill: true },
      });
    }
    case 'g1_count_color': {
      const [s0, s1] = pickN(['circle', 'square', 'triangle', 'star'], 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, count: 1 }, { shape: s0, color: c1, count: 2 }],
          [{ shape: s1, color: c0, count: 1 }, { shape: s1, color: c1, count: 2 }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'count',
        modeKey: mode,
        explanation: 'Sağ sütuna geçince hem şekil sayısı 1’den 2’ye çıkıyor hem de renk değişiyor.',
        hints: { shapes: [s0, s1], colors: [c0, c1], counts: [1, 2, 3], useCount: true },
      });
    }
    case 'g1_rot_color': {
      const sh = pick(DIR_SHAPES);
      const [c0, c1] = pickN(COLORS, 2);
      const start = pick(ROTATIONS);
      return finalizeGridQuestion({
        grid: [
          [{ shape: sh, color: c0, rotation: start }, { shape: sh, color: c1, rotation: start + 90 }],
          [{ shape: sh, color: c1, rotation: start + 90 }, { shape: sh, color: c0, rotation: start + 180 }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Soldan sağa geçerken şekil 90° saat yönünde dönüyor ve renk diğer renge geçiyor.',
        hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
      });
    }
    case 'g1_nested': {
      const [o0, o1] = pickN(OUTER_SHAPES, 2);
      const [i0, i1] = pickN(INNER_SHAPES, 2);
      const [oc, ic] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [
            { shape: o0, color: oc, innerShape: i0, innerColor: ic },
            { shape: o0, color: oc, innerShape: i1, innerColor: ic },
          ],
          [
            { shape: o1, color: oc, innerShape: i0, innerColor: ic },
            { shape: o1, color: oc, innerShape: i1, innerColor: ic },
          ],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'nested',
        modeKey: mode,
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
    case 'g1_size_color': {
      const [s0, s1] = pickN(SHAPES, 2);
      const [c0, c1] = pickN(COLORS, 2);
      return finalizeGridQuestion({
        grid: [
          [{ shape: s0, color: c0, scale: 'sm' }, { shape: s0, color: c1, scale: 'lg' }],
          [{ shape: s1, color: c0, scale: 'sm' }, { shape: s1, color: c1, scale: 'lg' }],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'size',
        modeKey: mode,
        explanation: 'Soldan sağa geçerken şekil hem renk değiştiriyor hem de büyüyor.',
        hints: { shapes: [s0, s1], colors: [c0, c1], scales: ['sm', 'md', 'lg'], useScale: true },
      });
    }
    case 'g1_nested_color': {
      const [o0, o1] = pickN(OUTER_SHAPES, 2);
      const [i0, i1] = pickN(INNER_SHAPES, 2);
      const [c0, c1, ic] = pickN(COLORS, 3);
      return finalizeGridQuestion({
        grid: [
          [
            { shape: o0, color: c0, innerShape: i0, innerColor: ic },
            { shape: o0, color: c1, innerShape: i1, innerColor: ic },
          ],
          [
            { shape: o1, color: c0, innerShape: i0, innerColor: ic },
            { shape: o1, color: c1, innerShape: i1, innerColor: ic },
          ],
        ],
        grade,
        difficulty: level,
        allowRandomBlank: false,
        ruleType: 'nested',
        modeKey: mode,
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

    // --- 3x3 TEKLİ VE İKİLİ MATRİSLER ---
    case 'latin_shape': {
      const shapes3 = pickN(SHAPES, 3);
      const col = pick(COLORS);
      const pattern = makeLatinPattern();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({ shape: shapes3[pattern(r, c)], color: col }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: grade === 1 ? false : undefined,
        ruleType: 'latin_shape',
        modeKey: mode,
        explanation: 'Her satırda ve sütunda 3 farklı şeklin her biri tam 1 kez yer alır.',
        hints: { shapes: shapes3, colors: [col, pickOther(COLORS, [col])] },
      });
    }
    case 'latin_color': {
      const sh = pick(SHAPES);
      const colors3 = pickN(COLORS, 3);
      const pattern = makeLatinPattern();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({ shape: sh, color: colors3[pattern(r, c)] }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: grade === 1 ? false : undefined,
        ruleType: 'latin_color',
        modeKey: mode,
        explanation: 'Şekiller aynıdır; her satırda ve sütunda 3 farklı renk 1 kez kullanılır.',
        hints: { shapes: [sh, pickOther(SHAPES, [sh])], colors: colors3 },
      });
    }
    case 'count_3x3': {
      const shapes3 = pickN(['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'], 3);
      const colors3 = pickN(COLORS, 3);
      const reverse = grade >= 2 && Math.random() < 0.35;
      const order = reverse ? [3, 2, 1] : [1, 2, 3];
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({ shape: shapes3[r], color: colors3[r], count: order[c] }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: grade === 1 ? false : undefined,
        ruleType: 'count',
        modeKey: mode,
        explanation: reverse
          ? 'Her satırda aynı şekil bulunur ve soldan sağa şekil sayısı 3, 2, 1 şeklinde azalır.'
          : 'Her satırda aynı şekil bulunur ve soldan sağa şekil sayısı 1, 2, 3 şeklinde artar.',
        hints: { shapes: shapes3, colors: colors3, counts: COUNTS, useCount: true },
      });
    }
    case 'size_3x3': {
      const shapes3 = pickN(SHAPES, 3);
      const colors3 = pickN(COLORS, 3);
      const reverse = grade >= 2 && Math.random() < 0.35;
      const order = reverse ? ['lg', 'md', 'sm'] : ['sm', 'md', 'lg'];
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({ shape: shapes3[r], color: colors3[r], scale: order[c] }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: grade === 1 ? false : undefined,
        ruleType: 'size',
        modeKey: mode,
        explanation: reverse
          ? 'Her satırda şekiller soldan sağa doğru büyükten küçüğe küçülür.'
          : 'Her satırda şekiller soldan sağa doğru küçükten büyüğe büyür.',
        hints: { shapes: shapes3, colors: colors3, scales: SCALES, useScale: true },
      });
    }
    case 'rot_3x3': {
      const sh = pick(DIR_SHAPES);
      const colors3 = pickN(COLORS, 3);
      const start = pick(ROTATIONS);
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({ shape: sh, color: colors3[r], rotation: start + c * 90 }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: grade === 1 ? false : undefined,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Her satırda renk sabit kalır; şekil soldan sağa her adımda 90° saat yönünde döner.',
        hints: { shapes: [sh], colors: colors3, useRotation: true },
      });
    }
    case 'shape_color': {
      const shapes3 = pickN(SHAPES, 3);
      const colors3 = pickN(COLORS, 3);
      const [shapePattern, colorPattern] = makeOrthogonalLatinPatterns();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: shapes3[shapePattern(r, c)],
          color: colors3[colorPattern(r, c)],
        }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        ruleType: 'latin_shape',
        modeKey: mode,
        explanation: 'Her satır ve sütunda hem 3 farklı şekil hem de 3 farklı renk tam 1 kez yer alır.',
        hints: { shapes: shapes3, colors: colors3 },
      });
    }
    case 'color_rot': {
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
        difficulty: level,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Her satırda 3 renk 1 kez kullanılır ve şekil soldan sağa 90° saat yönünde döner.',
        hints: { shapes: [sh], colors: colors3, useRotation: true },
      });
    }
    case 'count_color': {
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
        difficulty: level,
        ruleType: 'count',
        modeKey: mode,
        explanation: 'Her satırda adet 1-2-3 diye artarken 3 farklı renk de her satır ve sütunda 1 kez bulunur.',
        hints: { shapes: shapes3, colors: colors3, counts: COUNTS, useCount: true },
      });
    }
    case 'nested_3x3': {
      const outer3 = pickN(OUTER_SHAPES, 3);
      const inner3 = pickN(INNER_SHAPES, 3);
      const [oc, ic] = pickN(COLORS, 2);
      const [outerPattern, innerPattern] = makeOrthogonalLatinPatterns();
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
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'nested',
        modeKey: mode,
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
    case 'size_shape_3x3': {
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
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'size',
        modeKey: mode,
        explanation: 'Her satırda 3 farklı şekil 1 kez bulunur ve soldan sağa boyut küçükten büyüğe artar.',
        hints: { shapes: shapes3, colors: colors3, scales: SCALES, useScale: true },
      });
    }
    case 'count_shape_3x3': {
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
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'count',
        modeKey: mode,
        explanation: 'Yukarıdan aşağıya şekil sayısı 1-2-3 diye artar; her satır ve sütunda 3 şekil 1 kez yer alır.',
        hints: { shapes: shapes3, colors: [col], counts: COUNTS, useCount: true },
      });
    }

    // --- SEVİYE 5 ÜÇLÜ KURAL MATRİSLERİ ---
    case 'triple_scf': {
      const shapes3 = pickN(SHAPES, 3);
      const colors3 = pickN(COLORS, 3);
      const fills3 = pickN(RAVEN_FILLS, 3);
      const [shapePattern, colorPattern] = makeOrthogonalLatinPatterns();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: shapes3[shapePattern(r, c)],
          color: colors3[colorPattern(r, c)],
          fill: fills3[c],
        }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'triple_rule',
        modeKey: mode,
        explanation: 'Her satırda 3 şekil ve 3 renk 1 kez yer alır; ayrıca her sütunun kendine özgü bir dolgu dokusu vardır.',
        hints: { shapes: shapes3, colors: colors3, fills: fills3, useFill: true },
      });
    }
    case 'triple_rcf': {
      const sh = pick(DIR_SHAPES);
      const colors3 = pickN(COLORS, 3);
      const fills3 = pickN(RAVEN_FILLS, 3);
      const start = pick(ROTATIONS);
      const pattern = makeLatinPattern();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: sh,
          color: colors3[pattern(r, c)],
          fill: fills3[r],
          rotation: start + (r + c) * 90,
        }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Şekil hem sağa hem aşağı 90° döner, her satırda 3 renk 1 kez geçer ve her satırın dolgusu farklıdır.',
        hints: { shapes: [sh], colors: colors3, fills: fills3, useRotation: true, useFill: true },
      });
    }
    case 'triple_nested': {
      const outer3 = pickN(OUTER_SHAPES, 3);
      const inner3 = pickN(INNER_SHAPES, 3);
      const colors4 = pickN(COLORS, 4);
      const outerColors = colors4.slice(0, 3);
      const innerCol = colors4[3];
      const [outerPattern, innerPattern] = makeOrthogonalLatinPatterns();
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
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'nested',
        modeKey: mode,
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
    case 'triple_count_cf': {
      const shapes3 = pickN(['circle', 'square', 'triangle', 'star', 'hexagon'], 3);
      const colors3 = pickN(COLORS, 3);
      const fills3 = pickN(RAVEN_FILLS, 3);
      const pattern = makeLatinPattern();
      const grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: shapes3[r],
          color: colors3[pattern(r, c)],
          fill: fills3[r],
          count: c + 1,
        }))
      );
      return finalizeGridQuestion({
        grid,
        grade,
        difficulty: level,
        allowRandomBlank: true,
        ruleType: 'count',
        modeKey: mode,
        explanation: 'Soldan sağa adet 1-2-3 artar, her satırda şekil ve dolgu sabit kalırken 3 renk 1 kez kullanılır.',
        hints: { shapes: shapes3, colors: colors3, fills: fills3, counts: COUNTS, useFill: true, useCount: true },
      });
    }

    // --- RAVEN ÇİZGİ, DİLİM VE NOKTA MODLARI ---
    case 'segment_union':
      return makeSegmentOverlayGrid('union', grade, level);
    case 'segment_intersection':
      return makeSegmentOverlayGrid('intersection', grade, level);
    case 'segment_xor':
      return makeSegmentOverlayGrid('xor', grade, level);
    case 'quad_seq_rot':
      return makeQuadRotationSequence(grade, level);
    case 'quad_union_grid':
      return makeQuadUnionGrid(grade, level);
    case 'dots_seq_corners':
      return makeDotsSequence(grade, level, true);
    case 'dots_seq_cw':
      return makeDotsSequence(grade, level, false);
    case 'dots_grid_shift':
      return makeDotsShiftGrid(grade, level);
    case 'dots_dual_move':
      return makeDualDotsGrid(grade, level);

    // --- ÖRÜNTÜ (SEQUENCE) MODLARI ---
    case 'seq_ab':
      return makeSeqAB(grade, level);
    case 'seq_aab':
      return makeSeqAAB(grade, level);
    case 'seq_aabb':
      return makeSeqAABB(grade, level);
    case 'seq_abc':
      return makeSeqABC(grade, level);
    case 'seq_count_cycle':
      return makeSeqCountCycle(grade, level);
    case 'seq_dual_period':
      return makeSeqDualPeriod(grade, level);
    case 'seq_rot': {
      const sh = pick(DIR_SHAPES);
      const col = pick(COLORS);
      const start = pick(ROTATIONS);
      return finalizeSequenceQuestion({
        sequence: [0, 1, 2, 3].map((i) => ({ shape: sh, color: col, rotation: start + i * 90 })),
        grade,
        difficulty: level,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Şekil her adımda saat yönünde 90° (çeyrek tur) dönüyor.',
        hints: { shapes: [sh], colors: [col, pickOther(COLORS, [col])], useRotation: true },
      });
    }
    case 'seq_double': {
      const sh = pick(DIR_SHAPES);
      const [c0, c1] = pickN(COLORS, 2);
      const start = pick(ROTATIONS);
      // 4 görünür + ? -> iki tam renk çifti ve tam 360° dönüş döngüsü
      return finalizeSequenceQuestion({
        sequence: [0, 1, 2, 3, 4].map((i) => ({
          shape: sh,
          color: i % 2 === 0 ? c0 : c1,
          rotation: start + i * 90,
        })),
        grade,
        difficulty: level,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Şekil her adımda saat yönünde 90° dönerken renk de iki renk arasında sırayla değişiyor.',
        hints: { shapes: [sh], colors: [c0, c1], useRotation: true },
      });
    }
    case 'seq_rot_fill': {
      const sh = pick(DIR_SHAPES);
      const col = pick(COLORS);
      const start = pick(ROTATIONS);
      return finalizeSequenceQuestion({
        sequence: [0, 1, 2, 3, 4].map((i) => ({
          shape: sh,
          color: col,
          rotation: start + i * 90,
          fill: i % 2 === 0 ? 'solid' : 'outline',
        })),
        grade,
        difficulty: level,
        ruleType: 'rotation',
        modeKey: mode,
        explanation: 'Şekil her kutuda 90° saat yönünde dönerken bir dolu bir boş şeklinde değişiyor.',
        hints: { shapes: [sh], colors: [col], fills: ['solid', 'outline'], useRotation: true, useFill: true },
      });
    }
    case 'seq_rot_45':
    default: {
      const shape = pick(DIR_45_SHAPES);
      const color = pick(COLORS);
      const start = pick([0, 45, 90, 135, 180, 225, 270, 315]);
      return finalizeSequenceQuestion({
        sequence: Array.from({ length: 5 }, (_, index) => ({
          shape,
          color,
          rotation: start + index * 45,
        })),
        grade,
        difficulty: level,
        ruleType: 'rotation_45',
        modeKey: 'seq_rot_45',
        explanation: 'Şekil her adımda saat yönünde 45° (yarım çeyrek tur) döner.',
        hints: {
          shapes: [shape],
          colors: [color],
          rotations: Array.from({ length: 8 }, (_, index) => index * 45),
          useRotation: true,
        },
      });
    }
  }
}

export function generateMatrixQuestion(grade = 1, difficulty = 1, options = {}) {
  const g = Math.min(4, Math.max(1, Number(grade) || 1));
  const lvl = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const modes = getModesFor(g, lvl);
  const chosenMode = options.mode && modes.includes(options.mode) ? options.mode : pick(modes);
  return generateByMode(chosenMode, g, lvl);
}

// 10 soruluk ustalık turu: %70 hedef seviye + %30 sarmal tekrar + dengeli mod dağılımı ve tekrarsızlık
export function generateMatrixTour(grade = 1, targetLevel = 1, length = 10) {
  const g = Math.min(4, Math.max(1, Number(grade) || 1));
  const lvl = Math.min(5, Math.max(1, Number(targetLevel) || 1));
  const reviewCount = lvl === 1 ? 0 : Math.round(length * 0.3);
  const targetCount = length - reviewCount;

  const levels = [];
  for (let i = 0; i < targetCount; i += 1) levels.push(lvl);
  for (let i = 0; i < reviewCount; i += 1) {
    levels.push(1 + randInt(lvl - 1));
  }

  // Her seviye için karıştırılmış mod kuyruğu -> 10 soruluk turda tüm alt kurallar dengeli çıkar
  const modeQueues = {};
  const nextModeFor = (qLvl) => {
    if (!modeQueues[qLvl] || modeQueues[qLvl].length === 0) {
      modeQueues[qLvl] = shuffle(getModesFor(g, qLvl));
    }
    return modeQueues[qLvl].pop();
  };

  const usedSignatures = new Set();
  return shuffle(levels).map((qLvl) => {
    const plannedMode = nextModeFor(qLvl);
    let chosen = generateMatrixQuestion(g, qLvl, { mode: plannedMode });
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const sig = JSON.stringify(chosen.visualData);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return chosen;
      }
      chosen = generateMatrixQuestion(g, qLvl, { mode: attempt < 8 ? plannedMode : undefined });
    }
    usedSignatures.add(JSON.stringify(chosen.visualData));
    return chosen;
  });
}

// BİLSEM Mini Deneme merdiveni: Isınma (1-2) -> Gövde (3) -> Ayırt Edici (4-5) (dengeli & tekrarsız)
export function generateMiniExamQuestions(grade = 1, length = 10) {
  const g = Math.min(4, Math.max(1, Number(grade) || 1));
  const ladder = [1, 2, 3, 3, 3, 3, 4, 4, 5, 5];
  const modeQueues = {};
  const nextModeFor = (qLvl) => {
    if (!modeQueues[qLvl] || modeQueues[qLvl].length === 0) {
      modeQueues[qLvl] = shuffle(getModesFor(g, qLvl));
    }
    return modeQueues[qLvl].pop();
  };

  const usedSignatures = new Set();
  return Array.from({ length }, (_, idx) => {
    const qLvl = ladder[idx] || 5;
    const plannedMode = nextModeFor(qLvl);
    let chosen = generateMatrixQuestion(g, qLvl, { mode: plannedMode });
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const sig = JSON.stringify(chosen.visualData);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        return chosen;
      }
      chosen = generateMatrixQuestion(g, qLvl, { mode: attempt < 8 ? plannedMode : undefined });
    }
    usedSignatures.add(JSON.stringify(chosen.visualData));
    return chosen;
  });
}