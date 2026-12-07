import admin from 'firebase-admin';

const DEFAULT_ADMIN_EMAIL = 'd.orhan.od@gmail.com';
const SAFE_UID_PATTERN = /^[A-Za-z0-9:_-]{1,128}$/;

function getAllowedAdminEmail() {
  const configured =
    typeof process.env.VITE_ADMIN_EMAIL === 'string'
      ? process.env.VITE_ADMIN_EMAIL.trim()
      : '';
  return (configured || DEFAULT_ADMIN_EMAIL).toLowerCase();
}

function getFirebaseAdmin() {
  if (!admin.apps.length) {
    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!rawServiceAccount || !rawServiceAccount.trim()) {
      const err = new Error('FIREBASE_SERVICE_ACCOUNT_KEY ortam değişkeni tanımlı değil.');
      err.code = 'MISSING_SERVICE_ACCOUNT';
      throw err;
    }

    let serviceAccount;
    try {
      serviceAccount = JSON.parse(rawServiceAccount);
    } catch {
      const err = new Error('FIREBASE_SERVICE_ACCOUNT_KEY geçerli bir JSON değil.');
      err.code = 'INVALID_SERVICE_ACCOUNT';
      throw err;
    }

    if (
      !serviceAccount ||
      typeof serviceAccount !== 'object' ||
      typeof serviceAccount.project_id !== 'string' ||
      typeof serviceAccount.client_email !== 'string' ||
      typeof serviceAccount.private_key !== 'string'
    ) {
      const err = new Error('FIREBASE_SERVICE_ACCOUNT_KEY eksik alanlar içeriyor.');
      err.code = 'INVALID_SERVICE_ACCOUNT';
      throw err;
    }

    const normalizedServiceAccount = {
      ...serviceAccount,
      private_key: serviceAccount.private_key.replace(/\\n/g, '\n'),
    };

    admin.initializeApp({
      credential: admin.credential.cert(normalizedServiceAccount),
    });
  }

  return admin;
}

function extractBearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof header !== 'string') return '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function parseRequestBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }
  if (typeof req.body === 'object') {
    return req.body;
  }
  return {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Yalnızca POST istekleri kabul edilir.' });
  }

  let firebaseAdmin;
  try {
    firebaseAdmin = getFirebaseAdmin();
  } catch (initError) {
    console.error('[api/delete-student] Firebase Admin init error:', initError?.code || 'INIT_FAILED');
    return res.status(500).json({
      error: 'Sunucu Firebase Admin yapılandırması eksik veya hatalı.',
    });
  }

  const idToken = extractBearerToken(req);
  if (!idToken) {
    return res.status(401).json({ error: 'Yetkilendirme bilgisi (Bearer token) eksik.' });
  }

  let decodedToken;
  try {
    decodedToken = await firebaseAdmin.auth().verifyIdToken(idToken);
  } catch {
    return res.status(401).json({ error: 'Oturum doğrulanamadı. Lütfen yeniden giriş yapın.' });
  }

  const callerEmail =
    typeof decodedToken?.email === 'string' ? decodedToken.email.trim().toLowerCase() : '';
  const allowedAdminEmail = getAllowedAdminEmail();

  if (!callerEmail || decodedToken.email_verified !== true || callerEmail !== allowedAdminEmail) {
    return res.status(403).json({ error: 'Bu işlem için yönetici yetkisi gerekiyor.' });
  }

  let body;
  try {
    body = parseRequestBody(req);
  } catch {
    return res.status(400).json({ error: 'Geçersiz istek gövdesi.' });
  }

  const studentId = typeof body?.studentId === 'string' ? body.studentId.trim() : '';
  if (!studentId || !SAFE_UID_PATTERN.test(studentId)) {
    return res.status(400).json({ error: 'Geçerli bir öğrenci kimliği (studentId) belirtilmedi.' });
  }

  if (studentId === decodedToken.uid) {
    return res.status(400).json({ error: 'Yönetici kendi hesabını bu işlemle silemez.' });
  }

  try {
    try {
      await firebaseAdmin.auth().deleteUser(studentId);
    } catch (authError) {
      if (authError?.code !== 'auth/user-not-found') {
        throw authError;
      }
    }

    const studentDocRef = firebaseAdmin.firestore().collection('users').doc(studentId);
    await firebaseAdmin.firestore().recursiveDelete(studentDocRef);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('[api/delete-student] Delete failed:', error?.code || error?.message || 'UNKNOWN');
    return res.status(500).json({
      error: 'Öğrenci kaydı silinirken sunucu hatası oluştu.',
    });
  }
}
