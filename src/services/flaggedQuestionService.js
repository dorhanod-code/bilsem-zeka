function summarizeQuestion(question) {
  const details = {
    visualData: question.visualData,
    target: question.target,
    legend: question.legend,
    clueRows: question.clueRows,
    symbolRows: question.symbolRows,
    shuffledCodes: question.shuffledCodes,
    options: Array.isArray(question.options)
      ? question.options.map((option) => ({
          id: option.id,
          type: option.type,
          values: option.values,
          visualData: option.visualData,
          slices: option.slices,
          color: option.color,
        }))
      : [],
  };
  return JSON.stringify(details).slice(0, 1200);
}

export function createQuestionFlag({
  question,
  category,
  grade,
  level,
  reason,
  note = '',
}) {
  return {
    id: `flg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toLocaleString('tr-TR'),
    category,
    grade,
    level,
    reason,
    note: note.trim().slice(0, 300),
    promptText: (question.promptText || '').slice(0, 500),
    explanation: (question.explanation || '').slice(0, 800),
    correctOptionId: question.correctOptionId || null,
    signature: question.signature || question.id || '',
    summary: summarizeQuestion(question),
  };
}

export function normalizeQuestionFlag(flag) {
  if (!flag || typeof flag !== 'object' || typeof flag.id !== 'string') return null;
  const oldSnapshot = flag.snapshot && typeof flag.snapshot === 'object' ? flag.snapshot : null;
  const summary =
    typeof flag.summary === 'string'
      ? flag.summary.slice(0, 1200)
      : oldSnapshot
        ? summarizeQuestion(oldSnapshot)
        : '';

  return {
    id: flag.id.slice(0, 100),
    createdAt: typeof flag.createdAt === 'string' ? flag.createdAt.slice(0, 80) : '',
    category: typeof flag.category === 'string' ? flag.category.slice(0, 80) : '',
    grade: Math.max(1, Math.min(4, Number(flag.grade) || 1)),
    level: Math.max(1, Math.min(5, Number(flag.level) || 1)),
    reason: typeof flag.reason === 'string' ? flag.reason.slice(0, 200) : '',
    note: typeof flag.note === 'string' ? flag.note.slice(0, 300) : '',
    promptText: typeof flag.promptText === 'string' ? flag.promptText.slice(0, 500) : '',
    explanation:
      typeof flag.explanation === 'string' ? flag.explanation.slice(0, 800) : '',
    correctOptionId:
      typeof flag.correctOptionId === 'string' ? flag.correctOptionId.slice(0, 20) : null,
    signature:
      typeof flag.signature === 'string'
        ? flag.signature.slice(0, 160)
        : typeof oldSnapshot?.signature === 'string'
          ? oldSnapshot.signature.slice(0, 160)
          : '',
    summary,
  };
}
