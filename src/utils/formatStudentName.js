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
