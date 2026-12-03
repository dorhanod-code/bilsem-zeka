import { CATEGORIES } from '../config/gradeRules';

const STORAGE_KEY = 'bilsem_zeka_v1_data';

function createInitialStats() {
  const stats = {};
  Object.keys(CATEGORIES).forEach((catId) => {
    stats[catId] = {
      solved: 0,
      correct: 0,
      totalTimeMs: 0,
      difficulty: 1,
      streak: 0,
    };
  });
  return stats;
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { profiles: [], activeProfileId: null, parentPin: '1234' };
    return JSON.parse(raw);
  } catch {
    return { profiles: [], activeProfileId: null, parentPin: '1234' };
  }
}

function writeStore(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const storageService = {
  getProfiles() {
    return readStore().profiles;
  },

  getActiveProfile() {
    const store = readStore();
    return store.profiles.find((p) => p.id === store.activeProfileId) || null;
  },

  setActiveProfile(profileId) {
    const store = readStore();
    store.activeProfileId = profileId;
    writeStore(store);
  },

  createProfile({ name, grade, avatar = '🦊' }) {
    const store = readStore();
    const newProfile = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      grade: Number(grade),
      avatar,
      stars: 0,
      stats: createInitialStats(),
      history: [],
      createdAt: new Date().toISOString(),
    };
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

  recordAnswer(profileId, { category, isCorrect, responseTimeMs }) {
    const store = readStore();
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile || !profile.stats[category]) return null;

    const catStat = profile.stats[category];
    catStat.solved += 1;
    catStat.totalTimeMs += responseTimeMs;

    if (isCorrect) {
      catStat.correct += 1;
      profile.stars += 10;
      catStat.streak = catStat.streak >= 0 ? catStat.streak + 1 : 1;
      if (catStat.streak >= 3 && catStat.difficulty < 5) {
        catStat.difficulty += 1;
        catStat.streak = 0;
      }
    } else {
      catStat.streak = catStat.streak <= 0 ? catStat.streak - 1 : -1;
      if (catStat.streak <= -2 && catStat.difficulty > 1) {
        catStat.difficulty -= 1;
        catStat.streak = 0;
      }
    }

    writeStore(store);
    return catStat;
  },
};