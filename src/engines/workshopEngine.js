export const AUDITORY_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'K', 'M'];
export const MELODY_SCALE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'C5'];
export const RHYTHM_TONES = ['A', 'B', 'C', 'D'];

export const WORKSHOP_LEVEL_INFO = {
  rotate_look: [
    { level: 1, title: 'Seviye 1: İlk Dönüş', desc: 'Küçük ızgarada işaretli kareleri zihninde 90° sağa döndür.', badge: '↻ 90° Sağa' },
    { level: 2, title: 'Seviye 2: Artan Kareler', desc: 'Daha fazla işaretli kareyi 90° sağa çevirip yeni yerlerini bul.', badge: '↻ 90° Sağa' },
    { level: 3, title: 'Seviye 3: Geniş Tablo', desc: 'Daha geniş ızgarada veya ters yönde zihinsel döndürme yap.', badge: '↻ / ↺ Yön' },
    { level: 4, title: 'Seviye 4: Çift Dönüş', desc: '180° ters çevirme ve farklı yönlerle konumu koru.', badge: '↻ 180° Ters' },
    { level: 5, title: 'Seviye 5: Uzamsal Usta', desc: 'Karışık döndürme açıları ve yüksek görsel yükle tam isabet.', badge: '90°/180°/270°' },
  ],
  constellation: [
    { level: 1, title: 'Seviye 1: İlk Yıldızlar', desc: 'Kısa yıldız sırasını gözünle takip et ve aynen dokun.', badge: 'Kısa Dizi' },
    { level: 2, title: 'Seviye 2: Parlayan İz', desc: 'Bir adım daha uzun yıldız rotasını sırayla hatırla.', badge: 'Sıralı Bellek' },
    { level: 3, title: 'Seviye 3: Gökyüzü Haritası', desc: 'Daha geniş gökyüzünde yanan yıldızların sırasını yakala.', badge: 'Geniş Alan' },
    { level: 4, title: 'Seviye 4: Uzun Rota', desc: 'Uzayan görsel-uzamsal sırayı şaşırmadan tamamla.', badge: 'Yüksek Dikkat' },
    { level: 5, title: 'Seviye 5: Takımyıldız Ustası', desc: 'En uzun yıldız zincirini tek seferde hatasız eşleştir.', badge: 'Usta Bellek' },
  ],
  memory_wheel: [
    { level: 1, title: 'Seviye 1: Hızlı Bakış', desc: 'Ekranda kısa süre görünen sayıları sırayla aklında tut.', badge: 'Düz Sıra' },
    { level: 2, title: 'Seviye 2: Uzayan Çark', desc: 'Daha fazla rakamı tek bakışta yakalayıp tuşla.', badge: 'Düz Sıra' },
    { level: 3, title: 'Seviye 3: Çift Yönlü Bellek', desc: 'Bazı turlarda sayıları sondan başa (tersten) hatırla.', badge: 'Düz / Ters' },
    { level: 4, title: 'Seviye 4: Tersine Çevir', desc: 'Çalışan belleğini zorlayan uzun dizileri çevirip yaz.', badge: 'Çalışan Bellek' },
    { level: 5, title: 'Seviye 5: Hafıza Şampiyonu', desc: 'En uzun sayı dizilerini yüksek hızda doğru sırala.', badge: 'Usta Çark' },
  ],
  balance_scale: [
    { level: 1, title: 'Seviye 1: Temel Terazi', desc: 'İki kefedeki ağırlıkları karşılaştırıp ağır tarafı bul.', badge: 'Karşılaştırma' },
    { level: 2, title: 'Seviye 2: Kare Kuralı', desc: '1 Mavi Kare kaç kırmızı daire eder? Dönüştürüp tart.', badge: '1 Kural' },
    { level: 3, title: 'Seviye 3: Akıllı Çeldirici', desc: 'Az sayıda ama ağır şekillere dikkat ederek dengeyi bul.', badge: 'Eşdeğerlik' },
    { level: 4, title: 'Seviye 4: Yıldız Ağırlığı', desc: 'İki farklı sembol kuralını birlikte uygulayıp tart.', badge: '2 Kural' },
    { level: 5, title: 'Seviye 5: Denge Ustası', desc: 'Çoklu sembol dönüşümleriyle tam denge veya farkı yakala.', badge: 'Çoklu Dönüşüm' },
  ],
  rhythm_repeat: [
    { level: 1, title: 'Seviye 1: İlk Ritim', desc: 'Kısa nota dizisini dinle ve aynı sırayla çal.', badge: '3-4 Nota' },
    { level: 2, title: 'Seviye 2: Melodik Adım', desc: 'Biraz daha uzun ezgi motifini kulakla takip et.', badge: '4-5 Nota' },
    { level: 3, title: 'Seviye 3: Ritim Akışı', desc: 'Farklı ton geçişlerini sırasını bozmadan tekrarla.', badge: 'Orta Dizi' },
    { level: 4, title: 'Seviye 4: Saf Kulak', desc: 'Uzayan ritim kalıplarını yalnızca işiterek hatırla.', badge: 'İşitsel Odak' },
    { level: 5, title: 'Seviye 5: Ritim Virtüözü', desc: 'En uzun müzik dizisini eksiksiz geri çal.', badge: 'Usta Ritim' },
  ],
  auditory_memory: [
    { level: 1, title: 'Seviye 1: Düz Dinleme', desc: 'Sesli okunan kısa sayı dizisini aynı sırayla gir.', badge: 'Düz Dizi' },
    { level: 2, title: 'Seviye 2: Uzun Dizi', desc: 'Bir basamak daha uzun işitsel diziyi hatırla.', badge: 'Düz Dizi' },
    { level: 3, title: 'Seviye 3: Tersten Hatırla', desc: 'Duyduğun sayıları zihninde çevirip sondan başa yaz.', badge: 'Ters Sıra' },
    { level: 4, title: 'Seviye 4: Derin İşitsel Bellek', desc: 'Uzayan dizileri tersten eksiksiz sırala.', badge: 'Ters Sıra' },
    { level: 5, title: 'Seviye 5: Harf–Sayı Sıralama', desc: 'WISC-IV formatı: önce küçükten büyüğe rakamlar, sonra alfabetik harfler.', badge: 'Harf + Sayı' },
  ],
  melody_ear: [
    { level: 1, title: 'Seviye 1: Aynı mı Farklı mı?', desc: 'İki kısa ezgiyi dinle; tamamen aynı mı yoksa farklı mı?', badge: 'Temel Ayrım' },
    { level: 2, title: 'Seviye 2: İnce Farkı Yakala', desc: 'Daha yakın nota değişimlerinde iki ezgiyi ayırt et.', badge: 'İnce Kulak' },
    { level: 3, title: 'Seviye 3: Ezgi Yönü', desc: 'Notalar yükseliyor mu, alçalıyor mu, yoksa dalgalı mı?', badge: 'Kontur' },
    { level: 4, title: 'Seviye 4: Müziksel Hareket', desc: 'Çeşitli yükselme, alçalma ve dalga motiflerini tanı.', badge: 'Kontur +' },
    { level: 5, title: 'Seviye 5: Hangi Nota Değişti?', desc: 'İki ezgiyi karşılaştır ve kaçıncı notanın değiştiğini bul.', badge: 'Tam Konum' },
  ],
};

const RECENT_SIGNATURES = new Map();
const MAX_RECENT_PER_GAME = 64;

function normalizeGrade(grade) {
  return Math.min(4, Math.max(1, Math.floor(Number(grade) || 1)));
}

function normalizeLevel(level) {
  return Math.min(5, Math.max(1, Math.floor(Number(level) || 1)));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRecentSet(gameId) {
  if (!RECENT_SIGNATURES.has(gameId)) {
    RECENT_SIGNATURES.set(gameId, new Set());
  }
  return RECENT_SIGNATURES.get(gameId);
}

function rememberSignature(gameId, sig) {
  const set = getRecentSet(gameId);
  if (set.size >= MAX_RECENT_PER_GAME) {
    const oldest = set.values().next().value;
    if (oldest !== undefined) set.delete(oldest);
  }
  set.add(sig);
}

function expandWeightedItems(counts) {
  const items = [];
  for (const [token, qty] of Object.entries(counts)) {
    for (let i = 0; i < qty; i += 1) items.push(token);
  }
  return items;
}

function sortedKey(arr) {
  return [...arr].sort((a, b) => a - b).join(',');
}

export function rotateGridIndex(index, size, angle = 90) {
  const row = Math.floor(index / size);
  const col = index % size;
  if (angle === 180) {
    return (size - 1 - row) * size + (size - 1 - col);
  }
  if (angle === 270) {
    return (size - 1 - col) * size + row;
  }
  // 90° saat yönünde (sağa)
  return col * size + (size - 1 - row);
}

function hasArithmeticRun3(nums) {
  for (let i = 2; i < nums.length; i += 1) {
    const d1 = nums[i - 1] - nums[i - 2];
    const d2 = nums[i] - nums[i - 1];
    if (d1 === d2) return true;
    // Mod-9 döngüsel artış kontrolü (eski +3 mod 9 hatasını da yakalar)
    const m1 = ((d1 % 9) + 9) % 9;
    const m2 = ((d2 % 9) + 9) % 9;
    if (m1 === m2) return true;
  }
  return false;
}

function computeBalanceWeight(items, rules) {
  const weights = { circle: 1, square: 2, star: 3 };
  (rules || []).forEach((r) => {
    weights[r.heavy] = r.ratio;
  });
  return items.reduce((sum, token) => sum + (weights[token] || 1), 0);
}

// ==========================================
// 1) DÖN BAK (rotate_look)
// ==========================================
function generateRotateLookCandidate(grade, level, roundIndex) {
  let size = 3;
  let count = 3;
  let angle = 90;

  if (grade === 1) {
    size = level === 5 ? 4 : 3;
    count = [2, 3, 3, 4, 4][level - 1];
    angle = 90;
  } else if (grade === 2) {
    size = level <= 2 ? 3 : 4;
    count = [3, 4, 4, 4, 5][level - 1];
    angle = level <= 3 ? 90 : level === 4 ? (roundIndex % 2 === 0 ? 90 : 180) : 180;
  } else {
    size = level === 1 ? 3 : 4;
    count = [3, 4, 5, 5, grade === 4 ? 6 : 5][level - 1];
    if (level <= 2) angle = 90;
    else if (level === 3) angle = roundIndex % 2 === 0 ? 90 : 270;
    else if (level === 4) angle = roundIndex % 2 === 0 ? 180 : 270;
    else angle = [90, 180, 270][(roundIndex + randInt(0, 2)) % 3];
  }

  const allCells = Array.from({ length: size * size }, (_, i) => i);
  const marked = shuffle(allCells).slice(0, count);
  const answer = marked.map((idx) => rotateGridIndex(idx, size, angle));

  const angleMeta =
    angle === 180
      ? {
          angleLabel: '180° Ters Çevir',
          prompt: 'İşaretli karelerin 180° ters çevrilmiş yeni yerlerini boya.',
          hint: '180° dönüşte tam karşı köşeye geçilir: sol üst köşe sağ alt köşeye, üst satır en alt satıra gider.',
        }
      : angle === 270
      ? {
          angleLabel: '90° Sola Döndür',
          prompt: 'İşaretli karelerin 90° sola (saat yönünün tersine) döndürülmüş yerlerini boya.',
          hint: '90° sola dönüşte üst kenar sol kenara gelir: sağ üst köşe sol üst köşeye geçer.',
        }
      : {
          angleLabel: '90° Sağa Döndür',
          prompt: 'İşaretli karelerin 90° sağa (saat yönünde) döndürülmüş yerlerini boya.',
          hint: '90° sağa dönüşte üst kenar sağ kenara gelir: sol üst köşe sağ üst köşeye geçer.',
        };

  return {
    size,
    angle,
    angleLabel: angleMeta.angleLabel,
    prompt: angleMeta.prompt,
    marked,
    answer,
    previewMs: grade === 1 ? 4200 : grade === 2 ? 3600 : 3000,
    hint: angleMeta.hint,
  };
}

// ==========================================
// 2) AKLIMDAKİ TAKIMYILDIZI (constellation)
// ==========================================
function generateConstellationCandidate(grade, level) {
  let size = 3;
  let count = 3;

  if (grade === 1) {
    size = 3;
    count = [2, 3, 3, 4, 5][level - 1];
  } else if (grade === 2) {
    size = level <= 2 ? 3 : 4;
    count = [3, 4, 4, 5, 6][level - 1];
  } else {
    size = level === 1 ? 3 : 4;
    count = [4, 5, 5, 6, grade === 4 ? 7 : 6][level - 1];
  }

  const sequence = shuffle(Array.from({ length: size * size }, (_, i) => i)).slice(0, count);
  return {
    size,
    sequence,
    stepMs: grade === 1 ? 950 : grade === 2 ? 820 : 680,
    hint: `Toplam ${count} yıldız sırayla yandı. İlk yanan yıldızdan başlayarak aynı sırayı takip et.`,
  };
}

// ==========================================
// 3) HAFIZA ÇARKI (memory_wheel)
// ==========================================
function generateMemoryWheelCandidate(grade, level, roundIndex) {
  let count = 3;
  let reverse = false;

  if (grade === 1) {
    if (level <= 2) {
      count = 3;
      reverse = false;
    } else if (level <= 4) {
      count = 4;
      reverse = false;
    } else {
      reverse = roundIndex % 2 === 1;
      count = reverse ? 3 : 5;
    }
  } else if (grade === 2) {
    count = [3, 4, 4, 5, 5][level - 1];
    reverse = level === 5 ? true : level >= 3 && roundIndex % 2 === 1;
  } else if (grade === 3) {
    count = [4, 5, 5, 6, 6][level - 1];
    reverse = level === 5 ? true : level >= 3 && roundIndex % 2 === 1;
  } else {
    count = [4, 5, 6, 6, 7][level - 1];
    reverse = level >= 4 ? true : level === 3 && roundIndex % 2 === 1;
  }

  const numbers = [];
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = 0; i < count; i += 1) {
    const prev = numbers[i - 1];
    const prev2 = numbers[i - 2];
    const candidates = pool.filter((n) => {
      if (n === prev) return false;
      if (i >= 2) {
        const d1 = prev - prev2;
        const d2 = n - prev;
        if (d1 === d2) return false;
        if (((d1 % 9) + 9) % 9 === ((d2 % 9) + 9) % 9) return false;
      }
      return true;
    });
    numbers.push(pick(candidates.length ? candidates : pool.filter((n) => n !== prev)));
  }

  const expectedAnswer = reverse ? [...numbers].reverse().join('') : numbers.join('');
  const previewMs =
    (grade === 1 ? 3000 : grade === 2 ? 2600 : grade === 3 ? 2300 : 2000) + count * 280;

  return {
    numbers,
    reverse,
    expectedAnswer,
    previewMs,
    hint: reverse
      ? `Gösterilen dizi ${numbers.join(' - ')} idi. Tersten yazılışı: ${expectedAnswer}.`
      : `Gösterilen dizi ${numbers.join(' - ')} idi. Doğru cevap: ${expectedAnswer}.`,
  };
}

// ==========================================
// 4) TERAZİYİ DENGELE (balance_scale)
// ==========================================
function generateBalanceScaleCandidate(grade, level, roundIndex) {
  const outcomes = ['left', 'right', 'equal', 'right', 'left'];
  const targetOutcome = outcomes[(roundIndex + randInt(0, 2)) % outcomes.length];

  // Tek tip görsel ağırlık karşılaştırması: 1. sınıf Sv 1-2 veya 2. sınıf Sv 1
  if ((grade === 1 && level <= 2) || (grade === 2 && level === 1)) {
    const minC = grade === 1 ? 2 : 3;
    const maxC = grade === 1 ? (level === 1 ? 5 : 6) : 7;
    let left = randInt(minC, maxC);
    let right = left;
    if (targetOutcome === 'left') {
      left = randInt(minC + 1, maxC);
      right = randInt(minC, left - 1);
    } else if (targetOutcome === 'right') {
      right = randInt(minC + 1, maxC);
      left = randInt(minC, right - 1);
    }
    const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
    return {
      left,
      right,
      answer,
      rules: [],
      leftItems: Array(left).fill('circle'),
      rightItems: Array(right).fill('circle'),
      hint: `Solda ${left} kırmızı daire, sağda ${right} kırmızı daire var. ${
        answer === 'equal'
          ? 'İki tarafta eşit sayıda daire olduğu için terazi dengededir.'
          : answer === 'left'
          ? 'Sol tarafta daha fazla daire olduğu için sol taraf daha ağırdır.'
          : 'Sağ tarafta daha fazla daire olduğu için sağ taraf daha ağırdır.'
      }`,
    };
  }

  // Tek sembolik kural: 1 Kare = 2 veya 3 Daire
  const useSingleRule =
    grade === 1 || (grade === 2 && level <= 3) || (grade >= 3 && level <= 2);

  if (useSingleRule) {
    const sqWeight = grade === 1 ? 2 : level >= 3 || (grade >= 3 && level === 2) ? 3 : 2;
    const rules = [{ heavy: 'square', light: 'circle', ratio: sqWeight }];

    for (let tries = 0; tries < 50; tries += 1) {
      const leftSq = randInt(0, 2);
      const leftCir = randInt(0, 4);
      const rightSq = randInt(0, 2);
      const rightCir = randInt(0, 5);

      const leftCount = leftSq + leftCir;
      const rightCount = rightSq + rightCir;
      if (leftCount < 1 || rightCount < 1 || leftCount > 6 || rightCount > 6) continue;
      if (leftSq + rightSq < 1) continue;
      if (leftSq === rightSq && leftCir === rightCir) continue;

      const left = leftSq * sqWeight + leftCir;
      const right = rightSq * sqWeight + rightCir;
      const actual = left === right ? 'equal' : left > right ? 'left' : 'right';
      if (actual !== targetOutcome) continue;

      // BİLSEM bilişsel çeldirici: mümkünse daha ağır tarafta daha az veya eşit adet şekil olsun
      const wantsConflict = tries < 32 && actual !== 'equal';
      if (wantsConflict) {
        if (actual === 'left' && leftCount > rightCount) continue;
        if (actual === 'right' && rightCount > leftCount) continue;
      }

      return {
        left,
        right,
        answer: actual,
        rules,
        leftItems: expandWeightedItems({ square: leftSq, circle: leftCir }),
        rightItems: expandWeightedItems({ square: rightSq, circle: rightCir }),
        hint: `1 Mavi Kare = ${sqWeight} Kırmızı Daire. Sol taraf = ${left}, sağ taraf = ${right} birim eder.`,
      };
    }
  }

  // Çift sembolik kural: 1 Kare = 2/3 Daire ve 1 Yıldız = 3/4/5 Daire
  const sqWeight = grade >= 3 && level >= 4 ? pick([2, 3]) : 2;
  const starWeight = sqWeight === 3 ? pick([4, 5]) : level === 5 ? 4 : 3;
  const rules = [
    { heavy: 'square', light: 'circle', ratio: sqWeight },
    { heavy: 'star', light: 'circle', ratio: starWeight },
  ];

  for (let tries = 0; tries < 70; tries += 1) {
    const leftStar = randInt(0, 2);
    const leftSq = randInt(0, 2);
    const leftCir = randInt(0, 3);
    const rightStar = randInt(0, 2);
    const rightSq = randInt(0, 2);
    const rightCir = randInt(0, 3);

    const leftCount = leftStar + leftSq + leftCir;
    const rightCount = rightStar + rightSq + rightCir;
    if (leftCount < 2 || rightCount < 2 || leftCount > 6 || rightCount > 6) continue;
    if (leftStar + rightStar < 1 || leftSq + rightSq < 1) continue;
    if (leftStar === rightStar && leftSq === rightSq && leftCir === rightCir) continue;

    const left = leftStar * starWeight + leftSq * sqWeight + leftCir;
    const right = rightStar * starWeight + rightSq * sqWeight + rightCir;
    const actual = left === right ? 'equal' : left > right ? 'left' : 'right';
    if (actual !== targetOutcome) continue;

    const wantsConflict = tries < 40 && actual !== 'equal';
    if (wantsConflict) {
      if (actual === 'left' && leftCount > rightCount) continue;
      if (actual === 'right' && rightCount > leftCount) continue;
    }

    return {
      left,
      right,
      answer: actual,
      rules,
      leftItems: expandWeightedItems({ star: leftStar, square: leftSq, circle: leftCir }),
      rightItems: expandWeightedItems({ star: rightStar, square: rightSq, circle: rightCir }),
      hint: `1 Kare = ${sqWeight} Daire ve 1 Yıldız = ${starWeight} Daire. Dönüştürünce Sol = ${left}, Sağ = ${right} birim olur.`,
    };
  }

  // Fallback tek kural dengeli
  return {
    left: 4,
    right: 3,
    answer: 'left',
    rules: [{ heavy: 'square', light: 'circle', ratio: 2 }],
    leftItems: ['square', 'square'],
    rightItems: ['circle', 'circle', 'circle'],
    hint: '1 Mavi Kare = 2 Kırmızı Daire. Solda 2 kare = 4 birim, sağda 3 daire = 3 birimdir.',
  };
}

// ==========================================
// 5) RİTİM TEKRARI (rhythm_repeat)
// ==========================================
function isTrivialRhythm(seq) {
  // 3 ardışık aynı nota yasak
  for (let i = 2; i < seq.length; i += 1) {
    if (seq[i] === seq[i - 1] && seq[i - 1] === seq[i - 2]) return true;
  }
  // Tam 2 notalı salınım (A,C,A,C veya B,D,B,D) yasak
  if (seq.length >= 4 && seq.every((t, i) => t === seq[i % 2])) return true;
  // Tam döngüsel A,B,C,D,A... yasak
  if (seq.length >= 4) {
    const idxs = seq.map((t) => RHYTHM_TONES.indexOf(t));
    const step = (idxs[1] - idxs[0] + 4) % 4;
    if (idxs.every((v, i) => i === 0 || (v - idxs[i - 1] + 4) % 4 === step)) return true;
  }
  // En az 2 (len=3) veya 3 (len>=4) farklı ton
  const distinct = new Set(seq).size;
  if (seq.length >= 4 && distinct < 3) return true;
  if (distinct < 2) return true;
  return false;
}

function generateRhythmCandidate(grade, level) {
  const length =
    grade === 1
      ? [3, 3, 4, 4, 5][level - 1]
      : grade === 2
      ? [3, 4, 4, 5, 6][level - 1]
      : [4, 5, 5, 6, grade === 4 ? 7 : 6][level - 1];

  const sequence = [];
  for (let i = 0; i < length; i += 1) {
    const prev = sequence[i - 1];
    const prev2 = sequence[i - 2];
    const candidates = RHYTHM_TONES.filter((t) => !(t === prev && t === prev2));
    // Müzikal akıcılık: ardışık aynı notayı düşük olasılıkla (%15) seç
    const diffCandidates = candidates.filter((t) => t !== prev);
    const useSame = prev && Math.random() < 0.15 && candidates.includes(prev);
    sequence.push(useSame ? prev : pick(diffCandidates.length ? diffCandidates : candidates));
  }

  const showPadGlow = grade === 1 ? true : grade === 2 ? level <= 3 : level <= 2;

  return {
    tones: RHYTHM_TONES,
    sequence,
    showPadGlow,
    stepMs: grade === 1 ? 580 : grade === 2 ? 520 : 460,
    hint: `Doğru nota sırası: ${sequence.join(' - ')}.`,
  };
}

// ==========================================
// 6) İŞİTSEL BELLEK & HARF–SAYI (auditory_memory)
// ==========================================
function generateAuditoryMemoryCandidate(grade, level, roundIndex) {
  // 1. sınıfta Seviye 5: yaşa uygun 3 basamaklı yumuşak geri sayı dizisi (WISC-IV harf-sayı 2. sınıftan başlar)
  if (level === 5 && grade >= 2) {
    const digitCount = grade >= 3 ? 3 : 2;
    const letterCount = grade === 4 ? 3 : 2;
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
      instruction: 'Duyduğun karışık dizide önce RAKAMLARI küçükten büyüğe, sonra HARFLERİ alfabetik sırayla gir.',
      hint: `Duyulan dizi: ${spokenItems.join(' - ')}. Önce küçükten büyüğe rakamlar (${sortedDigits.join('')}), sonra alfabetik harfler (${sortedLetters.join('')}) → ${expectedAnswer}.`,
    };
  }

  const isBackward = grade === 1 ? level === 5 : level >= 3;
  let count = 3;
  if (grade === 1) {
    count = [2, 3, 3, 4, 3][level - 1];
  } else if (grade === 2) {
    count = [3, 4, 3, 4, 4][level - 1];
  } else if (grade === 3) {
    count = [4, 5, 4, 5, 5][level - 1];
  } else {
    count = [4, 5, 5, 6, 6][level - 1];
  }

  const pool = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const digits = [];
  for (let i = 0; i < count; i += 1) {
    const prev = digits[i - 1];
    const prev2 = digits[i - 2];
    const candidates = pool.filter((d) => {
      if (d === prev) return false;
      if (i >= 2) {
        const d1 = Number(prev) - Number(prev2);
        const d2 = Number(d) - Number(prev);
        if (d1 === d2) return false;
      }
      return true;
    });
    digits.push(pick(candidates.length ? candidates : pool.filter((d) => d !== prev)));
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
      ? 'Sesi dikkatle dinle ve duyduğun sayıları SONDAN BAŞA (tersten) gir.'
      : 'Sesi dikkatle dinle ve duyduğun sayıları AYNI SIRAYLA gir.',
    hint: isBackward
      ? `Duyulan dizi: ${digits.join(' - ')}. Tersten yazılışı: ${expectedAnswer}.`
      : `Duyulan dizi: ${digits.join(' - ')}. Doğru cevap: ${expectedAnswer}.`,
  };
}

// ==========================================
// 7) MELODİ VE KULAK EĞİTİMİ (melody_ear)
// ==========================================
const CONTOUR_PATTERNS = {
  up: [
    [0, 2, 4, 6],
    [0, 1, 3, 5],
    [1, 2, 4, 6],
    [0, 2, 3, 5],
    [1, 3, 5, 6],
    [0, 1, 4, 6],
  ],
  down: [
    [6, 4, 2, 0],
    [6, 5, 3, 1],
    [5, 4, 2, 0],
    [6, 4, 3, 1],
    [5, 3, 1, 0],
    [6, 3, 2, 0],
  ],
  wave: [
    [1, 4, 6, 2],
    [5, 2, 0, 4],
    [0, 3, 1, 5],
    [6, 3, 5, 1],
    [2, 5, 2, 6],
    [4, 1, 4, 0],
    [1, 5, 3, 6],
    [5, 1, 3, 0],
  ],
};

function buildMusicalPhraseIndices(length) {
  const indices = [randInt(0, MELODY_SCALE.length - 1)];
  for (let i = 1; i < length; i += 1) {
    const prev = indices[i - 1];
    // Müzikal aralık: 1 ila 3 derece zıplama, ardışık tekrar yok
    const candidates = [];
    for (let n = 0; n < MELODY_SCALE.length; n += 1) {
      const dist = Math.abs(n - prev);
      if (dist >= 1 && dist <= 3) candidates.push(n);
    }
    indices.push(pick(candidates));
  }
  return indices;
}

function shiftScaleNote(idx, preferSubtle) {
  const step = preferSubtle ? 1 : 2;
  const options = [];
  if (idx + step < MELODY_SCALE.length) options.push(idx + step);
  if (idx - step >= 0) options.push(idx - step);
  if (options.length === 0) {
    if (idx + 1 < MELODY_SCALE.length) options.push(idx + 1);
    if (idx - 1 >= 0) options.push(idx - 1);
  }
  return pick(options);
}

function generateMelodyEarCandidate(grade, level, roundIndex) {
  if (level <= 2) {
    const length = level === 1 && grade === 1 ? 3 : grade === 4 && level === 2 ? 5 : 4;
    const baseIndices = buildMusicalPhraseIndices(length);
    const isSame = (roundIndex + randInt(0, 1)) % 2 === 0;
    const secondIndices = [...baseIndices];
    const preferSubtle = grade >= 3 && level === 2;
    let changedPos = -1;

    if (!isSame) {
      changedPos = randInt(1, length - 1);
      secondIndices[changedPos] = shiftScaleNote(secondIndices[changedPos], preferSubtle);
    }

    const phraseA = baseIndices.map((i) => MELODY_SCALE[i]);
    const phraseB = secondIndices.map((i) => MELODY_SCALE[i]);
    return {
      mode: 'same_or_diff',
      phraseA,
      phraseB,
      answer: isSame ? 'same' : 'different',
      changedNoteIndex: changedPos,
      options: [
        { id: 'same', label: 'Aynı Ezgi' },
        { id: 'different', label: 'Farklı Ezgi' },
      ],
      instruction: 'İki ezgiyi sırayla dinle. İkinci ezgi ilkiyle tamamen aynı mı, yoksa farklı mı?',
      hint: isSame
        ? 'İki ezgi de birebir aynı notalardan oluşuyordu.'
        : `İkinci ezgide ${changedPos + 1}. nota farklı tonda çalındı; iki ezgi farklıydı.`,
    };
  }

  if (level <= 4) {
    const contours = ['up', 'down', 'wave'];
    const contour = contours[(roundIndex + randInt(0, 2)) % contours.length];
    const indices = pick(CONTOUR_PATTERNS[contour]);
    const phraseA = indices.map((i) => MELODY_SCALE[i]);
    const labels = {
      up: 'Yükselen (İnceliyor)',
      down: 'Alçalan (Kalınlaşıyor)',
      wave: 'Dalgalı (İnip Çıkıyor)',
    };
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
  const baseIndices = buildMusicalPhraseIndices(4);
  const modes = ['same', '2', '3', '4'];
  const answer = modes[(roundIndex + randInt(0, 3)) % modes.length];
  const secondIndices = [...baseIndices];
  const preferSubtle = grade >= 3;

  if (answer !== 'same') {
    const pos = Number(answer) - 1;
    secondIndices[pos] = shiftScaleNote(secondIndices[pos], preferSubtle);
  }

  const phraseA = baseIndices.map((i) => MELODY_SCALE[i]);
  const phraseB = secondIndices.map((i) => MELODY_SCALE[i]);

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
    hint:
      answer === 'same'
        ? 'İki ezgi tamamen aynıydı, hiçbir nota değişmedi.'
        : `İkinci ezgide yalnızca ${answer}. nota farklı tonda çalındı.`,
  };
}

// ==========================================
// RUNTIME DOĞRULAMA MOTORU (TÜM 7 OYUN)
// ==========================================
export function validateWorkshopRound(gameId, round) {
  if (!round || typeof round !== 'object') return false;

  if (gameId === 'rotate_look') {
    const { size, angle, marked, answer } = round;
    if (![3, 4].includes(size)) return false;
    if (![90, 180, 270].includes(angle)) return false;
    if (!Array.isArray(marked) || !Array.isArray(answer)) return false;
    if (marked.length < 2 || marked.length !== answer.length) return false;
    const total = size * size;
    if (new Set(marked).size !== marked.length) return false;
    if (marked.some((i) => !Number.isInteger(i) || i < 0 || i >= total)) return false;

    const expected = marked.map((i) => rotateGridIndex(i, size, angle));
    if (sortedKey(expected) !== sortedKey(answer)) return false;
    // Kendi kendine simetrik (dönünce aynı kalan) bulmaca yasak!
    if (sortedKey(marked) === sortedKey(answer)) return false;
    const markedSet = new Set(marked);
    const newlyCovered = answer.filter((i) => !markedSet.has(i)).length;
    return newlyCovered >= 1;
  }

  if (gameId === 'constellation') {
    const { size, sequence } = round;
    if (![3, 4].includes(size)) return false;
    if (!Array.isArray(sequence) || sequence.length < 2 || sequence.length >= size * size) return false;
    const total = size * size;
    if (sequence.some((i) => !Number.isInteger(i) || i < 0 || i >= total)) return false;
    return new Set(sequence).size === sequence.length;
  }

  if (gameId === 'memory_wheel') {
    const { numbers, reverse, expectedAnswer } = round;
    if (!Array.isArray(numbers) || numbers.length < 3 || numbers.length > 7) return false;
    if (numbers.some((n) => !Number.isInteger(n) || n < 1 || n > 9)) return false;
    for (let i = 1; i < numbers.length; i += 1) {
      if (numbers[i] === numbers[i - 1]) return false;
    }
    if (hasArithmeticRun3(numbers)) return false;
    if (new Set(numbers).size < Math.min(numbers.length, 3)) return false;
    const calc = reverse ? [...numbers].reverse().join('') : numbers.join('');
    return expectedAnswer === calc;
  }

  if (gameId === 'balance_scale') {
    const { left, right, answer, rules, leftItems, rightItems } = round;
    if (!Array.isArray(leftItems) || !Array.isArray(rightItems)) return false;
    if (leftItems.length < 1 || rightItems.length < 1) return false;
    if (leftItems.length > 7 || rightItems.length > 7) return false;
    const calcLeft = computeBalanceWeight(leftItems, rules);
    const calcRight = computeBalanceWeight(rightItems, rules);
    if (calcLeft !== left || calcRight !== right) return false;
    const calcAnswer = calcLeft === calcRight ? 'equal' : calcLeft > calcRight ? 'left' : 'right';
    return answer === calcAnswer;
  }

  if (gameId === 'rhythm_repeat') {
    const { tones, sequence } = round;
    if (!Array.isArray(tones) || tones.length !== 4) return false;
    if (!Array.isArray(sequence) || sequence.length < 3 || sequence.length > 7) return false;
    if (sequence.some((t) => !tones.includes(t))) return false;
    return !isTrivialRhythm(sequence);
  }

  if (gameId === 'auditory_memory') {
    const { mode, spokenItems, expectedAnswer } = round;
    if (!Array.isArray(spokenItems) || spokenItems.length < 2 || spokenItems.length > 6) return false;
    if (mode === 'letter_number') {
      const digits = spokenItems.filter((x) => /^[1-9]$/.test(x));
      const letters = spokenItems.filter((x) => AUDITORY_LETTERS.includes(x));
      if (digits.length + letters.length !== spokenItems.length) return false;
      if (digits.length < 2 || letters.length < 2) return false;
      if (new Set(spokenItems).size !== spokenItems.length) return false;
      const expected = `${[...digits].sort((a, b) => Number(a) - Number(b)).join('')}${[...letters]
        .sort((a, b) => a.localeCompare(b, 'tr'))
        .join('')}`;
      return expectedAnswer === expected;
    }
    if (!spokenItems.every((x) => /^[1-9]$/.test(x))) return false;
    for (let i = 1; i < spokenItems.length; i += 1) {
      if (spokenItems[i] === spokenItems[i - 1]) return false;
    }
    const expected =
      mode === 'backward_digits' ? [...spokenItems].reverse().join('') : spokenItems.join('');
    return expectedAnswer === expected;
  }

  if (gameId === 'melody_ear') {
    const { mode, phraseA, phraseB, answer, options } = round;
    if (!Array.isArray(phraseA) || phraseA.length < 3) return false;
    if (phraseA.some((n) => !MELODY_SCALE.includes(n))) return false;
    if (!Array.isArray(options) || options.length < 2) return false;
    const optionIds = options.map((o) => o.id);
    if (new Set(optionIds).size !== optionIds.length) return false;
    if (!optionIds.includes(answer)) return false;

    if (mode === 'same_or_diff') {
      if (!Array.isArray(phraseB) || phraseB.length !== phraseA.length) return false;
      if (new Set(phraseA).size < 2) return false;
      let diffs = 0;
      for (let i = 0; i < phraseA.length; i += 1) {
        if (phraseA[i] !== phraseB[i]) diffs += 1;
      }
      if (answer === 'same') return diffs === 0;
      return diffs === 1;
    }

    if (mode === 'contour') {
      const idxs = phraseA.map((n) => MELODY_SCALE.indexOf(n));
      let hasRise = false;
      let hasFall = false;
      for (let i = 1; i < idxs.length; i += 1) {
        if (idxs[i] > idxs[i - 1]) hasRise = true;
        if (idxs[i] < idxs[i - 1]) hasFall = true;
      }
      if (answer === 'up') return hasRise && !hasFall && idxs.every((v, i) => i === 0 || v > idxs[i - 1]);
      if (answer === 'down') return hasFall && !hasRise && idxs.every((v, i) => i === 0 || v < idxs[i - 1]);
      if (answer === 'wave') return hasRise && hasFall;
      return false;
    }

    if (mode === 'which_changed') {
      if (!Array.isArray(phraseB) || phraseB.length !== phraseA.length) return false;
      if (new Set(phraseA).size < 3) return false;
      const diffPositions = [];
      for (let i = 0; i < phraseA.length; i += 1) {
        if (phraseA[i] !== phraseB[i]) diffPositions.push(i + 1);
      }
      if (answer === 'same') return diffPositions.length === 0;
      return diffPositions.length === 1 && String(diffPositions[0]) === String(answer);
    }

    return false;
  }

  return false;
}

function roundSignature(gameId, round) {
  if (gameId === 'rotate_look') return `${round.size}|${round.angle}|${sortedKey(round.marked)}`;
  if (gameId === 'constellation') return `${round.size}|${round.sequence.join(',')}`;
  if (gameId === 'memory_wheel') return `${round.reverse ? 'R' : 'F'}|${round.numbers.join('')}`;
  if (gameId === 'balance_scale') {
    return `${round.leftItems.join(',')}|${round.rightItems.join(',')}|${(round.rules || [])
      .map((r) => `${r.heavy}${r.ratio}`)
      .join('_')}`;
  }
  if (gameId === 'rhythm_repeat') return round.sequence.join('');
  if (gameId === 'auditory_memory') return `${round.mode}|${round.spokenItems.join('')}`;
  if (gameId === 'melody_ear') {
    return `${round.mode}|${round.phraseA.join('-')}|${(round.phraseB || []).join('-')}`;
  }
  return JSON.stringify(round);
}

function makeSafeFallbackRound(gameId) {
  if (gameId === 'rotate_look') {
    const size = 3;
    const marked = [0, 1, 3];
    const answer = marked.map((i) => rotateGridIndex(i, size, 90));
    return {
      size,
      angle: 90,
      angleLabel: '90° Sağa Döndür',
      prompt: 'İşaretli karelerin 90° sağa (saat yönünde) döndürülmüş yerlerini boya.',
      marked,
      answer,
      previewMs: 3600,
      hint: '90° sağa dönüşte sol üst köşe sağ üst köşeye geçer.',
    };
  }
  if (gameId === 'constellation') {
    return {
      size: 3,
      sequence: [0, 4, 8],
      stepMs: 850,
      hint: 'İlk yanan yıldızdan başlayarak sırayı takip et.',
    };
  }
  if (gameId === 'memory_wheel') {
    const numbers = [4, 1, 7, 2];
    return {
      numbers,
      reverse: false,
      expectedAnswer: '4172',
      previewMs: 3600,
      hint: 'Gösterilen dizi 4 - 1 - 7 - 2 idi.',
    };
  }
  if (gameId === 'balance_scale') {
    return {
      left: 4,
      right: 3,
      answer: 'left',
      rules: [{ heavy: 'square', light: 'circle', ratio: 2 }],
      leftItems: ['square', 'square'],
      rightItems: ['circle', 'circle', 'circle'],
      hint: '1 Mavi Kare = 2 Kırmızı Daire. Sol = 4, Sağ = 3 birimdir.',
    };
  }
  if (gameId === 'rhythm_repeat') {
    return {
      tones: RHYTHM_TONES,
      sequence: ['A', 'C', 'B', 'D'],
      showPadGlow: true,
      stepMs: 520,
      hint: 'Doğru nota sırası: A - C - B - D.',
    };
  }
  if (gameId === 'auditory_memory') {
    return {
      mode: 'forward_digits',
      spokenItems: ['3', '8', '2'],
      spokenText: '3, 8, 2',
      expectedAnswer: '382',
      maxReplays: 3,
      titleBadge: 'İŞİTSEL DÜZ SAYI DİZİSİ',
      instruction: 'Sesi dikkatle dinle ve duyduğun sayıları AYNI SIRAYLA gir.',
      hint: 'Duyulan dizi: 3 - 8 - 2. Doğru cevap: 382.',
    };
  }
  return {
    mode: 'same_or_diff',
    phraseA: ['C4', 'E4', 'G4', 'D4'],
    phraseB: ['C4', 'E4', 'A4', 'D4'],
    answer: 'different',
    changedNoteIndex: 2,
    options: [
      { id: 'same', label: 'Aynı Ezgi' },
      { id: 'different', label: 'Farklı Ezgi' },
    ],
    instruction: 'İki ezgiyi sırayla dinle. İkinci ezgi ilkiyle tamamen aynı mı, yoksa farklı mı?',
    hint: 'İkinci ezgide 3. nota farklı tonda çalındı.',
  };
}

export function makeWorkshopRound(gameId, rawGrade, rawLevel, roundIndex = 0) {
  const grade = normalizeGrade(rawGrade);
  const level = normalizeLevel(rawLevel);
  const recentSet = getRecentSet(gameId);

  const generators = {
    rotate_look: generateRotateLookCandidate,
    constellation: generateConstellationCandidate,
    memory_wheel: generateMemoryWheelCandidate,
    balance_scale: generateBalanceScaleCandidate,
    rhythm_repeat: generateRhythmCandidate,
    auditory_memory: generateAuditoryMemoryCandidate,
    melody_ear: generateMelodyEarCandidate,
  };

  const generator = generators[gameId] || generateRhythmCandidate;
  let lastValid = null;

  for (let attempt = 0; attempt < 48; attempt += 1) {
    const candidate = generator(grade, level, roundIndex);
    if (!validateWorkshopRound(gameId, candidate)) continue;
    lastValid = candidate;

    const sig = roundSignature(gameId, candidate);
    if (attempt < 30 && recentSet.has(sig)) continue;

    rememberSignature(gameId, sig);
    return candidate;
  }

  if (lastValid) {
    rememberSignature(gameId, roundSignature(gameId, lastValid));
    return lastValid;
  }

  return makeSafeFallbackRound(gameId);
}
