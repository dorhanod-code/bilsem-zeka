import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Cloud,
  Eye,
  GraduationCap,
  HardDrive,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getGradeLabel } from '../config/gradeRules';
import { adminService } from '../services/adminService';
import {
  clearAllErrorLogs,
  fetchCloudErrorLogs,
} from '../services/errorMonitorService';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';

const GRADE_FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: '1', label: '1. Sınıf' },
  { id: '2', label: '2. Sınıf' },
  { id: '3', label: '3. Sınıf' },
  { id: '4', label: '4. Sınıf' },
];

function formatDateShort(ts, fallbackStr) {
  if (fallbackStr) {
    const parts = String(fallbackStr).split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleDateString('tr-TR');
  } catch {
    return '—';
  }
}

function formatDateTime(isoOrMs) {
  if (!isoOrMs) return '—';
  try {
    const d = new Date(isoOrMs);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '—';
  }
}

function getAccuracyTone(accuracy) {
  if (accuracy === null || accuracy === undefined) return 'text-slate-500 bg-slate-100';
  if (accuracy >= 80) return 'text-emerald-700 bg-emerald-50 border border-emerald-200';
  if (accuracy >= 60) return 'text-indigo-700 bg-indigo-50 border border-indigo-200';
  return 'text-amber-800 bg-amber-50 border border-amber-200';
}

function getAccuracyBarColor(accuracy) {
  if (accuracy === null || accuracy === undefined) return 'bg-slate-200';
  if (accuracy >= 80) return 'bg-emerald-500';
  if (accuracy >= 60) return 'bg-indigo-500';
  return 'bg-amber-500';
}

function StudentDetailModal({ student, onClose, onRequestDelete }) {
  const dialogRef = useRef(null);
  useEscapeKey(onClose);
  useDialogFocus(dialogRef);

  const sortedCategories = useMemo(() => {
    return [...(student.categoryBreakdown || [])].sort((a, b) => {
      if (a.solved > 0 && b.solved === 0) return -1;
      if (a.solved === 0 && b.solved > 0) return 1;
      if (b.solved !== a.solved) return b.solved - a.solved;
      return a.label.localeCompare(b.label, 'tr-TR');
    });
  }, [student.categoryBreakdown]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-student-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto thin-scrollbar bg-white rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-5"
      >
        {/* Başlık */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-2xl flex items-center justify-center shrink-0">
              {student.avatar}
            </div>
            <div className="min-w-0">
              <h2
                id="admin-student-detail-title"
                className="text-lg font-black text-slate-900 truncate"
              >
                {student.name}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{student.grade ? getGradeLabel(student.grade) : 'Sınıf seçilmedi'}</span>
                <span>·</span>
                <span>{student.isPinAccount ? 'PIN Hesabı' : 'Google Hesabı'}</span>
                <span>·</span>
                <span>Son aktivite: {formatDateShort(student.updatedAt, student.lastActiveDate)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Özet KPI Şeridi */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
          <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80">
            <div className="text-[11px] font-bold text-amber-800">Toplam Yıldız</div>
            <div className="text-xl font-black text-amber-900 mt-0.5">⭐ {student.stars}</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500">Çözülen Soru</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{student.totalSolved}</div>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
            <div className="text-[11px] font-bold text-emerald-700">Genel Başarı</div>
            <div className="text-xl font-black text-emerald-800 mt-0.5">
              {student.overallAccuracy !== null ? `%${student.overallAccuracy}` : '—'}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200/80">
            <div className="text-[11px] font-bold text-rose-700">Hata Kutusu</div>
            <div className="text-xl font-black text-rose-700 mt-0.5">{student.mistakesCount}</div>
          </div>
        </div>

        {/* En Çok Hata Yaptığı Konular */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <RotateCcw size={15} className="text-rose-600" />
            En Çok Hata Yaptığı Konular
          </h3>
          {student.topWeakTopics.length === 0 ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 text-xs font-semibold text-emerald-800">
              Henüz kayıtlı hata bulunmuyor.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 tabular-nums">
              {student.topWeakTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="p-3 rounded-2xl bg-rose-50/50 border border-rose-200/70 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0">{topic.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                        {topic.label}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600">
                        {topic.wrong} yanlış
                        {topic.mistakeBoxCount > 0
                          ? ` · Hata kutusunda ${topic.mistakeBoxCount}`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${getAccuracyTone(
                      topic.accuracy
                    )}`}
                  >
                    {topic.accuracy !== null ? `%${topic.accuracy}` : '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* BİLSEM Alanlarına Göre Başarı Düzeyi */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <BarChart3 size={15} className="text-indigo-600" />
              BİLSEM Alanlarına Göre Başarı Düzeyi
            </h3>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {student.practicedAreas}/{student.totalAreas} alan çalışıldı · En yüksek Sv. {student.maxLevel}/5
            </span>
          </div>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden tabular-nums">
            {sortedCategories.map((cat) => (
              <div key={cat.id} className="px-3.5 py-2.5 bg-white space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-500">
                    Sv. {cat.unlockedLevel}/5 · {cat.solved} soru
                    {cat.solved > 0 ? ` · ${cat.correct}D/${cat.wrong}Y · Ort. ${cat.avgSec} sn` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getAccuracyBarColor(
                        cat.accuracy
                      )}`}
                      style={{ width: `${cat.accuracy !== null ? cat.accuracy : 0}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-xs font-extrabold text-slate-700">
                    {cat.accuracy !== null ? `%${cat.accuracy}` : 'Yeni'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Alt Aksiyonlar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onRequestDelete(student)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Trash2 size={15} /> Öğrenciyi Sil
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ student, busy, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  useEscapeKey(() => {
    if (!busy) onCancel();
  });
  useDialogFocus(dialogRef);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-delete-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl border border-rose-200 shadow-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div className="space-y-1">
            <h2 id="admin-delete-title" className="text-base font-extrabold text-slate-900">
              Öğrenci Verilerini Sil
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              Bu öğrencinin giriş hesabı, tüm ilerleme ve puan verileri kalıcı olarak silinecek,
              onaylıyor musunuz?
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl shrink-0">{student.avatar}</span>
            <div className="min-w-0">
              <div className="font-extrabold text-slate-900 truncate">{student.name}</div>
              <div className="text-[11px] text-slate-500">
                {student.grade ? getGradeLabel(student.grade) : 'Sınıf seçilmedi'}
              </div>
            </div>
          </div>
          <span className="font-extrabold text-amber-700 tabular-nums shrink-0">
            ⭐ {student.stars}
          </span>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="flex-1 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Siliniyor…</span>
              </>
            ) : (
              <>
                <Trash2 size={15} />
                <span>Evet, Sil</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel({
  authAccount,
  hasStudentProfile,
  onGoToApp,
  onSignOutAccount,
}) {
  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'health'
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sistem Sağlığı / Hata Kayıtları durumu
  const [errorLogs, setErrorLogs] = useState([]);
  const [errorLogsSource, setErrorLogsSource] = useState('cloud');
  const [errorLogsNotice, setErrorLogsNotice] = useState('');
  const [errorLogsLoading, setErrorLogsLoading] = useState(true);
  const [clearingLogs, setClearingLogs] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.fetchAllStudents();
      setStudents(list);
    } catch (err) {
      setError(err?.message || 'Öğrenci listesi yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadErrorLogs = useCallback(async () => {
    setErrorLogsLoading(true);
    try {
      const res = await fetchCloudErrorLogs(50);
      setErrorLogs(res.logs || []);
      setErrorLogsSource(res.source || 'local');
      setErrorLogsNotice(res.notice || '');
    } finally {
      setErrorLogsLoading(false);
    }
  }, []);

  const handleClearErrorLogs = async () => {
    setClearingLogs(true);
    setStatusMessage('');
    try {
      const res = await clearAllErrorLogs();
      setErrorLogs([]);
      setErrorLogsNotice('');
      setStatusMessage(res.notice || 'Hata kayıtları temizlendi.');
    } finally {
      setClearingLogs(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await adminService.fetchAllStudents();
        if (!cancelled) setStudents(list);
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Öğrenci listesi yüklenemedi.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    (async () => {
      try {
        const res = await fetchCloudErrorLogs(50);
        if (!cancelled) {
          setErrorLogs(res.logs || []);
          setErrorLogsSource(res.source || 'local');
          setErrorLogsNotice(res.notice || '');
        }
      } finally {
        if (!cancelled) setErrorLogsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => {
    const gradeCounts = { 1: 0, 2: 0, 3: 0, 4: 0, none: 0 };
    let totalStars = 0;
    let totalSolved = 0;
    let activeCount = 0;

    students.forEach((student) => {
      totalStars += student.stars || 0;
      totalSolved += student.totalSolved || 0;
      if (student.totalSolved > 0) activeCount += 1;
      if ([1, 2, 3, 4].includes(student.grade)) {
        gradeCounts[student.grade] += 1;
      } else {
        gradeCounts.none += 1;
      }
    });

    return {
      totalStudents: students.length,
      activeCount,
      totalStars,
      totalSolved,
      gradeCounts,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return students.filter((student) => {
      if (gradeFilter !== 'all' && String(student.grade || '') !== gradeFilter) {
        return false;
      }
      if (q && !student.name.toLocaleLowerCase('tr-TR').includes(q)) {
        return false;
      }
      return true;
    });
  }, [gradeFilter, searchQuery, students]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    setStatusMessage('');
    try {
      await adminService.deleteStudent(pendingDelete.id);
      setStudents((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      if (selectedStudent?.id === pendingDelete.id) {
        setSelectedStudent(null);
      }
      setStatusMessage(`${pendingDelete.name} adlı öğrencinin hesabı ve tüm verileri kalıcı olarak silindi.`);
      setPendingDelete(null);
    } catch (err) {
      setError(err?.message || 'Öğrenci silinemedi.');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#f6f8fc] px-4 py-4 sm:p-6 pb-12">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Üst Başlık */}
        <header className="bg-white rounded-2xl px-4 py-3.5 sm:px-5 border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-900 text-white flex items-center justify-center shadow-xs shrink-0">
              <ShieldCheck size={22} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
                Yönetici Paneli
              </h1>
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                {authAccount?.email || 'Yönetici Hesabı'} · BİLSEM Zeka Atölyesi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'health') loadErrorLogs();
                else loadStudents();
              }}
              disabled={activeTab === 'health' ? errorLogsLoading : loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-bold transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={(activeTab === 'health' ? errorLogsLoading : loading) ? 'animate-spin' : ''}
              />
              <span>Yenile</span>
            </button>

            {typeof onGoToApp === 'function' && (
              <button
                type="button"
                onClick={onGoToApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <ArrowLeft size={15} />
                <span>{hasStudentProfile ? 'Ana Ekrana Dön' : 'Öğrenci Görünümü'}</span>
              </button>
            )}

            {typeof onSignOutAccount === 'function' && (
              <button
                type="button"
                onClick={onSignOutAccount}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <LogOut size={15} />
                <span>Çıkış</span>
              </button>
            )}
          </div>
        </header>

        {/* Sekme Gezinme Çubuğu */}
        <nav
          aria-label="Yönetici paneli sekmeleri"
          className="bg-white rounded-2xl p-1.5 border border-slate-200/90 shadow-xs inline-flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'students'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users size={15} />
            <span>Öğrenciler</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[11px] tabular-nums ${
                activeTab === 'students'
                  ? 'bg-white/15 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {students.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('health');
              loadErrorLogs();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'health'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity size={15} />
            <span>Sistem Sağlığı</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[11px] tabular-nums ${
                activeTab === 'health'
                  ? 'bg-white/20 text-white'
                  : errorLogs.length > 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {errorLogs.length}
            </span>
          </button>
        </nav>

        {/* Durum / Hata Bildirimleri */}
        {statusMessage && (
          <div
            role="status"
            className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800 flex items-center justify-between gap-3"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              aria-label="Bildirimi kapat"
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {activeTab === 'health' ? (
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Activity size={18} className="text-indigo-600" />
                  Sistem Sağlığı ve Hata Kayıtları
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border font-bold ${
                      errorLogsSource === 'cloud'
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    {errorLogsSource === 'cloud' ? <Cloud size={12} /> : <HardDrive size={12} />}
                    {errorLogsSource === 'cloud'
                      ? 'Firestore Bulut Kayıtları (Son 50)'
                      : 'Yerel Cihaz Kayıtları'}
                  </span>
                  <span>· Toplam {errorLogs.length} kayıt</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadErrorLogs}
                  disabled={errorLogsLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw size={14} className={errorLogsLoading ? 'animate-spin' : ''} />
                  <span>Yenile</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearErrorLogs}
                  disabled={clearingLogs || errorLogsLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
                >
                  {clearingLogs ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  <span>Kayıtları Temizle</span>
                </button>
              </div>
            </div>

            {errorLogsNotice && (
              <div className="mx-4 sm:mx-5 mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                {errorLogsNotice}
              </div>
            )}

            {errorLogsLoading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500">
                <Loader2 size={24} className="animate-spin text-indigo-600" />
                <span className="text-xs sm:text-sm font-bold">Hata kayıtları yükleniyor…</span>
              </div>
            ) : errorLogs.length === 0 ? (
              <div className="py-16 px-4 text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Sistem Sağlıklı Görünüyor
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Yakalanmış çalışma zamanı hatası, çökme veya bozuk soru kaydı bulunmuyor.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {errorLogs.map((log, idx) => (
                  <div
                    key={log.id || `${log.createdAtMs}_${idx}`}
                    className="p-4 sm:px-5 hover:bg-slate-50/70 transition space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-extrabold">
                          {log.source || 'app'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                          Ekran: {log.screen || 'app'}
                          {log.category ? ` (${log.category})` : ''}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                          {log.deviceType || 'bilinmiyor'}
                          {log.viewportWidth ? ` · ${log.viewportWidth}px` : ''}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                        {formatDateTime(log.createdAt || log.createdAtMs)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-bold text-slate-900 break-words">
                      {log.message || 'Hata mesajı yok'}
                    </p>

                    {log.stack && (
                      <details className="text-[11px] text-slate-500">
                        <summary className="cursor-pointer font-semibold text-slate-600 hover:text-indigo-700">
                          Teknik yığın detayı (stack)
                        </summary>
                        <pre className="mt-1.5 p-2.5 rounded-xl bg-slate-900 text-slate-100 text-[10px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all">
                          {log.stack}
                        </pre>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
        {/* 3 Özet Kart */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-500">Toplam Kayıtlı Öğrenci</p>
              <p className="text-3xl font-black text-slate-900 mt-1.5">
                {loading ? '—' : summary.totalStudents}
              </p>
              <p className="text-xs text-slate-500 font-medium mt-1">
                {loading ? 'Yükleniyor…' : `${summary.activeCount} öğrenci soru çözmeye başladı`}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Users size={21} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-500">Toplam Yıldız / Puan</p>
              <p className="text-3xl font-black text-amber-700 mt-1.5">
                {loading ? '—' : summary.totalStars.toLocaleString('tr-TR')}
              </p>
              <p className="text-xs text-slate-500 font-medium mt-1">
                {loading
                  ? 'Yükleniyor…'
                  : `Toplam ${summary.totalSolved.toLocaleString('tr-TR')} soru çözüldü`}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
              <Star size={21} className="fill-amber-400 text-amber-500" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-500">Sınıflara Göre Dağılım</p>
              <GraduationCap size={18} className="text-emerald-600 shrink-0" />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((g) => (
                <div
                  key={g}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 py-2 px-1 text-center"
                >
                  <div className="text-[11px] font-bold text-slate-500">{g}. Snf</div>
                  <div className="text-base font-black text-slate-900 mt-0.5">
                    {loading ? '—' : summary.gradeCounts[g]}
                  </div>
                </div>
              ))}
            </div>
            {!loading && summary.gradeCounts.none > 0 && (
              <p className="text-[11px] text-slate-500 font-medium">
                +{summary.gradeCounts.none} öğrenci henüz sınıf seçmedi
              </p>
            )}
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-xs sm:text-sm font-bold text-rose-800 leading-relaxed"
          >
            {error}
          </div>
        )}

        {/* Arama ve Sınıf Filtresi + Öğrenci Listesi */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ad soyad ile öğrenci ara…"
                aria-label="Ad soyad ile öğrenci ara"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none text-sm font-semibold text-slate-900 bg-slate-50/70 focus:bg-white transition"
              />
            </div>

            <div
              role="tablist"
              aria-label="Sınıf filtresi"
              className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 overflow-x-auto"
            >
              {GRADE_FILTERS.map((item) => {
                const active = gradeFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGradeFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2.5 text-slate-500">
              <Loader2 size={26} className="animate-spin text-indigo-600" />
              <p className="text-sm font-bold">Öğrenci kayıtları Firestore’dan yükleniyor…</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-12 text-center space-y-1">
              <p className="text-sm font-extrabold text-slate-800">
                {students.length === 0
                  ? 'Henüz kayıtlı öğrenci bulunmuyor.'
                  : 'Arama veya filtreye uygun öğrenci bulunamadı.'}
              </p>
              {(searchQuery || gradeFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setGradeFilter('all');
                  }}
                  className="text-xs font-bold text-indigo-600 hover:underline mt-1 cursor-pointer"
                >
                  Filtreleri temizle
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Masaüstü Tablo */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold text-slate-500 uppercase tracking-wide">
                      <th className="py-3 px-4">Ad Soyad</th>
                      <th className="py-3 px-3">Sınıf</th>
                      <th className="py-3 px-3">Toplam Yıldız / Puan</th>
                      <th className="py-3 px-3">Seviye / Tamamlanan Alan</th>
                      <th className="py-3 px-3 text-center">Hata Kutusu</th>
                      <th className="py-3 px-4 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        onClick={() => setSelectedStudent(student)}
                        className="hover:bg-indigo-50/35 transition cursor-pointer"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-lg flex items-center justify-center shrink-0">
                              {student.avatar}
                            </span>
                            <div className="min-w-0">
                              <div className="font-extrabold text-slate-900 truncate">
                                {student.name}
                              </div>
                              <div className="text-[11px] text-slate-500 font-medium">
                                {student.isPinAccount ? 'PIN Hesabı' : 'Google'} · Son:{' '}
                                {formatDateShort(student.updatedAt, student.lastActiveDate)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {student.grade ? (
                            <span className="inline-flex px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                              {student.grade}. Sınıf
                            </span>
                          ) : (
                            <span className="inline-flex px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold">
                              Seçilmedi
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-extrabold text-amber-800">
                            <Star size={14} className="fill-amber-400 text-amber-500" />
                            {student.stars.toLocaleString('tr-TR')}
                          </span>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {student.totalSolved} soru
                            {student.overallAccuracy !== null
                              ? ` · %${student.overallAccuracy}`
                              : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-800">
                            Sv. {student.maxLevel}/5 · {student.completedAreas}/{student.totalAreas} alan
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {student.practicedAreas} alanda pratik · Macera {student.adventureStep}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center min-w-[32px] px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                              student.mistakesCount > 0
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {student.mistakesCount}
                          </span>
                        </td>
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(student)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer"
                            >
                              <Eye size={13} /> Detay
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(student)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                            >
                              <Trash2 size={13} /> Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobil Kart Listesi */}
              <div className="md:hidden divide-y divide-slate-100 tabular-nums">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="p-4 space-y-3 hover:bg-indigo-50/30 transition cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-xl flex items-center justify-center shrink-0">
                          {student.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-slate-900 truncate">
                            {student.name}
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            {student.grade ? `${student.grade}. Sınıf` : 'Sınıf seçilmedi'} ·{' '}
                            {student.isPinAccount ? 'PIN' : 'Google'}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold shrink-0">
                        <Star size={12} className="fill-amber-400 text-amber-500" />
                        {student.stars}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 py-1.5 px-1">
                        <div className="text-slate-500 font-semibold">Seviye</div>
                        <div className="font-extrabold text-slate-900">Sv. {student.maxLevel}/5</div>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 py-1.5 px-1">
                        <div className="text-slate-500 font-semibold">Alan</div>
                        <div className="font-extrabold text-slate-900">
                          {student.completedAreas}/{student.totalAreas}
                        </div>
                      </div>
                      <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 py-1.5 px-1">
                        <div className="text-rose-700 font-semibold">Hata Kutusu</div>
                        <div className="font-extrabold text-rose-700">{student.mistakesCount}</div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 pt-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(student)}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer"
                      >
                        <Eye size={14} /> Detay
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(student)}
                        className="min-h-[38px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 size={14} /> Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
          </>
        )}
      </div>

      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onRequestDelete={(student) => setPendingDelete(student)}
        />
      )}

      {pendingDelete && (
        <DeleteConfirmModal
          student={pendingDelete}
          busy={deleting}
          onCancel={() => setPendingDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
