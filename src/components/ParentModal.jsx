import { useEffect, useRef, useState } from 'react';
import {
  X,
  Shield,
  RotateCcw,
  TrendingUp,
  Clock,
  Award,
  Download,
  Upload,
  Printer,
  Calendar,
  Cloud,
  RefreshCw,
  LogOut,
  Check,
  FileBadge2,
  Trash2,
  UserRoundCog,
} from 'lucide-react';
import { CATEGORIES, GRADE_RULES, getGradeLabel, getGradeShortLabel } from '../config/gradeRules';
import { TEST_MODULES } from '../config/catalog';
import {
  DEFAULT_VOICE_PROFILE_ID,
  PRIMARY_VOICE_PROFILES,
  getPrimaryVoiceProfile,
} from '../config/voices';
import { voiceService } from '../services/voiceService';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { createParentPinCredential, verifyParentPin } from '../services/parentPinService';
import { storageService } from '../services/storageService';
import {
  analyzeBilsemReadiness,
  buildWeeklyCoachTasks,
  getCurrentWeekKey,
} from '../services/bilsemAnalytics';
import { CertificateModal } from './CertificateModal';

const BAND_ACCENT = {
  emerald: { bar: 'bg-emerald-600', text: 'text-emerald-700', surface: 'bg-emerald-50/70 border-emerald-200' },
  indigo: { bar: 'bg-indigo-600', text: 'text-indigo-700', surface: 'bg-indigo-50/70 border-indigo-200' },
  amber: { bar: 'bg-amber-500', text: 'text-amber-700', surface: 'bg-amber-50/70 border-amber-200' },
  rose: { bar: 'bg-rose-500', text: 'text-rose-700', surface: 'bg-rose-50/70 border-rose-200' },
  slate: { bar: 'bg-slate-500', text: 'text-slate-700', surface: 'bg-slate-50 border-slate-200' },
};

export function ParentModal({
  profile,
  onClose,
  onUpdateSettings,
  onResetStats,
  onDeleteProfile,
  onExportBackup,
  onImportBackup,
  onCloudSynced,
  onEditProfile,
  onSignOutAccount,
}) {
  const [showCertificate, setShowCertificate] = useState(false);
  useEscapeKey(() => {
    if (showCertificate) setShowCertificate(false);
    else onClose();
  });
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);

  const [input, setInput] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [pinChangeOpen, setPinChangeOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [nextPin, setNextPin] = useState('');
  const [confirmNextPin, setConfirmNextPin] = useState('');
  const [pinChangeStatus, setPinChangeStatus] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteProfile, setConfirmDeleteProfile] = useState(false);
  const [backupStatus, setBackupStatus] = useState('');
  const [pendingImportBackup, setPendingImportBackup] = useState(null);

  const [cloudAccount, setCloudAccount] = useState(() => storageService.getCloudAccount());
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudStatus, setCloudStatus] = useState('');
  const [cloudError, setCloudError] = useState('');

  useEffect(() => {
    return storageService.subscribeAuth((account) => {
      setCloudAccount(account);
    });
  }, []);

  const hasParentPin = Boolean(profile.parentPinHash && profile.parentPinSalt);
  const analytics = analyzeBilsemReadiness(profile);
  const weekKey = getCurrentWeekKey();
  const coachTasks = buildWeeklyCoachTasks(profile, analytics);
  const completedDays =
    profile.coachChecklist?.weekKey === weekKey
      ? profile.coachChecklist.completedDays || {}
      : {};
  const completedCount = coachTasks.filter((task) => Boolean(completedDays[task.key])).length;
  const coachPercent = Math.round((completedCount / coachTasks.length) * 100);
  const bandStyle = BAND_ACCENT[analytics.bandTone] || BAND_ACCENT.slate;

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError('');
    setPinBusy(true);
    try {
      if (!/^\d{4}$/.test(input)) {
        throw new Error('PIN 4 rakamdan oluşmalıdır.');
      }
      if (hasParentPin) {
        if (!(await verifyParentPin(input, profile))) {
          throw new Error('PIN yanlış. Tekrar deneyin.');
        }
      } else {
        if (input !== confirmPin) throw new Error('PIN ve doğrulama kodu eşleşmiyor.');
        onUpdateSettings(await createParentPinCredential(input));
      }
      setUnlocked(true);
      setInput('');
      setConfirmPin('');
    } catch (pinError) {
      setError(pinError.message || 'PIN doğrulanamadı.');
      setInput('');
    } finally {
      setPinBusy(false);
    }
  };

  const handleChangePin = async (event) => {
    event.preventDefault();
    setPinChangeStatus('');
    try {
      if (!(await verifyParentPin(currentPin, profile))) {
        throw new Error('Mevcut PIN yanlış.');
      }
      if (nextPin !== confirmNextPin) throw new Error('Yeni PIN ve doğrulama kodu eşleşmiyor.');
      onUpdateSettings(await createParentPinCredential(nextPin));
      setCurrentPin('');
      setNextPin('');
      setConfirmNextPin('');
      setPinChangeOpen(false);
      setPinChangeStatus('Veli PIN’i güncellendi.');
    } catch (pinError) {
      setPinChangeStatus(pinError.message || 'PIN güncellenemedi.');
    }
  };

  const handleToggleCoachDay = (dayKey) => {
    const nextCompleted = {
      ...completedDays,
      [dayKey]: !completedDays[dayKey],
    };
    onUpdateSettings({
      coachChecklist: {
        weekKey,
        completedDays: nextCompleted,
      },
    });
  };

  const handleResetCoachWeek = () => {
    onUpdateSettings({
      coachChecklist: {
        weekKey,
        completedDays: {},
      },
    });
  };

  const handleGoogleSignIn = async () => {
    setCloudBusy(true);
    setCloudError('');
    setCloudStatus('');
    try {
      const result = await storageService.signInWithGoogle();
      setCloudAccount(result.account);
      setCloudStatus(
        `${result.account?.email || 'Google hesabı'} bağlandı ve ${result.profileCount} profil bulutla eşitlendi.`
      );
      if (typeof onCloudSynced === 'function') onCloudSynced();
    } catch (err) {
      setCloudError(err?.message || 'Google hesabı ile bağlanılamadı.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleSyncNow = async () => {
    setCloudBusy(true);
    setCloudError('');
    setCloudStatus('');
    try {
      const result = await storageService.syncNow();
      setCloudAccount(result.account);
      const timeLabel = new Date(result.syncedAt).toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setCloudStatus(`Bulut eşitleme tamamlandı (${timeLabel} · ${result.profileCount} profil).`);
      if (typeof onCloudSynced === 'function') onCloudSynced();
    } catch (err) {
      setCloudError(err?.message || 'Bulut eşitleme başarısız oldu.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleSignOutGoogle = async () => {
    setCloudBusy(true);
    setCloudError('');
    setCloudStatus('');
    try {
      if (typeof onSignOutAccount === 'function') {
        await onSignOutAccount();
      } else {
        await storageService.signOutAccount();
      }
      setCloudAccount(null);
      setCloudStatus('Hesaptan çıkış yapıldı.');
    } catch (err) {
      setCloudError(err?.message || 'Çıkış yapılamadı.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleExportBackup = () => {
    try {
      const backup = onExportBackup();
      const blob = new Blob([JSON.stringify(backup)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bilsem-zeka-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupStatus('Yedek dosyası indirildi.');
    } catch (backupError) {
      setBackupStatus(backupError.message || 'Yedek oluşturulamadı.');
    }
  };

  const handleImportBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1_000_000) {
        throw new Error('Yedek dosyası 1 MB sınırını aşıyor.');
      }
      const backup = JSON.parse(await file.text());
      setPendingImportBackup(backup);
      setBackupStatus('Yedek dosyası hazır. Mevcut profillerin üzerine yazmak için onaylayın.');
    } catch (backupError) {
      setBackupStatus(backupError.message || 'Yedek dosyası okunamadı.');
    } finally {
      event.target.value = '';
    }
  };

  const confirmImportBackup = () => {
    if (!pendingImportBackup) return;
    try {
      onImportBackup(pendingImportBackup);
      setPendingImportBackup(null);
      setBackupStatus('Yedek başarıyla geri yüklendi.');
    } catch (backupError) {
      setBackupStatus(backupError.message || 'Yedek geri yüklenemedi.');
    }
  };

  return (
    <>
      <div className="parent-report-backdrop fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-modal-title"
          className="parent-report-dialog bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-xl border border-slate-200 p-5 sm:p-6"
        >
          {/* Üst Başlık */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Shield size={20} />
              </div>
              <div>
                <h2 id="parent-modal-title" className="text-lg font-extrabold text-slate-900">
                  Veli Analiz Paneli
                </h2>
                <p className="text-xs text-slate-500">
                  {profile.name} · {getGradeLabel(profile.grade)} · {GRADE_RULES[profile.grade]?.programLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 print-hide">
              {unlocked && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowCertificate(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                  >
                    <FileBadge2 size={15} /> Sertifika
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer"
                  >
                    <Printer size={15} /> PDF / Yazdır
                  </button>
                </>
              )}
              <button
                onClick={onClose}
                aria-label="Veli panelini kapat"
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {!unlocked ? (
            <form onSubmit={handleUnlock} className="py-8 max-w-xs mx-auto text-center space-y-4">
              <p className="text-sm text-slate-600 font-medium">
                {hasParentPin
                  ? 'Veli panelini açmak için 4 haneli PIN’i girin.'
                  : 'Veli panelini korumak için 4 haneli bir PIN belirleyin.'}
              </p>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="4 haneli PIN"
                className="w-full text-center text-xl font-bold px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none"
              />
              {!hasParentPin && (
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="PIN’i tekrar girin"
                  className="w-full text-center text-xl font-bold px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none"
                />
              )}
              {error && (
                <p role="alert" className="text-xs font-bold text-red-600">
                  {error}
                </p>
              )}
              <p className="text-[11px] text-slate-500">
                Bu PIN uygulama içi bir kilittir; cihaz erişimini veya kayıtlı verileri şifrelemez.
              </p>
              <button
                type="submit"
                disabled={pinBusy}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50 cursor-pointer"
              >
                {pinBusy ? 'Kontrol ediliyor…' : hasParentPin ? 'Paneli Aç' : 'PIN Oluştur ve Aç'}
              </button>
            </form>
          ) : (
            <div className="space-y-6 pt-4">
              {/* Sekme Çubuğu */}
              <div className="print-hide flex items-center gap-1 p-1 bg-slate-100 rounded-2xl">
                {[
                  { id: 'overview', label: 'Genel & Norm Analizi' },
                  { id: 'coach', label: `Haftalık Koç (${completedCount}/7)` },
                  { id: 'settings', label: 'Bulut & Ayarlar' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* SEKME 1: GENEL & NORM ANALİZİ (Yazdırmada daima dahil edilir) */}
              <div className={activeTab === 'overview' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
                {/* BİLSEM Hazırlık Endeksi & Tahmini Başarı Yüzdeliği */}
                <div className={`p-5 rounded-2xl border ${bandStyle.surface} space-y-4`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 max-w-lg">
                      <div className="text-xs font-bold text-slate-500">
                        BİLSEM Hazırlık Değerlendirmesi · {analytics.percentileLabel}
                      </div>
                      <h3 className={`text-xl font-black ${bandStyle.text}`}>
                        {analytics.bandTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {analytics.bandSummary}
                      </p>
                    </div>
                    <div className="text-left sm:text-right tabular-nums shrink-0">
                      <div className="text-xs font-semibold text-slate-500">Hazırlık Endeksi</div>
                      <div className={`text-4xl font-black tracking-tight ${bandStyle.text}`}>
                        {analytics.hasEnoughData ? analytics.readinessIndex : '—'}
                        <span className="text-base font-bold text-slate-400">/100</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-white/80 overflow-hidden border border-slate-200/60">
                    <div
                      className={`h-full transition-all ${bandStyle.bar}`}
                      style={{ width: `${analytics.hasEnoughData ? analytics.readinessIndex : 8}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs tabular-nums">
                    <div>
                      <div className="text-slate-500 font-medium">Genel Doğruluk</div>
                      <div className="text-base font-black text-slate-900">%{analytics.overallAccuracy}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Tempo Disiplini</div>
                      <div className="text-base font-black text-slate-900">%{analytics.speedScore}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Alan Kapsamı</div>
                      <div className="text-base font-black text-slate-900">
                        {analytics.corePracticed}/{analytics.coreTotal} Modül
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-medium">Seviye Ustalığı</div>
                      <div className="text-base font-black text-slate-900">%{analytics.masteryScore}</div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 border-t border-slate-200/70 pt-2.5">
                    Bu bant, öğrencinin kendi doğruluk oranı, yaş grubu hedef süresi ({analytics.targetSec} sn/soru), modül çeşitliliği ve adaptif seviye verilerinden üretilen pedagojik bir hazırlık tahminidir; resmî MEB norm verisi değildir.
                  </p>
                </div>

                {/* Özet Kartları */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                    <div className="text-xs text-slate-500 font-semibold">Çözülen Soru</div>
                    <div className="text-2xl font-black text-slate-900 mt-1">{analytics.totalSolved}</div>
                  </div>
                  <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200/80">
                    <div className="text-xs text-emerald-700 font-semibold">Genel Başarı</div>
                    <div className="text-2xl font-black text-emerald-700 mt-1">%{analytics.overallAccuracy}</div>
                  </div>
                  <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-200/80">
                    <div className="text-xs text-indigo-700 font-semibold flex items-center gap-1">
                      <Clock size={12} /> Ort. Hız
                    </div>
                    <div className="text-2xl font-black text-indigo-700 mt-1">
                      {analytics.totalSolved > 0 ? analytics.overallAvgSec.toFixed(1) : '0.0'} sn
                    </div>
                  </div>
                  <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80">
                    <div className="text-xs text-amber-700 font-semibold">En İyi Seri</div>
                    <div className="text-2xl font-black text-amber-700 mt-1">{profile.bestCorrectStreak}</div>
                  </div>
                </div>

                {/* Hız-Doğruluk Profili & Güçlü Alan */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                    <div className="text-xs font-bold text-slate-500">Hız ve Dikkat Profili</div>
                    <div className="text-sm font-extrabold text-slate-900">{analytics.pacingProfile.title}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{analytics.pacingProfile.desc}</p>
                    <div className="pt-2 flex items-center gap-3 text-[11px] font-semibold text-slate-500 tabular-nums">
                      <span>Hızlı yanlış (&lt;8 sn): {analytics.fastWrongCount}</span>
                      <span aria-hidden="true">·</span>
                      <span>Yavaş doğru (&gt;40 sn): {analytics.slowCorrectCount}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <TrendingUp size={13} className="text-indigo-600" /> Öne Çıkan Bilişsel Alan
                      </div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {analytics.strongestCategory
                          ? `${analytics.strongestCategory.label} (%${analytics.strongestCategory.accuracy})`
                          : 'İlk turları tamamladıkça burada görünecek'}
                      </div>
                      <p className="text-xs text-slate-600">
                        {analytics.strongestCategory
                          ? `Ortalama ${analytics.strongestCategory.avgSec} sn/soru hızıyla ${analytics.strongestCategory.solved} soru çözüldü.`
                          : 'En az bir test modülünde soru çözdükten sonra güçlü alan analizi aktif olur.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCertificate(true)}
                      className="print-hide self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      <FileBadge2 size={14} /> Başarı Sertifikası Oluştur
                    </button>
                  </div>
                </div>

                {/* 5 Boyutlu Bilişsel Beceri Haritası */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">Bilişsel Beceri Haritası</h3>
                    <span className="text-xs text-slate-500">5 Temel BİLSEM Boyutu</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 tabular-nums">
                    {analytics.domainScores.map((skill, idx) => (
                      <div
                        key={skill.id}
                        className={`p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 ${
                          analytics.domainScores.length % 2 === 1 && idx === analytics.domainScores.length - 1
                            ? 'sm:col-span-2'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-bold text-slate-800">{skill.label}</span>
                          <span className="font-black text-indigo-700">%{skill.accuracy}</span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-slate-200/70 overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${skill.accuracy}%` }} />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                          <span>{skill.solved} soru · Ort. {skill.avgSec} sn</span>
                          <span className="font-semibold text-slate-600">{skill.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deneme Başarı Eğrisi */}
                {profile.history.length > 0 && (
                  <div className="p-4 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-800 text-sm">Deneme Başarı Eğrisi</h3>
                      <span className="text-xs font-semibold text-slate-500">
                        Son {Math.min(8, profile.history.length)} deneme
                      </span>
                    </div>
                    <div className="h-32 flex items-end gap-2 tabular-nums">
                      {[...profile.history].slice(0, 8).reverse().map((attempt) => (
                        <div key={attempt.id} className="flex-1 h-full flex flex-col justify-end items-center gap-1">
                          <span className="text-xs font-black text-emerald-700">%{attempt.accuracy}</span>
                          <div
                            className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400"
                            style={{ height: `${Math.max(8, attempt.accuracy)}%` }}
                            title={`${attempt.correct}/${attempt.total} doğru`}
                          />
                          <span className="text-[10px] font-bold text-slate-400">
                            {attempt.examNumber ? `D${attempt.examNumber}` : attempt.date?.slice(0, 5)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Macera Yolculuğu */}
                {profile.adventureHistory?.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="font-bold text-slate-900 text-sm">Macera Yolculuğu</h3>
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
                      {profile.adventureHistory.slice(0, 5).map((attempt, index) => (
                        <div
                          key={`${attempt.step}-${attempt.date}-${index}`}
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-white"
                        >
                          <div>
                            <div className="text-sm font-bold text-slate-800">
                              Durak {attempt.step} · {attempt.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {Object.entries(attempt.categories || {})
                                .map(
                                  ([category, result]) =>
                                    `${TEST_MODULES.find((module) => module.id === category)?.title || CATEGORIES[category]?.label || category} %${result.total ? Math.round((result.correct / result.total) * 100) : 0}`
                                )
                                .join(' · ') || 'Karışık görev'}
                            </div>
                          </div>
                          <span className="text-sm font-black text-emerald-700 tabular-nums">
                            %{attempt.accuracy}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Modül Performansı */}
                <div className="space-y-2.5">
                  <h3 className="font-bold text-slate-900 text-sm">Modül Performansı</h3>
                  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden tabular-nums">
                    {analytics.categoryRows.map((row) => (
                      <div key={row.id} className="px-4 py-3 bg-white">
                        <div className="flex items-center justify-between text-sm mb-1.5 gap-2">
                          <span className="font-bold text-slate-800">{row.label}</span>
                          <span className="text-xs text-slate-500 font-semibold">
                            Seviye {row.difficulty} · {row.solved} soru · Ort. {row.avgSec} sn · %{row.accuracy}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${row.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Son Mini Denemeler */}
                {profile.history.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <Award size={16} className="text-amber-500" /> Son BİLSEM Denemeleri
                    </h3>
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden tabular-nums">
                      {profile.history.slice(0, 5).map((h) => (
                        <div
                          key={h.id}
                          className="flex items-center justify-between text-sm px-4 py-2.5 bg-white"
                        >
                          <span className="font-semibold text-slate-700">
                            {h.date} · {getGradeLabel(h.grade)}
                          </span>
                          <span className="font-bold text-emerald-700">
                            {h.correct}/{h.total} (%{h.accuracy})
                          </span>
                          <span className="text-xs text-slate-500">{h.avgTimeSec} sn/soru</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* SEKME 2: 7 GÜNLÜK EĞİTİM KOÇU GÖREV TAKVİMİ (Yazdırmada daima dahil edilir) */}
              <div className={activeTab === 'coach' ? 'space-y-5' : 'hidden print:block print:space-y-4 print:pt-4'}>
                <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                        <Calendar size={18} className="text-emerald-700" />
                        7 Günlük Kişisel Eğitim Koçu Takvimi
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Öğrencinin en çok gelişim bekleyen alanlarına göre bu hafta için otomatik oluşturuldu.
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-xs font-semibold text-emerald-800">Haftalık Tamamlama</div>
                      <div className="text-2xl font-black text-emerald-700">
                        {completedCount}/7 <span className="text-sm font-bold">(%{coachPercent})</span>
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-emerald-200/70">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${coachPercent}%` }}
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  {coachTasks.map((task) => {
                    const done = Boolean(completedDays[task.key]);
                    return (
                      <button
                        key={task.key}
                        type="button"
                        onClick={() => handleToggleCoachDay(task.key)}
                        className={`w-full text-left p-4 flex items-start gap-3.5 transition-colors cursor-pointer ${
                          done ? 'bg-emerald-50/40' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {done && <Check size={14} strokeWidth={3} />}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`font-extrabold text-sm ${done ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                              {task.label} · {task.title}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 tabular-nums">
                              {task.duration} · {task.tag}
                            </span>
                          </div>
                          <p className={`text-xs leading-relaxed ${done ? 'text-slate-400' : 'text-slate-600'}`}>
                            {task.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="print-hide flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-500">
                    Tamamlanan günler otomatik kaydedilir ve her Pazartesi yeni haftayla yenilenir.
                  </span>
                  {completedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetCoachWeek}
                      className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl hover:bg-slate-100 cursor-pointer shrink-0"
                    >
                      Haftayı Sıfırla
                    </button>
                  )}
                </div>
              </div>

              {/* SEKME 3: BULUT EŞİTLEME & AYARLAR */}
              {activeTab === 'settings' && (
                <div className="print-hide space-y-6">
                  {/* Google Hesabı ile Çoklu Cihaz Bulut Eşitleme */}
                  <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <Cloud size={20} />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-sm text-slate-900">
                            Bulut Hesabı ve Çoklu Cihaz Eşitleme
                          </h3>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            Öğrencinin tüm puanları, seviyeleri, yıldızları ve Hata Kutusu verileri otomatik olarak bulutta saklanır.
                          </p>
                        </div>
                      </div>
                    </div>

                    {cloudAccount ? (
                      <div className="p-3.5 rounded-xl bg-white border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-emerald-700">
                            {cloudAccount.isGoogleLinked
                              ? 'Bağlı Google Hesabı'
                              : cloudAccount.isStudentPinAccount
                                ? 'Bağlı Öğrenci PIN Hesabı'
                                : 'Bağlı Bulut Hesabı'}
                          </div>
                          <div className="text-sm font-extrabold text-slate-900 truncate">
                            {cloudAccount.isStudentPinAccount
                              ? cloudAccount.accountLabel || cloudAccount.displayName || 'Öğrenci Hesabı'
                              : `${cloudAccount.displayName ? `${cloudAccount.displayName} · ` : ''}${cloudAccount.email || cloudAccount.uid}`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={cloudBusy}
                            onClick={handleSyncNow}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                          >
                            <RefreshCw size={14} className={cloudBusy ? 'animate-spin' : ''} />
                            Şimdi Eşitle
                          </button>
                          <button
                            type="button"
                            disabled={cloudBusy}
                            onClick={handleSignOutGoogle}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            <LogOut size={14} /> Çıkış Yap / Öğrenci Değiştir
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-slate-500">Mevcut Durum</div>
                          <div className="text-sm font-bold text-slate-800">
                            Aktif bulut hesabı bulunamadı
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={cloudBusy}
                          onClick={handleGoogleSignIn}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                        >
                          <Cloud size={15} />
                          {cloudBusy ? 'Bağlanıyor…' : 'Google Hesabı ile Bağlan'}
                        </button>
                      </div>
                    )}

                    {cloudStatus && (
                      <p role="status" className="text-xs font-semibold text-emerald-700">
                        {cloudStatus}
                      </p>
                    )}
                    {cloudError && (
                      <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                        {cloudError}
                      </p>
                    )}
                  </div>

                  {/* Öğrenci Profili (Sınıf & Avatar) */}
                  {typeof onEditProfile === 'function' && (
                    <div className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 text-xl flex items-center justify-center shrink-0">
                          {profile.avatar || '🦉'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-800">
                            Öğrenci Profili (Sınıf & Avatar)
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {profile.name} · {getGradeLabel(profile.grade)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onEditProfile}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer"
                      >
                        <UserRoundCog size={14} /> Düzenle
                      </button>
                    </div>
                  )}

                  {/* Veli PIN */}
                  {hasParentPin && (
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm text-slate-800">Veli PIN’i</div>
                          <div className="text-xs text-slate-500">
                            PIN’in kendisi değil, doğrulama özeti saklanır.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPinChangeOpen((open) => !open)}
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {pinChangeOpen ? 'Vazgeç' : 'PIN’i Değiştir'}
                        </button>
                      </div>
                      {pinChangeOpen && (
                        <form onSubmit={handleChangePin} className="grid sm:grid-cols-3 gap-2 mt-3">
                          {[
                            ['current', currentPin, setCurrentPin, 'Mevcut PIN'],
                            ['new', nextPin, setNextPin, 'Yeni PIN'],
                            ['confirm', confirmNextPin, setConfirmNextPin, 'Yeni PIN tekrar'],
                          ].map(([key, value, setter, label]) => (
                            <input
                              key={key}
                              type="password"
                              inputMode="numeric"
                              pattern="[0-9]{4}"
                              maxLength={4}
                              value={value}
                              onChange={(event) => setter(event.target.value)}
                              placeholder={label}
                              aria-label={label}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center"
                            />
                          ))}
                          <button
                            type="submit"
                            className="sm:col-span-3 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer"
                          >
                            PIN’i Güncelle
                          </button>
                        </form>
                      )}
                      {pinChangeStatus && (
                        <p role="status" className="mt-2 text-xs font-semibold text-slate-600">
                          {pinChangeStatus}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Profil Yedeği */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <div>
                      <div className="font-bold text-sm text-slate-800">Profil Yedeği (JSON)</div>
                      <div className="text-xs text-slate-500">
                        Çevrimdışı yedekleme veya manuel cihaz aktarımı için dosya indirin.
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer"
                      >
                        <Download size={14} /> Yedeği İndir
                      </button>
                      <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer">
                        <Upload size={14} /> Yedeği Yükle
                        <input
                          type="file"
                          accept="application/json,.json"
                          onChange={handleImportBackup}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    {pendingImportBackup && (
                      <div className="w-full rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-900">
                          İçe aktarma mevcut profillerin yerini alır. Devam edilsin mi?
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={confirmImportBackup}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Evet, Geri Yükle
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingImportBackup(null);
                              setBackupStatus('İçe aktarma iptal edildi.');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                    {backupStatus && (
                      <p role="status" className="w-full text-xs font-semibold text-slate-600">
                        {backupStatus}
                      </p>
                    )}
                  </div>

                  {/* Ses ve Okuma Ayarları */}
                  <div className="space-y-4 rounded-2xl border border-slate-200 p-4 bg-slate-50/50">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-slate-800">Ses Seviyesi</div>
                        <div className="text-xs text-slate-500">Efekt, müzik ve sesli okuma düzeyi</div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-64">
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={profile.soundVolume ?? 0.7}
                          onChange={(e) => onUpdateSettings({ soundVolume: Number(e.target.value) })}
                          className="w-full accent-indigo-600"
                          aria-label="Ses seviyesi"
                        />
                        <span className="min-w-10 text-right text-xs font-black text-slate-600 tabular-nums">
                          %{Math.round((profile.soundVolume ?? 0.7) * 100)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
                      <div>
                        <div className="font-bold text-sm text-slate-800">Ses Kanalları</div>
                        <div className="text-xs text-slate-500">Efekt sesleri ve sesli okumayı ayrı yönetin</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const nextSfx = !(profile.sfxEnabled ?? profile.voiceEnabled ?? true);
                            const currSpeech = profile.speechEnabled ?? profile.voiceEnabled ?? true;
                            onUpdateSettings({
                              sfxEnabled: nextSfx,
                              voiceEnabled: nextSfx || currSpeech,
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                            (profile.sfxEnabled ?? profile.voiceEnabled ?? true)
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          Efektler: {(profile.sfxEnabled ?? profile.voiceEnabled ?? true) ? 'Açık' : 'Kapalı'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextSpeech = !(profile.speechEnabled ?? profile.voiceEnabled ?? true);
                            const currSfx = profile.sfxEnabled ?? profile.voiceEnabled ?? true;
                            onUpdateSettings({
                              speechEnabled: nextSpeech,
                              voiceEnabled: currSfx || nextSpeech,
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                            (profile.speechEnabled ?? profile.voiceEnabled ?? true)
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          Sesli Okuma: {(profile.speechEnabled ?? profile.voiceEnabled ?? true) ? 'Açık' : 'Kapalı'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
                      <div>
                        <div className="font-bold text-sm text-slate-800">Okuma Hızı</div>
                        <div className="text-xs text-slate-500">1. sınıf için Yavaş veya Normal önerilir</div>
                      </div>
                      <div className="flex gap-1.5">
                        {[
                          { id: 'slow', label: 'Yavaş' },
                          { id: 'normal', label: 'Normal' },
                          { id: 'fast', label: 'Hızlı' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateSettings({ speechRate: opt.id })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                              (profile.speechRate || 'normal') === opt.id
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-200/70">
                      <div>
                        <div className="font-bold text-sm text-slate-800">Konuşan Ses Profili</div>
                        <div className="text-xs text-slate-500">
                          Öğrencinin dinleyeceği yerel Türkçe ses karakterini seçin
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PRIMARY_VOICE_PROFILES.map((vp) => {
                          const active =
                            getPrimaryVoiceProfile(
                              profile.voiceProfileId || DEFAULT_VOICE_PROFILE_ID
                            ).id === vp.id;
                          return (
                            <button
                              key={vp.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                onUpdateSettings({ voiceProfileId: vp.id });
                                voiceService.testVoice({
                                  text: `Merhaba ${profile.name}! Yeni sesin hazır, birlikte öğrenmeye devam edelim!`,
                                  audioKey: 'welcome_owl',
                                  voiceProfileId: vp.id,
                                  grade: profile.grade,
                                });
                              }}
                              className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                                active
                                  ? 'bg-indigo-50 border-indigo-600'
                                  : 'bg-white border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-slate-900">
                                  {vp.displayLabel}
                                </span>
                                <span className="text-[10px] font-bold text-indigo-700">
                                  {vp.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                {vp.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Öğrenci Seviyesi */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-slate-800">Öğrenci Seviyesi</div>
                      <div className="text-xs text-slate-500">Soru zorluğu ve şık sayısı düzeye göre değişir</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[1, 2, 3, 4].map((g) => (
                        <button
                          key={g}
                          onClick={() => onUpdateSettings({ grade: g })}
                          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 cursor-pointer ${
                            profile.grade === g
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {getGradeShortLabel(g)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Günlük Soru Hedefi */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-slate-800">Günlük Soru Hedefi</div>
                      <div className="text-xs text-slate-500">Ana menüdeki günlük ilerleme çubuğu</div>
                    </div>
                    <div className="flex gap-1.5">
                      {[5, 10, 15, 20].map((goal) => (
                        <button
                          key={goal}
                          onClick={() => onUpdateSettings({ dailyGoal: goal })}
                          className={`px-3.5 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer ${
                            profile.dailyGoal === goal
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {goal}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sıfırlama ve Profil Silme (Veli Denetimli) */}
                  <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                    {typeof onDeleteProfile === 'function' ? (
                      !confirmDeleteProfile ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmReset(false);
                            setConfirmDeleteProfile(true);
                          }}
                          className="flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-xl cursor-pointer"
                        >
                          <Trash2 size={14} /> Bu Profili Sil
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                          <span className="text-xs font-bold text-rose-800">
                            {profile.name} profili silinsin mi?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteProfile(false);
                              onDeleteProfile(profile.id);
                            }}
                            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Evet, Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProfile(false)}
                            className="px-2 py-1 rounded-lg bg-white text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      )
                    ) : (
                      <div />
                    )}

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteProfile(false);
                          setConfirmReset(true);
                        }}
                        className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl cursor-pointer"
                      >
                        <RotateCcw size={14} /> İstatistikleri Sıfırla
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-xl">
                        <span className="text-xs font-bold text-red-700">Emin misiniz?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onResetStats();
                            setConfirmReset(false);
                          }}
                          className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Evet, Sıfırla
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-2 py-1 rounded-lg bg-white text-slate-600 text-xs font-bold cursor-pointer"
                        >
                          Vazgeç
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showCertificate && (
        <CertificateModal
          profile={profile}
          analytics={analytics}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </>
  );
}