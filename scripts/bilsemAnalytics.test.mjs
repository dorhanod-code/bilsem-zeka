import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeBilsemReadiness,
  buildCertificateSummary,
  buildWeeklyCoachTasks,
  getCurrentWeekKey,
} from '../src/services/bilsemAnalytics.js';

test('readiness analytics waits for at least 10 solved questions before assigning a percentile band', () => {
  const report = analyzeBilsemReadiness({
    id: 'p1',
    name: 'Deniz',
    grade: 2,
    stats: {
      matrix: { solved: 5, correct: 5, totalTimeMs: 45_000, difficulty: 2, adaptiveDifficulty: 2 },
    },
  });

  assert.equal(report.hasEnoughData, false);
  assert.equal(report.estimatedTopPercent, null);
  assert.equal(report.percentileLabel, 'Veri Toplanıyor');
});

test('readiness analytics computes top percentile band for strong multi-domain performance', () => {
  const strongCat = {
    solved: 10,
    correct: 9,
    totalTimeMs: 140_000,
    difficulty: 4,
    adaptiveDifficulty: 4,
    fastWrongCount: 0,
    slowCorrectCount: 0,
  };
  const report = analyzeBilsemReadiness({
    id: 'p2',
    name: 'Ece',
    grade: 3,
    stars: 640,
    stats: {
      matrix: strongCat,
      cipher: strongCat,
      part_whole: strongCat,
      analogy: strongCat,
      visual_classification: strongCat,
      visual_attention: strongCat,
      spatial: strongCat,
      shadow_reflection: strongCat,
      memory: strongCat,
      number_sequence: strongCat,
    },
  });

  assert.equal(report.hasEnoughData, true);
  assert.ok(report.readinessIndex >= 86, `expected >= 86, got ${report.readinessIndex}`);
  assert.equal(report.estimatedTopPercent, 10);
  assert.equal(report.domainScores.length, 4);
  assert.equal(report.corePracticed, 10);
});

test('weekly coach generates 7 distinct day tasks prioritizing weakest modules and mistakes', () => {
  const tasks = buildWeeklyCoachTasks({
    id: 'p3',
    name: 'Mert',
    grade: 4,
    dailyGoal: 15,
    mistakes: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }],
    stats: {
      matrix: { solved: 20, correct: 18, totalTimeMs: 220_000, difficulty: 3 },
      part_whole: { solved: 10, correct: 4, totalTimeMs: 150_000, difficulty: 1 },
    },
  });

  assert.equal(tasks.length, 7);
  assert.deepEqual(
    tasks.map((t) => t.key),
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  );
  assert.match(tasks[3].title, /Hata Kutusu/);
  assert.match(getCurrentWeekKey(new Date('2026-12-05T12:00:00')), /^\d{4}-W-\d{2}-\d{2}$/);
});

test('certificate summary formats grade 4 as İleri Gelişim Seviyesi with stable serial code', () => {
  const cert = buildCertificateSummary({
    id: 'p4',
    name: 'Elif',
    grade: 4,
    stars: 520,
    stats: {
      matrix: { solved: 12, correct: 11, totalTimeMs: 160_000, difficulty: 4 },
    },
  });

  assert.equal(cert.gradeLabel, 'İleri Gelişim Seviyesi');
  assert.equal(cert.rankName, 'Mantık Kaptanı');
  assert.match(cert.serialCode, /^BZA-\d{4}-\d{6}$/);
});
