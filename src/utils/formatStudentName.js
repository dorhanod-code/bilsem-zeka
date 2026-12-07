/**
 * Öğrenci adlarının baş harflerini Türkçe kurallarına göre (i -> İ, ı -> I vb.)
 * otomatik olarak büyük harfe dönüştürür.
 * Örn: "feyza" -> "Feyza", "esma nur" -> "Esma Nur", "irmak" -> "İrmak"
 */
export function formatStudentName(rawName) {
  if (typeof rawName !== 'string') return '';
  const cleaned = rawName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  return cleaned
    .split(' ')
    .map((word) => {
      if (!word) return '';
      const chars = Array.from(word);
      const [first, ...rest] = chars;
      return `${first.toLocaleUpperCase('tr-TR')}${rest.join('')}`;
    })
    .join(' ');
}

/**
 * Karşılama mesajlarında ve profil başlıklarında öğrencinin yalnızca adını döndürür.
 * Tam ad (ad + soyad) profilde saklanmaya devam eder.
 */
export function getStudentFirstName(rawName, explicitFirstName = '') {
  const explicit = formatStudentName(explicitFirstName);
  if (explicit) return explicit;
  const full = formatStudentName(rawName);
  if (!full) return '';
  return full.split(' ')[0] || full;
}

/**
 * Tek metin halindeki tam adı (ör. "Esma Nur Yılmaz") { firstName, lastName } olarak ayırır.
 */
export function splitStudentFullName(rawName, explicitFirstName = '', explicitLastName = '') {
  const first = formatStudentName(explicitFirstName);
  const last = formatStudentName(explicitLastName);
  if (first || last) {
    return { firstName: first, lastName: last };
  }
  const full = formatStudentName(rawName);
  if (!full) return { firstName: '', lastName: '' };
  const parts = full.split(' ');
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts[parts.length - 1],
  };
}

