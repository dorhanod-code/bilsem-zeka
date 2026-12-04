import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backupUrl = pathToFileURL(path.join(root, 'src/services/backupService.js')).href;

const validPayload = {
  format: 'bilsem-zeka-backup',
  version: 1,
  activeProfileId: 'profile-1',
  profiles: [{ id: 'profile-1', name: 'Ada', grade: 2, stats: {} }],
};

test('backup validation accepts a supported profile payload', async () => {
  const { validateBackupPayload } = await import(backupUrl);
  assert.equal(validateBackupPayload(validPayload), validPayload);
});

test('backup validation rejects unsupported versions and malformed profiles', async () => {
  const { validateBackupPayload } = await import(backupUrl);
  assert.throws(
    () => validateBackupPayload({ ...validPayload, version: 2 }),
    /desteklenen/
  );
  assert.throws(
    () => validateBackupPayload({ ...validPayload, profiles: [{ ...validPayload.profiles[0], grade: 5 }] }),
    /geçersiz/
  );
});

test('backup validation rejects duplicate profile ids and oversized files', async () => {
  const { validateBackupPayload } = await import(backupUrl);
  assert.throws(
    () => validateBackupPayload({
      ...validPayload,
      profiles: [...validPayload.profiles, { ...validPayload.profiles[0] }],
    }),
    /yinelenen/
  );
  assert.throws(
    () => validateBackupPayload({ ...validPayload, extra: 'x'.repeat(800_000) }),
    /çok büyük/
  );
});

test('backup validation matches the supported profile limit', async () => {
  const { MAX_BACKUP_PROFILES, validateBackupPayload } = await import(backupUrl);
  const profiles = Array.from({ length: MAX_BACKUP_PROFILES + 1 }, (_, index) => ({
    ...validPayload.profiles[0],
    id: `profile-${index}`,
  }));
  assert.throws(
    () => validateBackupPayload({ ...validPayload, profiles }),
    new RegExp(`1–${MAX_BACKUP_PROFILES}`)
  );
});
