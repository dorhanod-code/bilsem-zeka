const MIN_DIFFICULTY = 1;
const MAX_DIFFICULTY = 5;

export function updateAdaptiveProgress(stats, isCorrect) {
  const next = {
    ...stats,
    adaptiveDifficulty: Math.min(
      MAX_DIFFICULTY,
      Math.max(MIN_DIFFICULTY, Number(stats.adaptiveDifficulty) || MIN_DIFFICULTY)
    ),
    adaptiveStreak: Number(stats.adaptiveStreak) || 0,
  };

  next.adaptiveStreak += isCorrect ? 1 : -1;

  if (next.adaptiveStreak >= 3) {
    next.adaptiveDifficulty = Math.min(MAX_DIFFICULTY, next.adaptiveDifficulty + 1);
    next.adaptiveStreak = 0;
  } else if (next.adaptiveStreak <= -2) {
    next.adaptiveDifficulty = Math.max(MIN_DIFFICULTY, next.adaptiveDifficulty - 1);
    next.adaptiveStreak = 0;
  }

  return next;
}

export function getAdaptiveDifficulty(profile, category, fallback = 1) {
  const value = Number(profile?.stats?.[category]?.adaptiveDifficulty);
  return Math.min(MAX_DIFFICULTY, Math.max(MIN_DIFFICULTY, value || fallback));
}
