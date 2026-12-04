import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Star,
  CheckCircle2,
  ArrowRight,
  Lock,
  Flame,
  Award,
  ShieldCheck,
  Play,
  Target,
  Trophy,
  RotateCcw,
  BookOpen,
  Gamepad2,
  ClipboardList,
  Flag,
  Map,
  Gift,
  MoreHorizontal,
} from 'lucide-react';
import { GRADE_RULES } from '../config/gradeRules';
import {
  TEST_MODULES,
  WORKSHOP_GAMES,
  EXAM_SERIES,
  MASTERY_TRACKS,
  computeMasteryProgress,
} from '../config/catalog';
import { getRankInfo, getProfileBadges } from '../services/storageService';
import { AdventureMap } from './AdventureMap';
import { AnimatedAvatar } from './AnimatedAvatar';
import { voiceService } from '../services/voiceService';

export function HomeHub({
  activeProfile,
  homeTab,
  onChangeTab,
  onToggleVoice,
  onOpenBadges,
  onOpenWallet,
  onOpenParent,
  onOpenAudit,
  onSwitchProfile,
  onOpenMatrixLevels,
  onOpenTestModule,
  onOpenWorkshopGame,
  onStartExam,
  onStartTabletSimulation,
  onStartMistakeReview,
  onStartAdventureNode,
  onClaimAdventureEgg,
  onClaimDailyGift,
  onEquipAvatar,
}) {
  const [avatarMotion, setAvatarMotion] = useState('welcome');
  const [showCatWelcome, setShowCatWelcome] = useState(
    activeProfile.avatar === '🐱'
  );
  const previousStarsRef = useRef(activeProfile.stars);
  const rank = getRankInfo(activeProfile.stars);
  const badges = getProfileBadges(activeProfile);
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const dailyCount = activeProfile.dailyProgress?.count || 0;
  const dailyGoal = activeProfile.dailyGoal || 10;
  const dailyPct = Math.min(100, Math.round((dailyCount / dailyGoal) * 100));
  const mistakesCount = activeProfile.mistakes?.length || 0;
  const activeCouponsCount = (activeProfile.earnedCoupons || []).filter((c) => !c.redeemed).length;
  const flaggedCount = activeProfile.flaggedQuestions?.length || 0;

  const totalSolvedAll = Object.values(activeProfile.stats || {}).reduce(
    (sum, s) => sum + (s?.solved || 0),
    0
  );
  const examProgress = activeProfile.examProgress || {};
  const completedExamNumbers = new Set(
    Object.entries(examProgress)
      .filter(([, value]) => value?.completed)
      .map(([number]) => Number(number))
  );
  (activeProfile.history || []).forEach((attempt) => {
    if (attempt.examNumber !== null && attempt.examNumber !== undefined) {
      completedExamNumbers.add(Number(attempt.examNumber));
    }
  });
  let highestConsecutiveExam = 0;
  for (let number = 1; number <= EXAM_SERIES.length; number += 1) {
    if (!completedExamNumbers.has(number)) break;
    highestConsecutiveExam = number;
  }
  const completedExamsCount = completedExamNumbers.size;
  const unlockedExamsCount = Math.min(EXAM_SERIES.length, highestConsecutiveExam + 1);

  useEffect(() => {
    if (activeProfile.stars > previousStarsRef.current) {
      setAvatarMotion('success');
      const timer = window.setTimeout(() => setAvatarMotion('idle'), 900);
      previousStarsRef.current = activeProfile.stars;
      return () => window.clearTimeout(timer);
    }
    previousStarsRef.current = activeProfile.stars;
  }, [activeProfile.stars]);

  const welcomeText = `Merhaba ${activeProfile.name}! Ben Bilsem kedin. Matris, şifreleme, parça bütün ve oyunlarla zekanı geliştirebilirsin. Macera yolundan başlayabilirsin.`;

  useEffect(() => {
    if (!showCatWelcome || !activeProfile.voiceEnabled) return;

    const key = `bilsem_cat_welcome_${activeProfile.id}`;
    if (sessionStorage.getItem(key) === 'shown') return;

    const timer = window.setTimeout(() => {
      sessionStorage.setItem(key, 'shown');
      setAvatarMotion('welcome');
      voiceService.speak(welcomeText, { rate: 0.88 });
    }, 650);

    return () => window.clearTimeout(timer);
  }, [activeProfile.id, activeProfile.voiceEnabled, showCatWelcome, welcomeText]);

  const tabs = [
    { id: 'adventure', label: 'Macera', icon: Map },
    { id: 'tests', label: 'Testler', icon: BookOpen },
    { id: 'workshop', label: 'Atölye', icon: Gamepad2 },
    { id: 'exams', label: 'Denemeler', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 pb-12">
      <div className="max-w-5xl mx-auto space-y-3.5">
        {/* Üst Profil Çubuğu */}
        <div className="bg-white rounded-2xl p-3 sm:px-5 sm:py-3 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <button
              onClick={onOpenWallet}
              title="Avatarını ve Hediyelerini Gör"
              aria-label="Avatar ve hediyeleri aç"
              className="w-14 h-14 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 flex items-center justify-center text-3xl transition cursor-pointer"
            >
              <AnimatedAvatar
                emoji={activeProfile.avatar}
                motion={avatarMotion}
                size="sm"
                className="bg-indigo-50"
              />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-slate-900">{activeProfile.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                  {activeProfile.grade}. Sınıf
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                {GRADE_RULES[activeProfile.grade].programLabel}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">
                {rank.icon} {rank.name}
                {rank.next
                  ? ` • Sonraki rütbeye ${Math.max(0, rank.next - activeProfile.stars)} ⭐`
                  : ' • Zirvedesin!'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-700 font-extrabold text-sm">
              <Star size={17} className="fill-amber-400 text-amber-500" />
              {activeProfile.stars}
            </div>

            <button
              onClick={onOpenWallet}
              className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-extrabold text-sm cursor-pointer"
            >
              <Gift size={17} /> Hediyeler
              {activeCouponsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-orange-500 text-white text-[11px] font-black">
                  {activeCouponsCount}
                </span>
              )}
            </button>

            <button
              onClick={onToggleVoice}
              title={activeProfile.voiceEnabled ? 'Ses ve Efektler Açık' : 'Ses ve Efektler Kapalı'}
              aria-label={activeProfile.voiceEnabled ? 'Sesi kapat' : 'Sesi aç'}
              className={`p-2.5 rounded-2xl border transition cursor-pointer ${
                activeProfile.voiceEnabled
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
            >
              {activeProfile.voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={onOpenBadges}
                aria-label={`Rozetler, ${unlockedCount}/${badges.length} açık`}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-sm cursor-pointer"
              >
                <Award size={17} /> Rozetler ({unlockedCount}/{badges.length})
              </button>

              <button
                onClick={onOpenAudit}
                aria-label={`Denetim merkezi${flaggedCount > 0 ? `, ${flaggedCount} işaretli soru` : ''}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-sm cursor-pointer"
              >
                <Flag size={16} /> Denetim
                {flaggedCount > 0 && (
                  <span className="px-1.5 rounded-full bg-rose-600 text-white text-[11px] font-black">
                    {flaggedCount}
                  </span>
                )}
              </button>

              <button
                onClick={onOpenParent}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
              >
                <ShieldCheck size={16} /> Veli Paneli
              </button>

              <button
                onClick={onSwitchProfile}
                className="px-3.5 py-2 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-sm cursor-pointer"
              >
                Değiştir
              </button>
            </div>

            <details
              className="relative sm:hidden"
              onClick={(event) => {
                if (event.target.closest('button')) event.currentTarget.open = false;
              }}
            >
              <summary className="list-none flex items-center gap-1 px-3 py-2 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer">
                <MoreHorizontal size={18} /> Menü
              </summary>
              <div className="absolute right-0 top-full z-30 mt-2 w-52 p-2 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-1">
                <button onClick={onOpenBadges} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-purple-50 text-sm font-bold text-purple-800">
                  <Award size={16} className="inline mr-2" /> Rozetler ({unlockedCount}/{badges.length})
                </button>
                <button onClick={onOpenAudit} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-indigo-50 text-sm font-bold text-indigo-800">
                  <Flag size={16} className="inline mr-2" /> Denetim {flaggedCount > 0 ? `(${flaggedCount})` : ''}
                </button>
                <button onClick={onOpenParent} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-100 text-sm font-bold text-slate-800">
                  <ShieldCheck size={16} className="inline mr-2" /> Veli Paneli
                </button>
                <button onClick={onSwitchProfile} className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-100 text-sm font-bold text-slate-700">
                  Profili Değiştir
                </button>
              </div>
            </details>
          </div>
        </div>

        {showCatWelcome && activeProfile.avatar === '🐱' && (
          <div className="relative bg-white border-2 border-violet-200 rounded-3xl p-3.5 sm:p-4 shadow-sm flex items-center gap-3">
            <AnimatedAvatar emoji="🐱" motion="welcome" size="lg" className="bg-violet-50 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-black text-violet-600 mb-1">BİLSEM Kedisi</div>
              <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                Merhaba {activeProfile.name}! Matris, şifreleme, parça–bütün ve eğlenceli atölye oyunlarıyla bugün zekânı geliştirebilirsin.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAvatarMotion('welcome');
                  if (activeProfile.voiceEnabled) {
                    voiceService.speak(welcomeText, { rate: 0.88 });
                  }
                }}
                className="mt-2 px-3 py-1.5 rounded-xl bg-violet-100 text-violet-700 text-xs font-black cursor-pointer"
              >
                Tekrar anlat
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowCatWelcome(false)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 font-bold cursor-pointer"
              aria-label="Kedi sohbetini kapat"
            >
              ×
            </button>
          </div>
        )}

        {/* 4 Sekmeli Ana Menü */}
        <div className="bg-white p-1.5 rounded-3xl shadow-sm border border-slate-200 grid grid-cols-4 gap-1.5">
          {tabs.map((tab) => {
            const IconComp = tab.icon;
            const isActive = homeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`py-2.5 px-2 sm:px-4 rounded-2xl font-extrabold text-[11px] sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition cursor-pointer ${
                  isActive
                    ? tab.id === 'adventure'
                      ? 'bg-lime-600 text-white shadow-xs'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <IconComp size={18} />
                <span className="text-center leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* SEKME 1: MACERA YOLU */}
        {homeTab === 'adventure' && (
          <AdventureMap
            profile={activeProfile}
            onStartNode={onStartAdventureNode}
            onClaimEgg={onClaimAdventureEgg}
            onClaimDailyGift={onClaimDailyGift}
            onEquipAvatar={onEquipAvatar}
            onStartMistakeReview={onStartMistakeReview}
          />
        )}

        {/* Günlük Hedef & Hata Kutusu */}
        {homeTab !== 'adventure' && (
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
                  <span>
                    {dailyPct >= 100
                      ? '🎉 Günlük hedef tamamlandı!'
                      : `Hedefe ${dailyGoal - dailyCount} soru kaldı`}
                  </span>
                  <span>%{dailyPct}</span>
                </div>
              </div>
            </div>

            {mistakesCount > 0 ? (
              <button
                onClick={onStartMistakeReview}
                className="bg-rose-50 hover:bg-rose-100/80 border-2 border-rose-200 rounded-3xl p-5 flex flex-col justify-between gap-3 transition text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                    <RotateCcw size={22} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-rose-950">
                      Hata Kutusu ({mistakesCount} Soru)
                    </h3>
                    <p className="text-xs text-rose-700 mt-0.5">
                      Yanlış yaptığın soruları düzelt, +10 ⭐ kazan!
                    </p>
                  </div>
                </div>
                <div className="w-full py-2.5 rounded-2xl bg-rose-600 text-white font-bold text-sm flex items-center justify-center gap-1.5">
                  Hataları Tekrar Çöz <ArrowRight size={16} />
                </div>
              </button>
            ) : (
              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-5 shadow-sm text-white flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold mb-1.5">
                      <CheckCircle2 size={13} /> Hata Kutusu Tertemiz
                    </span>
                    <h2 className="text-lg font-extrabold">Sıradaki Denemen Hazır</h2>
                    <p className="text-indigo-100 text-xs mt-0.5">
                      {EXAM_SERIES[unlockedExamsCount - 1].title} •{' '}
                      {EXAM_SERIES[unlockedExamsCount - 1].questionCount} soru
                    </p>
                  </div>
                  <Trophy size={32} className="text-amber-300 shrink-0" />
                </div>
                <button
                  onClick={() => onStartExam(EXAM_SERIES[unlockedExamsCount - 1])}
                  className="w-full py-2.5 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play size={16} className="fill-indigo-700" />{' '}
                  {EXAM_SERIES[unlockedExamsCount - 1].title} Başlat
                </button>
              </div>
            )}
          </div>
        )}

        {/* SEKME 2: BİLSEM TESTLERİ */}
        {homeTab === 'tests' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-extrabold text-slate-800">
                BİLSEM Konu Testleri ({TEST_MODULES.length} Alan)
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {GRADE_RULES[activeProfile.grade].optionsCount} Seçenekli Düzen
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TEST_MODULES.map((mod) => {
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
                      onClick={() =>
                        onOpenTestModule ? onOpenTestModule(mod.id) : onOpenMatrixLevels()
                      }
                      className={`bg-white p-5 rounded-3xl border-2 ${mod.border} hover:shadow-md transition text-left cursor-pointer group flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div
                            className={`w-12 h-12 rounded-2xl ${mod.colorBg} text-white text-2xl flex items-center justify-center`}
                          >
                            {mod.emoji}
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${mod.badgeBg}`}>
                            Aktif • Sv. {stat.unlockedLevel || 1}/5
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-indigo-700">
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
                    className="bg-white/75 p-5 rounded-3xl border-2 border-dashed border-slate-200 text-left flex flex-col justify-between opacity-75"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`w-12 h-12 rounded-2xl ${mod.colorBg} text-white text-2xl opacity-75 flex items-center justify-center`}
                        >
                          {mod.emoji}
                        </div>
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600">
                          <Lock size={11} /> Yakında
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-700">{mod.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{mod.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-400">
                      Sıradaki güncellemelerde açılacak
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKME 3: EĞLENCELİ ATÖLYE */}
        {homeTab === 'workshop' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-lg font-extrabold text-orange-600">Eğlenceli Aktiviteler</h2>
                <p className="text-xs text-slate-500">
                  Dokunarak, boyayarak ve dinleyerek oynanan etkileşimli zeka oyunları.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                {WORKSHOP_GAMES.length} Oyun
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WORKSHOP_GAMES.map((game) => {
                const stat = activeProfile.stats?.[game.id] || { solved: 0, unlockedLevel: 1 };

                if (game.active) {
                  return (
                    <button
                      key={game.id}
                      onClick={() => onOpenWorkshopGame && onOpenWorkshopGame(game.id)}
                      className="bg-white p-5 rounded-3xl border-2 border-orange-300 hover:border-orange-500 hover:shadow-md transition text-left flex items-center gap-4 cursor-pointer group"
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.accent} text-3xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition`}
                      >
                        {game.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-black text-orange-600 text-sm sm:text-base tracking-tight">
                            {game.title}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                            Aktif • Sv. {stat.unlockedLevel || 1}/5
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{game.desc}</p>
                        <div className="text-[11px] font-bold text-orange-600 mt-2">
                          Oyna → {stat.solved > 0 ? `(${stat.solved} bulmaca çözüldü)` : ''}
                        </div>
                      </div>
                    </button>
                  );
                }

                return (
                  <div
                    key={game.id}
                    className="bg-white p-5 rounded-3xl border-2 border-orange-200/70 shadow-xs flex items-center gap-4 opacity-75"
                  >
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.accent} text-3xl flex items-center justify-center shrink-0 shadow-xs opacity-75`}
                    >
                      {game.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-orange-600 text-sm sm:text-base tracking-tight">
                          {game.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold shrink-0">
                          <Lock size={10} /> Yakında
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{game.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKME 4: DENEMELER & UZMANLIK */}
        {homeTab === 'exams' && (
          <div className="space-y-6">
            <section className="rounded-3xl border-2 border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-violet-950">Tablet Simülasyonu</h2>
                <p className="text-xs text-violet-800 mt-1">
                  7 bilişsel alanda 40 veya 49 soruluk süreli çalışma provası. Resmi MEB sınavı değildir.
                </p>
              </div>
              <button
                onClick={onStartTabletSimulation}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-sm flex items-center justify-center gap-2 shrink-0"
              >
                <Play size={16} className="fill-white" /> Simülasyonu Aç
              </button>
            </section>

            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">BİLSEM Deneme Serisi</h2>
                  <p className="text-xs text-slate-500">
                    Her denemeyi tamamladığında bir sonraki denemenin kilidi ücretsiz açılır.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                  {completedExamsCount} / {EXAM_SERIES.length} Tamamlandı
                </span>
              </div>

              <div className="space-y-2.5">
                {EXAM_SERIES.map((exam) => {
                  const isUnlocked = exam.number <= unlockedExamsCount;
                  const isCompleted = completedExamNumbers.has(exam.number);

                  return (
                    <div
                      key={exam.number}
                      className={`p-4 rounded-3xl border-2 flex items-center justify-between gap-4 transition ${
                        isUnlocked
                          ? 'bg-white border-indigo-200 hover:border-indigo-400 shadow-xs'
                          : 'bg-slate-100/80 border-slate-200 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-11 h-11 rounded-2xl font-black text-base flex items-center justify-center shrink-0 ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-700'
                              : isUnlocked
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {exam.number}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-slate-900">{exam.title}</h3>
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                                <CheckCircle2 size={12} /> Çözüldü
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {isUnlocked
                              ? `${exam.questionCount} soru • ${exam.desc}`
                              : `${exam.number - 1}. Deneme tamamlanınca açılır`}
                          </p>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <button
                          onClick={() => onStartExam(exam)}
                          className="w-11 h-11 sm:w-auto sm:px-5 sm:py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Play size={16} className="fill-white" />
                          <span className="hidden sm:inline">
                            {isCompleted ? 'Tekrar Çöz' : 'Başlat'}
                          </span>
                        </button>
                      ) : (
                        <div className="w-11 h-11 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                          <Lock size={18} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Uzmanlık İlerlemesi</h2>
                  <p className="text-xs text-slate-500">
                    Her kategoride soru çözdükçe 1. Aşama (10), 2. Aşama (30), 3. Aşama (60) ve 4. Aşama (100) açılır.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold">
                  Toplam {totalSolvedAll} Soru
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {MASTERY_TRACKS.map((track) => {
                  const solved =
                    track.categoryId === 'ALL'
                      ? totalSolvedAll
                      : activeProfile.stats?.[track.categoryId]?.solved || 0;
                  const progress = computeMasteryProgress(solved);

                  return (
                    <div
                      key={track.id}
                      className="bg-slate-900 text-white p-4 sm:p-5 rounded-3xl border border-slate-800 shadow-xs space-y-3"
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${track.color} text-2xl flex items-center justify-center shrink-0`}
                        >
                          {track.emoji}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-sm sm:text-base leading-snug">
                            {track.title}
                          </h3>
                          <p className="text-xs text-slate-300 mt-0.5">{track.desc}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-teal-300">
                            {progress.completed
                              ? `🏆 Usta: ${track.stageTitle}`
                              : `${progress.stage}. Aşama: ${track.stageTitle}`}
                          </span>
                          <span className="text-white">
                            {progress.current} / {progress.target}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${track.color} transition-all duration-500`}
                            style={{ width: `${progress.pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}