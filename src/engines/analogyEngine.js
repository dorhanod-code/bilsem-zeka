import { GRADE_RULES } from '../config/gradeRules.js';
import { generatePictorialAnalogyQuestion } from './pictorialEngine.js';

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'hexagon', 'pentagon', 'cross'];
const CHIRAL_SHAPES = ['l_shape', 'flag'];
const DIR_SHAPES = ['arrow', 'triangle', 'crescent', 'semicircle', 'l_shape', 'flag'];
const MIRROR_H_SHAPES = CHIRAL_SHAPES;
const MIRROR_V_SHAPES = CHIRAL_SHAPES;
const OUTER_SHAPES = ['circle', 'square', 'diamond', 'hexagon'];
const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const DOT_PERIMETER = [0, 1, 2, 5, 8, 7, 6, 3];
const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

// Sınıf seviyesine göre kademelendirilmiş kesin ve belirsizliği sıfır MEB BİLSEM dönüşüm merdiveni
const GRADE_1_MODES = {
  1: [
    { type: 'shape', rules: ['fill_flip'] },
    { type: 'shape', rules: ['scale_up'] },
    { type: 'shape', rules: ['scale_down'] },
  ],
  2: [
    { type: 'shape', rules: ['count_up'] },
    { type: 'shape', rules: ['rotate_90'] },
    { type: 'shape', rules: ['mirror_h'] },
    { type: 'quad_rotate' },
  ],
  3: [
    { type: 'shape', rules: ['rotate_180'] },
    { type: 'shape', rules: ['mirror_v'] },
    { type: 'shape', rules: ['count_down'] },
    { type: 'shape', rules: ['fill_dotted'] },
    { type: 'dots_move' },
  ],
  4: [
    { type: 'shape', rules: ['inner_outer_color_swap'] },
    { type: 'shape', rules: ['inner_outer_swap'] },
    { type: 'shape', rules: ['fill_flip', 'scale_up'] },
    { type: 'quad_add' },
  ],
  5: [
    { type: 'shape', rules: ['fill_flip', 'rotate_90'] },
    { type: 'shape', rules: ['count_up', 'fill_flip'] },
    { type: 'shape', rules: ['mirror_h', 'fill_flip'] },
    { type: 'shape', rules: ['scale_up', 'fill_dotted'] },
  ],
};

const GRADE_2_MODES = {
  1: [
    { type: 'shape', rules: ['fill_flip'] },
    { type: 'shape', rules: ['scale_up'] },
    { type: 'shape', rules: ['rotate_90'] },
    { type: 'quad_rotate' },
  ],
  2: [
    { type: 'shape', rules: ['mirror_h'] },
    { type: 'shape', rules: ['mirror_v'] },
    { type: 'shape', rules: ['count_up'] },
    { type: 'shape', rules: ['fill_dotted'] },
    { type: 'dots_move' },
  ],
  3: [
    { type: 'shape', rules: ['inner_outer_color_swap'] },
    { type: 'shape', rules: ['inner_outer_swap'] },
    { type: 'shape', rules: ['fill_striped'] },
    { type: 'quad_add' },
    { type: 'shape', rules: ['rotate_180'] },
  ],
  4: [
    { type: 'shape', rules: ['fill_flip', 'scale_up'] },
    { type: 'shape', rules: ['fill_flip', 'rotate_90'] },
    { type: 'shape', rules: ['mirror_h', 'fill_flip'] },
    { type: 'quad_invert' },
    { type: 'shape', rules: ['fill_half'] },
  ],
  5: [
    { type: 'shape', rules: ['inner_outer_swap', 'inner_outer_color_swap'] },
    { type: 'shape', rules: ['count_up', 'fill_flip'] },
    { type: 'shape', rules: ['scale_down', 'fill_striped'] },
    { type: 'shape', rules: ['mirror_v', 'fill_flip'] },
    { type: 'shape', rules: ['rotate_90', 'fill_dotted'] },
  ],
};

const GRADE_3_4_MODES = {
  1: [
    { type: 'shape', rules: ['rotate_90'] },
    { type: 'shape', rules: ['mirror_h'] },
    { type: 'shape', rules: ['fill_flip'] },
    { type: 'quad_rotate' },
  ],
  2: [
    { type: 'shape', rules: ['mirror_v'] },
    { type: 'shape', rules: ['count_up'] },
    { type: 'shape', rules: ['fill_striped'] },
    { type: 'dots_move' },
    { type: 'shape', rules: ['inner_outer_color_swap'] },
  ],
  3: [
    { type: 'shape', rules: ['inner_outer_swap'] },
    { type: 'shape', rules: ['fill_half'] },
    { type: 'quad_add' },
    { type: 'quad_invert' },
    { type: 'shape', rules: ['fill_flip', 'scale_up'] },
  ],
  4: [
    { type: 'shape', rules: ['fill_flip', 'rotate_90'] },
    { type: 'shape', rules: ['mirror_h', 'fill_flip'] },
    { type: 'shape', rules: ['count_down', 'fill_striped'] },
    { type: 'shape', rules: ['scale_up', 'fill_half'] },
    { type: 'shape', rules: ['inner_outer_swap', 'inner_outer_color_swap'] },
  ],
  5: [
    { type: 'shape', rules: ['mirror_v', 'fill_striped'] },
    { type: 'shape', rules: ['rotate_90', 'fill_dotted'] },
    { type: 'shape', rules: ['count_up', 'fill_flip'] },
    { type: 'shape', rules: ['scale_down', 'fill_half'] },
    { type: 'shape', rules: ['inner_outer_swap', 'inner_outer_color_swap'] },
    { type: 'quad_invert' },
  ],
};

const RULE_EXPLANATIONS = {
  fill_flip: 'şeklin içi doluyken boşalır (veya boşken dolar)',
  rotate_90: 'şekil saat yönünde çeyrek tur (90°) döner',
  rotate_180: 'şekil yarım tur (180°) ters döner',
  mirror_h: 'şekil sağ-sol yatay ayna yansıması alır',
  mirror_v: 'şekil üst-alt dikey ayna yansıması alır',
  count_up: 'şeklin sayısı 1 artar',
  count_down: 'şeklin sayısı 1 azalır',
  scale_up: 'şekil küçükten büyüğe büyür',
  scale_down: 'şekil büyükten küçüğe küçülür',
  fill_dotted: 'şeklin ortasına beyaz nokta dolgusu gelir',
  fill_striped: 'şeklin içi çizgili tarama desenine dönüşür',
  fill_half: 'şeklin yalnızca yarısı boyalı hâle gelir',
  inner_outer_swap: 'dış şekil ile iç şekil yer değiştirir',
  inner_outer_color_swap: 'dış şekil ile iç şeklin renkleri yer değiştirir',
};

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function colorAfter(color, step = 1) {
  const index = COLORS.indexOf(color);
  return COLORS[(((index === -1 ? 0 : index) + step) % COLORS.length + COLORS.length) % COLORS.length];
}

// ShapeSvg.jsx'in piksel çizimiyle birebir eşleşen görsel anahtar (kopya şık oluşumunu kesinlikle engeller)
function renderedVisualKey(visual) {
  if (!visual) return 'null';
  if (visual.kind === 'quad') {
    const slices = [...new Set(visual.slices || [])].sort((a, b) => a - b).join(',');
    return `quad|${visual.color}|${slices}`;
  }
  if (visual.kind === 'dots3x3') {
    const dots = (visual.dots || [])
      .map((d) => `${d.idx}:${d.color || visual.color}`)
      .sort()
      .join(',');
    return `dots3x3|${dots}`;
  }

  const count = visual.count || 1;
  const innerShape = count === 1 ? visual.innerShape || null : null;
  const rawFill = visual.fill || 'solid';
  const effectiveFill = innerShape
    ? 'nested_outline'
    : rawFill === 'outline'
      ? 'outline'
      : rawFill === 'striped'
        ? 'striped'
        : rawFill === 'half'
          ? 'half'
          : rawFill === 'dotted' || rawFill === 'dot'
            ? 'dotted'
            : 'solid';
  const effectiveInner = innerShape ? `${innerShape}:${visual.innerColor || visual.color}` : 'none';
  const effectiveScale = count === 1 ? visual.scale || 'md' : 'multi';

  // Şekil simetrilerini dikkate alan gerçek yönelim anahtarı
  const rot = (((visual.rotation || 0) % 360) + 360) % 360;
  const fx = Boolean(visual.flipX);
  const fy = Boolean(visual.flipY);
  let orientKey = `${rot}:${fx ? 1 : 0}:${fy ? 1 : 0}`;
  if (visual.shape === 'circle') {
    orientKey = effectiveFill === 'half' ? `${rot}:${fx ? 1 : 0}` : 'sym';
  } else if (['square', 'diamond', 'cross'].includes(visual.shape)) {
    orientKey = effectiveFill === 'half' ? `${rot}:${fx ? 1 : 0}` : `${rot % 90}`;
  } else if (visual.shape === 'hexagon') {
    orientKey = effectiveFill === 'half' ? `${rot}:${fx ? 1 : 0}` : `${rot % 60}`;
  } else if (['triangle', 'arrow', 'semicircle', 'pentagon', 'star'].includes(visual.shape)) {
    // Dikey eksene göre simetrik: rot=0 veya 180 iken flipX görseli değiştirmez; rot=90 veya 270 iken flipY değiştirmez
    const effectiveRot = (rot + (fy && (rot === 0 || rot === 180) ? 180 : 0) + (fx && (rot === 90 || rot === 270) ? 180 : 0)) % 360;
    orientKey = effectiveFill === 'half' ? `${rot}:${fx ? 1 : 0}:${fy ? 1 : 0}` : `symV:${effectiveRot}`;
  } else if (visual.shape === 'crescent') {
    // Yatay eksene göre simetrik: rot=0 veya 180 iken flipY görseli değiştirmez
    const effectiveRot = (rot + (fx && (rot === 0 || rot === 180) ? 180 : 0) + (fy && (rot === 90 || rot === 270) ? 180 : 0)) % 360;
    orientKey = `symH:${effectiveRot}`;
  } else {
    // l_shape ve flag tam asimetrik (kiral): flipX+flipY = rotate 180
    const canonicalFlipX = fx !== fy;
    const canonicalRot = fy ? (rot + 180) % 360 : rot;
    orientKey = `chiral:${canonicalRot}:${canonicalFlipX ? 1 : 0}`;
  }

  return JSON.stringify({
    shape: visual.shape,
    color: visual.color,
    effectiveFill,
    orientKey,
    count,
    effectiveScale,
    effectiveInner,
  });
}

function packChoices(answer, distractors, optionCount, random) {
  const choices = shuffle([
    { visualData: answer, correct: true },
    ...distractors.slice(0, optionCount - 1).map((visualData) => ({ visualData, correct: false })),
  ], random);
  let correctOptionId = OPTION_IDS[0];
  const options = choices.map((choice, optionIndex) => {
    const id = OPTION_IDS[optionIndex];
    if (choice.correct) correctOptionId = id;
    return { id, visualData: choice.visualData };
  });
  return { options, correctOptionId };
}

function applyRule(visual, rule) {
  const result = { ...visual };
  if (rule === 'fill_flip') result.fill = result.fill === 'outline' ? 'solid' : 'outline';
  if (rule === 'fill_dotted') result.fill = result.fill === 'dotted' ? 'solid' : 'dotted';
  if (rule === 'fill_striped') result.fill = result.fill === 'striped' ? 'solid' : 'striped';
  if (rule === 'fill_half') result.fill = result.fill === 'half' ? 'solid' : 'half';
  if (rule === 'rotate_90') result.rotation = ((result.rotation || 0) + 90) % 360;
  if (rule === 'rotate_180') result.rotation = ((result.rotation || 0) + 180) % 360;
  if (rule === 'mirror_h') result.flipX = !result.flipX;
  if (rule === 'mirror_v') result.flipY = !result.flipY;
  if (rule === 'count_up') result.count = Math.min(3, (result.count || 1) + 1);
  if (rule === 'count_down') result.count = Math.max(1, (result.count || 2) - 1);
  if (rule === 'scale_up') result.scale = 'lg';
  if (rule === 'scale_down') result.scale = 'sm';
  if (rule === 'inner_outer_swap') {
    // Yalnızca şekiller yer değiştirir; dış/iç renkler kendi konumlarını korur (tutarlı görsel kural)
    [result.shape, result.innerShape] = [result.innerShape || 'circle', result.shape];
  }
  if (rule === 'inner_outer_color_swap') {
    const prevOuterColor = result.color;
    const prevInnerColor = result.innerColor || colorAfter(result.color);
    result.color = prevInnerColor;
    result.innerColor = prevOuterColor;
  }
  return result;
}

function applyRules(visual, rules) {
  return rules.reduce(applyRule, { ...visual });
}

function createSourceVisual(index, grade, rules, variantOffset = 0) {
  const seed = index + variantOffset;
  const usesRot = rules.includes('rotate_90') || rules.includes('rotate_180');
  const usesMirrorH = rules.includes('mirror_h');
  const usesMirrorV = rules.includes('mirror_v');
  const usesNested = rules.includes('inner_outer_swap') || rules.includes('inner_outer_color_swap');
  const usesHalf = rules.includes('fill_half');

  let shape;
  if (usesNested) {
    shape = OUTER_SHAPES[(seed + grade) % OUTER_SHAPES.length];
  } else if (usesMirrorH) {
    shape = MIRROR_H_SHAPES[(seed + grade) % MIRROR_H_SHAPES.length];
  } else if (usesMirrorV) {
    shape = MIRROR_V_SHAPES[(seed + grade) % MIRROR_V_SHAPES.length];
  } else if (rules.includes('rotate_180') && variantOffset === 0) {
    // 180° dönüşte A->B'nin ayna yansımasıyla karışmaması için A tam asimetrik şekilden seçilir
    shape = CHIRAL_SHAPES[(seed + grade) % CHIRAL_SHAPES.length];
  } else if (usesRot) {
    shape = DIR_SHAPES[(seed + grade) % DIR_SHAPES.length];
    if (rules.includes('rotate_180') && variantOffset === 1 && shape === CHIRAL_SHAPES[(index + grade) % CHIRAL_SHAPES.length]) {
      shape = DIR_SHAPES[(seed + grade + 1) % DIR_SHAPES.length];
    }
  } else {
    shape = SHAPES[(seed + grade) % SHAPES.length];
  }

  const color = COLORS[(seed * 2 + grade) % COLORS.length];
  const visual = {
    shape,
    color,
    fill: rules.includes('fill_flip')
      ? (seed % 2 === 0 ? 'solid' : 'outline')
      : 'solid',
    rotation: 0,
    flipX: false,
    flipY: false,
    count: 1,
    scale: 'md',
  };

  if (usesNested) {
    // Hem dış hem iç şekil kapsayıcı OUTER_SHAPES kümesinden seçilir -> yer değişince asla taşma/çarpışma olmaz
    const innerIdx = (OUTER_SHAPES.indexOf(shape) + 1 + (seed % (OUTER_SHAPES.length - 1))) % OUTER_SHAPES.length;
    visual.innerShape = OUTER_SHAPES[innerIdx];
    visual.innerColor = colorAfter(color, 1 + (seed % 3));
    visual.fill = 'outline';
  }

  if (usesRot) {
    visual.rotation = (seed % 4) * 90;
  }
  if (usesMirrorH && variantOffset === 1 && seed % 2 === 1) {
    visual.flipX = true;
  }
  if (usesMirrorV && variantOffset === 1 && seed % 2 === 1) {
    visual.flipY = true;
  }
  if (rules.includes('count_up')) {
    visual.count = grade >= 2 && variantOffset === 1 ? 2 : 1;
  }
  if (rules.includes('count_down')) {
    visual.count = grade >= 2 && variantOffset === 1 ? 2 : 3;
  }
  if (rules.includes('scale_up')) visual.scale = 'sm';
  if (rules.includes('scale_down')) visual.scale = 'lg';
  if (rules.includes('fill_dotted') || rules.includes('fill_striped') || usesHalf) {
    visual.fill = 'solid';
  }
  return visual;
}

// Kısmi kural ve yakın-hata tabanlı akıllı BİLSEM çeldirici üretici
function makeSmartShapeChoices(sourceC, answer, optionCount, random, index, rules) {
  const usesNested = Boolean(answer.innerShape);
  const usesCount = rules.includes('count_up') || rules.includes('count_down');
  const usesScale = rules.includes('scale_up') || rules.includes('scale_down');
  const usesRot = rules.includes('rotate_90') || rules.includes('rotate_180');
  const usesMirrorH = rules.includes('mirror_h');
  const usesMirrorV = rules.includes('mirror_v');

  const priorityCandidates = [];

  // 1) Çift kurallı sorularda: yalnızca 1. kuralı veya yalnızca 2. kuralı uygulayan hedefli BİLSEM çeldiricileri
  if (rules.length >= 2) {
    priorityCandidates.push(applyRule(sourceC, rules[0]));
    priorityCandidates.push(applyRule(sourceC, rules[1]));
  }

  // 2) Kurala özel mantıklı yakın-hata çeldiricileri
  if (usesRot) {
    priorityCandidates.push({ ...answer, rotation: ((answer.rotation || 0) + 180) % 360 });
    priorityCandidates.push({ ...answer, rotation: ((answer.rotation || 0) + 270) % 360 });
    priorityCandidates.push({ ...answer, rotation: ((answer.rotation || 0) + 90) % 360 });
  }
  if (usesMirrorH) {
    priorityCandidates.push({ ...sourceC });
    priorityCandidates.push({ ...sourceC, flipY: !sourceC.flipY });
    priorityCandidates.push({ ...answer, flipY: !answer.flipY });
    priorityCandidates.push({ ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' });
  }
  if (usesMirrorV) {
    priorityCandidates.push({ ...sourceC });
    priorityCandidates.push({ ...sourceC, flipX: !sourceC.flipX });
    priorityCandidates.push({ ...answer, flipX: !answer.flipX });
    priorityCandidates.push({ ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' });
  }
  if (usesNested) {
    // Değişmemiş C, yalnızca renk değişmiş, yalnızca şekil değişmiş, ikisi birlikte değişmiş, farklı iç şekil
    priorityCandidates.push({ ...sourceC });
    priorityCandidates.push(applyRule(sourceC, 'inner_outer_swap'));
    priorityCandidates.push(applyRule(sourceC, 'inner_outer_color_swap'));
    priorityCandidates.push(applyRules(sourceC, ['inner_outer_swap', 'inner_outer_color_swap']));
    priorityCandidates.push({ ...answer, innerColor: answer.color });
    const altInner = OUTER_SHAPES.find((s) => s !== answer.shape && s !== answer.innerShape) || 'diamond';
    priorityCandidates.push({ ...answer, innerShape: altInner });
  }
  if (usesCount) {
    const otherCounts = [1, 2, 3].filter((c) => c !== answer.count);
    otherCounts.forEach((c) => priorityCandidates.push({ ...answer, count: c }));
    priorityCandidates.push({ ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' });
    priorityCandidates.push({ ...sourceC });
  }
  if (usesScale) {
    const otherScales = ['sm', 'md', 'lg'].filter((s) => s !== answer.scale);
    otherScales.forEach((s) => priorityCandidates.push({ ...answer, scale: s }));
    priorityCandidates.push({ ...answer, fill: answer.fill === 'outline' ? 'solid' : 'outline' });
    priorityCandidates.push({ ...sourceC });
  }

  // Dolgu kurallarına özel yakın dolgu çeldiricileri (yalnızca innerShape yokken!)
  if (!usesNested) {
    const fillAlts = shuffle(['solid', 'outline', 'dotted', 'striped', 'half'], random);
    fillAlts.forEach((f) => {
      if (f !== answer.fill) priorityCandidates.push({ ...answer, fill: f });
    });
    priorityCandidates.push({ ...sourceC });
    priorityCandidates.push({ ...answer, color: colorAfter(answer.color, 1) });
    priorityCandidates.push({ ...answer, color: colorAfter(answer.color, 2) });
  }

  // 3) Piksel-bazlı tekillik filtresi (kopya şık sıfır!)
  const seen = new Set([renderedVisualKey(answer)]);
  const distinct = [];
  for (const cand of priorityCandidates) {
    const key = renderedVisualKey(cand);
    if (seen.has(key)) continue;
    seen.add(key);
    distinct.push(cand);
    if (distinct.length >= optionCount - 1) break;
  }

  // Güvenlik ağı: hâlâ eksik şık varsa yalnızca uyumlu özelliklerle tamamla (asla count>1 + innerShape üretme)
  if (distinct.length < optionCount - 1) {
    const family = usesNested ? OUTER_SHAPES : usesRot ? DIR_SHAPES : SHAPES;
    for (let step = 1; step <= family.length && distinct.length < optionCount - 1; step += 1) {
      const nextShape = family[(Math.max(0, family.indexOf(answer.shape)) + step + index) % family.length];
      if (usesNested && nextShape === answer.innerShape) continue;
      const cand = { ...answer, shape: nextShape, color: colorAfter(answer.color, step) };
      const key = renderedVisualKey(cand);
      if (!seen.has(key)) {
        seen.add(key);
        distinct.push(cand);
      }
    }
  }

  return packChoices(answer, distinct, optionCount, random);
}

// ======================================================
// ÖZEL GÖRSEL BENZEŞİM TÜRLERİ (DİLİM VE NOKTA KONUMU)
// ======================================================
function generateQuadAnalogy(subType, grade, level, index, random) {
  const optionCount = GRADE_RULES[grade]?.optionsCount || 4;
  const colorA = COLORS[(index + grade) % COLORS.length];
  const colorC = COLORS[(index + grade + 2) % COLORS.length];

  let sourceA;
  let resultA;
  let sourceC;
  let answer;
  let explanation;
  let extraDistractors = [];

  if (subType === 'quad_rotate') {
    const startA = index % 4;
    const startC = (index + 2) % 4;
    const twoSlices = level >= 3;
    const makeSlices = (s) => (twoSlices ? [s, (s + 1) % 4].sort((a, b) => a - b) : [s]);
    sourceA = { kind: 'quad', slices: makeSlices(startA), color: colorA };
    resultA = { kind: 'quad', slices: makeSlices((startA + 1) % 4), color: colorA };
    sourceC = { kind: 'quad', slices: makeSlices(startC), color: colorC };
    answer = { kind: 'quad', slices: makeSlices((startC + 1) % 4), color: colorC };
    explanation = 'A’dan B’ye boyalı daire dilimi saat yönünde 1 çeyrek tur ilerliyor. C şekline de aynı dönüş uygulandığında doğru cevap oluşur.';
    extraDistractors = [
      { kind: 'quad', slices: makeSlices((startC + 3) % 4), color: colorC }, // saat yönü tersi
      { kind: 'quad', slices: makeSlices((startC + 2) % 4), color: colorC }, // 180°
      { kind: 'quad', slices: makeSlices(startC), color: colorC }, // değişmemiş C
      { kind: 'quad', slices: [0, 1, 2, 3].filter((s) => !answer.slices.includes(s)), color: colorC },
    ];
  } else if (subType === 'quad_add') {
    const startA = index % 4;
    const startC = (index + 2) % 4;
    const addNext = (arr) => [...arr, (arr[arr.length - 1] + 1) % 4].sort((a, b) => a - b);
    // 3-4. sınıfta A: 2->3 dilim, C: 1->2 dilim seçilerek "+1 dilim" ile "x2 kat" kuralının çakışması engellenir
    const baseA = grade >= 3 ? [startA, (startA + 1) % 4] : [startA];
    const baseC = [startC];
    sourceA = { kind: 'quad', slices: [...baseA].sort((a, b) => a - b), color: colorA };
    resultA = { kind: 'quad', slices: addNext(baseA), color: colorA };
    sourceC = { kind: 'quad', slices: [...baseC].sort((a, b) => a - b), color: colorC };
    answer = { kind: 'quad', slices: addNext(baseC), color: colorC };
    explanation = 'A’dan B’ye saat yönünde komşu bir dilim daha boyanıyor. C şekline de bir sonraki dilim eklendiğinde doğru cevap elde edilir.';
    const ccw = [...baseC, (baseC[0] + 3) % 4].sort((a, b) => a - b);
    const rotated = baseC.map((s) => (s + 1) % 4).sort((a, b) => a - b);
    const threeSlices = [startC, (startC + 1) % 4, (startC + 2) % 4].sort((a, b) => a - b);
    extraDistractors = [
      { kind: 'quad', slices: ccw, color: colorC },
      { kind: 'quad', slices: rotated, color: colorC },
      { kind: 'quad', slices: sourceC.slices, color: colorC },
      { kind: 'quad', slices: threeSlices, color: colorC },
    ];
  } else {
    // quad_invert: boyalı dilimler boşalır, boş dilimler boyanır (tümleyen parça-bütün)
    const startA = index % 4;
    const startC = (index + 1) % 4;
    const slicesA = [startA];
    const slicesC = index % 2 === 0 ? [startC, (startC + 1) % 4].sort((a, b) => a - b) : [startC];
    const invert = (arr) => [0, 1, 2, 3].filter((s) => !arr.includes(s));
    sourceA = { kind: 'quad', slices: slicesA, color: colorA };
    resultA = { kind: 'quad', slices: invert(slicesA), color: colorA };
    sourceC = { kind: 'quad', slices: slicesC, color: colorC };
    answer = { kind: 'quad', slices: invert(slicesC), color: colorC };
    explanation = 'A’dan B’ye boyalı dilimler boşalıyor, boş olan dilimler boyanıyor (tam tersi). C şeklinin tam tersi doğru cevaptır.';
    extraDistractors = [
      { kind: 'quad', slices: slicesC, color: colorC },
      { kind: 'quad', slices: slicesC.map((s) => (s + 1) % 4).sort((a, b) => a - b), color: colorC },
      { kind: 'quad', slices: answer.slices.map((s) => (s + 1) % 4).sort((a, b) => a - b), color: colorC },
      { kind: 'quad', slices: [0, 1, 2, 3], color: colorC },
    ];
  }

  const seen = new Set([renderedVisualKey(answer)]);
  const distinct = [];
  for (const cand of extraDistractors) {
    const key = renderedVisualKey(cand);
    if (!seen.has(key) && cand.slices.length > 0) {
      seen.add(key);
      distinct.push(cand);
    }
  }
  for (let mask = 1; mask <= 15 && distinct.length < optionCount - 1; mask += 1) {
    const slices = [0, 1, 2, 3].filter((b) => mask & (1 << b));
    const cand = { kind: 'quad', slices, color: colorC };
    const key = renderedVisualKey(cand);
    if (!seen.has(key)) {
      seen.add(key);
      distinct.push(cand);
    }
  }

  const { options, correctOptionId } = packChoices(answer, distinct, optionCount, random);
  return {
    id: `visual_analogy_${subType}_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'analogy',
    grade,
    difficulty: level,
    level,
    audioKey: 'prompt_analogy',
    promptText: 'A’dan B’ye değişimi bul. Aynı değişimi C’ye uygula.',
    voiceText: 'A şeklinin B şekline nasıl dönüştüğüne bak. Aynı değişimi C şekline uygula.',
    visualData: {
      layout: 'sequence',
      relationStyle: 'analogy',
      sequence: [sourceA, resultA, sourceC, null],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_analogy',
      transformation: subType,
      rules: [subType],
      answer,
    },
    explanation,
  };
}

function generateDotsAnalogy(grade, level, index, random) {
  const optionCount = GRADE_RULES[grade]?.optionsCount || 4;
  const colorA = COLORS[(index + grade) % COLORS.length];
  const colorC = COLORS[(index + grade + 3) % COLORS.length];
  const step = grade >= 2 && level >= 3 ? 2 : 1;
  const posA = (index * 2) % 8;
  const posC = (index * 2 + 3) % 8;

  const makeDot = (pos, color) => ({
    kind: 'dots3x3',
    color,
    dots: [{ idx: DOT_PERIMETER[((pos % 8) + 8) % 8], color }],
  });

  const sourceA = makeDot(posA, colorA);
  const resultA = makeDot(posA + step, colorA);
  const sourceC = makeDot(posC, colorC);
  const answer = makeDot(posC + step, colorC);

  const rawDistractors = [
    makeDot(posC - step, colorC),
    makeDot(posC, colorC),
    makeDot(posC + step + 1, colorC),
    makeDot(posC + step + 2, colorC),
    makeDot(posC + 4, colorC),
  ];
  const seen = new Set([renderedVisualKey(answer)]);
  const distinct = [];
  for (const cand of rawDistractors) {
    const key = renderedVisualKey(cand);
    if (!seen.has(key)) {
      seen.add(key);
      distinct.push(cand);
    }
  }

  const { options, correctOptionId } = packChoices(answer, distinct, optionCount, random);
  return {
    id: `visual_analogy_dots_${grade}_${level}_${index}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'analogy',
    grade,
    difficulty: level,
    level,
    audioKey: 'prompt_analogy',
    promptText: 'A’dan B’ye değişimi bul. Aynı değişimi C’ye uygula.',
    voiceText: 'A şeklinin B şekline nasıl dönüştüğüne bak. Aynı değişimi C şekline uygula.',
    visualData: {
      layout: 'sequence',
      relationStyle: 'analogy',
      sequence: [sourceA, resultA, sourceC, null],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_analogy',
      transformation: 'dots_move',
      rules: ['dots_move'],
      answer,
    },
    explanation: `A’dan B’ye renkli nokta kenar boyunca saat yönünde ${step} adım ilerliyor. C kutusundaki nokta da aynı yönde ${step} adım ilerlemelidir.`,
  };
}

function getModeSpec(grade, level, index) {
  const table = grade <= 1 ? GRADE_1_MODES : grade === 2 ? GRADE_2_MODES : GRADE_3_4_MODES;
  const modes = table[level] || table[5];
  return modes[index % modes.length];
}

function buildRuleExplanation(rules) {
  const parts = rules.map((r) => RULE_EXPLANATIONS[r]).filter(Boolean);
  if (parts.length === 0) return 'A’dan B’ye uygulanan görsel değişim, C şekline de uygulanır.';
  if (parts.length === 1) {
    return `A’dan B’ye geçerken ${parts[0]}. Aynı değişim C şekline uygulandığında doğru cevap oluşur.`;
  }
  return `A’dan B’ye iki kural birlikte işler: ${parts.join(' ve ayrıca ')}. Aynı kuralları C şekline uygula.`;
}

export function generateAnalogyQuestion(grade = 1, level = 1, index = 0, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));

  // Okuma gerektirmeyen BİLSEM resimli kavramsal benzeşim karması (1-2. sınıfta %50, 3-4. sınıfta %33)
  const usePictorial = normalizedGrade <= 2 ? index % 2 === 1 : index % 3 === 2;
  if (usePictorial) {
    return generatePictorialAnalogyQuestion(normalizedGrade, normalizedLevel, index, random);
  }

  const spec = getModeSpec(normalizedGrade, normalizedLevel, index);
  if (spec.type === 'quad_rotate' || spec.type === 'quad_add' || spec.type === 'quad_invert') {
    return generateQuadAnalogy(spec.type, normalizedGrade, normalizedLevel, index, random);
  }
  if (spec.type === 'dots_move') {
    return generateDotsAnalogy(normalizedGrade, normalizedLevel, index, random);
  }

  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const rules = spec.rules;
  const sourceA = createSourceVisual(index, normalizedGrade, rules, 0);
  const resultA = applyRules(sourceA, rules);
  const sourceC = createSourceVisual(index, normalizedGrade, rules, 1);
  const answer = applyRules(sourceC, rules);
  const { options, correctOptionId } = makeSmartShapeChoices(sourceC, answer, optionCount, random, index, rules);
  const ruleLabel = rules.join('_and_');

  return {
    id: `visual_analogy_${normalizedGrade}_${normalizedLevel}_${index}_${Math.random().toString(36).slice(2, 8)}`,
    category: 'analogy',
    grade: normalizedGrade,
    difficulty: normalizedLevel,
    level: normalizedLevel,
    audioKey: 'prompt_analogy',
    promptText: 'A’dan B’ye değişimi bul. Aynı değişimi C’ye uygula.',
    voiceText: 'A şeklinin B şekline nasıl dönüştüğüne bak. Aynı değişimi C şekline uygula.',
    visualData: {
      layout: 'sequence',
      relationStyle: 'analogy',
      sequence: [sourceA, resultA, sourceC, null],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'visual_analogy',
      transformation: ruleLabel,
      rules,
      answer,
    },
    explanation: buildRuleExplanation(rules),
  };
}

export function generateAnalogyTour(grade = 1, level = 1, count = 10, random = Math.random) {
  return Array.from({ length: count }, (_, index) =>
    generateAnalogyQuestion(grade, level, index, random)
  );
}
