export const STUDENT_EMAIL_DOMAIN = 'bilsemzeka.app';
export const STUDENT_PIN_PREFIX = 'bz_';

const TURKISH_CHAR_MAP = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  i: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

export function normalizeStudentUsername(studentName) {
  return String(studentName || '')
    .trim()
    .replace(/[çÇğĞıIİiöÖşŞüÜ]/g, (ch) => TURKISH_CHAR_MAP[ch] || ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9_-]/g, '');
}

export function buildStudentFullName(firstName, lastName) {
  const first = String(firstName || '').trim().replace(/\s+/g, ' ');
  const last = String(lastName || '').trim().replace(/\s+/g, ' ');
  return [first, last].filter(Boolean).join(' ');
}

export function buildStudentEmail(studentName) {
  const username = normalizeStudentUsername(studentName);
  if (!username) return '';
  return `${username}@${STUDENT_EMAIL_DOMAIN}`;
}

export function buildStudentEmailFromParts(firstName, lastName) {
  const normFirst = normalizeStudentUsername(firstName);
  const normLast = normalizeStudentUsername(lastName);
  if (!normFirst || !normLast) return '';
  return `${normFirst}${normLast}@${STUDENT_EMAIL_DOMAIN}`;
}

export function sanitizePinInput(rawPin) {
  return String(rawPin || '')
    .replace(/\D/g, '')
    .slice(0, 4);
}

export function buildPinPassword(rawPin) {
  const pin = sanitizePinInput(rawPin);
  if (pin.length !== 4) return '';
  return `${STUDENT_PIN_PREFIX}${pin}`;
}

export function isSyntheticStudentEmail(email) {
  return typeof email === 'string' && email.toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);
}
