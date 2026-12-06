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
import { makeLogicQuestion } from './logicEngine.js';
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
