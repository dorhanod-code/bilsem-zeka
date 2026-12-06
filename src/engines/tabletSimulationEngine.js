import { generateCipherTour } from './cipherEngine';
import { generateMatrixQuestion } from './matrixEngine';
import { makeLogicQuestion } from './logicEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generatePartWholeTour } from './partWholeEngine';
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

function buildWeightedAreaSchedule(grade, questionCount) {
  const weights = TABLET_SIMULATION_WEIGHTS_BY_GRADE[grade] || TABLET_SIMULATION_WEIGHTS_BY_GRADE[2];
  const areas = [...TABLET_SIMULATION_AREAS];
  const totalWeight = areas.reduce((sum, area) => sum + (weights[area] || 0), 0);

  // En az 1 soru her bilişsel alana ayrılır; kalan kontenjan sınıf ağırlıklarına göre dağıtılır
  const counts = {};
  const remainders = [];
  let assigned = 0;

  for (const area of areas) {
    const exact = (questionCount * (weights[area] || 1)) / totalWeight;
    const base = questionCount >= areas.length ? Math.max(1, Math.floor(exact)) : Math.floor(exact);
    counts[area] = base;
    assigned += base;
    remainders.push({ area, frac: exact - Math.floor(exact), weight: weights[area] || 0 });
  }

  // Fazla veya eksik kalan slotları en büyük kesir / ağırlığa göre dengele
  if (assigned < questionCount) {
    remainders.sort((a, b) => b.frac - a.frac || b.weight - a.weight);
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

  // Ardışık aynı alan gelmeyecek şekilde dengeli dağıt (en çok kalan alandan seç)
  const remaining = { ...counts };
  const schedule = [];
  let lastArea = null;

  for (let step = 0; step < questionCount; step += 1) {
    const candidates = areas
      .filter((area) => remaining[area] > 0)
      .sort((a, b) => {
        const aPenalty = a === lastArea ? -1000 : 0;
        const bPenalty = b === lastArea ? -1000 : 0;
        return (remaining[b] + bPenalty) - (remaining[a] + aPenalty) || (weights[b] || 0) - (weights[a] || 0);
      });
    const chosen = candidates[0] || areas[step % areas.length];
    schedule.push(chosen);
    remaining[chosen] -= 1;
    lastArea = chosen;
  }

  return schedule;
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
  const schedule = buildWeightedAreaSchedule(normalizedGrade, questionCount);
  const areaCounts = Object.fromEntries(TABLET_SIMULATION_AREAS.map((area) => [area, 0]));

  return schedule.map((area, index) => {
    const level = Math.min(5, Math.floor((index * 5) / questionCount) + 1);
    const areaIndex = areaCounts[area];
    areaCounts[area] += 1;

    if (area === 'matrix') {
      return {
        ...generateMatrixQuestion(normalizedGrade, level),
        simulationLevel: level,
      };
    }
    if (area === 'cipher') {
      const cipherLevel = normalizedGrade === 1 ? Math.min(2, level) : level;
      return {
        ...generateCipherTour(normalizedGrade, cipherLevel, 1)[0],
        difficulty: level,
        simulationLevel: level,
        sourceLevel: cipherLevel,
      };
    }
    if (area === 'memory') {
      return {
        ...generateVisualMemoryQuestion(normalizedGrade, level, areaIndex),
        simulationLevel: level,
      };
    }
    if (area === 'part_whole') {
      return {
        ...generatePartWholeTour(normalizedGrade, level, 1)[0],
        simulationLevel: level,
      };
    }
    if (area === 'spatial') {
      return {
        ...makeLogicQuestion('spatial', normalizedGrade, areaIndex, level, Math.random, { visualOnly }),
        simulationLevel: level,
      };
    }
    return {
      ...makeLogicQuestion(area, normalizedGrade, areaIndex, level),
      simulationLevel: level,
    };
  });
}
