// Yönetici yetkilendirme yapılandırması.
// Gerçek Gmail adresinizi .env dosyasında VITE_ADMIN_EMAIL=... olarak tanımlayın
// veya aşağıdaki varsayılan değeri kendi Gmail adresinizle güncelleyin.
export const DEFAULT_ADMIN_EMAIL = 'SIZIN_GMAIL_ADRESINIZ@gmail.com';

export function getConfiguredAdminEmail() {
  const raw =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_EMAIL) ||
    DEFAULT_ADMIN_EMAIL;
  return String(raw || '').trim().toLowerCase();
}

/**
 * Yalnızca tanımlı yönetici Gmail adresiyle "Google ile Giriş Yap" üzerinden
 * oturum açıldığında true döndürür. Normal öğrenciler için her zaman false'tur.
 */
export function isAdminAccount(account) {
  if (!account || account.isAnonymous) return false;
  if (!account.isGoogleLinked || account.providerId !== 'google.com') return false;

  const accountEmail = String(account.email || '').trim().toLowerCase();
  const adminEmail = getConfiguredAdminEmail();
  if (!accountEmail || !adminEmail) return false;

  return accountEmail === adminEmail;
}
