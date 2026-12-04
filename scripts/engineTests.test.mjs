import { register } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

register(`data:text/javascript,${encodeURIComponent(`
  export async function resolve(specifier, context, nextResolve) {
    try {
      return await nextResolve(specifier, context);
    } catch (err) {
      if ((specifier.startsWith('./') || specifier.startsWith('../')) && !specifier.endsWith('.js')) {
        return await nextResolve(specifier + '.js', context);
      }
      throw err;
    }
  }
`)}`);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const matrixUrl = pathToFileURL(path.join(root, 'src/engines/matrixEngine.js')).href;
const cipherUrl = pathToFileURL(path.join(root, 'src/engines/cipherEngine.js')).href;
const symmetryUrl = pathToFileURL(path.join(root, 'src/engines/symmetryEngine.js')).href;
const workshopUrl = pathToFileURL(path.join(root, 'src/engines/workshopEngine.js')).href;
const partWholeUrl = pathToFileURL(path.join(root, 'src/engines/partWholeEngine.js')).href;
const logicUrl = pathToFileURL(path.join(root, 'src/engines/logicEngine.js')).href;
const tabletSimulationUrl = pathToFileURL(path.join(root, 'src/engines/tabletSimulationEngine.js')).href;
const adaptiveLearningUrl = pathToFileURL(path.join(root, 'src/services/adaptiveLearning.js')).href;
const parentPinUrl = pathToFileURL(path.join(root, 'src/services/parentPinService.js')).href;
const firestoreSerializationUrl = pathToFileURL(path.join(root, 'src/services/firestoreSerialization.js')).href;

test('matrix tours contain unique valid answers', async () => {
  const { generateMatrixTour } = await import(matrixUrl);
  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      const tour = generateMatrixTour(grade, level, 10);
      assert.equal(tour.length, 10);
      assert.equal(new Set(tour.map((q) => q.id)).size, 10);
      tour.forEach((q) => {
        assert.equal(q.options.some((option) => option.id === q.correctOptionId), true);
        assert.equal(q.options.length, grade <= 2 ? 4 : 5);
      });
    }
  }
});

test('matrix Latin-square rules remain valid with randomized row and column patterns', async () => {
  const { generateMatrixQuestion } = await import(matrixUrl);
  for (const grade of [2, 3, 4]) {
    const patterns = new Set();
    for (let index = 0; index < 100; index += 1) {
      const question = generateMatrixQuestion(grade, 1);
      if (question.visualData.layout !== 'grid') continue;

      const answer = question.options.find((option) => option.id === question.correctOptionId).visualData;
      const grid = question.visualData.grid.map((row) =>
        row.map((cell) => cell || answer)
      );
      const lines = [
        ...grid,
        ...[0, 1, 2].map((column) => grid.map((row) => row[column])),
      ];
      for (const line of lines) {
        const uniqueShapes = new Set(line.map((cell) => cell.shape)).size;
        const uniqueColors = new Set(line.map((cell) => cell.color)).size;
        assert.equal(uniqueShapes === 3 || uniqueColors === 3, true);
      }
      const shapeValues = [...new Set(grid.flat().map((cell) => cell.shape))];
      const colorValues = [...new Set(grid.flat().map((cell) => cell.color))];
      const getPattern = (field, values) => grid
        .map((row) => row.map((cell) => values.indexOf(cell[field])).join(''))
        .join('/');
      patterns.add(`${getPattern('shape', shapeValues)}|${getPattern('color', colorValues)}`);
    }
    assert.equal(patterns.size > 1, true);
  }
});

test('matrix advanced sequences include a valid 45-degree rotation rule', async () => {
  const { generateMatrixQuestion } = await import(matrixUrl);
  for (const grade of [2, 3]) {
    const questions = Array.from({ length: 150 }, () => generateMatrixQuestion(grade, 4));
    const rotated = questions.filter((question) => question.ruleType === 'rotation_45');
    assert.equal(rotated.length > 0, true);
    rotated.forEach((question) => {
      const visible = question.visualData.sequence;
      assert.equal(visible.length, 5);
      assert.equal(visible.at(-1), null);
      const answer = question.options.find((option) => option.id === question.correctOptionId).visualData;
      assert.equal(((answer.rotation - visible[visible.length - 2].rotation + 360) % 360), 45);
      assert.equal(new Set(question.options.map((option) => JSON.stringify(option.visualData))).size, question.options.length);
    });
  }
});

test('cipher tours contain valid shuffled options', async () => {
  const { generateCipherTour } = await import(cipherUrl);
  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      const tour = generateCipherTour(grade, level, 10);
      assert.equal(tour.length, 10);
      tour.forEach((q) => {
        assert.equal(q.options.some((option) => option.id === q.correctOptionId), true);
        assert.equal(q.options.length, grade <= 2 ? 4 : 5);
        if (level > 1) assert.notEqual(q.variant, 'legend');
        if (grade === 1 && level === 3) assert.equal(q.variant, 'clue_rows');
        if (grade === 1 && level === 4) {
          assert.equal(q.variant, 'reverse_legend');
          const symbolDigits = new Map(q.legend.map(({ symbol, digit }) => [symbol, digit]));
          const expected = [...q.target.values].reverse().map((symbol) => symbolDigits.get(symbol));
          assert.deepEqual(
            q.options.find((option) => option.id === q.correctOptionId).values,
            expected
          );
        }
        if (grade === 1 && level === 5) {
          assert.equal(q.variant, 'single_step_machine');
          const symbolDigits = new Map(q.legend.map(({ symbol, digit }) => [symbol, digit]));
          const expected = q.target.values.map((symbol) => symbolDigits.get(symbol) + 1);
          assert.deepEqual(
            q.options.find((option) => option.id === q.correctOptionId).values,
            expected
          );
        }
      });
    }
  }
});

test('symmetry solutions are exact reflections', async () => {
  const { generateSymmetryTour } = await import(symmetryUrl);
  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      const tour = generateSymmetryTour(grade, level, 5);
      assert.equal(tour.length, 5);
      tour.forEach((puzzle) => {
        for (let r = 0; r < puzzle.rows; r += 1) {
          for (let c = 0; c < puzzle.cols; c += 1) {
            if (puzzle.axis === 'vertical') {
              assert.equal(puzzle.solution[r][puzzle.cols - 1 - c], puzzle.source[r][c]);
            } else if (puzzle.axis === 'horizontal') {
              assert.equal(puzzle.solution[puzzle.rows - 1 - r][c], puzzle.source[r][c]);
            }
          }
        }
      });
    }
  }
});

test('workshop rounds scale by grade and never produce invalid answers', async () => {
  const { makeWorkshopRound } = await import(workshopUrl);
  const games = ['rotate_look', 'constellation', 'memory_wheel', 'balance_scale', 'rhythm_repeat'];

  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      for (const gameId of games) {
        const round = makeWorkshopRound(gameId, grade, level, 0);
        if (gameId === 'rotate_look') {
          assert.equal(round.answer.length, round.marked.length);
          assert.equal(new Set(round.answer).size, round.answer.length);
        }
        if (gameId === 'constellation') {
          assert.equal(new Set(round.sequence).size, round.sequence.length);
        }
        if (gameId === 'memory_wheel') {
          assert.equal(round.numbers.length >= 3, true);
          round.numbers.forEach((number) => assert.equal(number >= 1 && number <= 9, true));
        }
        if (gameId === 'balance_scale') {
          assert.equal(['equal', 'left', 'right'].includes(round.answer), true);
        }
        if (gameId === 'rhythm_repeat') {
          assert.equal(round.sequence.length, 3 + level);
        }
      }
    }
  }
});

test('part-whole tours contain unique valid visual answers', async () => {
  const { generatePartWholeTour } = await import(partWholeUrl);
  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      const tour = generatePartWholeTour(grade, level, 10);
      assert.equal(tour.length, 10);
      assert.equal(tour.every((q) => q.options.length === (grade <= 2 ? 4 : 5)), true);
      tour.forEach((q) => {
        assert.equal(q.options.some((option) => option.id === q.correctOptionId), true);
        assert.equal(q.visualData.gridSize, grade <= 2 ? 2 : 3);
        assert.equal(q.visualData.grid.flat().filter((cell) => cell === null).length, 1);
        const [first, second] = q.visualData.gridSize === 2
          ? [q.visualData.grid[0][1].slices, q.visualData.grid[1][0].slices]
          : [q.visualData.grid[2][0].slices, q.visualData.grid[2][1].slices];
        const expected = q.questionData.operation === 'xor'
          ? [...first.filter((slice) => !second.includes(slice)), ...second.filter((slice) => !first.includes(slice))]
            .sort((a, b) => a - b)
          : [...new Set([...first, ...second])].sort((a, b) => a - b);
        const correct = q.options.find((option) => option.id === q.correctOptionId);
        assert.deepEqual(correct.slices, expected);
        if (grade === 1) assert.equal(q.questionData.operation, 'union');
        if (grade === 2 && q.questionData.operation === 'xor') {
          assert.deepEqual(q.visualData.ruleExample.first, [0, 1]);
          assert.deepEqual(q.visualData.ruleExample.second, [1, 2]);
          assert.deepEqual(q.visualData.ruleExample.result, [0, 2]);
        }
      });
    }
  }
});

test('part-whole generation bounds retries when random generation repeats', async () => {
  const { generatePartWholeTour } = await import(partWholeUrl);
  const originalRandom = Math.random;
  Math.random = () => 0;
  try {
    assert.throws(
      () => generatePartWholeTour(2, 1, 11),
      /benzersiz soru üretilemedi/
    );
  } finally {
    Math.random = originalRandom;
  }
});

test('logic questions have one unique correct option at every grade and difficulty', async () => {
  const { makeLogicQuestion } = await import(logicUrl);
  const categories = [
    'analogy',
    'number_sequence',
    'verbal_antonym',
    'memory',
    'spatial',
    'shadow_reflection',
  ];

  for (const grade of [1, 2, 3, 4]) {
    for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
      categories.forEach((category, index) => {
        const question = makeLogicQuestion(category, grade, index + difficulty, difficulty);
        assert.equal(question.options.length, grade <= 2 ? 4 : 5);
        assert.equal(new Set(question.options.map((option) => option.value)).size, question.options.length);
        assert.equal(question.options.filter((option) => option.id === question.correctOptionId).length, 1);
        assert.equal(question.promptText.length > 0, true);
        assert.equal(question.explanation.length > 0, true);
        assert.equal(question.difficulty, difficulty);
      });
    }
  }
});

test('logic tours vary word content by grade and difficulty and avoid repeated reflections', async () => {
  const { generateLogicTour, makeLogicQuestion } = await import(logicUrl);
  assert.notEqual(
    makeLogicQuestion('analogy', 1, 0, 1).promptText,
    makeLogicQuestion('analogy', 4, 0, 5).promptText
  );
  assert.notEqual(
    makeLogicQuestion('verbal_antonym', 1, 0, 1).promptText,
    makeLogicQuestion('verbal_antonym', 4, 0, 5).promptText
  );

  const reflections = generateLogicTour('shadow_reflection', 1, 10, 1, () => 0.37);
  assert.equal(new Set(reflections.map((question) => question.promptText)).size, 10);
});

test('logic memory prompts do not reveal the sequence before the recall phase', async () => {
  const { makeLogicQuestion } = await import(logicUrl);
  for (const grade of [1, 2, 3, 4]) {
    for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
      const question = makeLogicQuestion('memory', grade, 4, difficulty);
      const sequence = question.questionData.sequence;
      assert.equal(sequence.length, (grade <= 2 ? 3 : 4) + (difficulty >= 4 ? 1 : 0));
      assert.equal(question.promptText.includes(sequence.join(' → ')), false);
      assert.equal(question.options.filter((option) => sequence.includes(option.value)).length, 1);
      assert.equal(
        question.options.find((option) => option.id === question.correctOptionId).value,
        sequence[4 % sequence.length]
      );
    }
  }
});

test('spatial logic includes valid cube-count, side-view, and paper-fold questions', async () => {
  const { makeLogicQuestion } = await import(logicUrl);
  const random = () => 0.37;

  for (const grade of [1, 2, 3, 4]) {
    const optionCount = grade <= 2 ? 4 : 5;
    const cubeCount = makeLogicQuestion('spatial', grade, 1, 3, random);
    const total = cubeCount.visualData.stacks.flat().reduce((sum, height) => sum + height, 0);
    assert.equal(cubeCount.questionData.mode, 'cube_stack_count');
    assert.equal(cubeCount.options.find((option) => option.id === cubeCount.correctOptionId).value, total);
    cubeCount.visualData.stacks.forEach((row) => {
      row.forEach((height) => {
        assert.equal(height >= 1, true);
        assert.equal(height <= 3, true);
      });
      assert.equal(row[0] >= row[1] && row[1] >= row[2], true);
    });
    for (let rowIndex = 1; rowIndex < 3; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
        assert.equal(
          cubeCount.visualData.stacks[rowIndex - 1][columnIndex] >=
            cubeCount.visualData.stacks[rowIndex][columnIndex],
          true
        );
      }
    }

    const cubeView = makeLogicQuestion('spatial', grade, 2, 3, random);
    const expectedProjection = cubeView.visualData.stacks.map((row) => Math.max(...row));
    const correctView = cubeView.options.find((option) => option.id === cubeView.correctOptionId);
    assert.equal(cubeView.questionData.mode, 'cube_right_view');
    assert.deepEqual(correctView.visualData.heights, expectedProjection);
    assert.equal(expectedProjection[0] >= expectedProjection[1], true);
    assert.equal(expectedProjection[1] >= expectedProjection[2], true);
    assert.equal(new Set(cubeView.options.map((option) => option.value)).size, optionCount);

    const fold = makeLogicQuestion('spatial', grade, 3, 3, random);
    const cut = fold.questionData.cut;
    const expectedHoles = [
      `${cut.row},${cut.column}`,
      `${cut.row},${3 - cut.column}`,
      `${3 - cut.row},${cut.column}`,
      `${3 - cut.row},${3 - cut.column}`,
    ].sort();
    const correctFold = fold.options.find((option) => option.id === fold.correctOptionId);
    assert.equal(fold.questionData.mode, 'paper_folding');
    assert.deepEqual(
      correctFold.visualData.holes.map(([row, column]) => `${row},${column}`).sort(),
      expectedHoles
    );
    assert.equal(new Set(fold.options.map((option) => option.value)).size, optionCount);
    assert.equal(fold.options.length, optionCount);
    fold.options.forEach((option) => assert.equal(option.visualData.holes.length, 4));
  }

  const projectionVariants = new Set();
  for (let seed = 1; seed <= 20; seed += 1) {
    let state = seed * 100000003;
    const seededRandom = () => {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
    projectionVariants.add(
      makeLogicQuestion('spatial', 3, 2, 3, seededRandom).questionData.projection.join(',')
    );
  }
  assert.ok(projectionVariants.size > 1);
});

test('adaptive adventure plans prioritize skills below 70 percent while mixing active modules', async () => {
  const { createAdaptiveCategoryPlan, updateResponsePatternStats } = await import(adaptiveLearningUrl);
  const categories = ['matrix', 'cipher', 'memory'];
  const profile = {
    stats: {
      matrix: { solved: 10, correct: 6 },
      cipher: { solved: 10, correct: 9 },
      memory: { solved: 10, correct: 10 },
    },
  };
  const plan = createAdaptiveCategoryPlan(profile, categories, 12, () => 0.1);

  assert.equal(plan.length, 12);
  assert.deepEqual(new Set(plan.slice(0, 3)), new Set(categories));
  assert.ok(plan.filter((category) => category === 'matrix').length >
    plan.filter((category) => category === 'cipher').length);
  assert.deepEqual(createAdaptiveCategoryPlan(profile, [], 5), []);

  const initial = { fastWrongCount: 2, slowCorrectCount: 3 };
  assert.deepEqual(
    updateResponsePatternStats(initial, { isCorrect: false, responseTimeMs: 7999 }),
    { fastWrongCount: 3, slowCorrectCount: 3 }
  );
  assert.deepEqual(
    updateResponsePatternStats(initial, { isCorrect: false, responseTimeMs: 8000 }),
    { fastWrongCount: 2, slowCorrectCount: 3 }
  );
  assert.deepEqual(
    updateResponsePatternStats(initial, { isCorrect: true, responseTimeMs: 40001 }),
    { fastWrongCount: 2, slowCorrectCount: 4 }
  );
  assert.deepEqual(
    updateResponsePatternStats(initial, { isCorrect: false, responseTimeMs: 1000, answered: false }),
    initial
  );
});

test('parent PIN credentials are salted, validated, and verified', async () => {
  const { createParentPinCredential, verifyParentPin } = await import(parentPinUrl);
  const credential = await createParentPinCredential('4826');

  assert.notEqual(credential.parentPinHash, '4826');
  assert.equal(await verifyParentPin('4826', credential), true);
  assert.equal(await verifyParentPin('4827', credential), false);
  await assert.rejects(() => createParentPinCredential('123'), /4 rakamdan/);
});

test('Firestore serialization round-trips nested visual arrays without nested array values', async () => {
  const { decodeFirestoreData, encodeFirestoreData } = await import(firestoreSerializationUrl);
  const source = {
    question: {
      visualData: {
        grid: [[{ shape: 'circle' }, null], [null, { shape: 'star' }]],
        stacks: [[3, 2], [1, 1]],
        holes: [[0, 0], [3, 3]],
      },
      options: [{ values: [1, 2] }, { values: [3, 4] }],
    },
  };
  const encoded = encodeFirestoreData(source);

  const assertNoNestedArrays = (value) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        assert.equal(Array.isArray(item), false);
        assertNoNestedArrays(item);
      });
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(assertNoNestedArrays);
    }
  };

  assertNoNestedArrays(encoded);
  assert.doesNotThrow(() => JSON.stringify(encoded));
  assert.deepEqual(decodeFirestoreData(encoded), source);
});

test('Firestore decoding reports malformed nested-array payloads', async () => {
  const { decodeFirestoreData } = await import(firestoreSerializationUrl);
  assert.throws(
    () => decodeFirestoreData({ __bilsemNestedArrayJson: '[invalid' }),
    /Firestore iç içe dizi verisi çözümlenemedi/
  );
});

test('tablet simulations cover all areas, progress in difficulty, and use grade-specific rules', async () => {
  const {
    generateTabletSimulationQuestions,
    TABLET_SIMULATION_AREAS,
    TABLET_SIMULATION_SECONDS_BY_GRADE,
    VISUAL_MEMORY_SECONDS_BY_GRADE,
  } = await import(tabletSimulationUrl);

  assert.deepEqual(TABLET_SIMULATION_SECONDS_BY_GRADE, { 1: 60, 2: 55, 3: 50, 4: 45 });
  assert.deepEqual(VISUAL_MEMORY_SECONDS_BY_GRADE, { 1: 5, 2: 5, 3: 5, 4: 4 });
  assert.equal(TABLET_SIMULATION_AREAS.length, 7);

  for (const grade of [1, 2, 3, 4]) {
    for (const count of [40, 49]) {
      const questions = generateTabletSimulationQuestions(grade, count);
      assert.equal(questions.length, count);
      assert.deepEqual(
        new Set(questions.map((question) => question.category)),
        new Set(TABLET_SIMULATION_AREAS)
      );
      questions.forEach((question, index) => {
        const expectedLevel = Math.min(5, Math.floor((index * 5) / count) + 1);
        assert.equal(question.simulationLevel, expectedLevel);
        assert.equal(question.options.some((option) => option.id === question.correctOptionId), true);
        assert.equal(question.options.length, grade <= 2 ? 4 : 5);
        assert.equal(
          new Set(question.options.map((option) => JSON.stringify(
            option.visualData || option.values || option.value || option.slices
          ))).size,
          question.options.length
        );
        if (question.category === 'cipher' && grade === 1) {
          assert.equal(question.sourceLevel <= 2, true);
        }
        if (question.category === 'memory') {
          const optionCount = grade <= 2 ? 4 : 5;
          assert.equal(question.questionData.previewDurationSec, VISUAL_MEMORY_SECONDS_BY_GRADE[grade]);
          assert.equal(question.options.length, optionCount);
          assert.equal(new Set(question.options.map((option) => JSON.stringify(option.visualData.grid))).size, optionCount);
          assert.equal(question.options.filter((option) => option.id === question.correctOptionId).length, 1);
        }
        if (question.category === 'part_whole') {
          assert.equal(question.visualData.layout, 'part_whole');
          assert.equal(question.visualData.grid.flat().filter((cell) => cell === null).length, 1);
          assert.equal(
            question.options.find((option) => option.id === question.correctOptionId).kind,
            'quad'
          );
        }
        if (question.category === 'spatial') {
          assert.ok(['cube_stack_count', 'cube_right_view', 'paper_folding'].includes(question.questionData.mode));
          assert.ok(question.visualData?.kind);
        }
        if (question.category === 'shadow_reflection') {
          assert.equal(question.visualData.kind, 'reflection');
          assert.ok(question.visualData.source);
          assert.ok(['dikey', 'yatay'].includes(question.visualData.axis));
        }
        if (question.category === 'analogy' && grade === 1) {
          assert.equal(question.questionData.mode, 'visual_analogy');
          const [source, result, secondSource, missing] = question.visualData.sequence;
          assert.equal(source.scale, 'sm');
          assert.equal(result.scale, question.simulationLevel <= 2 ? 'md' : 'lg');
          assert.equal(source.shape, result.shape);
          assert.equal(source.color, result.color);
          assert.equal(secondSource.scale, 'sm');
          assert.equal(missing, null);
          const correct = question.options.find((option) => option.id === question.correctOptionId);
          assert.equal(correct.visualData.shape, secondSource.shape);
          assert.equal(correct.visualData.color, secondSource.color);
          assert.equal(correct.visualData.scale, result.scale);
        }
      });
    }
  }
});

test('tablet simulation rejects unsupported grades and question counts', async () => {
  const { generateTabletSimulationQuestions } = await import(tabletSimulationUrl);
  assert.throws(() => generateTabletSimulationQuestions(5, 40), RangeError);
  assert.throws(() => generateTabletSimulationQuestions(2, 45), RangeError);
});
