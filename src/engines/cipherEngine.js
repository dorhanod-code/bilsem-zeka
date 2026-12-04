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
    title: 'Seviye 4: Ters Şifre ve Makine Kuralı',
    desc: 'Tersten yazılan kodları veya sayı değiştiren şifre makinesinin kuralını keşfet.',
    badge: 'Kural Keşfi',
  },
  {
    level: 5,
    title: 'Seviye 5: Usta Kriptograf',
    desc: 'Karışık ipuçlarından tüm sembolleri çözüp yepyeni bir hedef diziyi şifrele.',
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDigits(count, min = 1, max = 9) {
  const pool = [];
  for (let d = min; d <= max; d += 1) pool.push(d);
  return shuffle(pool).slice(0, count);
}

function swapIndices(arr, i, j) {
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function buildDigitOptions(correctDigits, poolDigits, optionsCount) {
  const correctKey = correctDigits.join('-');
  const candidates = [];
  const used = new Set([correctKey]);

  const tryAdd = (arr) => {
    const key = arr.join('-');
    if (!used.has(key)) {
      used.add(key);
      candidates.push(arr);
    }
  };

  tryAdd([...correctDigits].reverse());

  for (let i = 0; i < correctDigits.length - 1; i += 1) {
    tryAdd(swapIndices(correctDigits, i, i + 1));
  }

  tryAdd(swapIndices(correctDigits, 0, correctDigits.length - 1));

  const allExtras = shuffle([...new Set([...poolDigits, 1, 2, 3, 4, 5, 6, 7, 8, 9])]);
  for (let pos = 0; pos < correctDigits.length; pos += 1) {
    for (const d of allExtras) {
      if (d !== correctDigits[pos]) {
        const copy = [...correctDigits];
        copy[pos] = d;
        tryAdd(copy);
        if (candidates.length >= optionsCount + 2) break;
      }
    }
  }

  const chosenWrongs = shuffle(candidates).slice(0, optionsCount - 1);
  const rawList = shuffle([
    { values: correctDigits, isCorrect: true },
    ...chosenWrongs.map((values) => ({ values, isCorrect: false })),
  ]);

  let correctOptionId = 'A';
  const options = rawList.map((item, idx) => {
    const id = OPTION_LETTERS[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, type: 'digits', values: item.values };
  });

  return { options, correctOptionId };
}

function buildSymbolOptions(correctSymbols, poolSymbols, optionsCount) {
  const correctKey = correctSymbols.join('|');
  const candidates = [];
  const used = new Set([correctKey]);

  const tryAdd = (arr) => {
    const key = arr.join('|');
    if (!used.has(key)) {
      used.add(key);
      candidates.push(arr);
    }
  };

  tryAdd([...correctSymbols].reverse());
  for (let i = 0; i < correctSymbols.length - 1; i += 1) {
    tryAdd(swapIndices(correctSymbols, i, i + 1));
  }
  tryAdd(swapIndices(correctSymbols, 0, correctSymbols.length - 1));

  for (let pos = 0; pos < correctSymbols.length; pos += 1) {
    for (const sym of shuffle(poolSymbols)) {
      if (sym !== correctSymbols[pos]) {
        const copy = [...correctSymbols];
        copy[pos] = sym;
        tryAdd(copy);
        if (candidates.length >= optionsCount + 2) break;
      }
    }
  }

  const chosenWrongs = shuffle(candidates).slice(0, optionsCount - 1);
  const rawList = shuffle([
    { values: correctSymbols, isCorrect: true },
    ...chosenWrongs.map((values) => ({ values, isCorrect: false })),
  ]);

  let correctOptionId = 'A';
  const options = rawList.map((item, idx) => {
    const id = OPTION_LETTERS[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, type: 'symbols', values: item.values };
  });

  return { options, correctOptionId };
}

// SEVİYE 1: Şifre Sözlüğü (Sembol -> Sayı ve Sayı -> Sembol)
function makeLevel1Question(grade, theme, roundIdx, optionsCount) {
  const seqLen = grade === 4 ? 5 : grade === 3 ? 4 : 3;
  const legendSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;
  const symbols = shuffle(theme.items).slice(0, legendSize);
  const digits = pickDigits(legendSize);

  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  const targetSymbols = shuffle(symbols).slice(0, seqLen);
  const targetDigits = targetSymbols.map((s) => mapSymToNum[s]);
  const reverseAsk = roundIdx % 2 === 1;

  const legend = symbols.map((s, i) => ({ symbol: s, digit: digits[i] }));

  if (!reverseAsk) {
    const { options, correctOptionId } = buildDigitOptions(targetDigits, digits, optionsCount);
    return {
      signature: `L1_S2N|${theme.name}|${targetDigits.join('')}`,
      variant: 'legend',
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

  const { options, correctOptionId } = buildSymbolOptions(targetSymbols, symbols, optionsCount);
  return {
    signature: `L1_N2S|${theme.name}|${targetDigits.join('')}`,
    variant: 'legend',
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
function makeLevel2Question(grade, theme, roundIdx, optionsCount) {
  const seqLen = grade === 4 ? 5 : grade >= 2 ? 4 : 3;
  const poolSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;
  const symbols = shuffle(theme.items).slice(0, poolSize);
  const digits = pickDigits(poolSize);

  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  const row1Syms = symbols.slice(0, seqLen);
  const row2Syms = [...symbols.slice(1, seqLen), symbols[poolSize - 1]];
  const row3Syms = [symbols[poolSize - 1], symbols[0], ...symbols.slice(2, seqLen)];

  const clueRows = shuffle([row1Syms, row2Syms, row3Syms]).map((syms) => ({
    symbols: syms,
    digits: syms.map((s) => mapSymToNum[s]),
  }));

  const clueKeys = new Set(clueRows.map((r) => r.symbols.join('|')));
  let targetSymbols = shuffle(symbols).slice(0, seqLen);
  for (let guard = 0; guard < 20; guard += 1) {
    if (!clueKeys.has(targetSymbols.join('|'))) break;
    targetSymbols = shuffle(symbols).slice(0, seqLen);
  }
  const targetDigits = targetSymbols.map((s) => mapSymToNum[s]);
  const reverseAsk = roundIdx % 3 === 2;

  if (!reverseAsk) {
    const { options, correctOptionId } = buildDigitOptions(targetDigits, digits, optionsCount);
    return {
      signature: `L2_S2N|${theme.name}|${targetDigits.join('')}`,
      variant: 'clue_rows',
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

  const { options, correctOptionId } = buildSymbolOptions(targetSymbols, symbols, optionsCount);
  return {
    signature: `L2_N2S|${theme.name}|${targetDigits.join('')}`,
    variant: 'clue_rows',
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

// Matematiksel olarak %100 tek çözümlü karışık satır üretici (Seviye 3 ve 5)
function buildUniqueShuffledMatrix(grade, theme, mirrorCols = false) {
  const poolSize = grade === 4 ? 6 : grade === 3 ? 5 : 4;
  const symbols = shuffle(theme.items).slice(0, poolSize);
  const digits = pickDigits(poolSize);
  const [A, B, C, D, E, F] = symbols;
  const mapSymToNum = {};
  symbols.forEach((s, i) => {
    mapSymToNum[s] = digits[i];
  });

  let rows =
    grade === 4
      ? [
          [A, B, C, E, F],
          [A, C, D, B, F],
          [B, D, C, E, A],
          [D, A, B, C, E],
        ]
      : grade === 3
      ? [
          [A, B, C, E],
          [A, C, D, B],
          [B, D, C, E],
          [D, A, B, C],
        ]
      : [
          [A, B, C],
          [A, C, D],
          [B, D, C],
          [D, A, B],
        ];

  if (mirrorCols) {
    rows = rows.map((r) => [...r].reverse());
  }

  const rowObjects = shuffle(
    rows.map((syms) => ({
      symbols: syms,
      digits: syms.map((s) => mapSymToNum[s]),
    }))
  );

  let shuffledCodes = shuffle(rowObjects.map((r) => r.digits));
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
function makeLevel3Question(grade, theme, roundIdx, optionsCount) {
  const mirrorCols = roundIdx % 2 === 1;
  const pack = buildUniqueShuffledMatrix(grade, theme, mirrorCols);
  const targetIdx = roundIdx % pack.rowObjects.length;
  const targetRow = pack.rowObjects[targetIdx];

  const existingKeys = new Set(pack.rowObjects.map((r) => r.digits.join('-')));
  const rawWrongs = pack.rowObjects
    .filter((_, i) => i !== targetIdx)
    .map((r) => r.digits);

  if (optionsCount > 4) {
    const candidates = [
      swapIndices(targetRow.digits, 0, targetRow.digits.length - 1),
      swapIndices(targetRow.digits, 0, 1),
      [...targetRow.digits].reverse(),
    ];
    const extra = candidates.find((c) => !existingKeys.has(c.join('-')));
    if (extra) {
      rawWrongs.push(extra);
    } else {
      const fallback = [...targetRow.digits];
      const otherDigit = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((d) => d !== fallback[0]);
      fallback[0] = otherDigit;
      rawWrongs.push(fallback);
    }
  }

  const rawList = shuffle([
    { values: targetRow.digits, isCorrect: true },
    ...rawWrongs.slice(0, optionsCount - 1).map((values) => ({ values, isCorrect: false })),
  ]);

  let correctOptionId = 'A';
  const options = rawList.map((item, idx) => {
    const id = OPTION_LETTERS[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, type: 'digits', values: item.values };
  });

  return {
    signature: `L3_SHUF|${theme.name}|${mirrorCols}|${targetRow.digits.join('')}`,
    variant: 'shuffled_match',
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

// SEVİYE 4: Ters Kodlama ve Şifre Makinesi (+1 / +2 / -1 / -2)
function makeLevel4Question(grade, theme, roundIdx, optionsCount) {
  const seqLen = grade === 4 ? 5 : grade >= 2 ? 4 : 3;
  const poolSize = grade === 4 ? 6 : grade >= 2 ? 5 : 4;
  const symbols = shuffle(theme.items).slice(0, poolSize);

  // Alt tür A: Tersten yazılan şifre
  if (roundIdx % 2 === 0) {
    const digits = pickDigits(poolSize);
    const mapSymToNum = {};
    symbols.forEach((s, i) => {
      mapSymToNum[s] = digits[i];
    });

    const row1 = symbols.slice(0, seqLen);
    const row2 = [...symbols.slice(1, seqLen), symbols[poolSize - 1]];
    const row3 = [symbols[poolSize - 1], symbols[0], ...symbols.slice(2, seqLen)];

    const clueRows = shuffle([row1, row2, row3]).map((syms) => ({
      symbols: syms,
      digits: syms.map((s) => mapSymToNum[s]).reverse(),
    }));

    const clueKeys = new Set(clueRows.map((r) => r.symbols.join('|')));
    let targetSymbols = shuffle(symbols).slice(0, seqLen);
    for (let g = 0; g < 20; g += 1) {
      if (!clueKeys.has(targetSymbols.join('|'))) break;
      targetSymbols = shuffle(symbols).slice(0, seqLen);
    }

    const forwardDigits = targetSymbols.map((s) => mapSymToNum[s]);
    const correctDigits = [...forwardDigits].reverse();
    const { options, correctOptionId } = buildDigitOptions(correctDigits, digits, optionsCount);

    return {
      signature: `L4_REV|${theme.name}|${correctDigits.join('')}`,
      variant: 'clue_rows',
      ruleHint: 'İpucu: Şifrelerin yazılış yönüne (baştan / sondan) dikkat et!',
      promptText: 'Örnek satırlardaki gizli yön kuralını keşfet ve yeni dizinin şifresini bul.',
      voiceText: 'Örnek satırlardaki gizli yön kuralını keşfet ve yeni dizinin şifresini bul.',
      clueRows,
      target: { type: 'symbols', values: targetSymbols },
      options,
      correctOptionId,
      explanation: `Bu şifrelemede rakamlar TERSTEN yazılıyor! Normal sırası ${forwardDigits.join(' ')}, ters yazılışı ${correctDigits.join(' ')} olur.`,
    };
  }

  // Alt tür B: Şifre Makinesi (+1, +2 veya 3-4. sınıfta -1, -2)
  const allowedShifts = grade >= 3 ? [1, 2, -1, -2] : [1, 2];
  const shift = allowedShifts[roundIdx % allowedShifts.length];
  const minD = shift < 0 ? 1 - shift : 1;
  const maxD = shift > 0 ? 9 - shift : 9;
  const baseDigits = pickDigits(poolSize, minD, maxD);

  const mapBase = {};
  symbols.forEach((s, i) => {
    mapBase[s] = baseDigits[i];
  });

  const legend = symbols.map((s, i) => ({ symbol: s, digit: baseDigits[i] }));
  const exampleSyms = symbols.slice(0, seqLen);
  const exampleOut = exampleSyms.map((s) => mapBase[s] + shift);

  let targetSymbols = shuffle(symbols).slice(0, seqLen);
  if (targetSymbols.join('|') === exampleSyms.join('|')) {
    targetSymbols = [...targetSymbols].reverse();
  }
  const baseTarget = targetSymbols.map((s) => mapBase[s]);
  const correctDigits = baseTarget.map((d) => d + shift);
  const shiftedPool = baseDigits.map((d) => d + shift);
  const { options, correctOptionId } = buildDigitOptions(correctDigits, shiftedPool, optionsCount);

  const shiftWord = shift > 0 ? `${shift} fazlasını` : `${Math.abs(shift)} eksiğini`;

  return {
    signature: `L4_SHIFT|${theme.name}|${shift}|${correctDigits.join('')}`,
    variant: 'machine',
    promptText: 'Şifre makinesi sözlükteki sayıları bir kuralla değiştiriyor! Kuralı bul ve şifreyi çöz.',
    voiceText: 'Şifre makinesi sözlükteki sayıları değiştiriyor. Örneğe bakıp kuralı bul.',
    legend,
    machineExample: { symbols: exampleSyms, digits: exampleOut },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Şifre makinesi her rakamın ${shiftWord} yazıyor. Sözlük değeri ${baseTarget.join(' ')}, makine çıktısı ${correctDigits.join(' ')} olur.`,
  };
}

function makeGradeOneReverseQuestion(theme, optionsCount) {
  const symbols = shuffle(theme.items).slice(0, 4);
  const digits = pickDigits(symbols.length);
  const symbolDigits = new Map(symbols.map((symbol, index) => [symbol, digits[index]]));
  const targetSymbols = shuffle(symbols).slice(0, 3);
  const forwardDigits = targetSymbols.map((symbol) => symbolDigits.get(symbol));
  const correctDigits = [...forwardDigits].reverse();
  const { options, correctOptionId } = buildDigitOptions(correctDigits, digits, optionsCount);
  const legend = symbols.map((symbol, index) => ({ symbol, digit: digits[index] }));

  return {
    signature: `L4_G1_REV|${theme.name}|${correctDigits.join('')}`,
    variant: 'reverse_legend',
    promptText: 'Sözlükten sayıları bul ve hedef şifreyi sondan başa oku.',
    voiceText: 'Sözlükten sayıları bul ve hedef şifreyi sondan başa oku.',
    legend,
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Sözlükteki sayıların normal sırası ${forwardDigits.join(' ')}; tersten okunuşu ${correctDigits.join(' ')} olur.`,
  };
}

function makeGradeOneMachineQuestion(theme, optionsCount) {
  const symbols = shuffle(theme.items).slice(0, 4);
  const baseDigits = pickDigits(symbols.length, 1, 8);
  const symbolDigits = new Map(symbols.map((symbol, index) => [symbol, baseDigits[index]]));
  const exampleSymbols = symbols.slice(0, 3);
  const exampleDigits = exampleSymbols.map((symbol) => symbolDigits.get(symbol) + 1);
  let targetSymbols = shuffle(symbols).slice(0, 3);
  if (targetSymbols.join('|') === exampleSymbols.join('|')) {
    targetSymbols = [...targetSymbols].reverse();
  }
  const correctDigits = targetSymbols.map((symbol) => symbolDigits.get(symbol) + 1);
  const { options, correctOptionId } = buildDigitOptions(
    correctDigits,
    baseDigits.map((digit) => digit + 1),
    optionsCount
  );
  const legend = symbols.map((symbol, index) => ({ symbol, digit: baseDigits[index] }));

  return {
    signature: `L5_G1_PLUS1|${theme.name}|${correctDigits.join('')}`,
    variant: 'single_step_machine',
    promptText: 'Örnekteki gibi makine her sayıyı 1 artırıyor. Hedef şifreyi çöz.',
    voiceText: 'Örnekte makine her sayıyı 1 artırıyor. Hedef şifreyi çöz.',
    legend,
    machineExample: { symbols: exampleSymbols, digits: exampleDigits },
    target: { type: 'symbols', values: targetSymbols },
    options,
    correctOptionId,
    explanation: `Hedef sembollerin sözlük karşılığı ${targetSymbols
      .map((symbol) => symbolDigits.get(symbol))
      .join(' ')}. Her sayıyı 1 artırınca ${correctDigits.join(' ')} olur.`,
  };
}

// SEVİYE 5: Usta Kriptograf (Karışık satırdan YENİ hedef çözme + Makine/Ters)
function makeLevel5Question(grade, theme, roundIdx, optionsCount) {
  if (roundIdx % 3 === 2) {
    return makeLevel4Question(grade, theme, roundIdx + 1, optionsCount);
  }

  const mirrorCols = roundIdx % 2 === 1;
  const pack = buildUniqueShuffledMatrix(grade, theme, mirrorCols);
  const seqLen = pack.rowObjects[0].symbols.length;

  const existingKeys = new Set(pack.rowObjects.map((r) => r.symbols.join('|')));
  let targetSymbols = shuffle(pack.symbols).slice(0, seqLen);
  for (let g = 0; g < 25; g += 1) {
    if (!existingKeys.has(targetSymbols.join('|'))) break;
    targetSymbols = shuffle(pack.symbols).slice(0, seqLen);
  }

  const targetDigits = targetSymbols.map((s) => pack.mapSymToNum[s]);
  const { options, correctOptionId } = buildDigitOptions(targetDigits, pack.digits, optionsCount);

  return {
    signature: `L5_NEW|${theme.name}|${mirrorCols}|${targetDigits.join('')}`,
    variant: 'shuffled_new',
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

function makeQuestionForLevel(level, grade, theme, roundIndex, optionsCount) {
  if (grade === 1 && level === 3) {
    return makeLevel2Question(grade, theme, roundIndex, optionsCount);
  }
  if (grade === 1 && level === 4) {
    return makeGradeOneReverseQuestion(theme, optionsCount);
  }
  if (grade === 1 && level === 5) {
    return makeGradeOneMachineQuestion(theme, optionsCount);
  }
  if (level === 1) return makeLevel1Question(grade, theme, roundIndex, optionsCount);
  if (level === 2) return makeLevel2Question(grade, theme, roundIndex, optionsCount);
  if (level === 3) return makeLevel3Question(grade, theme, roundIndex, optionsCount);
  if (level === 4) return makeLevel4Question(grade, theme, roundIndex, optionsCount);
  return makeLevel5Question(grade, theme, roundIndex, optionsCount);
}

export function generateCipherTour(grade = 1, level = 1, count = 10) {
  const optionsCount = GRADE_RULES[grade]?.optionsCount || 4;
  const questions = [];
  const usedSignatures = new Set();
  const themeOrder = shuffle(SYMBOL_THEMES);

  for (let i = 0; i < count; i += 1) {
    const theme = themeOrder[i % themeOrder.length];
    let chosen = null;

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const candidate = makeQuestionForLevel(level, grade, theme, i + attempt, optionsCount);

      if (!usedSignatures.has(candidate.signature)) {
        usedSignatures.add(candidate.signature);
        chosen = candidate;
        break;
      }
    }

    if (!chosen) {
      chosen = makeQuestionForLevel(level, grade, theme, i + 40, optionsCount);
    }

    questions.push({
      ...chosen,
      id: `cip_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      category: 'cipher',
      difficulty: level,
    });
  }

  return questions;
}