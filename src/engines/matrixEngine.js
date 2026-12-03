import { GRADE_RULES } from '../config/gradeRules';
import { createQuestion } from '../config/questionSchema';

const ALL_SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow'];
const DIRECTIONAL_SHAPES = ['arrow', 'triangle'];
const ALL_COLORS = ['blue', 'red', 'green', 'amber', 'purple'];
const ALL_FILLS = ['solid', 'outline', 'dot'];
const ROTATIONS = [0, 90, 180, 270];
const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr, count) {
  return shuffle(arr).slice(0, count);
}

function cellKey(cell) {
  const normalizedRot = DIRECTIONAL_SHAPES.includes(cell.shape) ? cell.rotation % 360 : 0;
  return `${cell.shape}|${cell.color}|${normalizedRot}|${cell.fill}`;
}

function buildLatinGrid(items, shiftDir = 1) {
  // 3x3 her satır ve sütunda elemanların eksiksiz birer kez geçtiği tablo
  return [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => items[(c + r * shiftDir + 3) % 3])
  );
}

function generateOptions(correctCell, optionsCount, pools) {
  const usedKeys = new Set([cellKey(correctCell)]);
  const distractors = [];

  const tryAdd = (candidate) => {
    const key = cellKey(candidate);
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      distractors.push(candidate);
    }
  };

  // Önce akıllı çeldiriciler (yalnızca 1 özelliği değiştirilmiş şıklar)
  const candidates = [];
  pools.shapes.forEach((shape) => candidates.push({ ...correctCell, shape }));
  pools.colors.forEach((color) => candidates.push({ ...correctCell, color }));
  pools.fills.forEach((fill) => candidates.push({ ...correctCell, fill }));
  if (DIRECTIONAL_SHAPES.includes(correctCell.shape)) {
    ROTATIONS.forEach((rotation) => candidates.push({ ...correctCell, rotation }));
  }

  shuffle(candidates).forEach((cand) => {
    if (distractors.length < optionsCount - 1) tryAdd(cand);
  });

  // Eksik kalırsa tüm havuzdan benzersiz şık tamamla
  let attempts = 0;
  while (distractors.length < optionsCount - 1 && attempts < 150) {
    attempts += 1;
    const shape = pickRandom(pools.shapes.length > 1 ? pools.shapes : ALL_SHAPES, 1)[0];
    const color = pickRandom(pools.colors.length > 1 ? pools.colors : ALL_COLORS, 1)[0];
    const fill = pickRandom(pools.fills.length > 1 ? pools.fills : ALL_FILLS, 1)[0];
    const rotation = DIRECTIONAL_SHAPES.includes(shape) ? pickRandom(ROTATIONS, 1)[0] : 0;
    tryAdd({ shape, color, fill, rotation });
  }

  const allChoices = shuffle([
    { ...correctCell, _isCorrect: true },
    ...distractors.slice(0, optionsCount - 1).map((d) => ({ ...d, _isCorrect: false })),
  ]);

  let correctOptionId = 'A';
  const options = allChoices.map((choice, idx) => {
    const id = OPTION_LABELS[idx];
    if (choice._isCorrect) correctOptionId = id;
    const { _isCorrect, ...visualData } = choice;
    return { id, visualData };
  });

  return { options, correctOptionId };
}

export function generateMatrixQuestion(grade = 1, difficulty = 1) {
  const rule = GRADE_RULES[grade] || GRADE_RULES[1];
  const gridSize = rule.matrix.gridSize;
  let grid = [];
  let explanation = '';
  let pools = { shapes: ALL_SHAPES, colors: ALL_COLORS, fills: ['solid'] };

  if (grade === 1) {
    // 1. Sınıf: 2x2 matris, tek ve net kural
    const variant = Math.floor(Math.random() * 3);
    if (variant === 0) {
      const shapes = pickRandom(ALL_SHAPES, 2);
      const colors = pickRandom(ALL_COLORS, 2);
      grid = [
        [
          { shape: shapes[0], color: colors[0], rotation: 0, fill: 'solid' },
          { shape: shapes[0], color: colors[1], rotation: 0, fill: 'solid' },
        ],
        [
          { shape: shapes[1], color: colors[0], rotation: 0, fill: 'solid' },
          { shape: shapes[1], color: colors[1], rotation: 0, fill: 'solid' },
        ],
      ];
      pools = { shapes, colors, fills: ['solid'] };
      explanation = 'Her satırda şekil aynı kalıyor, renk ise sütuna göre değişiyor.';
    } else if (variant === 1) {
      const shape = pickRandom(DIRECTIONAL_SHAPES, 1)[0];
      const colors = pickRandom(ALL_COLORS, 2);
      const startRot = pickRandom(ROTATIONS, 1)[0];
      grid = [
        [
          { shape, color: colors[0], rotation: startRot, fill: 'solid' },
          { shape, color: colors[0], rotation: (startRot + 90) % 360, fill: 'solid' },
        ],
        [
          { shape, color: colors[1], rotation: startRot, fill: 'solid' },
          { shape, color: colors[1], rotation: (startRot + 90) % 360, fill: 'solid' },
        ],
      ];
      pools = { shapes: [shape], colors, fills: ['solid'] };
      explanation = 'Her satırda şekil soldan sağa geçerken saat yönünde bir çeyrek tur dönüyor.';
    } else {
      const shapes = pickRandom(ALL_SHAPES, 2);
      const color = pickRandom(ALL_COLORS, 1)[0];
      grid = [
        [
          { shape: shapes[0], color, rotation: 0, fill: 'solid' },
          { shape: shapes[0], color, rotation: 0, fill: 'outline' },
        ],
        [
          { shape: shapes[1], color, rotation: 0, fill: 'solid' },
          { shape: shapes[1], color, rotation: 0, fill: 'outline' },
        ],
      ];
      pools = { shapes, colors: [color, ...pickRandom(ALL_COLORS, 2)], fills: ['solid', 'outline'] };
      explanation = 'Soldaki şekillerin içi dolu, sağdaki şekillerin ise içi boş.';
    }
  } else if (grade === 2) {
    // 2. Sınıf: 3x3 matris, 1 kural (Latin şekil, Latin renk veya 90° döndürme)
    const variant = Math.floor(Math.random() * 3);
    if (variant === 0) {
      const shapes = pickRandom(ALL_SHAPES, 3);
      const color = pickRandom(ALL_COLORS, 1)[0];
      const sGrid = buildLatinGrid(shapes, 1);
      grid = sGrid.map((row) => row.map((shape) => ({ shape, color, rotation: 0, fill: 'solid' })));
      pools = { shapes, colors: pickRandom(ALL_COLORS, 3), fills: ['solid'] };
      explanation = 'Her satırda ve sütunda 3 farklı şeklin her birinden tam bir tane bulunmalıdır.';
    } else if (variant === 1) {
      const shape = pickRandom(ALL_SHAPES, 1)[0];
      const colors = pickRandom(ALL_COLORS, 3);
      const cGrid = buildLatinGrid(colors, 1);
      grid = cGrid.map((row) => row.map((color) => ({ shape, color, rotation: 0, fill: 'solid' })));
      pools = { shapes: [shape, ...pickRandom(ALL_SHAPES, 2)], colors, fills: ['solid'] };
      explanation = 'Her satırda ve sütunda 3 farklı rengin her birinden tam bir tane bulunmalıdır.';
    } else {
      const shape = pickRandom(DIRECTIONAL_SHAPES, 1)[0];
      const colors = pickRandom(ALL_COLORS, 3);
      const baseRot = pickRandom(ROTATIONS, 1)[0];
      grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape,
          color: colors[r],
          rotation: (baseRot + c * 90) % 360,
          fill: 'solid',
        }))
      );
      pools = { shapes: [shape], colors, fills: ['solid'] };
      explanation = 'Her satırın rengi sabit kalıyor, şekil soldan sağa her adımda 90 derece saat yönünde dönüyor.';
    }
  } else if (grade === 3) {
    // 3. Sınıf: 3x3 matris, 2 eş zamanlı kural, 5 seçenek
    const variant = Math.floor(Math.random() * 2);
    if (variant === 0) {
      const shapes = pickRandom(ALL_SHAPES, 3);
      const colors = pickRandom(ALL_COLORS, 3);
      const sGrid = buildLatinGrid(shapes, 1);
      const cGrid = buildLatinGrid(colors, 2);
      grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: sGrid[r][c],
          color: cGrid[r][c],
          rotation: 0,
          fill: 'solid',
        }))
      );
      pools = { shapes, colors, fills: ['solid'] };
      explanation = 'İki kural birlikte işliyor: Her satırda ve sütunda 3 şeklin de, 3 rengin de hepsi birer kez yer almalı.';
    } else {
      const shape = pickRandom(DIRECTIONAL_SHAPES, 1)[0];
      const colors = pickRandom(ALL_COLORS, 3);
      const cGrid = buildLatinGrid(colors, 1);
      const baseRot = pickRandom(ROTATIONS, 1)[0];
      grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape,
          color: cGrid[r][c],
          rotation: (baseRot + c * 90) % 360,
          fill: 'solid',
        }))
      );
      pools = { shapes: [shape], colors, fills: ['solid'] };
      explanation = 'Her satırda ve sütunda tüm renkler birer kez kullanılıyor; ayrıca şekil sağa gittikçe 90 derece dönüyor.';
    }
  } else {
    // 4. Sınıf: 3x3 matris, 3 birleşik kural (Şekil/Yön + Renk + Dolgu), 5 seçenek
    const variant = Math.floor(Math.random() * 2);
    if (variant === 0) {
      const shapes = pickRandom(ALL_SHAPES, 3);
      const colors = pickRandom(ALL_COLORS, 3);
      const fills = shuffle(ALL_FILLS);
      const sGrid = buildLatinGrid(shapes, 1);
      const cGrid = buildLatinGrid(colors, 2);
      const fGrid = buildLatinGrid(fills, 1);
      grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape: sGrid[r][c],
          color: cGrid[r][c],
          rotation: 0,
          fill: fGrid[r][c],
        }))
      );
      pools = { shapes, colors, fills };
      explanation = 'Üç kural birlikte işliyor: Her satır ve sütunda 3 şekil, 3 renk ve 3 dolgu biçimi (dolu, boş, noktalı) eksiksiz bulunmalıdır.';
    } else {
      const shape = pickRandom(DIRECTIONAL_SHAPES, 1)[0];
      const colors = pickRandom(ALL_COLORS, 3);
      const fills = shuffle(ALL_FILLS);
      const cGrid = buildLatinGrid(colors, 1);
      const fGrid = buildLatinGrid(fills, 2);
      const baseRot = pickRandom(ROTATIONS, 1)[0];
      grid = [0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ({
          shape,
          color: cGrid[r][c],
          rotation: (baseRot + (r + c) * 90) % 360,
          fill: fGrid[r][c],
        }))
      );
      pools = { shapes: [shape], colors, fills };
      explanation = 'Renk ve dolgu her satırda birer kez geçiyor; ayrıca şekil hem sağa hem aşağı gittikçe 90 derece saat yönünde dönüyor.';
    }
  }

  const correctCell = grid[gridSize - 1][gridSize - 1];
  const maskedGrid = grid.map((row, r) =>
    row.map((cell, c) => (r === gridSize - 1 && c === gridSize - 1 ? null : cell))
  );

  const { options, correctOptionId } = generateOptions(correctCell, rule.optionsCount, pools);

  return createQuestion({
    category: 'matrix',
    grade,
    difficulty,
    promptText: 'Soru işareti (?) yerine hangi şekil gelmelidir?',
    voiceText: 'Tablodaki kuralı incele. Soru işareti yerine hangi şekil gelmelidir?',
    timeLimitSec: rule.timePerQuestionSec,
    visualData: { gridSize, grid: maskedGrid },
    options,
    correctOptionId,
    explanation,
  });
}