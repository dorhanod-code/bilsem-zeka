import test from 'node:test';
import assert from 'node:assert/strict';
import { formatStudentName } from '../src/utils/formatStudentName.js';

test('formatStudentName capitalizes Turkish student names cleanly', () => {
  assert.equal(formatStudentName('feyza'), 'Feyza');
  assert.equal(formatStudentName('esma'), 'Esma');
  assert.equal(formatStudentName('  ali   kemal  '), 'Ali Kemal');
  assert.equal(formatStudentName('irem'), 'İrem');
  assert.equal(formatStudentName('ömer faruk'), 'Ömer Faruk');
  assert.equal(formatStudentName(''), '');
  assert.equal(formatStudentName(null), '');
});
