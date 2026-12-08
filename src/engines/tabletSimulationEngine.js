import { generateCipherTour } from './cipherEngine';
import { generateMatrixQuestion } from './matrixEngine';
import { makeLogicQuestion } from './logicEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generatePartWholeTour } from './partWholeEngine';
import { validateAndHealQuestion } from '../utils/questionHealthGuard';
export { generateVisualMemoryQuestion, VISUAL_MEMORY_SECONDS_BY_GRADE } from './memoryEngine';

// MEB 1. sınıf (60 soru), 2-3. sınıf (70 soru), orta prova (40 soru) ve hızlı prova (30 soru)
export const TABLET_SIMULATION_COUNTS = [30, 40, 60, 70];

export const RECOMMENDED_COUNT_BY_GRADE = {
  1: 60,
  2: 70,
  3: 70,
  4: 70,
};

export const TABLET_SIMULATION_SECONDS_BY_GRADE = {
  1: 60,
  2: 55,
  3: 50,
  4: 45,
};

// 49 soruluk klasik taban referanslar (getCutoffReference bunları seçilen soru sayısına oranlar)
export const UNOFFICIAL_CUTOFF_REFERENCES = {
  1: 34,
  2: 39,
  3: 42,
};

export function getCutoffReference(grade, total) {
  const base = UNOFFICIAL_CUTOFF_REFERENCES[Number(grade)];
  if (!base || !total) return null;
  return Math.max(1, Math.min(total, Math.round((base / 49) * total)));
}

export const TABLET_SIMULATION_AREAS = [
  'matrix',
  'visual_classification',
  'visual_attention',
  'cipher',
  'memory',
  'part_whole',
  'spatial',
  'shadow_reflection',
  'analogy',
  'story_order',
  'figure_ground',
];

export const EXAM_CATEGORY_LABELS = {
  matrix: 'Matris ve Örüntü',
  visual_classification: 'Görsel Sınıflandırma',
  visual_attention: 'Görsel Dikkat ve Tarama',
  cipher: 'Şifreleme ve Kodlama',
  memory: 'Kısa Süreli Bellek',
  part_whole: 'Parça–Bütün',
  spatial: '3B Küp ve Uzamsal',
  shadow_reflection: 'Gölge ve Yansıma',
  analogy: 'Benzeşim (Analoji)',
  story_order: 'Görsel Olay Sıralama',
  figure_ground: 'Şekil–Zemin Algısı',
  number_sequence: 'Sayı Dizisi ve Mantık',
  verbal_antonym: 'Sözel Akıl Yürütme',
};

// Sınıf bazlı MEB BİLSEM ön değerlendirme ağırlık matrisi (toplam = 100)
export const TABLET_SIMULATION_WEIGHTS_BY_GRADE = {
  1: {
    matrix: 15,
    visual_classification: 12,
    analogy: 12,
    memory: 12,
    part_whole: 10,
    shadow_reflection: 10,
    story_order: 8,
    figure_ground: 8,
    visual_attention: 7,
    spatial: 4,
    cipher: 2,
  },
  2: {
    matrix: 15,
    visual_classification: 10,
    analogy: 11,
    memory: 11,
    part_whole: 10,
    spatial: 9,
    shadow_reflection: 9,
    visual_attention: 8,
    story_order: 6,
    figure_ground: 6,
    cipher: 5,
  },
  3: {
    matrix: 16,
    spatial: 12,
    analogy: 11,
    memory: 11,
    part_whole: 10,
    cipher: 9,
    visual_classification: 8,
    shadow_reflection: 8,
    visual_attention: 6,
    figure_ground: 5,
    story_order: 4,
  },
  4: {
    matrix: 16,
    spatial: 12,
    analogy: 11,
    memory: 11,
    part_whole: 10,
    cipher: 9,
    visual_classification: 8,
    shadow_reflection: 8,
    visual_attention: 6,
    figure_ground: 5,
    story_order: 4,
  },
};

function stableSerialize(value) {
  if (value === null || value === undefined) return String(value);
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(',')}]`;
  const keys = Object.keys(value)
    .filter((k) => k !== 'id')
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableSerialize(value[k])}`).join(',')}}`;
}

function getOptionContentSignature(opt) {
  if (!opt || typeof opt !== 'object') return '';
  if (opt.visualData !== undefined) return `v:${stableSerialize(opt.visualData)}`;
  if (opt.kind === 'quad') return `q:${stableSerialize({ slices: opt.slices, color: opt.color })}`;
  if (opt.type === 'symbols' || Array.isArray(opt.values)) {
    return `arr:${opt.type || 'vals'}:${stableSerialize(opt.values)}`;
  }
  if (opt.value !== undefined) return `val:${String(opt.value)}`;
  if (opt.label !== undefined) return `lbl:${String(opt.label)}`;
  return stableSerialize(opt);
}

export function formatDurationCompact(totalSeconds = 0) {
  const sec = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins <= 0) return `${rem} sn`;
  return `${mins} dk ${rem < 10 ? `0${rem}` : rem} sn`;
}

export function getExamQuestionSignature(question) {
  if (!question || typeof question !== 'object') return '';
  const correctOpt = (question.options || []).find((o) => o.id === question.correctOptionId);
  const optionSigs = (question.options || []).map(getOptionContentSignature).sort().join('|');
  return [
    question.category || '',
    question.questionData?.mode || question.questionData?.subMode || question.ruleType || '',
    question.promptText || '',
    stableSerialize(question.visualData || question.legend || question.clues || question.target || null),
    getOptionContentSignature(correctOpt),
    optionSigs,
  ].join('||');
}

export function validateExamQuestion(question, { visualOnly = false } = {}) {
  if (!question || typeof question !== 'object') return false;
  if (!question.category || typeof question.category !== 'string') return false;

  const options = question.options;
  if (!Array.isArray(options) || options.length < 4 || options.length > 5) return false;

  const idSet = new Set();
  const contentSet = new Set();
  for (const opt of options) {
    if (!opt || !opt.id) return false;
    if (idSet.has(opt.id)) return false;
    idSet.add(opt.id);

    const contentSig = getOptionContentSignature(opt);
    if (!contentSig || contentSig === '{}' || contentSig === 'val:' || contentSig === 'lbl:') {
      return false;
    }
    if (contentSet.has(contentSig)) return false;
    contentSet.add(contentSig);
  }

  if (!question.correctOptionId || !idSet.has(question.correctOptionId)) return false;

  // Görsel veya metin içeriği boş olmamalı (Görsel Sınıflandırma'da görseller doğrudan şıklardadır)
  const allOptionsHaveVisual = options.every(
    (o) => Boolean(o.visualData) || o.kind === 'quad' || o.type === 'symbols' || Array.isArray(o.values)
  );
  const hasVisual = Boolean(
    question.visualData ||
      question.category === 'cipher' ||
      question.category === 'part_whole' ||
      question.clues ||
      allOptionsHaveVisual
  );
  const hasPrompt = typeof question.promptText === 'string' && question.promptText.trim().length > 0;
  if (!hasVisual && !hasPrompt) return false;

  // 1. sınıf / Saf Görsel Modda okuma gerektiren soru türleri kesinlikle yasak
  if (visualOnly) {
    const mode = question.questionData?.mode;
    if (mode === 'opposite_faces' || mode === 'missing_to_prism') return false;
    if (question.category === 'verbal_antonym' || question.category === 'number_sequence') {
      return false;
    }
    if (!hasVisual) return false;
  }

  return true;
}

function buildWeightedAreaSchedule(grade, questionCount, allowedAreas = TABLET_SIMULATION_AREAS) {
  const weights = TABLET_SIMULATION_WEIGHTS_BY_GRADE[grade] || TABLET_SIMULATION_WEIGHTS_BY_GRADE[2];
  const areas = [...allowedAreas];
  const totalWeight = areas.reduce((sum, area) => sum + (weights[area] || 4), 0);

  const counts = {};
  const remainders = [];
  let assigned = 0;

  for (const area of areas) {
    const w = weights[area] || 4;
    const exact = (questionCount * w) / totalWeight;
    const base = questionCount >= areas.length ? Math.max(1, Math.floor(exact)) : Math.floor(exact);
    counts[area] = base;
    assigned += base;
    remainders.push({ area, frac: exact - Math.floor(exact), weight: w });
  }

  if (assigned < questionCount) {
    // 10 soruluk mini denemelerde de mümkün olduğunca çok farklı kategoriye 1'er kontenjan ver
    remainders.sort((a, b) => {
      if (questionCount < areas.length) {
        const aZero = counts[a.area] === 0 ? 1 : 0;
        const bZero = counts[b.area] === 0 ? 1 : 0;
        if (bZero !== aZero) return bZero - aZero;
      }
      return b.frac - a.frac || b.weight - a.weight;
    });
    let i = 0;
    while (assigned < questionCount) {
      counts[remainders[i % remainders.length].area] += 1;
      assigned += 1;
      i += 1;
    }
  } else if (assigned > questionCount) {
    remainders.sort((a, b) => a.frac - b.frac || a.weight - b.weight);
    let i = 0;
    while (assigned > questionCount) {
      const candidate = remainders[i % remainders.length].area;
      if (counts[candidate] > 1) {
        counts[candidate] -= 1;
        assigned -= 1;
      }
      i += 1;
      if (i > areas.length * 4) break;
    }
  }

  // Ardışık aynı alan gelmeyecek şekilde dengeli dağıt + hafif rastgele çeşitlilik
  const remaining = { ...counts };
  const schedule = [];
  let lastArea = null;
  let secondLastArea = null;

  for (let step = 0; step < questionCount; step += 1) {
    const candidates = areas
      .filter((area) => remaining[area] > 0)
      .sort((a, b) => {
        const aLastPenalty = a === lastArea ? -10000 : a === secondLastArea ? -5 : 0;
        const bLastPenalty = b === lastArea ? -10000 : b === secondLastArea ? -5 : 0;
        const scoreA = remaining[a] * 10 + aLastPenalty + (weights[a] || 4) * 0.05;
        const scoreB = remaining[b] * 10 + bLastPenalty + (weights[b] || 4) * 0.05;
        return scoreB - scoreA;
      });
    const chosen = candidates[0] || areas[step % areas.length];
    schedule.push(chosen);
    remaining[chosen] -= 1;
    secondLastArea = lastArea;
    lastArea = chosen;
  }

  return schedule;
}

function generateSingleAreaQuestion(area, normalizedGrade, level, areaIndex, { visualOnly }) {
  if (area === 'matrix') {
    return {
      ...generateMatrixQuestion(normalizedGrade, level),
      difficulty: level,
      level,
      simulationLevel: level,
    };
  }
  if (area === 'cipher') {
    const cipherLevel = normalizedGrade === 1 ? Math.min(2, level) : level;
    const item = generateCipherTour(normalizedGrade, cipherLevel, 1)[0];
    return {
      ...item,
      difficulty: level,
      level,
      simulationLevel: level,
      sourceLevel: cipherLevel,
    };
  }
  if (area === 'memory') {
    return {
      ...generateVisualMemoryQuestion(normalizedGrade, level, areaIndex),
      difficulty: level,
      level,
      simulationLevel: level,
    };
  }
  if (area === 'part_whole') {
    const item = generatePartWholeTour(normalizedGrade, level, 1)[0];
    return {
      ...item,
      difficulty: level,
      level,
      simulationLevel: level,
    };
  }
  if (area === 'spatial') {
    return {
      ...makeLogicQuestion('spatial', normalizedGrade, areaIndex, level, Math.random, { visualOnly }),
      difficulty: level,
      level,
      simulationLevel: level,
    };
  }
  return {
    ...makeLogicQuestion(area, normalizedGrade, areaIndex, level),
    difficulty: level,
    level,
    simulationLevel: level,
  };
}

function generateValidatedExamQuestion(area, normalizedGrade, level, areaIndex, usedSignatures, { visualOnly }) {
  const MAX_ATTEMPTS = 12;
  let lastValid = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const candidate = validateAndHealQuestion(
        (healAttempt) =>
          generateSingleAreaQuestion(
            area,
            normalizedGrade,
            level,
            areaIndex + attempt * 7 + healAttempt * 13,
            { visualOnly }
          ),
        {
          screen: 'exam_engine',
          category: area,
          grade: normalizedGrade,
          level,
        },
        3
      );
      if (!validateExamQuestion(candidate, { visualOnly })) continue;
      lastValid = candidate;
      const sig = getExamQuestionSignature(candidate);
      if (attempt < MAX_ATTEMPTS - 3 && usedSignatures.has(sig)) continue;
      usedSignatures.add(sig);
      return candidate;
    } catch {
      // Hatalı tekil üretimde sonraki denemeye geç
    }
  }

  if (lastValid) {
    usedSignatures.add(getExamQuestionSignature(lastValid));
    return lastValid;
  }

  // Güvenli son çare: doğrulanmış Matris sorusu (asla sonsuz döngüye girmez)
  for (let fallbackAttempt = 0; fallbackAttempt < 6; fallbackAttempt += 1) {
    const fallback = {
      ...generateMatrixQuestion(normalizedGrade, level),
      difficulty: level,
      level,
      simulationLevel: level,
    };
    if (validateExamQuestion(fallback, { visualOnly })) {
      usedSignatures.add(getExamQuestionSignature(fallback));
      return fallback;
    }
  }

  return {
    ...generateMatrixQuestion(normalizedGrade, 1),
    difficulty: 1,
    level: 1,
    simulationLevel: 1,
  };
}

function computeExamDifficultyLevel(index, totalCount) {
  // Gerçek MEB BİLSEM zorluk eğrisi:
  // İlk %20 Isınma (Sv 1), %20-%45 Temel-Orta (Sv 2), %45-%70 Gövde (Sv 3), %70-%88 İleri (Sv 4), Son %12 Ayırt Edici (Sv 5)
  const ratio = totalCount <= 1 ? 0 : index / totalCount;
  if (ratio < 0.2) return 1;
  if (ratio < 0.45) return 2;
  if (ratio < 0.7) return 3;
  if (ratio < 0.88) return 4;
  return 5;
}

export function generateTabletSimulationQuestions(grade, questionCount, options = {}) {
  const normalizedGrade = Number(grade);
  if (!TABLET_SIMULATION_SECONDS_BY_GRADE[normalizedGrade]) {
    throw new RangeError('Sınıf düzeyi 1–4 arasında olmalıdır.');
  }
  if (!TABLET_SIMULATION_COUNTS.includes(questionCount)) {
    throw new RangeError('Soru sayısı 30, 40, 60 veya 70 olmalıdır.');
  }

  const visualOnly = normalizedGrade === 1 || Boolean(options?.visualOnly);
  const schedule = buildWeightedAreaSchedule(normalizedGrade, questionCount, TABLET_SIMULATION_AREAS);
  const areaCounts = Object.fromEntries(TABLET_SIMULATION_AREAS.map((area) => [area, 0]));
  const usedSignatures = new Set();

  return schedule.map((area, index) => {
    const level = computeExamDifficultyLevel(index, questionCount);
    const areaIndex = areaCounts[area];
    areaCounts[area] += 1;

    const q = generateValidatedExamQuestion(
      area,
      normalizedGrade,
      level,
      areaIndex,
      usedSignatures,
      { visualOnly }
    );
    return {
      ...q,
      id: `${q.id || area}_sim_${index}_${Math.random().toString(36).slice(2, 6)}`,
      examOrder: index + 1,
    };
  });
}

// BİLSEM Deneme Serisi (10, 15, 20 soruluk mini denemeler) için MEB uyumlu dengeli soru üretici
export function generateMiniExamBatch(grade, questionCount = 10, options = {}) {
  const normalizedGrade = Math.min(4, Math.max(1, Math.floor(Number(grade) || 1)));
  const count = Math.max(5, Math.min(70, Math.floor(Number(questionCount) || 10)));
  const visualOnly = normalizedGrade === 1 || Boolean(options?.visualOnly);

  const areaPool =
    visualOnly
      ? [...TABLET_SIMULATION_AREAS]
      : [...TABLET_SIMULATION_AREAS, 'number_sequence'];

  const schedule = buildWeightedAreaSchedule(normalizedGrade, count, areaPool);
  const areaCounts = Object.fromEntries(areaPool.map((area) => [area, 0]));
  const usedSignatures = new Set();

  return schedule.map((area, index) => {
    const level = computeExamDifficultyLevel(index, count);
    const areaIndex = areaCounts[area] || 0;
    areaCounts[area] = areaIndex + 1;

    const q = generateValidatedExamQuestion(
      area,
      normalizedGrade,
      level,
      areaIndex,
      usedSignatures,
      { visualOnly }
    );
    return {
      ...q,
      id: `${q.id || area}_exam_${index}_${Math.random().toString(36).slice(2, 6)}`,
      examOrder: index + 1,
    };
  });
}

// Sınav Sonu MEB Karne ve Kategori Analiz Hesaplayıcısı
export function analyzeExamResults(results = []) {
  const total = results.length;
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let totalTimeMs = 0;

  const byCategoryMap = new Map();

  for (const item of results) {
    const cat = item.category || item.question?.category || 'matrix';
    const elapsed = Math.max(0, Number(item.responseTimeMs) || 0);
    totalTimeMs += elapsed;

    const isBlank = item.selectedId === null || item.selectedId === undefined;
    if (item.isCorrect) correct += 1;
    else if (isBlank) unanswered += 1;
    else incorrect += 1;

    if (!byCategoryMap.has(cat)) {
      byCategoryMap.set(cat, {
        category: cat,
        label: EXAM_CATEGORY_LABELS[cat] || cat,
        total: 0,
        correct: 0,
        incorrect: 0,
        unanswered: 0,
        totalTimeMs: 0,
      });
    }
    const entry = byCategoryMap.get(cat);
    entry.total += 1;
    entry.totalTimeMs += elapsed;
    if (item.isCorrect) entry.correct += 1;
    else if (isBlank) entry.unanswered += 1;
    else entry.incorrect += 1;
  }

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const totalTimeSec = Math.round(totalTimeMs / 1000);
  const avgTimeSec = total > 0 ? Number((totalTimeMs / total / 1000).toFixed(1)) : 0;

  const categoryBreakdown = Array.from(byCategoryMap.values())
    .map((entry) => ({
      ...entry,
      accuracy: entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0,
      avgTimeSec: entry.total > 0 ? Number((entry.totalTimeMs / entry.total / 1000).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.accuracy - a.accuracy || b.total - a.total);

  const strongAreas = categoryBreakdown.filter((c) => c.accuracy >= 75);
  const focusAreas = categoryBreakdown
    .filter((c) => c.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

  let headline = 'Harika Bir Çaba Gösterdin!';
  let encouragement =
    'Her deneme dikkatini ve hızını biraz daha güçlendirir. Yanlışlarını inceleyerek bir sonraki denemede çok daha iyi olacaksın.';
  if (accuracy >= 90) {
    headline = 'Olağanüstü Bir Performans!';
    encouragement =
      'BİLSEM sınav temposuna harika uyum sağladın. Dikkatini ve sakinliğini aynı şekilde koru!';
  } else if (accuracy >= 75) {
    headline = 'Çok Güçlü Bir Sınav Çıkardın!';
    encouragement =
      'Çoğu alanda harika ilerliyorsun. Aşağıdaki gelişim alanlarını kısaca incelemek seni zirveye taşır.';
  } else if (accuracy >= 55) {
    headline = 'Güzel İlerliyorsun, Devam Et!';
    encouragement =
      'Sınavı sonuna kadar tamamlayarak büyük bir deneyim kazandın. Şimdi yanlış soruların kuralını birlikte inceleyelim.';
  }

  return {
    total,
    correct,
    incorrect,
    unanswered,
    accuracy,
    totalTimeSec,
    avgTimeSec,
    categoryBreakdown,
    strongAreas,
    focusAreas,
    headline,
    encouragement,
  };
}
