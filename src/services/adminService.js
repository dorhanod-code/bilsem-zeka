import { collection, getDocs } from 'firebase/firestore';
import { CATEGORIES } from '../config/gradeRules';
import { TEST_MODULES } from '../config/catalog';
import { getConfiguredAdminEmail } from '../config/admin';
import { isSyntheticStudentEmail } from '../utils/studentAuth';
import { formatStudentName } from '../utils/formatStudentName';
import { auth, db } from './firebase';
import { decodeFirestoreData } from './firestoreSerialization';

const USERS_COLLECTION = 'users';

function getCategoryLabel(catId) {
  const mod = TEST_MODULES.find((item) => item.id === catId);
  if (mod?.title) return mod.title;
  return CATEGORIES[catId]?.label || catId;
}

function getCategoryEmoji(catId) {
  const mod = TEST_MODULES.find((item) => item.id === catId);
  return mod?.emoji || '🧩';
}

function buildStudentRecord(docId, rawData = {}) {
  let decodedProfiles = [];
  try {
    const decoded = decodeFirestoreData(rawData.profiles);
    if (Array.isArray(decoded)) {
      decodedProfiles = decoded.filter(Boolean);
    }
  } catch {
    decodedProfiles = [];
  }

  const primaryProfile =
    decodedProfiles.find((p) => p?.id === rawData.activeProfileId) ||
    decodedProfiles[0] ||
    null;

  const email = typeof rawData.email === 'string' ? rawData.email : '';
  const isPinAccount = isSyntheticStudentEmail(email);
  const fullName = formatStudentName(
    primaryProfile?.name || rawData.displayName || (!isPinAccount && email ? email.split('@')[0] : '')
  );

  const gradeRaw = Number(primaryProfile?.grade);
  const grade = [1, 2, 3, 4].includes(gradeRaw) ? gradeRaw : null;
  const stars = Number(primaryProfile?.stars) || 0;
  const avatar = primaryProfile?.avatar || '🦉';
  const adventureStep = Number(primaryProfile?.adventureStep) || 1;
  const stats = primaryProfile?.stats && typeof primaryProfile.stats === 'object'
    ? primaryProfile.stats
    : {};
  const mistakes = Array.isArray(primaryProfile?.mistakes) ? primaryProfile.mistakes : [];

  // Hata kutusu kategori dağılımı
  const mistakeBoxByCat = {};
  mistakes.forEach((item) => {
    const catId = item?.question?.category || 'other';
    mistakeBoxByCat[catId] = (mistakeBoxByCat[catId] || 0) + 1;
  });

  const allCategoryIds = Array.from(
    new Set([
      ...TEST_MODULES.map((m) => m.id),
      ...Object.keys(CATEGORIES),
      ...Object.keys(stats),
    ])
  );

  let totalSolved = 0;
  let totalCorrect = 0;
  let practicedAreas = 0;
  let completedAreas = 0;
  let maxLevel = 1;

  const categoryBreakdown = allCategoryIds.map((catId) => {
    const s = stats[catId] || {};
    const solved = Number(s.solved) || 0;
    const correct = Number(s.correct) || 0;
    const wrong = Math.max(0, solved - correct);
    const totalTimeMs = Number(s.totalTimeMs) || 0;
    const unlockedLevel = Math.max(1, Number(s.unlockedLevel || s.difficulty) || 1);
    const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : null;
    const avgSec = solved > 0 ? Number((totalTimeMs / solved / 1000).toFixed(1)) : 0;
    const mistakeBoxCount = mistakeBoxByCat[catId] || 0;

    totalSolved += solved;
    totalCorrect += correct;
    if (solved > 0) practicedAreas += 1;
    if (unlockedLevel >= 2 || (solved >= 5 && accuracy !== null && accuracy >= 80)) {
      completedAreas += 1;
    }
    if (unlockedLevel > maxLevel) maxLevel = unlockedLevel;

    return {
      id: catId,
      label: getCategoryLabel(catId),
      emoji: getCategoryEmoji(catId),
      solved,
      correct,
      wrong,
      accuracy,
      avgSec,
      unlockedLevel,
      mistakeBoxCount,
    };
  });

  const topWeakTopics = categoryBreakdown
    .filter((item) => item.wrong > 0 || item.mistakeBoxCount > 0)
    .sort((a, b) => {
      const scoreB = b.wrong * 2 + b.mistakeBoxCount * 3;
      const scoreA = a.wrong * 2 + a.mistakeBoxCount * 3;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (a.accuracy ?? 100) - (b.accuracy ?? 100);
    })
    .slice(0, 6);

  const overallAccuracy =
    totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : null;

  return {
    id: docId,
    uid: rawData.uid || docId,
    name: fullName || 'İsimsiz Öğrenci',
    email,
    isPinAccount,
    isGoogleAccount: !isPinAccount && Boolean(email),
    hasProfile: Boolean(primaryProfile),
    profileCount: decodedProfiles.length,
    avatar,
    grade,
    stars,
    maxLevel,
    adventureStep,
    practicedAreas,
    completedAreas,
    totalAreas: TEST_MODULES.length,
    totalSolved,
    totalCorrect,
    overallAccuracy,
    mistakesCount: mistakes.length,
    examCount: Array.isArray(primaryProfile?.history) ? primaryProfile.history.length : 0,
    dayStreak: Number(primaryProfile?.dayStreak) || 0,
    lastActiveDate: primaryProfile?.lastActiveDate || null,
    updatedAt: Number(rawData.updatedAt) || 0,
    createdAt: Number(rawData.createdAt) || 0,
    categoryBreakdown,
    topWeakTopics,
  };
}

function translateAdminFirestoreError(error) {
  const code = error?.code || '';
  const msg = error?.message || '';
  if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
    return 'Firestore yetki hatası: Yönetici panelinin tüm öğrencileri listeleyip silebilmesi için firestore.rules dosyasındaki isAdmin() e-posta adresini kendi Gmail adresinizle güncelleyip Firebase Console’dan yayımlayın.';
  }
  if (code === 'unavailable' || msg.includes('offline')) {
    return 'Firestore bağlantısı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.';
  }
  return msg || 'Firestore işlemi tamamlanamadı.';
}

export const adminService = {
  async fetchAllStudents({ excludeEmptyAdminEmail = true } = {}) {
    try {
      const snapshot = await getDocs(collection(db, USERS_COLLECTION));
      const adminEmail = getConfiguredAdminEmail();
      const students = [];

      snapshot.forEach((docSnap) => {
        const record = buildStudentRecord(docSnap.id, docSnap.data() || {});
        const isOwnEmptyAdminDoc =
          excludeEmptyAdminEmail &&
          adminEmail &&
          record.email.toLowerCase() === adminEmail &&
          !record.hasProfile;
        if (!isOwnEmptyAdminDoc) {
          students.push(record);
        }
      });

      students.sort((a, b) => {
        if (b.stars !== a.stars) return b.stars - a.stars;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });

      return students;
    } catch (error) {
      throw new Error(translateAdminFirestoreError(error));
    }
  },

  async deleteStudent(studentId) {
    if (!studentId) throw new Error('Silinecek öğrenci kimliği bulunamadı.');

    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Yönetici oturumu bulunamadı. Lütfen yeniden giriş yapın.');
    }

    let idToken;
    try {
      idToken = await currentUser.getIdToken();
    } catch {
      throw new Error('Yönetici oturum anahtarı alınamadı. Lütfen yeniden giriş yapın.');
    }

    let response;
    try {
      response = await fetch('/api/delete-student', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ studentId }),
      });
    } catch {
      throw new Error('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || !payload?.success) {
      if (response.status === 401) {
        throw new Error(payload?.error || 'Oturum doğrulanamadı. Lütfen yeniden giriş yapın.');
      }
      if (response.status === 403) {
        throw new Error(payload?.error || 'Bu işlem için yönetici yetkisi gerekiyor.');
      }
      if (response.status === 404) {
        throw new Error('Silme servisi (/api/delete-student) bulunamadı.');
      }
      throw new Error(payload?.error || 'Öğrenci silinirken bir hata oluştu.');
    }

    return payload;
  },
};
