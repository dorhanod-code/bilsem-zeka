import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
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
  Menu,
  UserRoundCog,
  Compass,
  Tablet,
  X,
  LogOut,
} from 'lucide-react';
import { GRADE_RULES, getGradeLabel } from '../config/gradeRules';
import { getAvatarMeta } from '../config/avatars';
import {
  TEST_MODULES,
  TEST_MODULE_GROUPS,
  WORKSHOP_GAMES,
  WORKSHOP_GAME_GROUPS,
  EXAM_SERIES,
  MASTERY_TRACKS,
  computeMasteryProgress,
} from '../config/catalog';
import { getRankInfo, getProfileBadges } from '../services/storageService';
import { AdventureMap } from './AdventureMap';
import { AnimatedAvatar } from './AnimatedAvatar';
import { AudioSettingsPopover } from './AudioSettingsPopover';
import { voiceService } from '../services/voiceService';
import { getWelcomeGreeting } from '../config/pedagogicalHelper';
import { useHelperAvatar } from '../context/HelperAvatarContext';
import { getStudentFirstName } from '../utils/formatStudentName';

function getRecommendedModule(activeProfile) {
  const activeModules = TEST_MODULES.filter((mod) => mod.active);
  if (!activeModules.length) return null;

  const stats = activeProfile?.stats || {};
  const practiced = activeModules
    .map((mod) => {
      const s = stats[mod.id] || { solved: 0, correct: 0, unlockedLevel: 1 };
      const acc = s.solved > 0 ? Math.round((s.correct / s.solved) * 100) : null;
      return { mod, solved: s.solved || 0, acc, level: s.unlockedLevel || 1 };
    });

  const weakest = practiced
    .filter((item) => item.solved >= 3 && item.acc !== null && item.acc < 80)
    .sort((a, b) => a.acc - b.acc)[0];

  if (weakest) {
    return {
      module: weakest.mod,
      reason: `Başarı oranı %${weakest.acc} — kısa bir pratikle hemen güçlendirelim.`,
      actionLabel: 'Güçlendir',
    };
  }

  const untouched = practiced.find((item) => item.solved === 0);
  if (untouched) {
    return {
      module: untouched.mod,
      reason: 'Bu BİLSEM alanını henüz denemedin — keşfetmeye hazır mısın?',
      actionLabel: 'Keşfet',
    };
  }

  const leastPracticed = [...practiced].sort((a, b) => a.solved - b.solved)[0];
  return {
    module: leastPracticed.mod,
    reason: `Seviye ${leastPracticed.level}/5 — yeni yıldızlar için harika bir sıradaki adım.`,
    actionLabel: 'Devam Et',
  };
}

export function HomeHub({
  activeProfile,
  authAccount = null,
  isAdmin = false,
  homeTab,
  onChangeTab,
  onUpdateAudioSettings,
  onOpenBadges,
  onOpenWallet,
  onOpenParent,
  onOpenAdmin,
  onOpenAudit,
  onEditProfile,
  onSignOutAccount,
  onOpenMatrixLevels,
  onOpenTestModule,
  onOpenWorkshopGame,
  onStartExam,
  onStartTabletSimulation,
  onStartMistakeReview,
  onStartAdventureNode,
  onClaimAdventureEgg,
  onClaimDailyGift,
  onClaimWeeklyGift,
  onEquipAvatar,
}) {
  const [avatarMotion, setAvatarMotion] = useState('welcome');
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const isMascotSpeaking = voiceState.isSpeaking;
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(() => {
    try {
      return sessionStorage.getItem(`bilsem_welcome_dismissed_${activeProfile.id}`) !== '1';
    } catch {
      return true;
    }
  });
  const [testGroup, setTestGroup] = useState('all');
  const [workshopGroup, setWorkshopGroup] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const previousStarsRef = useRef(activeProfile.stars);
  const { muted: helperMuted, toggleMute: toggleHelperMute } = useHelperAvatar();

  const rank = getRankInfo(activeProfile.stars);
  const badges = getProfileBadges(activeProfile);
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const dailyCount = activeProfile.dailyProgress?.count || 0;
  const dailyGoal = activeProfile.dailyGoal || 10;
  const dailyPct = Math.min(100, Math.round((dailyCount / dailyGoal) * 100));
  const mistakesCount = activeProfile.mistakes?.length || 0;
  const activeCouponsCount = (activeProfile.earnedCoupons || []).filter((c) => !c.redeemed).length;
  const flaggedCount = activeProfile.flaggedQuestions?.length || 0;
  const mascotName = getAvatarMeta(activeProfile.avatar).label;

  const recommended = useMemo(() => getRecommendedModule(activeProfile), [activeProfile]);

  const isGrade1 = Number(activeProfile.grade) === 1;
  const filteredTests = useMemo(() => {
    const readingDependent = new Set(['verbal_antonym', 'number_sequence']);
    const base =
      testGroup === 'all'
        ? TEST_MODULES
        : TEST_MODULES.filter((mod) => mod.group === testGroup);
    if (!isGrade1) return base;
    return [...base].sort((a, b) => {
      const aReading = readingDependent.has(a.id) ? 1 : 0;
      const bReading = readingDependent.has(b.id) ? 1 : 0;
      return aReading - bReading;
    });
  }, [testGroup, isGrade1]);

  const filteredWorkshops = useMemo(
    () =>
      workshopGroup === 'all'
        ? WORKSHOP_GAMES
        : WORKSHOP_GAMES.filter((game) => game.group === workshopGroup),
    [workshopGroup]
  );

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
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (activeProfile.stars > previousStarsRef.current) {
      setAvatarMotion('success');
      const timer = window.setTimeout(() => setAvatarMotion('idle'), 900);
      previousStarsRef.current = activeProfile.stars;
      return () => window.clearTimeout(timer);
    }
    previousStarsRef.current = activeProfile.stars;
  }, [activeProfile.stars]);

  useEffect(() => voiceService.subscribeState(setVoiceState), []);

  useEffect(() => () => voiceService.stop(), []);

  const studentFirstName = getStudentFirstName(activeProfile.name, activeProfile.firstName);
  const welcomeText = getWelcomeGreeting(studentFirstName);

  useEffect(() => {
    const canSpeak = !helperMuted && (activeProfile.speechEnabled ?? activeProfile.voiceEnabled ?? true);
    if (!showWelcomeBanner || !canSpeak) return;

    const key = `bilsem_cat_welcome_${activeProfile.id}`;
    if (sessionStorage.getItem(key) === 'shown') return;

    const timer = window.setTimeout(() => {
      sessionStorage.setItem(key, 'shown');
      setAvatarMotion('welcome');
      voiceService.speak(welcomeText, {
        tone: 'welcome',
        mascotEmoji: activeProfile.avatar,
        audioKey: activeProfile.avatar === '🦉' ? 'welcome_owl' : 'welcome_general',
      });
    }, 650);

    return () => window.clearTimeout(timer);
  }, [
    activeProfile.avatar,
    activeProfile.id,
    activeProfile.speechEnabled,
    activeProfile.voiceEnabled,
    helperMuted,
    showWelcomeBanner,
    welcomeText,
  ]);

  const dismissWelcome = () => {
    setShowWelcomeBanner(false);
    try {
      sessionStorage.setItem(`bilsem_welcome_dismissed_${activeProfile.id}`, '1');
    } catch {
      // sessionStorage kapalı olabilir
    }
  };

  const tabs = [
    { id: 'adventure', label: 'Macera', icon: Map },
    { id: 'tests', label: 'Testler', icon: BookOpen },
    { id: 'workshop', label: 'Atölye', icon: Gamepad2 },
    { id: 'exams', label: 'Denemeler', icon: ClipboardList },
  ];

  const openModule = (modId) => {
    if (onOpenTestModule) onOpenTestModule(modId);
    else onOpenMatrixLevels();
  };

  return (
    <div className="min-h-screen bg-[#f6f8fc] px-4 pt-4 pb-24 sm:p-6 sm:pb-12">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Sadeleştirilmiş Üst Profil Çubuğu (Çocuk odaklı + Veli menüsü ayrı) */}
        <header className="bg-white rounded-2xl px-4 py-3 border border-slate-200/90 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenWallet}
              title="Avatarını ve Hediyelerini Gör"
              aria-label="Avatar ve hediyeleri aç"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 flex items-center justify-center shrink-0 transition cursor-pointer"
            >
              <AnimatedAvatar
                emoji={activeProfile.avatar}
                motion={avatarMotion}
                size="sm"
                className="bg-indigo-50"
              />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                  {studentFirstName}
                </h1>
                <span className="text-xs font-semibold text-indigo-700 whitespace-nowrap">
                  · {getGradeLabel(activeProfile.grade)}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5 truncate tabular-nums">
                {rank.icon} {rank.name}
                {rank.next
                  ? ` · Sonraki rütbeye ${Math.max(0, rank.next - activeProfile.stars)} ⭐`
                  : ' · Zirvedesin'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 font-extrabold text-sm tabular-nums whitespace-nowrap"
              aria-label={`Toplam ${activeProfile.stars} yıldız`}
            >
              <Star size={16} className="fill-amber-400 text-amber-500" />
              {activeProfile.stars}
            </div>

            <button
              type="button"
              onClick={onOpenWallet}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm transition cursor-pointer whitespace-nowrap"
            >
              <Gift size={16} className="text-orange-500" />
              <span>Hediyeler</span>
              {activeCouponsCount > 0 && (
                <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                  ({activeCouponsCount})
                </span>
              )}
            </button>

            {isAdmin && typeof onOpenAdmin === 'function' && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-extrabold text-xs sm:text-sm shadow-xs transition cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck size={16} />
                <span className="hidden sm:inline">Yönetici Paneli</span>
                <span className="sm:hidden">Yönetici</span>
              </button>
            )}

            <AudioSettingsPopover
              profile={activeProfile}
              onUpdateSettings={onUpdateAudioSettings}
            />

            {typeof onSignOutAccount === 'function' && (
              <button
                type="button"
                onClick={onSignOutAccount}
                title="Çıkış Yap / Öğrenci Değiştir"
                aria-label="Çıkış Yap / Öğrenci Değiştir"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm transition cursor-pointer whitespace-nowrap"
              >
                <LogOut size={16} />
                <span className="hidden md:inline">Çıkış</span>
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Veli ve yönetim menüsü"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition cursor-pointer whitespace-nowrap"
              >
                <Menu size={16} />
                <span className="hidden sm:inline">Veli & Menü</span>
                {flaggedCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                    {flaggedCount}
                  </span>
                )}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-40 mt-2 w-60 p-2 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-1"
                >
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400">
                    Öğrenci & Ödüller
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenWallet();
                    }}
                    className="sm:hidden w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Gift size={16} className="text-orange-500" /> Hediyelerim
                    </span>
                    {activeCouponsCount > 0 && (
                      <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                        {activeCouponsCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenBadges();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Award size={16} className="text-purple-600" /> Rozetlerim
                    </span>
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      {unlockedCount}/{badges.length}
                    </span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400">
                    Veli & Yönetim
                  </div>
                  {isAdmin && typeof onOpenAdmin === 'function' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-sm font-extrabold text-indigo-800 cursor-pointer"
                    >
                      <ShieldCheck size={16} className="text-indigo-600" /> Yönetici Paneli
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenParent();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-indigo-50 text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <ShieldCheck size={16} className="text-indigo-600" /> Veli Paneli & Raporlar
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAudit();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Flag size={16} className="text-rose-500" /> Soru Denetim Merkezi
                    </span>
                    {flaggedCount > 0 && (
                      <span className="text-xs font-extrabold text-rose-600 tabular-nums">
                        {flaggedCount}
                      </span>
                    )}
                  </button>
                  {typeof onEditProfile === 'function' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onEditProfile();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-sm font-bold text-slate-700 cursor-pointer"
                    >
                      <UserRoundCog size={16} className="text-indigo-600" /> Profili Düzenle (Sınıf & Avatar)
                    </button>
                  )}

                  {typeof onSignOutAccount === 'function' && (
                    <>
                      <div className="my-1 border-t border-slate-100" />
                      {(authAccount?.accountLabel || authAccount?.displayName) && (
                        <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 truncate">
                          {authAccount.accountLabel || authAccount.displayName}
                        </div>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOutAccount();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-rose-50 text-sm font-bold text-rose-700 cursor-pointer"
                      >
                        <LogOut size={16} className="text-rose-600" /> Çıkış Yap / Öğrenci Değiştir
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Tüm Avatarlar İçin Kişiselleştirilmiş Yardımcı Maskot Karşılama Alanı */}
        {showWelcomeBanner && (
          <section className="relative bg-white border-2 border-indigo-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setAvatarMotion('welcome');
                voiceService.speak(welcomeText, {
                  force: true,
                  tone: 'welcome',
                  mascotEmoji: activeProfile.avatar,
                  audioKey: activeProfile.avatar === '🦉' ? 'welcome_owl' : 'welcome_general',
                });
              }}
              title="Karşılamayı dinle"
              aria-label="Karşılamayı dinle"
              className="relative shrink-0 rounded-2xl bg-indigo-50 p-1 border border-indigo-100 hover:bg-indigo-100/70 transition cursor-pointer"
            >
              <AnimatedAvatar
                emoji={activeProfile.avatar}
                motion={avatarMotion}
                mood={
                  isMascotSpeaking
                    ? 'talking'
                    : avatarMotion === 'success'
                      ? 'celebrating'
                      : 'idle'
                }
                speaking={isMascotSpeaking}
                size="md"
                className="bg-transparent"
              />
              {isMascotSpeaking && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 inline-flex items-end gap-0.5 rounded-lg bg-white border border-indigo-200 px-1.5 py-1 shadow-xs"
                >
                  <span className="voice-bar w-1 h-2.5 rounded-full bg-indigo-500" />
                  <span
                    className="voice-bar w-1 h-4 rounded-full bg-amber-500"
                    style={{ animationDelay: '0.14s' }}
                  />
                  <span
                    className="voice-bar w-1 h-3 rounded-full bg-emerald-500"
                    style={{ animationDelay: '0.28s' }}
                  />
                </span>
              )}
            </button>
            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-indigo-700">{mascotName}</span>
                <span className="text-xs font-semibold text-slate-400">
                  · {GRADE_RULES[activeProfile.grade].programLabel}
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug mt-1">
                “{welcomeText}”
              </p>
              <div className="mt-2.5 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMotion('welcome');
                    voiceService.speak(welcomeText, {
                      force: true,
                      tone: 'welcome',
                      mascotEmoji: activeProfile.avatar,
                      audioKey: activeProfile.avatar === '🦉' ? 'welcome_owl' : 'welcome_general',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                >
                  <Volume2 size={14} /> Sesli Dinle
                </button>
                {(voiceState.isSpeaking || voiceState.isLoading) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700">
                    Yapay Zeka Sesi: {voiceState.activeVoiceName}
                    {voiceState.isLoading ? '…' : ''}
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleHelperMute}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {helperMuted ? 'Sesi Aç' : 'Sesi Kapat'}
                </button>
                {recommended && (
                  <button
                    type="button"
                    onClick={() => openModule(recommended.module.id)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    <Compass size={14} /> Önerilen: {recommended.module.title} →
                  </button>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={dismissWelcome}
              className="absolute top-2.5 right-2.5 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Karşılama mesajını kapat"
            >
              <X size={16} />
            </button>
          </section>
        )}

        {/* Masaüstü 4 Sekmeli Ana Menü */}
        <nav
          aria-label="Ana bölümler"
          className="hidden sm:grid bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs grid-cols-4 gap-1.5"
        >
          {tabs.map((tab) => {
            const IconComp = tab.icon;
            const isActive = homeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? tab.id === 'adventure'
                      ? 'bg-lime-600 text-white shadow-xs'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <IconComp size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* SEKME 1: MACERA YOLU */}
        {homeTab === 'adventure' && (
          <AdventureMap
            profile={activeProfile}
            onStartNode={onStartAdventureNode}
            onClaimEgg={onClaimAdventureEgg}
            onClaimDailyGift={onClaimDailyGift}
            onClaimWeeklyGift={onClaimWeeklyGift}
            onEquipAvatar={onEquipAvatar}
            onStartMistakeReview={onStartMistakeReview}
          />
        )}

        {/* Günlük Hedef & Hata Kutusu / Sıradaki Deneme */}
        {homeTab !== 'adventure' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Target size={20} />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-slate-900 text-base">Günlük Hedef</h2>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Bugün <strong>{dailyCount} / {dailyGoal}</strong> soru çözüldü
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 text-orange-600 font-extrabold text-sm tabular-nums whitespace-nowrap">
                  <Flame size={16} className="fill-orange-400" />
                  {activeProfile.dayStreak || 0} gün
                </div>
              </div>

              <div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 mt-1.5 tabular-nums">
                  <span>
                    {dailyPct >= 100
                      ? 'Günlük hedef tamamlandı!'
                      : `Hedefe ${dailyGoal - dailyCount} soru kaldı`}
                  </span>
                  <span>%{dailyPct}</span>
                </div>
              </div>
            </div>

            {mistakesCount > 0 ? (
              <div className="bg-white border border-rose-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                    <RotateCcw size={20} />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-slate-900 text-base tabular-nums">
                      Hata Kutusu ({mistakesCount} Soru)
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Yanlış yaptığın soruları tekrar çözerek +10 ⭐ kazan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onStartMistakeReview}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  Hataları Tekrar Çöz <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="bg-indigo-600 rounded-2xl p-5 shadow-xs text-white flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-indigo-100">
                      Hata kutusu tertemiz · Sıradaki denemen hazır
                    </p>
                    <h2 className="text-lg font-extrabold mt-0.5">
                      {EXAM_SERIES[unlockedExamsCount - 1].title}
                    </h2>
                    <p className="text-indigo-100 text-xs mt-0.5 tabular-nums">
                      {EXAM_SERIES[unlockedExamsCount - 1].questionCount} soru ·{' '}
                      {EXAM_SERIES[unlockedExamsCount - 1].desc}
                    </p>
                  </div>
                  <Trophy size={28} className="text-amber-300 shrink-0" />
                </div>
                <button
                  type="button"
                  onClick={() => onStartExam(EXAM_SERIES[unlockedExamsCount - 1])}
                  className="w-full py-2.5 px-4 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play size={15} className="fill-indigo-700" />
                  Denemeyi Başlat
                </button>
              </div>
            )}
          </div>
        )}

        {/* SEKME 2: BİLSEM TESTLERİ */}
        {homeTab === 'tests' && (
          <div className="space-y-4">
            {/* Bugün Önerilen Çalışma Kartı */}
            {recommended && (
              <div className="bg-white rounded-2xl border border-indigo-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-xl ${recommended.module.colorBg} text-white text-2xl flex items-center justify-center shrink-0`}
                  >
                    {recommended.module.emoji}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-indigo-600">Bugün Önerilen Çalışma</p>
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {recommended.module.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">{recommended.reason}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openModule(recommended.module.id)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play size={15} className="fill-white" />
                  {recommended.actionLabel}
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  BİLSEM Konu Testleri
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {TEST_MODULES.length} bilişsel alan · {GRADE_RULES[activeProfile.grade].optionsCount} seçenekli düzen
                  {isGrade1 ? ' · Okumasız MEB görsel testleri öncelikli' : ''}
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Test alanı filtresi"
                className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
              >
                {TEST_MODULE_GROUPS.map((group) => {
                  const active = testGroup === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTestGroup(group.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {group.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTests.map((mod) => {
                const stat = activeProfile.stats?.[mod.id] || {
                  solved: 0,
                  correct: 0,
                  unlockedLevel: 1,
                };
                const acc = stat.solved > 0 ? Math.round((stat.correct / stat.solved) * 100) : null;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => openModule(mod.id)}
                    className={`bg-white p-5 rounded-2xl border ${mod.border} hover:shadow-md transition text-left cursor-pointer group flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div
                          className={`w-11 h-11 rounded-xl ${mod.colorBg} text-white text-xl flex items-center justify-center shrink-0`}
                        >
                          {mod.emoji}
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                            mod.badgeBg || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          Sv. {stat.unlockedLevel || 1}/5
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{mod.desc}</p>
                      {isGrade1 && (mod.id === 'verbal_antonym' || mod.id === 'number_sequence') && (
                        <span className="mt-2 inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/80 text-[11px] font-bold text-amber-800">
                          Sesli okuma destekli · 2–3. sınıf ağırlıklı
                        </span>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
                      <span>{stat.solved} soru çözüldü</span>
                      <span className={acc !== null && acc >= 80 ? 'text-emerald-700 font-bold' : 'text-slate-600 font-bold'}>
                        {acc !== null ? `%${acc} başarı` : 'Yeni'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKME 3: EĞLENCELİ ATÖLYE */}
        {homeTab === 'workshop' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Etkileşimli Zeka Atölyesi</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {WORKSHOP_GAMES.length} oyun · Boyayarak, dinleyerek ve kurgulayarak öğren.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Atölye oyun filtresi"
                className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
              >
                {WORKSHOP_GAME_GROUPS.map((group) => {
                  const active = workshopGroup === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setWorkshopGroup(group.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {group.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredWorkshops.map((game) => {
                const stat = activeProfile.stats?.[game.id] || { solved: 0, unlockedLevel: 1 };

                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => onOpenWorkshopGame && onOpenWorkshopGame(game.id)}
                    className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-orange-400 hover:shadow-md transition text-left flex items-center gap-4 cursor-pointer group"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${game.accent} text-2xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition`}
                    >
                      {game.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-slate-900 group-hover:text-orange-700 text-base truncate">
                          {game.title}
                        </h3>
                        <span className="text-xs font-bold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                          Sv. {stat.unlockedLevel || 1}/5
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{game.desc}</p>
                      <div className="text-xs font-bold text-orange-600 mt-2.5 flex items-center gap-1.5 tabular-nums">
                        <span>Oyna →</span>
                        {stat.solved > 0 && (
                          <span className="text-slate-400 font-semibold">
                            · {stat.solved} bulmaca çözüldü
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKME 4: DENEMELER & UZMANLIK */}
        {homeTab === 'exams' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-violet-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                  <Tablet size={22} />
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
                    Tablet Sınav Simülasyonu
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    11 bilişsel alanda <strong>4 adımlı MEB Alışma Ekranı</strong>, 30/40/60/70 soru seçenekleri ve <strong>Saf MEB Görsel Modu</strong> ile gerçek tablet sınavı provası.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onStartTabletSimulation}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play size={15} className="fill-white" /> Simülasyonu Aç
              </button>
            </section>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">BİLSEM Deneme Serisi</h2>
                  <p className="text-xs text-slate-500">
                    Her denemeyi tamamladığında bir sonraki denemenin kilidi otomatik açılır.
                  </p>
                </div>
                <span className="text-xs font-bold text-indigo-700 tabular-nums whitespace-nowrap">
                  {completedExamsCount} / {EXAM_SERIES.length} tamamlandı
                </span>
              </div>

              <div className="space-y-2.5">
                {EXAM_SERIES.map((exam) => {
                  const isUnlocked = exam.number <= unlockedExamsCount;
                  const isCompleted = completedExamNumbers.has(exam.number);

                  return (
                    <div
                      key={exam.number}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition ${
                        isUnlocked
                          ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
                          : 'bg-slate-100/80 border-slate-200 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-700'
                              : isUnlocked
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {exam.number}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                              {exam.title}
                            </h3>
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-bold">
                                <CheckCircle2 size={13} /> Çözüldü
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {isUnlocked
                              ? `${exam.questionCount} soru · ${exam.desc}`
                              : `${exam.number - 1}. Deneme tamamlanınca açılır`}
                          </p>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => onStartExam(exam)}
                          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer whitespace-nowrap"
                        >
                          <Play size={15} className="fill-white" />
                          <span className="hidden sm:inline">
                            {isCompleted ? 'Tekrar Çöz' : 'Başlat'}
                          </span>
                        </button>
                      ) : (
                        <div
                          className="w-10 h-10 rounded-xl bg-slate-200 text-slate-500 flex items-center justify-center shrink-0"
                          aria-label="Kilitli"
                        >
                          <Lock size={16} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Uzmanlık İlerlemesi</h2>
                  <p className="text-xs text-slate-500">
                    Her kategoride soru çözdükçe 10, 30, 60 ve 100 soruluk aşamalar açılır.
                  </p>
                </div>
                <span className="text-xs font-bold text-teal-700 tabular-nums whitespace-nowrap">
                  Toplam {totalSolvedAll} soru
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
                      className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${track.color} text-xl flex items-center justify-center shrink-0 text-white`}
                        >
                          {track.emoji}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug">
                            {track.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">{track.desc}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                          <span className="text-indigo-700">
                            {progress.completed
                              ? `Usta: ${track.stageTitle}`
                              : `${progress.stage}. Aşama · ${track.stageTitle}`}
                          </span>
                          <span className="text-slate-700">
                            {progress.current} / {progress.target}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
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

      {/* Mobilde Sabit Alt Gezinme Çubuğu (Kompakt, yüksek dokunma hedefli) */}
      <nav
        aria-label="Mobil ana menü"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 grid grid-cols-4 gap-1 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          const isActive = homeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`py-1.5 rounded-xl font-bold text-[11px] flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                isActive
                  ? tab.id === 'adventure'
                    ? 'bg-lime-50 text-lime-700'
                    : 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-500'
              }`}
            >
              <IconComp size={19} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}