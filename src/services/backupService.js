export const BACKUP_FORMAT = 'bilsem-zeka-backup';
export const BACKUP_VERSION = 1;

const MAX_BACKUP_BYTES = 800_000;
export const MAX_BACKUP_PROFILES = 20;

export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Yedek dosyasının biçimi geçersiz.');
  }
  if (payload.format !== BACKUP_FORMAT || payload.version !== BACKUP_VERSION) {
    throw new Error('Bu dosya desteklenen BİLSEM Zeka yedeği değil.');
  }
  if (!Array.isArray(payload.profiles) || payload.profiles.length < 1 || payload.profiles.length > MAX_BACKUP_PROFILES) {
    throw new Error(`Yedekte 1–${MAX_BACKUP_PROFILES} profil bulunmalıdır.`);
  }
  if (new TextEncoder().encode(JSON.stringify(payload)).length > MAX_BACKUP_BYTES) {
    throw new Error('Yedek dosyası çok büyük. Lütfen daha küçük bir yedek kullanın.');
  }

  const ids = new Set();
  for (const profile of payload.profiles) {
    if (
      !profile ||
      typeof profile !== 'object' ||
      typeof profile.id !== 'string' ||
      profile.id.length > 100 ||
      typeof profile.name !== 'string' ||
      profile.name.trim().length < 1 ||
      profile.name.length > 50 ||
      !Number.isInteger(profile.grade) ||
      profile.grade < 1 ||
      profile.grade > 4 ||
      !profile.stats ||
      typeof profile.stats !== 'object' ||
      Array.isArray(profile.stats)
    ) {
      throw new Error('Yedekte geçersiz bir profil bilgisi bulundu.');
    }
    if (ids.has(profile.id)) {
      throw new Error('Yedekte yinelenen profil kimliği bulundu.');
    }
    ids.add(profile.id);
  }

  return payload;
}
