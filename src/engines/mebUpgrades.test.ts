import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  generateTabletSimulationQuestions,
  getCutoffReference,
  RECOMMENDED_COUNT_BY_GRADE,
  TABLET_SIMULATION_AREAS,
  TABLET_SIMULATION_COUNTS,
} from './tabletSimulationEngine.js';
import {
  generateFigureGroundQuestion,
  generatePictorialAnalogyQuestion,
  generatePictorialClassificationQuestion,
  generateSilhouetteShadowQuestion,
  generateStoryOrderQuestion,
} from './pictorialEngine.js';
import { generateAnalogyQuestion } from './analogyEngine.js';
import { generateVisualClassificationQuestion } from './visualClassificationEngine.js';
import { generateShadowReflectionQuestion } from './shadowEngine.js';
import { generateVisualMemoryQuestion } from './memoryEngine.js';
import { generatePartWholeTour } from './partWholeEngine.js';
import { generateVisualAttentionQuestion } from './visualAttentionEngine.js';
import { generateLogicTour, makeLogicQuestion } from './logicEngine.js';
import { getTestLevelInfo, TEST_LEVEL_INFO } from '../config/testLevelInfo.js';
import {
  getLocalAudioCandidates,
  resolveAuditoryTokenAudioKey,
  resolveLocalAudioKey,
  selectPreferredTurkishVoice,
} from '../config/voices.js';
import { COGNITIVE_DOMAINS, analyzeBilsemReadiness } from '../services/bilsemAnalytics.js';

describe('MEB Tablet Simulation Engine', () => {
  it('supports 30, 40, 60, and 70 question counts with grade-appropriate recommendations', () => {
    assert.deepEqual(TABLET_SIMULATION_COUNTS, [30, 40, 60, 70]);
    assert.equal(RECOMMENDED_COUNT_BY_GRADE[1], 60);
    assert.equal(RECOMMENDED_COUNT_BY_GRADE[2], 70);
    assert.equal(RECOMMENDED_COUNT_BY_GRADE[3], 70);
  });

  it('includes all 11 MEB cognitive areas and generates valid reading-free questions for Grade 1', () => {
    assert.equal(TABLET_SIMULATION_AREAS.length, 11);
    assert.ok(TABLET_SIMULATION_AREAS.includes('visual_classification'));
    assert.ok(TABLET_SIMULATION_AREAS.includes('visual_attention'));
    assert.ok(TABLET_SIMULATION_AREAS.includes('story_order'));
    assert.ok(TABLET_SIMULATION_AREAS.includes('figure_ground'));

    const questions = generateTabletSimulationQuestions(1, 60, { visualOnly: true });
    assert.equal(questions.length, 60);

    const seenAreas = new Set();
    for (const q of questions) {
      seenAreas.add(q.category);
      assert.ok(Array.isArray(q.options) && q.options.length >= 4, `Expected options for ${q.category}`);
      assert.ok(
        q.options.some((o) => o.id === q.correctOptionId),
        `Missing correctOptionId for ${q.category}`
      );
      // Grade 1 / visualOnly must never produce text-only opposite_faces spatial questions
      assert.notEqual(q.questionData?.mode, 'opposite_faces');
      assert.notEqual(q.questionData?.mode, 'missing_to_prism');
    }
    assert.equal(seenAreas.size, 11, 'All 11 MEB areas should appear in a 60-question exam');
  });

  it('scales cutoff reference proportionally across 30/40/60/70 totals', () => {
    const c30 = getCutoffReference(1, 30);
    const c60 = getCutoffReference(1, 60);
    assert.ok(c60 > c30);
    assert.ok(c60 >= 40 && c60 <= 56);
  });
});

describe('Local Dual-Folder Audio Architecture (Emel + Leda)', () => {
  it('preserves Leda WAV -> Emel MP3 priority and Emel-only for non-Leda profiles', () => {
    assert.deepEqual(getLocalAudioCandidates('prompt_story_order', 'cocuk'), [
      '/audio/leda/prompt_story_order.wav',
      '/audio/prompt_story_order.mp3',
    ]);
    assert.deepEqual(getLocalAudioCandidates('prompt_story_order', 'ogretmen'), [
      '/audio/prompt_story_order.mp3',
    ]);
  });

  it('resolves new sub-mode and pictorial prompt keys accurately', () => {
    assert.equal(resolveLocalAudioKey({ category: 'story_order' }).key, 'prompt_story_order');
    assert.equal(resolveLocalAudioKey({ category: 'figure_ground' }).key, 'prompt_figure_ground');
    assert.equal(
      resolveLocalAudioKey({ category: 'memory', subMode: 'changed_frame' }).key,
      'prompt_memory_change'
    );
    assert.equal(
      resolveLocalAudioKey({ category: 'part_whole', subMode: 'part_xor' }).key,
      'prompt_part_xor'
    );
  });

  it('resolves auditory memory token keys for digits and Turkish letters', () => {
    assert.equal(resolveAuditoryTokenAudioKey('7'), 'token_7');
    assert.equal(resolveAuditoryTokenAudioKey('A'), 'token_a');
    assert.equal(resolveAuditoryTokenAudioKey('Ç'), 'token_c_tr');
    assert.equal(resolveAuditoryTokenAudioKey('Ş'), 'token_s_tr');
  });

  it('still excludes Tolga from browser speechSynthesis voice selection', () => {
    const fakeVoices = [
      { name: 'Microsoft Tolga - Turkish (Turkey)', lang: 'tr-TR' },
      { name: 'Microsoft Emel Online (Natural) - Turkish (Turkey)', lang: 'tr-TR' },
    ];
    const picked = selectPreferredTurkishVoice(fakeVoices);
    assert.ok(picked && !picked.name.toLowerCase().includes('tolga'));
  });
});

describe('Pictorial SVG Engines & Memory Changed-Frame Flow', () => {
  it('generates valid pictorial analogy, classification, story_order, shadow silhouette, and figure_ground questions', () => {
    const samples = [
      generatePictorialAnalogyQuestion(1, 1, 2),
      generatePictorialClassificationQuestion(1, 2, 2),
      generateStoryOrderQuestion(1, 1, 2),
      generateSilhouetteShadowQuestion(1, 1, 2),
      generateFigureGroundQuestion(2, 1, 2),
    ];
    for (const q of samples) {
      assert.ok(q.audioKey && q.audioKey.startsWith('prompt_'), `Missing audioKey on ${q.category}`);
      assert.ok(Array.isArray(q.options) && q.options.length >= 4);
      assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    }
  });

  it('routes story_order and figure_ground via makeLogicQuestion and enforces visualOnly on Grade 1 spatial', () => {
    const storyQ = makeLogicQuestion('story_order', 1, 1, 2);
    assert.equal(storyQ.category, 'story_order');
    assert.equal(storyQ.visualData.relationStyle, 'story');

    const fgQ = makeLogicQuestion('figure_ground', 2, 1, 2);
    assert.equal(fgQ.category, 'figure_ground');
    assert.equal(fgQ.visualData.kind, 'figure_ground');

    for (let i = 0; i < 12; i += 1) {
      const spQ = makeLogicQuestion('spatial', 1, i, 3, Math.random, { visualOnly: true });
      assert.notEqual(spQ.questionData?.mode, 'opposite_faces');
      assert.notEqual(spQ.questionData?.mode, 'missing_to_prism');
      assert.ok(spQ.visualData, 'Grade 1 spatial must always include visualData');
    }
  });

  it('mixes pictorial items into analogy, classification, and shadow engines', () => {
    const analogies = Array.from({ length: 6 }, (_, i) => generateAnalogyQuestion(1, 2, i));
    assert.ok(analogies.some((q) => q.visualData?.sequence?.[0]?.kind === 'pictogram'));

    const classes = Array.from({ length: 6 }, (_, i) => generateVisualClassificationQuestion(1, 2, i));
    assert.ok(classes.some((q) => q.options?.some((o) => o.visualData?.kind === 'pictogram')));

    const shadows = Array.from({ length: 8 }, (_, i) => generateShadowReflectionQuestion(1, 2, i));
    assert.ok(shadows.some((q) => q.visualData?.kind === 'pictogram'));
  });

  it('generates changed_frame memory questions where before and after differ at exactly one cell', () => {
    const samples = Array.from({ length: 10 }, (_, i) => generateVisualMemoryQuestion(2, 2, i));
    const q = samples.find((item) => item.questionData?.mode === 'changed_frame');
    assert.ok(q, 'Expected a changed_frame question among generated memory questions');
    assert.equal(q.audioKey, 'prompt_memory_change');
    assert.equal(q.visualData.layout, 'memory_change');
    const beforeFlat = q.visualData.before.flat();
    const afterFlat = q.visualData.after.flat();
    assert.equal(beforeFlat.length, afterFlat.length);
    let diffCount = 0;
    for (let i = 0; i < beforeFlat.length; i += 1) {
      if (JSON.stringify(beforeFlat[i]) !== JSON.stringify(afterFlat[i])) diffCount += 1;
    }
    assert.equal(diffCount, 1);
  });
});

describe('5 Scientific BİLSEM Cognitive Dimensions', () => {
  it('defines all 5 domains with story_order, figure_ground, and auditory_verbal mapped cleanly', () => {
    const ids = COGNITIVE_DOMAINS.map((d) => d.id);
    assert.deepEqual(ids, ['visual', 'spatial', 'memory', 'attention', 'auditory_verbal']);

    const visual = COGNITIVE_DOMAINS.find((d) => d.id === 'visual');
    const spatial = COGNITIVE_DOMAINS.find((d) => d.id === 'spatial');
    const auditory = COGNITIVE_DOMAINS.find((d) => d.id === 'auditory_verbal');

    assert.ok(visual.categories.includes('story_order'));
    assert.ok(spatial.categories.includes('figure_ground'));
    assert.ok(spatial.categories.includes('rotate_look'));
    assert.ok(auditory.categories.includes('auditory_memory'));
    assert.ok(auditory.categories.includes('rhythm_repeat'));

    const report = analyzeBilsemReadiness({ stats: { story_order: { solved: 10, correct: 8 } } });
    assert.equal(report.domainScores.length, 5);
  });
});

describe('4-Step MEB Testler Upgrades', () => {
  it('keeps visual classification prompts neutral without leaking the hidden rule', () => {
    const leakedPhrases = [
      'Yön bakımından',
      'Adet kuralını',
      'İç dolgu kuralına',
      'Çizgi sayısı kuralına',
    ];
    for (let level = 1; level <= 5; level += 1) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateVisualClassificationQuestion(2, level, i);
        for (const phrase of leakedPhrases) {
          assert.ok(
            !q.promptText.includes(phrase),
            `Rule leaked in visual classification prompt: ${q.promptText}`
          );
        }
      }
    }
  });

  it('generates true MEB mosaic pattern completion questions in partWholeEngine', () => {
    const tour = generatePartWholeTour(2, 3, 10);
    assert.equal(tour.length, 10);
    const mosaicQ = tour.find((q) => q.visualData?.layout === 'mosaic');
    assert.ok(mosaicQ, 'Expected at least one mosaic_completion question in PartWhole tour');
    assert.equal(mosaicQ.visualData.board.kind, 'mosaic_pattern');
    assert.ok(mosaicQ.options.every((o) => o.visualData?.kind === 'mosaic_piece'));
    assert.ok(mosaicQ.options.every((o) => !o.visualData?.tileFlipX), 'Mosaic options must not use ambiguous tileFlipX');
    const maxIdx = mosaicQ.visualData.board.gridSize - 1;
    assert.ok(
      (mosaicQ.visualData.board.missingRow === 0 || mosaicQ.visualData.board.missingRow === maxIdx) &&
        (mosaicQ.visualData.board.missingCol === 0 || mosaicQ.visualData.board.missingCol === maxIdx),
      'Mosaic missing tile must be a corner tile for strict rotational asymmetry'
    );
    assert.ok(mosaicQ.options.some((o) => o.id === mosaicQ.correctOptionId));
  });

  it('generates true Exact-Match visual attention cards (exact_match_card)', () => {
    const samples = Array.from({ length: 12 }, (_, i) => generateVisualAttentionQuestion(2, 3, i));
    const exactQ = samples.find((q) => q.questionData?.mode === 'exact_match');
    assert.ok(exactQ, 'Expected exact_match mode in visualAttentionEngine');
    assert.equal(exactQ.visualData.layout, 'single');
    assert.equal(exactQ.visualData.item.kind, 'exact_match_card');
    assert.ok(exactQ.options.every((o) => o.visualData?.kind === 'exact_match_card'));
  });

  it('supports multi-fold paper folding, number matrices, symbol equations, and verbal deduction', () => {
    const spatialL5 = Array.from({ length: 30 }, (_, i) => makeLogicQuestion('spatial', 3, i, 5));
    const foldKinds = new Set(
      spatialL5
        .filter((q) => q.visualData?.kind === 'paper_fold')
        .map((q) => q.visualData.fold)
    );
    assert.ok(foldKinds.size >= 1, 'Expected paper_fold questions in spatial L5');

    const numSamples = Array.from({ length: 24 }, (_, i) =>
      makeLogicQuestion('number_sequence', 3, i, 4)
    );
    assert.ok(
      numSamples.some((q) => q.visualData?.kind === 'number_matrix'),
      'Expected number_matrix question in number_sequence'
    );
    assert.ok(
      numSamples.some((q) => q.visualData?.kind === 'symbol_equation'),
      'Expected symbol_equation question in number_sequence'
    );

    const verbalSamples = Array.from({ length: 25 }, (_, i) =>
      makeLogicQuestion('verbal_antonym', 3, i, 4)
    );
    assert.ok(
      verbalSamples.some((q) => q.questionData?.mode === 'verbal_deduction'),
      'Expected verbal_deduction sub-mode in verbal_antonym'
    );
  });

  it('deduplicates questions across generateLogicTour and defines 5 levels for all 13 tests', () => {
    const tour = generateLogicTour('verbal_antonym', 2, 10, 3);
    assert.equal(tour.length, 10);
    const uniquePrompts = new Set(tour.map((q) => q.promptText));
    assert.ok(uniquePrompts.size >= 8, `Expected high uniqueness, got ${uniquePrompts.size}`);

    const categories = Object.keys(TEST_LEVEL_INFO);
    assert.equal(categories.length, 13);
    for (const cat of categories) {
      const levels = getTestLevelInfo(cat);
      assert.equal(levels.length, 5, `Expected 5 levels for ${cat}`);
    }
  });

  it('preserves geometric/pictorial balance in visual_classification tours and routes dynamic audio safely', () => {
    const vcTour = generateLogicTour('visual_classification', 2, 10, 3);
    const geometricCount = vcTour.filter((q) => q.questionData?.mode === 'odd_one_out').length;
    const pictorialCount = vcTour.filter((q) => q.questionData?.mode === 'pictorial_odd_one_out').length;
    assert.ok(geometricCount >= 3, `Expected >= 3 geometric questions, got ${geometricCount}`);
    assert.ok(pictorialCount >= 3, `Expected >= 3 pictorial questions, got ${pictorialCount}`);

    assert.equal(
      resolveLocalAudioKey({
        text: 'Hangisi farklı olan küp şeklidir?',
        category: 'verbal_antonym',
        subMode: 'classification',
      }).key,
      null
    );
    assert.equal(
      resolveLocalAudioKey({
        text: '2, 4, 6, ? sıradaki sayı kaçtır?',
        category: 'number_sequence',
        subMode: 'increasing',
      }).key,
      null
    );
    assert.equal(
      resolveLocalAudioKey({
        text: 'Birebir aynı kartı bul.',
        category: 'visual_attention',
        subMode: 'exact_match',
      }).key,
      null
    );
    assert.equal(
      resolveLocalAudioKey({
        category: 'visual_attention',
        subMode: 'count_target',
      }).key,
      'prompt_count'
    );
    assert.equal(
      resolveLocalAudioKey({
        category: 'part_whole',
        subMode: 'mosaic_completion',
      }).key,
      'prompt_part_missing'
    );

    const countL1Samples = Array.from({ length: 12 }, (_, i) =>
      generateVisualAttentionQuestion(1, 1, i)
    ).filter((q) => q.questionData?.mode === 'count_target');
    for (const q of countL1Samples) {
      for (const cell of q.visualData.grid.flat()) {
        assert.equal(cell.rotation || 0, 0, 'L1 count_target must not include rotated distractors');
      }
    }
  });
});

