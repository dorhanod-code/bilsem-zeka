import { useState } from 'react';
import { X, Shield, RotateCcw, TrendingUp, Clock, Award, Download, Upload } from 'lucide-react';
import { CATEGORIES } from '../config/gradeRules';
import { useEscapeKey } from '../hooks/useEscapeKey';

export function ParentModal({
  profile,
  onClose,
  onUpdateSettings,
  onResetStats,
  onExportBackup,
  onImportBackup,
}) {
  useEscapeKey(onClose);
  const [challenge] = useState(() => {
    const a = Math.floor(Math.random() * 5) + 4; // 4..8
    const b = Math.floor(Math.random() * 6) + 3; // 3..8
    return { a, b, answer: a * b };
  });
  const [input, setInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupStatus, setBackupStatus] = useState('');

  const handleUnlock = (e) => {
    e.preventDefault();
    if (Number(input.trim()) === challenge.answer) {
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
      setInput('');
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
      if (!window.confirm('İçe aktarma mevcut profillerin ve ilerlemenin yerini alır. Önce mevcut verinizi yedeklediniz mi?')) {
        return;
      }
      const backup = JSON.parse(await file.text());
      onImportBackup(backup);
      setBackupStatus('Yedek başarıyla geri yüklendi.');
    } catch (backupError) {
      setBackupStatus(backupError.message || 'Yedek geri yüklenemedi.');
    } finally {
      event.target.value = '';
    }
  };

  const statRows = Object.values(CATEGORIES).map((cat) => {
    const s = profile.stats?.[cat.id] || { solved: 0, correct: 0, totalTimeMs: 0, difficulty: 1 };
    const accuracy = s.solved > 0 ? Math.round((s.correct / s.solved) * 100) : 0;
    const avgSec = s.solved > 0 ? (s.totalTimeMs / s.solved / 1000).toFixed(1) : '-';
    return { ...cat, ...s, accuracy, avgSec };
  });

  const totalSolved = statRows.reduce((acc, r) => acc + r.solved, 0);
  const totalCorrect = statRows.reduce((acc, r) => acc + r.correct, 0);
  const totalTimeMs = statRows.reduce((acc, r) => acc + r.totalTimeMs, 0);
  const overallAcc = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;
  const overallAvgSec = totalSolved > 0 ? (totalTimeMs / totalSolved / 1000).toFixed(1) : '0.0';

  const solvedCats = statRows.filter((r) => r.solved > 0);
  const strongest = solvedCats.length > 0 ? [...solvedCats].sort((a, b) => b.accuracy - a.accuracy)[0] : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="parent-modal-title" className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Shield size={20} />
            </div>
            <div>
              <h2 id="parent-modal-title" className="text-lg font-extrabold text-slate-900">Veli Analiz Paneli</h2>
              <p className="text-xs text-slate-500">
                {profile.name} • {profile.grade}. Sınıf
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Veli panelini kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="py-8 max-w-xs mx-auto text-center space-y-4">
            <p className="text-sm text-slate-600 font-medium">
              Veli ekranına girmek için aşağıdaki işlemin sonucunu yazın:
            </p>
            <div className="text-3xl font-black text-indigo-700 bg-indigo-50 py-4 rounded-2xl">
              {challenge.a} × {challenge.b} = ?
            </div>
            <input
              type="number"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Sonuç..."
              className="w-full text-center text-xl font-bold px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none"
            />
            {error && <p className="text-xs font-bold text-red-600">Yanlış sonuç, tekrar deneyin.</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
            >
              Paneli Aç
            </button>
          </form>
        ) : (
          <div className="space-y-6 pt-5">
            {/* Özet Kartları */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 font-semibold">Çözülen Soru</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{totalSolved}</div>
              </div>
              <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-100">
                <div className="text-xs text-emerald-700 font-semibold">Genel Başarı</div>
                <div className="text-2xl font-black text-emerald-700 mt-1">%{overallAcc}</div>
              </div>
              <div className="bg-indigo-50 p-3.5 rounded-2xl border border-indigo-100">
                <div className="text-xs text-indigo-700 font-semibold flex items-center gap-1">
                  <Clock size={12} /> Ort. Hız
                </div>
                <div className="text-2xl font-black text-indigo-700 mt-1">{overallAvgSec} sn</div>
              </div>
              <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-100">
                <div className="text-xs text-amber-700 font-semibold">En İyi Seri</div>
                <div className="text-2xl font-black text-amber-700 mt-1">{profile.bestCorrectStreak}</div>
              </div>
            </div>

            {strongest && (
              <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center gap-3 text-sm text-indigo-950">
                <TrendingUp size={20} className="text-indigo-600 shrink-0" />
                <span>
                  Şu an öne çıkan alan: <strong>{strongest.label}</strong> (%{strongest.accuracy} doğruluk,
                  ortalama {strongest.avgSec} sn/soru).
                </span>
              </div>
            )}

            {profile.adventureHistory?.length > 0 && (
              <div className="p-4 rounded-2xl border border-lime-200 bg-lime-50/40">
                <h3 className="font-bold text-slate-800 mb-3 text-sm">Macera Yolculuğu</h3>
                <div className="space-y-2">
                  {profile.adventureHistory.slice(0, 5).map((attempt, index) => (
                    <div key={`${attempt.step}-${attempt.date}-${index}`} className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white rounded-xl border border-slate-100">
                      <div>
                        <div className="text-sm font-bold text-slate-800">Durak {attempt.step} • {attempt.title}</div>
                        <div className="text-xs text-slate-500">
                          {Object.entries(attempt.categories || {}).map(([category, result]) =>
                            `${category === 'cipher' ? 'Şifre' : category === 'part_whole' ? 'Parça-Bütün' : 'Matris'} %${result.total ? Math.round((result.correct / result.total) * 100) : 0}`
                          ).join(' • ') || 'Karışık görev'}
                        </div>
                      </div>
                      <span className="text-sm font-black text-emerald-700">%{attempt.accuracy}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {profile.history.length > 0 && (
              <div className="p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-slate-800 text-sm">Deneme Başarı Eğrisi</h3>
                  <span className="text-xs font-bold text-slate-500">Son {Math.min(8, profile.history.length)} deneme</span>
                </div>
                <div className="h-32 flex items-end gap-2">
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

            {/* Bilişsel Beceri Haritası */}
            <div>
              <h3 className="font-bold text-slate-800 mb-3 text-sm">Bilişsel Alan Performansı</h3>
              <div className="space-y-2.5">
                {statRows.map((row) => (
                  <div key={row.id} className="p-3 rounded-2xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-bold text-slate-800">{row.label}</span>
                      <span className="text-xs text-slate-500 font-semibold">
                        Seviye {row.difficulty} • {row.solved} soru • Ort. {row.avgSec} sn
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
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
              <div>
                <h3 className="font-bold text-slate-800 mb-2.5 text-sm flex items-center gap-1.5">
                  <Award size={16} className="text-amber-500" /> Son BİLSEM Mini Denemeleri
                </h3>
                <div className="space-y-2">
                  {profile.history.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between text-sm px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <span className="font-semibold text-slate-700">
                        {h.date} • {h.grade}. Sınıf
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

            {/* Hızlı Ayarlar */}
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-800">Profil Yedeği</div>
                  <div className="text-xs text-slate-500">
                    Profilleri başka cihaza taşımak için JSON yedeği alın.
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold"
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
                {backupStatus && (
                  <p role="status" className="w-full text-xs font-semibold text-slate-600">
                    {backupStatus}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-800">Ses Seviyesi</div>
                  <div className="text-xs text-slate-500">Buton, başarı ve ödül sesleri</div>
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
                  <span className="min-w-10 text-right text-xs font-black text-slate-600">
                    %{Math.round((profile.soundVolume ?? 0.7) * 100)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-800">Öğrenci Sınıf Düzeyi</div>
                  <div className="text-xs text-slate-500">Soru zorluğu ve şık sayısı sınıfa göre değişir</div>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((g) => (
                    <button
                      key={g}
                      onClick={() => onUpdateSettings({ grade: g })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer ${
                        profile.grade === g
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {g}. Sınıf
                    </button>
                  ))}
                </div>
              </div>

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

              <div className="pt-2 flex justify-end">
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <RotateCcw size={14} /> İstatistikleri Sıfırla
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-xl">
                    <span className="text-xs font-bold text-red-700">Emin misiniz?</span>
                    <button
                      onClick={() => {
                        onResetStats();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 rounded-lg bg-white text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}