export function createQuestion({
  id,
  category,
  grade,
  difficulty,
  promptText,
  voiceText,
  timeLimitSec,
  phaseConfig = null,
  visualData,
  options,
  correctOptionId,
  explanation,
}) {
  if (!options || options.length < 4) {
    throw new Error('Her soruda en az 4 seçenek bulunmalıdır.');
  }

  const hasCorrect = options.some((opt) => opt.id === correctOptionId);
  if (!hasCorrect) {
    throw new Error('Doğru cevap ID değeri seçenekler arasında bulunamadı.');
  }

  return {
    id: id || `${category}_${grade}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category,
    grade,
    difficulty: Math.min(5, Math.max(1, difficulty)),
    promptText,
    voiceText: voiceText || promptText,
    timeLimitSec,
    phaseConfig,
    visualData,
    options,
    correctOptionId,
    explanation,
  };
}