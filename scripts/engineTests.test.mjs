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

test('cipher tours contain valid shuffled options', async () => {
  const { generateCipherTour } = await import(cipherUrl);

  for (const grade of [1, 2, 3, 4]) {
    for (const level of [1, 2, 3, 4, 5]) {
      const tour = generateCipherTour(grade, level, 10);
      assert.equal(tour.length, 10);
      tour.forEach((q) => {
        assert.equal(q.options.some((option) => option.id === q.correctOptionId), true);
        assert.equal(q.options.length, grade <= 2 ? 4 : 5);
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

      test('workshop rounds scale by grade and never produce invalid answers', async () => {
        const { makeWorkshopRound } = await import(workshopUrl);
        const games = [
          'rotate_look',
          'constellation',
          'memory_wheel',
          'balance_scale',
          'rhythm_repeat',
        ];

        for (const grade of [1, 2, 3, 4]) {
          for (const level of [1, 2, 3, 4, 5]) {
            for (const gameId of games) {
              const round = makeWorkshopRound(gameId, grade, level, 0);

              if (gameId === 'rotate_look') {
                assert.equal(round.marked.length > 0, true);
                assert.equal(round.answer.length, round.marked.length);
                assert.equal(new Set(round.answer).size, round.answer.length);
                round.answer.forEach((index) => assert.equal(index >= 0 && index < round.size ** 2, true));
              }

              if (gameId === 'constellation') {
                assert.equal(round.sequence.length > 0, true);
                assert.equal(new Set(round.sequence).size, round.sequence.length);
              }

              if (gameId === 'memory_wheel') {
                assert.equal(round.numbers.length >= 3, true);
                assert.equal(round.numbers.length <= 10, true);
                round.numbers.forEach((number) => assert.equal(number >= 1 && number <= 9, true));
              }

              if (gameId === 'balance_scale') {
                assert.equal(['equal', 'left', 'right'].includes(round.answer), true);
              }

              if (gameId === 'rhythm_repeat') {
                assert.equal(round.sequence.length, 3 + level);
                round.sequence.forEach((tone) => assert.equal(round.tones.includes(tone), true));
              }
            }
          }
        }
      });
    }
  }
});
