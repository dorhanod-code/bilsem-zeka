import crypto from 'node:crypto';

const DEFAULT_ADMIN_EMAIL = 'd.orhan.od@gmail.com';
const SAFE_UID_PATTERN = /^[A-Za-z0-9:_-]{1,128}$/;
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let cachedCertsExpiresAt = 0;

function getAllowedAdminEmail() {
  const configured =
    typeof process.env.VITE_ADMIN_EMAIL === 'string'
      ? process.env.VITE_ADMIN_EMAIL.trim()
      : '';
  return (configured || DEFAULT_ADMIN_EMAIL).toLowerCase();
}

function parseServiceAccount(raw) {
  let text = raw.trim();

  if (
    (text.startsWith("'") && text.endsWith("'")) ||
    (text.startsWith('"') && text.endsWith('"') && !text.startsWith('{"'))
  ) {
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

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw || !raw.trim()) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY ortam değişkeni boş veya tanımsız.');
  }
  return parseServiceAccount(raw);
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

async function fetchGoogleCerts(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }

  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) {
    throw new Error(`Google sertifikaları alınamadı (${response.status}).`);
  }

  const certs = await response.json();
  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSec * 1000;
  return certs;
}

async function verifyFirebaseIdToken(idToken, projectId) {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Geçersiz token formatı.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));

  if (header.alg !== 'RS256' || typeof header.kid !== 'string') {
    throw new Error('Desteklenmeyen token algoritması.');
  }

  let certs = await fetchGoogleCerts(false);
  let certPem = certs[header.kid];
  if (!certPem) {
    certs = await fetchGoogleCerts(true);
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error('Token imzalama sertifikası bulunamadı.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const isValid = verifier.verify(certPem, Buffer.from(signatureB64, 'base64url'));
  if (!isValid) {
    throw new Error('Token imzası geçersiz.');
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    throw new Error('Token proje kimliği (aud) uyuşmuyor.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Token yayıncısı (iss) geçersiz.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('Token kullanıcı kimliği (sub) eksik.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= now) {
    throw new Error('Oturum süresi dolmuş.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > now + 300) {
    throw new Error('Token oluşturulma zamanı geçersiz.');
  }

  return payload;
}

async function getGoogleAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claimB64 = Buffer.from(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope:
        'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  ).toString('base64url');

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${headerB64}.${claimB64}`);
  signer.end();

  const signatureB64 = signer.sign(serviceAccount.private_key).toString('base64url');
  const assertion = `${headerB64}.${claimB64}.${signatureB64}`;

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    const reason = data.error_description || data.error || `HTTP ${response.status}`;
    throw new Error(`Google erişim anahtarı alınamadı: ${reason}`);
  }

  return data.access_token;
}

async function deleteAuthUser(projectId, accessToken, studentId) {
  const url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/accounts:delete`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ localId: studentId }),
  });

  if (response.ok) return;

  const data = await response.json().catch(() => ({}));
  const message = data?.error?.message || '';
  if (message.includes('USER_NOT_FOUND')) {
    return;
  }

  throw new Error(`Authentication silme hatası: ${message || `HTTP ${response.status}`}`);
}

function encodeDocPath(relPath) {
  return relPath.split('/').map(encodeURIComponent).join('/');
}

async function deleteFirestoreDocRecursive(projectId, accessToken, relPath) {
  const docsBase = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents`;
  const docUrl = `${docsBase}/${encodeDocPath(relPath)}`;

  const listColsRes = await fetch(`${docUrl}:listCollectionIds`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (listColsRes.ok) {
    const { collectionIds } = await listColsRes.json().catch(() => ({}));
    if (Array.isArray(collectionIds)) {
      for (const colId of collectionIds) {
        let pageToken = '';
        do {
          const query = new URLSearchParams({ pageSize: '100' });
          if (pageToken) query.set('pageToken', pageToken);

          const colRes = await fetch(`${docUrl}/${encodeURIComponent(colId)}?${query}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });

          if (!colRes.ok) break;
          const colData = await colRes.json().catch(() => ({}));
          const docs = Array.isArray(colData.documents) ? colData.documents : [];

          for (const doc of docs) {
            if (typeof doc.name === 'string') {
              const marker = '/documents/';
              const idx = doc.name.indexOf(marker);
              if (idx !== -1) {
                const subRelPath = doc.name.slice(idx + marker.length);
                await deleteFirestoreDocRecursive(projectId, accessToken, subRelPath);
              }
            }
          }

          pageToken = colData.nextPageToken || '';
        } while (pageToken);
      }
    }
  }

  const delRes = await fetch(docUrl, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!delRes.ok && delRes.status !== 404) {
    const errText = await delRes.text().catch(() => '');
    throw new Error(`Firestore silme hatası (${delRes.status}): ${errText}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Yalnızca POST istekleri kabul edilir.' });
  }

  let serviceAccount;
  try {
    serviceAccount = getServiceAccount();
  } catch (initError) {
    const detail = initError?.message || 'Bilinmeyen yapılandırma hatası';
    console.error('[api/delete-student] Config error:', detail);
    return res.status(500).json({
      error: `Firebase yapılandırma hatası: ${detail}`,
    });
  }

  const idToken = extractBearerToken(req);
  if (!idToken) {
    return res.status(401).json({ error: 'Yetkilendirme bilgisi (Bearer token) eksik.' });
  }

  let decodedToken;
  try {
    decodedToken = await verifyFirebaseIdToken(idToken, serviceAccount.project_id);
  } catch (verifyErr) {
    console.error('[api/delete-student] Token verify error:', verifyErr?.message);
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

  const callerUid = decodedToken.sub || decodedToken.user_id;
  if (studentId === callerUid) {
    return res.status(400).json({ error: 'Yönetici kendi hesabını bu işlemle silemez.' });
  }

  try {
    const accessToken = await getGoogleAccessToken(serviceAccount);
    await deleteAuthUser(serviceAccount.project_id, accessToken, studentId);
    await deleteFirestoreDocRecursive(serviceAccount.project_id, accessToken, `users/${studentId}`);

    return res.status(200).json({ success: true });
  } catch (error) {
    const detail = error?.message || 'Bilinmeyen sunucu hatası';
    console.error('[api/delete-student] Delete failed:', detail);
    return res.status(500).json({
      error: `Öğrenci silinirken hata oluştu: ${detail}`,
    });
  }
}