import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

const LOCAL_ERROR_LOGS_KEY = 'bilsem_zeka_error_logs';
const CLOUD_ERROR_COLLECTION = 'app_error_logs';
const MAX_LOGS = 50;
const DEDUPE_WINDOW_MS = 60 * 1000;

let monitorInitialized = false;
const recentErrorTimestamps = new Map();
let activeContext = {
  screen: 'app',
  category: '',
  grade: null,
};

function safeTruncate(value, maxLength = 500) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}…`;
}

function sanitizeContext(rawContext) {
  if (!rawContext || typeof rawContext !== 'object') return {};
  const clean = {};
  const entries = Object.entries(rawContext).slice(0, 16);
  for (const [key, val] of entries) {
    if (val === undefined || typeof val === 'function' || typeof val === 'symbol') {
      continue;
    }
    if (val === null || typeof val === 'number' || typeof val === 'boolean') {
      clean[key] = val;
    } else if (typeof val === 'string') {
      clean[key] = safeTruncate(val, 240);
    } else {
      try {
        clean[key] = safeTruncate(JSON.stringify(val), 240);
      } catch {
        clean[key] = safeTruncate(String(val), 120);
      }
    }
  }
  return clean;
}

function getDeviceSnapshot() {
  if (typeof window === 'undefined') {
    return {
      viewportWidth: null,
      deviceType: 'bilinmiyor',
      userAgent: 'server',
      url: '',
    };
  }
  const viewportWidth = Number(window.innerWidth) || null;
  let deviceType = 'masaüstü';
  if (viewportWidth !== null) {
    if (viewportWidth < 640) deviceType = 'mobil';
    else if (viewportWidth < 1024) deviceType = 'tablet';
  }
  const userAgent =
    typeof navigator !== 'undefined' && navigator.userAgent
      ? safeTruncate(navigator.userAgent, 180)
      : '';
  const url = window.location?.pathname ? safeTruncate(window.location.pathname, 120) : '';
  return { viewportWidth, deviceType, userAgent, url };
}

function pruneDedupeMap(now) {
  if (recentErrorTimestamps.size < 80) return;
  for (const [key, ts] of recentErrorTimestamps.entries()) {
    if (now - ts >= DEDUPE_WINDOW_MS) {
      recentErrorTimestamps.delete(key);
    }
  }
}

export function setErrorMonitorContext(partial = {}) {
  if (!partial || typeof partial !== 'object') return;
  activeContext = {
    ...activeContext,
    ...(partial.screen !== undefined ? { screen: String(partial.screen || 'app') } : {}),
    ...(partial.category !== undefined ? { category: String(partial.category || '') } : {}),
    ...(partial.grade !== undefined ? { grade: partial.grade } : {}),
  };
}

export function getLocalErrorLogs() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_ERROR_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry === 'object')
      .slice(0, MAX_LOGS);
  } catch {
    return [];
  }
}

export function clearLocalErrorLogs() {
  recentErrorTimestamps.clear();
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(LOCAL_ERROR_LOGS_KEY);
  } catch {
    // Depolama erişimi kısıtlıysa sessizce geç
  }
}

function writeLocalErrorLog(record) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const existing = getLocalErrorLogs();
    const next = [record, ...existing].slice(0, MAX_LOGS);
    window.localStorage.setItem(LOCAL_ERROR_LOGS_KEY, JSON.stringify(next));
  } catch {
    // Kota veya gizli mod hatalarında uygulamayı kesinlikle kırma
  }
}

function uploadErrorToCloudSilently(record) {
  if (!db) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    const { id: _localId, ...cloudPayload } = record;
    void addDoc(collection(db, CLOUD_ERROR_COLLECTION), cloudPayload).catch(() => {
      // İzin veya ağ hataları sessizce yutulur
    });
  } catch {
    // Firestore erişim hatası uygulamayı etkilemez
  }
}

export function reportAppError({
  source = 'app',
  message = 'Bilinmeyen hata',
  stack = '',
  context = {},
} = {}) {
  try {
    const cleanSource = safeTruncate(source || 'app', 80);
    const cleanMessage = safeTruncate(message || 'Bilinmeyen hata', 500);
    const now = Date.now();

    pruneDedupeMap(now);
    const dedupeKey = `${cleanSource}::${cleanMessage}`;
    const previousTs = recentErrorTimestamps.get(dedupeKey);
    if (typeof previousTs === 'number' && now - previousTs < DEDUPE_WINDOW_MS) {
      return null;
    }
    recentErrorTimestamps.set(dedupeKey, now);

    const device = getDeviceSnapshot();
    const cleanContext = sanitizeContext(context);
    const screenName = safeTruncate(
      cleanContext.screen || activeContext.screen || 'app',
      80
    );
    const categoryName = safeTruncate(
      cleanContext.category || activeContext.category || '',
      80
    );

    const record = {
      id: `err_${now}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date(now).toISOString(),
      createdAtMs: now,
      source: cleanSource,
      screen: screenName,
      category: categoryName,
      grade: cleanContext.grade ?? activeContext.grade ?? null,
      viewportWidth: device.viewportWidth,
      deviceType: device.deviceType,
      userAgent: device.userAgent,
      url: device.url,
      message: cleanMessage,
      stack: safeTruncate(stack, 1400),
      context: cleanContext,
    };

    writeLocalErrorLog(record);
    uploadErrorToCloudSilently(record);
    return record;
  } catch {
    return null;
  }
}

export function initErrorMonitor() {
  if (monitorInitialized || typeof window === 'undefined') return;
  monitorInitialized = true;

  const previousOnError = window.onerror;
  window.onerror = function handleWindowError(
    message,
    sourceUrl,
    lineNo,
    colNo,
    errorObj
  ) {
    try {
      const msg =
        errorObj?.message ||
        (typeof message === 'string' ? message : 'Yakalanmayan çalışma zamanı hatası');
      // Geliştirme ortamı WebSocket/HMR ve zararsız ResizeObserver döngü uyarılarını filtrele
      const isBenignNoise =
        /ResizeObserver loop/i.test(msg) || /WebSocket/i.test(msg);
      if (!isBenignNoise) {
        reportAppError({
          source: 'window.onerror',
          message: msg,
          stack: errorObj?.stack || '',
          context: {
            file: safeTruncate(sourceUrl || '', 160),
            line: Number.isFinite(lineNo) ? lineNo : null,
            col: Number.isFinite(colNo) ? colNo : null,
          },
        });
      }
    } catch {
      // Hata monitörü kendi hatasını yutar
    }

    if (typeof previousOnError === 'function') {
      try {
        return previousOnError.apply(this, arguments);
      } catch {
        return false;
      }
    }
    return false;
  };

  const previousOnUnhandledRejection = window.onunhandledrejection;
  window.onunhandledrejection = function handleUnhandledRejection(event) {
    try {
      const reason = event?.reason;
      const msg =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
            ? reason
            : reason?.message || 'Yakalanmayan Promise reddi';
      const isBenignNoise =
        /ResizeObserver loop/i.test(msg) || /WebSocket/i.test(msg);
      if (!isBenignNoise) {
        reportAppError({
          source: 'window.onunhandledrejection',
          message: msg,
          stack: reason instanceof Error ? reason.stack || '' : '',
          context: {
            reasonType: reason ? typeof reason : 'unknown',
          },
        });
      }
    } catch {
      // Hata monitörü kendi hatasını yutar
    }

    if (typeof previousOnUnhandledRejection === 'function') {
      try {
        return previousOnUnhandledRejection.apply(this, arguments);
      } catch {
        return undefined;
      }
    }
    return undefined;
  };
}

export async function fetchCloudErrorLogs(maxCount = MAX_LOGS) {
  const safeLimit = Math.max(1, Math.min(100, Number(maxCount) || MAX_LOGS));
  if (!db || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return {
      logs: getLocalErrorLogs(),
      source: 'local',
      cloudAvailable: false,
      notice: 'Bulut bağlantısı çevrimdışı; yerel cihaz kayıtları gösteriliyor.',
    };
  }

  try {
    const q = query(
      collection(db, CLOUD_ERROR_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(safeLimit)
    );
    const snapshot = await getDocs(q);
    const cloudLogs = snapshot.docs.map((docSnap) => {
      const data = docSnap.data() || {};
      return {
        id: docSnap.id,
        createdAt: data.createdAt || '',
        createdAtMs: data.createdAtMs || Date.parse(data.createdAt || '') || 0,
        source: data.source || 'app',
        screen: data.screen || 'app',
        category: data.category || '',
        grade: data.grade ?? null,
        viewportWidth: data.viewportWidth ?? null,
        deviceType: data.deviceType || 'bilinmiyor',
        userAgent: data.userAgent || '',
        message: data.message || '',
        stack: data.stack || '',
        context: data.context || {},
      };
    });

    return {
      logs: cloudLogs,
      source: 'cloud',
      cloudAvailable: true,
      notice: '',
    };
  } catch (err) {
    return {
      logs: getLocalErrorLogs(),
      source: 'local',
      cloudAvailable: false,
      notice:
        err?.code === 'permission-denied'
          ? 'Bulut hata koleksiyonuna erişim izni yok; yerel cihaz kayıtları gösteriliyor.'
          : 'Bulut hata kayıtlarına ulaşılamadı; yerel cihaz kayıtları gösteriliyor.',
    };
  }
}

export async function clearAllErrorLogs() {
  clearLocalErrorLogs();

  if (!db || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return {
      localCleared: true,
      cloudCleared: false,
      cloudDeletedCount: 0,
      notice: 'Yerel kayıtlar temizlendi (bulut bağlantısı çevrimdışı).',
    };
  }

  try {
    let deletedTotal = 0;
    // En fazla 5 turda (250 belgeye kadar) temizle; sonsuz döngüye girmez
    for (let round = 0; round < 5; round += 1) {
      const q = query(collection(db, CLOUD_ERROR_COLLECTION), limit(50));
      const snapshot = await getDocs(q);
      if (snapshot.empty) break;

      if (snapshot.docs.length === 1) {
        await deleteDoc(doc(db, CLOUD_ERROR_COLLECTION, snapshot.docs[0].id));
        deletedTotal += 1;
      } else {
        const batch = writeBatch(db);
        snapshot.docs.forEach((docSnap) => {
          batch.delete(docSnap.ref);
        });
        await batch.commit();
        deletedTotal += snapshot.docs.length;
      }

      if (snapshot.docs.length < 50) break;
    }

    return {
      localCleared: true,
      cloudCleared: true,
      cloudDeletedCount: deletedTotal,
      notice:
        deletedTotal > 0
          ? `Yerel kayıtlar ve buluttaki ${deletedTotal} hata kaydı temizlendi.`
          : 'Yerel ve bulut hata kayıtları temizlendi.',
    };
  } catch (err) {
    return {
      localCleared: true,
      cloudCleared: false,
      cloudDeletedCount: 0,
      notice:
        err?.code === 'permission-denied'
          ? 'Yerel kayıtlar temizlendi; bulut silme izni olmadığı için sunucu kayıtları korundu.'
          : 'Yerel kayıtlar temizlendi; bulut kayıtları şu an silinemedi.',
    };
  }
}
