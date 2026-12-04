import { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Star,
  ArrowLeft,
  Plus,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trash2,
  Grid,
  Brain,
  KeyRound,
  Lock,
  Box,
  Puzzle,
  Layers,
  Flame,
  Award,
  Shield,
  Timer,
  Play,
  Target,
  X,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { GRADE_RULES } from './config/gradeRules';
import { storageService, getRankInfo, getProfileBadges } from './services/storageService';
import { voiceService } from './services/voiceService';
import { soundService } from './services/soundService';
import {
  MATRIX_LEVEL_INFO,
  generateMatrixTour,
  generateMiniExamQuestions,
} from './engines/matrixEngine';
import { ShapeSvg } from './components/ShapeSvg';
import { ParentModal } from './components/ParentModal';

const AVATARS = ['🦊', '🦉', '🦁', '🐼', '🚀', '🦄'];

const MODULE_CARDS = [
  {
    id: 'matrix',
    title: 'Matris ve Örüntü',
    desc: 'Şekil, renk, adet, boyut, iç içe şekil ve döndürme.',
    icon: Grid,
    active: true,
    colorBg: 'bg-indigo-600',
    border: 'border-indigo-200 hover:border-indigo-500',
    badgeBg: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'memory',
    title: 'Görsel Hafıza',
    desc: 'Kısa süreli konum ve şekil hatırlama.',
    icon: Brain,
    active: false,
    colorBg: 'bg-rose-500',
    border: 'border-slate-200',
  },
  {
    id: 'cipher',
    title: 'Şifreleme ve Kodlama',
    desc: 'Sembol-sayı eşleme ve gizli kod çözme.',
    icon: KeyRound,
    active: false,
    colorBg: 'bg-amber-500',
    border: 'border-slate-200',
  },
  {
    id: 'spatial',
    title: 'Uzamsal Algı (2B/3B)',
    desc: 'Ayna simetrisi, gölge ve küp sayma.',
    icon: Box,
    active: false,
    colorBg: 'bg-cyan-600',
    border: 'border-slate-200',
  },
  {
    id: 'part_whole',
    title: 'Parça – Bütün',
    desc: 'Eksik puzzle parçasını ve şekil birleştirmeyi bul.',
    icon: Puzzle,
    active: false,
    colorBg: 'bg-emerald-600',
    border: 'border-slate-200',
  },
  {
    id: 'analogy',
    title: 'Analoji ve Sınıflama',
    desc: 'Görsel benzeşim ve kural dışı olanı yakala.',
    icon: Layers,
    active: false,
    colorBg: 'bg-purple-600',
    border: 'border-slate-200',
  },
];

const TOUR_LENGTH = 10;
const EXAM_LENGTH = 10;

function QuestionBoard({ visualData, accent = 'indigo' }) {
  const blankBorder =
    accent === 'rose'
      ? 'border-dashed border-rose-400 bg-rose-50/70'
      : 'border-dashed border-indigo-400 bg-indigo-50/70';
  const blankText = accent === 'rose' ? 'text-rose-500' : 'text-indigo-500';

  if (visualData?.layout === 'sequence') {
    const seq = visualData.sequence || [];
    return (
      <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-center flex-wrap gap-2 sm:gap-3">
        {seq.map((cell, idx) => (
          <div key={idx} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`w-18 h-18 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center ${
                cell === null ? blankBorder : 'border-slate-200 bg-slate-50'
              }`}
            >
              {cell ? (
                <ShapeSvg {...cell} size={62} />
              ) : (
                <span className={`text-3xl sm:text-4xl font-black ${blankText}`}>?</span>
              )}
            </div>
            {idx < seq.length - 1 && (
              <ArrowRight size={18} className="text-slate-300 shrink-0 hidden sm:block" />
            )}
          </div>
        ))}
      </div>
    );
  }

  const { gridSize = 3, grid = [] } = visualData || {};
  return (
    <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 flex justify-center">
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell, idx) => (
          <div
            key={idx}
            className={`w-22 h-22 sm:w-28 sm:h-28 rounded-2xl border-2 flex items-center justify-center ${
              cell === null ? blankBorder : 'border-slate-200 bg-slate-50'
            }`}
          >
            {cell ? (
              <ShapeSvg {...cell} size={gridSize === 2 ? 78 : 68} />
            ) : (
              <span className={`text-4xl font-black ${blankText}`}>?</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [profiles, setProfiles] = useState(() => storageService.getProfiles());
  const [activeProfile, setActiveProfile] = useState(() => storageService.getActiveProfile());
  const [screen, setScreen] = useState(() => (storageService.getActiveProfile() ? 'home' : 'profiles'));

  // Modallar
  const [showBadges, setShowBadges] = useState(false);
  const [showParent, setShowParent] = useState(false);

  // Yeni profil formu
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState(1);
  const [newAvatar, setNewAvatar] = useState('🦊');

  // 10 Soruluk Matris Ustalık Turu durumu
  const [tourLevel, setTourLevel] = useState(1);
  const [tourQuestions, setTourQuestions] = useState([]);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourSelectedId, setTourSelectedId] = useState(null);
  const [tourCorrect, setTourCorrect] = useState(0);
  const [tourTimeMs, setTourTimeMs] = useState(0);
  const [tourResult, setTourResult] = useState(null);
  const questionStartRef = useRef(Date.now());

  // Mini Deneme Sınavı durumu
  const [examQuestions, setExamQuestions] = useState([]);
  const [examIndex, setExamIndex] = useState(0);
  const [examResults, setExamResults] = useState([]);
  const [examTimeLeft, setExamTimeLeft] = useState(45);
  const [examSummary, setExamSummary] = useState(null);

  // Hata Kutusu tekrar durumu
  const [mistakeQueue, setMistakeQueue] = useState([]);
  const [mistakeIdx, setMistakeIdx] = useState(0);
  const [mistakeSelectedId, setMistakeSelectedId] = useState(null);
  const [mistakeFixedCount, setMistakeFixedCount] = useState(0);

  const refreshProfiles = () => {
    setProfiles(storageService.getProfiles());
    setActiveProfile(storageService.getActiveProfile());
  };
useEffect(() => {
  const unsubscribe = storageService.subscribeCloud(() => {
    refreshProfiles();
  });
  return () => unsubscribe && unsubscribe();
}, []);
  useEffect(() => {
    return () => voiceService.stop();
  }, [screen]);

  // Mini Deneme geri sayım zamanlayıcısı
  useEffect(() => {
    if (screen !== 'exam_running') return undefined;
    if (examTimeLeft <= 0) {
      submitExamAnswer(null);
      return undefined;
    }
    const timer = setInterval(() => {
      setExamTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, examTimeLeft, examIndex]);

  const handleToggleVoice = () => {
    if (!activeProfile) return;
    const nextVal = !activeProfile.voiceEnabled;
    if (!nextVal) {
      voiceService.stop();
    } else {
      soundService.playClick();
    }
    storageService.updateProfileSettings(activeProfile.id, { voiceEnabled: nextVal });
    refreshProfiles();
  };

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = storageService.createProfile({
      name: newName,
      grade: newGrade,
      avatar: newAvatar,
    });
    soundService.playClick();
    setNewName('');
    refreshProfiles();
    setActiveProfile(created);
    setScreen('home');
  };

  const handleSelectProfile = (profile) => {
    soundService.playClick();
    storageService.setActiveProfile(profile.id);
    refreshProfiles();
    setScreen('home');
  };

  const handleDeleteProfile = (e, id) => {
    e.stopPropagation();
    storageService.deleteProfile(id);
    refreshProfiles();
  };

  // --- MATRİS SEVİYE SEÇİMİ VE 10 SORULUK USTALIK TURU ---
  const openMatrixLevels = () => {
    if (activeProfile?.voiceEnabled) soundService.playClick();
    setScreen('matrix_levels');
  };

  const startMatrixTour = (level) => {
    if (!activeProfile) return;
    if (activeProfile.voiceEnabled) soundService.playClick();

    const list = generateMatrixTour(activeProfile.grade, level, TOUR_LENGTH);
    setTourLevel(level);
    setTourQuestions(list);
    setTourIndex(0);
    setTourSelectedId(null);
    setTourCorrect(0);
    setTourTimeMs(0);
    setTourResult(null);
    questionStartRef.current = Date.now();
    setScreen('practice_matrix');

    if (activeProfile.voiceEnabled && list[0]?.voiceText) {
      voiceService.speak(list[0].voiceText);
    }
  };

  const handleTourAnswer = (optId) => {
    const currentQ = tourQuestions[tourIndex];
    if (tourSelectedId || !currentQ || !activeProfile) return;

    setTourSelectedId(optId);
    const isCorrect = optId === currentQ.correctOptionId;
    const elapsed = Date.now() - questionStartRef.current;

    if (isCorrect) setTourCorrect((c) => c + 1);
    setTourTimeMs((t) => t + elapsed);

    storageService.recordAnswer(activeProfile.id, {
      category: 'matrix',
      isCorrect,
      responseTimeMs: elapsed,
      question: currentQ,
    });
    refreshProfiles();

    if (activeProfile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();

      setTimeout(() => {
        voiceService.speak(isCorrect ? 'Harika, doğru cevap!' : currentQ.explanation);
      }, 280);
    }
  };

  const handleNextTourQuestion = () => {
    if (tourIndex + 1 < tourQuestions.length) {
      const nextIdx = tourIndex + 1;
      setTourIndex(nextIdx);
      setTourSelectedId(null);
      questionStartRef.current = Date.now();

      if (activeProfile?.voiceEnabled) {
        soundService.playClick();
        if (tourQuestions[nextIdx]?.voiceText) {
          voiceService.speak(tourQuestions[nextIdx].voiceText);
        }
      }
    } else {
      const outcome = storageService.recordTourCompletion(activeProfile.id, {
        category: 'matrix',
        level: tourLevel,
        correct: tourCorrect,
        total: tourQuestions.length,
      });
      setTourResult({
        ...outcome,
        correct: tourCorrect,
        total: tourQuestions.length,
        avgTimeSec: Number((tourTimeMs / tourQuestions.length / 1000).toFixed(1)),
      });
      refreshProfiles();
      if (activeProfile?.voiceEnabled) soundService.playFanfare();
      setScreen('practice_tour_done');
    }
  };

  // --- HATA KUTUSU ---
  const startMistakeReview = () => {
    if (!activeProfile || !activeProfile.mistakes?.length) return;
    if (activeProfile.voiceEnabled) soundService.playClick();

    const queue = [...activeProfile.mistakes];
    setMistakeQueue(queue);
    setMistakeIdx(0);
    setMistakeSelectedId(null);
    setMistakeFixedCount(0);
    setScreen('review_mistakes');

    if (activeProfile.voiceEnabled && queue[0]?.question?.voiceText) {
      voiceService.speak(queue[0].question.voiceText);
    }
  };

  const handleMistakeAnswer = (optId) => {
    const currentItem = mistakeQueue[mistakeIdx];
    if (mistakeSelectedId || !currentItem || !activeProfile) return;

    setMistakeSelectedId(optId);
    const q = currentItem.question;
    const isCorrect = optId === q.correctOptionId;

    if (isCorrect) {
      storageService.resolveMistake(activeProfile.id, currentItem.id);
      setMistakeFixedCount((c) => c + 1);
      refreshProfiles();

      if (activeProfile.voiceEnabled) {
        soundService.playCorrect();
        setTimeout(() => {
          voiceService.speak('Süpersin, bu soruyu artık doğru çözdün!');
        }, 280);
      }
    } else if (activeProfile.voiceEnabled) {
      soundService.playWrong();
      setTimeout(() => {
        voiceService.speak(q.explanation);
      }, 280);
    }
  };

  const handleNextMistake = () => {
    if (mistakeIdx + 1 < mistakeQueue.length) {
      const nextIdx = mistakeIdx + 1;
      setMistakeIdx(nextIdx);
      setMistakeSelectedId(null);
      if (activeProfile?.voiceEnabled) {
        soundService.playClick();
        if (mistakeQueue[nextIdx]?.question?.voiceText) {
          voiceService.speak(mistakeQueue[nextIdx].question.voiceText);
        }
      }
    } else {
      if (activeProfile?.voiceEnabled) soundService.playFanfare();
      setScreen('review_done');
    }
  };

  // --- BİLSEM MİNİ DENEME SINAVI (KOLAYDAN ZORA MERDİVEN) ---
  const startMiniExam = () => {
    if (!activeProfile) return;
    const rule = GRADE_RULES[activeProfile.grade];
    const list = generateMiniExamQuestions(activeProfile.grade, EXAM_LENGTH);
    setExamQuestions(list);
    setExamIndex(0);
    setExamResults([]);
    setExamSummary(null);
    setExamTimeLeft(rule.timePerQuestionSec);
    questionStartRef.current = Date.now();
    setScreen('exam_running');

    if (activeProfile.voiceEnabled) {
      soundService.playClick();
      voiceService.speak('BİLSEM mini denemesi başladı. Sorular kolaydan zora ilerleyecek, başarılar!');
    }
  };

  const submitExamAnswer = (optId) => {
    const currentQ = examQuestions[examIndex];
    if (!currentQ || !activeProfile) return;

    const elapsed = Date.now() - questionStartRef.current;
    const isCorrect = optId === currentQ.correctOptionId;
    const nextResults = [
      ...examResults,
      {
        question: currentQ,
        category: currentQ.category,
        selectedId: optId,
        isCorrect,
        responseTimeMs: elapsed,
      },
    ];

    if (examIndex + 1 < examQuestions.length) {
      if (activeProfile.voiceEnabled) soundService.playClick();
      const rule = GRADE_RULES[activeProfile.grade];
      setExamResults(nextResults);
      setExamIndex((i) => i + 1);
      setExamTimeLeft(rule.timePerQuestionSec);
      questionStartRef.current = Date.now();
    } else {
      const summary = storageService.recordExamResult(activeProfile.id, { results: nextResults });
      setExamResults(nextResults);
      setExamSummary(summary);
      refreshProfiles();
      if (activeProfile.voiceEnabled) soundService.playFanfare();
      setScreen('exam_result');
    }
  };

  // ==========================================
  // EKRAN 1: PROFİL SEÇİMİ VE OLUŞTURMA
  // ==========================================
  if (screen === 'profiles' || !activeProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-sm mb-2">
              İlkokul 1 – 4. Sınıf
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900">BİLSEM Zeka Atölyesi</h1>
            <p className="text-slate-500 mt-1">Devam etmek için öğrenci profilini seç veya yeni oluştur.</p>
          </div>

          {profiles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProfile(p)}
                  className="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 transition text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{p.avatar}</span>
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.grade}. Sınıf • ⭐ {p.stars}
                      </div>
                    </div>
                  </div>
                  <span
                    onClick={(e) => handleDeleteProfile(e, p.id)}
                    title="Profili Sil"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </span>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleCreateProfile} className="space-y-4 border-t border-slate-100 pt-5">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Plus size={18} className="text-indigo-600" /> Yeni Öğrenci Ekle
            </h2>

            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Öğrencinin adı..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg"
              required
            />

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Sınıf Seçimi</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((g) => (
                  <button
                    type="button"
                    key={g}
                    onClick={() => setNewGrade(g)}
                    className={`py-3 rounded-xl font-bold border-2 transition cursor-pointer ${
                      newGrade === g
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {g}. Sınıf
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Avatar</label>
              <div className="flex gap-2 justify-between">
                {AVATARS.map((av) => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => setNewAvatar(av)}
                    className={`w-12 h-12 text-2xl rounded-xl border-2 flex items-center justify-center transition cursor-pointer ${
                      newAvatar === av ? 'border-indigo-600 bg-indigo-50 scale-105' : 'border-slate-200'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-sm transition cursor-pointer"
            >
              Başla
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 2: ANA MENÜ
  // ==========================================
  if (screen === 'home') {
    const rank = getRankInfo(activeProfile.stars);
    const badges = getProfileBadges(activeProfile);
    const unlockedCount = badges.filter((b) => b.unlocked).length;
    const dailyCount = activeProfile.dailyProgress?.count || 0;
    const dailyGoal = activeProfile.dailyGoal || 10;
    const dailyPct = Math.min(100, Math.round((dailyCount / dailyGoal) * 100));
    const mistakesCount = activeProfile.mistakes?.length || 0;

    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Üst Profil Çubuğu */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-3xl">
                {activeProfile.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold text-slate-900">{activeProfile.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                    {activeProfile.grade}. Sınıf
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">
                  {rank.icon} {rank.name}
                  {rank.next ? ` • Sonraki rütbeye ${Math.max(0, rank.next - activeProfile.stars)} ⭐` : ' • Zirvedesin!'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-700 font-extrabold text-sm">
                <Star size={17} className="fill-amber-400 text-amber-500" />
                {activeProfile.stars}
              </div>

              <button
                onClick={handleToggleVoice}
                title={activeProfile.voiceEnabled ? 'Ses ve Efektler Açık' : 'Ses ve Efektler Kapalı'}
                className={`p-2.5 rounded-2xl border transition cursor-pointer ${
                  activeProfile.voiceEnabled
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}
              >
                {activeProfile.voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>

              <button
                onClick={() => setShowBadges(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-sm cursor-pointer"
              >
                <Award size={17} /> Rozetler ({unlockedCount}/{badges.length})
              </button>

              <button
                onClick={() => setShowParent(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
              >
                <Shield size={16} /> Veli Paneli
              </button>

              <button
                onClick={() => setScreen('profiles')}
                className="px-3.5 py-2 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-sm cursor-pointer"
              >
                Değiştir
              </button>
            </div>
          </div>

          {/* Günlük Hedef & Mini Deneme */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Target size={22} />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-slate-900">Günlük Hedef</h2>
                    <p className="text-xs text-slate-500">
                      Bugün <strong>{dailyCount} / {dailyGoal}</strong> soru çözüldü
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-orange-600 font-extrabold text-sm">
                  <Flame size={16} className="fill-orange-400" />
                  {activeProfile.dayStreak || 0} Gün
                </div>
              </div>

              <div>
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 mt-1.5">
                  <span>{dailyPct >= 100 ? '🎉 Günlük hedef tamamlandı!' : `Hedefe ${dailyGoal - dailyCount} soru kaldı`}</span>
                  <span>%{dailyPct}</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-5 shadow-sm text-white flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold mb-2">
                    <Timer size={13} /> Kolaydan Zora Sınav Merdiveni
                  </span>
                  <h2 className="text-xl font-extrabold">BİLSEM Mini Deneme</h2>
                  <p className="text-indigo-100 text-xs sm:text-sm mt-1">
                    {EXAM_LENGTH} soru • Soru başı {GRADE_RULES[activeProfile.grade].timePerQuestionSec} sn • Sv. 1 → Sv. 5
                  </p>
                </div>
                <Trophy size={34} className="text-amber-300 shrink-0" />
              </div>

              <button
                onClick={startMiniExam}
                className="w-full py-3 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Play size={18} className="fill-indigo-700" /> Denemeyi Başlat
              </button>
            </div>
          </div>

          {/* Hata Kutusu */}
          {mistakesCount > 0 ? (
            <button
              onClick={startMistakeReview}
              className="w-full bg-rose-50 hover:bg-rose-100/80 border-2 border-rose-200 rounded-3xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 transition text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                  <RotateCcw size={22} />
                </div>
                <div>
                  <h3 className="font-extrabold text-rose-950 text-base">
                    Hata Kutusu ({mistakesCount} Soru Seni Bekliyor)
                  </h3>
                  <p className="text-xs sm:text-sm text-rose-700">
                    Daha önce yanlış yaptığın soruları tekrar doğru çöz, kutuyu temizle ve +10 ⭐ kazan!
                  </p>
                </div>
              </div>
              <span className="px-4 py-2 rounded-2xl bg-rose-600 text-white font-bold text-sm flex items-center gap-1.5">
                Tekrar Çöz <ArrowRight size={16} />
              </span>
            </button>
          ) : (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-800 font-semibold">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              Hata Kutusu tertemiz! Yanlış yapılan sorular burada otomatik birikir.
            </div>
          )}

          {/* 6 BİLSEM Modülü */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-lg font-extrabold text-slate-800">BİLSEM Zeka Modülleri (6 Alan)</h2>
              <span className="text-xs font-semibold text-slate-500">
                {GRADE_RULES[activeProfile.grade].optionsCount} Seçenekli Düzen
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MODULE_CARDS.map((mod) => {
                const IconComp = mod.icon;
                const stat = activeProfile.stats?.[mod.id] || {
                  solved: 0,
                  correct: 0,
                  unlockedLevel: 1,
                };
                const acc = stat.solved > 0 ? Math.round((stat.correct / stat.solved) * 100) : 0;

                if (mod.active) {
                  return (
                    <button
                      key={mod.id}
                      onClick={openMatrixLevels}
                      className={`bg-white p-5 rounded-3xl border-2 ${mod.border} hover:shadow-md transition text-left cursor-pointer group flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3.5">
                          <div className={`w-12 h-12 rounded-2xl ${mod.colorBg} text-white flex items-center justify-center`}>
                            <IconComp size={24} />
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${mod.badgeBg}`}>
                            Aktif • Sv. {stat.unlockedLevel || 1}/5
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-700">
                          {mod.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{mod.desc}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs font-bold text-slate-500">
                        <span>Çözülen: {stat.solved}</span>
                        <span className="text-emerald-600">Başarı: %{acc}</span>
                      </div>
                    </button>
                  );
                }

                return (
                  <div
                    key={mod.id}
                    className="bg-white/70 p-5 rounded-3xl border-2 border-dashed border-slate-200 text-left flex flex-col justify-between opacity-75"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <div className={`w-12 h-12 rounded-2xl ${mod.colorBg} text-white opacity-70 flex items-center justify-center`}>
                          <IconComp size={24} />
                        </div>
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600">
                          <Lock size={11} /> Yakında
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-700">{mod.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{mod.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-400">
                      Sıradaki güncellemede eklenecek
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rozetler Penceresi */}
        {showBadges && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Award className="text-purple-600" /> Rozet Koleksiyonu ({unlockedCount}/{badges.length})
                </h2>
                <button
                  onClick={() => setShowBadges(false)}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 rounded-2xl border-2 text-center transition ${
                      b.unlocked
                        ? 'bg-amber-50/60 border-amber-200'
                        : 'bg-slate-50 border-slate-200 opacity-55 grayscale'
                    }`}
                  >
                    <div className="text-3xl mb-1.5">{b.icon}</div>
                    <div className="font-extrabold text-sm text-slate-900">{b.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{b.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Veli Paneli */}
        {showParent && (
          <ParentModal
            profile={activeProfile}
            onClose={() => setShowParent(false)}
            onUpdateSettings={(updates) => {
              storageService.updateProfileSettings(activeProfile.id, updates);
              refreshProfiles();
            }}
            onResetStats={() => {
              storageService.resetProfileStats(activeProfile.id);
              refreshProfiles();
            }}
          />
        )}
      </div>
    );
  }

  // ==========================================
  // EKRAN 3: MATRİS SEVİYE SEÇİM EKRANI
  // ==========================================
  if (screen === 'matrix_levels') {
    const stat = activeProfile.stats?.matrix || { unlockedLevel: 1, levelStars: {} };
    const unlockedLevel = stat.unlockedLevel || 1;

    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => setScreen('home')}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Ana Menü
            </button>
            <div className="font-extrabold text-slate-900">Matris ve Örüntü • {activeProfile.grade}. Sınıf</div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700">
              10 Soruluk Turlar
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-sm text-indigo-950 font-medium">
            Her seviyede <strong>10 soru</strong> çözülür. Bir sonraki seviyenin kilidini açmak için en az{' '}
            <strong>8 doğru (%80)</strong> yapmalısın.
          </div>

          <div className="space-y-3">
            {MATRIX_LEVEL_INFO.map((lvl) => {
              const isUnlocked = lvl.level <= unlockedLevel;
              const bestStars = stat.levelStars?.[lvl.level] || 0;

              return (
                <div
                  key={lvl.level}
                  className={`p-5 rounded-3xl border-2 flex flex-wrap items-center justify-between gap-4 transition ${
                    isUnlocked
                      ? 'bg-white border-indigo-200 hover:border-indigo-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${
                          isUnlocked ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'
                        }`}
                      >
                        {isUnlocked ? lvl.level : <Lock size={14} />}
                      </span>
                      <h3 className="font-extrabold text-slate-900">{lvl.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 pl-10">{lvl.desc}</p>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    {isUnlocked ? (
                      <>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              size={18}
                              className={
                                s <= bestStars
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300'
                              }
                            />
                          ))}
                        </div>
                        <button
                          onClick={() => startMatrixTour(lvl.level)}
                          className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play size={15} className="fill-white" /> Başlat
                        </button>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 bg-slate-200 px-3 py-1.5 rounded-xl">
                        Sv. {lvl.level - 1} tamamlanınca açılır
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 4: 10 SORULUK MATRİS USTALIK TURU
  // ==========================================
  if (screen === 'practice_matrix' && tourQuestions[tourIndex]) {
    const question = tourQuestions[tourIndex];
    const isAnswered = tourSelectedId !== null;
    const isCorrect = tourSelectedId === question.correctOptionId;

    return (
      <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => {
                voiceService.stop();
                setScreen('matrix_levels');
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Seviyeler
            </button>

            <div className="font-extrabold text-slate-800 text-sm sm:text-base">
              Seviye {tourLevel} • Soru {tourIndex + 1} / {tourQuestions.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleVoice}
                className="p-2 rounded-xl bg-slate-100 text-slate-600 cursor-pointer"
              >
                {activeProfile.voiceEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>
              <div className="flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-xl">
                <Star size={16} className="fill-amber-400 text-amber-500" />
                {activeProfile.stars}
              </div>
            </div>
          </div>

          {/* İlerleme Çubuğu */}
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${((tourIndex + 1) / tourQuestions.length) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50 border border-indigo-100 px-5 py-3.5 rounded-2xl">
            <p className="font-bold text-indigo-950 text-base sm:text-lg">{question.promptText}</p>
            <button
              onClick={() => voiceService.speak(question.voiceText)}
              title="Soruyu Sesli Oku"
              className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          <QuestionBoard visualData={question.visualData} accent="indigo" />

          <div
            className={`grid gap-3 ${
              question.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {question.options.map((opt) => {
              let btnStyle = 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30';
              if (isAnswered) {
                if (opt.id === question.correctOptionId) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
                } else if (opt.id === tourSelectedId) {
                  btnStyle = 'bg-red-50 border-red-500 ring-2 ring-red-200';
                } else {
                  btnStyle = 'bg-white border-slate-200 opacity-50';
                }
              }

              return (
                <button
                  key={opt.id}
                  disabled={isAnswered}
                  onClick={() => handleTourAnswer(opt.id)}
                  className={`relative p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${btnStyle}`}
                >
                  <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">
                    {opt.id}
                  </span>
                  <ShapeSvg {...opt.visualData} size={64} />
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`p-5 rounded-3xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 size={28} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={28} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className={`font-extrabold text-lg ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
                    {isCorrect
                      ? 'Harika! Doğru Cevap (+10 ⭐)'
                      : `Doğru Cevap: ${question.correctOptionId} şıkkı (Hata Kutusuna Eklendi)`}
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5">{question.explanation}</p>
                </div>
              </div>

              <button
                onClick={handleNextTourQuestion}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {tourIndex + 1 < tourQuestions.length ? 'Sonraki Soru' : 'Turu Bitir'} <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 5: 10 SORULUK TUR BİTİŞ ÖZETİ
  // ==========================================
  if (screen === 'practice_tour_done' && tourResult) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200 p-7 text-center space-y-5">
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={44}
                className={
                  s <= tourResult.earnedLevelStars
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-200'
                }
              />
            ))}
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {tourResult.passed ? `Seviye ${tourLevel} Tamamlandı!` : `Seviye ${tourLevel} Turu Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {tourResult.unlockedNewLevel
                ? `🎉 Tebrikler! Seviye ${tourResult.nextLevel} kilidi açıldı (+${tourResult.bonusStars} ⭐ bonus)!`
                : tourResult.passed
                ? `Harika performans! (+${tourResult.bonusStars} ⭐ bonus)`
                : 'Bir sonraki seviye için en az 8 doğru yapmalısın. Yanlışların Hata Kutusuna eklendi!'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Doğru Sayısı</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {tourResult.correct} / {tourResult.total}
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
              <div className="text-xs font-bold text-indigo-700">Ort. Süre</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">{tourResult.avgTimeSec} sn</div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            {tourResult.passed && tourResult.nextLevel && (
              <button
                onClick={() => startMatrixTour(tourResult.nextLevel)}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
              >
                Seviye {tourResult.nextLevel} Turuna Geç →
              </button>
            )}
            <div className="flex gap-2.5">
              <button
                onClick={() => startMatrixTour(tourLevel)}
                className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                Tekrar Dene
              </button>
              <button
                onClick={() => setScreen('matrix_levels')}
                className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Seviyeler
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 6: HATA KUTUSU TEKRAR EKRANI
  // ==========================================
  if (screen === 'review_mistakes' && mistakeQueue[mistakeIdx]) {
    const q = mistakeQueue[mistakeIdx].question;
    const isAnswered = mistakeSelectedId !== null;
    const isCorrect = mistakeSelectedId === q.correctOptionId;

    return (
      <div className="min-h-screen bg-rose-50/40 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-rose-200">
            <button
              onClick={() => {
                voiceService.stop();
                setScreen('home');
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Menü
            </button>

            <div className="font-extrabold text-rose-700 text-sm sm:text-base flex items-center gap-1.5">
              <RotateCcw size={16} /> Hata Tekrarı: {mistakeIdx + 1} / {mistakeQueue.length}
            </div>

            <div className="flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-xl">
              <Star size={16} className="fill-amber-400 text-amber-500" />
              {activeProfile.stars}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 bg-rose-50 border border-rose-200 px-5 py-3.5 rounded-2xl">
            <p className="font-bold text-rose-950 text-base sm:text-lg">{q.promptText}</p>
            <button
              onClick={() => voiceService.speak(q.voiceText)}
              title="Soruyu Sesli Oku"
              className="p-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          <QuestionBoard visualData={q.visualData} accent="rose" />

          <div
            className={`grid gap-3 ${
              q.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {q.options.map((opt) => {
              let btnStyle = 'bg-white border-slate-200 hover:border-rose-400 hover:bg-rose-50/30';
              if (isAnswered) {
                if (opt.id === q.correctOptionId) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
                } else if (opt.id === mistakeSelectedId) {
                  btnStyle = 'bg-red-50 border-red-500 ring-2 ring-red-200';
                } else {
                  btnStyle = 'bg-white border-slate-200 opacity-50';
                }
              }

              return (
                <button
                  key={opt.id}
                  disabled={isAnswered}
                  onClick={() => handleMistakeAnswer(opt.id)}
                  className={`relative p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${btnStyle}`}
                >
                  <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">
                    {opt.id}
                  </span>
                  <ShapeSvg {...opt.visualData} size={64} />
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`p-5 rounded-3xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 size={28} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={28} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className={`font-extrabold text-lg ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
                    {isCorrect
                      ? 'Süper! Hata Kutusundan Temizlendi (+10 ⭐)'
                      : `Doğru Cevap: ${q.correctOptionId} şıkkı (Daha sonra tekrar dene)`}
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5">{q.explanation}</p>
                </div>
              </div>

              <button
                onClick={handleNextMistake}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {mistakeIdx + 1 < mistakeQueue.length ? 'Sonraki Hata' : 'Özeti Gör'} <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 7: HATA KUTUSU BİTİŞ ÖZETİ
  // ==========================================
  if (screen === 'review_done') {
    const remaining = activeProfile.mistakes?.length || 0;
    return (
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center space-y-5">
          <div className="text-5xl">{remaining === 0 ? '🎉' : '💪'}</div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {remaining === 0 ? 'Hata Kutusu Tertemiz!' : 'Tekrar Turu Bitti!'}
          </h1>
          <p className="text-slate-600">
            Bu turda <strong>{mistakeFixedCount}</strong> soruyu düzelttin ve{' '}
            <strong>+{mistakeFixedCount * 10} ⭐</strong> kazandın.
            {remaining > 0 && ` Kutuda tekrar denemen gereken ${remaining} soru kaldı.`}
          </p>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setScreen('home')}
              className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
            >
              Ana Menüye Dön
            </button>
            {remaining > 0 && (
              <button
                onClick={startMistakeReview}
                className="flex-1 py-3.5 rounded-2xl border-2 border-rose-200 text-rose-700 font-bold hover:bg-rose-50 cursor-pointer"
              >
                Kalanları Çöz
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 8: BİLSEM MİNİ DENEME SINAVI
  // ==========================================
  if (screen === 'exam_running' && examQuestions[examIndex]) {
    const currentQ = examQuestions[examIndex];
    const isLowTime = examTimeLeft <= 10;

    return (
      <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => setScreen('home')}
              className="text-sm font-bold text-slate-500 hover:text-red-600 cursor-pointer"
            >
              Çıkış
            </button>

            <div className="font-extrabold text-slate-800 text-sm sm:text-base">
              Deneme: {examIndex + 1} / {examQuestions.length} • Sv. {currentQ.difficulty}
            </div>

            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-extrabold text-sm ${
                isLowTime ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <Timer size={16} /> {examTimeLeft} sn
            </div>
          </div>

          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all"
              style={{ width: `${((examIndex + 1) / examQuestions.length) * 100}%` }}
            />
          </div>

          <QuestionBoard visualData={currentQ.visualData} accent="indigo" />

          <div
            className={`grid gap-3 ${
              currentQ.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {currentQ.options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => submitExamAnswer(opt.id)}
                className="relative p-4 rounded-2xl border-2 bg-white border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 flex flex-col items-center justify-center gap-2 transition cursor-pointer"
              >
                <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">
                  {opt.id}
                </span>
                <ShapeSvg {...opt.visualData} size={64} />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 9: DENEME SONUÇ ÖZETİ
  // ==========================================
  if (screen === 'exam_result' && examSummary) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-2">🏆</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Deneme Tamamlandı!</h1>
            <p className="text-slate-500 mt-1">
              Tebrikler {activeProfile.name}, işte sınav özetin:
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Doğru</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {examSummary.correct}/{examSummary.total}
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
              <div className="text-xs font-bold text-indigo-700">Ort. Hız</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">{examSummary.avgTimeSec} sn</div>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
              <div className="text-xs font-bold text-amber-700">Kazanılan</div>
              <div className="text-2xl font-black text-amber-700 mt-1">+{examSummary.earnedStars} ⭐</div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {examResults.map((res, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-2xl border text-sm flex items-start justify-between gap-3 ${
                  res.isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">
                    Soru {i + 1} (Sv. {res.question.difficulty}):{' '}
                    {res.isCorrect ? 'Doğru' : `Yanlış (Doğru: ${res.question.correctOptionId})`}
                  </div>
                  {!res.isCorrect && (
                    <p className="text-xs text-slate-600 mt-0.5">{res.question.explanation}</p>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-500 shrink-0">
                  {(res.responseTimeMs / 1000).toFixed(1)} sn
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setScreen('home')}
              className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Ana Menüye Dön
            </button>
            <button
              onClick={startMiniExam}
              className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
            >
              Yeni Deneme Çöz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}