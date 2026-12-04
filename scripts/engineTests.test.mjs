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
    }
  }
});
