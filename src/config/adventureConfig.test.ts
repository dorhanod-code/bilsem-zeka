import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVENTURE_ZONES,
  ADVENTURE_NODES,
  ENDLESS_GALAXY_NODE,
  WEEKLY_CHEST_REWARD,
  MAX_ADVENTURE_MASTERY_STARS,
  getEligibleAdventureCategories,
  computeBlendedAdventureDifficulty,
  evaluateAdventureOutcome,
  getIsoWeekKey,
  getWeeklyChestState,
  computeAdventureMastery,
  getZoneForNode,
  getNextAdventureNode,
} from './adventureConfig.js';

test('5 biomes include Çam Ormanı and cover all 16 stops cleanly', () => {
  assert.equal(ADVENTURE_ZONES.length, 5);
  assert.ok(ADVENTURE_ZONES.some((z) => z.id === 'pine_forest' && z.name === 'Çam Ormanı'));
  assert.equal(ADVENTURE_NODES.length, 16);

  for (let i = 0; i < 16; i++) {
    const node = ADVENTURE_NODES[i];
    assert.equal(node.step, i + 1);
    assert.ok(node.storyLine && node.storyLine.length > 10, `Step ${node.step} missing storyLine`);
    const zone = getZoneForNode(node);
    assert.equal(zone.id, node.zoneId);
  }
});

test('Backwards compatibility: reward stops stay at 5, 10, 14, and final 16', () => {
  assert.equal(ADVENTURE_NODES[4].type, 'egg');
  assert.equal(ADVENTURE_NODES[9].type, 'chest');
  assert.equal(ADVENTURE_NODES[13].type, 'egg');
  assert.equal(ADVENTURE_NODES[15].isFinal, true);
  assert.equal(ADVENTURE_NODES[15].isZoneBoss, true);
});

test('3 embedded workshop mini-missions and 4 zone bosses exist with valid config', () => {
  const workshops = ADVENTURE_NODES.filter((n) => n.type === 'workshop');
  assert.equal(workshops.length, 3);
  assert.deepEqual(
    workshops.map((w) => w.workshopGameId),
    ['symmetry', 'constellation', 'balance_scale']
  );
  workshops.forEach((w) => {
    assert.equal(w.questionCount, 3);
    assert.equal(w.minCorrect, 2);
  });

  const bosses = ADVENTURE_NODES.filter((n) => n.isZoneBoss);
  assert.equal(bosses.length, 4);
  assert.deepEqual(
    bosses.map((b) => b.step),
    [4, 7, 13, 16]
  );
});

test('Grade 1 excludes reading-heavy verbal_antonym and number_sequence', () => {
  const allCats = [
    'matrix',
    'verbal_antonym',
    'number_sequence',
    'visual_attention',
    'part_whole',
  ];
  const g1 = getEligibleAdventureCategories(
    1,
    ['verbal_antonym', 'matrix'],
    allCats
  );
  assert.ok(!g1.all.includes('verbal_antonym'));
  assert.ok(!g1.all.includes('number_sequence'));
  assert.deepEqual(g1.primary, ['matrix']);

  const g2 = getEligibleAdventureCategories(
    2,
    ['verbal_antonym', 'matrix'],
    allCats
  );
  assert.ok(g2.primary.includes('verbal_antonym'));
  assert.ok(g2.all.includes('number_sequence'));
});

test('Blended adventure difficulty progresses with stop level while honoring adaptation', () => {
  assert.equal(computeBlendedAdventureDifficulty(1, 1), 1);
  assert.equal(computeBlendedAdventureDifficulty(5, 5), 5);
  assert.ok(
    computeBlendedAdventureDifficulty(5, 2) > computeBlendedAdventureDifficulty(1, 2)
  );
  assert.ok(computeBlendedAdventureDifficulty(99, 99) <= 5);
  assert.ok(computeBlendedAdventureDifficulty(0, 0) >= 1);
});

test('Fair star & pass alignment for 5-question missions and 3-round workshops', () => {
  // 5-question mission (minCorrect: 3)
  assert.deepEqual(evaluateAdventureOutcome({ correct: 2, total: 5, minCorrect: 3 }), {
    passed: false,
    earnedLevelStars: 0,
  });
  assert.deepEqual(evaluateAdventureOutcome({ correct: 3, total: 5, minCorrect: 3 }), {
    passed: true,
    earnedLevelStars: 1,
  });
  assert.deepEqual(evaluateAdventureOutcome({ correct: 4, total: 5, minCorrect: 3 }), {
    passed: true,
    earnedLevelStars: 2,
  });
  assert.deepEqual(evaluateAdventureOutcome({ correct: 5, total: 5, minCorrect: 3 }), {
    passed: true,
    earnedLevelStars: 3,
  });

  // 3-round workshop mini-mission (minCorrect: 2)
  assert.deepEqual(evaluateAdventureOutcome({ correct: 1, total: 3, minCorrect: 2 }), {
    passed: false,
    earnedLevelStars: 0,
  });
  assert.deepEqual(evaluateAdventureOutcome({ correct: 2, total: 3, minCorrect: 2 }), {
    passed: true,
    earnedLevelStars: 2,
  });
  assert.deepEqual(evaluateAdventureOutcome({ correct: 3, total: 3, minCorrect: 2 }), {
    passed: true,
    earnedLevelStars: 3,
  });
});

test('Weekly Explorer Chest unlocks at 3/3 missions and prevents double-claim in same week', () => {
  const now = new Date('2026-12-06T12:00:00Z');
  const weekKey = getIsoWeekKey(now);
  assert.match(weekKey, /^\d{4}-W\d{2}$/);
  assert.equal(WEEKLY_CHEST_REWARD.stars, 75);

  const twoDone = getWeeklyChestState(
    {
      adventureHistory: [
        { date: '2026-12-05T10:00:00Z' },
        { date: '2026-12-04T10:00:00Z' },
      ],
    },
    now
  );
  assert.equal(twoDone.canClaimWeeklyChest, false);

  const threeDone = getWeeklyChestState(
    {
      adventureHistory: [
        { date: '2026-12-06T08:00:00Z' },
        { date: '2026-12-05T10:00:00Z' },
        { date: '2026-12-04T10:00:00Z' },
      ],
    },
    now
  );
  assert.equal(threeDone.canClaimWeeklyChest, true);
  assert.equal(threeDone.weeklyClaimed, false);

  const alreadyClaimed = getWeeklyChestState(
    {
      adventureWeeklyClaimedKey: weekKey,
      adventureHistory: [
        { date: '2026-12-06T08:00:00Z' },
        { date: '2026-12-05T10:00:00Z' },
        { date: '2026-12-04T10:00:00Z' },
      ],
    },
    now
  );
  assert.equal(alreadyClaimed.canClaimWeeklyChest, false);
  assert.equal(alreadyClaimed.weeklyClaimed, true);
});

test('Mastery tracking computes 39 max stars, improvable stop, and post-16 completion', () => {
  assert.equal(MAX_ADVENTURE_MASTERY_STARS, 39);
  assert.equal(ENDLESS_GALAXY_NODE.isEndless, true);
  assert.equal(ENDLESS_GALAXY_NODE.bonusStars, 40);

  const partial = computeAdventureMastery({
    adventureStep: 17,
    adventureStars: { 1: 3, 2: 2, 3: 3, 4: 3, 6: 3, 7: 3, 8: 3, 9: 3, 11: 3, 12: 3, 13: 3, 15: 3, 16: 3 },
  });
  assert.equal(partial.isSeasonComplete, true);
  assert.equal(partial.earnedStars, 38);
  assert.equal(partial.nextImprovableNode?.step, 2);
  assert.equal(partial.isAllPerfect, false);

  assert.equal(getNextAdventureNode(4)?.step, 5);
  assert.equal(getNextAdventureNode(16), null);
});
