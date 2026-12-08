import { reportAppError } from '../services/errorMonitorService';

function buildOptionFingerprint(opt) {
  if (!opt || typeof opt !== 'object') return '';
  if (opt.visualData !== undefined && opt.visualData !== null) {
    try {
      return `vd:${JSON.stringify(opt.visualData)}`;
    } catch {
      return '';
    }
  }
  if (opt.kind === 'quad' && Array.isArray(opt.slices)) {
    const sorted = [...opt.slices].sort((a, b) => a - b).join(',');
    return `quad:${sorted}:${opt.color || ''}`;
  }
  if (Array.isArray(opt.values) && opt.values.length > 0) {
    return `vals:${opt.type || ''}:${opt.values.join('|')}`;
  }
  if (opt.value !== undefined && opt.value !== null && String(opt.value) !== '') {
    return `val:${String(opt.value).trim()}`;
  }
  if (opt.label !== undefined && opt.label !== null && String(opt.label) !== '') {
    return `lbl:${String(opt.label).trim()}`;
  }
  if (opt.text !== undefined && opt.text !== null && String(opt.text) !== '') {
    return `txt:${String(opt.text).trim()}`;
  }
  return '';
}

function validateSymmetryPuzzle(puzzle) {
  if (!puzzle || typeof puzzle !== 'object') return 'Simetri bulmacası boş döndü';
  if (!Array.isArray(puzzle.source) || !Array.isArray(puzzle.solution)) {
    return 'Simetri ızgaraları eksik';
  }
  if (!puzzle.rows || !puzzle.cols || puzzle.source.length !== puzzle.rows) {
    return 'Simetri boyutları tutarsız';
  }
  const hasColoredCell = puzzle.solution.flat().some(Boolean);
  if (!hasColoredCell) return 'Simetri çözümü boş';
  return null;
}

function validateWorkshopRound(round, gameId) {
  if (!round || typeof round !== 'object') return 'Atölye turu boş döndü';

  if (gameId === 'rotate_look') {
    if (!Array.isArray(round.marked) || round.marked.length === 0) return 'Dön Bak işaretli kareleri boş';
    if (!Array.isArray(round.answer) || round.answer.length !== round.marked.length) {
      return 'Dön Bak cevap dizisi eksik';
    }
    return null;
  }

  if (gameId === 'constellation') {
    if (!Array.isArray(round.sequence) || round.sequence.length < 2) {
      return 'Takımyıldız dizisi eksik';
    }
    return null;
  }

  if (gameId === 'memory_wheel') {
    if (!Array.isArray(round.numbers) || round.numbers.length < 2 || !round.expectedAnswer) {
      return 'Hafıza Çarkı dizisi veya cevabı eksik';
    }
    return null;
  }

  if (gameId === 'balance_scale') {
    if (
      !['left', 'right', 'equal'].includes(round.answer) ||
      !Array.isArray(round.leftItems) ||
      round.leftItems.length === 0 ||
      !Array.isArray(round.rightItems) ||
      round.rightItems.length === 0
    ) {
      return 'Terazi kefeleri veya cevap geçersiz';
    }
    return null;
  }

  if (gameId === 'rhythm_repeat') {
    if (
      !Array.isArray(round.sequence) ||
      round.sequence.length < 2 ||
      !Array.isArray(round.tones) ||
      round.tones.length < 2
    ) {
      return 'Ritim dizisi veya tonlar eksik';
    }
    return null;
  }

  if (gameId === 'auditory_memory') {
    if (
      !Array.isArray(round.spokenItems) ||
      round.spokenItems.length < 2 ||
      !round.expectedAnswer
    ) {
      return 'İşitsel bellek öğeleri veya cevabı eksik';
    }
    return null;
  }

  if (gameId === 'melody_ear') {
    if (!Array.isArray(round.options) || round.options.length < 2) {
      return 'Melodi seçenekleri eksik';
    }
    const matching = round.options.filter((opt) => opt?.id === round.answer);
    if (matching.length !== 1) return 'Melodi doğru seçeneği şıklarda yok';
    const fingerprints = round.options.map(buildOptionFingerprint);
    if (fingerprints.some((fp) => !fp) || new Set(fingerprints).size !== fingerprints.length) {
      return 'Melodi seçeneklerinde boş veya kopya şık var';
    }
    return null;
  }

  return null;
}

function validateMultipleChoiceQuestion(question, meta = {}) {
  if (!question || typeof question !== 'object') {
    return 'Soru nesnesi boş döndü';
  }

  if (typeof question.promptText === 'string' && /\b(undefined|NaN)\b/.test(question.promptText)) {
    return 'Soru metninde geçersiz ifade (undefined/NaN) tespit edildi';
  }

  const options = question.options;
  const minOptions = Math.max(2, Number(meta.minOptions) || 2);
  if (!Array.isArray(options) || options.length < minOptions) {
    return `Şık sayısı eksik (${Array.isArray(options) ? options.length : 0})`;
  }

  if (typeof question.correctIndex === 'number') {
    if (
      !Number.isInteger(question.correctIndex) ||
      question.correctIndex < 0 ||
      question.correctIndex >= options.length
    ) {
      return `correctIndex sınır dışında (${question.correctIndex}/${options.length})`;
    }
  } else if (question.correctOptionId !== undefined && question.correctOptionId !== null) {
    const matchCount = options.filter((opt) => opt?.id === question.correctOptionId).length;
    if (matchCount !== 1) {
      return `correctOptionId (${question.correctOptionId}) şıklar arasında benzersiz değil (${matchCount})`;
    }
  } else {
    return 'Doğru cevap alanı (correctIndex / correctOptionId) eksik';
  }

  const fingerprints = options.map(buildOptionFingerprint);
  if (fingerprints.some((fp) => !fp)) {
    return 'Boş içerikli seçenek tespit edildi';
  }
  if (new Set(fingerprints).size !== fingerprints.length) {
    return 'Şıklar arasında birebir kopya (duplicate) seçenek tespit edildi';
  }

  return null;
}

export function inspectQuestionHealth(question, meta = {}) {
  if (meta.kind === 'symmetry') return validateSymmetryPuzzle(question);
  if (meta.kind === 'workshop') return validateWorkshopRound(question, meta.category);
  return validateMultipleChoiceQuestion(question, meta);
}

/**
 * Soru veya atölye turu üreticisini canlı olarak doğrular.
 * Bozuk/kopya/eksik soru tespit ederse sessizce reportAppError ile kaydeder
 * ve generatorFn fonksiyonunu en fazla maxRetries (varsayılan 3) kez yeniden dener.
 */
export function validateAndHealQuestion(generatorFn, meta = {}, maxRetries = 3) {
  const safeRetries = Math.max(1, Math.min(5, Number(maxRetries) || 3));
  let lastCandidate = null;
  let lastReason = '';

  for (let attempt = 0; attempt <= safeRetries; attempt += 1) {
    try {
      const candidate = generatorFn(attempt);
      lastCandidate = candidate;
      const problem = inspectQuestionHealth(candidate, meta);
      if (!problem) {
        return candidate;
      }
      lastReason = problem;
      if (attempt === 0) {
        reportAppError({
          source: 'questionHealthGuard',
          message: `Bozuk soru yakalandı (${meta.category || meta.module || 'genel'}): ${problem}`,
          context: {
            screen: meta.screen || meta.module || 'question_generator',
            category: meta.category || '',
            grade: meta.grade ?? null,
            level: meta.level ?? null,
            attempt,
            reason: problem,
          },
        });
      }
    } catch (error) {
      lastReason = error?.message || 'Soru üretim hatası';
      if (attempt === 0) {
        reportAppError({
          source: 'questionHealthGuard',
          message: `Soru üretici istisnası (${meta.category || meta.module || 'genel'}): ${lastReason}`,
          stack: error?.stack || '',
          context: {
            screen: meta.screen || meta.module || 'question_generator',
            category: meta.category || '',
            grade: meta.grade ?? null,
            level: meta.level ?? null,
            attempt,
          },
        });
      }
    }
  }

  if (typeof meta.fallbackFn === 'function') {
    try {
      const fallback = meta.fallbackFn();
      if (fallback && !inspectQuestionHealth(fallback, meta)) {
        return fallback;
      }
    } catch {
      // Yedek üretim başarısızsa son adayı döndür
    }
  }

  if (lastReason) {
    reportAppError({
      source: 'questionHealthGuard',
      message: `Soru ${safeRetries} yeniden denemeden sonra kurtarılamadı (${meta.category || 'genel'}): ${lastReason}`,
      context: {
        screen: meta.screen || meta.module || 'question_generator',
        category: meta.category || '',
        grade: meta.grade ?? null,
        level: meta.level ?? null,
      },
    });
  }

  return lastCandidate;
}

/**
 * Bir tur listesini (örn. 10 soruluk dizi) tek tek sağlık kontrolünden geçirir;
 * bozuk çıkan tekil slotları singleGeneratorFn ile iyileştirir.
 */
export function healQuestionBatch(batch, singleGeneratorFn, meta = {}, maxRetries = 3) {
  const list = Array.isArray(batch) ? batch : [];
  return list.map((item, idx) => {
    const problem = inspectQuestionHealth(item, meta);
    if (!problem) return item;
    reportAppError({
      source: 'questionHealthGuard',
      message: `Tur sorusu bozuk yakalandı (${meta.category || 'genel'} #${idx + 1}): ${problem}`,
      context: {
        screen: meta.screen || meta.module || 'question_batch',
        category: meta.category || '',
        grade: meta.grade ?? null,
        level: meta.level ?? null,
        slotIndex: idx,
        reason: problem,
      },
    });
    if (typeof singleGeneratorFn === 'function') {
      const healed = validateAndHealQuestion(
        (attempt) => singleGeneratorFn(idx, attempt),
        { ...meta, slotIndex: idx },
        maxRetries
      );
      if (healed) return healed;
    }
    return item;
  });
}
