import { doc, getDoc, getDocFromServer, onSnapshot, setDoc } from 'firebase/firestore';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { CATEGORIES, GRADE_RULES } from '../config/gradeRules';
import { DEFAULT_VOICE_PROFILE_ID, getVoiceProfile } from '../config/voices';
import { auth, db } from './firebase';
import { decodeFirestoreData, encodeFirestoreData } from './firestoreSerialization';
import { updateAdaptiveProgress, updateResponsePatternStats } from './adaptiveLearning';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  MAX_BACKUP_PROFILES,
  validateBackupPayload,
} from './backupService';
import { normalizeQuestionFlag } from './flaggedQuestionService';
import {
  buildPinPassword,
  buildStudentEmail,
  buildStudentEmailFromParts,
  buildStudentFullName,
  isSyntheticStudentEmail,
  sanitizePinInput,
} from '../utils/studentAuth';

const LEGACY_STORAGE_KEY = 'bilsem_zeka_v1_data';
const USER_STORAGE_KEY_PREFIX = 'bilsem_zeka_v1_user_';
const CLOUD_COLLECTION = 'users';
const LEGACY_CLOUD_COLLECTION = 'bilsem_data';
const MAX_MISTAKES = 25;

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

let cloudUserId = null;
let connectionTested = false;
const hydrationInFlight = new Map();
const pendingDisplayNamesByEmail = new Map();
const cachedCloudDisplayNames = new Map();

function buildFirestoreErrorInfo(error, operationType, path) {
  const user = auth.currentUser;
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid || null,
      email: user?.email || null,
      emailVerified: typeof user?.emailVerified === 'boolean' ? user.emailVerified : null,
      isAnonymous: typeof user?.isAnonymous === 'boolean' ? user.isAnonymous : null,
      tenantId: user?.tenantId || null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId || null,
          email: provider.email || null,
        })) || [],
    },
    operationType,
    path,
  };
}

function logFirestoreError(error, operationType, path) {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

async function testFirestoreConnectionOnce() {
  if (connectionTested || typeof navigator === 'undefined' || !navigator.onLine) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore çevrimdışı görünüyor. Firebase yapılandırmasını kontrol edin.');
    }
  }
}

function isRealAuthenticatedUser(user) {
  return Boolean(user && user.uid && !user.isAnonymous);
}

function resolveDisplayName(user, displayNameOverride = '') {
  const override = String(displayNameOverride || '').trim();
  if (override) return override;
  const uid = user?.uid;
  if (uid && cachedCloudDisplayNames.has(uid)) {
    const cached = cachedCloudDisplayNames.get(uid);
    if (cached) return cached;
  }
  const email = user?.email ? user.email.toLowerCase() : '';
  if (email && pendingDisplayNamesByEmail.has(email)) {
    const pending = pendingDisplayNamesByEmail.get(email);
    if (pending) return pending;
  }
  const googleProvider = Array.isArray(user?.providerData)
    ? user.providerData.find((p) => p?.providerId === 'google.com')
    : null;
  return user?.displayName || googleProvider?.displayName || null;
}

function formatAuthAccount(user) {
  if (!isRealAuthenticatedUser(user)) return null;
  const googleProvider = Array.isArray(user.providerData)
    ? user.providerData.find((p) => p?.providerId === 'google.com')
    : null;
  const passwordProvider = Array.isArray(user.providerData)
    ? user.providerData.find((p) => p?.providerId === 'password')
    : null;
  const email = user.email || googleProvider?.email || passwordProvider?.email || null;
  const isStudentPinAccount = isSyntheticStudentEmail(email);
  const displayName = resolveDisplayName(user);
  const accountLabel =
    displayName ||
    (!isStudentPinAccount && email ? email : 'Öğrenci Hesabı');

  return {
    uid: user.uid,
    email,
    displayName,
    accountLabel,
    photoURL: user.photoURL || googleProvider?.photoURL || null,
    isAnonymous: false,
    isGoogleLinked: Boolean(googleProvider),
    isStudentPinAccount,
    providerId: googleProvider ? 'google.com' : passwordProvider ? 'password' : 'firebase',
  };
}

function translateAuthError(error, { isStudentPin = false } = {}) {
  const code = error?.code || '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Giriş penceresi kapatıldı. Tekrar deneyebilirsin.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Tarayıcı açılır pencereyi engelledi. Açılır pencerelere izin verip tekrar deneyin.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Bu giriş yöntemi Firebase projesinde henüz etkin değil. Firebase Console > Authentication > Sign-in method bölümünden E-posta/Şifre ve Google sağlayıcılarını açın.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Bu alan adı Firebase yetkilendirilmiş alan adlarında tanımlı değil. Firebase Console > Authentication > Settings > Authorized domains bölümüne ekleyin.';
  }
  if (code === 'auth/network-request-failed') {
    return 'İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edip tekrar deneyin.';
  }
  if (code === 'auth/invalid-email') {
    return isStudentPin
      ? 'Ad soyad yalnızca harf ve rakam içermelidir.'
      : 'Lütfen geçerli bir e-posta adresi girin.';
  }
  if (code === 'auth/email-already-in-use') {
    return isStudentPin
      ? 'Bu ad ve soyad zaten kayıtlı, soyadının sonuna numara ekleyebilirsin (ör: Yılmaz2)'
      : 'Bu e-posta adresi ile zaten bir kayıt var. "Giriş Yap" sekmesinden devam edebilirsiniz.';
  }
  if (code === 'auth/weak-password') {
    return isStudentPin
      ? 'PIN kodu 4 rakamdan oluşmalıdır.'
      : 'Şifre en az 6 karakter uzunluğunda olmalıdır.';
  }
  if (code === 'auth/wrong-password') {
    return isStudentPin
      ? 'PIN kodu hatalı. 4 haneli kodunu kontrol edip tekrar dene.'
      : 'E-posta veya şifre hatalı görünüyor. Bilgileri kontrol edip tekrar deneyin.';
  }
  if (code === 'auth/user-not-found') {
    return isStudentPin
      ? 'Bu ad soyad kayıtlı değil. Yeni Kayıt sekmesinden hesap oluşturabilirsin.'
      : 'Bu e-posta adresi ile kayıtlı hesap bulunamadı.';
  }
  if (code === 'auth/invalid-credential') {
    return isStudentPin
      ? 'PIN kodu hatalı veya ad soyad bulunamadı. Bilgileri kontrol edip tekrar dene.'
      : 'E-posta veya şifre hatalı görünüyor. Bilgileri kontrol edip tekrar deneyin.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
  }
  if (code === 'auth/user-disabled') {
    return 'Bu hesap devre dışı bırakılmış.';
  }
  return error?.message || 'Hesap işlemi tamamlanamadı. Lütfen tekrar deneyin.';
}

function getProfileActivityScore(profile) {
  const solved = Object.values(profile?.stats || {}).reduce(
    (sum, s) => sum + (Number(s?.solved) || 0),
    0
  );
  return solved * 100 + (Number(profile?.stars) || 0);
}

function mergeProfilesSafely(localProfiles = [], cloudProfiles = []) {
  const byId = new Map();
  for (const p of cloudProfiles) {
    if (p?.id) byId.set(p.id, normalizeProfile(p));
  }
  for (const p of localProfiles) {
    if (!p?.id) continue;
    const normalizedLocal = normalizeProfile(p);
    const existing = byId.get(p.id);
    if (!existing) {
      byId.set(p.id, normalizedLocal);
    } else {
      const winner =
        getProfileActivityScore(normalizedLocal) >= getProfileActivityScore(existing)
          ? normalizedLocal
          : existing;
      const other = winner === normalizedLocal ? existing : normalizedLocal;
      const mergedChecklist =
        winner.coachChecklist?.weekKey &&
        winner.coachChecklist.weekKey === other.coachChecklist?.weekKey
          ? {
              weekKey: winner.coachChecklist.weekKey,
              completedDays: {
                ...(other.coachChecklist?.completedDays || {}),
                ...(winner.coachChecklist?.completedDays || {}),
              },
            }
          : winner.coachChecklist || other.coachChecklist || null;
      byId.set(p.id, normalizeProfile({ ...winner, coachChecklist: mergedChecklist }));
    }
  }
  return Array.from(byId.values()).slice(0, MAX_BACKUP_PROFILES);
}

function getActiveUid() {
  if (isRealAuthenticatedUser(auth.currentUser)) {
    cloudUserId = auth.currentUser.uid;
    return cloudUserId;
  }
  return cloudUserId;
}

function getStorageKeyForUid(uid) {
  return uid ? `${USER_STORAGE_KEY_PREFIX}${uid}` : null;
}

function getCloudDocRef(userId) {
  return doc(db, CLOUD_COLLECTION, userId);
}

function getLegacyCloudDocRef(userId) {
  return doc(db, LEGACY_CLOUD_COLLECTION, userId);
}

function getTodayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createInitialStats() {
  const stats = {};
  Object.keys(CATEGORIES).forEach((catId) => {
    stats[catId] = {
      solved: 0,
      correct: 0,
      totalTimeMs: 0,
      fastWrongCount: 0,
      slowCorrectCount: 0,
      difficulty: 1,
      adaptiveDifficulty: 1,
      adaptiveStreak: 0,
      unlockedLevel: 1,
      levelStars: {},
      streak: 0,
    };
  });
  return stats;
}

function normalizeProfile(profile) {
  if (!profile) return null;
  const baseStats = createInitialStats();
  const mergedStats = {};

  Object.keys(baseStats).forEach((catId) => {
    const existing = profile.stats?.[catId] || {};
    const diff = existing.difficulty || 1;
    mergedStats[catId] = {
      ...baseStats[catId],
      ...existing,
      difficulty: diff,
      adaptiveDifficulty: Math.min(
        5,
        Math.max(1, Number(existing.adaptiveDifficulty) || diff)
      ),
      adaptiveStreak: Number(existing.adaptiveStreak) || 0,
      unlockedLevel: existing.unlockedLevel || diff || 1,
      levelStars: existing.levelStars || {},
    };
  });

  const today = getTodayStr();
  const dailyProgress =
    profile.dailyProgress?.date === today
      ? profile.dailyProgress
      : { date: today, count: 0 };

  const defaultVoice = GRADE_RULES[profile.grade]?.autoVoice ?? true;

  return {
    ...profile,
    stats: mergedStats,
    stars: profile.stars || 0,
    dailyGoal: profile.dailyGoal || 10,
    dailyProgress,
    adventureHistory: Array.isArray(profile.adventureHistory)
      ? profile.adventureHistory.slice(0, 50)
      : [],
    examProgress:
      profile.examProgress && typeof profile.examProgress === 'object'
        ? profile.examProgress
        : {},
    dayStreak: profile.dayStreak || 0,
    lastActiveDate: profile.lastActiveDate || null,
    currentCorrectStreak: profile.currentCorrectStreak || 0,
    bestCorrectStreak: profile.bestCorrectStreak || 0,
    voiceEnabled: typeof profile.voiceEnabled === 'boolean' ? profile.voiceEnabled : defaultVoice,
    sfxEnabled:
      typeof profile.sfxEnabled === 'boolean'
        ? profile.sfxEnabled
        : typeof profile.voiceEnabled === 'boolean'
          ? profile.voiceEnabled
          : defaultVoice,
    speechEnabled:
      typeof profile.speechEnabled === 'boolean'
        ? profile.speechEnabled
        : typeof profile.voiceEnabled === 'boolean'
          ? profile.voiceEnabled
          : defaultVoice,
    speechRate: ['slow', 'normal', 'fast'].includes(profile.speechRate)
      ? profile.speechRate
      : 'normal',
    voiceProfileId: getVoiceProfile(profile.voiceProfileId || DEFAULT_VOICE_PROFILE_ID).id,
    deviceVoiceName: typeof profile.deviceVoiceName === 'string' ? profile.deviceVoiceName : '',
    soundVolume:
      typeof profile.soundVolume === 'number'
        ? Math.max(0, Math.min(1, profile.soundVolume))
        : 0.7,
    history: Array.isArray(profile.history) ? profile.history.slice(0, 15) : [],
    mistakes: Array.isArray(profile.mistakes) ? profile.mistakes.slice(0, MAX_MISTAKES) : [],
    flaggedQuestions: Array.isArray(profile.flaggedQuestions)
      ? profile.flaggedQuestions.map(normalizeQuestionFlag).filter(Boolean).slice(0, 30)
      : [],
    coachChecklist:
      profile.coachChecklist &&
      typeof profile.coachChecklist === 'object' &&
      typeof profile.coachChecklist.weekKey === 'string'
        ? {
            weekKey: profile.coachChecklist.weekKey,
            completedDays:
              profile.coachChecklist.completedDays &&
              typeof profile.coachChecklist.completedDays === 'object'
                ? { ...profile.coachChecklist.completedDays }
                : {},
          }
        : null,
  };
}

function readStore(uidOverride = null) {
  const uid = uidOverride || getActiveUid();
  const key = getStorageKeyForUid(uid);
  if (!key) return { profiles: [], activeProfileId: null, updatedAt: 0 };

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { profiles: [], activeProfileId: null, updatedAt: 0 };
    const parsed = JSON.parse(raw);
    return {
      profiles: (parsed.profiles || []).map(normalizeProfile).filter(Boolean),
      activeProfileId: parsed.activeProfileId || null,
      updatedAt: Number(parsed.updatedAt) || 0,
    };
  } catch {
    return { profiles: [], activeProfileId: null, updatedAt: 0 };
  }
}

function writeLocalOnly(data, uidOverride = null) {
  const uid = uidOverride || getActiveUid();
  const key = getStorageKeyForUid(uid);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Yerel önbellek yazılamadı:', err);
  }
}

function buildUserCloudPayload(
  user,
  data,
  { includeCreatedAt = false, displayNameOverride = '' } = {}
) {
  const now = data.updatedAt || Date.now();
  const profiles = Array.isArray(data.profiles) ? data.profiles.slice(0, MAX_BACKUP_PROFILES) : [];
  const activeProfileId =
    profiles.length > 0 && profiles.some((p) => p.id === data.activeProfileId)
      ? data.activeProfileId
      : profiles[0]?.id || null;

  const payload = {
    uid: user.uid,
    email: user.email || null,
    displayName: resolveDisplayName(user, displayNameOverride),
    profiles: encodeFirestoreData(profiles),
    activeProfileId,
    updatedAt: now,
  };
  if (includeCreatedAt) {
    payload.createdAt = now;
  }
  return JSON.parse(JSON.stringify(payload));
}

function pushToCloud(data) {
  const user = auth.currentUser;
  if (!isRealAuthenticatedUser(user)) return;

  const path = `${CLOUD_COLLECTION}/${user.uid}`;
  const cleanPayload = buildUserCloudPayload(user, data);
  setDoc(getCloudDocRef(user.uid), cleanPayload, { merge: true }).catch((err) => {
    logFirestoreError(err, OperationType.WRITE, path);
  });
}

function writeStore(data) {
  const updated = { ...data, updatedAt: Date.now() };
  writeLocalOnly(updated);
  pushToCloud(updated);
}

// Bulut Öncelikli (Firestore-First) kullanıcı verisi yükleme:
// Önce users/{uid} belgesini getDoc ile okur; varsa yerel önbellekle güvenle birleştirir.
// Yalnızca belge yoksa (!docSnap.exists()) oluşturur.
async function hydrateUserFromCloud(user, { displayNameOverride = '' } = {}) {
  if (!isRealAuthenticatedUser(user)) {
    return { exists: false, profiles: [], activeProfileId: null, displayName: null };
  }

  const uid = user.uid;
  cloudUserId = uid;

  if (hydrationInFlight.has(uid)) {
    return hydrationInFlight.get(uid);
  }

  const task = (async () => {
    const userPath = `${CLOUD_COLLECTION}/${uid}`;
    let docSnap;
    try {
      docSnap = await getDoc(getCloudDocRef(uid));
    } catch (error) {
      logFirestoreError(error, OperationType.GET, userPath);
      const cached = readStore(uid);
      return {
        exists: cached.profiles.length > 0,
        profiles: cached.profiles,
        activeProfileId: cached.activeProfileId,
        displayName: resolveDisplayName(user, displayNameOverride),
        offlineFallback: true,
      };
    }

    if (docSnap.exists()) {
      const cloud = docSnap.data() || {};
      const cloudDisplayName =
        typeof cloud.displayName === 'string' && cloud.displayName.trim()
          ? cloud.displayName.trim()
          : null;
      if (cloudDisplayName) {
        cachedCloudDisplayNames.set(uid, cloudDisplayName);
      }

      const decoded = decodeFirestoreData(cloud.profiles);
      const cloudProfiles = Array.isArray(decoded)
        ? decoded.map(normalizeProfile).filter(Boolean)
        : [];
      const local = readStore(uid);
      const mergedProfiles =
        local.profiles.length > 0
          ? mergeProfilesSafely(local.profiles, cloudProfiles)
          : cloudProfiles;
      const mergedActiveId = mergedProfiles.some((p) => p.id === cloud.activeProfileId)
        ? cloud.activeProfileId
        : mergedProfiles.some((p) => p.id === local.activeProfileId)
          ? local.activeProfileId
          : mergedProfiles[0]?.id || null;
      const cloudUpdatedAt = Number(cloud.updatedAt) || Date.now();

      writeLocalOnly(
        {
          profiles: mergedProfiles,
          activeProfileId: mergedActiveId,
          updatedAt: Math.max(local.updatedAt || 0, cloudUpdatedAt),
        },
        uid
      );

      return {
        exists: true,
        profiles: mergedProfiles,
        activeProfileId: mergedActiveId,
        displayName: cloudDisplayName || resolveDisplayName(user, displayNameOverride),
      };
    }

    // Firestore'da users/{uid} hiç yok (!docSnap.exists()):
    // Önce eski bilsem_data/{uid} belgesi varsa güvenli şekilde taşı, yoksa temiz kullanıcı belgesi oluştur.
    let initialProfiles = [];
    let initialActiveId = null;

    try {
      const legacySnap = await getDoc(getLegacyCloudDocRef(uid));
      if (legacySnap.exists()) {
        const legacyData = legacySnap.data() || {};
        const decodedLegacy = decodeFirestoreData(legacyData.profiles);
        if (Array.isArray(decodedLegacy) && decodedLegacy.length > 0) {
          initialProfiles = decodedLegacy.map(normalizeProfile).filter(Boolean);
          initialActiveId = initialProfiles.some((p) => p.id === legacyData.activeProfileId)
            ? legacyData.activeProfileId
            : initialProfiles[0]?.id || null;
        }
      }
    } catch {
      // Eski koleksiyon yoksa veya erişim izni yoksa sessizce geç
    }

    // İlk kez kayıt olan kullanıcı için (belge yoksa) yeni users/{uid} belgesini oluştur
    const resolvedName = resolveDisplayName(user, displayNameOverride);
    if (resolvedName) {
      cachedCloudDisplayNames.set(uid, resolvedName);
    }

    const now = Date.now();
    const initialStore = {
      profiles: initialProfiles,
      activeProfileId: initialActiveId,
      updatedAt: now,
    };
    const initialPayload = buildUserCloudPayload(user, initialStore, {
      includeCreatedAt: true,
      displayNameOverride: resolvedName || '',
    });

    try {
      await setDoc(getCloudDocRef(uid), initialPayload, { merge: true });
    } catch (error) {
      logFirestoreError(error, OperationType.CREATE, userPath);
    }

    writeLocalOnly(initialStore, uid);

    return {
      exists: false,
      profiles: initialProfiles,
      activeProfileId: initialActiveId,
      displayName: resolvedName,
    };
  })().finally(() => {
    hydrationInFlight.delete(uid);
  });

  hydrationInFlight.set(uid, task);
  return task;
}

function pushMistake(profile, question) {
  if (!question || !question.id) return;
  const exists = profile.mistakes.some((m) => m.id === question.id);
  if (exists) return;
  profile.mistakes = [
    {
      id: question.id,
      savedAt: new Date().toISOString(),
      question,
    },
    ...profile.mistakes,
  ].slice(0, MAX_MISTAKES);
}

export function getRankInfo(stars = 0) {
  const ranks = [
    { name: 'Meraklı Kâşif', min: 0, icon: '🌱', next: 100 },
    { name: 'Dikkat Dedektifi', min: 100, icon: '🔍', next: 250 },
    { name: 'Örüntü Avcısı', min: 250, icon: '🧩', next: 500 },
    { name: 'Mantık Kaptanı', min: 500, icon: '🧭', next: 1000 },
    { name: 'Zeka Ustası', min: 1000, icon: '🏆', next: null },
  ];
  let current = ranks[0];
  for (const r of ranks) {
    if (stars >= r.min) current = r;
  }
  return current;
}

export function getProfileBadges(profile) {
  const p = normalizeProfile(profile);
  const totalSolved = Object.values(p.stats).reduce((sum, s) => sum + s.solved, 0);
  const totalCorrect = Object.values(p.stats).reduce((sum, s) => sum + s.correct, 0);
  const maxUnlocked = Math.max(...Object.values(p.stats).map((s) => s.unlockedLevel || 1));

  return [
    {
      id: 'first_step',
      title: 'İlk Adım',
      desc: 'İlk soruyu tamamladın',
      icon: '🚀',
      unlocked: totalSolved >= 1,
    },
    {
      id: 'ten_correct',
      title: 'Onluk Yıldız',
      desc: 'Toplam 10 doğru cevaba ulaştın',
      icon: '⭐',
      unlocked: totalCorrect >= 10,
    },
    {
      id: 'streak_5',
      title: 'Hatasız Seri',
      desc: 'Üst üste 5 soruyu doğru bildin',
      icon: '🔥',
      unlocked: p.bestCorrectStreak >= 5,
    },
    {
      id: 'daily_goal',
      title: 'Günlük Şampiyon',
      desc: 'Günlük soru hedefini tamamladın',
      icon: '🎯',
      unlocked: p.dailyProgress.count >= p.dailyGoal,
    },
    {
      id: 'level_3',
      title: 'Seviye Ustası',
      desc: 'Bir modülde Seviye 3 kilidini açtın',
      icon: '🧠',
      unlocked: maxUnlocked >= 3,
    },
    {
      id: 'first_exam',
      title: 'Sınav Provası',
      desc: 'İlk BİLSEM Mini Denemesini bitirdin',
      icon: '🏅',
      unlocked: p.history.length >= 1,
    },
    {
      id: 'first_adventure',
      title: 'Macera Kaşifi',
      desc: 'İlk macera durağını tamamladın',
      icon: '🚀',
      unlocked: (p.adventureHistory || []).length >= 1,
    },
    {
      id: 'adventure_expert',
      title: 'Yolculuk Ustası',
      desc: '10 macera görevini tamamladın',
      icon: '🗺️',
      unlocked: (p.adventureHistory || []).length >= 10,
    },
  ];
}

function bumpDailyActivity(profile, addedQuestions = 1) {
  const today = getTodayStr();
  const yesterday = getYesterdayStr();

  if (profile.dailyProgress.date !== today) {
    profile.dailyProgress = { date: today, count: 0 };
  }
  profile.dailyProgress.count += addedQuestions;

  if (profile.lastActiveDate !== today) {
    if (profile.lastActiveDate === yesterday) {
      profile.dayStreak = (profile.dayStreak || 0) + 1;
    } else {
      profile.dayStreak = 1;
    }
    profile.lastActiveDate = today;
  }
}

export const storageService = {
  getCloudAccount() {
    return formatAuthAccount(auth.currentUser);
  },

  subscribeAuth(callback) {
    if (typeof callback !== 'function') return () => {};
    return onAuthStateChanged(auth, (user) => {
      if (user && user.isAnonymous) {
        // Eski anonim oturum varsa otomatik kapat
        cloudUserId = null;
        signOut(auth).catch(() => {});
        callback(null);
        return;
      }
      cloudUserId = user?.uid || null;
      callback(formatAuthAccount(user));
    });
  },

  async signInWithGoogle() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Google ile giriş yapmak için internet bağlantısı gereklidir.');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    let credential;
    try {
      credential = await signInWithPopup(auth, provider);
    } catch (error) {
      throw new Error(translateAuthError(error));
    }

    const hydrated = await hydrateUserFromCloud(credential.user);
    return {
      account: formatAuthAccount(credential.user),
      profileCount: hydrated.profiles.length,
    };
  },

  async signInWithStudentPin({ firstName = '', lastName = '', studentName = '', pin }) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Giriş yapmak için internet bağlantısı gereklidir.');
    }
    const usingParts = Boolean(firstName || lastName);
    const trimmedFirst = String(firstName || '').trim();
    const trimmedLast = String(lastName || '').trim();
    const syntheticEmail = usingParts
      ? buildStudentEmailFromParts(trimmedFirst, trimmedLast)
      : buildStudentEmail(studentName);
    if (!syntheticEmail) {
      throw new Error(
        usingParts
          ? 'Lütfen geçerli bir ad ve soyad yaz (örneğin: Zeynep Yılmaz).'
          : 'Lütfen geçerli bir ad soyad yaz (örneğin: Zeynep Yılmaz).'
      );
    }
    const cleanPin = sanitizePinInput(pin);
    const pinPassword = buildPinPassword(cleanPin);
    if (!pinPassword) {
      throw new Error('PIN kodu 4 rakamdan oluşmalıdır.');
    }

    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, syntheticEmail, pinPassword);
    } catch (error) {
      throw new Error(translateAuthError(error, { isStudentPin: true }));
    }

    const hydrated = await hydrateUserFromCloud(credential.user);
    return {
      account: formatAuthAccount(credential.user),
      profileCount: hydrated.profiles.length,
    };
  },

  async registerWithStudentPin({ firstName = '', lastName = '', studentName = '', pin }) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Yeni kayıt oluşturmak için internet bağlantısı gereklidir.');
    }
    const usingParts = Boolean(firstName || lastName);
    const trimmedFirst = String(firstName || '').trim();
    const trimmedLast = String(lastName || '').trim();
    const trimmedName = usingParts
      ? buildStudentFullName(trimmedFirst, trimmedLast)
      : String(studentName || '').trim();
    const syntheticEmail = usingParts
      ? buildStudentEmailFromParts(trimmedFirst, trimmedLast)
      : buildStudentEmail(trimmedName);
    if (!syntheticEmail || !trimmedName) {
      throw new Error('Lütfen geçerli bir ad ve soyad yaz (örneğin: Zeynep Yılmaz).');
    }
    const cleanPin = sanitizePinInput(pin);
    const pinPassword = buildPinPassword(cleanPin);
    if (!pinPassword) {
      throw new Error('PIN kodu 4 rakamdan oluşmalıdır.');
    }

    pendingDisplayNamesByEmail.set(syntheticEmail.toLowerCase(), trimmedName);

    let credential;
    try {
      credential = await createUserWithEmailAndPassword(auth, syntheticEmail, pinPassword);
      await updateProfile(credential.user, { displayName: trimmedName }).catch(() => {});
    } catch (error) {
      pendingDisplayNamesByEmail.delete(syntheticEmail.toLowerCase());
      throw new Error(translateAuthError(error, { isStudentPin: true }));
    }

    try {
      const hydrated = await hydrateUserFromCloud(credential.user, {
        displayNameOverride: trimmedName,
      });
      return {
        account: formatAuthAccount(credential.user),
        profileCount: hydrated.profiles.length,
      };
    } finally {
      pendingDisplayNamesByEmail.delete(syntheticEmail.toLowerCase());
    }
  },

  async signInWithEmail({ email, password }) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Giriş yapmak için internet bağlantısı gereklidir.');
    }
    const trimmedEmail = String(email || '').trim();
    if (!trimmedEmail || !password) {
      throw new Error('Lütfen e-posta ve şifre alanlarını doldurun.');
    }

    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (error) {
      throw new Error(translateAuthError(error));
    }

    const hydrated = await hydrateUserFromCloud(credential.user);
    return {
      account: formatAuthAccount(credential.user),
      profileCount: hydrated.profiles.length,
    };
  },

  async registerWithEmail({ email, password, displayName = '' }) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Yeni kayıt oluşturmak için internet bağlantısı gereklidir.');
    }
    const trimmedEmail = String(email || '').trim();
    const trimmedName = String(displayName || '').trim();
    if (!trimmedEmail || !password) {
      throw new Error('Lütfen e-posta ve şifre alanlarını doldurun.');
    }
    if (password.length < 6) {
      throw new Error('Şifre en az 6 karakter olmalıdır.');
    }

    if (trimmedName) {
      pendingDisplayNamesByEmail.set(trimmedEmail.toLowerCase(), trimmedName);
    }

    let credential;
    try {
      credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      if (trimmedName) {
        await updateProfile(credential.user, { displayName: trimmedName }).catch(() => {});
      }
    } catch (error) {
      pendingDisplayNamesByEmail.delete(trimmedEmail.toLowerCase());
      throw new Error(translateAuthError(error));
    }

    try {
      const hydrated = await hydrateUserFromCloud(credential.user, {
        displayNameOverride: trimmedName,
      });
      return {
        account: formatAuthAccount(credential.user),
        profileCount: hydrated.profiles.length,
      };
    } finally {
      pendingDisplayNamesByEmail.delete(trimmedEmail.toLowerCase());
    }
  },

  async resetPassword(email) {
    const trimmedEmail = String(email || '').trim();
    if (!trimmedEmail) {
      throw new Error('Şifre sıfırlama bağlantısı için önce e-posta adresinizi yazın.');
    }
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
    } catch (error) {
      throw new Error(translateAuthError(error));
    }
  },

  async signOutAccount() {
    cloudUserId = null;
    hydrationInFlight.clear();
    pendingDisplayNamesByEmail.clear();
    cachedCloudDisplayNames.clear();
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // yoksay
    }
    await signOut(auth);
    return null;
  },

  // Geriye dönük uyumluluk için takma ad
  async signOutGoogle() {
    return this.signOutAccount();
  },

  async syncNow() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Eşitleme için internet bağlantısı gereklidir.');
    }
    const user = auth.currentUser;
    if (!isRealAuthenticatedUser(user)) {
      throw new Error('Bulut eşitleme için lütfen hesabınızla giriş yapın.');
    }

    const userPath = `${CLOUD_COLLECTION}/${user.uid}`;
    const local = readStore(user.uid);
    let cloudProfiles = [];
    let cloudActiveId = null;

    try {
      const snap = await getDoc(getCloudDocRef(user.uid));
      if (snap.exists()) {
        const cloud = snap.data() || {};
        const decoded = decodeFirestoreData(cloud.profiles);
        cloudProfiles = Array.isArray(decoded)
          ? decoded.map(normalizeProfile).filter(Boolean)
          : [];
        cloudActiveId = cloud.activeProfileId || null;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    const mergedProfiles = mergeProfilesSafely(local.profiles, cloudProfiles);
    const activeProfileId = mergedProfiles.some((p) => p.id === local.activeProfileId)
      ? local.activeProfileId
      : mergedProfiles.some((p) => p.id === cloudActiveId)
        ? cloudActiveId
        : mergedProfiles[0]?.id || null;

    const updated = {
      profiles: mergedProfiles,
      activeProfileId,
      updatedAt: Date.now(),
    };
    writeLocalOnly(updated, user.uid);

    const cleanPayload = buildUserCloudPayload(user, updated);
    try {
      await setDoc(getCloudDocRef(user.uid), cleanPayload, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }

    return {
      syncedAt: updated.updatedAt,
      profileCount: mergedProfiles.length,
      account: formatAuthAccount(user),
    };
  },

  subscribeCloud(onSync, onError, { onAuthState = null, onLoadingChange = null } = {}) {
    let active = true;
    let unsubscribeSnapshot = () => {};
    let listeningUid = null;

    testFirestoreConnectionOnce();

    const detachSnapshot = () => {
      unsubscribeSnapshot();
      unsubscribeSnapshot = () => {};
      listeningUid = null;
    };

    const reportError = (error) => {
      console.warn('Bulut bağlantısı hatası:', error);
      if (typeof onError === 'function') onError(error);
    };

    const attachSnapshotForUser = (user) => {
      if (!active || !isRealAuthenticatedUser(user) || listeningUid === user.uid) return;
      detachSnapshot();
      listeningUid = user.uid;
      const userPath = `${CLOUD_COLLECTION}/${user.uid}`;

      unsubscribeSnapshot = onSnapshot(
        getCloudDocRef(user.uid),
        (snap) => {
          if (!active || snap.metadata.hasPendingWrites) return;
          if (!snap.exists()) return;

          const cloud = snap.data() || {};
          let decodedProfiles;
          try {
            decodedProfiles = decodeFirestoreData(cloud.profiles);
          } catch (error) {
            reportError(error);
            return;
          }

          const cloudProfiles = Array.isArray(decodedProfiles)
            ? decodedProfiles.map(normalizeProfile).filter(Boolean)
            : [];
          const cloudUpdatedAt = Number(cloud.updatedAt) || 0;
          const local = readStore(user.uid);

          // Saat farkından dolayı güncelleme kaçırmamak için yerel ve bulut verisini güvenle birleştir
          const mergedProfiles =
            local.profiles.length > 0
              ? mergeProfilesSafely(local.profiles, cloudProfiles)
              : cloudProfiles;

          const validLocalActive = mergedProfiles.some((p) => p.id === local.activeProfileId)
            ? local.activeProfileId
            : null;
          const nextActiveId =
            validLocalActive ||
            (mergedProfiles.some((p) => p.id === cloud.activeProfileId)
              ? cloud.activeProfileId
              : mergedProfiles[0]?.id || null);

          writeLocalOnly(
            {
              profiles: mergedProfiles,
              activeProfileId: nextActiveId,
              updatedAt: Math.max(local.updatedAt || 0, cloudUpdatedAt),
            },
            user.uid
          );

          if (typeof onSync === 'function') onSync();
        },
        (error) => {
          listeningUid = null;
          logFirestoreError(error, OperationType.GET, userPath);
          reportError(error);
        }
      );
    };

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      // Anonim giriş tamamen devre dışı: eski anonim oturum varsa kapat ve giriş ekranına yönlendir
      if (!user || user.isAnonymous) {
        detachSnapshot();
        cloudUserId = null;
        if (user?.isAnonymous) {
          signOut(auth).catch(() => {});
        }
        if (typeof onLoadingChange === 'function') onLoadingChange(false);
        if (typeof onAuthState === 'function') onAuthState({ authReady: true, account: null });
        if (typeof onSync === 'function') onSync();
        return;
      }

      cloudUserId = user.uid;
      if (typeof onLoadingChange === 'function') onLoadingChange(true);
      if (typeof onAuthState === 'function') {
        onAuthState({ authReady: true, account: formatAuthAccount(user) });
      }

      try {
        await hydrateUserFromCloud(user);
      } catch (error) {
        reportError(error);
      }

      if (!active) return;
      if (typeof onAuthState === 'function') {
        onAuthState({ authReady: true, account: formatAuthAccount(user) });
      }
      if (typeof onSync === 'function') onSync();
      if (typeof onLoadingChange === 'function') onLoadingChange(false);
      attachSnapshotForUser(user);
    });

    return () => {
      active = false;
      unsubscribeAuth();
      detachSnapshot();
    };
  },

  getProfiles() {
    return readStore().profiles;
  },

  getActiveProfile() {
    const store = readStore();
    return (
      store.profiles.find((p) => p.id === store.activeProfileId) ||
      store.profiles[0] ||
      null
    );
  },

  createBackup() {
    const store = readStore();
    return validateBackupPayload({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      profiles: store.profiles,
      activeProfileId: store.activeProfileId,
    });
  },

  restoreBackup(payload) {
    const backup = validateBackupPayload(payload);
    const profiles = backup.profiles.map(normalizeProfile).filter(Boolean);
    if (profiles.length !== backup.profiles.length) {
      throw new Error('Yedekte geri yüklenemeyen profil verisi var.');
    }
    const activeProfileId = profiles.some((profile) => profile.id === backup.activeProfileId)
      ? backup.activeProfileId
      : profiles[0].id;
    writeStore({ profiles, activeProfileId });
    return profiles;
  },

  setActiveProfile(profileId) {
    const store = readStore();
    store.activeProfileId = profileId;
    writeStore(store);
  },

  createProfile({
    name,
    firstName = '',
    lastName = '',
    grade,
    avatar = '🐱',
    voiceProfileId = DEFAULT_VOICE_PROFILE_ID,
  }) {
    const store = readStore();
    if (store.profiles.length >= MAX_BACKUP_PROFILES) {
      throw new Error(`En fazla ${MAX_BACKUP_PROFILES} öğrenci profili oluşturulabilir.`);
    }
    const g = Number(grade);
    const cleanFirst = String(firstName || '').trim();
    const cleanLast = String(lastName || '').trim();
    const cleanFull = String(name || '').trim() || [cleanFirst, cleanLast].filter(Boolean).join(' ');
    const newProfile = normalizeProfile({
      id: `usr_${Date.now()}`,
      name: cleanFull,
      ...(cleanFirst ? { firstName: cleanFirst } : {}),
      ...(cleanLast ? { lastName: cleanLast } : {}),
      grade: g,
      avatar,
      stars: 0,
      dailyGoal: 10,
      voiceEnabled: GRADE_RULES[g]?.autoVoice ?? true,
      voiceProfileId: getVoiceProfile(voiceProfileId).id,
      soundVolume: 0.7,
      stats: createInitialStats(),
      history: [],
      mistakes: [],
      adventureHistory: [],
      adventureStep: 1,
      adventureStars: {},
      adventureClaimedSteps: [],
      createdAt: new Date().toISOString(),
    });
    store.profiles.push(newProfile);
    store.activeProfileId = newProfile.id;
    writeStore(store);
    return newProfile;
  },

  deleteProfile(profileId) {
    const store = readStore();
    store.profiles = store.profiles.filter((p) => p.id !== profileId);
    if (store.activeProfileId === profileId) {
      store.activeProfileId = store.profiles[0]?.id || null;
    }
    writeStore(store);
  },

  updateProfileSettings(profileId, updates) {
    const store = readStore();
    const idx = store.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) return null;
    store.profiles[idx] = normalizeProfile({ ...store.profiles[idx], ...updates });
    writeStore(store);
    return store.profiles[idx];
  },

  resetProfileStats(profileId) {
    const store = readStore();
    const idx = store.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) return null;
    store.profiles[idx] = normalizeProfile({
      ...store.profiles[idx],
      stars: 0,
      stats: createInitialStats(),
      history: [],
      mistakes: [],
      flaggedQuestions: [],
      examProgress: {},
      dailyProgress: { date: getTodayStr(), count: 0 },
      dayStreak: 0,
      lastActiveDate: null,
      currentCorrectStreak: 0,
      bestCorrectStreak: 0,
      adventureHistory: [],
      adventureStep: 1,
      adventureStars: {},
      adventureClaimedSteps: [],
    });
    writeStore(store);
    return store.profiles[idx];
  },

  recordAnswer(profileId, { category, isCorrect, responseTimeMs, question = null }) {
    const store = readStore();
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile || !profile.stats[category]) return null;

    const catStat = profile.stats[category];
    catStat.solved += 1;
    catStat.totalTimeMs += responseTimeMs;
    Object.assign(catStat, updateResponsePatternStats(catStat, { isCorrect, responseTimeMs }));
    bumpDailyActivity(profile, 1);

    if (isCorrect) {
      catStat.correct += 1;
      profile.stars += 10;
      profile.currentCorrectStreak += 1;
      if (profile.currentCorrectStreak > profile.bestCorrectStreak) {
        profile.bestCorrectStreak = profile.currentCorrectStreak;
      }
      catStat.streak = catStat.streak >= 0 ? catStat.streak + 1 : 1;
    } else {
      profile.currentCorrectStreak = 0;
      catStat.streak = catStat.streak <= 0 ? catStat.streak - 1 : -1;
      pushMistake(profile, question);
    }

    Object.assign(catStat, updateAdaptiveProgress(catStat, isCorrect));
    writeStore(store);
    return catStat;
  },

  recordTourCompletion(profileId, { category, level, correct, total }) {
    const store = readStore();
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile || !profile.stats[category]) return null;

    const catStat = profile.stats[category];
    const ratio = total > 0 ? correct / total : 0;
    const passed = ratio >= 0.8;

    let earnedLevelStars = 0;
    if (ratio >= 0.9) earnedLevelStars = 3;
    else if (ratio >= 0.8) earnedLevelStars = 2;
    else if (ratio >= 0.5) earnedLevelStars = 1;

    const prevBest = catStat.levelStars?.[level] || 0;
    catStat.levelStars = {
      ...(catStat.levelStars || {}),
      [level]: Math.max(prevBest, earnedLevelStars),
    };

    let unlockedNewLevel = false;
    if (passed && level < 5 && (catStat.unlockedLevel || 1) <= level) {
      catStat.unlockedLevel = level + 1;
      catStat.difficulty = catStat.unlockedLevel;
      unlockedNewLevel = true;
    }

    const bonusStars = passed ? 30 : 0;
    profile.stars += bonusStars;

    writeStore(store);
    return {
      passed,
      earnedLevelStars,
      unlockedNewLevel,
      nextLevel: level < 5 ? level + 1 : null,
      bonusStars,
    };
  },

  resolveMistake(profileId, questionId, { awardPoints = true } = {}) {
    const store = readStore();
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile) return null;

    profile.mistakes = profile.mistakes.filter((m) => m.id !== questionId);
    if (awardPoints) {
      profile.stars += 10;
      bumpDailyActivity(profile, 1);
    }

    writeStore(store);
    return profile;
  },

  recordExamResult(profileId, { results, examNumber = null, examTitle = null }) {
    const store = readStore();
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile) return null;

    let correctCount = 0;
    let totalTimeMs = 0;

    results.forEach((item) => {
      const catStat = profile.stats[item.category];
      if (catStat) {
        catStat.solved += 1;
        catStat.totalTimeMs += item.responseTimeMs;
        Object.assign(
          catStat,
          updateResponsePatternStats(catStat, {
            isCorrect: item.isCorrect,
            responseTimeMs: item.responseTimeMs,
            answered: item.selectedId !== null,
          })
        );
        if (item.isCorrect) catStat.correct += 1;
        Object.assign(catStat, updateAdaptiveProgress(catStat, item.isCorrect));
      }
      totalTimeMs += item.responseTimeMs;
      if (item.isCorrect) {
        correctCount += 1;
      } else {
        pushMistake(profile, item.question);
      }
    });

    const earnedStars = correctCount * 15;
    profile.stars += earnedStars;
    bumpDailyActivity(profile, results.length);

    const summary = {
      id: `exam_${Date.now()}`,
      examNumber,
      examTitle,
      date: new Date().toLocaleDateString('tr-TR'),
      grade: profile.grade,
      total: results.length,
      correct: correctCount,
      accuracy: results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0,
      avgTimeSec:
        results.length > 0
          ? Number((totalTimeMs / results.length / 1000).toFixed(1))
          : 0,
      earnedStars,
    };

    profile.history = [summary, ...profile.history].slice(0, 15);
    if (examNumber !== null) {
      const previous = profile.examProgress?.[examNumber] || {};
      profile.examProgress = {
        ...(profile.examProgress || {}),
        [examNumber]: {
          completed: true,
          attempts: (previous.attempts || 0) + 1,
          bestAccuracy: Math.max(previous.bestAccuracy || 0, summary.accuracy),
          bestAvgTimeSec:
            previous.bestAvgTimeSec === undefined
              ? summary.avgTimeSec
              : Math.min(previous.bestAvgTimeSec, summary.avgTimeSec),
          lastAttemptAt: new Date().toISOString(),
        },
      };
    }
    writeStore(store);
    return summary;
  },
};