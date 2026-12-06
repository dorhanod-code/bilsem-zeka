import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRIMARY_VOICE_PROFILES,
  getLocalAudioCandidates,
  getPrimaryVoiceProfile,
  resolveLocalAudioKey,
  selectPreferredTurkishVoice,
} from '../src/config/voices.js';

test('PRIMARY_VOICE_PROFILES exposes Öğretmen (Emel) and Çocuk (Leda) and normalizes legacy profiles', () => {
  assert.deepEqual(
    PRIMARY_VOICE_PROFILES.map((p) => ({ id: p.id, label: p.displayLabel })),
    [
      { id: 'ogretmen', label: 'Öğretmen (Emel)' },
      { id: 'cocuk', label: 'Çocuk (Leda)' },
    ]
  );
  assert.equal(getPrimaryVoiceProfile('cocuk').id, 'cocuk');
  assert.equal(getPrimaryVoiceProfile('Leda').id, 'cocuk');
  assert.equal(getPrimaryVoiceProfile('ogretmen').id, 'ogretmen');
  assert.equal(getPrimaryVoiceProfile('emel').id, 'ogretmen');
  assert.equal(getPrimaryVoiceProfile('masalci').id, 'ogretmen');
  assert.equal(getPrimaryVoiceProfile('kasif').id, 'ogretmen');
});

test('getLocalAudioCandidates prioritizes Leda WAV then Emel MP3 for Çocuk/Leda profile', () => {
  assert.deepEqual(getLocalAudioCandidates('welcome_owl', 'cocuk'), [
    '/audio/leda/welcome_owl.wav',
    '/audio/welcome_owl.mp3',
  ]);
  assert.deepEqual(getLocalAudioCandidates('select_profile', 'cocuk'), [
    '/audio/leda/select_profile.wav',
    '/audio/select_profile.mp3',
  ]);
  assert.deepEqual(getLocalAudioCandidates('prompt_matrix', 'Leda'), [
    '/audio/leda/prompt_matrix.wav',
    '/audio/prompt_matrix.mp3',
  ]);
});

test('getLocalAudioCandidates plays Emel MP3 directly for Öğretmen, Masalcı, and Kâşif', () => {
  assert.deepEqual(getLocalAudioCandidates('welcome_owl', 'ogretmen'), ['/audio/welcome_owl.mp3']);
  assert.deepEqual(getLocalAudioCandidates('select_profile', 'ogretmen'), ['/audio/select_profile.mp3']);
  assert.deepEqual(getLocalAudioCandidates('welcome_owl', 'masalci'), ['/audio/welcome_owl.mp3']);
  assert.deepEqual(getLocalAudioCandidates('welcome_owl', 'kasif'), ['/audio/welcome_owl.mp3']);
});

test('resolveLocalAudioKey maps welcome, profile selection, feedback, prompts, and finish clips', () => {
  assert.equal(resolveLocalAudioKey({ audioKey: 'welcome_owl' }).key, 'welcome_owl');
  assert.equal(
    resolveLocalAudioKey({ text: 'Merhaba kâşif! Profilini seç ve maceraya başla.', tone: 'welcome' })
      .key,
    'select_profile'
  );
  assert.equal(
    resolveLocalAudioKey({ text: 'Merhaba! Ben Kâşif Baykuş.', tone: 'welcome', mascotEmoji: '🦉' })
      .key,
    'welcome_owl'
  );
  assert.equal(
    resolveLocalAudioKey({ text: 'Merhaba Feyza! Bugün hangi maceraya başlayalım?', tone: 'welcome' })
      .key,
    'welcome_general'
  );

  // Random correct_1..5 and wrong_1..3 without immediate repeat
  const c1 = resolveLocalAudioKey({ tone: 'celebration', lastCorrectIndex: 0, randomFn: () => 0 });
  assert.equal(c1.key, 'correct_2');
  const w1 = resolveLocalAudioKey({ tone: 'encouraging', lastWrongIndex: 1, randomFn: () => 0.4 });
  assert.equal(w1.key, 'wrong_3');

  // 9 prompt categories
  assert.equal(resolveLocalAudioKey({ category: 'matrix' }).key, 'prompt_matrix');
  assert.equal(resolveLocalAudioKey({ category: 'visual_classification' }).key, 'prompt_odd');
  assert.equal(resolveLocalAudioKey({ category: 'number_sequence' }).key, 'prompt_pattern');
  assert.equal(resolveLocalAudioKey({ category: 'memory' }).key, 'prompt_memory');
  assert.equal(resolveLocalAudioKey({ category: 'shadow_reflection' }).key, 'prompt_shadow');
  assert.equal(resolveLocalAudioKey({ category: 'mental_rotation' }).key, 'prompt_rotation');
  assert.equal(resolveLocalAudioKey({ category: 'symmetry' }).key, 'prompt_symmetry');
  assert.equal(resolveLocalAudioKey({ category: 'spatial' }).key, 'prompt_cube');
  assert.equal(resolveLocalAudioKey({ category: 'visual_attention' }).key, 'prompt_count');

  // Stage finish
  assert.equal(resolveLocalAudioKey({ tone: 'finish' }).key, 'finish_great');

  // Dynamic / hint sentences return null so speechSynthesis reads them
  assert.equal(resolveLocalAudioKey({ text: 'İpucu metni', tone: 'hint' }).key, null);
  assert.equal(resolveLocalAudioKey({ text: 'Dinamik açıklama', dynamic: true }).key, null);
});

test('selectPreferredTurkishVoice excludes Tolga and prefers Emel then Google Türkçe', () => {
  const voicesWithAll = [
    { name: 'Microsoft Tolga - Turkish (Turkey)', lang: 'tr-TR' },
    { name: 'Google Türkçe', lang: 'tr-TR' },
    { name: 'Microsoft Emel Online (Natural) - Turkish (Turkey)', lang: 'tr-TR' },
  ];
  assert.equal(
    selectPreferredTurkishVoice(voicesWithAll)?.name,
    'Microsoft Emel Online (Natural) - Turkish (Turkey)'
  );

  const voicesNoEmel = [
    { name: 'Microsoft Tolga - Turkish (Turkey)', lang: 'tr-TR' },
    { name: 'Google Türkçe', lang: 'tr-TR' },
  ];
  assert.equal(selectPreferredTurkishVoice(voicesNoEmel)?.name, 'Google Türkçe');

  const voicesOnlyTolga = [{ name: 'Microsoft Tolga - Turkish (Turkey)', lang: 'tr-TR' }];
  assert.equal(selectPreferredTurkishVoice(voicesOnlyTolga), null);
});
