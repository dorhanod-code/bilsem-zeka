import { GRADE_RULES } from '../config/gradeRules';

export const CIPHER_LEVEL_INFO = [
  {
    level: 1,
    title: 'Seviye 1: Şifre Sözlüğü',
    desc: 'Verilen sembol–sayı tablosuna göre şifreyi çöz veya sembol dizisini bul.',
    badge: 'Temel Eşleme',
  },
  {
    level: 2,
    title: 'Seviye 2: Örnek Satır Avcısı',
    desc: 'Sözlük olmadan örnek satırları karşılaştır ve hedef dizinin şifresini çıkar.',
    badge: 'İpucu Çözme',
  },
  {
    level: 3,
    title: 'Seviye 3: Karışık Kod Tablosu',
    desc: 'Sağdaki kodlar karışık! Tekrar eden sütunlardan işaretli satırın şifresini yakala.',
    badge: 'Klasik BİLSEM',
  },
  {
    level: 4,
    title: 'Seviye 4: Ters, Yer Değiştirme & Makine',
    desc: 'Tersten yazım, uç değiştirme veya sayı değiştiren şifre makinesinin kuralını keşfet.',
    badge: 'Kural Keşfi',
  },
  {
    level: 5,
    title: 'Seviye 5: Usta Kriptograf',
    desc: 'Karışık tablodan tüm sembolleri çözüp yeni diziyi şifrele veya çift kuralı yakala.',
    badge: 'Çoklu Mantık',
  },
];

const SYMBOL_THEMES = [
  { name: 'Uzay', items: ['🚀', '🪐', '⭐', '🌙', '☄️', '🛸'] },
  { name: 'Doğa', items: ['🍀', '🌸', '🍄', '🌵', '🌻', '🍁'] },
  { name: 'Hayvanlar', items: ['🦊', '🦉', '🐼', '🦁', '🐢', '🦋'] },
  { name: 'Meyveler', items: ['🍎', '🍌', '🍇', '🍓', '🍍', '🥝'] },
  { name: 'Şekiller', items: ['🔷', '🔺', '🟠', '🟣', '🟩', '💎'] },
  { name: 'Taşıtlar', items: ['🚗', '🚂', '✈️', '⛵', '🚁', '🚲'] },
];
export const CIPHER_SYMBOLS = SYMBOL_THEMES.flatMap((theme) => theme.items);
const CIPHER_SYMBOL_SET = new Set(CIPHER_SYMBOLS);

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const MAX_GENERATION_ATTEMPTS = 40;

function shuffle(arr, random = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDigits(count, min = 1, max = 9, random = Math.random) {
  const pool = [];
  for (let d = min; d <= max; d += 1) pool.push(d);
  return shuffle(pool, random).slice(0, count);
}

function swapIndices(arr, i, j) {
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function isValidDigit(d) {
  return Number.isInteger(d) && d >= 1 && d <= 9;
}

function isValidDigitSeq(arr, expectedLen) {
  return Array.isArray(arr) && arr.length === expectedLen && arr.every(isValidDigit);
}

// Çeldirici üretici (sayı): Kuralın yalnızca bir parçasını bozan öncelikli yakın çeldiriciler
function buildDigitOptions(correctDigits, poolDigits, optionsCount, priorityDistractors = [], random = Math.random) {
  const seqLen = correctDigits.length;
  const correctKey = correctDigits.join('-');
  const used = new Set([correctKey]);
  const prioritized = [];
  const secondary = [];

  const pushUnique = (target, arr) => {
    if (!isValidDigitSeq(arr, seqLen)) return;
    const key = arr.join('-');
    if (!used.has(key)) {
      used.add(key);
      target.push([...arr]);
    }
  };

  for (const p of priorityDistractors) {
    pushUnique(prioritized, p);
  }

  // Yakın konumsal bozulmalar (ters çevirme, bitişik iki rakam yer değişimi, uç yer değişimi)
  pushUnique(secondary, [...correctDigits].reverse());
  for (let i = 0; i < seqLen - 1; i += 1) {
    pushUnique(secondary, swapIndices(correctDigits, i, i + 1));
  }
  if (seqLen >= 3) {
    pushUnique(secondary, swapIndices(correctDigits, 0, seqLen - 1));
  }

  // Aktif havuzdan tek rakam farklı (yakın BİLSEM çeldiricisi)
  const activePool = shuffle([...new Set(poolDigits.filter(isValidDigit))], random);
  const allExtras = [...activePool, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], random)];
  for (let pos = 0; pos < seqLen; pos += 1) {
    for (const d of allExtras) {
      if (d !== correctDigits[pos]) {
        const copy = [...correctDigits];
        copy[pos] = d;
        pushUnique(secondary, copy);
        if (prioritized.length + secondary.length >= optionsCount + 6) break;
      }
    }
    if (prioritized.length + secondary.length >= optionsCount + 6) break;
  }

  const needed = optionsCount - 1;
  const chosenWrongs = [
    ...prioritized.slice(0, needed),
    ...shuffle(secondary, random).slice(0, Math.max(0, needed - prioritized.length)),
  ].slice(0, needed);

  const rawList = shuffle(
    [
      { values: [...correctDigits], isCorrect: true },
      ...chosenWrongs.map((values) => ({ values, isCorrect: false })),
    ],
    random
  );

  let correctOptionId = 'A';
  const options = rawList.map((item, idx) => {
    const id = OPTION_LETTERS[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, type: 'digits', values: item.values };
  });

  return { options, correctOptionId };
}

// Çeldirici üretici (sembol): Yakın yer değişimli ve tek sembol farklı BİLSEM çeldiricileri
function buildSymbolOptions(correctSymbols, poolSymbols, optionsCount, priorityDistractors = [], random = Math.random) {
  const seqLen = correctSymbols.length;
  const correctKey = correctSymbols.join('|');
  const used = new Set([correctKey]);
  const prioritized = [];
  const secondary = [];

  const pushUnique = (target, arr) => {
    if (!Array.isArray(arr) || arr.length !== seqLen) return;
    if (!arr.every((s) => CIPHER_SYMBOL_SET.has(s))) return;
    const key = arr.join('|');
    if (!used.has(key)) {
      used.add(key);
      target.push([...arr]);
    }
  };

  for (const p of priorityDistractors) {
    pushUnique(prioritized, p);
  }

  pushUnique(secondary, [...correctSymbols].reverse());
  for (let i = 0; i < seqLen - 1; i += 1) {
    pushUnique(secondary, swapIndices(correctSymbols, i, i + 1));
  }
  if (seqLen >= 3) {
    pushUnique(secondary, swapIndices(correctSymbols, 0, seqLen - 1));
  }

  for (let pos = 0; pos < seqLen; pos += 1) {
    for (const sym of shuffle(poolSymbols, random)) {
      if (sym !== correctSymbols[pos]) {
        const copy = [...correctSymbols];
        copy[pos] = sym;
        pushUnique(secondary, copy);
        if (prioritized.length + secondary.length >= optionsCount + 6) break;
      }
    }
    if (prioritized.length + secondary.length >= optionsCount + 6) break;
  }

  const needed = optionsCount - 1;
  const chosenWrongs = [
    ...prioritized.slice(0, needed),
    ...shuffle(secondary, random).slice(0, Math.max(0, needed - prioritized.length)),
  ].slice(0, needed);

  const rawList = shuffle(
    [
      { values: [...correctSymbols], isCorrect: true },
      ...chosenWrongs.map((values) => ({ values, isCorrect: false })),
    ],
    random
  );

  let correctOptionId = 'A';
  const options = rawList.map((item, idx) => {
    const id = OPTION_LETTERS[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, type: 'symbols', values: item.values };
  });

  return { options, correctOptionId };
}

// Matematiksel tek-çözüm doğrulayıcısı: karışık tablo tam 1 birebir sembol->rakam eşleşmesine sahip mi?
export function countShuffledMatrixSolutions(symbolRows, shuffledCodes, maxSolutions = 2) {
  if (!Array.isArray(symbolRows) || !Array.isArray(shuffledCodes)) return 0;
  const n = symbolRows.length;
  if (n === 0 || shuffledCodes.length !== n) return 0;

  const uniqueMappingKeys = new Set();
  const usedCode = new Array(n).fill(false);

  function backtrack(rowIdx, symToDigit, digitToSym) {
    if (uniqueMappingKeys.size >= maxSolutions) return;
    if (rowIdx === n) {
      const key = Object.keys(symToDigit)
        .sort()
        .map((s) => `${s}:${symToDigit[s]}`)
        .join('|');
      uniqueMappingKeys.add(key);
      return;
    }

    const rowSyms = symbolRows[rowIdx];
    for (let cIdx = 0; cIdx < n; cIdx += 1) {
      if (usedCode[cIdx]) continue;
      const code = shuffledCodes[cIdx];
      if (!Array.isArray(code) || code.length !== rowSyms.length) continue;

      const addedSyms = [];
      let compatible = true;
      for (let col = 0; col < rowSyms.length; col += 1) {
        const s = rowSyms[col];
        const d = code[col];
        const mappedD = symToDigit[s];
        const mappedS = digitToSym[d];
        if (mappedD !== undefined && mappedD !== d) {
          compatible = false;
          break;
        }
        if (mappedS !== undefined && mappedS !== s) {
          compatible = false;
          break;
        }
        if (mappedD === undefined) {
          symToDigit[s] = d;
          digitToSym[d] = s;
          addedSyms.push([s, d]);
        }
      }

      if (compatible) {
        usedCode[cIdx] = true;
        backtrack(rowIdx + 1, symToDigit, digitToSym);
        usedCode[cIdx] = false;
      }

      for (const [s, d] of addedSyms) {
        delete symToDigit[s];
        delete digitToSym[d];
      }
    }
  }

  backtrack(0, {}, {});
  return uniqueMappingKeys.size;
}

// Çalışma zamanı doğrulama kalkanı: kopya şık, eksik doğru cevap, boş görsel veya belirsiz şifreye izin vermez
export function validateCipherQuestion(question, expectedOptionsCount) {
  if (!question || !Array.isArray(question.options)) return false;
  if (question.options.length !== expectedOptionsCount) return false;
  if (!question.promptText || !question.explanation) return false;
  if (!question.target || !Array.isArray(question.target.values) || question.target.values.length < 3) {
    return false;
  }

  const seqLen = question.target.values.length;
  if (question.target.type === 'symbols') {
    if (!question.target.values.every((s) => CIPHER_SYMBOL_SET.has(s))) return false;
  } else if (question.target.type === 'digits') {
    if (!question.target.values.every(isValidDigit)) return false;
  } else {
    return false;
  }

  const expectedOptType = question.target.type === 'symbols' ? 'digits' : 'symbols';
  const seenIds = new Set();
  const seenOptionKeys = new Set();
  let correctCount = 0;

  for (const opt of question.options) {
    if (!opt || !opt.id || seenIds.has(opt.id)) return false;
    seenIds.add(opt.id);
    if (opt.type !== expectedOptType) return false;
    if (!Array.isArray(opt.values) || opt.values.length !== seqLen) return false;
    if (opt.type === 'digits' && !opt.values.every(isValidDigit)) return false;
    if (opt.type === 'symbols' && !opt.values.every((s) => CIPHER_SYMBOL_SET.has(s))) return false;
    const optKey = `${opt.type}:${opt.values.join('|')}`;
    if (seenOptionKeys.has(optKey)) return false;
    seenOptionKeys.add(optKey);
    if (opt.id === question.correctOptionId) correctCount += 1;
  }

  if (correctCount !== 1) return false;

  // Sözlük kontrolü
  if (Array.isArray(question.legend) && question.legend.length > 0) {
    const legSyms = new Set();
    const legDigits = new Set();
    for (const pair of question.legend) {
      if (!CIPHER_SYMBOL_SET.has(pair.symbol) || !isValidDigit(pair.digit)) return false;
      if (legSyms.has(pair.symbol) || legDigits.has(pair.digit)) return false;
      legSyms.add(pair.symbol);
      legDigits.add(pair.digit);
    }
    if (question.target.type === 'symbols' && !question.target.values.every((s) => legSyms.has(s))) {
      return false;
    }
    if (question.target.type === 'digits' && !question.target.values.every((d) => legDigits.has(d))) {
      return false;
    }
  }

  // Örnek makine satırı kontrolü
  if (question.machineExample) {
    const { symbols, digits } = question.machineExample;
    if (!Array.isArray(symbols) || !Array.isArray(digits) || symbols.length !== digits.length || symbols.length < 3) {
      return false;
    }
    if (!symbols.every((s) => CIPHER_SYMBOL_SET.has(s)) || !digits.every(isValidDigit)) return false;
  }

  // Örnek satırlar (clueRows) kontrolü: hedef tüm sembol/rakamları içermeli
  if (Array.isArray(question.clueRows) && question.clueRows.length > 0) {
    const clueSyms = new Set();
    const clueDigits = new Set();
    for (const row of question.clueRows) {
      if (!Array.isArray(row.symbols) || !Array.isArray(row.digits) || row.symbols.length !== row.digits.length) {
        return false;
      }
      if (!row.symbols.every((s) => CIPHER_SYMBOL_SET.has(s)) || !row.digits.every(isValidDigit)) {
        return false;
      }
      row.symbols.forEach((s) => clueSyms.add(s));
      row.digits.forEach((d) => clueDigits.add(d));
    }
    if (question.target.type === 'symbols' && !question.target.values.every((s) => clueSyms.has(s))) {
      return false;
    }
    if (question.target.type === 'digits' && !question.target.values.every((d) => clueDigits.has(d))) {
      return false;
    }
  }

  // Karışık tablo kontrolü: matematiksel olarak KESİNLİKLE tek çözüm olmalı!
  if (Array.isArray(question.symbolRows) && Array.isArray(question.shuffledCodes)) {
    if (question.symbolRows.length !== question.shuffledCodes.length) return false;
    const matSyms = new Set();
    for (const row of question.symbolRows) {
      if (!Array.isArray(row) || !row.every((s) => CIPHER_SYMBOL_SET.has(s))) return false;
      row.forEach((s) => matSyms.add(s));
    }
    for (const code of question.shuffledCodes) {
      if (!Array.isArray(code) || !code.every(isValidDigit)) return false;
    }
    if (question.target.type === 'symbols' && !question.target.values.every((s) => matSyms.has(s))) {
      return false;
    }
    if (countShuffledMatrixSolutions(question.symbolRows, question.shuffledCodes, 2) !== 1) {
      return false;
    }
  }

  return true;
}

// SEVİYE 1: Şifre Sözlüğü (Sembol -> Sayı ve Sayı -> Sembol)
function makeLevel1Question(grade, theme, roundIdx, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : grade === 3 ? 4 : 3;
  const legendSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;
  const symbols = shuffle(theme.items, random).slice(0, legendSize);
  const digits = pickDigits(legendSize, 1, 9, random);

  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  const targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  const targetDigits = targetSymbols.map((s) => mapSymToNum[s]);
  const reverseAsk = roundIdx % 2 === 1;

  const legend = symbols.map((s, i) => ({ symbol: s, digit: digits[i] }));

  if (!reverseAsk) {
    const { options, correctOptionId } = buildDigitOptions(
      targetDigits,
      digits,
      optionsCount,
      [[...targetDigits].reverse(), swapIndices(targetDigits, 0, 1)],
      random
    );
    return {
      signature: `L1_S2N|${theme.name}|${targetDigits.join('')}`,
      variant: 'legend_s2n',
      visualCue: 'legend',
      promptText: 'Şifre sözlüğüne bakarak hedef sembollerin sayı kodunu bul.',
      voiceText: 'Şifre sözlüğüne bakarak sembollerin sayı kodunu bul.',
      legend,
      target: { type: 'symbols', values: targetSymbols },
      options,
      correctOptionId,
      explanation: `Sözlükten sırayla okursak: ${targetSymbols
        .map((s, i) => `${s}=${targetDigits[i]}`)
        .join(', ')} → kod ${targetDigits.join(' ')} olur.`,
    };
  }

  const { options, correctOptionId } = buildSymbolOptions(
    targetSymbols,
    symbols,
    optionsCount,
    [[...targetSymbols].reverse(), swapIndices(targetSymbols, 0, 1)],
    random
  );
  return {
    signature: `L1_N2S|${theme.name}|${targetDigits.join('')}`,
    variant: 'legend_n2s',
    visualCue: 'legend',
    promptText: 'Verilen sayı şifresine karşılık gelen sembol dizisini bul.',
    voiceText: 'Verilen sayı şifresine karşılık gelen sembol dizisini bul.',
    legend,
    target: { type: 'digits', values: targetDigits },
    options,
    correctOptionId,
    explanation: `Sözlükten rakamları eşleştirirsek: ${targetDigits
      .map((d, i) => `${d}=${targetSymbols[i]}`)
      .join(', ')} dizisi oluşur.`,
  };
}

// SEVİYE 2: Örnek Satırlardan Kural Çıkar
function makeLevel2Question(grade, theme, roundIdx, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : grade >= 2 ? 4 : 3;
  const poolSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;
  const symbols = shuffle(theme.items, random).slice(0, poolSize);
  const digits = pickDigits(poolSize, 1, 9, random);

  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  const row1Syms = symbols.slice(0, seqLen);
  const row2Syms = [...symbols.slice(1, seqLen), symbols[poolSize - 1]];
  const row3Syms = [symbols[poolSize - 1], symbols[0], ...symbols.slice(2, seqLen)];

  const clueRows = shuffle([row1Syms, row2Syms, row3Syms], random).map((syms) => ({
    symbols: syms,
    digits: syms.map((s) => mapSymToNum[s]),
  }));

  const clueKeys = new Set(clueRows.map((r) => r.symbols.join('|')));
  let targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  for (let guard = 0; guard < 20; guard += 1) {
    if (!clueKeys.has(targetSymbols.join('|'))) break;
    targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  }
  const targetDigits = targetSymbols.map((s) => mapSymToNum[s]);
  const reverseAsk = roundIdx % 3 === 2;

  if (!reverseAsk) {
    const { options, correctOptionId } = buildDigitOptions(
      targetDigits,
      digits,
      optionsCount,
      [[...targetDigits].reverse(), swapIndices(targetDigits, 0, seqLen - 1)],
      random
    );
    return {
      signature: `L2_S2N|${theme.name}|${targetDigits.join('')}`,
      variant: 'clue_rows_s2n',
      visualCue: 'clue_rows',
      promptText: 'Örnek satırlardan her sembolün rakamını bulup yeni şifreyi çöz.',
      voiceText: 'Örnek satırlardan her sembolün rakamını bulup yeni şifreyi çöz.',
      clueRows,
      target: { type: 'symbols', values: targetSymbols },
      options,
      correctOptionId,
      explanation: `Örnek satırlarda her sembol kendi sırasındaki rakama eşittir: ${targetSymbols
        .map((s, i) => `${s}=${targetDigits[i]}`)
        .join(', ')} → ${targetDigits.join(' ')}.`,
    };
  }

  const { options, correctOptionId } = buildSymbolOptions(
    targetSymbols,
    symbols,
    optionsCount,
    [[...targetSymbols].reverse(), swapIndices(targetSymbols, 0, seqLen - 1)],
    random
  );
  return {
    signature: `L2_N2S|${theme.name}|${targetDigits.join('')}`,
    variant: 'clue_rows_n2s',
    visualCue: 'clue_rows',
    promptText: 'Örnek satırlara bakarak verilen sayı kodunun sembollerini bul.',
    voiceText: 'Örnek satırlara bakarak verilen sayı kodunun sembollerini bul.',
    clueRows,
    target: { type: 'digits', values: targetDigits },
    options,
    correctOptionId,
    explanation: `Örnek satırlardan eşleştirdiğimizde ${targetDigits
      .map((d, i) => `${d}=${targetSymbols[i]}`)
      .join(', ')} sırası elde edilir.`,
  };
}

// Matematiksel olarak %100 tek çözümlü karışık satır üretici (1. Sınıf Mini 3x3, 2. Sınıf 4x3, 3-4. Sınıf 5 satır)
function buildUniqueShuffledMatrix(grade, theme, mirrorCols = false, miniGrade1 = false, random = Math.random) {
  const poolSize = miniGrade1 ? 3 : grade === 4 ? 6 : grade === 3 ? 5 : 4;
  const symbols = shuffle(theme.items, random).slice(0, poolSize);
  const digits = pickDigits(poolSize, 1, 9, random);
  const [A, B, C, D, E, F] = symbols;
  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  let rows;
  if (miniGrade1) {
    // 1. Sınıf Seviye 3: 3 satır x 3 sembol — 1. sütunda A iki kez tekrar eder, tek çözümlü somut tablo
    rows = [
      [A, B, C],
      [A, C, B],
      [B, A, C],
    ];
  } else if (grade === 4) {
    // 4. Sınıf (5 şık): 5 satır x 5 sütun — tüm 5 şık tablodaki gerçek kodlardan oluşur!
    rows = [
      [A, B, C, E, F],
      [A, C, D, B, F],
      [B, D, C, E, A],
      [D, A, B, C, E],
      [F, B, A, D, C],
    ];
  } else if (grade === 3) {
    // 3. Sınıf (5 şık): 5 satır x 4 sütun — tüm 5 şık tablodaki gerçek kodlardan oluşur!
    rows = [
      [A, B, C, E],
      [A, C, D, B],
      [B, D, C, E],
      [D, A, B, C],
      [E, B, A, D],
    ];
  } else {
    // 2. Sınıf (4 şık): 4 satır x 3 sütun — tüm 4 şık tablodaki gerçek kodlardan oluşur!
    rows = [
      [A, B, C],
      [A, C, D],
      [B, D, C],
      [D, A, B],
    ];
  }

  if (mirrorCols) {
    rows = rows.map((r) => [...r].reverse());
  }

  const rowObjects = shuffle(
    rows.map((syms) => ({
      symbols: syms,
      digits: syms.map((s) => mapSymToNum[s]),
    })),
    random
  );

  // Sağdaki kodlar soldaki satırlarla birebir aynı hizada kalmasın (derangement/shift)
  let shuffledCodes = shuffle(rowObjects.map((r) => r.digits), random);
  if (shuffledCodes.every((c, i) => c.join('') === rowObjects[i].digits.join(''))) {
    shuffledCodes = [...shuffledCodes.slice(1), shuffledCodes[0]];
  }

  return {
    symbols,
    digits,
    mapSymToNum,
    rowObjects,
    shuffledCodes,
    anchorSymbol: A,
    anchorDigit: mapSymToNum[A],
    anchorColLabel: mirrorCols ? 'son sütunda' : 'ilk sütunda',
  };
}

// SEVİYE 3: Karışık Kod Tablosu (İşaretli satırın şifresini bul)
function makeLevel3Question(grade, theme, roundIdx, optionsCount, miniGrade1 = false, random = Math.random) {
  const mirrorCols = !miniGrade1 && roundIdx % 2 === 1;
  const pack = buildUniqueShuffledMatrix(grade, theme, mirrorCols, miniGrade1, random);
  const targetIdx = roundIdx % pack.rowObjects.length;
  const targetRow = pack.rowObjects[targetIdx];

  const otherRows = pack.rowObjects
    .filter((_, i) => i !== targetIdx)
    .map((r) => r.digits);

  // 2-4. sınıfta tablodaki tüm diğer satırlar doğrudan şık olarak kullanılır (gerçek MEB çeldirici standardı)
  // 1. sınıf mini 3 satırlı tabloda 4. şık olarak 1 adet yakın yer değişimli çeldirici eklenir
  const { options, correctOptionId } = buildDigitOptions(
    targetRow.digits,
    pack.digits,
    optionsCount,
    otherRows,
    random
  );

  return {
    signature: `L3_SHUF|${miniGrade1 ? 'G1' : grade}|${theme.name}|${mirrorCols}|${targetRow.digits.join('')}`,
    variant: miniGrade1 ? 'mini_shuffled_match' : 'shuffled_match',
    visualCue: 'shuffled',
    promptText: 'Kodlar karışık verilmiş! Sütunlardaki tekrarlara bakarak işaretli satırın kodunu bul.',
    voiceText: 'Kodlar karışık verilmiş. Tekrar eden sembollere bakarak işaretli satırın kodunu bul.',
    symbolRows: pack.rowObjects.map((r) => r.symbols),
    shuffledCodes: pack.shuffledCodes,
    highlightRowIndex: targetIdx,
    target: { type: 'symbols', values: targetRow.symbols },
    options,
    correctOptionId,
    explanation: `${pack.anchorColLabel.charAt(0).toUpperCase() + pack.anchorColLabel.slice(1)} iki kez tekrar eden ${pack.anchorSymbol} sembolü ${pack.anchorDigit} rakamıdır. Buradan tüm semboller çözüldüğünde işaretli satır ${targetRow.digits.join(' ')} olur.`,
  };
}

// YENİ KURAL (2-4. Sınıf): Uç Yer Değiştirme (İlk ve Son Eleman Yer Değiştirir — %100 Görsel Konum Kuralı)
function makeSwapEndsQuestion(grade, theme, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : 4;
  const poolSize = grade === 4 ? 6 : 5;
  const symbols = shuffle(theme.items, random).slice(0, poolSize);
  const digits = pickDigits(poolSize, 1, 9, random);

  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  const legend = symbols.map((s, i) => ({ symbol: s, digit: digits[i] }));
  const exampleSyms = symbols.slice(0, seqLen);
  const exampleBase = exampleSyms.map((s) => mapSymToNum[s]);
  const exampleOut = swapIndices(exampleBase, 0, seqLen - 1);

  let targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  for (let g = 0; g < 15; g += 1) {
    if (targetSymbols.join('|') !== exampleSyms.join('|')) break;
    targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  }
  const baseTarget = targetSymbols.map((s) => mapSymToNum[s]);
  const correctDigits = swapIndices(baseTarget, 0, seqLen - 1);

  const priorityDistractors = [
    baseTarget, // Uçları değiştirmeyi unutan çeldirici
    [...baseTarget].reverse(), // Tüm diziyi ters çeviren çeldirici
    swapIndices(baseTarget, 1, seqLen - 2), // Ortadakileri değiştiren çeldirici
  ];
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    digits,
    optionsCount,
    priorityDistractors,
    random
  );

  return {
    signature: `L4_SWAPENDS|${theme.name}|${correctDigits.join('')}`,
    variant: 'swap_ends',
    visualCue: 'swap_ends',
    promptText: 'Örnek dönüşüme bakarak kuralı keşfet ve hedef dizinin şifresini bul.',
    voiceText: 'Örnek dönüşüme bakarak gizli yer değiştirme kuralını bul ve hedef şifreyi çöz.',
    legend,
    machineExample: { symbols: exampleSyms, digits: exampleOut },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Bu kuralda yalnızca ilk ve son rakam yer değiştirir! Sözlük sırası ${baseTarget.join(' ')}, ilk ve son rakam yer değiştirince ${correctDigits.join(' ')} olur.`,
  };
}

// YENİ KURAL (3-4. Sınıf): Çift Kural Makinesi (Sayı Kaydırma + Tersten Yazma)
function makeReverseMachineQuestion(grade, theme, roundIdx, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : 4;
  const poolSize = grade === 4 ? 6 : 5;
  const symbols = shuffle(theme.items, random).slice(0, poolSize);
  const shift = roundIdx % 2 === 0 ? 1 : -1;
  const minD = shift < 0 ? 2 : 1;
  const maxD = shift > 0 ? 8 : 9;
  const baseDigits = pickDigits(poolSize, minD, maxD, random);

  const mapBase = {};
  symbols.forEach((s, i) => {
    mapBase[s] = baseDigits[i];
  });

  const legend = symbols.map((s, i) => ({ symbol: s, digit: baseDigits[i] }));
  const exampleSyms = symbols.slice(0, seqLen);
  const exampleOut = exampleSyms.map((s) => mapBase[s] + shift).reverse();

  let targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  for (let g = 0; g < 15; g += 1) {
    if (targetSymbols.join('|') !== exampleSyms.join('|')) break;
    targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  }

  const baseTarget = targetSymbols.map((s) => mapBase[s]);
  const shiftedForward = baseTarget.map((d) => d + shift);
  const reversedBase = [...baseTarget].reverse();
  const correctDigits = [...shiftedForward].reverse();
  const shiftedPool = baseDigits.map((d) => d + shift);

  // Her çeldirici çift kuralın yalnızca 1 parçasını bozar (sadece kaydırma, sadece ters çevirme veya hiçbiri)
  const priorityDistractors = [
    shiftedForward,
    reversedBase,
    baseTarget,
    swapIndices(correctDigits, 0, 1),
  ];
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    shiftedPool,
    optionsCount,
    priorityDistractors,
    random
  );

  const shiftLabel = shift > 0 ? '1 fazlası' : '1 eksiği';
  return {
    signature: `L4_REVMACH|${theme.name}|${shift}|${correctDigits.join('')}`,
    variant: 'reverse_machine',
    visualCue: 'double_machine',
    promptText: 'Örnek dönüşümdeki iki aşamalı kuralı keşfet ve hedef dizinin şifresini bul.',
    voiceText: 'Örnek dönüşümdeki iki aşamalı kuralı keşfet ve hedef dizinin şifresini bul.',
    legend,
    machineExample: { symbols: exampleSyms, digits: exampleOut },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `İki kural birlikte çalışır: önce her rakamın ${shiftLabel} alınır (${shiftedForward.join(' ')}), sonra şifre tersten yazılır → ${correctDigits.join(' ')}.`,
  };
}

// SEVİYE 4: Ters Kodlama, Uç Yer Değiştirme, Şifre Makinesi (+1/+2/-1/-2) ve Çift Kural (3-4. Sınıf)
function makeLevel4Question(grade, theme, roundIdx, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : grade >= 2 ? 4 : 3;
  const poolSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;

  // 2. sınıf: 3 alt tür (ters satır, uç değiştirme, makine)
  // 3-4. sınıf: 4 alt tür (ters satır, uç değiştirme, makine, çift kurallı ters+makine)
  const modeCount = grade >= 3 ? 4 : 3;
  const subMode = roundIdx % modeCount;

  if (subMode === 1 && grade >= 2) {
    return makeSwapEndsQuestion(grade, theme, optionsCount, random);
  }
  if (subMode === 3 && grade >= 3) {
    return makeReverseMachineQuestion(grade, theme, roundIdx, optionsCount, random);
  }

  const symbols = shuffle(theme.items, random).slice(0, poolSize);

  // Alt tür 0: Tersten yazılan şifre (örnek satırlar)
  if (subMode === 0) {
    const digits = pickDigits(poolSize, 1, 9, random);
    const mapSymToNum = {};
    symbols.forEach((s, i) => {
      mapSymToNum[s] = digits[i];
    });

    const row1 = symbols.slice(0, seqLen);
    const row2 = [...symbols.slice(1, seqLen), symbols[poolSize - 1]];
    const row3 = [symbols[poolSize - 1], symbols[0], ...symbols.slice(2, seqLen)];

    const clueRows = shuffle([row1, row2, row3], random).map((syms) => ({
      symbols: syms,
      digits: syms.map((s) => mapSymToNum[s]).reverse(),
    }));

    const clueKeys = new Set(clueRows.map((r) => r.symbols.join('|')));
    let targetSymbols = shuffle(symbols, random).slice(0, seqLen);
    for (let g = 0; g < 20; g += 1) {
      if (!clueKeys.has(targetSymbols.join('|'))) break;
      targetSymbols = shuffle(symbols, random).slice(0, seqLen);
    }

    const forwardDigits = targetSymbols.map((s) => mapSymToNum[s]);
    const correctDigits = [...forwardDigits].reverse();
    const { options, correctOptionId } = buildDigitOptions(
      correctDigits,
      digits,
      optionsCount,
      [forwardDigits, swapIndices(correctDigits, 0, 1), swapIndices(correctDigits, seqLen - 2, seqLen - 1)],
      random
    );

    return {
      signature: `L4_REV|${theme.name}|${correctDigits.join('')}`,
      variant: 'reverse_clue',
      visualCue: 'reverse',
      promptText: 'Örnek satırlardaki gizli yön kuralını keşfet ve yeni dizinin şifresini bul.',
      voiceText: 'Örnek satırlardaki gizli yön kuralını keşfet ve yeni dizinin şifresini bul.',
      clueRows,
      target: { type: 'symbols', values: targetSymbols },
      options,
      correctOptionId,
      explanation: `Bu şifrelemede rakamlar TERSTEN yazılıyor! Normal sırası ${forwardDigits.join(' ')}, ters yazılışı ${correctDigits.join(' ')} olur.`,
    };
  }

  // Alt tür 2: Şifre Makinesi (+1, +2 veya 3-4. sınıfta -1, -2)
  const allowedShifts = grade >= 3 ? [1, 2, -1, -2] : [1, 2];
  const shift = allowedShifts[Math.floor(roundIdx / modeCount) % allowedShifts.length];
  const minD = shift < 0 ? 1 - shift : 1;
  const maxD = shift > 0 ? 9 - shift : 9;
  const baseDigits = pickDigits(poolSize, minD, maxD, random);

  const mapBase = {};
  symbols.forEach((s, i) => {
    mapBase[s] = baseDigits[i];
  });

  const legend = symbols.map((s, i) => ({ symbol: s, digit: baseDigits[i] }));
  const exampleSyms = symbols.slice(0, seqLen);
  const exampleOut = exampleSyms.map((s) => mapBase[s] + shift);

  let targetSymbols = shuffle(symbols, random).slice(0, seqLen);
  if (targetSymbols.join('|') === exampleSyms.join('|')) {
    targetSymbols = [...targetSymbols].reverse();
  }
  const baseTarget = targetSymbols.map((s) => mapBase[s]);
  const correctDigits = baseTarget.map((d) => d + shift);
  const oppositeShiftDigits = baseTarget.map((d) => d - shift);
  const shiftedPool = baseDigits.map((d) => d + shift);

  const priorityDistractors = [
    baseTarget, // Makine kuralını uygulamayan çeldirici
    oppositeShiftDigits, // Ters yönde kaydıran çeldirici (geçerli 1..9 ise)
    [...correctDigits].reverse(), // Sırayı ters yazan çeldirici
  ];
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    shiftedPool,
    optionsCount,
    priorityDistractors,
    random
  );

  const shiftWord = shift > 0 ? `${shift} fazlasını` : `${Math.abs(shift)} eksiğini`;

  return {
    signature: `L4_SHIFT|${theme.name}|${shift}|${correctDigits.join('')}`,
    variant: 'machine',
    visualCue: 'machine',
    promptText: 'Şifre makinesi sözlükteki sayıları bir kuralla değiştiriyor! Örneğe bakıp şifreyi çöz.',
    voiceText: 'Şifre makinesi sözlükteki sayıları değiştiriyor. Örneğe bakıp kuralı bul.',
    legend,
    machineExample: { symbols: exampleSyms, digits: exampleOut },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Şifre makinesi her rakamın ${shiftWord} yazıyor. Sözlük değeri ${baseTarget.join(' ')}, makine çıktısı ${correctDigits.join(' ')} olur.`,
  };
}

// 1. Sınıf Seviye 4: Okuma gerektirmeyen görsel örnekli ters okuma (sözlük + görsel ters örnek!)
function makeGradeOneReverseQuestion(theme, optionsCount, random = Math.random) {
  const symbols = shuffle(theme.items, random).slice(0, 4);
  const digits = pickDigits(symbols.length, 1, 9, random);
  const symbolDigits = new Map(symbols.map((symbol, index) => [symbol, digits[index]]));
  const exampleSymbols = symbols.slice(0, 3);
  const exampleDigits = exampleSymbols.map((symbol) => symbolDigits.get(symbol)).reverse();

  let targetSymbols = shuffle(symbols, random).slice(0, 3);
  for (let g = 0; g < 15; g += 1) {
    if (targetSymbols.join('|') !== exampleSymbols.join('|')) break;
    targetSymbols = shuffle(symbols, random).slice(0, 3);
  }
  const forwardDigits = targetSymbols.map((symbol) => symbolDigits.get(symbol));
  const correctDigits = [...forwardDigits].reverse();
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    digits,
    optionsCount,
    [forwardDigits, swapIndices(correctDigits, 0, 1)],
    random
  );
  const legend = symbols.map((symbol, index) => ({ symbol, digit: digits[index] }));

  return {
    signature: `L4_G1_REV|${theme.name}|${correctDigits.join('')}`,
    variant: 'reverse_legend',
    visualCue: 'reverse',
    promptText: 'Örnekteki gibi sözlükten sayıları bul ve şifreyi tersten yaz.',
    voiceText: 'Örneğe bak. Sözlükten sayıları bul ve hedef şifreyi sondan başa yaz.',
    legend,
    machineExample: { symbols: exampleSymbols, digits: exampleDigits },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Sözlükteki sayıların normal sırası ${forwardDigits.join(' ')}; örnekteki gibi tersten yazılışı ${correctDigits.join(' ')} olur.`,
  };
}

// 1. Sınıf Seviye 5: Görsel örnekli +1 makinesi (okuma gerektirmeyen net kural)
function makeGradeOneMachineQuestion(theme, optionsCount, random = Math.random) {
  const symbols = shuffle(theme.items, random).slice(0, 4);
  const baseDigits = pickDigits(symbols.length, 1, 8, random);
  const symbolDigits = new Map(symbols.map((symbol, index) => [symbol, baseDigits[index]]));
  const exampleSymbols = symbols.slice(0, 3);
  const exampleDigits = exampleSymbols.map((symbol) => symbolDigits.get(symbol) + 1);
  let targetSymbols = shuffle(symbols, random).slice(0, 3);
  if (targetSymbols.join('|') === exampleSymbols.join('|')) {
    targetSymbols = [...targetSymbols].reverse();
  }
  const baseTarget = targetSymbols.map((symbol) => symbolDigits.get(symbol));
  const correctDigits = baseTarget.map((d) => d + 1);
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    baseDigits.map((digit) => digit + 1),
    optionsCount,
    [baseTarget, [...correctDigits].reverse(), swapIndices(correctDigits, 0, 1)],
    random
  );
  const legend = symbols.map((symbol, index) => ({ symbol, digit: baseDigits[index] }));

  return {
    signature: `L5_G1_PLUS1|${theme.name}|${correctDigits.join('')}`,
    variant: 'single_step_machine',
    visualCue: 'machine',
    promptText: 'Örnekteki gibi makine her sayıyı 1 artırıyor. Hedef şifreyi çöz.',
    voiceText: 'Örnekte makine her sayıyı 1 artırıyor. Hedef şifreyi çöz.',
    legend,
    machineExample: { symbols: exampleSymbols, digits: exampleDigits },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Hedef sembollerin sözlük karşılığı ${baseTarget.join(' ')}. Her sayıyı 1 artırınca ${correctDigits.join(' ')} olur.`,
  };
}

// SEVİYE 5: Usta Kriptograf (Karışık satırdan YENİ hedef çözme — hem S->N hem N->S + Çift Kural/Dönüşüm)
function makeLevel5Question(grade, theme, roundIdx, optionsCount, random = Math.random) {
  const cycle = roundIdx % 4;
  if (cycle === 2 && grade >= 3) {
    return makeReverseMachineQuestion(grade, theme, roundIdx, optionsCount, random);
  }
  if (cycle === 2 && grade === 2) {
    return makeSwapEndsQuestion(grade, theme, optionsCount, random);
  }
  if (cycle === 3) {
    return makeLevel4Question(grade, theme, roundIdx, optionsCount, random);
  }

  const mirrorCols = roundIdx % 2 === 1;
  const pack = buildUniqueShuffledMatrix(grade, theme, mirrorCols, false, random);
  const seqLen = pack.rowObjects[0].symbols.length;

  const existingKeys = new Set(pack.rowObjects.map((r) => r.symbols.join('|')));
  let targetSymbols = shuffle(pack.symbols, random).slice(0, seqLen);
  for (let g = 0; g < 25; g += 1) {
    if (!existingKeys.has(targetSymbols.join('|'))) break;
    targetSymbols = shuffle(pack.symbols, random).slice(0, seqLen);
  }

  const targetDigits = targetSymbols.map((s) => pack.mapSymToNum[s]);
  const reverseAsk = cycle === 1;

  if (!reverseAsk) {
    const { options, correctOptionId } = buildDigitOptions(
      targetDigits,
      pack.digits,
      optionsCount,
      [[...targetDigits].reverse(), swapIndices(targetDigits, 0, seqLen - 1)],
      random
    );

    return {
      signature: `L5_NEW_S2N|${theme.name}|${mirrorCols}|${targetDigits.join('')}`,
      variant: 'shuffled_new_s2n',
      visualCue: 'shuffled',
      promptText: 'Karışık tablodan tüm sembolleri çöz, ardından alttaki YENİ dizinin şifresini bul!',
      voiceText: 'Karışık tablodan sembolleri çöz ve alttaki yeni dizinin şifresini bul.',
      symbolRows: pack.rowObjects.map((r) => r.symbols),
      shuffledCodes: pack.shuffledCodes,
      highlightRowIndex: -1,
      target: { type: 'symbols', values: targetSymbols },
      options,
      correctOptionId,
      explanation: `${pack.anchorColLabel.charAt(0).toUpperCase() + pack.anchorColLabel.slice(1)} tekrar eden ${pack.anchorSymbol}=${pack.anchorDigit} ipucundan tüm semboller bulunur: ${targetSymbols
        .map((s, i) => `${s}=${targetDigits[i]}`)
        .join(', ')} → ${targetDigits.join(' ')}.`,
    };
  }

  const { options, correctOptionId } = buildSymbolOptions(
    targetSymbols,
    pack.symbols,
    optionsCount,
    [[...targetSymbols].reverse(), swapIndices(targetSymbols, 0, seqLen - 1)],
    random
  );

  return {
    signature: `L5_NEW_N2S|${theme.name}|${mirrorCols}|${targetDigits.join('')}`,
    variant: 'shuffled_new_n2s',
    visualCue: 'shuffled',
    promptText: 'Karışık tablodan sembolleri çöz, ardından verilen sayı kodunun sembol dizisini bul!',
    voiceText: 'Karışık tablodan sembolleri çöz ve verilen sayı kodunun sembol dizisini bul.',
    symbolRows: pack.rowObjects.map((r) => r.symbols),
    shuffledCodes: pack.shuffledCodes,
    highlightRowIndex: -1,
    target: { type: 'digits', values: targetDigits },
    options,
    correctOptionId,
    explanation: `${pack.anchorColLabel.charAt(0).toUpperCase() + pack.anchorColLabel.slice(1)} tekrar eden ${pack.anchorSymbol}=${pack.anchorDigit} ipucundan tüm semboller bulunur: ${targetDigits
      .map((d, i) => `${d}=${targetSymbols[i]}`)
      .join(', ')}.`,
  };
}

function makeQuestionForLevel(level, grade, theme, roundIndex, optionsCount, random = Math.random) {
  if (grade === 1) {
    if (level === 1) return makeLevel1Question(1, theme, roundIndex, optionsCount, random);
    if (level === 2) return makeLevel2Question(1, theme, roundIndex, optionsCount, random);
    // 1. Sınıf Seviye 3: 3x3 mini karışık tablo + örnek satır karması (gerçek kademeli ilerleme)
    if (level === 3) {
      return roundIndex % 3 === 2
        ? makeLevel2Question(1, theme, roundIndex, optionsCount, random)
        : makeLevel3Question(1, theme, roundIndex, optionsCount, true, random);
    }
    if (level === 4) {
      return roundIndex % 3 === 2
        ? makeLevel3Question(1, theme, roundIndex, optionsCount, true, random)
        : makeGradeOneReverseQuestion(theme, optionsCount, random);
    }
    // 1. Sınıf Seviye 5: +1 makinesi ağırlıklı, tekdüzelik önleyici görsel ters okuma karması
    return roundIndex % 3 === 2
      ? makeGradeOneReverseQuestion(theme, optionsCount, random)
      : makeGradeOneMachineQuestion(theme, optionsCount, random);
  }

  if (level === 1) return makeLevel1Question(grade, theme, roundIndex, optionsCount, random);
  if (level === 2) return makeLevel2Question(grade, theme, roundIndex, optionsCount, random);
  if (level === 3) return makeLevel3Question(grade, theme, roundIndex, optionsCount, false, random);
  if (level === 4) return makeLevel4Question(grade, theme, roundIndex, optionsCount, random);
  return makeLevel5Question(grade, theme, roundIndex, optionsCount, random);
}

// Sonsuz döngüye karşı deterministik güvenli yedek soru (en kötü durumda dahi kusursuz soru üretir)
function buildSafeFallbackCipherQuestion(grade, level, theme, index, optionsCount, random = Math.random) {
  const seqLen = grade === 4 ? 5 : grade === 3 ? 4 : 3;
  const legendSize = Math.min(theme.items.length, seqLen + 1);
  const symbols = theme.items.slice(0, legendSize);
  const digits = Array.from({ length: legendSize }, (_, i) => ((i + index) % 9) + 1);
  const uniqueDigits = [...new Set(digits)];
  while (uniqueDigits.length < legendSize) {
    for (let d = 1; d <= 9 && uniqueDigits.length < legendSize; d += 1) {
      if (!uniqueDigits.includes(d)) uniqueDigits.push(d);
    }
  }
  const targetSymbols = symbols.slice(0, seqLen);
  const targetDigits = uniqueDigits.slice(0, seqLen);
  const legend = symbols.map((s, i) => ({ symbol: s, digit: uniqueDigits[i] }));
  const { options, correctOptionId } = buildDigitOptions(targetDigits, uniqueDigits, optionsCount, [], random);

  return {
    signature: `FALLBACK|${grade}|${level}|${index}|${targetDigits.join('')}`,
    variant: 'legend_s2n',
    visualCue: 'legend',
    promptText: 'Şifre sözlüğüne bakarak hedef sembollerin sayı kodunu bul.',
    voiceText: 'Şifre sözlüğüne bakarak sembollerin sayı kodunu bul.',
    legend,
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Sözlükten sırayla okursak: ${targetSymbols
      .map((s, i) => `${s}=${targetDigits[i]}`)
      .join(', ')} → kod ${targetDigits.join(' ')} olur.`,
  };
}

export function generateCipherTour(grade = 1, level = 1, count = 10, random = Math.random) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedLevel = Math.min(5, Math.max(1, Number(level) || 1));
  const optionsCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  const questions = [];
  const usedSignatures = new Set();
  const themeOrder = shuffle(SYMBOL_THEMES, random);
  let lastVariant = null;

  for (let i = 0; i < count; i += 1) {
    const theme = themeOrder[i % themeOrder.length];
    let chosen = null;

    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
      const candidate = makeQuestionForLevel(
        normalizedLevel,
        normalizedGrade,
        theme,
        i + attempt,
        optionsCount,
        random
      );

      if (!validateCipherQuestion(candidate, optionsCount)) {
        continue;
      }
      if (usedSignatures.has(candidate.signature)) {
        continue;
      }
      // İlk 12 denemede art arda aynı alt-kalıbın gelmesini önle (çeşitlilik garantisi)
      if (attempt < 12 && lastVariant && candidate.variant === lastVariant && normalizedLevel !== 3) {
        continue;
      }

      usedSignatures.add(candidate.signature);
      chosen = candidate;
      break;
    }

    if (!chosen) {
      chosen = buildSafeFallbackCipherQuestion(
        normalizedGrade,
        normalizedLevel,
        theme,
        i,
        optionsCount,
        random
      );
    }

    lastVariant = chosen.variant;

    questions.push({
      ...chosen,
      id: `cip_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      category: 'cipher',
      grade: normalizedGrade,
      level: normalizedLevel,
      difficulty: normalizedLevel,
    });
  }

  return questions;
}