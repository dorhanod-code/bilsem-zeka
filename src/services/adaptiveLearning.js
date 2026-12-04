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

export function createAdaptiveCategoryPlan(profile, categories, count, random = Math.random) {
  const activeCategories = [...new Set(categories)];
  if (!activeCategories.length || count <= 0) return [];

  const getWeight = (category) => {
    const stat = profile?.stats?.[category] || {};
    const solved = Number(stat.solved) || 0;
    const accuracy = solved > 0 ? (Number(stat.correct) || 0) / solved : 0.5;
    return accuracy < 0.7 ? 3 : 1;
  };
  const pickWeighted = (pool) => {
    const totalWeight = pool.reduce((sum, category) => sum + getWeight(category), 0);
    let threshold = random() * totalWeight;
    for (const category of pool) {
      threshold -= getWeight(category);
      if (threshold < 0) return category;
    }
    return pool[pool.length - 1];
  };

  const remaining = [...activeCategories];
  const plan = [];
  while (plan.length < count && remaining.length) {
    const category = pickWeighted(remaining);
    plan.push(category);
    remaining.splice(remaining.indexOf(category), 1);
  }
  while (plan.length < count) {
    plan.push(pickWeighted(activeCategories));
  }
  return plan;
}

export function updateResponsePatternStats(stats, { isCorrect, responseTimeMs, answered = true }) {
  return {
    fastWrongCount:
      (Number(stats.fastWrongCount) || 0) +
      (answered && !isCorrect && responseTimeMs < 8000 ? 1 : 0),
    slowCorrectCount:
      (Number(stats.slowCorrectCount) || 0) +
      (isCorrect && responseTimeMs > 40000 ? 1 : 0),
  };
}
