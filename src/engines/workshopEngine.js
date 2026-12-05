function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function expandWeightedItems(counts) {
  const items = [];
  for (const [token, qty] of Object.entries(counts)) {
    for (let i = 0; i < qty; i += 1) items.push(token);
  }
  return items;
}

function makeSymbolicBalanceRound(grade, level, roundIndex) {
  // Seviye 1: temel görsel ağırlık karşılaştırması (tek tip top)
  if (level === 1 && grade <= 2) {
    const left = 3 + ((roundIndex + grade) % 5);
    const right = 3 + ((roundIndex * 2 + 1) % 5);
    const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
    return {
      left,
      right,
      answer,
      rules: [],
      leftItems: Array(left).fill('circle'),
      rightItems: Array(right).fill('circle'),
      hint: `Solda ${left} kırmızı top, sağda ${right} kırmızı top var. Fazla olan taraf daha ağırdır.`,
    };
  }

  // Seviye 2-3: Tek sembolik ağırlık kuralı (1 Kare = 2 veya 3 Daire)
  if (level <= 3) {
    const sqWeight = level === 2 ? 2 : 3;
    const leftSq = 1 + ((roundIndex + level) % 2);
    const leftCir = 1 + (roundIndex % 3);
    const rightSq = (roundIndex + 1) % 2;
    const rightCir = 2 + ((roundIndex + grade) % 4);
    const left = leftSq * sqWeight + leftCir;
    const right = rightSq * sqWeight + rightCir;
    const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
    return {
      left,
      right,
      answer,
      rules: [{ heavy: 'square', light: 'circle', ratio: sqWeight }],
      leftItems: expandWeightedItems({ square: leftSq, circle: leftCir }),
      rightItems: expandWeightedItems({ square: rightSq, circle: rightCir }),
      hint: `1 Mavi Kare = ${sqWeight} Kırmızı Daire. Sol taraf toplam ${left}, sağ taraf toplam ${right} birim ağırlığındadır.`,
    };
  }

  // Seviye 4-5: İki sembolik ağırlık kuralı (1 Kare = 2 Daire, 1 Yıldız = 3 veya 4 Daire)
  const sqWeight = 2;
  const starWeight = level === 5 ? 4 : 3;
  const leftStar = 1 + (roundIndex % 2);
  const leftSq = (roundIndex + 1) % 2;
  const leftCir = 1 + ((roundIndex + grade) % 2);
  const rightStar = roundIndex % 2;
  const rightSq = 1 + ((roundIndex + level) % 2);
  const rightCir = 1 + ((roundIndex * 2) % 3);

  const left = leftStar * starWeight + leftSq * sqWeight + leftCir;
  const right = rightStar * starWeight + rightSq * sqWeight + rightCir;
  const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
  return {
    left,
    right,
    answer,
    rules: [
      { heavy: 'square', light: 'circle', ratio: sqWeight },
      { heavy: 'star', light: 'circle', ratio: starWeight },
    ],
    leftItems: expandWeightedItems({ star: leftStar, square: leftSq, circle: leftCir }),
    rightItems: expandWeightedItems({ star: rightStar, square: rightSq, circle: rightCir }),
    hint: `1 Kare = ${sqWeight} Daire ve 1 Yıldız = ${starWeight} Daire. Dönüştürünce Sol = ${left}, Sağ = ${right} birim olur.`,
  };
}

const AUDITORY_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'K', 'M'];
const MELODY_SCALE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'C5'];

function makeAuditoryMemoryRound(grade, level, roundIndex) {
  const normalizedGrade = Math.max(1, Math.min(4, Number(grade) || 1));
  const normalizedLevel = Math.max(1, Math.min(5, Number(level) || 1));

  if (normalizedLevel === 5) {
    // WISC-IV Harf-Sayı Dizilimi: karışık okunan rakam ve harfleri önce rakamlar (küçükten büyüğe), sonra harfler (alfabetik)
    const digitCount = normalizedGrade >= 3 ? 3 : 2;
    const letterCount = normalizedGrade >= 2 ? 2 : 2;
    const digits = shuffle(['1', '2', '3', '4', '5', '6', '7', '8', '9']).slice(0, digitCount);
    const letters = shuffle(AUDITORY_LETTERS).slice(0, letterCount);
    const spokenItems = [];
    const maxPairs = Math.max(digits.length, letters.length);
    for (let i = 0; i < maxPairs; i += 1) {
      if ((i + roundIndex) % 2 === 0) {
        if (letters[i]) spokenItems.push(letters[i]);
        if (digits[i]) spokenItems.push(digits[i]);
      } else {
        if (digits[i]) spokenItems.push(digits[i]);
        if (letters[i]) spokenItems.push(letters[i]);
      }
    }
    const sortedDigits = [...digits].sort((a, b) => Number(a) - Number(b));
    const sortedLetters = [...letters].sort((a, b) => a.localeCompare(b, 'tr'));
    const expectedAnswer = `${sortedDigits.join('')}${sortedLetters.join('')}`;
    return {
      mode: 'letter_number',
      spokenItems,
      spokenText: spokenItems.join(', '),
      expectedAnswer,
      maxReplays: 2,
      titleBadge: 'WISC-IV HARF–SAYI DİZİLİMİ',
      instruction: 'Duyduğun karışık dizide önce RAKAMLARI küçükten büyüğe, sonra HARFLERİ alfabetik sırayla yaz.',
      hint: `Duyulan dizi: ${spokenItems.join(' - ')}. Önce küçükten büyüğe rakamlar (${sortedDigits.join('')}), sonra alfabetik harfler (${sortedLetters.join('')}) → ${expectedAnswer}.`,
    };
  }

  const isBackward = normalizedLevel >= 3;
  const count = isBackward
    ? Math.min(6, (normalizedGrade === 1 ? 2 : normalizedGrade === 2 ? 3 : 3) + (normalizedLevel - 2))
    : Math.min(6, (normalizedGrade === 1 ? 2 : normalizedGrade === 2 ? 3 : 4) + normalizedLevel - 1);

  const digits = [];
  const pool = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  for (let i = 0; i < count; i += 1) {
    const prev = digits[digits.length - 1];
    const candidates = pool.filter((d) => d !== prev);
    const picked = candidates[(Math.floor(Math.random() * candidates.length) + roundIndex + i) % candidates.length];
    digits.push(picked);
  }
  const expectedAnswer = isBackward ? [...digits].reverse().join('') : digits.join('');

  return {
    mode: isBackward ? 'backward_digits' : 'forward_digits',
    spokenItems: digits,
    spokenText: digits.join(', '),
    expectedAnswer,
    maxReplays: isBackward ? 2 : 3,
    titleBadge: isBackward ? 'İŞİTSEL GERİ SAYI DİZİSİ (TERSTEN)' : 'İŞİTSEL DÜZ SAYI DİZİSİ',
    instruction: isBackward
      ? 'Sesi dikkatle dinle ve duyduğun sayıları SONDAN BAŞA (tersten) yaz.'
      : 'Sesi dikkatle dinle ve duyduğun sayıları AYNI SIRAYLA yaz.',
    hint: isBackward
      ? `Duyulan dizi: ${digits.join(' - ')}. Tersten yazılışı: ${expectedAnswer}.`
      : `Duyulan dizi: ${digits.join(' - ')}. Doğru cevap: ${expectedAnswer}.`,
  };
}

function makeMelodyEarRound(grade, level, roundIndex) {
  const normalizedLevel = Math.max(1, Math.min(5, Number(level) || 1));

  if (normalizedLevel <= 2) {
    // İki 4 notalı ezgi: Aynı mı, Farklı mı?
    const length = normalizedLevel === 1 && grade === 1 ? 3 : 4;
    const baseIndices = Array.from({ length }, (_, idx) => {
      const step = (roundIndex + idx * 2 + Math.floor(Math.random() * 4)) % MELODY_SCALE.length;
      return step;
    });
    const isSame = (roundIndex + Math.floor(Math.random() * 2)) % 2 === 0;
    const secondIndices = [...baseIndices];
    if (!isSame) {
      const changePos = Math.min(length - 1, 1 + (roundIndex % (length - 1)));
      const current = secondIndices[changePos];
      secondIndices[changePos] = current <= 3 ? current + 2 : current - 2;
    }
    const phraseA = baseIndices.map((idx) => MELODY_SCALE[idx]);
    const phraseB = secondIndices.map((idx) => MELODY_SCALE[idx]);
    return {
      mode: 'same_or_diff',
      phraseA,
      phraseB,
      answer: isSame ? 'same' : 'different',
      options: [
        { id: 'same', label: 'Aynı Ezgi' },
        { id: 'different', label: 'Farklı Ezgi' },
      ],
      instruction: 'İki ezgiyi sırayla dinle. İkinci ezgi ilkiyle tamamen aynı mı, yoksa farklı mı?',
      hint: isSame
        ? 'İki ezgi de birebir aynı notalardan oluşuyordu.'
        : 'İkinci ezgide notalardan biri daha ince veya daha kalın çalındı; iki ezgi farklıydı.',
    };
  }

  if (normalizedLevel <= 4) {
    // Ezgi Yönü / Kontur: Yükselen, Alçalan, Dalgalı
    const contours = ['up', 'down', 'wave'];
    const contour = contours[(roundIndex + normalizedLevel + Math.floor(Math.random() * 3)) % contours.length];
    let indices;
    if (contour === 'up') {
      const start = roundIndex % 2;
      indices = [start, start + 2, start + 4, Math.min(MELODY_SCALE.length - 1, start + 5)];
    } else if (contour === 'down') {
      const start = MELODY_SCALE.length - 1 - (roundIndex % 2);
      indices = [start, start - 2, start - 3, Math.max(0, start - 5)];
    } else {
      indices = roundIndex % 2 === 0 ? [1, 4, 6, 2] : [5, 2, 0, 4];
    }
    const phraseA = indices.map((idx) => MELODY_SCALE[idx]);
    const labels = { up: 'Yükselen (İnceliyor)', down: 'Alçalan (Kalınlaşıyor)', wave: 'Dalgalı (İnip Çıkıyor)' };
    return {
      mode: 'contour',
      phraseA,
      phraseB: null,
      answer: contour,
      options: [
        { id: 'up', label: '📈 Yükselen (İnceliyor)' },
        { id: 'down', label: '📉 Alçalan (Kalınlaşıyor)' },
        { id: 'wave', label: '〰️ Dalgalı (İnip Çıkıyor)' },
      ],
      instruction: 'Ezgiyi dinle. Notalar giderek yükseliyor mu, alçalıyor mu, yoksa dalgalı mı ilerliyor?',
      hint: `Bu ezginin yönü: ${labels[contour]}.`,
    };
  }

  // Seviye 5: Hangi nota değişti? (Aynı / 2. / 3. / 4. nota)
  const baseIndices = [0, 2, 4, 3].map((base, idx) => (base + roundIndex + (idx % 2)) % MELODY_SCALE.length);
  const modes = ['same', '2', '3', '4'];
  const answer = modes[(roundIndex + Math.floor(Math.random() * 4)) % modes.length];
  const secondIndices = [...baseIndices];
  if (answer !== 'same') {
    const pos = Number(answer) - 1;
    const current = secondIndices[pos];
    secondIndices[pos] = current <= 3 ? current + 2 : current - 2;
  }
  const phraseA = baseIndices.map((idx) => MELODY_SCALE[idx]);
  const phraseB = secondIndices.map((idx) => MELODY_SCALE[idx]);
  return {
    mode: 'which_changed',
    phraseA,
    phraseB,
    answer,
    options: [
      { id: 'same', label: 'Hiçbiri (Aynı)' },
      { id: '2', label: '2. Nota Değişti' },
      { id: '3', label: '3. Nota Değişti' },
      { id: '4', label: '4. Nota Değişti' },
    ],
    instruction: 'İki ezgiyi dikkatle karşılaştır. İkinci ezgide kaçıncı nota değişti?',
    hint: answer === 'same'
      ? 'İki ezgi tamamen aynıydı, hiçbir nota değişmedi.'
      : `İkinci ezgide yalnızca ${answer}. nota farklı tonda çalındı.`,
  };
}

export function makeWorkshopRound(gameId, grade, level, roundIndex) {
  const size = level <= 2 ? 3 : 4;

  if (gameId === 'rotate_look') {
    const marked = shuffle(Array.from({ length: size * size }, (_, i) => i))
      .slice(0, Math.min(size * size - 1, 2 + level));
    const answer = marked.map((index) => {
      const row = Math.floor(index / size);
      const col = index % size;
      return col * size + (size - 1 - row);
    });
    return {
      size,
      marked,
      answer,
      hint: 'Sağa dönüşte satır ve sütun yer değiştirir: sol üst köşe sağ üst köşeye gelir.',
    };
  }

  if (gameId === 'constellation') {
    const count = Math.min(size * size - 1, grade >= 3 ? 4 + level : 3 + level);
    return {
      size,
      sequence: shuffle(Array.from({ length: size * size }, (_, i) => i)).slice(0, count),
      hint: 'Yıldızların yanma sırasını 1’den itibaren zihninde tut.',
    };
  }

  if (gameId === 'memory_wheel') {
    const count = Math.min(
      grade === 1 ? 2 + level : grade === 2 ? 3 + level : grade === 3 ? 4 + level : 5 + level,
      grade === 1 ? 5 : grade === 2 ? 6 : grade === 3 ? 7 : 8
    );
    const reverse = grade >= 2 && level >= 3 && roundIndex % 2 === 1;
    const seed = Math.floor(Math.random() * 9);
    const numbers = Array.from(
      { length: count },
      (_, i) => ((seed + roundIndex * 2 + i * 3 + level * 2) % 9) + 1
    );
    return {
      numbers,
      reverse,
      hint: reverse
        ? `Dikkat! Bu turda ${count} sayıyı SONDAN BAŞA (tersten) yazmalısın.`
        : `${count} sayıyı soldan sağa aynı sırayla yaz.`,
    };
  }

  if (gameId === 'balance_scale') {
    return makeSymbolicBalanceRound(grade, level, roundIndex);
  }

  if (gameId === 'auditory_memory') {
    return makeAuditoryMemoryRound(grade, level, roundIndex);
  }

  if (gameId === 'melody_ear') {
    return makeMelodyEarRound(grade, level, roundIndex);
  }

  const tones = ['A', 'B', 'C', 'D'];
  const sequenceLength = 3 + level;
  return {
    size,
    sequence: Array.from({ length: sequenceLength }, (_, i) =>
      tones[(roundIndex + i * (level % 2 ? 1 : 2)) % tones.length]
    ),
    tones,
    hint: 'Her notayı yeniden çalmak için önceki sırayı izleyebilirsin.',
  };
}
