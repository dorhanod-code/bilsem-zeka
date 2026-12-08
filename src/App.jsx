import { lazy, Suspense, useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  Star,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
  Award,
  Timer,
  Play,
  X,
  EyeOff,
  RotateCcw,
  Gift,
  Crown,
  Flame,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { GRADE_RULES, getGradeLabel } from './config/gradeRules';
import { getAvatarMeta } from './config/avatars';
import { DAILY_GIFT_AVATAR, getRewardForStep } from './config/rewards';
import {
  ENDLESS_GALAXY_NODE,
  GRADE_1_READING_HEAVY_CATEGORIES,
  WEEKLY_CHEST_REWARD,
  computeBlendedAdventureDifficulty,
  evaluateAdventureOutcome,
  getEligibleAdventureCategories,
  getNextAdventureNode,
  getWeeklyChestState,
  getZoneForNode,
} from './config/adventureConfig';
import { storageService, getProfileBadges } from './services/storageService';
import { voiceService } from './services/voiceService';
import { soundService } from './services/soundService';
import { createAdaptiveCategoryPlan, getAdaptiveDifficulty } from './services/adaptiveLearning';
import { TEST_MODULES } from './config/catalog';
import {
  getMatrixLevelInfo,
  generateMatrixTour,
  generateMiniExamQuestions,
} from './engines/matrixEngine';
import { generateCipherTour } from './engines/cipherEngine';
import { generatePartWholeTour } from './engines/partWholeEngine';
import { makeLogicQuestion } from './engines/logicEngine';
import { ShapeSvg } from './components/ShapeSvg';
import { CipherSymbolStrip, CipherText, cipherTextForSpeech } from './components/CipherSymbol';
import { CipherQuestionBoard } from './components/CipherQuestionBoard';
import { PartWholeQuestionVisual } from './components/PartWholeQuestionVisual';
import { VisualAnswer, VisualQuestionBoard } from './components/VisualQuestionBoard';
import { VisualRuleCue } from './components/VisualRuleCue';
import { AnimatedAvatar } from './components/AnimatedAvatar';
import { ParentModal } from './components/ParentModal';
import { HomeHub } from './components/HomeHub';
import { AuthGate } from './components/AuthGate';
import { RewardWalletModal } from './components/RewardWalletModal';
import { ChestRevealModal } from './components/ChestRevealModal';
import { AuditCenterModal } from './components/AuditCenterModal';
import { FlagQuestionButton } from './components/FlagQuestionButton';
import { useEscapeKey } from './hooks/useEscapeKey';
import { useDialogFocus } from './hooks/useDialogFocus';
import { useGameKeyboard } from './hooks/useGameKeyboard';
import { GameHeader } from './components/GameHeader';
import SpeedModeToggle from './components/SpeedModeToggle';
import { MemoryCountdownBar } from './components/MemoryCountdownBar';
import { StudentOnboarding, StudentProfileModal } from './components/StudentProfileSetup';
import {
  HelperAvatarProvider,
  useHelperAvatar,
  useHelperAvatarSession,
} from './context/HelperAvatarContext';
import { HelperAvatarDock } from './components/HelperAvatar';
import { buildGuidingHint } from './config/pedagogicalHelper';
import { getStudentFirstName } from './utils/formatStudentName';
import { isAdminAccount } from './config/admin';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((module) => ({ default: module.AdminPanel }))
);

const SymmetryGame = lazy(() =>
  import('./components/SymmetryGame').then((module) => ({ default: module.SymmetryGame }))
);
const CipherGame = lazy(() =>
  import('./components/CipherGame').then((module) => ({ default: module.CipherGame }))
);
const LogicGame = lazy(() =>
  import('./components/LogicGame').then((module) => ({ default: module.LogicGame }))
);
const WorkshopGame = lazy(() =>
  import('./components/WorkshopGame').then((module) => ({ default: module.WorkshopGame }))
);
const PartWholeGame = lazy(() =>
  import('./components/PartWholeGame').then((module) => ({ default: module.PartWholeGame }))
);
const TabletSimulation = lazy(() =>
  import('./components/TabletSimulation').then((module) => ({ default: module.TabletSimulation }))
);

const TOUR_LENGTH = 10;
const EXAM_LENGTH = 10;

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildNextAdventureDaily(profile) {
  const today = getTodayKey();
  const prev =
    profile.adventureDaily?.date === today
      ? profile.adventureDaily
      : { date: today, count: 0, giftClaimed: false };
  return {
    ...prev,
    count: (prev.count || 0) + 1,
  };
}

const SPACED_REVIEW_ELIGIBLE = new Set([
  'matrix',
  'analogy',
  'visual_classification',
  'visual_attention',
  'cipher',
  'part_whole',
  'spatial',
  'shadow_reflection',
  'story_order',
  'figure_ground',
  'number_sequence',
  'verbal_antonym',
]);

function buildAdventureBatch(profile, node) {
  const count = node.questionCount || 5;
  const activeCategories = TEST_MODULES.filter((module) => module.active).map((module) => module.id);
  const eligible = getEligibleAdventureCategories(
    profile.grade,
    node.focusCategories,
    activeCategories
  );
  const questions = [];

  // Aralıklı tekrar: Hata Kutusundaki uygun sorulardan en fazla 1 tanesini otomatik olarak tura karıştır
  // (1. sınıfta okuma gerektiren kategoriler aralıklı tekrara da alınmaz)
  const reviewableMistakes = (profile.mistakes || []).filter(
    (entry) =>
      entry?.question &&
      SPACED_REVIEW_ELIGIBLE.has(entry.question.category) &&
      (profile.grade !== 1 || !GRADE_1_READING_HEAVY_CATEGORIES.has(entry.question.category)) &&
      Array.isArray(entry.question.options) &&
      entry.question.options.length > 0 &&
      entry.question.correctOptionId
  );
  if (reviewableMistakes.length > 0 && count >= 4) {
    const oldestFirst = [...reviewableMistakes].reverse();
    const chosen = oldestFirst[0];
    questions.push({
      ...chosen.question,
      id: `${chosen.question.id}_sr_${Date.now()}`,
      spacedReview: true,
      mistakeRecordId: chosen.id,
    });
  }

  const remainingCount = Math.max(0, count - questions.length);
  // Durağın temasına uygun focus kategorileri önceliklendir (%60+ odak, kalan uyarlanabilir)
  const focusQuota =
    eligible.primary.length > 0 && eligible.fallback.length > 0
      ? Math.min(remainingCount, Math.max(2, Math.ceil(remainingCount * 0.6)))
      : remainingCount;
  const primaryPlan = createAdaptiveCategoryPlan(profile, eligible.primary, focusQuota);
  const extraCount = Math.max(0, remainingCount - primaryPlan.length);
  const extraPlan =
    extraCount > 0
      ? createAdaptiveCategoryPlan(
          profile,
          eligible.fallback.length > 0 ? eligible.fallback : eligible.all,
          extraCount
        )
      : [];
  const plan = [...primaryPlan, ...extraPlan];

  plan.forEach((category) => {
    questions.push(generateAdventureQuestion(profile, category, questions, node.level || 1));
  });
  return questions;
}

function getAdventureDifficulty(profile, category, nodeLevel = 1) {
  return computeBlendedAdventureDifficulty(nodeLevel, getAdaptiveDifficulty(profile, category));
}

function getQuestionSignature(question) {
  return JSON.stringify([
    question.category,
    question.promptText,
    question.visualData,
    question.legend,
    question.target,
    question.questionData,
    question.options,
  ]);
}

function generateAdventureQuestion(profile, category, existingQuestions = [], nodeLevel = 1) {
  const difficulty = getAdventureDifficulty(profile, category, nodeLevel);
  const generate = (attempt = 0) => {
    if (category === 'cipher') return generateCipherTour(profile.grade, difficulty, 1)[0];
    if (category === 'part_whole') {
      return generatePartWholeTour(profile.grade, difficulty, 1)[0];
    }
    if (category === 'matrix') return generateMatrixTour(profile.grade, difficulty, 1)[0];
    return makeLogicQuestion(
      category,
      profile.grade,
      existingQuestions.length + attempt,
      difficulty,
      Math.random,
      { visualOnly: profile.grade === 1 }
    );
  };

  const signatures = new Set(existingQuestions.map(getQuestionSignature));
  let question = generate();
  for (let attempt = 1; attempt <= 6 && signatures.has(getQuestionSignature(question)); attempt += 1) {
    question = generate(attempt);
  }

  return {
    ...question,
    id: `${question.id}_adaptive_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    difficulty,
    adaptive: true,
  };
}

function buildExamBatch(grade, count) {
  const questions = [];
  const matrixCount = Math.max(2, Math.round(count * 0.24));
  const cipherCount = Math.max(1, Math.round(count * 0.16));
  const partWholeCount = Math.max(1, Math.round(count * 0.14));
  const remaining = Math.max(0, count - matrixCount - cipherCount - partWholeCount);
  const extraCategories = [
    'visual_classification',
    'visual_attention',
    'analogy',
    'spatial',
    'shadow_reflection',
    'story_order',
    'figure_ground',
    'number_sequence',
  ];

  for (let chunkStart = 0; chunkStart < matrixCount; chunkStart += 10) {
    const chunk = Math.min(10, matrixCount - chunkStart);
    questions.push(...generateMiniExamQuestions(grade, chunk));
  }

  let cipherGenerated = 0;
  for (let level = 1; level <= 5 && cipherGenerated < cipherCount; level += 1) {
    const levelCount = Math.min(
      Math.ceil(cipherCount / 5),
      cipherCount - cipherGenerated
    );
    questions.push(...generateCipherTour(grade, level, levelCount));
    cipherGenerated += levelCount;
  }

  if (partWholeCount > 0) {
    let generated = 0;
    for (let level = 1; level <= 5 && generated < partWholeCount; level += 1) {
      const levelCount = Math.min(Math.ceil(partWholeCount / 5), partWholeCount - generated);
      questions.push(...generatePartWholeTour(grade, level, levelCount));
      generated += levelCount;
    }
  }

  for (let idx = 0; idx < remaining; idx += 1) {
    const category = extraCategories[idx % extraCategories.length];
    const level = Math.min(5, Math.floor((idx * 5) / Math.max(1, remaining)) + 1);
    questions.push(makeLogicQuestion(category, grade, idx + 1, level));
  }

  return questions
    .slice(0, count)
    .sort((a, b) => (a.difficulty || a.level || 1) - (b.difficulty || b.level || 1));
}

function QuestionBoard({ visualData, accent = 'indigo', compact = false, blankMark = true }) {
  const blankBorder =
    accent === 'rose'
      ? 'border-dashed border-rose-400 bg-rose-50/70'
      : 'border-dashed border-indigo-400 bg-indigo-50/70';
  const blankText = accent === 'rose' ? 'text-rose-500' : 'text-indigo-500';
  const boardPadding = compact ? 'p-1 rounded-xl' : 'p-3 sm:p-6 rounded-2xl sm:rounded-3xl';
  const cellSize = compact
    ? 'w-9 h-9 rounded-lg'
    : 'w-16 h-16 sm:w-24 sm:h-24 rounded-xl sm:rounded-2xl [&>svg]:w-12 [&>svg]:h-12 sm:[&>svg]:w-16 sm:[&>svg]:h-16';

  if (
    visualData?.relationStyle === 'analogy' ||
    visualData?.relationStyle === 'story' ||
    visualData?.layout === 'single' ||
    visualData?.layout === 'attention_search' ||
    visualData?.layout === 'memory_change' ||
    visualData?.mirrorAxis ||
    visualData?.kind
  ) {
    return (
      <div className={`bg-white ${boardPadding} shadow-sm border border-slate-200 flex justify-center`}>
        <VisualQuestionBoard visualData={visualData} size={compact ? 80 : 210} compact={compact} blankMark={blankMark} />
      </div>
    );
  }

  if (visualData?.layout === 'sequence') {
    const seq = visualData.sequence || [];
    return (
      <div className={`bg-white ${boardPadding} shadow-sm border border-slate-200 flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-1.5 sm:gap-3'}`}>
        {seq.map((cell, idx) => (
          <div key={idx} className="flex items-center gap-1.5 sm:gap-3">
            <div
              className={`${cellSize} border-2 flex items-center justify-center ${
                cell === null ? blankBorder : 'border-slate-200 bg-slate-50'
              }`}
            >
              {cell ? (
                <ShapeSvg {...cell} size={compact ? 24 : 60} />
              ) : (
                blankMark && <span className={`text-xl sm:text-4xl font-black ${blankText}`}>?</span>
              )}
            </div>
            {idx < seq.length - 1 && (
              <ArrowRight size={16} className="text-slate-300 shrink-0 hidden sm:block" />
            )}
          </div>
        ))}
      </div>
    );
  }

  const { gridSize = 3, grid = [] } = visualData || {};
  return (
    <div className={`bg-white ${boardPadding} shadow-sm border border-slate-200 flex justify-center`}>
      <div
        className={`grid ${compact ? 'gap-0.5' : 'gap-2 sm:gap-3'}`}
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell, idx) => (
          <div
            key={idx}
            className={`${cellSize} border-2 flex items-center justify-center ${
              cell === null
                ? blankMark ? blankBorder : 'border-slate-100 bg-white'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            {cell ? (
              <ShapeSvg {...cell} size={compact ? 26 : gridSize === 2 ? 74 : 64} />
            ) : (
              blankMark && <span className={`text-xl sm:text-4xl font-black ${blankText}`}>?</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AppScreenHelperBridge({ config }) {
  useHelperAvatarSession(config);
  return null;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authAccount, setAuthAccount] = useState(() => storageService.getCloudAccount());
  const [cloudLoading, setCloudLoading] = useState(true);
  const [activeProfile, setActiveProfile] = useState(() => storageService.getActiveProfile());

  const refreshProfiles = useCallback(() => {
    setActiveProfile(storageService.getActiveProfile());
  }, []);

  useEffect(() => {
    const unsubscribe = storageService.subscribeCloud(
      () => {
        refreshProfiles();
      },
      undefined,
      {
        onAuthState: ({ authReady: ready, account }) => {
          setAuthAccount(account);
          setAuthReady(ready);
        },
        onLoadingChange: (loading) => {
          setCloudLoading(loading);
        },
      }
    );
    return () => unsubscribe && unsubscribe();
  }, [refreshProfiles]);

  const handleSignOutAccount = useCallback(async () => {
    voiceService.stop();
    await storageService.signOutAccount();
    setAuthAccount(null);
    setActiveProfile(null);
  }, []);

  const handleSetSpeechEnabled = useCallback(
    (enabled) => {
      const latest = storageService.getActiveProfile();
      if (!latest) return;
      storageService.updateProfileSettings(latest.id, {
        speechEnabled: enabled,
        voiceEnabled: enabled,
        sfxEnabled: enabled,
      });
      refreshProfiles();
    },
    [refreshProfiles]
  );

  if (!authReady || (authAccount && cloudLoading)) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#fdfaf4] via-[#f7f9fd] to-[#eef2ff] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white border border-slate-200/90 rounded-3xl shadow-sm px-7 py-6 max-w-sm w-full space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Loader2 size={26} className="animate-spin" />
          </div>
          <h1 className="text-lg font-black text-slate-900">
            {authAccount ? 'İlerlemen buluttan yükleniyor…' : 'Hesap durumu kontrol ediliyor…'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Yıldızların, seviyelerin ve Hata Kutun hazırlanıyor.
          </p>
        </div>
      </div>
    );
  }

  if (!authAccount) {
    return (
      <AuthGate
        onAuthenticated={() => {
          setAuthAccount(storageService.getCloudAccount());
          refreshProfiles();
        }}
      />
    );
  }

  return (
    <HelperAvatarProvider
      activeProfile={activeProfile}
      onSetSpeechEnabled={handleSetSpeechEnabled}
    >
      <AppContent
        key={authAccount.uid}
        authAccount={authAccount}
        activeProfile={activeProfile}
        setActiveProfile={setActiveProfile}
        refreshProfiles={refreshProfiles}
        onSignOutAccount={handleSignOutAccount}
      />
      <HelperAvatarDock />
    </HelperAvatarProvider>
  );
}

function AppContent({
  authAccount,
  activeProfile,
  setActiveProfile,
  refreshProfiles,
  onSignOutAccount,
}) {
  const isAdmin = isAdminAccount(authAccount);
  const [screen, setScreen] = useState(() => (isAdmin && !activeProfile ? 'admin' : 'home'));
  const [homeTab, setHomeTab] = useState('adventure');
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  // Modallar
  const [showBadges, setShowBadges] = useState(false);
  const badgesDialogRef = useRef(null);
  useEscapeKey(() => setShowBadges(false), showBadges);
  useDialogFocus(badgesDialogRef, showBadges);
  const [showWallet, setShowWallet] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [finalChestReward, setFinalChestReward] = useState(null);
  const [nextStepChestModal, setNextStepChestModal] = useState(null);

  // Matris & Macera Turu durumu
  const [activeAdventureNode, setActiveAdventureNode] = useState(null);
  const [adventureDiscovery, setAdventureDiscovery] = useState(null);
  const [comboBanner, setComboBanner] = useState(null);
  const [tourLevel, setTourLevel] = useState(1);
  const [tourQuestions, setTourQuestions] = useState([]);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourSelectedId, setTourSelectedId] = useState(null);
  const [tourCorrect, setTourCorrect] = useState(0);
  const [tourStreak, setTourStreak] = useState(0);
  const [tourTimeMs, setTourTimeMs] = useState(0);
  const [tourResult, setTourResult] = useState(null);
  const [tourCategoryResults, setTourCategoryResults] = useState({});
  const [memoryPreview, setMemoryPreview] = useState({ key: null, hidden: true });
  const [matrixSpeedMode, setMatrixSpeedMode] = useState(false);
  const [matrixTimeLeft, setMatrixTimeLeft] = useState(45);
  const questionStartRef = useRef(0);
  const handleTourAnswerRef = useRef(null);
  const comboTimerRef = useRef(null);

  // Deneme Sınavı durumu
  const [activeExamMeta, setActiveExamMeta] = useState({
    number: 1,
    title: '1. Deneme',
    questionCount: EXAM_LENGTH,
  });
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
  const activeTourQuestion = tourQuestions[tourIndex];
  const activeMemoryQuestion =
    screen === 'practice_matrix'
      ? activeTourQuestion
      : screen === 'review_mistakes'
      ? mistakeQueue[mistakeIdx]?.question
      : null;
  const memoryPreviewKey =
    activeMemoryQuestion?.category === 'memory'
      ? `${screen}:${activeMemoryQuestion.id}`
      : null;
  const memoryPreviewDurationMs =
    (activeMemoryQuestion?.questionData?.previewDurationSec || 5) * 1000;

  const submitExamAnswer = useCallback((optId) => {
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
      const summary = storageService.recordExamResult(activeProfile.id, {
        results: nextResults,
        examNumber: activeExamMeta.number,
        examTitle: activeExamMeta.title,
      });
      setExamResults(nextResults);
      setExamSummary(summary);
      refreshProfiles();
      if (activeProfile.voiceEnabled) soundService.playFanfare();
      setScreen('exam_result');
      window.setTimeout(() => {
        announceSummary({
          areaTitle: activeExamMeta.title || 'BİLSEM Deneme Sınavı',
          category: 'exam',
          correct: summary.correct,
          total: summary.total,
          studentName: activeProfile.name,
        });
      }, 450);
    }
  }, [
    activeExamMeta,
    activeProfile,
    announceSummary,
    examIndex,
    examQuestions,
    examResults,
    refreshProfiles,
  ]);

  // Bulut senkronizasyonu üst App bileşeninde yönetilir (auth + Firestore-first hydration)

  useEffect(() => {
    if (!activeProfile) return;
    const sfxEnabled = activeProfile.sfxEnabled ?? activeProfile.voiceEnabled ?? true;
    const speechEnabled = activeProfile.speechEnabled ?? activeProfile.voiceEnabled ?? true;
    const vol = typeof activeProfile.soundVolume === 'number' ? activeProfile.soundVolume : 0.7;
    soundService.configure({ enabled: sfxEnabled, volume: vol });
    voiceService.configure({
      enabled: speechEnabled,
      rate: activeProfile.speechRate || 'normal',
      volume: Math.min(1, vol + 0.15),
      voiceProfileId: activeProfile.voiceProfileId,
      deviceVoiceName: activeProfile.deviceVoiceName || '',
      grade: activeProfile.grade,
    });
  }, [activeProfile]);

  useEffect(() => {
    if (!memoryPreviewKey) return undefined;
    const timer = window.setTimeout(() => {
      setMemoryPreview({ key: memoryPreviewKey, hidden: true });
      soundService.playMemoryHide();
    }, memoryPreviewDurationMs);
    return () => window.clearTimeout(timer);
  }, [memoryPreviewKey, memoryPreviewDurationMs]);

  useEffect(() => {
    return () => voiceService.stop();
  }, [screen]);

  // Deneme geri sayım zamanlayıcısı (son 5 saniyede yumuşak tik uyarısı)
  useEffect(() => {
    if (screen !== 'exam_running') return undefined;
    if (examTimeLeft <= 0) {
      submitExamAnswer(null);
      return undefined;
    }
    if (examTimeLeft <= 5) {
      soundService.playTick();
    }
    const timer = setInterval(() => {
      setExamTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, examTimeLeft, examIndex, submitExamAnswer]);

  const handleToggleVoice = () => {
    if (!activeProfile) return;
    const nextVal = !activeProfile.voiceEnabled;
    const vol = activeProfile.soundVolume ?? 0.7;
    soundService.configure({ enabled: nextVal, volume: vol });
    voiceService.configure({ enabled: nextVal, rate: activeProfile.speechRate || 'normal', volume: Math.min(1, vol + 0.15) });
    if (!nextVal) {
      voiceService.stop();
    } else {
      soundService.playClick();
    }
    storageService.updateProfileSettings(activeProfile.id, {
      voiceEnabled: nextVal,
      sfxEnabled: nextVal,
      speechEnabled: nextVal,
    });
    refreshProfiles();
  };

  const handleUpdateAudioSettings = (patch) => {
    if (!activeProfile) return;
    storageService.updateProfileSettings(activeProfile.id, patch);
    refreshProfiles();
  };

  const handleCreateProfile = ({ name, firstName, lastName, grade, avatar, voiceProfileId }) => {
    if (!name?.trim()) return { error: 'Lütfen öğrencinin adını ve soyadını yaz.' };
    let created;
    try {
      created = storageService.createProfile({
        name,
        firstName,
        lastName,
        grade,
        avatar,
        voiceProfileId,
      });
    } catch (error) {
      return { error: error.message || 'Profil oluşturulamadı.' };
    }
    soundService.playClick();
    refreshProfiles();
    setActiveProfile(created);
    setScreen('home');
    if (created.voiceEnabled) {
      const mascot = getAvatarMeta(created.avatar);
      const spokenFirstName = getStudentFirstName(created.name, created.firstName);
      sessionStorage.setItem(`bilsem_cat_welcome_${created.id}`, 'shown');
      window.setTimeout(() => {
        voiceService.speak(
          `Merhaba ${spokenFirstName}! Ben ${mascot.label}. Matris, şifreleme, parça bütün ve eğlenceli oyunlarla bugün zekânı geliştirebilirsin.`,
          {
            voiceProfileId: created.voiceProfileId,
            grade: created.grade,
            tone: 'welcome',
            mascotEmoji: created.avatar,
            audioKey: created.avatar === '🦉' ? 'welcome_owl' : 'welcome_general',
          }
        );
      }, 700);
    }
    return { ok: true };
  };

  const handleUpdateStudentProfile = (updates) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest || !updates) return;
    storageService.updateProfileSettings(latest.id, updates);
    refreshProfiles();
  };

  // --- AVATAR VE KUPON YÖNETİMİ ---
  const handleEquipAvatar = (emoji) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;
    if (latest.voiceEnabled) soundService.playClick();
    storageService.updateProfileSettings(latest.id, { avatar: emoji });
    refreshProfiles();
  };

  const handleRedeemCoupon = (couponId) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;
    const updatedCoupons = (latest.earnedCoupons || []).map((c) =>
      c.id === couponId
        ? { ...c, redeemed: true, redeemedAt: new Date().toLocaleDateString('tr-TR') }
        : c
    );
    storageService.updateProfileSettings(latest.id, { earnedCoupons: updatedCoupons });
    refreshProfiles();
  };

  const handleSaveCustomCoupons = (customCoupons) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;
    storageService.updateProfileSettings(latest.id, { customCoupons });
    refreshProfiles();
  };

  // --- MACERA YOLU GÖREVLERİ VE SANDIK ÖDÜLLERİ ---
  const speakAdventureStory = (text, profile) => {
    if (!text) return;
    const targetProfile = profile || activeProfile;
    voiceService.speak(text, {
      voiceProfileId: targetProfile?.voiceProfileId,
      grade: targetProfile?.grade,
      mascotEmoji: targetProfile?.avatar,
      force: true,
    });
  };

  const startAdventureNode = (node) => {
    if (!activeProfile || !node) return;
    voiceService.stop();
    if (activeProfile.voiceEnabled) soundService.playClick();

    const isWorkshop = node.type === 'workshop';
    const list = isWorkshop ? [] : buildAdventureBatch(activeProfile, node);
    const firstCategory = isWorkshop ? node.workshopGameId : list[0]?.category || 'matrix';
    const module = TEST_MODULES.find((item) => item.id === firstCategory);
    const zone = getZoneForNode(node);

    const workshopMeta = {
      symmetry: ['🪞', 'Simetri Atölyesi', 'Ayna çizgisinin diğer yanını aynı renklerle tamamla.'],
      constellation: ['✨', 'Takımyıldız Atölyesi', 'Yanan yıldızların sırasını aklında tut ve aynı sırayla dokun.'],
      balance_scale: ['⚖️', 'Denge Terazisi Atölyesi', 'Teraziyi eşitleyen doğru ağırlığı seç.'],
    };

    const hints = {
      matrix: ['Örüntü İpucu', 'Şekil, renk, yön veya adette hangi kural değişiyor? Bir adım ilerle.'],
      cipher: ['Şifre İpucu', 'Önce sembolleri eşleştir, sonra hedef dizideki sıra ve yerleri kontrol et.'],
      part_whole: ['Parça-Bütün İpucu', 'Parçaları birleştir; eksik veya ortak dilimi kurala göre incele.'],
      analogy: ['Benzeşim İpucu', 'İlk iki şekil arasındaki ilişkiyi bul ve aynı kuralı diğer çifte uygula.'],
      memory: ['Bellek İpucu', 'Kısa süre gösterilen görseli dikkatle incele; gizlenince hatırladığını seç.'],
      spatial: ['Uzamsal İpucu', 'Görünmeyen alt küpleri de say; üstten ve yandan bakışları karşılaştır.'],
      shadow_reflection: ['Yansıma İpucu', 'Ayna eksenini belirle; yansımada yönlerin nasıl döndüğüne bak.'],
      story_order: ['Olay Sıralama İpucu', 'Önce ne başladı, sonra ne oldu? Resimlerdeki zaman akışını takip et.'],
      figure_ground: ['Şekil–Zemin İpucu', 'Üst üste çizilmiş dış hatları takip edip gizli şekli yakala.'],
      number_sequence: ['Sayı Dizisi İpucu', 'Ardışık sayılar arasındaki artış veya azalış farkını kontrol et.'],
      verbal_antonym: ['Sözel İpucu', 'Kelimeler arasındaki yakın, zıt veya kategori ilişkisini bul.'],
      visual_classification: ['Sınıflandırma İpucu', 'Çoğu seçenekte ortak olan özelliği bul; tek bozanı seç.'],
      visual_attention: ['Görsel Dikkat İpucu', 'Tabloyu satır satır tara; hedef şeklin rengini ve yönünü birlikte kontrol et.'],
    };

    const wInfo = workshopMeta[node.workshopGameId];
    const [hintTitle, hintText] = isWorkshop && wInfo
      ? [wInfo[1], wInfo[2]]
      : hints[firstCategory] || [
          `${module?.title || 'Beceri'} İpucu`,
          'Soruyu dikkatle incele ve seçenekleri verilen kurala göre karşılaştır.',
        ];

    const storyLine =
      node.storyLine ||
      `Hazır mısın? ${zone.name} içindeki ${node.title} görevini birlikte çözelim!`;

    setActiveAdventureNode(node);
    setComboBanner(null);
    setAdventureDiscovery({
      node,
      zone,
      isWorkshop,
      category: firstCategory,
      emoji: isWorkshop && wInfo ? wInfo[0] : module?.emoji || zone.emoji || '🧩',
      title: node.title || hintTitle,
      hintTitle,
      text: hintText,
      storyLine,
    });
    setTourLevel(node.level || 1);
    setTourQuestions(list);
    setTourIndex(0);
    setTourSelectedId(null);
    setTourCorrect(0);
    setTourStreak(0);
    setTourCategoryResults({});
    setTourTimeMs(0);
    setTourResult(null);
    setScreen('adventure_discovery');

    if (activeProfile.speechEnabled ?? activeProfile.voiceEnabled) {
      window.setTimeout(() => {
        speakAdventureStory(storyLine, activeProfile);
      }, 260);
    }
  };

  // Soru seslendirmesi merkezi HelperAvatarContext tarafından yönetilir.

  const grantStepChestReward = (step, advanceMap = true) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;

    const claimedSteps = Array.isArray(latest.adventureClaimedSteps)
      ? latest.adventureClaimedSteps
      : [];
    if (claimedSteps.includes(step)) {
      if (advanceMap && (latest.adventureStep || 1) <= step) {
        storageService.updateProfileSettings(latest.id, {
          adventureStep: step + 1,
        });
        refreshProfiles();
      }
      return;
    }

    const reward = getRewardForStep(latest, step);
    const prevAvatars = Array.isArray(latest.unlockedAvatars) ? latest.unlockedAvatars : [];
    const nextAvatars =
      reward.avatar && !prevAvatars.includes(reward.avatar.emoji)
        ? [...prevAvatars, reward.avatar.emoji]
        : prevAvatars;

    const prevCoupons = Array.isArray(latest.earnedCoupons) ? latest.earnedCoupons : [];
    const nextCoupons = reward.coupon
      ? [
          {
            id: `cpn_${step}_${Date.now()}`,
            step,
            emoji: reward.coupon.emoji,
            title: reward.coupon.title,
            desc: reward.coupon.desc,
            earnedAt: new Date().toLocaleDateString('tr-TR'),
            redeemed: false,
          },
          ...prevCoupons,
        ]
      : prevCoupons;

    const updates = {
      stars: (latest.stars || 0) + (reward.stars || 40),
      adventureClaimedSteps: [...claimedSteps, step],
      unlockedAvatars: nextAvatars,
      earnedCoupons: nextCoupons,
    };

    if (advanceMap) {
      updates.adventureStep = Math.max(latest.adventureStep || 1, step + 1);
      updates.adventureDaily = buildNextAdventureDaily(latest);
    }

    storageService.updateProfileSettings(latest.id, updates);
    refreshProfiles();
    if (latest.voiceEnabled) soundService.playFanfare();
  };

  const handleClaimAdventureEgg = (node) => {
    grantStepChestReward(node.step, true);
  };

  const handleClaimDailyGift = () => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;

    const today = getTodayKey();
    const daily =
      latest.adventureDaily?.date === today
        ? latest.adventureDaily
        : { date: today, count: 0, giftClaimed: false };

    if ((daily.count || 0) < 3 || daily.giftClaimed) return;

    const prevAvatars = Array.isArray(latest.unlockedAvatars) ? latest.unlockedAvatars : [];
    const nextAvatars =
      DAILY_GIFT_AVATAR && !prevAvatars.includes(DAILY_GIFT_AVATAR.emoji)
        ? [...prevAvatars, DAILY_GIFT_AVATAR.emoji]
        : prevAvatars;

    storageService.updateProfileSettings(latest.id, {
      stars: (latest.stars || 0) + 50,
      adventureDaily: { ...daily, giftClaimed: true },
      unlockedAvatars: nextAvatars,
    });
    refreshProfiles();
    if (latest.voiceEnabled) soundService.playDailyComplete();
  };

  const handleClaimWeeklyGift = () => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;

    const weekly = getWeeklyChestState(latest);
    if (!weekly.canClaimWeeklyChest) return;

    storageService.updateProfileSettings(latest.id, {
      stars: (latest.stars || 0) + (WEEKLY_CHEST_REWARD.stars || 75),
      adventureWeeklyClaimedKey: weekly.weekKey,
    });
    refreshProfiles();
    if (latest.voiceEnabled) soundService.playDailyComplete();
  };

  const completeAdventureMission = ({
    node,
    correct,
    total,
    avgTimeSec,
    categoryResults = {},
  }) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest || !node) return;

    const { passed, earnedLevelStars } = evaluateAdventureOutcome({
      correct,
      total,
      minCorrect: node.minCorrect || 3,
    });

    const isEndless = Boolean(node.isEndless);
    const prevStep = latest.adventureStep || 1;
    const unlockedNewStep = !isEndless && passed && prevStep <= node.step;
    const unlockedNewZone = Boolean(unlockedNewStep && node.isZoneBoss && node.nextZoneName);
    const claimedSteps = Array.isArray(latest.adventureClaimedSteps)
      ? latest.adventureClaimedSteps
      : [];
    const hasPendingFinalChest = Boolean(node.isFinal) && passed && !claimedSteps.includes(16);

    const bonusStars =
      passed && !hasPendingFinalChest ? node.bonusStars || (isEndless ? 40 : 25) : 0;

    if (passed) {
      const prevStarsMap = latest.adventureStars || {};
      const nextStarsMap = isEndless
        ? prevStarsMap
        : {
            ...prevStarsMap,
            [node.step]: Math.max(prevStarsMap[node.step] || 0, earnedLevelStars),
          };

      storageService.updateProfileSettings(latest.id, {
        stars: (latest.stars || 0) + bonusStars,
        adventureStep: isEndless ? prevStep : Math.max(prevStep, node.step + 1),
        adventureStars: nextStarsMap,
        adventureEndlessCount: isEndless
          ? (latest.adventureEndlessCount || 0) + 1
          : latest.adventureEndlessCount || 0,
        adventureDaily: buildNextAdventureDaily(latest),
        adventureHistory: [
          {
            step: node.step,
            title: node.title,
            date: new Date().toISOString(),
            correct,
            total,
            accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
            categories: categoryResults,
            stars: earnedLevelStars,
            isWorkshop: node.type === 'workshop',
            isEndless,
          },
          ...(latest.adventureHistory || []),
        ].slice(0, 50),
      });
      refreshProfiles();
    }

    setComboBanner(null);
    setTourResult({
      isAdventure: true,
      adventureNode: node,
      passed,
      earnedLevelStars,
      unlockedNewLevel: unlockedNewStep,
      unlockedNewZone,
      nextZoneName: node.nextZoneName || null,
      nextLevel: isEndless ? null : node.step + 1,
      bonusStars,
      hasPendingFinalChest,
      correct,
      total,
      avgTimeSec: Number.isFinite(avgTimeSec) ? avgTimeSec : 0,
    });
    if (latest?.voiceEnabled) soundService.playFanfare();
    setScreen('practice_tour_done');
    window.setTimeout(() => {
      announceSummary({
        areaTitle: node.title || 'Macera Görevi',
        category: node.workshopGameId || 'matrix',
        correct,
        total,
        studentName: latest?.name,
      });
    }, 450);
  };

  // --- MATRİS SEVİYE SEÇİMİ VE 10 SORULUK USTALIK TURU ---
  const openMatrixLevels = () => {
    if (activeProfile?.voiceEnabled) soundService.playClick();
    setActiveAdventureNode(null);
    setScreen('matrix_levels');
  };

  const startMatrixTour = (level) => {
    if (!activeProfile) return;
    if (activeProfile.voiceEnabled) soundService.playClick();

    const list = generateMatrixTour(activeProfile.grade, level, TOUR_LENGTH);
    setActiveAdventureNode(null);
    setTourLevel(level);
    setTourQuestions(list);
    setTourIndex(0);
    setTourSelectedId(null);
    setTourCorrect(0);
    setTourStreak(0);
    setTourTimeMs(0);
    setMatrixTimeLeft(GRADE_RULES[activeProfile?.grade || 1]?.timePerQuestionSec || 45);
    setTourResult(null);
    questionStartRef.current = Date.now();
    setScreen('practice_matrix');

  };

  const handleTourAnswer = (optId) => {
    const currentQ = tourQuestions[tourIndex];
    if (tourSelectedId || !currentQ || !activeProfile) return;

    setTourSelectedId(optId);
    const isCorrect = optId === currentQ.correctOptionId;
    const elapsed = Date.now() - questionStartRef.current;

    if (isCorrect) {
      setTourCorrect((c) => c + 1);
      setTourStreak((s) => s + 1);
    } else {
      setTourStreak(0);
    }
    const category = currentQ.category || 'matrix';
    setTourCategoryResults((previous) => {
      const current = previous[category] || { correct: 0, total: 0 };
      return {
        ...previous,
        [category]: {
          correct: current.correct + (isCorrect ? 1 : 0),
          total: current.total + 1,
        },
      };
    });
    setTourTimeMs((t) => t + elapsed);

    storageService.recordAnswer(activeProfile.id, {
      category: currentQ.category || 'matrix',
      isCorrect,
      responseTimeMs: elapsed,
      question: currentQ,
    });
    if (isCorrect && currentQ.spacedReview && currentQ.mistakeRecordId) {
      storageService.resolveMistake(activeProfile.id, currentQ.mistakeRecordId, {
        awardPoints: false,
      });
    }
    refreshProfiles();

    const nextStreak = isCorrect ? tourStreak + 1 : 0;
    if (activeAdventureNode && isCorrect && nextStreak >= 3) {
      const awardComboBonus = nextStreak % 3 === 0 ? 5 : 0;
      if (awardComboBonus > 0) {
        const latestNow = storageService.getActiveProfile() || activeProfile;
        if (latestNow) {
          storageService.updateProfileSettings(latestNow.id, {
            stars: (latestNow.stars || 0) + awardComboBonus,
          });
          refreshProfiles();
        }
      }
      setComboBanner({
        streak: nextStreak,
        bonus: awardComboBonus,
        key: `${nextStreak}_${Date.now()}`,
      });
      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
      comboTimerRef.current = window.setTimeout(() => setComboBanner(null), 2600);
    } else if (!isCorrect) {
      setComboBanner(null);
    }

    if (activeProfile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect(nextStreak);
      else soundService.playWrong();
    }
    window.setTimeout(() => {
      if (isCorrect) celebrateCorrect(nextStreak);
      else encourageWrong(currentQ.category || 'matrix');
    }, 220);
  };

  useEffect(() => {
    handleTourAnswerRef.current = handleTourAnswer;
  });

  useEffect(() => {
    if (
      !matrixSpeedMode ||
      activeAdventureNode ||
      screen !== 'practice_matrix' ||
      tourSelectedId !== null ||
      !tourQuestions[tourIndex]
    ) {
      return undefined;
    }
    const interval = window.setInterval(() => {
      setMatrixTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(() => handleTourAnswerRef.current?.('__TIMEOUT__'), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [matrixSpeedMode, activeAdventureNode, screen, tourSelectedId, tourIndex, tourLevel, tourQuestions]);

  const handleNextTourQuestion = () => {
    voiceService.stop();
    if (tourIndex + 1 < tourQuestions.length) {
      const nextIdx = tourIndex + 1;
      let nextQuestion = tourQuestions[nextIdx];
      if (activeAdventureNode && !nextQuestion?.spacedReview) {
        const latestProfile = storageService.getActiveProfile() || activeProfile;
        const existingQuestions = tourQuestions.filter((_, index) => index !== nextIdx);
        nextQuestion = generateAdventureQuestion(
          latestProfile,
          nextQuestion.category || 'matrix',
          existingQuestions,
          activeAdventureNode.level || 1
        );
        setTourQuestions((questions) =>
          questions.map((question, index) => (index === nextIdx ? nextQuestion : question))
        );
      }
      setTourIndex(nextIdx);
      setTourSelectedId(null);
      setMatrixTimeLeft(GRADE_RULES[activeProfile?.grade || 1]?.timePerQuestionSec || 45);
      questionStartRef.current = Date.now();

      if (activeProfile?.voiceEnabled) {
        soundService.playClick();
      }
    } else if (activeAdventureNode) {
      const total = tourQuestions.length;
      completeAdventureMission({
        node: activeAdventureNode,
        correct: tourCorrect,
        total,
        avgTimeSec: Number((tourTimeMs / Math.max(1, total) / 1000).toFixed(1)),
        categoryResults: tourCategoryResults,
      });
    } else {
      const outcome = storageService.recordTourCompletion(activeProfile.id, {
        category: 'matrix',
        level: tourLevel,
        correct: tourCorrect,
        total: tourQuestions.length,
      });
      setTourResult({
        ...outcome,
        isAdventure: false,
        correct: tourCorrect,
        total: tourQuestions.length,
        avgTimeSec: Number((tourTimeMs / tourQuestions.length / 1000).toFixed(1)),
      });
      refreshProfiles();
      if (activeProfile?.voiceEnabled) soundService.playFanfare();
      setScreen('practice_tour_done');
      window.setTimeout(() => {
        announceSummary({
          areaTitle: 'Matris ve Örüntü',
          category: 'matrix',
          correct: tourCorrect,
          total: tourQuestions.length,
          studentName: activeProfile?.name,
        });
      }, 450);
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
  };

  const handleMistakeAnswer = (optId) => {
    const currentItem = mistakeQueue[mistakeIdx];
    if (mistakeSelectedId || !currentItem || !activeProfile) return;

    setMistakeSelectedId(optId);
    const q = currentItem.question;
    const reviewCategories = [
      'symmetry',
      'rotate_look',
      'constellation',
      'memory_wheel',
      'auditory_memory',
      'balance_scale',
      'rhythm_repeat',
      'melody_ear',
    ];
    const isCorrect =
      reviewCategories.includes(q.category)
        ? optId === 'reviewed'
        : optId === q.correctOptionId;

    if (isCorrect) {
      storageService.resolveMistake(activeProfile.id, currentItem.id);
      setMistakeFixedCount((c) => c + 1);
      refreshProfiles();

      if (activeProfile.voiceEnabled) {
        soundService.playCorrect();
      }
      window.setTimeout(() => {
        celebrateCorrect(1, 'Harika yakaladın! Bu soruyu artık çok güzel çözdün!');
      }, 220);
    } else {
      if (activeProfile.voiceEnabled) {
        soundService.playWrong();
      }
      window.setTimeout(() => {
        encourageWrong(q.category || 'matrix');
      }, 220);
    }
  };

  const handleNextMistake = () => {
    voiceService.stop();
    if (mistakeIdx + 1 < mistakeQueue.length) {
      const nextIdx = mistakeIdx + 1;
      setMistakeIdx(nextIdx);
      setMistakeSelectedId(null);
      if (activeProfile?.voiceEnabled) {
        soundService.playClick();
      }
    } else {
      if (activeProfile?.voiceEnabled) soundService.playFanfare();
      setScreen('review_done');
      window.setTimeout(() => {
        announceSummary({
          areaTitle: 'Hata Kutusu Tekrarı',
          category: 'review',
          correct: mistakeFixedCount,
          total: mistakeQueue.length,
          studentName: activeProfile?.name,
        });
      }, 450);
    }
  };

  // --- BİLSEM DENEME SINAVI ---
  const startMiniExam = (examMeta = null) => {
    if (!activeProfile) return;
    const questionCount =
      typeof examMeta?.questionCount === 'number' ? examMeta.questionCount : EXAM_LENGTH;
    const meta = {
      number: typeof examMeta?.number === 'number' ? examMeta.number : 1,
      title: typeof examMeta?.title === 'string' ? examMeta.title : 'BİLSEM Mini Deneme',
      questionCount,
    };

    const rule = GRADE_RULES[activeProfile.grade];
    const list = buildExamBatch(activeProfile.grade, meta.questionCount);
    setActiveExamMeta(meta);
    setExamQuestions(list);
    setExamIndex(0);
    setExamResults([]);
    setExamSummary(null);
    setExamTimeLeft(rule.timePerQuestionSec);
    questionStartRef.current = Date.now();
    setScreen('exam_running');

    if (activeProfile.voiceEnabled) {
      soundService.playClick();
    }
  };

  const practiceMemoryHidden =
    !activeTourQuestion ||
    activeTourQuestion.category !== 'memory' ||
    (memoryPreview.key === `practice_matrix:${activeTourQuestion.id}` && memoryPreview.hidden);

  useGameKeyboard({
    enabled: screen === 'practice_matrix' && Boolean(activeTourQuestion),
    options: activeTourQuestion?.options || [],
    canSelect: tourSelectedId === null && practiceMemoryHidden,
    canNext: tourSelectedId !== null,
    onSelect: handleTourAnswer,
    onNext: handleNextTourQuestion,
  });

  const activeMistakeQ = mistakeQueue[mistakeIdx]?.question;
  const mistakeMemoryHidden =
    !activeMistakeQ ||
    activeMistakeQ.category !== 'memory' ||
    (memoryPreview.key === `review_mistakes:${activeMistakeQ.id}` && memoryPreview.hidden);

  useGameKeyboard({
    enabled: screen === 'review_mistakes' && Boolean(activeMistakeQ?.options?.length),
    options: activeMistakeQ?.options || [],
    canSelect: mistakeSelectedId === null && mistakeMemoryHidden,
    canNext: mistakeSelectedId !== null,
    onSelect: handleMistakeAnswer,
    onNext: handleNextMistake,
  });

  useGameKeyboard({
    enabled: screen === 'exam_running' && Boolean(examQuestions[examIndex]),
    options: examQuestions[examIndex]?.options || [],
    canSelect: true,
    canNext: false,
    onSelect: submitExamAnswer,
  });

  // ==========================================
  // EKRAN 0: YÖNETİCİ PANELİ (YALNIZCA YETKİLİ GOOGLE HESABI)
  // ==========================================
  if (isAdmin && screen === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="min-h-[100dvh] bg-[#f6f8fc] grid place-items-center font-bold text-slate-600">
            Yönetici paneli yükleniyor…
          </div>
        }
      >
        <AdminPanel
          authAccount={authAccount}
          hasStudentProfile={Boolean(activeProfile)}
          onGoToApp={() => setScreen('home')}
          onSignOutAccount={onSignOutAccount}
        />
      </Suspense>
    );
  }

  // ==========================================
  // EKRAN 1: İLK KAYITTA TEK SEFERLİK SINIF & AVATAR KURULUMU
  // ==========================================
  if (!activeProfile) {
    return (
      <StudentOnboarding
        authAccount={authAccount}
        onComplete={handleCreateProfile}
        onSignOutAccount={onSignOutAccount}
        onOpenAdmin={isAdmin ? () => setScreen('admin') : null}
      />
    );
  }

  // ==========================================
  // EKRAN 2: 4 SEKMELİ ANA MENÜ
  // ==========================================
  if (screen === 'home') {
    const badges = getProfileBadges(activeProfile);
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    return (
      <>
        <HomeHub
          activeProfile={activeProfile}
          authAccount={authAccount}
          isAdmin={isAdmin}
          homeTab={homeTab}
          onChangeTab={(tab) => {
            if (activeProfile.voiceEnabled) soundService.playClick();
            setHomeTab(tab);
          }}
          onUpdateAudioSettings={handleUpdateAudioSettings}
          onOpenBadges={() => setShowBadges(true)}
          onOpenWallet={() => setShowWallet(true)}
          onOpenParent={() => setShowParent(true)}
          onOpenAdmin={isAdmin ? () => setScreen('admin') : undefined}
          onOpenAudit={() => setShowAudit(true)}
          onEditProfile={() => setShowProfileEdit(true)}
          onSignOutAccount={onSignOutAccount}
          onOpenMatrixLevels={openMatrixLevels}
          onOpenTestModule={(modId) => {
            if (modId === 'matrix') openMatrixLevels();
            else if (modId === 'cipher') setScreen('game_cipher');
            else if (modId === 'analogy') setScreen('game_analogy');
            else if (modId === 'visual_classification') setScreen('game_visual_classification');
            else if (modId === 'visual_attention') setScreen('game_visual_attention');
            else if (modId === 'number_sequence') setScreen('game_number_sequence');
            else if (modId === 'verbal_antonym') setScreen('game_verbal_antonym');
            else if (modId === 'part_whole') setScreen('game_part_whole');
            else if (modId === 'memory') setScreen('game_memory');
            else if (modId === 'spatial') setScreen('game_spatial');
            else if (modId === 'shadow_reflection') setScreen('game_shadow_reflection');
            else if (modId === 'story_order') setScreen('game_story_order');
            else if (modId === 'figure_ground') setScreen('game_figure_ground');
          }}
          onOpenWorkshopGame={(gameId) => {
            if (gameId === 'symmetry') setScreen('game_symmetry');
            else if (
              gameId === 'rotate_look' ||
              gameId === 'constellation' ||
              gameId === 'memory_wheel' ||
              gameId === 'auditory_memory' ||
              gameId === 'balance_scale' ||
              gameId === 'rhythm_repeat' ||
              gameId === 'melody_ear'
            ) setScreen(`game_${gameId}`);
          }}
          onStartExam={(exam) => startMiniExam(exam)}
          onStartTabletSimulation={() => setScreen('tablet_simulation')}
          onStartMistakeReview={startMistakeReview}
          onStartAdventureNode={startAdventureNode}
          onClaimAdventureEgg={handleClaimAdventureEgg}
          onClaimDailyGift={handleClaimDailyGift}
          onClaimWeeklyGift={handleClaimWeeklyGift}
          onEquipAvatar={handleEquipAvatar}
        />

        {showWallet && (
          <RewardWalletModal
            profile={activeProfile}
            onClose={() => setShowWallet(false)}
            onEquipAvatar={handleEquipAvatar}
            onRedeemCoupon={handleRedeemCoupon}
            onSaveCustomCoupons={handleSaveCustomCoupons}
            onUpdateAudioSettings={handleUpdateAudioSettings}
          />
        )}

        {showProfileEdit && (
          <StudentProfileModal
            profile={activeProfile}
            onSave={handleUpdateStudentProfile}
            onClose={() => setShowProfileEdit(false)}
          />
        )}

        {showBadges && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div ref={badgesDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="badges-modal-title" className="bg-white w-full max-w-lg rounded-3xl shadow-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 id="badges-modal-title" className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Award className="text-purple-600" /> Rozet Koleksiyonu ({unlockedCount}/{badges.length})
                </h2>
                <button
                  onClick={() => setShowBadges(false)}
                  aria-label="Rozet penceresini kapat"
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
{showAudit && (
       <AuditCenterModal
         profile={activeProfile}
         onClose={() => setShowAudit(false)}
         onProfileUpdated={refreshProfiles}
       />
     )}
        {showParent && (
          <ParentModal
            profile={activeProfile}
            onClose={() => setShowParent(false)}
            onCloudSynced={refreshProfiles}
            onEditProfile={() => {
              setShowParent(false);
              setShowProfileEdit(true);
            }}
            onSignOutAccount={() => {
              setShowParent(false);
              onSignOutAccount();
            }}
            onExportBackup={() => storageService.createBackup()}
            onImportBackup={(backup) => {
              storageService.restoreBackup(backup);
              refreshProfiles();
            }}
            onUpdateSettings={(updates) => {
              storageService.updateProfileSettings(activeProfile.id, updates);
              refreshProfiles();
            }}
            onResetStats={() => {
              storageService.resetProfileStats(activeProfile.id);
              refreshProfiles();
            }}
            onDeleteProfile={(profileId) => {
              storageService.deleteProfile(profileId);
              setShowParent(false);
              refreshProfiles();
              setScreen('home');
            }}
          />
        )}
      </>
    );
  }
  if (screen === 'tablet_simulation') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Simülasyon yükleniyor...</div>}>
        <TabletSimulation
          profile={activeProfile}
          onBack={() => {
            setHomeTab('exams');
            setScreen('home');
          }}
          onComplete={(results, meta) => {
            const summary = storageService.recordExamResult(activeProfile.id, {
              results,
              examTitle: meta.title,
            });
            if (!summary) throw new Error('Simülasyon sonucu profile kaydedilemedi.');
            refreshProfiles();
            return summary;
          }}
          onStartMistakeReview={startMistakeReview}
        />
      </Suspense>
    );
  }
  if (screen === 'adventure_discovery' && adventureDiscovery) {
    const discNode = adventureDiscovery.node;
    const discZone = adventureDiscovery.zone;
    const mascotMeta = getAvatarMeta(activeProfile.avatar);
    const totalCount = discNode.questionCount || (adventureDiscovery.isWorkshop ? 3 : 5);
    const minPass = discNode.minCorrect || (adventureDiscovery.isWorkshop ? 2 : 3);

    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 via-lime-50/70 to-emerald-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-lime-200 shadow-lg p-6 sm:p-7 space-y-5">
          {/* Üst Biyom ve Durak Çubuğu */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                voiceService.stop();
                setActiveAdventureNode(null);
                setHomeTab('adventure');
                setScreen('home');
              }}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold text-sm cursor-pointer"
            >
              <ArrowLeft size={18} /> Harita
            </button>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-lime-100 text-lime-900 text-xs font-black">
                {discZone?.emoji} {discZone?.name || discNode.zone}
              </span>
              {discNode.isZoneBoss && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-black">
                  <Crown size={12} /> Final
                </span>
              )}
              {adventureDiscovery.isWorkshop && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-900 text-xs font-black">
                  <Sparkles size={12} /> Atölye
                </span>
              )}
            </div>
          </div>

          {/* Maskot Hikâye Balonu */}
          <div className="rounded-3xl bg-gradient-to-br from-emerald-50 via-lime-50 to-amber-50 border border-lime-200/90 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="shrink-0 flex flex-col items-center">
              <div className="w-20 h-20 rounded-3xl bg-white border-2 border-lime-300 shadow-sm flex items-center justify-center">
                <AnimatedAvatar emoji={activeProfile.avatar} size="md" mood="talking" />
              </div>
              <span className="mt-1 text-[11px] font-extrabold text-emerald-800">
                {mascotMeta.label}
              </span>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <div>
                <div className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                  {discNode.isEndless ? 'Sonsuz Galaksi' : `Durak ${discNode.step}`}
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {adventureDiscovery.title}
                </h1>
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
                “{adventureDiscovery.storyLine}”
              </p>
              <button
                type="button"
                onClick={() => speakAdventureStory(adventureDiscovery.storyLine, activeProfile)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-lime-100 border border-lime-300 text-emerald-900 font-extrabold text-xs shadow-2xs transition cursor-pointer"
              >
                <Volume2 size={15} /> Hikâyeyi Dinle
              </button>
            </div>
          </div>

          {/* Kısa Görev Bilgisi */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">{adventureDiscovery.emoji}</span>
              <div className="min-w-0">
                <div className="font-extrabold text-slate-900">{adventureDiscovery.hintTitle}</div>
                <div className="text-slate-600 text-xs leading-snug">{adventureDiscovery.text}</div>
              </div>
            </div>
            <div className="text-right shrink-0 pl-2 border-l border-slate-200 tabular-nums">
              <div className="font-black text-slate-900">{totalCount} Görev</div>
              <div className="text-[11px] font-bold text-emerald-700">Geçiş: {minPass}+ doğru</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              voiceService.stop();
              questionStartRef.current = Date.now();
              if (adventureDiscovery.isWorkshop) {
                setScreen('adventure_workshop');
              } else {
                setScreen('practice_matrix');
              }
            }}
            className={`w-full py-4 rounded-2xl text-white font-black text-base shadow-md flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer ${
              discNode.isZoneBoss
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600'
                : adventureDiscovery.isWorkshop
                ? 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700'
                : 'bg-gradient-to-r from-lime-600 to-emerald-600 hover:from-lime-700 hover:to-emerald-700'
            }`}
          >
            <Play size={18} className="fill-white" />
            {adventureDiscovery.isWorkshop ? 'Atölye Görevine Başla' : 'Göreve Başla'}
          </button>
        </div>
      </div>
    );
  }
  if (screen === 'adventure_workshop' && activeAdventureNode?.type === 'workshop') {
    const workshopMissionConfig = {
      node: activeAdventureNode,
      roundCount: activeAdventureNode.questionCount || 3,
      onComplete: ({ correct, total, avgTimeSec, categoryResults }) => {
        completeAdventureMission({
          node: activeAdventureNode,
          correct,
          total,
          avgTimeSec,
          categoryResults,
        });
      },
    };
    const handleExitWorkshopAdventure = () => {
      voiceService.stop();
      setActiveAdventureNode(null);
      setHomeTab('adventure');
      setScreen('home');
    };
    if (activeAdventureNode.workshopGameId === 'symmetry') {
      return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Simetri görevi yükleniyor...</div>}>
          <SymmetryGame
            profile={activeProfile}
            onBack={handleExitWorkshopAdventure}
            onProfileUpdated={refreshProfiles}
            onToggleVoice={handleToggleVoice}
            adventureMission={workshopMissionConfig}
          />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Atölye görevi yükleniyor...</div>}>
        <WorkshopGame
          profile={activeProfile}
          gameId={activeAdventureNode.workshopGameId}
          onBack={handleExitWorkshopAdventure}
          onProfileUpdated={refreshProfiles}
          adventureMission={workshopMissionConfig}
        />
      </Suspense>
    );
  }
if (screen === 'game_symmetry') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Oyun yükleniyor...</div>}>
      <SymmetryGame
        profile={activeProfile}
        onBack={() => {
          setHomeTab('workshop');
          setScreen('home');
        }}
        onProfileUpdated={refreshProfiles}
        onToggleVoice={handleToggleVoice}
      />
      </Suspense>
    );
  }
  if (
    screen === 'game_rotate_look' ||
    screen === 'game_constellation' ||
    screen === 'game_memory_wheel' ||
    screen === 'game_auditory_memory' ||
    screen === 'game_balance_scale' ||
    screen === 'game_rhythm_repeat' ||
    screen === 'game_melody_ear'
  ) {
    const gameId = screen.replace('game_', '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Atölye oyunu yükleniyor...</div>}>
        <WorkshopGame
          profile={activeProfile}
          gameId={gameId}
          onBack={() => {
            setHomeTab('workshop');
            setScreen('home');
          }}
          onProfileUpdated={refreshProfiles}
        />
      </Suspense>
    );
  }
  if (screen === 'game_part_whole') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#f6f8fc] grid place-items-center font-bold">Soru modülü yükleniyor...</div>}>
        <PartWholeGame
          profile={activeProfile}
          onBack={() => {
            setHomeTab('tests');
            setScreen('home');
          }}
          onProfileUpdated={refreshProfiles}
          onToggleVoice={handleToggleVoice}
        />
      </Suspense>
    );
  }
  if (screen === 'game_cipher') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#f6f8fc] grid place-items-center font-bold">Oyun yükleniyor...</div>}>
      <CipherGame
        profile={activeProfile}
        onBack={() => {
          setHomeTab('tests');
          setScreen('home');
        }}
        onProfileUpdated={refreshProfiles}
        onToggleVoice={handleToggleVoice}
      />
      </Suspense>
    );
  }
  if (
    screen === 'game_analogy' ||
    screen === 'game_visual_classification' ||
    screen === 'game_visual_attention' ||
    screen === 'game_number_sequence' ||
    screen === 'game_verbal_antonym' ||
    screen === 'game_memory' ||
    screen === 'game_spatial' ||
    screen === 'game_shadow_reflection' ||
    screen === 'game_story_order' ||
    screen === 'game_figure_ground'
  ) {
    const category = screen.replace('game_', '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#f6f8fc] grid place-items-center font-bold">Modül yükleniyor...</div>}>
      <LogicGame
        key={`${activeProfile.id}_${category}`}
        profile={activeProfile}
        category={category}
        onBack={() => {
          setHomeTab('tests');
          setScreen('home');
        }}
        onProfileUpdated={refreshProfiles}
        onToggleVoice={handleToggleVoice}
      />
      </Suspense>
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
              type="button"
              onClick={() => {
                voiceService.stop();
                setHomeTab('tests');
                setScreen('home');
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Testler
            </button>
            <div className="font-extrabold text-slate-900">Matris ve Örüntü • {getGradeLabel(activeProfile.grade)}</div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700">
              10 Soruluk Turlar
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-sm text-indigo-950 font-medium">
            Her seviyede <strong>10 soru</strong> çözülür. Bir sonraki seviyenin kilidini açmak için en az{' '}
            <strong>8 doğru (%80)</strong> yapmalısın.
          </div>

          <SpeedModeToggle
            isSpeedMode={matrixSpeedMode}
            onChange={(nextSpeed) => {
              setMatrixSpeedMode(nextSpeed);
              setMatrixTimeLeft(GRADE_RULES[activeProfile.grade]?.timePerQuestionSec || 45);
            }}
            secondsPerQuestion={GRADE_RULES[activeProfile.grade]?.timePerQuestionSec || 45}
          />

          <div className="space-y-3">
            {getMatrixLevelInfo(activeProfile.grade).map((lvl) => {
              const isUnlocked = lvl.level <= unlockedLevel;
              const bestStars = stat.levelStars?.[lvl.level] || 0;

              return (
                <div
                  key={lvl.level}
                  className={`p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    isUnlocked
                      ? 'bg-white border-indigo-200 hover:border-indigo-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                          isUnlocked ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'
                        }`}
                      >
                        {isUnlocked ? lvl.level : <Lock size={14} />}
                      </span>
                      <h3 className="font-extrabold text-slate-900">{lvl.title}</h3>
                      {lvl.badge && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                          {lvl.badge}
                        </span>
                      )}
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
  // EKRAN 4: MATRİS & MACERA GÖREV EKRANI
  // ==========================================
  if (screen === 'practice_matrix' && tourQuestions[tourIndex]) {
    const question = tourQuestions[tourIndex];
    const isAnswered = tourSelectedId !== null;
    const isCorrect = tourSelectedId === question.correctOptionId;
    const currentMemoryKey = `${screen}:${question.id}`;
    const memoryHidden =
      question.category !== 'memory' ||
      (memoryPreview.key === currentMemoryKey && memoryPreview.hidden);

    return (
      <div className="min-h-screen bg-[#f6f8fc] px-2.5 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'practice',
            questionKey: `practice_${tourLevel}_${tourIndex}_${question.id || tourIndex}`,
            questionText: cipherTextForSpeech(question.voiceText || question.promptText || ''),
            hintText: buildGuidingHint({ question, category: question.category || 'matrix' }),
            category: question.category || 'matrix',
            audioKey: question.audioKey || null,
            subMode: question.questionData?.mode || null,
            isAnswered: isAnswered || !memoryHidden,
            autoSpeak: true,
          }}
        />
        <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
          <GameHeader
            backLabel={activeAdventureNode ? 'Harita' : 'Seviyeler'}
            onBack={() => {
              voiceService.stop();
              setComboBanner(null);
              if (activeAdventureNode) {
                setActiveAdventureNode(null);
                setHomeTab('adventure');
                setScreen('home');
              } else {
                setScreen('matrix_levels');
              }
            }}
            title={
              activeAdventureNode
                ? activeAdventureNode.isEndless
                  ? 'Macera · Sonsuz Galaksi'
                  : `Macera · Durak ${activeAdventureNode.step} · ${activeAdventureNode.title}`
                : `Matris ve Örüntü Sv. ${tourLevel}`
            }
            progressText={`Soru ${tourIndex + 1} / ${tourQuestions.length}`}
            progressPct={((tourIndex + 1) / tourQuestions.length) * 100}
            accent={activeAdventureNode ? 'lime' : 'indigo'}
            streak={tourStreak}
            stars={activeProfile.stars}
            voiceEnabled={activeProfile.voiceEnabled}
            onToggleVoice={handleToggleVoice}
            isSpeedMode={!activeAdventureNode && matrixSpeedMode}
            timeLeft={matrixTimeLeft}
            flagNode={
              <FlagQuestionButton
                profile={activeProfile}
                category={question.category || 'matrix'}
                grade={activeProfile.grade}
                level={tourLevel}
                question={question}
                onSaved={refreshProfiles}
              />
            }
          />

          {/* Canlı Seri (Kombo) Kutlama Şeridi */}
          {activeAdventureNode && comboBanner && (
            <div
              key={comboBanner.key}
              className="combo-pop bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white px-4 py-2.5 rounded-2xl shadow-md flex items-center justify-between gap-2 font-black text-sm"
            >
              <span className="inline-flex items-center gap-1.5">
                <Flame size={18} className="fill-yellow-200 text-yellow-100" />
                {comboBanner.streak}&apos;lü Süper Seri! Muhteşem gidiyorsun!
              </span>
              {comboBanner.bonus > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-white text-xs font-black">
                  +{comboBanner.bonus} ⭐ Bonus
                </span>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2.5 bg-white border border-slate-200 px-3 py-2 sm:px-4 sm:py-3.5 rounded-2xl shadow-xs">
            <div className="space-y-0.5 sm:space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {activeAdventureNode && (
                  <span className="text-[11px] sm:text-xs font-bold text-indigo-700">
                    Sana göre · Seviye {question.difficulty || question.level || 1}
                  </span>
                )}
                {question.spacedReview && (
                  <span className="text-[11px] sm:text-xs font-bold text-amber-700">· Akıllı Hata Tekrarı</span>
                )}
                <VisualRuleCue question={question} compact />
              </div>
              <p className="font-extrabold text-slate-900 text-sm sm:text-lg leading-snug">
                {question.promptText}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                voiceService.speak(question.voiceText || question.promptText, {
                  audioKey: question.audioKey || null,
                  category: question.category,
                  subMode: question.questionData?.mode,
                  force: true,
                })
              }
              title="Soruyu Sesli Oku"
              aria-label="Soruyu sesli oku"
              className="p-2 sm:p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shrink-0 transition cursor-pointer"
            >
              <Volume2 size={17} />
            </button>
          </div>

          {question.category === 'memory' && question.questionData?.mode === 'changed_frame' ? (
            <div className="bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs border border-rose-200 text-center space-y-2.5 sm:space-y-4">
              {!memoryHidden ? (
                <MemoryCountdownBar
                  durationMs={memoryPreviewDurationMs}
                  resetKey={currentMemoryKey}
                  label="İlk sahneyi dikkatle incele, birazdan bir şey değişecek!"
                />
              ) : (
                <div className="text-xs font-extrabold text-rose-700 bg-rose-50 inline-flex px-3 py-1 rounded-full">
                  Hangi şekil değişti? Yeni sahneye bak ve bul!
                </div>
              )}
              <VisualQuestionBoard
                visualData={question.visualData}
                size={220}
                memoryPhase={memoryHidden ? 'after' : 'before'}
              />
            </div>
          ) : question.category === 'memory' && !memoryHidden ? (
            <div className="bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs border border-rose-200 text-center space-y-2.5 sm:space-y-4">
              <MemoryCountdownBar
                durationMs={memoryPreviewDurationMs}
                resetKey={currentMemoryKey}
                label="Görseli dikkatle incele ve aklında tut"
              />
              <VisualQuestionBoard visualData={question.visualData} size={220} />
            </div>
          ) : question.category === 'memory' ? (
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xs border border-rose-200 min-h-24 flex flex-col items-center justify-center gap-2">
              <EyeOff size={28} className="text-rose-400" />
              <p className="font-bold text-slate-700 text-xs sm:text-sm">Görsel gizlendi. Hatırladığın doğru seçeneği bul.</p>
            </div>
          ) : question.category === 'cipher' ? (
            <div className="bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs border border-slate-200">
              <CipherQuestionBoard question={question} showPrompt={false} />
            </div>
          ) : question.category === 'part_whole' ? (
            <div className="bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs border border-slate-200">
              <PartWholeQuestionVisual visualData={question.visualData} size={280} />
            </div>
          ) : question.visualData?.kind ? (
            <div className="bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs border border-slate-200 flex justify-center">
              <VisualQuestionBoard visualData={question.visualData} size={200} />
            </div>
          ) : question.visualData ? (
            <QuestionBoard visualData={question.visualData} accent="indigo" />
          ) : null}

          <div
            className={`grid gap-2 sm:gap-3 ${
              question.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {memoryHidden && question.options.map((opt, optIdx) => {
              let btnStyle = 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30';
              if (isAnswered) {
                if (opt.id === question.correctOptionId) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 feedback-pop';
                } else if (opt.id === tourSelectedId) {
                  btnStyle = 'bg-red-50 border-red-500 ring-2 ring-red-200 feedback-shake';
                } else {
                  btnStyle = 'bg-white border-slate-200 opacity-50';
                }
              }
              const spanLast = question.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleTourAnswer(opt.id)}
                  className={`relative min-h-20 sm:min-h-24 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 sm:gap-2 transition cursor-pointer ${btnStyle} ${spanLast}`}
                >
                  <span className="absolute top-1.5 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-extrabold text-slate-400">
                    {opt.id}
                  </span>
                  {opt.visualData ? (
                    <VisualAnswer option={opt} size={64} />
                  ) : opt.type === 'symbols' ? (
                    <CipherSymbolStrip symbols={opt.values || []} size="sm" />
                  ) : opt.kind === 'quad' ? (
                    <ShapeSvg kind="quad" slices={opt.slices} color={opt.color} size={62} />
                  ) : (
                    <div className="flex gap-1.5 pt-2 sm:pt-3 flex-wrap justify-center">
                      {(opt.values || (opt.value !== undefined ? [opt.value] : [])).map((value, index) => (
                        <span key={`${value}-${index}`} className="min-w-8 h-8 sm:min-w-9 sm:h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-800 text-sm sm:text-base">
                          {value}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {!isAnswered && memoryHidden && question.options?.length > 0 && (
            <p className="hidden sm:block text-center text-[11px] font-medium text-slate-400">
              İpucu: Klavyeden 1–{question.options.length} veya A–{question.options[question.options.length - 1]?.id} tuşlarıyla seçebilirsin.
            </p>
          )}

          {isAnswered && (
            <div
              className={`relative z-20 shadow-lg p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3 w-full">
                {isCorrect ? (
                  <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className={`font-extrabold text-sm sm:text-base ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
                      {isCorrect
                        ? 'Harika! Doğru Cevap (+10 ⭐)'
                        : tourSelectedId === '__TIMEOUT__'
                        ? `Süre doldu — Doğru Cevap: ${question.correctOptionId} şıkkı`
                        : `Doğru Cevap: ${question.correctOptionId} şıkkı`}
                    </div>
                    {question.explanation && (
                      <button
                        type="button"
                        onClick={() =>
                          voiceService.speak(
                            question.category === 'cipher'
                              ? cipherTextForSpeech(question.explanation)
                              : question.explanation,
                            { dynamic: true, force: true }
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
                      >
                        <Volume2 size={13} /> Çözümü Dinle
                      </button>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed break-words">
                    {question.category === 'cipher'
                      ? <CipherText text={question.explanation} />
                      : question.explanation}
                  </p>
                </div>
              </div>

              <button
                onClick={handleNextTourQuestion}
                className="w-full sm:w-auto px-5 py-3 rounded-xl sm:rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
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
  // EKRAN 5: TUR & MACERA BİTİŞ ÖZETİ
  // ==========================================
  if (screen === 'practice_tour_done' && tourResult) {
    const isAdv = tourResult.isAdventure;
    const advNode = tourResult.adventureNode;
    const claimedSteps = Array.isArray(activeProfile.adventureClaimedSteps)
      ? activeProfile.adventureClaimedSteps
      : [];
    const canOpenFinalChest =
      tourResult.hasPendingFinalChest && !claimedSteps.includes(16);
    const nextAdvNode =
      isAdv && advNode && !advNode.isEndless ? getNextAdventureNode(advNode.step) : null;
    const nextIsUnclaimedChest =
      Boolean(nextAdvNode) &&
      (nextAdvNode.type === 'egg' || nextAdvNode.type === 'chest') &&
      !claimedSteps.includes(nextAdvNode.step);

    return (
      <div className="min-h-screen bg-slate-50 p-4 pb-28 flex items-center justify-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'summary',
            questionKey: '',
            category: 'matrix',
            autoSpeak: false,
          }}
        />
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

          {isAdv && tourResult.unlockedNewZone && tourResult.nextZoneName && (
            <div className="combo-pop rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-emerald-100 border-2 border-amber-300 px-4 py-3 text-amber-950 font-black text-sm flex items-center justify-center gap-2">
              <Crown size={18} className="text-amber-600 shrink-0" />
              Yeni Bölge Açıldı: {tourResult.nextZoneName}!
            </div>
          )}

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isAdv
                ? advNode.isEndless
                  ? tourResult.passed
                    ? 'Sonsuz Galaksi Görevi Tamam!'
                    : 'Sonsuz Galaksi Turu Bitti'
                  : tourResult.passed
                  ? `Durak ${advNode.step} Tamamlandı!`
                  : `Durak ${advNode.step} Görevi Bitti`
                : tourResult.passed
                ? `Seviye ${tourLevel} Tamamlandı!`
                : `Seviye ${tourLevel} Turu Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {isAdv
                ? canOpenFinalChest
                  ? '🏆 Büyük Finali başardın! Aşağıdaki sandığı açıp gizli avatarını ve Altın Ödül Kuponunu al!'
                  : advNode.isEndless && tourResult.passed
                  ? `✨ Galaksi yıldızların parlıyor! (+${tourResult.bonusStars} ⭐ bonus)`
                  : tourResult.unlockedNewLevel
                  ? `🚀 Harika! Durak ${advNode.step + 1} kilidi açıldı (+${tourResult.bonusStars} ⭐ bonus)!`
                  : tourResult.passed
                  ? `Süper performans! (+${tourResult.bonusStars} ⭐ bonus)`
                  : `Bu durağı geçmek için en az ${advNode.minCorrect || 3} doğru yapmalısın. Tekrar deneyebilirsin!`
                : tourResult.unlockedNewLevel
                ? `🎉 Tebrikler! Seviye ${tourResult.nextLevel} kilidi açıldı (+${tourResult.bonusStars} ⭐ bonus)!`
                : tourResult.passed
                ? `Harika performans! (+${tourResult.bonusStars} ⭐ bonus)`
                : 'Bir sonraki seviye için en az 8 doğru yapmalısın. Yanlışların Hata Kutusuna eklendi!'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Doğru Sayısı</div>
              <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">
                {tourResult.correct} / {tourResult.total}
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
              <div className="text-xs font-bold text-indigo-700">Ort. Süre</div>
              <div className="text-2xl font-black text-indigo-700 mt-1 tabular-nums">{tourResult.avgTimeSec} sn</div>
            </div>
          </div>

          {canOpenFinalChest && (
            <button
              onClick={() => setFinalChestReward(getRewardForStep(activeProfile, 16))}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base shadow-md flex items-center justify-center gap-2 animate-bounce cursor-pointer"
            >
              <Gift size={20} /> Büyük Final Sandığını Aç! ✨
            </button>
          )}

          {isAdv ? (
            <div className="flex flex-col gap-2.5 pt-2">
              {tourResult.passed && !canOpenFinalChest && (
                advNode.isEndless ? (
                  <button
                    onClick={() => startAdventureNode(ENDLESS_GALAXY_NODE)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    Yeni Sonsuz Görev Başlat <ArrowRight size={18} />
                  </button>
                ) : nextIsUnclaimedChest ? (
                  <button
                    onClick={() =>
                      setNextStepChestModal({
                        step: nextAdvNode.step,
                        reward: getRewardForStep(activeProfile, nextAdvNode.step),
                      })
                    }
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Gift size={18} /> Durak {nextAdvNode.step} Sandığını Aç!
                  </button>
                ) : nextAdvNode && nextAdvNode.type !== 'egg' && nextAdvNode.type !== 'chest' ? (
                  <button
                    onClick={() => startAdventureNode(nextAdvNode)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-lime-600 to-emerald-600 hover:from-lime-700 hover:to-emerald-700 text-white font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    Durak {nextAdvNode.step}&apos;e Geç: {nextAdvNode.title} <ArrowRight size={18} />
                  </button>
                ) : null
              )}

              <div className="flex gap-2.5">
                <button
                  onClick={() => startAdventureNode(advNode)}
                  className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Tekrar Dene
                </button>
                <button
                  onClick={() => {
                    setActiveAdventureNode(null);
                    setHomeTab('adventure');
                    setScreen('home');
                  }}
                  className="flex-1 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold cursor-pointer"
                >
                  Haritaya Dön
                </button>
              </div>
            </div>
          ) : (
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
                  type="button"
                  onClick={() => startMatrixTour(tourLevel)}
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                >
                  Tekrar Dene
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('matrix_levels')}
                  className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Seviyeler
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  voiceService.stop();
                  setHomeTab('tests');
                  setScreen('home');
                }}
                className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
              >
                Testlere Dön
              </button>
            </div>
          )}
        </div>

        {finalChestReward && (
          <ChestRevealModal
            reward={finalChestReward}
            currentAvatar={activeProfile.avatar}
            alreadyOpened={false}
            onReveal={() => grantStepChestReward(16, false)}
            onEquipAvatar={handleEquipAvatar}
            onClose={() => setFinalChestReward(null)}
            soundEnabled={activeProfile.voiceEnabled !== false}
          />
        )}

        {nextStepChestModal && (
          <ChestRevealModal
            reward={nextStepChestModal.reward}
            currentAvatar={activeProfile.avatar}
            alreadyOpened={false}
            onReveal={() => grantStepChestReward(nextStepChestModal.step, true)}
            onEquipAvatar={handleEquipAvatar}
            onClose={() => {
              const openedStep = nextStepChestModal.step;
              setNextStepChestModal(null);
              const afterChest = getNextAdventureNode(openedStep);
              if (afterChest && afterChest.type !== 'egg' && afterChest.type !== 'chest') {
                startAdventureNode(afterChest);
              } else {
                setActiveAdventureNode(null);
                setHomeTab('adventure');
                setScreen('home');
              }
            }}
            soundEnabled={activeProfile.voiceEnabled !== false}
          />
        )}
      </div>
    );
  }

  // ==========================================
  // EKRAN 6: HATA KUTUSU TEKRAR EKRANI
  // ==========================================
  if (screen === 'review_mistakes' && mistakeQueue[mistakeIdx]) {
    const q = mistakeQueue[mistakeIdx].question;
    const isAnswered = mistakeSelectedId !== null;
    const currentMemoryKey = `${screen}:${q.id}`;
    const memoryHidden =
      q.category !== 'memory' ||
      (memoryPreview.key === currentMemoryKey && memoryPreview.hidden);
    const reviewCategories = [
      'symmetry',
      'rotate_look',
      'constellation',
      'memory_wheel',
      'auditory_memory',
      'balance_scale',
      'rhythm_repeat',
      'melody_ear',
    ];
    const isCorrect = reviewCategories.includes(q.category)
      ? mistakeSelectedId === 'reviewed'
      : mistakeSelectedId === q.correctOptionId;

    return (
      <div className="min-h-screen bg-rose-50/40 px-2.5 pt-2 sm:p-4 pb-28 sm:pb-28 flex flex-col items-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'practice',
            questionKey: `mistake_${mistakeIdx}_${q.id || mistakeIdx}`,
            questionText: cipherTextForSpeech(q.voiceText || q.promptText || ''),
            hintText: buildGuidingHint({ question: q, category: q.category || 'matrix' }),
            category: q.category || 'matrix',
            isAnswered: isAnswered || !memoryHidden,
            autoSpeak: true,
          }}
        />
        <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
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
              type="button"
              onClick={() =>
                voiceService.speak(q.voiceText || q.promptText, {
                  audioKey: q.audioKey || '',
                  category: q.category || '',
                  force: true,
                })
              }
              title="Soruyu Sesli Oku"
              aria-label="Soruyu sesli oku"
              className="p-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          {reviewCategories.includes(q.category) ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
              <p className="text-sm text-slate-600 text-center">
                Görevdeki ipucunu ve açıklamayı incele, tekrar etmeye hazır olduğunu işaretle.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <div className="text-xs font-bold text-slate-500 mb-1">Alan</div>
                  <div className="text-base font-black text-slate-800">
                    {q.category === 'symmetry'
                      ? 'Simetri Aynası'
                      : q.category === 'rotate_look'
                      ? 'Dön Bak'
                      : q.category === 'constellation'
                      ? 'Takımyıldız'
                      : q.category === 'memory_wheel'
                      ? 'Hafıza Çarkı'
                      : q.category === 'auditory_memory'
                      ? 'İşitsel Bellek'
                      : q.category === 'balance_scale'
                      ? 'Terazi'
                      : q.category === 'melody_ear'
                      ? 'Melodi ve Kulak'
                      : 'Ritim Tekrarı'}
                  </div>
                </div>
                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 text-center">
                  <div className="text-xs font-bold text-indigo-600 mb-1">Seviye</div>
                  <div className="text-base font-black text-indigo-900">
                    Seviye {q.level || 1}
                  </div>
                </div>
              </div>
              {!isAnswered ? (
                <button
                  onClick={() => handleMistakeAnswer('reviewed')}
                  className="w-full py-3.5 rounded-2xl bg-rose-600 text-white font-extrabold cursor-pointer"
                >
                  Açıklamayı İnceledim
                </button>
              ) : null}
            </div>
          ) : q.category === 'memory' && q.questionData?.mode === 'changed_frame' ? (
            <div className="bg-white border border-rose-200 rounded-3xl p-5 text-center space-y-4">
              {!memoryHidden ? (
                <MemoryCountdownBar
                  durationMs={memoryPreviewDurationMs}
                  resetKey={currentMemoryKey}
                  label="İlk sahneyi dikkatle incele, birazdan bir şey değişecek!"
                />
              ) : (
                <div className="text-xs font-extrabold text-rose-700 bg-rose-50 inline-flex px-3 py-1 rounded-full">
                  Hangi şekil değişti? Yeni sahneye bak ve bul!
                </div>
              )}
              <VisualQuestionBoard
                visualData={q.visualData}
                size={240}
                blankMark={false}
                memoryPhase={memoryHidden ? 'after' : 'before'}
              />
            </div>
          ) : q.category === 'memory' && !memoryHidden ? (
            <div className="bg-white border border-rose-200 rounded-3xl p-5 text-center space-y-4">
              <MemoryCountdownBar
                durationMs={memoryPreviewDurationMs}
                resetKey={currentMemoryKey}
                label="Görseli dikkatle incele ve aklında tut"
              />
              <VisualQuestionBoard visualData={q.visualData} size={260} blankMark={false} />
            </div>
          ) : q.category === 'memory' ? (
            <div className="bg-white border border-rose-200 rounded-3xl p-5 min-h-24 flex items-center justify-center">
              <EyeOff size={36} className="text-slate-300" aria-label="Desen gizlendi" />
            </div>
          ) : q.category === 'cipher' ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-5">
              <CipherQuestionBoard question={q} showPrompt={false} />
            </div>
          ) : q.category === 'part_whole' ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-3">
              <PartWholeQuestionVisual visualData={q.visualData} size={300} />
            </div>
          ) : q.visualData?.kind ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-4 flex justify-center">
              <VisualQuestionBoard visualData={q.visualData} size={220} />
            </div>
          ) : q.visualData ? (
            <QuestionBoard
              visualData={q.visualData}
              accent="rose"
              blankMark={q.category !== 'memory'}
            />
          ) : null}

          {memoryHidden && q.options?.length > 0 && (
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
                    {opt.visualData ? (
                      <VisualAnswer option={opt} size={100} compact />
                    ) : opt.type === 'symbols' ? (
                      <CipherSymbolStrip symbols={opt.values || []} size="sm" />
                    ) : opt.kind === 'quad' ? (
                      <ShapeSvg kind="quad" slices={opt.slices} color={opt.color} size={72} />
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 pt-3 flex-wrap">
                        {(opt.values || (opt.value !== undefined ? [opt.value] : [])).map((value, index) => (
                          <span
                            key={`${value}-${index}`}
                            className="min-w-9 h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-800"
                          >
                            {value}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {isAnswered && (
            <div
              className={`relative z-20 shadow-lg p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3 w-full">
                {isCorrect ? (
                  <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className={`font-extrabold text-sm sm:text-base ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
                      {isCorrect
                        ? 'Süper! Hata Kutusundan Temizlendi (+10 ⭐)'
                        : `Doğru Cevap: ${q.correctOptionId} şıkkı`}
                    </div>
                    {q.explanation && (
                      <button
                        type="button"
                        onClick={() =>
                          voiceService.speak(
                            q.category === 'cipher'
                              ? cipherTextForSpeech(q.explanation)
                              : q.explanation,
                            { dynamic: true, force: true }
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
                      >
                        <Volume2 size={13} /> Çözümü Dinle
                      </button>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed break-words">
                    {q.category === 'cipher' ? <CipherText text={q.explanation} /> : q.explanation}
                  </p>
                </div>
              </div>

              <button
                onClick={handleNextMistake}
                className="w-full sm:w-auto px-5 py-3 rounded-xl sm:rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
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
      <div className="min-h-screen bg-slate-50 p-4 pb-28 flex items-center justify-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'summary',
            questionKey: '',
            category: 'review',
            autoSpeak: false,
          }}
        />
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
  // EKRAN 8: BİLSEM DENEME SINAVI
  // ==========================================
  if (screen === 'exam_running' && examQuestions[examIndex]) {
    const currentQ = examQuestions[examIndex];
    const isLowTime = examTimeLeft <= 10;

    return (
      <div className="min-h-screen bg-slate-50 p-4 pb-24 flex flex-col items-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'exam',
            questionKey: `exam_${activeExamMeta.number}_${examIndex}_${currentQ.id || examIndex}`,
            questionText: cipherTextForSpeech(currentQ.voiceText || currentQ.promptText || ''),
            category: currentQ.category || 'matrix',
            isAnswered: false,
            autoSpeak: true,
          }}
        />
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => setScreen('home')}
              className="text-sm font-bold text-slate-500 hover:text-red-600 cursor-pointer"
            >
              Çıkış
            </button>

            <div className="font-extrabold text-slate-800 text-sm sm:text-base">
              {activeExamMeta.title}: {examIndex + 1} / {examQuestions.length} • Sv. {currentQ.difficulty || currentQ.level || 1}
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

          {currentQ.category === 'cipher' ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200">
              <CipherQuestionBoard question={currentQ} />
            </div>
          ) : currentQ.category === 'part_whole' ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 space-y-5">
              <p className="text-center font-extrabold text-slate-800">{currentQ.promptText}</p>
              <PartWholeQuestionVisual visualData={currentQ.visualData} size={320} />
            </div>
          ) : (
            <div className="space-y-3">
              {currentQ.promptText && currentQ.category !== 'matrix' && (
                <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200 text-center font-extrabold text-slate-800">
                  {currentQ.promptText}
                </div>
              )}
              {currentQ.visualData && (
                <QuestionBoard visualData={currentQ.visualData} accent="indigo" />
              )}
            </div>
          )}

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
                {opt.visualData ? (
                  <VisualAnswer option={opt} size={72} />
                ) : opt.type === 'symbols' ? (
                  <CipherSymbolStrip symbols={opt.values || []} size="sm" />
                ) : opt.kind === 'quad' ? (
                  <ShapeSvg kind="quad" slices={opt.slices} color={opt.color} size={72} />
                ) : opt.value !== undefined ? (
                  <span className="pt-2 text-lg font-black text-slate-800 text-center">{opt.value}</span>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 pt-3 flex-wrap">
                    {(opt.values || []).map((value, index) => (
                      <span
                        key={`${value}-${index}`}
                        className="min-w-9 h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-800"
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                )}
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
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 pb-24 flex flex-col items-center">
        <AppScreenHelperBridge
          config={{
            visible: true,
            mode: 'summary',
            questionKey: '',
            category: 'exam',
            autoSpeak: false,
          }}
        />
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-2">🏆</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {activeExamMeta.title} Tamamlandı!
            </h1>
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
                    <p className="text-xs text-slate-600 mt-0.5">
                      {res.question.category === 'cipher'
                        ? <CipherText text={res.question.explanation} />
                        : res.question.explanation}
                    </p>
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
              onClick={() => {
                setHomeTab('exams');
                setScreen('home');
              }}
              className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Deneme Listesine Dön
            </button>
            <button
              onClick={() => startMiniExam(activeExamMeta)}
              className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
            >
              Tekrar Çöz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}