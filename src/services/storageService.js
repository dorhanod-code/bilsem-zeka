import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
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

const STORAGE_KEY = 'bilsem_zeka_v1_data';
const CLOUD_COLLECTION = 'bilsem_data';
const MAX_MISTAKES = 25;
let cloudReadyPromise = null;
let cloudUserId = null;

function formatAuthAccount(user) {
  if (!user) return null;
  const googleProvider = Array.isArray(user.providerData)
    ? user.providerData.find((p) => p?.providerId === 'google.com')
    : null;
  return {
    uid: user.uid,
    email: user.email || googleProvider?.email || null,
    displayName: user.displayName || googleProvider?.displayName || null,
    photoURL: user.photoURL || googleProvider?.photoURL || null,
    isAnonymous: Boolean(user.isAnonymous),
    isGoogleLinked: Boolean(googleProvider) || (!user.isAnonymous && Boolean(user.email)),
  };
}

function translateAuthError(error) {
  const code = error?.code || '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Google giriş penceresi kapatıldı.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Tarayıcı açılır pencereyi engelledi. Açılır pencerelere izin verip tekrar deneyin.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Bu Firebase projesinde Google ile Giriş henüz açılmamış. Firebase Console > Authentication > Sign-in method bölümünden Google sağlayıcısını etkinleştirin.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Bu alan adı Firebase yetkilendirilmiş alan adlarında tanımlı değil. Firebase Console > Authentication > Settings > Authorized domains bölümüne ekleyin.';
  }
  if (code === 'auth/network-request-failed') {
    return 'İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edip tekrar deneyin.';
  }
  return error?.message || 'Google hesabı ile bağlantı kurulamadı.';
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
        winner.coachChecklist?.weekKey === other.coachChecklist?.weekKey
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

function ensureCloudSession() {
  if (auth.currentUser) {
    cloudUserId = auth.currentUser.uid;
    cloudReadyPromise = Promise.resolve(cloudUserId);
    return cloudReadyPromise;
  }
  if (cloudReadyPromise) return cloudReadyPromise;
  cloudReadyPromise = signInAnonymously(auth)
    .then((credential) => {
      cloudUserId = credential.user.uid;
      return cloudUserId;
    })
    .catch((err) => {
      cloudReadyPromise = null;
      console.warn('Bulut oturumu başlatılamadı:', err);
      throw err;
    });
  return cloudReadyPromise;
}

function getCloudDocRef(userId) {
  return doc(db, CLOUD_COLLECTION, userId);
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
    examProgress: profile.examProgress && typeof profile.examProgress === 'object'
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

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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

function writeLocalOnly(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function pushToCloud(data) {
  ensureCloudSession()
    .then((userId) => {
      if (!userId) return;
      const cleanPayload = JSON.parse(
        JSON.stringify({
          profiles: encodeFirestoreData(data.profiles || []),
          activeProfileId: data.activeProfileId || null,
          updatedAt: data.updatedAt || Date.now(),
        })
      );
      setDoc(getCloudDocRef(userId), cleanPayload).catch((err) => {
        console.warn('Bulut kayıt hatası:', err);
      });
    })
    .catch((err) => console.warn('Bulut veri hazırlık hatası:', err));
}

function writeStore(data) {
  const updated = { ...data, updatedAt: Date.now() };
  writeLocalOnly(updated);
  pushToCloud(updated);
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
      if (user) {
        cloudUserId = user.uid;
        cloudReadyPromise = Promise.resolve(user.uid);
      }
      callback(formatAuthAccount(user));
    });
  },

  async signInWithGoogle() {
    if (!navigator.onLine) {
      throw new Error('Google ile eşitlemek için internet bağlantısı gereklidir.');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    let credential;
    try {
      if (auth.currentUser && auth.currentUser.isAnonymous) {
        try {
          credential = await linkWithPopup(auth.currentUser, provider);
        } catch (linkError) {
          if (
            linkError?.code === 'auth/credential-already-in-use' ||
            linkError?.code === 'auth/email-already-in-use' ||
            linkError?.code === 'auth/provider-already-linked'
          ) {
            credential = await signInWithPopup(auth, provider);
          } else {
            throw linkError;
          }
        }
      } else {
        credential = await signInWithPopup(auth, provider);
      }
    } catch (error) {
      throw new Error(translateAuthError(error));
    }

    const user = credential.user;
    cloudUserId = user.uid;
    cloudReadyPromise = Promise.resolve(user.uid);

    const local = readStore();
    let cloudProfiles = [];
    let cloudActiveId = null;
    try {
      const snap = await getDoc(getCloudDocRef(user.uid));
      if (snap.exists()) {
        const cloud = snap.data();
        const decoded = decodeFirestoreData(cloud.profiles);
        cloudProfiles = Array.isArray(decoded)
          ? decoded.map(normalizeProfile).filter(Boolean)
          : [];
        cloudActiveId = cloud.activeProfileId || null;
      }
    } catch (err) {
      console.warn('Google hesabı mevcut verileri okunamadı:', err);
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
    writeLocalOnly(updated);

    const cleanPayload = JSON.parse(
      JSON.stringify({
        profiles: encodeFirestoreData(updated.profiles),
        activeProfileId: updated.activeProfileId,
        updatedAt: updated.updatedAt,
      })
    );
    await setDoc(getCloudDocRef(user.uid), cleanPayload);

    return {
      account: formatAuthAccount(user),
      profileCount: mergedProfiles.length,
    };
  },

  async signOutGoogle() {
    await signOut(auth);
    cloudReadyPromise = null;
    cloudUserId = null;
    return null;
  },

  async syncNow() {
    if (!navigator.onLine) {
      throw new Error('Eşitleme için internet bağlantısı gereklidir.');
    }
    const userId = await ensureCloudSession();
    const local = readStore();
    let cloudProfiles = [];
    let cloudActiveId = null;

    const snap = await getDoc(getCloudDocRef(userId));
    if (snap.exists()) {
      const cloud = snap.data();
      const decoded = decodeFirestoreData(cloud.profiles);
      cloudProfiles = Array.isArray(decoded)
        ? decoded.map(normalizeProfile).filter(Boolean)
        : [];
      cloudActiveId = cloud.activeProfileId || null;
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
    writeLocalOnly(updated);

    const cleanPayload = JSON.parse(
      JSON.stringify({
        profiles: encodeFirestoreData(updated.profiles),
        activeProfileId: updated.activeProfileId,
        updatedAt: updated.updatedAt,
      })
    );
    await setDoc(getCloudDocRef(userId), cleanPayload);

    return {
      syncedAt: updated.updatedAt,
      profileCount: mergedProfiles.length,
      account: formatAuthAccount(auth.currentUser),
    };
  },

  subscribeCloud(onSync, onError) {
    let active = true;
    let unsubscribeCloud = () => {};
    let listeningUid = null;
    let connecting = false;
    const reportError = (error) => {
      console.warn('Bulut bağlantısı başlatılamadı:', error);
      if (typeof onError === 'function') onError(error);
    };

    const attachSnapshotForUser = (userId) => {
      if (!active || !userId || listeningUid === userId) return;
      unsubscribeCloud();
      listeningUid = userId;
      unsubscribeCloud = onSnapshot(
        getCloudDocRef(userId),
        (snap) => {
          if (snap.metadata.hasPendingWrites) return;

          if (snap.exists()) {
            const cloud = snap.data();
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

            const local = readStore();
            const cloudUpdatedAt = Number(cloud.updatedAt) || 0;
            if (local.profiles.length > 0 && !local.updatedAt) {
              const mergedProfiles = mergeProfilesSafely(local.profiles, cloudProfiles);
              const activeProfileId =
                mergedProfiles.some((profile) => profile.id === local.activeProfileId)
                  ? local.activeProfileId
                  : mergedProfiles.some((profile) => profile.id === cloud.activeProfileId)
                    ? cloud.activeProfileId
                    : mergedProfiles[0]?.id || null;
              writeStore({ profiles: mergedProfiles, activeProfileId });
              if (typeof onSync === 'function') onSync();
              return;
            }
            if (local.profiles.length > 0 && local.updatedAt > cloudUpdatedAt) {
              pushToCloud(local);
              return;
            }
            if (local.profiles.length === 0 && local.updatedAt > cloudUpdatedAt) {
              pushToCloud(local);
              return;
            }
            const validLocalActive = cloudProfiles.some((p) => p.id === local.activeProfileId)
              ? local.activeProfileId
              : null;

            const nextActiveId =
              validLocalActive ||
              (cloudProfiles.some((p) => p.id === cloud.activeProfileId)
                ? cloud.activeProfileId
                : cloudProfiles[0]?.id || null);

            writeLocalOnly({
              profiles: cloudProfiles,
              activeProfileId: nextActiveId,
              updatedAt: cloudUpdatedAt,
            });

            if (typeof onSync === 'function') onSync();
          } else {
            const local = readStore();
            if (local.profiles.length > 0) pushToCloud(local);
          }
        },
        (error) => {
          listeningUid = null;
          reportError(error);
        }
      );
    };

    const connect = () => {
      if (!active || connecting || !navigator.onLine) return;
      if (auth.currentUser) {
        attachSnapshotForUser(auth.currentUser.uid);
        return;
      }
      connecting = true;
      ensureCloudSession()
        .then((userId) => {
          connecting = false;
          if (!active || !userId) return;
          attachSnapshotForUser(userId);
        })
        .catch((error) => {
          connecting = false;
          reportError(error);
        });
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      if (user) {
        cloudUserId = user.uid;
        cloudReadyPromise = Promise.resolve(user.uid);
        attachSnapshotForUser(user.uid);
      } else {
        unsubscribeCloud();
        unsubscribeCloud = () => {};
        listeningUid = null;
        if (navigator.onLine) connect();
      }
    });

    window.addEventListener('online', connect);
    connect();

    return () => {
      active = false;
      window.removeEventListener('online', connect);
      unsubscribeAuth();
      unsubscribeCloud();
    };
  },

  getProfiles() {
    return readStore().profiles;
  },

  getActiveProfile() {
    const store = readStore();
    return store.profiles.find((p) => p.id === store.activeProfileId) || null;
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

  createProfile({ name, grade, avatar = '🐱', voiceProfileId = DEFAULT_VOICE_PROFILE_ID }) {
    const store = readStore();
    if (store.profiles.length >= MAX_BACKUP_PROFILES) {
      throw new Error(`En fazla ${MAX_BACKUP_PROFILES} öğrenci profili oluşturulabilir.`);
    }
    const g = Number(grade);
    const newProfile = normalizeProfile({
      id: `usr_${Date.now()}`,
      name: name.trim(),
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
      avgTimeSec: results.length > 0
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