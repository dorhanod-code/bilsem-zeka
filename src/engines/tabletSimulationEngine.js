import { generateCipherTour } from './cipherEngine';
import { generateMatrixQuestion } from './matrixEngine';
import { makeLogicQuestion } from './logicEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generatePartWholeTour } from './partWholeEngine';
export { generateVisualMemoryQuestion, VISUAL_MEMORY_SECONDS_BY_GRADE } from './memoryEngine';

export const TABLET_SIMULATION_COUNTS = [40, 49];
export const TABLET_SIMULATION_SECONDS_BY_GRADE = {
  1: 60,
  2: 55,
  3: 50,
  4: 45,
};
export const UNOFFICIAL_CUTOFF_REFERENCES = {
  1: 34,
  2: 39,
  3: 42,
};

export const TABLET_SIMULATION_AREAS = [
  'matrix',
  'cipher',
  'memory',
  'part_whole',
  'spatial',
  'shadow_reflection',
  'analogy',
];
export function generateTabletSimulationQuestions(grade, questionCount) {
  const normalizedGrade = Number(grade);
  if (!TABLET_SIMULATION_SECONDS_BY_GRADE[normalizedGrade]) {
    throw new RangeError('Sınıf düzeyi 1–4 arasında olmalıdır.');
  }
  if (!TABLET_SIMULATION_COUNTS.includes(questionCount)) {
    throw new RangeError('Soru sayısı 40 veya 49 olmalıdır.');
  }

  const areaCounts = Object.fromEntries(TABLET_SIMULATION_AREAS.map((area) => [area, 0]));
  return Array.from({ length: questionCount }, (_, index) => {
    const level = Math.min(5, Math.floor((index * 5) / questionCount) + 1);
    const area = TABLET_SIMULATION_AREAS[index % TABLET_SIMULATION_AREAS.length];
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
      return { ...makeLogicQuestion('spatial', normalizedGrade, areaIndex, level), simulationLevel: level };
    }
    if (area === 'shadow_reflection') {
      return { ...makeLogicQuestion('shadow_reflection', normalizedGrade, areaIndex, level), simulationLevel: level };
    }
    return {
      ...makeLogicQuestion('analogy', normalizedGrade, areaIndex, level),
      simulationLevel: level,
    };
  });
}
