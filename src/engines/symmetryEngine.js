export const SYMMETRY_LEVEL_INFO = [
  {
    level: 1,
    title: 'Seviye 1: Dikey Ayna',
    desc: 'Tek renkle sol taraftaki desenin sağdaki ayna yansımasını boya.',
    badge: 'Sol ↔ Sağ',
  },
  {
    level: 2,
    title: 'Seviye 2: Su Yansıması (Yatay)',
    desc: 'Üstteki desenin su yüzeyindeki alt yansımasını doğru karelere yerleştir.',
    badge: 'Üst ↕ Alt',
  },
  {
    level: 3,
    title: 'Seviye 3: Çift Renkli Ayna',
    desc: 'İki farklı boya kullanarak hem konumu hem rengi doğru yansıt.',
    badge: '2 Renk',
  },
  {
    level: 4,
    title: 'Seviye 4: Adacıklar ve Karışık Eksen',
    desc: 'Kopuk kareler, çoklu renkler ve değişen dikey/yatay aynalar.',
    badge: 'Çoklu Kural',
  },
  {
    level: 5,
    title: 'Seviye 5: Usta Köşegen Aynası',
    desc: '45° çapraz ayna çizgisine göre renkli desenleri yansıt.',
    badge: 'Çapraz Ayna',
  },
];

export const SYMMETRY_COLORS = {
  sky: {
    id: 'sky',
    label: 'Mavi',
    fillClass: 'bg-sky-500 border-sky-600 shadow-sky-200',
    ringClass: 'border-sky-500 bg-sky-100/70',
    dotClass: 'bg-sky-500',
  },
  amber: {
    id: 'amber',
    label: 'Turuncu',
    fillClass: 'bg-amber-400 border-amber-500 shadow-amber-200',
    ringClass: 'border-amber-500 bg-amber-100/70',
    dotClass: 'bg-amber-400',
  },
  rose: {
    id: 'rose',
    label: 'Pembe',
    fillClass: 'bg-rose-500 border-rose-600 shadow-rose-200',
    ringClass: 'border-rose-500 bg-rose-100/70',
    dotClass: 'bg-rose-500',
  },
  emerald: {
    id: 'emerald',
    label: 'Yeşil',
    fillClass: 'bg-emerald-500 border-emerald-600 shadow-emerald-200',
    ringClass: 'border-emerald-500 bg-emerald-100/70',
    dotClass: 'bg-emerald-500',
  },
  violet: {
    id: 'violet',
    label: 'Mor',
    fillClass: 'bg-violet-500 border-violet-600 shadow-violet-200',
    ringClass: 'border-violet-500 bg-violet-100/70',
    dotClass: 'bg-violet-500',
  },
};

const COLOR_ROTATIONS = [
  ['sky', 'amber', 'rose', 'emerald'],
  ['emerald', 'violet', 'amber', 'sky'],
  ['rose', 'sky', 'emerald', 'violet'],
  ['violet', 'amber', 'sky', 'rose'],
  ['amber', 'emerald', 'rose', 'violet'],
];

const RECENT_SIGNATURES = new Set();
const MAX_RECENT_SIGNATURES = 140;

function rememberSignature(sig) {
  if (RECENT_SIGNATURES.size >= MAX_RECENT_SIGNATURES) {
    const first = RECENT_SIGNATURES.values().next().value;
    if (first !== undefined) RECENT_SIGNATURES.delete(first);
  }
  RECENT_SIGNATURES.add(sig);
}

function normalizeGrade(grade) {
  return Math.min(4, Math.max(1, Math.floor(Number(grade) || 1)));
}

function normalizeLevel(level) {
  return Math.min(5, Math.max(1, Math.floor(Number(level) || 1)));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

function serializeGrid(grid) {
  return grid.map((row) => row.map((c) => c || '.').join('')).join('/');
}

function countCells(grid) {
  let count = 0;
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c]) count += 1;
    }
  }
  return count;
}

function getLevelConfig(rawGrade, rawLevel, roundIdx) {
  const grade = normalizeGrade(rawGrade);
  const level = normalizeLevel(rawLevel);
  const isUpper = grade >= 3;
  const isGrade1 = grade === 1;
  const paletteIds = COLOR_ROTATIONS[(roundIdx + level) % COLOR_ROTATIONS.length];

  if (level === 1) {
    const size = isGrade1 ? 3 : 4;
    return {
      axis: 'vertical',
      rows: size,
      cols: size,
      colorIds: [paletteIds[0]],
      minCells: isGrade1 ? 3 : 4,
      maxCells: isGrade1 ? 4 : isUpper ? 6 : 5,
      prompt: 'Sol taraftaki desenin dikey aynadaki yansımasını sağ tarafa boya.',
    };
  }

  if (level === 2) {
    const rows = 3;
    const cols = isGrade1 ? 3 : 4;
    return {
      axis: 'horizontal',
      rows,
      cols,
      colorIds: [paletteIds[0]],
      minCells: isGrade1 ? 3 : 4,
      maxCells: isGrade1 ? 4 : isUpper ? 6 : 5,
      prompt: 'Üstteki desenin yatay su aynasındaki yansımasını alt tarafa boya.',
    };
  }

  if (level === 3) {
    const axis = roundIdx % 2 === 0 ? 'vertical' : 'horizontal';
    const rows = axis === 'horizontal' ? 3 : isGrade1 ? 3 : 4;
    const cols = isGrade1 ? 3 : 4;
    return {
      axis,
      rows,
      cols,
      colorIds: paletteIds.slice(0, 2),
      minCells: isGrade1 ? 3 : 5,
      maxCells: isGrade1 ? 5 : isUpper ? 7 : 6,
      prompt:
        axis === 'vertical'
          ? 'Renklere dikkat ederek dikey ayna yansımasını oluştur.'
          : 'Renklere dikkat ederek yatay ayna yansımasını oluştur.',
    };
  }

  if (level === 4) {
    const axis = roundIdx % 2 === 0 ? 'vertical' : 'horizontal';
    const rows =
      axis === 'horizontal'
        ? isUpper
          ? 4
          : 3
        : grade === 4
        ? 5
        : 4;
    const cols = grade === 4 ? 5 : 4;
    const colorCount = grade === 4 ? 4 : isUpper ? 3 : 2;
    return {
      axis,
      rows,
      cols,
      colorIds: paletteIds.slice(0, colorCount),
      minCells: grade === 4 ? 7 : isUpper ? 6 : isGrade1 ? 4 : 5,
      maxCells: grade === 4 ? 9 : isUpper ? 8 : isGrade1 ? 6 : 7,
      prompt:
        axis === 'vertical'
          ? 'Kopuk karelere ve renklere dikkat ederek dikey yansımayı tamamla.'
          : 'Kopuk karelere ve renklere dikkat ederek yatay yansımayı tamamla.',
    };
  }

  // Seviye 5: 45° Köşegen (Çapraz) Ayna
  const size = isUpper ? 5 : 4;
  const colorCount = grade === 4 ? 3 : isGrade1 ? 1 : 2;
  return {
    axis: 'diagonal',
    rows: size,
    cols: size,
    colorIds: paletteIds.slice(0, colorCount),
    minCells: grade === 4 ? 6 : isUpper ? 5 : isGrade1 ? 3 : 4,
    maxCells: grade === 4 ? 8 : isUpper ? 7 : isGrade1 ? 4 : 5,
    prompt: 'Çapraz ayna çizgisinin diğer tarafına simetrik deseni boya.',
  };
}

export function mirrorGrid(source, axis) {
  const rows = source.length;
  const cols = source[0].length;
  const target = createEmptyGrid(rows, cols);

  if (axis === 'vertical') {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        target[r][cols - 1 - c] = source[r][c];
      }
    }
  } else if (axis === 'horizontal') {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        target[rows - 1 - r][c] = source[r][c];
      }
    }
  } else {
    // Köşegen ayna: üst-sağ üçgen (c > r) -> alt-sol üçgen (r > c)
    for (let r = 0; r < rows; r += 1) {
      for (let c = r + 1; c < cols; c += 1) {
        target[c][r] = source[r][c];
      }
    }
  }

  return target;
}

function passesPedagogicalQuality(source, axis, colorIds) {
  const rows = source.length;
  const cols = source[0].length;
  const usedColors = new Set();
  const filledCoords = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const val = source[r][c];
      if (val) {
        if (!SYMMETRY_COLORS[val]) return false;
        usedColors.add(val);
        filledCoords.push([r, c]);
      }
    }
  }

  // Çok renkli seviyede tüm renkler gerçekten kullanılmış olmalı
  if (usedColors.size < colorIds.length) return false;
  if (filledCoords.length < 3) return false;

  if (axis === 'vertical') {
    // Kaydırma tuzağı kontrolü: yarım desen kendi içinde yatay simetrik olmamalı
    let diffCount = 0;
    const colSet = new Set();
    const rowSet = new Set();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (source[r][c]) {
          colSet.add(c);
          rowSet.add(r);
        }
        if (source[r][c] !== source[r][cols - 1 - c]) {
          diffCount += 1;
        }
      }
    }
    return diffCount >= 2 && colSet.size >= 2 && rowSet.size >= 2;
  }

  if (axis === 'horizontal') {
    // Kaydırma tuzağı kontrolü: üst yarı kendi içinde dikey simetrik olmamalı
    let diffCount = 0;
    const colSet = new Set();
    const rowSet = new Set();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (source[r][c]) {
          colSet.add(c);
          rowSet.add(r);
        }
        if (source[r][c] !== source[rows - 1 - r][c]) {
          diffCount += 1;
        }
      }
    }
    return diffCount >= 2 && colSet.size >= 2 && rowSet.size >= 2;
  }

  // Köşegen ayna: tüm boyalı kareler üst-sağ üçgende (c > r) ve en az 2 farklı ayna uzaklığında olmalı
  if (filledCoords.some(([r, c]) => c <= r)) return false;
  const distances = new Set(filledCoords.map(([r, c]) => c - r));
  return distances.size >= 2;
}

export function validateSymmetryPuzzle(puzzle) {
  if (!puzzle || typeof puzzle !== 'object') return false;
  const { axis, rows, cols, colorIds, source, solution } = puzzle;
  if (!['vertical', 'horizontal', 'diagonal'].includes(axis)) return false;
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 3 || cols < 3) return false;
  if (axis === 'diagonal' && rows !== cols) return false;
  if (!Array.isArray(colorIds) || colorIds.length === 0) return false;
  if (!colorIds.every((id) => Boolean(SYMMETRY_COLORS[id]))) return false;
  if (!Array.isArray(source) || source.length !== rows) return false;
  if (!Array.isArray(solution) || solution.length !== rows) return false;
  if (!source.every((r) => Array.isArray(r) && r.length === cols)) return false;
  if (!solution.every((r) => Array.isArray(r) && r.length === cols)) return false;

  if (!passesPedagogicalQuality(source, axis, colorIds)) return false;

  const expected = mirrorGrid(source, axis);
  if (serializeGrid(solution) !== serializeGrid(expected)) return false;

  if (countCells(source) !== countCells(solution)) return false;
  if (axis === 'diagonal') {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (c <= r && source[r][c] !== null) return false;
        if (r <= c && solution[r][c] !== null) return false;
      }
    }
  }

  return true;
}

function buildDeterministicFallbackSource(config, variantIdx = 0) {
  const { axis, rows, cols, colorIds, minCells } = config;
  const grid = createEmptyGrid(rows, cols);
  const targetCount = Math.max(3, minCells, colorIds.length);
  const chosen = [];
  const add = (r, c) => {
    if (
      r >= 0 &&
      r < rows &&
      c >= 0 &&
      c < cols &&
      !chosen.some(([cr, cc]) => cr === r && cc === c)
    ) {
      chosen.push([r, c]);
    }
  };

  if (axis === 'diagonal') {
    // Üst-sağ üçgende garantili 2 katmanlı asimetrik desen
    const shift = variantIdx % Math.max(1, rows - 2);
    add(shift, shift + 1); // c - r = 1
    add(0, cols - 1); // c - r = cols - 1 >= 3
    add(1, cols - 1);
    for (let r = 0; r < rows && chosen.length < targetCount; r += 1) {
      for (let c = r + 1; c < cols && chosen.length < targetCount; c += 1) {
        add(r, c);
      }
    }
  } else if (axis === 'vertical') {
    // Dikey ayna için kendi içinde kesin asimetrik L-tabanlı desen
    const rowShift = variantIdx % rows;
    const nextRow = (rowShift + 1) % rows;
    add(rowShift, cols - 1);
    add(nextRow, cols - 1);
    add(nextRow, cols - 2);
    for (let r = 0; r < rows && chosen.length < targetCount; r += 1) {
      for (let c = cols - 1; c >= 0 && chosen.length < targetCount; c -= 1) {
        // Kendi içinde simetrik sütun eşleşmesini kırmak için sol kenardan tek nokta ekle
        if (c === 0 && r !== rowShift) continue;
        add(r, c);
      }
    }
  } else {
    // Yatay ayna için kendi içinde kesin asimetrik L-tabanlı desen
    const colShift = variantIdx % cols;
    const nextCol = (colShift + 1) % cols;
    add(rows - 1, colShift);
    add(rows - 1, nextCol);
    add(rows - 2, nextCol);
    for (let c = 0; c < cols && chosen.length < targetCount; c += 1) {
      for (let r = rows - 1; r >= 0 && chosen.length < targetCount; r -= 1) {
        if (r === 0 && c !== colShift) continue;
        add(r, c);
      }
    }
  }

  chosen.slice(0, targetCount).forEach(([r, c], idx) => {
    grid[r][c] = colorIds[idx % colorIds.length];
  });
  return grid;
}

function generatePatternByArchetype(config, archetype) {
  const { axis, rows, cols, colorIds, minCells, maxCells } = config;
  const grid = createEmptyGrid(rows, cols);
  const targetCount = randInt(minCells, maxCells);

  if (axis === 'diagonal') {
    const candidates = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = r + 1; c < cols; c += 1) {
        candidates.push([r, c]);
      }
    }
    const chosen = [];
    const nearMirror = candidates.filter(([r, c]) => c - r === 1);
    const farMirror = candidates.filter(([r, c]) => c - r >= 2);
    if (nearMirror.length) chosen.push(pick(nearMirror));
    if (farMirror.length) chosen.push(pick(farMirror));

    const pool = candidates.filter(
      ([r, c]) => !chosen.some(([cr, cc]) => cr === r && cc === c)
    );
    while (chosen.length < targetCount && pool.length > 0) {
      if (archetype === 'connected' && chosen.length > 0) {
        const neighbors = pool.filter(([r, c]) =>
          chosen.some(([cr, cc]) => Math.abs(cr - r) + Math.abs(cc - c) === 1)
        );
        const next = neighbors.length ? pick(neighbors) : pick(pool);
        chosen.push(next);
        const idx = pool.findIndex(([r, c]) => r === next[0] && c === next[1]);
        pool.splice(idx, 1);
      } else {
        const idx = randInt(0, pool.length - 1);
        chosen.push(pool[idx]);
        pool.splice(idx, 1);
      }
    }

    chosen.forEach(([r, c], i) => {
      grid[r][c] = colorIds[i % colorIds.length];
    });
    return grid;
  }

  // Dikey veya Yatay Eksen için desen üretimi
  const chosen = [];
  const hasCell = (r, c) => chosen.some(([cr, cc]) => cr === r && cc === c);

  const seed =
    axis === 'vertical'
      ? [randInt(0, rows - 1), cols - 1]
      : [rows - 1, randInt(0, cols - 1)];

  if (archetype === 'connected') {
    chosen.push(seed);
    let guard = 0;
    while (chosen.length < targetCount && guard < 60) {
      guard += 1;
      const [br, bc] = pick(chosen);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      const [dr, dc] = pick(dirs);
      const nr = br + dr;
      const nc = bc + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !hasCell(nr, nc)) {
        chosen.push([nr, nc]);
      }
    }
  } else if (archetype === 'corner') {
    const startR = axis === 'vertical' ? pick([0, rows - 1]) : rows - 1;
    const startC = axis === 'vertical' ? cols - 1 : pick([0, cols - 1]);
    chosen.push([startR, startC]);
    const stepR = startR === 0 ? 1 : -1;
    const stepC = startC === 0 ? 1 : -1;

    let cr = startR;
    let cc = startC;
    let guard = 0;
    while (chosen.length < targetCount && guard < 40) {
      guard += 1;
      if (Math.random() < 0.5 && cr + stepR >= 0 && cr + stepR < rows) {
        cr += stepR;
      } else if (cc + stepC >= 0 && cc + stepC < cols) {
        cc += stepC;
      } else {
        cr = randInt(0, rows - 1);
        cc = randInt(0, cols - 1);
      }
      if (!hasCell(cr, cc)) chosen.push([cr, cc]);
    }
  } else {
    chosen.push(seed);
    const farSeed =
      axis === 'vertical'
        ? [randInt(0, rows - 1), 0]
        : [0, randInt(0, cols - 1)];
    if (!hasCell(farSeed[0], farSeed[1])) chosen.push(farSeed);

    let guard = 0;
    while (chosen.length < targetCount && guard < 60) {
      guard += 1;
      const r = randInt(0, rows - 1);
      const c = randInt(0, cols - 1);
      if (!hasCell(r, c)) chosen.push([r, c]);
    }
  }

  chosen.forEach(([r, c], idx) => {
    const color =
      idx < colorIds.length ? colorIds[idx] : colorIds[idx % colorIds.length];
    grid[r][c] = color;
  });

  return grid;
}

export function generateSymmetryTour(rawGrade = 1, rawLevel = 1, rawCount = 5) {
  const grade = normalizeGrade(rawGrade);
  const level = normalizeLevel(rawLevel);
  const count = Math.max(1, Math.floor(Number(rawCount) || 5));
  const puzzles = [];
  const usedTourSignatures = new Set();
  const archetypes = ['connected', 'corner', 'islands', 'connected', 'islands'];

  for (let i = 0; i < count; i += 1) {
    const config = getLevelConfig(grade, level, i);
    const archetype = archetypes[i % archetypes.length];
    let bestPuzzle = null;

    const buildPuzzleObj = (source) => {
      const solution = mirrorGrid(source, config.axis);
      const explanation =
        config.axis === 'vertical'
          ? 'Dikey aynada sağ–sol yer değiştirir: aynaya bitişik kareler yine aynaya bitişik, en dıştaki kareler en dışta olmalıdır.'
          : config.axis === 'horizontal'
          ? 'Yatay su yansımasında üst–alt yer değiştirir: ayna çizgisine en yakın satır, altta da en yakın satırda görünür.'
          : 'Çapraz aynada satır ve sütun yer değiştirir: bir karenin aynaya olan dik uzaklığı karşı tarafta da eşit olmalıdır.';

      return {
        id: `sym_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        round: i + 1,
        grade,
        level,
        axis: config.axis,
        rows: config.rows,
        cols: config.cols,
        colorIds: config.colorIds,
        source,
        solution,
        targetCellCount: countCells(solution),
        promptText: config.prompt,
        explanation,
      };
    };

    for (let attempt = 0; attempt < 90; attempt += 1) {
      const candidate = generatePatternByArchetype(config, archetype);
      const signature = `${config.axis}|${config.rows}x${config.cols}|${serializeGrid(candidate)}`;
      const skipRecent = attempt < 55 && RECENT_SIGNATURES.has(signature);
      if (skipRecent || usedTourSignatures.has(signature)) continue;

      const puzzleObj = buildPuzzleObj(candidate);
      if (validateSymmetryPuzzle(puzzleObj)) {
        usedTourSignatures.add(signature);
        rememberSignature(signature);
        bestPuzzle = puzzleObj;
        break;
      }
    }

    // Doğrulanmış deterministik yedek üretici (asla geçersiz veya boş desen üretmez)
    if (!bestPuzzle) {
      for (let v = 0; v < 8; v += 1) {
        const fallbackSource = buildDeterministicFallbackSource(config, i + v);
        const fallbackPuzzle = buildPuzzleObj(fallbackSource);
        const signature = `${config.axis}|${config.rows}x${config.cols}|${serializeGrid(fallbackSource)}`;
        if (validateSymmetryPuzzle(fallbackPuzzle) && !usedTourSignatures.has(signature)) {
          usedTourSignatures.add(signature);
          rememberSignature(signature);
          bestPuzzle = fallbackPuzzle;
          break;
        }
      }
    }

    if (!bestPuzzle) {
      const safeSource = buildDeterministicFallbackSource(config, i);
      bestPuzzle = buildPuzzleObj(safeSource);
    }

    puzzles.push(bestPuzzle);
  }

  return puzzles;
}