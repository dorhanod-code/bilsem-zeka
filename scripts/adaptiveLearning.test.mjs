import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adaptiveUrl = pathToFileURL(path.join(root, 'src/services/adaptiveLearning.js')).href;

test('adaptive difficulty increases after three consecutive correct answers', async () => {
  const { updateAdaptiveProgress } = await import(adaptiveUrl);
  let stats = { adaptiveDifficulty: 2, adaptiveStreak: 0 };

  stats = updateAdaptiveProgress(stats, true);
  stats = updateAdaptiveProgress(stats, true);
  assert.equal(stats.adaptiveDifficulty, 2);
  stats = updateAdaptiveProgress(stats, true);

  assert.equal(stats.adaptiveDifficulty, 3);
  assert.equal(stats.adaptiveStreak, 0);
});

test('adaptive difficulty decreases after two consecutive wrong answers and stays bounded', async () => {
  const { updateAdaptiveProgress } = await import(adaptiveUrl);
  let stats = { adaptiveDifficulty: 2, adaptiveStreak: 0 };

  stats = updateAdaptiveProgress(stats, false);
  stats = updateAdaptiveProgress(stats, false);
  assert.equal(stats.adaptiveDifficulty, 1);
  assert.equal(stats.adaptiveStreak, 0);

  stats = updateAdaptiveProgress(stats, false);
  stats = updateAdaptiveProgress(stats, false);
  assert.equal(stats.adaptiveDifficulty, 1);

  stats = { adaptiveDifficulty: 5, adaptiveStreak: 2 };
  stats = updateAdaptiveProgress(stats, true);
  assert.equal(stats.adaptiveDifficulty, 5);
});

test('correct answers break a wrong-answer streak', async () => {
  const { updateAdaptiveProgress } = await import(adaptiveUrl);
  const stats = updateAdaptiveProgress({ adaptiveDifficulty: 3, adaptiveStreak: -1 }, true);

  assert.equal(stats.adaptiveDifficulty, 3);
  assert.equal(stats.adaptiveStreak, 0);
});
