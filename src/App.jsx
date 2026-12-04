import { lazy, Suspense, useState, useEffect, useRef, useCallback } from 'react';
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
  Lock,
  Award,
  Timer,
  Play,
  X,
  EyeOff,
  RotateCcw,
  Gift,
} from 'lucide-react';
import { GRADE_RULES } from './config/gradeRules';
import { DAILY_GIFT_AVATAR, getRewardForStep } from './config/rewards';
import { storageService, getProfileBadges } from './services/storageService';
import { voiceService } from './services/voiceService';
import { soundService } from './services/soundService';
import { createAdaptiveCategoryPlan, getAdaptiveDifficulty } from './services/adaptiveLearning';
import { TEST_MODULES } from './config/catalog';
import {
  MATRIX_LEVEL_INFO,
  generateMatrixTour,
  generateMiniExamQuestions,
} from './engines/matrixEngine';
import { generateCipherTour } from './engines/cipherEngine';
import { generatePartWholeTour } from './engines/partWholeEngine';
import { makeLogicQuestion } from './engines/logicEngine';
import { ShapeSvg } from './components/ShapeSvg';
import { CipherSymbolStrip, CipherText, cipherTextForSpeech } from './components/CipherSymbol';
import { CipherQuestionBoard } from './components/CipherQuestionBoard';
import { PartWholeRuleExample } from './components/PartWholeRuleExample';
import { ParentModal } from './components/ParentModal';
import { HomeHub } from './components/HomeHub';
import { RewardWalletModal } from './components/RewardWalletModal';
import { ChestRevealModal } from './components/ChestRevealModal';
import { AuditCenterModal } from './components/AuditCenterModal';
import { FlagQuestionButton } from './components/FlagQuestionButton';
import { useEscapeKey } from './hooks/useEscapeKey';
import { useDialogFocus } from './hooks/useDialogFocus';
import { AnimatedAvatar } from './components/AnimatedAvatar';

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

const AVATARS = ['🐱', '🦊', '🦉', '🦁', '🐼', '🚀', '🦄'];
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

function buildAdventureBatch(profile, node) {
  const count = node.questionCount || 5;
  const categories = TEST_MODULES.filter((module) => module.active).map((module) => module.id);
  const plan = createAdaptiveCategoryPlan(profile, categories, count);
  const questions = [];
  plan.forEach((category) => {
    questions.push(generateAdventureQuestion(profile, category, questions));
  });
  return questions;
}

function getAdventureDifficulty(profile, category) {
  return getAdaptiveDifficulty(profile, category);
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

function generateAdventureQuestion(profile, category, existingQuestions = []) {
  const difficulty = getAdventureDifficulty(profile, category);
  const generate = (attempt = 0) => {
    if (category === 'cipher') return generateCipherTour(profile.grade, difficulty, 1)[0];
    if (category === 'part_whole') {
      return generatePartWholeTour(profile.grade, difficulty, 1)[0];
    }
    if (category === 'matrix') return generateMatrixTour(profile.grade, difficulty, 1)[0];
    return makeLogicQuestion(category, profile.grade, existingQuestions.length + attempt, difficulty);
  };

  const signatures = new Set(existingQuestions.map(getQuestionSignature));
  let question = generate();
  for (let attempt = 1; attempt <= 6 && signatures.has(getQuestionSignature(question)); attempt += 1) {
    question = generate(attempt);
  }

  return {
    ...question,
    id: `${question.id}_adaptive_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    adaptive: true,
  };
}

function buildExamBatch(grade, count) {
  const questions = [];
  const matrixCount = Math.ceil(count * 0.5);
  const cipherCount = Math.ceil(count * 0.25);
  const partWholeCount = count - matrixCount - cipherCount;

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

  return questions.sort((a, b) => (a.difficulty || a.level || 1) - (b.difficulty || b.level || 1));
}

function QuestionBoard({ visualData, accent = 'indigo', compact = false, blankMark = true }) {
  const blankBorder =
    accent === 'rose'
      ? 'border-dashed border-rose-400 bg-rose-50/70'
      : 'border-dashed border-indigo-400 bg-indigo-50/70';
  const blankText = accent === 'rose' ? 'text-rose-500' : 'text-indigo-500';
  const boardPadding = compact ? 'p-1 rounded-xl' : 'p-5 sm:p-7 rounded-3xl';
  const cellSize = compact ? 'w-9 h-9 rounded-lg' : 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl';

  if (visualData?.layout === 'sequence') {
    const seq = visualData.sequence || [];
    return (
      <div className={`bg-white ${boardPadding} shadow-sm border border-slate-200 flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-2 sm:gap-3'}`}>
        {seq.map((cell, idx) => (
          <div key={idx} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`${cellSize} border-2 flex items-center justify-center ${
                cell === null ? blankBorder : 'border-slate-200 bg-slate-50'
              }`}
            >
              {cell ? (
                <ShapeSvg {...cell} size={compact ? 24 : 62} />
              ) : (
                blankMark && <span className={`text-2xl sm:text-4xl font-black ${blankText}`}>?</span>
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
    <div className={`bg-white ${boardPadding} shadow-sm border border-slate-200 flex justify-center`}>
      <div
        className={`grid ${compact ? 'gap-0.5' : 'gap-3'}`}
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
              <ShapeSvg {...cell} size={compact ? 26 : gridSize === 2 ? 78 : 68} />
            ) : (
              blankMark && <span className={`text-2xl sm:text-4xl font-black ${blankText}`}>?</span>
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
  const [homeTab, setHomeTab] = useState('adventure');

  // Modallar
  const [showBadges, setShowBadges] = useState(false);
  const badgesDialogRef = useRef(null);
  useEscapeKey(() => setShowBadges(false), showBadges);
  useDialogFocus(badgesDialogRef, showBadges);
  const [showWallet, setShowWallet] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [finalChestReward, setFinalChestReward] = useState(null);

  // Yeni profil formu
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState(1);
  const [newAvatar, setNewAvatar] = useState('🐱');
  const [profileCreateError, setProfileCreateError] = useState('');

  // Matris & Macera Turu durumu
  const [activeAdventureNode, setActiveAdventureNode] = useState(null);
  const [adventureDiscovery, setAdventureDiscovery] = useState(null);
  const [tourLevel, setTourLevel] = useState(1);
  const [tourQuestions, setTourQuestions] = useState([]);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourSelectedId, setTourSelectedId] = useState(null);
  const [tourCorrect, setTourCorrect] = useState(0);
  const [tourTimeMs, setTourTimeMs] = useState(0);
  const [tourResult, setTourResult] = useState(null);
  const [tourCategoryResults, setTourCategoryResults] = useState({});
  const [memoryPreview, setMemoryPreview] = useState({ key: null, hidden: true });
  const questionStartRef = useRef(Date.now());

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

  const refreshProfiles = useCallback(() => {
    setProfiles(storageService.getProfiles());
    setActiveProfile(storageService.getActiveProfile());
  }, []);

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
    }
  }, [
    activeExamMeta,
    activeProfile,
    examIndex,
    examQuestions,
    examResults,
    refreshProfiles,
  ]);

  useEffect(() => {
    const unsubscribe = storageService.subscribeCloud(() => {
      refreshProfiles();
    });
    return () => unsubscribe && unsubscribe();
  }, [refreshProfiles]);

  useEffect(() => {
    if (!activeProfile) return;
    soundService.setVolume(
      activeProfile.voiceEnabled ? (activeProfile.soundVolume ?? 0.7) : 0
    );
  }, [activeProfile]);

  useEffect(() => {
    if (!memoryPreviewKey) return undefined;
    const timer = window.setTimeout(() => {
      setMemoryPreview({ key: memoryPreviewKey, hidden: true });
    }, memoryPreviewDurationMs);
    return () => window.clearTimeout(timer);
  }, [memoryPreviewKey, memoryPreviewDurationMs]);

  useEffect(() => {
    return () => voiceService.stop();
  }, [screen]);

  // Deneme geri sayım zamanlayıcısı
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
  }, [screen, examTimeLeft, examIndex, submitExamAnswer]);

  const handleToggleVoice = () => {
    if (!activeProfile) return;
    const nextVal = !activeProfile.voiceEnabled;
    if (!nextVal) {
      voiceService.stop();
      soundService.setVolume(0);
    } else {
      soundService.setVolume(activeProfile.soundVolume ?? 0.7);
      soundService.playClick();
    }
    storageService.updateProfileSettings(activeProfile.id, { voiceEnabled: nextVal });
    refreshProfiles();
  };

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    let created;
    try {
      created = storageService.createProfile({
        name: newName,
        grade: newGrade,
        avatar: newAvatar,
      });
    } catch (error) {
      setProfileCreateError(error.message || 'Profil oluşturulamadı.');
      return;
    }
    setProfileCreateError('');
    soundService.playClick();
    setNewName('');
    refreshProfiles();
    setActiveProfile(created);
    setScreen('home');
    if (created.avatar === '🐱' && created.voiceEnabled) {
      sessionStorage.setItem(`bilsem_cat_welcome_${created.id}`, 'shown');
      window.setTimeout(() => {
        voiceService.speak(
          `Merhaba ${created.name}! Ben Bilsem kedin. Matris, şifreleme, parça bütün ve eğlenceli oyunlarla bugün zekanı geliştirebilirsin.`,
          { rate: 0.88 }
        );
      }, 700);
    }
  };

  const handleSelectProfile = (profile) => {
    soundService.playClick();
    storageService.setActiveProfile(profile.id);
    refreshProfiles();
    setScreen('home');
    if (profile.avatar === '🐱' && profile.voiceEnabled) {
      sessionStorage.setItem(`bilsem_cat_welcome_${profile.id}`, 'shown');
      window.setTimeout(() => {
        voiceService.speak(
          `Tekrar hoş geldin ${profile.name}! Bilsem kedin bugün seninle matris, şifreleme, parça bütün ve atölye oyunlarını keşfedebilir.`,
          { rate: 0.88 }
        );
      }, 700);
    }
  };

  const handleDeleteProfile = (e, id) => {
    e.stopPropagation();
    storageService.deleteProfile(id);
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
  const startAdventureNode = (node) => {
    if (!activeProfile || !node) return;
    if (activeProfile.voiceEnabled) soundService.playClick();

    const list = buildAdventureBatch(activeProfile, node);
    const firstCategory = list[0]?.category || 'matrix';
    const module = TEST_MODULES.find((item) => item.id === firstCategory);
    const hints = {
      matrix: ['Örüntü İpucu', 'Şekil, renk, yön veya adette hangi kural değişiyor? Bir örüntü adımı ilerle.'],
      cipher: ['Şifre İpucu', 'Önce sembolleri eşleştir, sonra hedef dizideki sıra ve yerleri kontrol et.'],
      part_whole: ['Parça-Bütün İpucu', 'Parçaları birleştir; birleşen veya ortak dilimleri sorudaki kurala göre incele.'],
      analogy: ['Benzeşim İpucu', 'İlk iki öğe arasındaki ilişkiyi bul ve aynı ilişkiyi diğer çiftte uygula.'],
      memory: ['Bellek İpucu', 'Kısa süre gösterilen diziyi dikkatle incele; sonra hatırladığın öğeyi seç.'],
      spatial: ['Uzamsal Düşünme İpucu', 'Küp yığınlarında görünmeyen alt küpleri de say; görünüş sorularında her sırayı dikkatle karşılaştır.'],
      shadow_reflection: ['Gölge ve Yansıma İpucu', 'Ayna eksenini belirle; yatay ve dikey yansımada değişen yönleri ayrı düşün.'],
      number_sequence: ['Sayı Dizisi İpucu', 'Ardışık sayılar arasındaki artış veya azalış miktarını karşılaştır.'],
      verbal_antonym: ['Kelime İpucu', 'Kelimenin anlamını düşün ve ona karşıt olan anlamı seç.'],
    };
    const [hintTitle, hintText] = hints[firstCategory] || [
      `${module?.title || 'Beceri'} İpucu`,
      'Soruyu dikkatle incele ve seçenekleri verilen kurala göre karşılaştır.',
    ];
    setActiveAdventureNode(node);
    setAdventureDiscovery({
      node,
      category: firstCategory,
      emoji: module?.emoji || '🧩',
      title: hintTitle,
      text: hintText,
    });
    setTourLevel(node.level);
    setTourQuestions(list);
    setTourIndex(0);
    setTourSelectedId(null);
    setTourCorrect(0);
    setTourCategoryResults({});
    setTourTimeMs(0);
    setTourResult(null);
    setScreen('adventure_discovery');

  };

  useEffect(() => {
    const currentQuestion = tourQuestions[tourIndex];
    if (screen === 'practice_matrix' && activeProfile?.voiceEnabled && currentQuestion?.voiceText) {
      voiceService.speak(currentQuestion.voiceText);
    }
  }, [screen, activeProfile?.voiceEnabled, tourQuestions, tourIndex]);

  const grantStepChestReward = (step, advanceMap = true) => {
    const latest = storageService.getActiveProfile() || activeProfile;
    if (!latest) return;

    const claimedSteps = Array.isArray(latest.adventureClaimedSteps)
      ? latest.adventureClaimedSteps
      : [];
    if (claimedSteps.includes(step)) return;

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
    setTourTimeMs(0);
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

    if (isCorrect) setTourCorrect((c) => c + 1);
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
    refreshProfiles();

    if (activeProfile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();

      setTimeout(() => {
        voiceService.speak(isCorrect ? 'Harika, doğru cevap!' : cipherTextForSpeech(currentQ.explanation));
      }, 280);
    }
  };

  const handleNextTourQuestion = () => {
    if (tourIndex + 1 < tourQuestions.length) {
      const nextIdx = tourIndex + 1;
      let nextQuestion = tourQuestions[nextIdx];
      if (activeAdventureNode) {
        const latestProfile = storageService.getActiveProfile() || activeProfile;
        const existingQuestions = tourQuestions.filter((_, index) => index !== nextIdx);
        nextQuestion = generateAdventureQuestion(
          latestProfile,
          nextQuestion.category || 'matrix',
          existingQuestions
        );
        setTourQuestions((questions) =>
          questions.map((question, index) => (index === nextIdx ? nextQuestion : question))
        );
      }
      setTourIndex(nextIdx);
      setTourSelectedId(null);
      questionStartRef.current = Date.now();

      if (activeProfile?.voiceEnabled) {
        soundService.playClick();
        if (nextQuestion?.voiceText) {
          voiceService.speak(nextQuestion.voiceText);
        }
      }
    } else if (activeAdventureNode) {
      const latest = storageService.getActiveProfile() || activeProfile;
      const total = tourQuestions.length;
      const passed = tourCorrect >= (activeAdventureNode.minCorrect || 4);
      const ratio = total > 0 ? tourCorrect / total : 0;

      let earnedLevelStars = 0;
      if (ratio >= 0.95) earnedLevelStars = 3;
      else if (ratio >= 0.8) earnedLevelStars = 2;
      else if (ratio >= 0.5) earnedLevelStars = 1;

      const prevStep = latest.adventureStep || 1;
      const unlockedNewStep = passed && prevStep <= activeAdventureNode.step;
      const claimedSteps = Array.isArray(latest.adventureClaimedSteps)
        ? latest.adventureClaimedSteps
        : [];
      const hasPendingFinalChest =
        Boolean(activeAdventureNode.isFinal) && passed && !claimedSteps.includes(16);

      // Final sandığı açılırken 100 yıldız verileceği için burada çift eklenmez
      const bonusStars =
        passed && !hasPendingFinalChest ? activeAdventureNode.bonusStars || 25 : 0;

      if (passed) {
        const prevStarsMap = latest.adventureStars || {};
        const bestForStep = Math.max(prevStarsMap[activeAdventureNode.step] || 0, earnedLevelStars);

        storageService.updateProfileSettings(latest.id, {
          stars: (latest.stars || 0) + bonusStars,
          adventureStep: Math.max(prevStep, activeAdventureNode.step + 1),
          adventureStars: {
            ...prevStarsMap,
            [activeAdventureNode.step]: bestForStep,
          },
          adventureDaily: buildNextAdventureDaily(latest),
          adventureHistory: [
            {
              step: activeAdventureNode.step,
              title: activeAdventureNode.title,
              date: new Date().toISOString(),
              correct: tourCorrect,
              total,
              accuracy: total > 0 ? Math.round((tourCorrect / total) * 100) : 0,
              categories: tourCategoryResults,
              stars: earnedLevelStars,
            },
            ...(latest.adventureHistory || []),
          ].slice(0, 50),
        });
        refreshProfiles();
      }

      setTourResult({
        isAdventure: true,
        adventureNode: activeAdventureNode,
        passed,
        earnedLevelStars,
        unlockedNewLevel: unlockedNewStep,
        nextLevel: activeAdventureNode.step + 1,
        bonusStars,
        hasPendingFinalChest,
        correct: tourCorrect,
        total,
        avgTimeSec: Number((tourTimeMs / total / 1000).toFixed(1)),
      });
      if (latest?.voiceEnabled) soundService.playFanfare();
      setScreen('practice_tour_done');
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
    const reviewCategories = [
      'symmetry',
      'rotate_look',
      'constellation',
      'memory_wheel',
      'balance_scale',
      'rhythm_repeat',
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
        setTimeout(() => {
          voiceService.speak('Süpersin, bu soruyu artık doğru çözdün!');
        }, 280);
      }
    } else if (activeProfile.voiceEnabled) {
      soundService.playWrong();
      setTimeout(() => {
        voiceService.speak(cipherTextForSpeech(q.explanation));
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
      voiceService.speak(`${meta.title} başladı. Sorular kolaydan zora ilerleyecek, başarılar!`);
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
                    <AnimatedAvatar emoji={p.avatar} size="sm" />
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.grade}. Sınıf • {GRADE_RULES[p.grade].programLabel} • ⭐ {p.stars}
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
              onChange={(e) => {
                setNewName(e.target.value);
                setProfileCreateError('');
              }}
              placeholder="Öğrencinin adı..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg"
              required
            />
            {profileCreateError && (
              <p role="alert" className="text-sm font-bold text-red-600">{profileCreateError}</p>
            )}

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
                    <span>{g}. Sınıf</span>
                    <span className="block text-[9px] leading-tight font-semibold">
                      {g === 4 ? 'İleri Gelişim' : 'BİLSEM düzeyi'}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {GRADE_RULES[newGrade].programLabel}
                {newGrade === 4 && ' — 4. sınıf BİLSEM öğrenci tanılama sınav düzeyi değildir.'}
              </p>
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
                    {av === '🐱' ? (
                      <AnimatedAvatar emoji={av} size="sm" motion="idle" />
                    ) : av}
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
  // EKRAN 2: 4 SEKMELİ ANA MENÜ
  // ==========================================
  if (screen === 'home') {
    const badges = getProfileBadges(activeProfile);
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    return (
      <>
        <HomeHub
          activeProfile={activeProfile}
          homeTab={homeTab}
          onChangeTab={(tab) => {
            if (activeProfile.voiceEnabled) soundService.playClick();
            setHomeTab(tab);
          }}
          onToggleVoice={handleToggleVoice}
          onOpenBadges={() => setShowBadges(true)}
          onOpenWallet={() => setShowWallet(true)}
          onOpenParent={() => setShowParent(true)}
          onOpenAudit={() => setShowAudit(true)}
          onSwitchProfile={() => setScreen('profiles')}
          onOpenMatrixLevels={openMatrixLevels}
          onOpenTestModule={(modId) => {
            if (modId === 'matrix') openMatrixLevels();
            else if (modId === 'cipher') setScreen('game_cipher');
            else if (modId === 'analogy') setScreen('game_analogy');
            else if (modId === 'number_sequence') setScreen('game_number_sequence');
            else if (modId === 'verbal_antonym') setScreen('game_verbal_antonym');
            else if (modId === 'part_whole') setScreen('game_part_whole');
            else if (modId === 'memory') setScreen('game_memory');
            else if (modId === 'spatial') setScreen('game_spatial');
            else if (modId === 'shadow_reflection') setScreen('game_shadow_reflection');
          }}
          onOpenWorkshopGame={(gameId) => {
            if (gameId === 'symmetry') setScreen('game_symmetry');
            else if (
              gameId === 'rotate_look' ||
              gameId === 'constellation' ||
              gameId === 'memory_wheel' ||
              gameId === 'balance_scale' ||
              gameId === 'rhythm_repeat'
            ) setScreen(`game_${gameId}`);
          }}
          onStartExam={(exam) => startMiniExam(exam)}
          onStartTabletSimulation={() => setScreen('tablet_simulation')}
          onStartMistakeReview={startMistakeReview}
          onStartAdventureNode={startAdventureNode}
          onClaimAdventureEgg={handleClaimAdventureEgg}
          onClaimDailyGift={handleClaimDailyGift}
          onEquipAvatar={handleEquipAvatar}
        />

        {showWallet && (
          <RewardWalletModal
            profile={activeProfile}
            onClose={() => setShowWallet(false)}
            onEquipAvatar={handleEquipAvatar}
            onRedeemCoupon={handleRedeemCoupon}
            onSaveCustomCoupons={handleSaveCustomCoupons}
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
    return (
      <div className="min-h-screen bg-lime-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-lime-200 shadow-sm p-6 space-y-5">
          <span className="inline-flex px-3 py-1 rounded-full bg-lime-100 text-lime-800 text-xs font-black">
            Durak {adventureDiscovery.node.step} • Keşfet
          </span>
          <div className="text-center space-y-2">
            <div className="text-5xl">
              {adventureDiscovery.emoji}
            </div>
            <h1 className="text-2xl font-black text-slate-900">{adventureDiscovery.title}</h1>
            <p className="text-slate-600 leading-relaxed">{adventureDiscovery.text}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
            <strong>Görev sırası:</strong> keşfet, uygula, doğru sonuca ulaş ve durakta ilerle.
          </div>
          <button
            onClick={() => {
              questionStartRef.current = Date.now();
              setScreen('practice_matrix');
            }}
            className="w-full py-3.5 rounded-2xl bg-lime-600 hover:bg-lime-700 text-white font-black cursor-pointer"
          >
            Göreve Başla
          </button>
        </div>
      </div>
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
    screen === 'game_balance_scale' ||
    screen === 'game_rhythm_repeat'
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
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Soru modülü yükleniyor...</div>}>
        <PartWholeGame
          profile={activeProfile}
          onBack={() => {
            setHomeTab('tests');
            setScreen('home');
          }}
          onProfileUpdated={refreshProfiles}
        />
      </Suspense>
    );
  }
  if (screen === 'game_cipher') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Oyun yükleniyor...</div>}>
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
    screen === 'game_number_sequence' ||
    screen === 'game_verbal_antonym' ||
    screen === 'game_memory' ||
    screen === 'game_spatial' ||
    screen === 'game_shadow_reflection'
  ) {
    const category = screen.replace('game_', '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 grid place-items-center font-bold">Modül yükleniyor...</div>}>
      <LogicGame
        profile={activeProfile}
        category={category}
        onBack={() => {
          setHomeTab('tests');
          setScreen('home');
        }}
        onProfileUpdated={refreshProfiles}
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
                  className={`p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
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
      <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => {
                voiceService.stop();
                if (activeAdventureNode) {
                  setActiveAdventureNode(null);
                  setHomeTab('adventure');
                  setScreen('home');
                } else {
                  setScreen('matrix_levels');
                }
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> {activeAdventureNode ? 'Harita' : 'Seviyeler'}
            </button>

            <div className="font-extrabold text-slate-800 text-sm sm:text-base">
              {activeAdventureNode
                ? `Durak ${activeAdventureNode.step} • Soru ${tourIndex + 1} / ${tourQuestions.length}`
                : `Seviye ${tourLevel} • Soru ${tourIndex + 1} / ${tourQuestions.length}`}
            </div>

            <div className="flex items-center gap-2">
               <FlagQuestionButton
                profile={activeProfile}
                 category={question.category || 'matrix'}
                grade={activeProfile.grade}
                level={tourLevel}
                question={question}
                onSaved={refreshProfiles}
              />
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

          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                activeAdventureNode ? 'bg-lime-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${((tourIndex + 1) / tourQuestions.length) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50 border border-indigo-100 px-5 py-3.5 rounded-2xl">
            <div>
              {activeAdventureNode && (
                <span className="inline-flex mb-1 px-2 py-0.5 rounded-full bg-white/80 text-indigo-700 text-xs font-extrabold">
                  Sana göre • Seviye {question.difficulty || question.level || 1}
                </span>
              )}
              <p className="font-bold text-indigo-950 text-base sm:text-lg">{question.promptText}</p>
            </div>
            <button
              onClick={() => voiceService.speak(question.voiceText)}
              title="Soruyu Sesli Oku"
              className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          {question.category === 'memory' && !memoryHidden ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-rose-200 text-center">
              <p className="mb-4 text-sm font-bold text-rose-800">Diziyi 5 saniye incele ve aklında tut.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {(question.questionData.sequence || []).map((item, index) => (
                  <span key={`${item}-${index}`} className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 font-bold text-rose-900">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ) : question.category === 'cipher' ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200">
              <CipherQuestionBoard question={question} showPrompt={false} />
            </div>
          ) : question.category === 'part_whole' ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200">
              <PartWholeRuleExample example={question.visualData.ruleExample} />
              <div
                className="grid gap-2 max-w-sm mx-auto"
                style={{ gridTemplateColumns: `repeat(${question.visualData.gridSize}, minmax(0, 1fr))` }}
              >
                {question.visualData.grid.flat().map((cell, cellIndex) => (
                  <div key={cellIndex} className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center">
                    {cell ? <ShapeSvg {...cell} size={question.visualData.gridSize === 2 ? 92 : 74} /> : <span className="text-3xl font-black text-lime-600">?</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : question.visualData?.kind ? (
            <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 flex justify-center">
              <ShapeSvg {...question.visualData} size={220} />
            </div>
          ) : question.visualData ? (
            <QuestionBoard visualData={question.visualData} accent="indigo" />
          ) : null}

          <div
            className={`grid gap-3 ${
              question.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {memoryHidden && question.options.map((opt) => {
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
                  {opt.visualData ? (
                    <ShapeSvg {...opt.visualData} size={64} />
                  ) : opt.type === 'symbols' ? (
                    <CipherSymbolStrip symbols={opt.values || []} size="sm" />
                  ) : opt.kind === 'quad' ? (
                    <ShapeSvg kind="quad" slices={opt.slices} color={opt.color} size={72} />
                  ) : (
                    <div className="flex gap-1.5 pt-3 flex-wrap justify-center">
                      {(opt.values || (opt.value !== undefined ? [opt.value] : [])).map((value, index) => (
                        <span key={`${value}-${index}`} className="min-w-9 h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-800">
                          {value}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`sticky bottom-2 z-30 shadow-xl p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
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
                  <p className="text-sm text-slate-700 mt-0.5">
                    {question.category === 'cipher'
                      ? <CipherText text={question.explanation} />
                      : question.explanation}
                  </p>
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
  // EKRAN 5: TUR & MACERA BİTİŞ ÖZETİ
  // ==========================================
  if (screen === 'practice_tour_done' && tourResult) {
    const isAdv = tourResult.isAdventure;
    const advNode = tourResult.adventureNode;
    const canOpenFinalChest =
      tourResult.hasPendingFinalChest &&
      !(activeProfile.adventureClaimedSteps || []).includes(16);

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
              {isAdv
                ? tourResult.passed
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
                  : tourResult.unlockedNewLevel
                  ? `🚀 Harika! Durak ${advNode.step + 1} kilidi açıldı (+${tourResult.bonusStars} ⭐ bonus)!`
                  : tourResult.passed
                  ? `Süper performans! (+${tourResult.bonusStars} ⭐ bonus)`
                  : `Bu durağı geçmek için en az ${advNode.minCorrect} doğru yapmalısın. Tekrar deneyebilirsin!`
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
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {tourResult.correct} / {tourResult.total}
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
              <div className="text-xs font-bold text-indigo-700">Ort. Süre</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">{tourResult.avgTimeSec} sn</div>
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
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => startAdventureNode(advNode)}
                className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Tekrar Dene
              </button>
              <button
                onClick={() => {
                  setActiveAdventureNode(null);
                  setHomeTab('adventure');
                  setScreen('home');
                }}
                className="flex-1 py-3.5 rounded-2xl bg-lime-600 hover:bg-lime-700 text-white font-extrabold cursor-pointer"
              >
                Haritaya Dön
              </button>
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
      'balance_scale',
      'rhythm_repeat',
    ];
    const isCorrect = reviewCategories.includes(q.category)
      ? mistakeSelectedId === 'reviewed'
      : mistakeSelectedId === q.correctOptionId;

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
              onClick={() => voiceService.speak(q.voiceText || q.promptText)}
              title="Soruyu Sesli Oku"
              className="p-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          {[
            'symmetry',
            'rotate_look',
            'constellation',
            'memory_wheel',
            'balance_scale',
            'rhythm_repeat',
          ].includes(q.category) ? (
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
                      : q.category === 'balance_scale'
                      ? 'Terazi'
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
          ) : q.category === 'memory' && !memoryHidden ? (
            <div className="bg-white border border-rose-200 rounded-3xl p-5 text-center">
              <p className="mb-3 text-sm font-bold text-rose-800">Diziyi 5 saniye incele ve aklında tut.</p>
              {q.visualData?.layout ? (
                <QuestionBoard visualData={q.visualData} accent="rose" blankMark={false} />
              ) : (
                <div className="flex flex-wrap justify-center gap-2">
                  {(q.questionData?.sequence || []).map((item, index) => (
                    <span key={`${item}-${index}`} className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 font-bold text-rose-900">
                      {item}
                    </span>
                  ))}
                </div>
              )}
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
              <PartWholeRuleExample example={q.visualData.ruleExample} />
              <QuestionBoard visualData={q.visualData} accent="rose" blankMark />
            </div>
          ) : q.visualData?.kind ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-4 flex justify-center">
              <ShapeSvg {...q.visualData} size={220} />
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
                    {opt.visualData?.kind ? (
                      <ShapeSvg {...opt.visualData} size={100} />
                    ) : opt.visualData?.layout ? (
                      <QuestionBoard
                        visualData={opt.visualData}
                        accent="rose"
                        compact
                        blankMark={q.category !== 'memory'}
                      />
                    ) : opt.visualData ? (
                      <ShapeSvg {...opt.visualData} size={64} />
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
             className={`sticky bottom-2 z-30 shadow-xl p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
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
                  <p className="text-sm text-slate-700 mt-0.5">
                    {q.category === 'cipher' ? <CipherText text={q.explanation} /> : q.explanation}
                  </p>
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
  // EKRAN 8: BİLSEM DENEME SINAVI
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
              <PartWholeRuleExample example={currentQ.visualData.ruleExample} />
              <div
                className="grid gap-2 max-w-sm mx-auto"
                style={{ gridTemplateColumns: `repeat(${currentQ.visualData.gridSize}, minmax(0, 1fr))` }}
              >
                {currentQ.visualData.grid.flat().map((cell, cellIndex) => (
                  <div
                    key={cellIndex}
                    className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center"
                  >
                    {cell ? (
                      <ShapeSvg {...cell} size={currentQ.visualData.gridSize === 2 ? 92 : 74} />
                    ) : (
                      <span className="text-3xl font-black text-emerald-500">?</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <QuestionBoard visualData={currentQ.visualData} accent="indigo" />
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
                  <ShapeSvg {...opt.visualData} size={64} />
                ) : opt.type === 'symbols' ? (
                  <CipherSymbolStrip symbols={opt.values || []} size="sm" />
                ) : opt.kind === 'quad' ? (
                  <ShapeSvg kind="quad" slices={opt.slices} color={opt.color} size={72} />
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
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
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