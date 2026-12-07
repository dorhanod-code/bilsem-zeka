import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const DEFAULT_ADMIN_EMAIL = 'd.orhan.od@gmail.com';
const SAFE_UID_PATTERN = /^[A-Za-z0-9:_-]{1,128}$/;

function getAllowedAdminEmail() {
  const configured =
    typeof process.env.VITE_ADMIN_EMAIL === 'string'
      ? process.env.VITE_ADMIN_EMAIL.trim()
      : '';
  return (configured || DEFAULT_ADMIN_EMAIL).toLowerCase();
}

function parseServiceAccount(raw) {
  let text = raw.trim();

  if (text.startsWith("'") && text.endsWith("'")) {
    text = text.slice(1, -1).trim();
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
    if (typeof parsed === 'string') {
      parsed = JSON.parse(parsed);
    }
  } catch (firstErr) {
    try {
      const decoded = Buffer.from(text, 'base64').toString('utf8').trim();
      parsed = JSON.parse(decoded);
    } catch {
      throw new Error(`JSON ayrıştırma hatası: ${firstErr.message}`);
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Hizmet hesabı anahtarı geçerli bir JSON nesnesi değil.');
  }

  if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
    throw new Error(
      'JSON içinde project_id, client_email veya private_key eksik (yanlış dosya veya boş {} yapıştırılmış olabilir).'
    );
  }

  parsed.private_key = String(parsed.private_key).replace(/\\n/g, '\n');
  return parsed;
}

function getFirebaseApp() {
  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0];
  }

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!rawServiceAccount || !rawServiceAccount.trim()) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY ortam değişkeni boş veya tanımsız.');
  }

  const serviceAccount = parseServiceAccount(rawServiceAccount);
  return initializeApp({
    credential: cert(serviceAccount),
  });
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

  let app;
  try {
    app = getFirebaseApp();
  } catch (initError) {
    const detail = initError?.message || initError?.code || 'Bilinmeyen başlatma hatası';
    console.error('[api/delete-student] Firebase Admin init error:', detail);
    return res.status(500).json({
      error: `Firebase Admin yapılandırma hatası: ${detail}`,
    });
  }

  const auth = getAuth(app);
  const db = getFirestore(app);

  const idToken = extractBearerToken(req);
  if (!idToken) {
    return res.status(401).json({ error: 'Yetkilendirme bilgisi (Bearer token) eksik.' });
  }

  let decodedToken;
  try {
    decodedToken = await auth.verifyIdToken(idToken);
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
      await auth.deleteUser(studentId);
    } catch (authError) {
      if (authError?.code !== 'auth/user-not-found') {
        throw authError;
      }
    }

    const studentDocRef = db.collection('users').doc(studentId);
    await db.recursiveDelete(studentDocRef);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('[api/delete-student] Delete failed:', error?.code || error?.message || 'UNKNOWN');
    return res.status(500).json({
      error: `Öğrenci silinirken sunucu hatası oluştu: ${error?.message || 'Bilinmeyen hata'}`,
    });
  }
}