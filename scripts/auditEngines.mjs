import { register } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const resolverCode = `
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !specifier.endsWith('.js') && !specifier.endsWith('.mjs')) {
      try {
        return await nextResolve(specifier + '.js', context);
      } catch {
        return await nextResolve(specifier + '/index.js', context);
      }
    }
    throw err;
  }
}
`;
register(`data:text/javascript,${encodeURIComponent(resolverCode)}`);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

const GRADES = [1, 2, 3, 4];
const LEVELS = [1, 2, 3, 4, 5];
const TOURS_PER_COMBO = 3;

function canonicalize(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(',')}}`;
}

function resolveEnginePath(relPath) {
  const full = path.join(projectRoot, relPath);
  if (!fs.existsSync(full)) return null;
  return pathToFileURL(full).href;
}

function createReport(name) {
  return {
    name,
    tested: 0,
    criticalErrors: [],
    warnings: [],
    inTourDuplicates: 0,
    crossTourTotal: 0,
    crossTourUnique: 0,
    gradeProfiles: {},
  };
}

function addError(report, msg) {
  if (report.criticalErrors.length < 25) {
    report.criticalErrors.push(msg);
  }
}

function addWarning(report, msg) {
  if (!report.warnings.includes(msg)) {
    report.warnings.push(msg);
  }
}

function checkGradeLadder(report, formatter) {
  for (let i = 0; i < GRADES.length - 1; i += 1) {
    const g1 = GRADES[i];
    const g2 = GRADES[i + 1];
    const sig1 = formatter(report.gradeProfiles[g1]);
    const sig2 = formatter(report.gradeProfiles[g2]);
    if (sig1 === sig2) {
      addWarning(
        report,
        `${g1}. Sınıf ile ${g2}. Sınıf zorluk parametreleri neredeyse aynı (${sig1}).`
      );
    }
  }
}

// ======================================================
// 1. MATRİS VE ÖRÜNTÜ MOTORU DENETİMİ
// ======================================================
async function auditMatrix(GRADE_RULES) {
  const url = resolveEnginePath('src/engines/matrixEngine.js');
  if (!url) return null;

  const { generateMatrixTour, generateMiniExamQuestions } = await import(url);
  const report = createReport('Matris ve Örüntü (matrixEngine.js)');

  for (const grade of GRADES) {
    const expectedOpts = GRADE_RULES[grade].optionsCount;
    const gridSizes = new Set();
    let gridCount = 0;
    let nonCornerBlanks = 0;

    for (const level of LEVELS) {
      const crossSet = new Set();

      for (let t = 0; t < TOURS_PER_COMBO; t += 1) {
        let tour;
        try {
          tour = generateMatrixTour(grade, level, 10);
        } catch (err) {
          addError(report, `Sınıf ${grade} Sv.${level} üretim hatası: ${err.message}`);
          continue;
        }

        if (!Array.isArray(tour) || tour.length !== 10) {
          addError(report, `Sınıf ${grade} Sv.${level}: 10 yerine ${tour?.length} soru döndü.`);
          continue;
        }

        const tourSet = new Set();

        tour.forEach((q, qIdx) => {
          report.tested += 1;
          report.crossTourTotal += 1;
          const loc = `Sınıf ${grade} Sv.${level} Soru ${qIdx + 1}`;

          if (!q.options || q.options.length !== expectedOpts) {
            addError(report, `${loc}: ${expectedOpts} yerine ${q.options?.length} şık var.`);
          } else {
            const hasCorrect = q.options.some((o) => o.id === q.correctOptionId);
            if (!hasCorrect) {
              addError(report, `${loc}: Doğru şık (${q.correctOptionId}) seçeneklerde yok.`);
            }
            const optKeys = new Set(q.options.map((o) => canonicalize(o.visualData)));
            if (optKeys.size !== q.options.length) {
              addError(report, `${loc}: Birbiriyle aynı (kopya) şık tespit edildi.`);
            }
          }

          if (!q.promptText?.trim() || !q.explanation?.trim()) {
            addError(report, `${loc}: Soru metni veya açıklama boş.`);
          }

          const vd = q.visualData;
          if (!vd) {
            addError(report, `${loc}: visualData eksik.`);
          } else if (vd.layout === 'sequence') {
            const nulls = (vd.sequence || []).filter((c) => c === null).length;
            if (nulls !== 1) addError(report, `${loc}: Dizide 1 yerine ${nulls} boş kutu var.`);
          } else {
            const sz = vd.grid?.length || 0;
            gridSizes.add(vd.gridSize || sz);
            gridCount += 1;
            if (sz > 0 && vd.grid[sz - 1]?.[sz - 1] !== null) {
              nonCornerBlanks += 1;
            }
            const nulls = (vd.grid || []).flat().filter((c) => c === null).length;
            if (nulls !== 1) addError(report, `${loc}: Matriste 1 yerine ${nulls} boş kutu var.`);
          }

          const boardKey = canonicalize(q.visualData);
          if (tourSet.has(boardKey)) report.inTourDuplicates += 1;
          tourSet.add(boardKey);
          crossSet.add(boardKey);
        });
      }

      report.crossTourUnique += crossSet.size;
    }

    try {
      const exam = generateMiniExamQuestions(grade, 10);
      for (let i = 1; i < exam.length; i += 1) {
        if ((exam[i].difficulty || 1) < (exam[i - 1].difficulty || 1)) {
          addWarning(report, `Sınıf ${grade} Mini Deneme soruları kolaydan zora sıralı değil.`);
          break;
        }
      }
    } catch (err) {
      addError(report, `Sınıf ${grade} Mini Deneme üretim hatası: ${err.message}`);
    }

    report.gradeProfiles[grade] = {
      options: expectedOpts,
      gridSizes: [...gridSizes].sort().join('/'),
      randomBlankPct: gridCount ? Math.round((nonCornerBlanks / gridCount) * 100) : 0,
    };
  }

  checkGradeLadder(
    report,
    (p) => `${p.options} şık, ${p.gridSizes}x${p.gridSizes}, farklıBoşluk:%${Math.round(p.randomBlankPct / 10) * 10}`
  );
  return report;
}

// ======================================================
// 2. ŞİFRELEME VE KODLAMA MOTORU DENETİMİ
// ======================================================
async function auditCipher(GRADE_RULES) {
  const url = resolveEnginePath('src/engines/cipherEngine.js');
  if (!url) return null;

  const { generateCipherTour } = await import(url);
  const report = createReport('Şifreleme ve Kodlama (cipherEngine.js)');

  for (const grade of GRADES) {
    const expectedOpts = GRADE_RULES[grade].optionsCount;
    const seqLengths = new Set();
    const variants = new Set();

    for (const level of LEVELS) {
      const crossSet = new Set();

      for (let t = 0; t < TOURS_PER_COMBO; t += 1) {
        let tour;
        try {
          tour = generateCipherTour(grade, level, 10);
        } catch (err) {
          addError(report, `Sınıf ${grade} Sv.${level} üretim hatası: ${err.message}`);
          continue;
        }

        const tourSet = new Set();

        tour.forEach((q, qIdx) => {
          report.tested += 1;
          report.crossTourTotal += 1;
          const loc = `Sınıf ${grade} Sv.${level} Soru ${qIdx + 1}`;

          if (q.variant) variants.add(q.variant);
          if (q.target?.values?.length) seqLengths.add(q.target.values.length);

          if (!q.options || q.options.length !== expectedOpts) {
            addError(report, `${loc}: ${expectedOpts} yerine ${q.options?.length} şık var.`);
          } else {
            const hasCorrect = q.options.some((o) => o.id === q.correctOptionId);
            if (!hasCorrect) {
              addError(report, `${loc}: Doğru şık (${q.correctOptionId}) seçeneklerde yok.`);
            }
            const optKeys = new Set(q.options.map((o) => `${o.type}:${o.values.join('|')}`));
            if (optKeys.size !== q.options.length) {
              addError(report, `${loc}: Birbiriyle aynı (kopya) şık tespit edildi.`);
            }
          }

          if (!q.promptText?.trim() || !q.explanation?.trim()) {
            addError(report, `${loc}: Soru metni veya açıklama boş.`);
          }

          const sig = q.signature || canonicalize({ variant: q.variant, target: q.target });
          if (tourSet.has(sig)) report.inTourDuplicates += 1;
          tourSet.add(sig);
          crossSet.add(sig);
        });
      }

      report.crossTourUnique += crossSet.size;
    }

    report.gradeProfiles[grade] = {
      options: expectedOpts,
      seqLengths: [...seqLengths].sort().join('/'),
      variantCount: variants.size,
    };
  }

  checkGradeLadder(report, (p) => `${p.options} şık, dizi:${p.seqLengths}, ${p.variantCount} tür`);
  return report;
}

// ======================================================
// 3. SİMETRİ AYNASI MOTORU DENETİMİ
// ======================================================
async function auditSymmetry() {
  const url = resolveEnginePath('src/engines/symmetryEngine.js');
  if (!url) return null;

  const { generateSymmetryTour } = await import(url);
  const report = createReport('Simetri Aynası (symmetryEngine.js)');

  for (const grade of GRADES) {
    const sizes = new Set();
    let totalFilled = 0;
    let totalPuzzles = 0;
    let maxColors = 0;

    for (const level of LEVELS) {
      const crossSet = new Set();

      for (let t = 0; t < TOURS_PER_COMBO; t += 1) {
        let tour;
        try {
          tour = generateSymmetryTour(grade, level, 5);
        } catch (err) {
          addError(report, `Sınıf ${grade} Sv.${level} üretim hatası: ${err.message}`);
          continue;
        }

        const tourSet = new Set();

        tour.forEach((p, pIdx) => {
          report.tested += 1;
          report.crossTourTotal += 1;
          totalPuzzles += 1;
          const loc = `Sınıf ${grade} Sv.${level} Bulmaca ${pIdx + 1}`;

          sizes.add(`${p.rows}x${p.cols}`);
          maxColors = Math.max(maxColors, p.colorIds?.length || 0);

          let mirrorMismatch = false;
          const usedColors = new Set();
          let filled = 0;

          for (let r = 0; r < p.rows; r += 1) {
            for (let c = 0; c < p.cols; c += 1) {
              const srcVal = p.source?.[r]?.[c] || null;
              if (srcVal) {
                usedColors.add(srcVal);
                filled += 1;
              }

              if (p.axis === 'vertical') {
                if ((p.solution?.[r]?.[p.cols - 1 - c] || null) !== srcVal) {
                  mirrorMismatch = true;
                }
              } else if (p.axis === 'horizontal') {
                if ((p.solution?.[p.rows - 1 - r]?.[c] || null) !== srcVal) {
                  mirrorMismatch = true;
                }
              } else if (p.axis === 'diagonal') {
                if (c > r && (p.solution?.[c]?.[r] || null) !== srcVal) {
                  mirrorMismatch = true;
                }
              }
            }
          }

          totalFilled += filled;

          if (mirrorMismatch) {
            addError(report, `${loc}: Çözüm tablosu kaynak desenin doğru yansıması değil!`);
          }
          if (usedColors.size < (p.colorIds?.length || 1)) {
            addWarning(report, `Sınıf ${grade} Sv.${level}: Tanımlı tüm renkler her bulmacada kullanılmamış.`);
          }

          if (p.axis === 'vertical' || p.axis === 'horizontal') {
            let diff = 0;
            for (let r = 0; r < p.rows; r += 1) {
              for (let c = 0; c < p.cols; c += 1) {
                const twin =
                  p.axis === 'vertical'
                    ? p.source[r][p.cols - 1 - c]
                    : p.source[p.rows - 1 - r][c];
                if (p.source[r][c] !== twin) diff += 1;
              }
            }
            if (diff === 0) {
              addWarning(report, `Sınıf ${grade} Sv.${level}: Kaydırma tuzağına düşen simetrik desen görüldü.`);
            }
          }

          const key = `${p.axis}|${p.rows}x${p.cols}|${canonicalize(p.source)}`;
          if (tourSet.has(key)) report.inTourDuplicates += 1;
          tourSet.add(key);
          crossSet.add(key);
        });
      }

      report.crossTourUnique += crossSet.size;
    }

    report.gradeProfiles[grade] = {
      sizes: [...sizes].sort().join(','),
      maxColors,
      avgFilled: Number((totalFilled / Math.max(1, totalPuzzles)).toFixed(1)),
    };
  }

  checkGradeLadder(report, (p) => `tahta:${p.sizes}, maksRenk:${p.maxColors}`);
  return report;
}

async function auditWorkshop() {
  const url = resolveEnginePath('src/engines/workshopEngine.js');
  if (!url) return null;

  const { makeWorkshopRound } = await import(url);
  const report = createReport('Eğlenceli Atölye (workshopEngine.js)');
  const games = [
    'rotate_look',
    'constellation',
    'memory_wheel',
    'auditory_memory',
    'balance_scale',
    'rhythm_repeat',
    'melody_ear',
  ];
  const uniqueRounds = new Set();

  for (const grade of GRADES) {
    const counts = [];
    for (const level of LEVELS) {
      for (const gameId of games) {
        for (let roundIndex = 0; roundIndex < 3; roundIndex += 1) {
          try {
            const round = makeWorkshopRound(gameId, grade, level, roundIndex);
            report.tested += 1;
            report.crossTourTotal += 1;
            uniqueRounds.add(`${grade}|${level}|${gameId}|${canonicalize(round)}`);

            if (gameId === 'rotate_look') {
              if (!round.marked.length || round.answer.length !== round.marked.length) {
                addError(report, `Sınıf ${grade} ${gameId}: Kaynak ve çözüm kare sayısı uyumsuz.`);
              }
              if (new Set(round.answer).size !== round.answer.length) {
                addError(report, `Sınıf ${grade} ${gameId}: Çözümde tekrar eden hedef kare var.`);
              }
            }
            if (gameId === 'constellation') {
              if (new Set(round.sequence).size !== round.sequence.length) {
                addError(report, `Sınıf ${grade} ${gameId}: Takımyıldızında tekrar eden yıldız var.`);
              }
            }
            if (gameId === 'memory_wheel') {
              counts.push(round.numbers.length);
              if (round.numbers.some((n) => n < 1 || n > 9)) {
                addError(report, `Sınıf ${grade} ${gameId}: Sayı aralığı geçersiz.`);
              }
            }
            if (gameId === 'auditory_memory') {
              if (!Array.isArray(round.spokenItems) || round.spokenItems.length < 2 || !round.expectedAnswer) {
                addError(report, `Sınıf ${grade} ${gameId}: İşitsel bellek dizisi veya beklenen cevap eksik.`);
              }
            }
            if (gameId === 'balance_scale') {
              if (!['equal', 'left', 'right'].includes(round.answer)) {
                addError(report, `Sınıf ${grade} ${gameId}: Geçersiz terazi cevabı.`);
              }
            }
            if (gameId === 'rhythm_repeat') {
              if (round.sequence.length !== 3 + level) {
                addError(report, `Sınıf ${grade} ${gameId}: Ritim uzunluğu seviye ile uyumsuz.`);
              }
            }
            if (gameId === 'melody_ear') {
              if (!Array.isArray(round.phraseA) || !round.options?.some((o) => o.id === round.answer)) {
                addError(report, `Sınıf ${grade} ${gameId}: Melodi sorusu veya doğru seçenek geçersiz.`);
              }
            }
          } catch (err) {
            addError(report, `Sınıf ${grade} ${gameId}: Üretim hatası: ${err.message}`);
          }
        }
      }
    }
    report.gradeProfiles[grade] = {
      memoryLength: counts.length ? `${Math.min(...counts)}/${Math.max(...counts)}` : '-',
    };
  }

  report.crossTourUnique = uniqueRounds.size;
  return report;
}

// ======================================================
// RAPOR YAZDIRMA
// ======================================================
function printReport(report) {
  const uniquePct =
    report.crossTourTotal > 0
      ? Math.round((report.crossTourUnique / report.crossTourTotal) * 100)
      : 100;
  const hasCritical = report.criticalErrors.length > 0 || report.inTourDuplicates > 0;

  console.log(`\n${C.bold}${C.cyan}━━━ ${report.name} ━━━${C.reset}`);
  console.log(
    `  Test Edilen Soru : ${C.bold}${report.tested}${C.reset}  |  ` +
      `Tur İçi Tekrar : ${report.inTourDuplicates === 0 ? C.green + '0 ✓' : C.red + report.inTourDuplicates + ' ✗'}${C.reset}  |  ` +
      `Turlar Arası Benzersizlik : ${uniquePct >= 85 ? C.green : C.yellow}%${uniquePct}${C.reset}`
  );

  console.log(`  ${C.dim}Sınıf Dağılımı:${C.reset}`);
  for (const g of GRADES) {
    const p = report.gradeProfiles[g];
    if (!p) continue;
    const detail = Object.entries(p)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    console.log(`    • ${g}. Sınıf → ${detail}`);
  }

  if (report.criticalErrors.length > 0) {
    console.log(`  ${C.red}${C.bold}❌ Kritik Hatalar (${report.criticalErrors.length}):${C.reset}`);
    report.criticalErrors.slice(0, 8).forEach((e) => console.log(`    - ${e}`));
  }

  if (report.warnings.length > 0) {
    console.log(`  ${C.yellow}${C.bold}⚠️  Geliştirme Önerileri (${report.warnings.length}):${C.reset}`);
    report.warnings.forEach((w) => console.log(`    - ${w}`));
  }

  if (!hasCritical && report.warnings.length === 0) {
    console.log(`  ${C.green}${C.bold}✅ Kusursuz! Kritik hata ve sınıf çakışması bulunamadı.${C.reset}`);
  }
}

async function auditPartWhole(GRADE_RULES) {
  const url = resolveEnginePath('src/engines/partWholeEngine.js');
  if (!url) return null;

  const { generatePartWholeTour } = await import(url);
  const report = createReport('Parça – Bütün (partWholeEngine.js)');

  for (const grade of GRADES) {
    const sizes = new Set();
    const crossSet = new Set();

    for (const level of LEVELS) {
      for (let tourIndex = 0; tourIndex < TOURS_PER_COMBO; tourIndex += 1) {
        const tour = generatePartWholeTour(grade, level, 10);
        tour.forEach((question, questionIndex) => {
          report.tested += 1;
          report.crossTourTotal += 1;
          sizes.add(question.visualData.gridSize || question.visualData.layout);
          const optionsCount = GRADE_RULES[grade].optionsCount;
          if (question.options.length !== optionsCount) {
            addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: ${optionsCount} yerine ${question.options.length} şık.`);
          }
          if (!question.options.some((option) => option.id === question.correctOptionId)) {
            addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: Doğru şık bulunamadı.`);
          }
          const optionKeys = new Set(question.options.map((option) =>
            canonicalize(option.visualData || option.slices)
          ));
          if (optionKeys.size !== question.options.length) {
            addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: Çakışan görsel şık.`);
          }
          const correctOption = question.options.find((option) => option.id === question.correctOptionId);
          if (question.questionData.mode === 'slices') {
            const nullCount = question.visualData.grid.flat().filter((cell) => cell === null).length;
            if (nullCount !== 1) {
              addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: 1 boş parçaya ihtiyaç var.`);
            }
            const pair = question.visualData.gridSize === 2
              ? [question.visualData.grid[0][1].slices, question.visualData.grid[1][0].slices]
              : [question.visualData.grid[2][0].slices, question.visualData.grid[2][1].slices];
            const expectedSlices = question.questionData.operation === 'xor'
              ? [...pair[0].filter((slice) => !pair[1].includes(slice)), ...pair[1].filter((slice) => !pair[0].includes(slice))].sort((a, b) => a - b)
              : [...new Set([...pair[0], ...pair[1]])].sort((a, b) => a - b);
            if (canonicalize(correctOption?.slices) !== canonicalize(expectedSlices)) {
              addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: ${question.questionData.operation} işleminin doğru şıkkı tutarsız.`);
            }
          } else if (question.questionData.mode === 'missing_piece') {
            if (question.visualData.grid.flat().filter((cell) => cell === null).length !== 1 ||
              canonicalize(correctOption?.visualData) !== canonicalize(question.questionData.answer)) {
              addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: Eksik parça veya doğru seçenek tutarsız.`);
            }
          } else if (canonicalize(correctOption?.visualData?.cells?.map(({ row, column }) => [row, column])) !==
            canonicalize(question.questionData.answerCells)) {
            addError(report, `Sınıf ${grade} Sv.${level} Soru ${questionIndex + 1}: Polimino birleşimi doğru seçenekle uyuşmuyor.`);
          }
          const key = canonicalize(question.visualData);
          crossSet.add(key);
        });
      }
    }

    report.crossTourUnique += crossSet.size;
    report.gradeProfiles[grade] = {
      sizes: [...sizes].join('/'),
      options: GRADE_RULES[grade].optionsCount,
    };
  }

  return report;
}

async function auditLogic(GRADE_RULES) {
  const url = resolveEnginePath('src/engines/logicEngine.js');
  if (!url) return null;

  const { makeLogicQuestion } = await import(url);
  const categories = [
    'analogy',
    'visual_classification',
    'visual_attention',
    'number_sequence',
    'verbal_antonym',
    'memory',
    'spatial',
    'shadow_reflection',
  ];
  const report = createReport('Mantık, Bellek ve Sözel Modüller (logicEngine.js)');

  for (const grade of GRADES) {
    const signatures = new Set();
    for (const level of LEVELS) {
      for (const category of categories) {
        for (let index = 0; index < 3; index += 1) {
          const loc = `Sınıf ${grade} Sv.${level} ${category} ${index + 1}`;
          try {
            const question = makeLogicQuestion(category, grade, index + level * 3, level);
            report.tested += 1;
            report.crossTourTotal += 1;

            if (question.options.length !== GRADE_RULES[grade].optionsCount) {
              addError(report, `${loc}: Beklenen şık sayısı ${GRADE_RULES[grade].optionsCount}, bulunan ${question.options.length}.`);
            }
            if (new Set(question.options.map((option) =>
              canonicalize(option.visualData || option.value)
            )).size !== question.options.length) {
              addError(report, `${loc}: Yinelenen seçenek bulundu.`);
            }
            if (question.options.filter((option) => option.id === question.correctOptionId).length !== 1) {
              addError(report, `${loc}: Doğru cevap seçeneklerde tam bir kez bulunmuyor.`);
            }
            if (!question.promptText?.trim() || !question.explanation?.trim()) {
              addError(report, `${loc}: Soru metni veya açıklama boş.`);
            }
            if (category === 'memory') {
              const correct = question.options.find((option) => option.id === question.correctOptionId);
              const memMode = question.questionData.mode;
              const isMatching = memMode === 'shape_position'
                ? canonicalize(correct?.visualData?.grid) === canonicalize(question.visualData.grid)
                : memMode === 'color_order'
                  ? canonicalize(correct?.visualData?.sequence) === canonicalize(question.visualData.sequence)
                  : memMode === 'recall_present'
                    ? question.visualData.sequence.some((item) => canonicalize(item) === canonicalize(correct?.visualData))
                    : memMode === 'position_recall'
                      ? correct?.visualData?.cell === question.questionData.targetCell
                      : correct?.visualData?.cell === question.questionData.changedIndex;
              if (!isMatching) addError(report, `${loc}: Görsel bellek cevabı gösterilen desenle uyuşmuyor.`);
            }
            if (category === 'spatial') {
              const correctOption = question.options.find((option) => option.id === question.correctOptionId);
              if (question.questionData.mode === 'cube_stack_count') {
                const total = question.visualData.stacks.flat().reduce((sum, height) => sum + height, 0);
                const expectedAnswer = question.questionData.subMode === 'missing_to_prism'
                  ? 27 - total
                  : total;
                if (total !== question.questionData.total || Number(correctOption?.value) !== expectedAnswer) {
                  addError(report, `${loc}: Küp sayısı veya doğru seçenek toplamla uyuşmuyor.`);
                }
                if (question.visualData.stacks.flat().some((height) => height < 1)) {
                  addError(report, `${loc}: Küp yığınında görünmeyen veya belirsiz sütun var.`);
                }
              } else if (question.questionData.mode === 'cube_right_view') {
                const projection = question.visualData.stacks.map((row) => Math.max(...row));
                if (canonicalize(correctOption?.visualData?.heights) !== canonicalize(projection)) {
                  addError(report, `${loc}: Sağ görünüş doğru cevabı yığınla uyuşmuyor.`);
                }
              } else if (question.questionData.mode === 'paper_folding') {
                const { row, column } = question.questionData.cut;
                const expectedHoles = [
                  [row, column],
                  [row, 3 - column],
                  [3 - row, column],
                  [3 - row, 3 - column],
                ].sort((a, b) => canonicalize(a).localeCompare(canonicalize(b)));
                if (canonicalize(correctOption?.visualData?.holes) !== canonicalize(expectedHoles)) {
                  addError(report, `${loc}: Kâğıt katlama doğru şıkkı delik desenine uymuyor.`);
                }
                if (question.options.some((option) => option.visualData?.holes?.length !== 4)) {
                  addError(report, `${loc}: Kâğıt katlama seçeneklerinin delik sayısı tutarsız.`);
                }
              } else if (question.questionData.mode === 'cube_top_view') {
                if (canonicalize(correctOption?.visualData?.cells) !== canonicalize(question.questionData.occupiedCells)) {
                  addError(report, `${loc}: Üstten görünüş doğru cevabı küp yerleşimiyle uyuşmuyor.`);
                }
              } else if (question.questionData.mode === 'cube_net') {
                if (correctOption?.visualData?.right?.id !== question.questionData.rightFace) {
                  addError(report, `${loc}: Küp açınımının sağ yüzü yanlış.`);
                }
              }
            }
            if (category === 'analogy') {
              const correct = question.options.find((option) => option.id === question.correctOptionId);
              if (canonicalize(correct?.visualData) !== canonicalize(question.questionData.answer)) {
                addError(report, `${loc}: Görsel benzeşim doğru cevabı dönüşüm kuralıyla uyuşmuyor.`);
              }
            }
            if (category === 'shadow_reflection') {
              const correct = question.options.find((option) => option.id === question.correctOptionId);
              const cells = correct?.visualData?.cells?.map(({ row, column }) => [row, column]);
              const expected = question.questionData.answerCells.map(({ row, column }) => [row, column]);
              if (canonicalize(cells) !== canonicalize(expected)) {
                addError(report, `${loc}: Gölge/yansıma cevabı şekille uyuşmuyor.`);
              }
            }

            signatures.add(
              `${category}|${question.promptText}|${canonicalize(question.options.map((option) => option.visualData || option.value))}`
            );
          } catch (error) {
            addError(report, `${loc}: Üretim hatası: ${error.message}`);
          }
        }
      }
    }

    report.crossTourUnique += signatures.size;
    report.gradeProfiles[grade] = {
      categories: categories.length,
      options: GRADE_RULES[grade].optionsCount,
    };
  }

  return report;
}

async function auditTabletSimulation(GRADE_RULES) {
  const url = resolveEnginePath('src/engines/tabletSimulationEngine.js');
  if (!url) return null;

  const {
    generateTabletSimulationQuestions,
    TABLET_SIMULATION_AREAS,
    TABLET_SIMULATION_COUNTS,
    TABLET_SIMULATION_SECONDS_BY_GRADE,
    VISUAL_MEMORY_SECONDS_BY_GRADE,
  } = await import(url);
  const report = createReport('Tablet Simülasyonu (tabletSimulationEngine.js)');
  const signatures = new Set();

  for (const grade of GRADES) {
    const areaCounts = Object.fromEntries(TABLET_SIMULATION_AREAS.map((area) => [area, 0]));
    for (const questionCount of TABLET_SIMULATION_COUNTS) {
      let questions;
      try {
        questions = generateTabletSimulationQuestions(grade, questionCount);
      } catch (error) {
        addError(report, `Sınıf ${grade} • ${questionCount} soru: üretim hatası: ${error.message}`);
        continue;
      }
      if (questions.length !== questionCount) {
        addError(report, `Sınıf ${grade}: ${questionCount} yerine ${questions.length} soru üretildi.`);
      }
      questions.forEach((question, index) => {
        report.tested += 1;
        report.crossTourTotal += 1;
        const loc = `Sınıf ${grade} • ${questionCount} soru • ${index + 1}. soru`;
        const expectedLevel = Math.min(5, Math.floor((index * 5) / questionCount) + 1);
        if (question.simulationLevel !== expectedLevel) {
          addError(report, `${loc}: Simülasyon seviyesi kolaydan zora ilerlemiyor.`);
        }
        if (question.options?.length !== GRADE_RULES[grade].optionsCount) {
          addError(report, `${loc}: Beklenen şık sayısı ${GRADE_RULES[grade].optionsCount}, bulunan ${question.options?.length}.`);
        }
        if (question.options?.filter((option) => option.id === question.correctOptionId).length !== 1) {
          addError(report, `${loc}: Doğru şık seçeneklerde tam bir kez bulunmuyor.`);
        }
        if (new Set((question.options || []).map((option) =>
          canonicalize(option.visualData || option.values || option.value || option.slices)
        )).size !== question.options?.length) {
          addError(report, `${loc}: Yinelenen seçenek bulundu.`);
        }
        if (question.category in areaCounts) areaCounts[question.category] += 1;
        else addError(report, `${loc}: Tanınmayan alan “${question.category}”.`);
        if (
          question.category === 'memory' &&
          question.questionData.previewDurationSec !== VISUAL_MEMORY_SECONDS_BY_GRADE[grade]
        ) {
          addError(report, `${loc}: Görsel bellek süresi sınıf ayarıyla uyuşmuyor.`);
        }
        if (
          question.category === 'part_whole' &&
          !['part_whole', 'polyomino'].includes(question.visualData?.layout)
        ) {
          addError(report, `${loc}: Parça–Bütün görsel tahtası eksik.`);
        }
        if (
          question.category === 'spatial' &&
          question.questionData?.mode !== 'opposite_faces' &&
          !['cube_stack', 'paper_fold', 'cube_net'].includes(question.visualData?.kind)
        ) {
          addError(report, `${loc}: Uzamsal soru için küp/kâğıt görseli eksik.`);
        }
        if (
          question.category === 'shadow_reflection' &&
          question.visualData?.kind !== 'polyomino'
        ) {
          addError(report, `${loc}: Bileşik gölge/yansıma görseli eksik.`);
        }
        if (
          question.category === 'analogy' &&
          question.questionData?.mode !== 'visual_analogy'
        ) {
          addError(report, `${loc}: Görsel benzeşim sorusu üretilmedi.`);
        }
        signatures.add(canonicalize({
          category: question.category,
          promptText: question.promptText,
          visualData: question.visualData,
          questionData: question.questionData,
          options: question.options,
        }));
      });
    }
    TABLET_SIMULATION_AREAS.forEach((area) => {
      if (areaCounts[area] === 0) addError(report, `Sınıf ${grade}: ${area} alanından soru üretilmedi.`);
    });
    report.gradeProfiles[grade] = {
      questions: TABLET_SIMULATION_COUNTS.join('/'),
      secondsPerQuestion: TABLET_SIMULATION_SECONDS_BY_GRADE[grade],
      areas: TABLET_SIMULATION_AREAS.map((area) => `${area}:${areaCounts[area]}`).join(', '),
    };
  }
  report.crossTourUnique = signatures.size;
  return report;
}

async function main() {
  const rulesUrl = resolveEnginePath('src/config/gradeRules.js');
  if (!rulesUrl) {
    console.error(`${C.red}src/config/gradeRules.js bulunamadı!${C.reset}`);
    process.exit(1);
  }
  const { GRADE_RULES } = await import(rulesUrl);

  console.log(`\n${C.bold}${C.cyan}🔍 BİLSEM Zeka Atölyesi — Otomatik Soru Motoru Denetçisi${C.reset}`);
  console.log(`${C.dim}Her sınıf (1–4) ve her seviye (1–5) için ${TOURS_PER_COMBO} ardışık tur test ediliyor...${C.reset}`);

  const results = [
    await auditMatrix(GRADE_RULES),
    await auditCipher(GRADE_RULES),
    await auditSymmetry(),
    await auditWorkshop(),
    await auditPartWhole(GRADE_RULES),
    await auditLogic(GRADE_RULES),
    await auditTabletSimulation(GRADE_RULES),
  ].filter(Boolean);

  results.forEach(printReport);

  const totalTested = results.reduce((s, r) => s + r.tested, 0);
  const totalCritical = results.reduce((s, r) => s + r.criticalErrors.length + r.inTourDuplicates, 0);
  const totalWarnings = results.reduce((s, r) => s + r.warnings.length, 0);

  console.log(`\n${C.bold}══════════════════════════════════════════════════${C.reset}`);
  console.log(
    `  ÖZET: ${C.bold}${totalTested}${C.reset} soru denetlendi  |  ` +
      `${totalCritical === 0 ? C.green : C.red}Kritik Hata: ${totalCritical}${C.reset}  |  ` +
      `${totalWarnings === 0 ? C.green : C.yellow}Uyarı: ${totalWarnings}${C.reset}`
  );
  console.log(`${C.bold}══════════════════════════════════════════════════${C.reset}\n`);
}

main();