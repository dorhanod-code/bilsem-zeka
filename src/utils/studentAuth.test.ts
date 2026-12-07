import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPinPassword,
  buildStudentEmail,
  buildStudentEmailFromParts,
  buildStudentFullName,
  isSyntheticStudentEmail,
  normalizeStudentUsername,
  sanitizePinInput,
} from './studentAuth.js';

test('normalizeStudentUsername converts Turkish characters, lowercases, and strips spaces', () => {
  assert.equal(normalizeStudentUsername('  Ayşe Çağlar  '), 'aysecaglar');
  assert.equal(normalizeStudentUsername('IŞIK ÖZTÜRK 12'), 'isikozturk12');
  assert.equal(normalizeStudentUsername('İbrahim Şahin'), 'ibrahimsahin');
  assert.equal(normalizeStudentUsername('   '), '');
});

test('buildStudentEmail and buildStudentEmailFromParts append @bilsemzeka.app domain', () => {
  assert.equal(buildStudentEmail('Zeynep Su'), 'zeynepsu@bilsemzeka.app');
  assert.equal(buildStudentEmail('Ömer 07'), 'omer07@bilsemzeka.app');
  assert.equal(buildStudentEmail('!!!'), '');
  assert.equal(buildStudentFullName('  Zeynep ', ' Yılmaz '), 'Zeynep Yılmaz');
  assert.equal(buildStudentEmailFromParts('Zeynep', 'Yılmaz'), 'zeynepyilmaz@bilsemzeka.app');
  assert.equal(buildStudentEmailFromParts('Esma Nur', 'Çağlar2'), 'esmanurcaglar2@bilsemzeka.app');
  assert.equal(buildStudentEmailFromParts('Zeynep', ''), '');
  assert.equal(buildStudentEmailFromParts('', 'Yılmaz'), '');
});

test('sanitizePinInput and buildPinPassword enforce 4 numeric digits and bz_ prefix', () => {
  assert.equal(sanitizePinInput('12a34b56'), '1234');
  assert.equal(buildPinPassword('0492'), 'bz_0492');
  assert.equal(buildPinPassword('123'), '');
  assert.equal(buildPinPassword('1234').length, 7);
});

test('isSyntheticStudentEmail detects synthetic student accounts vs real emails', () => {
  assert.equal(isSyntheticStudentEmail('ayse@bilsemzeka.app'), true);
  assert.equal(isSyntheticStudentEmail('veli@gmail.com'), false);
  assert.equal(isSyntheticStudentEmail(null), false);
});
