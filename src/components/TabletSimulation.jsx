import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Timer,
  Volume2,
} from 'lucide-react';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { cipherTextForSpeech } from '../utils/cipherSpeech';
import { VisualRuleCue } from './VisualRuleCue';
import { MemoryCountdownBar } from './MemoryCountdownBar';
import { StickyExamActionBar } from './StickyFeedbackBar';
import { scrollToTopInstant } from '../utils/scrollTop';
import { validateAndHealQuestion } from '../utils/questionHealthGuard';
import {
  ExamCategoryReport,
  ExamExitConfirmModal,
  ExamOptionContent,
  ExamReviewPanel,
  ExamVisualBoard,
} from './ExamReviewView';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getGradeLabel } from '../config/gradeRules';
import { generateMatrixQuestion } from '../engines/matrixEngine';
import { generateVisualMemoryQuestion } from '../engines/memoryEngine';
import {
  EXAM_CATEGORY_LABELS,
  RECOMMENDED_COUNT_BY_GRADE,
  TABLET_SIMULATION_COUNTS,
  TABLET_SIMULATION_SECONDS_BY_GRADE,
  VISUAL_MEMORY_SECONDS_BY_GRADE,
  analyzeExamResults,
  generateTabletSimulationQuestions,
  getCutoffReference,
} from '../engines/tabletSimulationEngine';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/helperAvatarStore';

const COUNT_DESCRIPTIONS = {
  30: { label: 'Hızlı Prova', desc: 'Kısa süreyle sınav ısınması' },
  40: { label: 'Standart Prova', desc: 'Dengeli karma simülasyon' },
  60: { label: 'MEB 1. Sınıf', desc: '1. sınıf tam tablet ölçeği' },
  70: { label: 'MEB 2–3. Sınıf', desc: 'Üst sınıf tam tablet ölçeği' },
};

function getReferenceResult(grade, correct, total) {
  const cutoff = getCutoffReference(grade, total);
  if (!cutoff) return 'Bu sınıf için karşılaştırma eşiği verilmedi.';
  return correct >= cutoff
    ? `${total} soruluk ölçekte tahmini ${cutoff} doğru referansının üzerindesin.`
    : `${total} soruluk ölçekte tahmini ${cutoff} doğru referansına ${cutoff - correct} doğru kaldı.`;
}

export function TabletSimulation({ profile, onBack, onComplete, onStartMistakeReview }) {
  const grade = Number(profile?.grade) || 1;
  const isFirstGrade = grade === 1;
  const voiceEnabled = Boolean(profile?.voiceEnabled);
  const recommendedCount = RECOMMENDED_COUNT_BY_GRADE[grade] || 60;

  // 'intro' | 'warmup' | 'running' | 'saving' | 'save_error' | 'result' | 'review'
  const [phase, setPhase] = useState('intro');
  const [questionCount, setQuestionCount] = useState(recommendedCount);
  const [pureVisualMode, setPureVisualMode] = useState(isFirstGrade);
  const [includeWarmup, setIncludeWarmup] = useState(true);

  // 4-Adımlı İnteraktif MEB Alışma Ekranı durumu
  const [warmupStep, setWarmupStep] = useState(0);
  const [warmupAudioTested, setWarmupAudioTested] = useState(false);
  const [warmupTapQuestion, setWarmupTapQuestion] = useState(null);
  const [warmupTapSubmitted, setWarmupTapSubmitted] = useState(false);
  const [warmupMemoryQuestion, setWarmupMemoryQuestion] = useState(null);
  const [warmupMemoryHidden, setWarmupMemoryHidden] = useState(false);
  const [warmupMemorySubmitted, setWarmupMemorySubmitted] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [memoryHiddenIndex, setMemoryHiddenIndex] = useState(-1);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const resultsRef = useRef([]);
  const questionStartRef = useRef(0);
  const deadlineRef = useRef(0);
  const pausedRemainingMsRef = useRef(null);
  const advancingRef = useRef(false);
  const completedRef = useRef(false);
  const selectedOptionRef = useRef(null);
  const lastTickSecRef = useRef(-1);
  const timeoutsRef = useRef([]);
  const { announceSummary } = useHelperAvatar();

  const secondsPerQuestion = TABLET_SIMULATION_SECONDS_BY_GRADE[grade] || 60;
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[grade] || 5;
  const currentQuestion = phase === 'running' ? questions[index] : null;
  const isMemory = currentQuestion?.category === 'memory';
  const isChangedFrameMemory =
    isMemory && currentQuestion?.questionData?.mode === 'changed_frame';
  const isShowingMemory =
    phase === 'running' && isMemory && memoryHiddenIndex !== index;

  const clearScheduledTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn, delayMs) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((item) => item !== id);
      fn();
    }, delayMs);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    selectedOptionRef.current = selectedOptionId;
  }, [selectedOptionId]);

  useEffect(() => {
    return () => {
      clearScheduledTimeouts();
      voiceService.stop();
    };
  }, [clearScheduledTimeouts]);

  // Alışma 3. Adım (Bellek Kapanma Demosu) 4 saniye sonra deseni gizle
  useEffect(() => {
    if (phase !== 'warmup' || warmupStep !== 2 || warmupMemoryHidden) return undefined;
    const timer = window.setTimeout(() => {
      setWarmupMemoryHidden(true);
      if (voiceEnabled) soundService.playMemoryHide();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [phase, warmupStep, warmupMemoryHidden, voiceEnabled]);

  const beginRealExam = useCallback(() => {
    clearScheduledTimeouts();
    voiceService.stop();
    const now = Date.now();
    setIndex(0);
    setSelectedOptionId(null);
    selectedOptionRef.current = null;
    setTimeLeft(secondsPerQuestion);
    setMemoryHiddenIndex(-1);
    setResults([]);
    setShowExitConfirm(false);
    pausedRemainingMsRef.current = null;
    resultsRef.current = [];
    advancingRef.current = false;
    completedRef.current = false;
    lastTickSecRef.current = secondsPerQuestion;
    questionStartRef.current = now;
    deadlineRef.current = now + secondsPerQuestion * 1000;
    setPhase('running');
  }, [clearScheduledTimeouts, secondsPerQuestion]);

  const startSimulation = (count) => {
    try {
      clearScheduledTimeouts();
      voiceService.stop();
      if (voiceEnabled) soundService.playClick();

      const batch = generateTabletSimulationQuestions(grade, count, {
        visualOnly: pureVisualMode || isFirstGrade,
      });
      setQuestions(batch);
      setQuestionCount(count);
      setSummary(null);
      setSaveError('');
      setResults([]);
      resultsRef.current = [];
      setSelectedOptionId(null);
      selectedOptionRef.current = null;
      completedRef.current = false;
      advancingRef.current = false;
      setShowExitConfirm(false);

      if (includeWarmup) {
        setWarmupStep(0);
        setWarmupAudioTested(false);
        setWarmupTapQuestion(
          validateAndHealQuestion(
            () => generateMatrixQuestion(grade, 1),
            { screen: 'tablet_warmup', category: 'matrix', grade, level: 1 },
            3
          )
        );
        setWarmupTapSubmitted(false);
        setWarmupMemoryQuestion(
          validateAndHealQuestion(
            (attempt) => generateVisualMemoryQuestion(grade, 1, attempt * 5),
            { screen: 'tablet_warmup', category: 'memory', grade, level: 1 },
            3
          )
        );
        setWarmupMemoryHidden(false);
        setWarmupMemorySubmitted(false);
        setPhase('warmup');
      } else {
        const now = Date.now();
        setIndex(0);
        setTimeLeft(secondsPerQuestion);
        setMemoryHiddenIndex(-1);
        lastTickSecRef.current = secondsPerQuestion;
        questionStartRef.current = now;
        deadlineRef.current = now + secondsPerQuestion * 1000;
        setPhase('running');
      }
    } catch (error) {
      setSaveError(error.message || 'Simülasyon soruları oluşturulamadı.');
      setPhase('save_error');
    }
  };

  const submitAnswer = useCallback(
    (optionId, { fromTimeout = false } = {}) => {
      if (phase !== 'running' || advancingRef.current || !currentQuestion) return;
      advancingRef.current = true;
      voiceService.stop();

      const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
      // Süre dolduğunda öğrencinin önceden işaretlediği şık silinmez; sadece hiç seçim yoksa boş (null) sayılır
      const validOptionId = fromTimeout ? selectedOptionRef.current || null : optionId;
      const result = {
        question: currentQuestion,
        category: currentQuestion.category,
        selectedId: validOptionId,
        isCorrect: validOptionId !== null && validOptionId === currentQuestion.correctOptionId,
        responseTimeMs: Math.min(elapsedMs, secondsPerQuestion * 1000),
      };

      const nextResults = [...resultsRef.current, result];
      resultsRef.current = nextResults;

      if (index + 1 >= questions.length) {
        if (completedRef.current) return;
        completedRef.current = true;
        setPhase('saving');
        try {
          const savedSummary = onComplete(nextResults, {
            title: `Tablet Simülasyonu • ${questionCount} Soru`,
            questionCount,
          });
          if (!savedSummary) throw new Error('Simülasyon sonucu profile kaydedilemedi.');
          setResults(nextResults);
          setSummary({
            ...savedSummary,
            unanswered: nextResults.filter((item) => item.selectedId === null).length,
          });
          setPhase('result');
          if (voiceEnabled) soundService.playFanfare();
          scheduleTimeout(() => {
            announceSummary({
              areaTitle: 'Tablet Sınav Simülasyonu',
              category: 'exam',
              correct: savedSummary.correct,
              total: savedSummary.total,
              studentName: profile?.name,
            });
          }, 450);
        } catch (error) {
          completedRef.current = false;
          setSaveError(error.message || 'Sınav sonucu kaydedilemedi.');
          setPhase('save_error');
        }
        return;
      }

      if (voiceEnabled && !fromTimeout) soundService.playClick();
      const now = Date.now();
      questionStartRef.current = now;
      deadlineRef.current = now + secondsPerQuestion * 1000;
      lastTickSecRef.current = secondsPerQuestion;
      setTimeLeft(secondsPerQuestion);
      setSelectedOptionId(null);
      selectedOptionRef.current = null;
      setResults(nextResults);
      setIndex((previous) => previous + 1);
      advancingRef.current = false;
      scrollToTopInstant();
    },
    [
      announceSummary,
      currentQuestion,
      index,
      onComplete,
      phase,
      profile?.name,
      questionCount,
      questions.length,
      scheduleTimeout,
      secondsPerQuestion,
      voiceEnabled,
    ]
  );

  // Çıkış onay modalı zamanlayıcıyı duraklatır / devam ettirir
  const openExitConfirm = () => {
    if (showExitConfirm || phase !== 'running') return;
    pausedRemainingMsRef.current = Math.max(1000, deadlineRef.current - Date.now());
    setShowExitConfirm(true);
  };

  const cancelExitConfirm = () => {
    if (pausedRemainingMsRef.current !== null) {
      deadlineRef.current = Date.now() + pausedRemainingMsRef.current;
      pausedRemainingMsRef.current = null;
    }
    setShowExitConfirm(false);
  };

  // Sapmasız deadline tabanlı zamanlayıcı
  useEffect(() => {
    if (phase !== 'running' || showExitConfirm) return undefined;
    const timer = window.setInterval(() => {
      if (advancingRef.current) return;
      const remainingMs = deadlineRef.current - Date.now();
      const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft((previous) => (previous === remainingSeconds ? previous : remainingSeconds));

      if (
        remainingSeconds > 0 &&
        remainingSeconds <= 5 &&
        lastTickSecRef.current !== remainingSeconds
      ) {
        lastTickSecRef.current = remainingSeconds;
        if (voiceEnabled) soundService.playTick();
      }
      if (remainingMs <= 0) {
        submitAnswer(selectedOptionRef.current || null, { fromTimeout: true });
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [phase, index, showExitConfirm, submitAnswer, voiceEnabled]);

  // Her yeni soruda sayfayı anında en üste sıfırla
  useEffect(() => {
    if (phase === 'running' || phase === 'warmup') {
      scrollToTopInstant();
    }
  }, [phase, index, warmupStep]);

  // Görsel bellek önizleme zamanlayıcısı
  useEffect(() => {
    if (phase !== 'running' || !isMemory || memoryHiddenIndex === index || showExitConfirm) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setMemoryHiddenIndex(index);
      if (voiceEnabled) soundService.playMemoryHide();
    }, previewDurationSec * 1000);
    return () => window.clearTimeout(timer);
  }, [phase, index, isMemory, memoryHiddenIndex, previewDurationSec, showExitConfirm, voiceEnabled]);

  // Klavye kısayolları (A-E / 1-5 seç, Enter onayla)
  useEffect(() => {
    if (phase !== 'running' || showExitConfirm || !currentQuestion || isShowingMemory) {
      return undefined;
    }
    const opts = currentQuestion.options || [];
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toUpperCase();
      const byLetter = opts.find((o) => String(o.id).toUpperCase() === key);
      if (byLetter) {
        event.preventDefault();
        setSelectedOptionId(byLetter.id);
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= opts.length) {
        event.preventDefault();
        setSelectedOptionId(opts[num - 1].id);
        return;
      }
      if (event.key === 'Enter' && selectedOptionRef.current) {
        event.preventDefault();
        submitAnswer(selectedOptionRef.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, showExitConfirm, currentQuestion, isShowingMemory, submitAnswer]);

  const speakCurrentInstruction = useCallback(() => {
    if (!currentQuestion) return;
    const rawFallback =
      currentQuestion.voiceText ||
      currentQuestion.promptText ||
      'Soruyu dikkatle incele, seçeneği seç ve onayla.';
    const fallbackText =
      currentQuestion.category === 'cipher' ? cipherTextForSpeech(rawFallback) : rawFallback;
    voiceService.speak(fallbackText, {
      category: currentQuestion.category,
      audioKey: currentQuestion.audioKey || '',
      subMode: currentQuestion.questionData?.subMode || currentQuestion.questionData?.mode || '',
      tone: 'question',
    });
  }, [currentQuestion]);

  useEffect(() => {
    if (phase !== 'running' || !pureVisualMode || !voiceEnabled || !currentQuestion) {
      return undefined;
    }
    speakCurrentInstruction();
    return () => voiceService.stop();
  }, [phase, index, pureVisualMode, voiceEnabled, currentQuestion, speakCurrentInstruction]);

  useHelperAvatarSession({
    visible: phase === 'running' || phase === 'result',
    mode: phase === 'running' ? 'exam' : phase === 'result' ? 'summary' : 'hidden',
    questionKey:
      phase === 'running' && currentQuestion
        ? `tablet_run_${index}_${currentQuestion.id || index}`
        : '',
    questionText: currentQuestion
      ? cipherTextForSpeech(currentQuestion.voiceText || currentQuestion.promptText || '')
      : '',
    hintText: '',
    category: currentQuestion?.category || 'matrix',
    audioKey: currentQuestion?.audioKey || '',
    isAnswered: isShowingMemory,
    autoSpeak: phase === 'running' && !pureVisualMode,
    onRepeat: speakCurrentInstruction,
  });

  const analysis = useMemo(() => analyzeExamResults(results), [results]);

  // ======================================================
  // 1. GİRİŞ EKRANI (INTRO)
  // ======================================================
  if (phase === 'intro') {
    return (
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-5">
          <div className="text-center">
            <div className="text-4xl mb-2">📱</div>
            <h1 className="text-2xl font-black text-slate-900">MEB Uyumlu Tablet Sınav Simülasyonu</h1>
            <p className="text-sm text-slate-600 mt-2">
              Matris, sınıflandırma, dikkat-tarama, şifreleme, bellek, parça-bütün, uzamsal düşünme, gölge-yansıma, benzeşim, olay sıralama ve şekil–zemin alanlarında sınıf düzeyine göre ağırlıklandırılmış tablet provası.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TABLET_SIMULATION_COUNTS.map((count) => {
              const info = COUNT_DESCRIPTIONS[count] || { label: `${count} Soru`, desc: '' };
              const isRecommended = count === recommendedCount;
              const isActive = questionCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  aria-pressed={isActive}
                  className={`relative rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  {isRecommended && (
                    <span className="absolute -top-2.5 right-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                      Önerilen
                    </span>
                  )}
                  <span className="block text-xl font-black text-indigo-700">{count} Soru</span>
                  <span className="block text-xs font-extrabold text-slate-800 mt-0.5">{info.label}</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5 leading-tight">{info.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPureVisualMode((v) => !v)}
              aria-pressed={pureVisualMode}
              className={`rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                pureVisualMode
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-slate-900">Saf MEB Görsel Modu</span>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${pureVisualMode ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {pureVisualMode ? 'Açık' : 'Kapalı'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Yazı ve kategori adı gizlenir; gerçek tabletteki gibi görsel ipucu şeridi ve sesli yönerge sunulur.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setIncludeWarmup((v) => !v)}
              aria-pressed={includeWarmup}
              className={`rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                includeWarmup
                  ? 'border-indigo-500 bg-indigo-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-slate-900">4 Adımlı MEB Alışma</span>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${includeWarmup ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {includeWarmup ? 'Açık' : 'Kapalı'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Sınavdan önce ses kontrolü, “Dokun ve Onayla” provası ve bellek kapanma demosu yapılır.
              </p>
            </button>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1">
            <p>Her soru için {secondsPerQuestion} saniye verilir; seçeneğe dokunup “Cevabı Onayla ve Geç” ile ilerlenir.</p>
            <p>Önceki soruya dönülmez ve sınav sırasında doğru/yanlış bildirimi gösterilmez.</p>
            <p>Görsel bellek sorularında desen {previewDurationSec} saniye gösterilir, sonra gizlenir.</p>
            <p className="text-xs font-semibold pt-1">
              Bu, resmi MEB tablet uygulaması değildir; MEB ön değerlendirme mantığına uygun çalışma simülasyonudur.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Geri Dön
            </button>
            <button
              type="button"
              onClick={() => questionCount && startSimulation(questionCount)}
              disabled={!questionCount}
              className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:bg-slate-300 cursor-pointer"
            >
              {includeWarmup ? 'Alışma ile Başlat' : 'Sınavı Başlat'}
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ======================================================
  // 2. 4 ADIMLI İNTERAKTİF MEB ALIŞMA (WARM-UP) EKRANI
  // ======================================================
  if (phase === 'warmup') {
    const stepLabels = ['Ses Kontrolü', 'Dokun & Onayla', 'Bellek Provası', 'Hazırım'];

    return (
      <main className="min-h-screen bg-slate-50 px-2.5 pt-2 sm:p-4 pb-28 flex flex-col items-center">
        <div className="w-full max-w-3xl space-y-3 sm:space-y-4">
          <header className="flex items-center justify-between gap-2 bg-white px-4 py-3 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                <Sparkles size={14} /> MEB Alışma Ekranı · Adım {warmupStep + 1}/4
              </span>
              <span className="hidden sm:inline text-xs font-bold text-slate-500">
                {stepLabels[warmupStep]}
              </span>
            </div>
            <button
              type="button"
              onClick={beginRealExam}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Alıştırmayı Atla
            </button>
          </header>

          <div className="grid grid-cols-4 gap-2">
            {stepLabels.map((label, idx) => (
              <div
                key={label}
                className={`rounded-xl px-2 py-2 text-center border text-[11px] sm:text-xs font-extrabold transition ${
                  idx < warmupStep
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : idx === warmupStep
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-slate-200 text-slate-400'
                }`}
              >
                {idx + 1}. {label}
              </div>
            ))}
          </div>

          {warmupStep === 0 && (
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-xs">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-50 border-2 border-indigo-200 flex items-center justify-center text-indigo-600">
                <Volume2 size={38} />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">1. Adım: Kulaklık ve Ses Kontrolü</h2>
                <p className="text-sm text-slate-600">
                  Sınavdaki tüm yönergeler sesli okunur. Aşağıdaki düğmeye dokunarak sesi test et.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWarmupAudioTested(true);
                  voiceService.testVoice();
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-sm cursor-pointer"
              >
                <Volume2 size={20} /> Sesi Test Et
              </button>
              {warmupAudioTested && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
                  <Check size={16} /> Ses çalındı! Kulaklık veya hoparlörün hazırsa devam edebilirsin.
                </div>
              )}
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    voiceService.stop();
                    setSelectedOptionId(null);
                    setWarmupTapSubmitted(false);
                    setWarmupStep(1);
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black inline-flex items-center gap-2 cursor-pointer"
                >
                  Sesi Duydum, İleri <ArrowRight size={18} />
                </button>
              </div>
            </section>
          )}

          {warmupStep === 1 && warmupTapQuestion && (
            <div className="space-y-4">
              <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col items-center gap-4 shadow-xs">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-black text-slate-900">2. Adım: Seçeneğe Dokun ve Onayla</h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Gerçek tablette şıkka basınca soru hemen geçmez; önce bir seçeneği işaretle, sonra alttaki onay düğmesine dokun.
                  </p>
                </div>
                <ExamVisualBoard visualData={warmupTapQuestion.visualData} />
              </section>

              <div className={`grid gap-3 ${warmupTapQuestion.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
                {warmupTapQuestion.options.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  const showRight = warmupTapSubmitted && option.id === warmupTapQuestion.correctOptionId;
                  const showWrong = warmupTapSubmitted && isSelected && option.id !== warmupTapQuestion.correctOptionId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={warmupTapSubmitted}
                      onClick={() => setSelectedOptionId(option.id)}
                      className={`relative min-h-24 p-3 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${
                        showRight
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : showWrong
                          ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200'
                          : isSelected
                          ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                          : 'bg-white border-slate-200 hover:border-indigo-400'
                      }`}
                    >
                      <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">{option.id}</span>
                      <ExamOptionContent question={warmupTapQuestion} option={option} />
                    </button>
                  );
                })}
              </div>

              {warmupTapSubmitted ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm font-bold text-emerald-950">
                    Harika! Seç ve Onayla akışını başarıyla denedin. Şimdi bellek sorularının nasıl kapandığını görelim.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOptionId(null);
                      setWarmupMemoryHidden(false);
                      setWarmupMemorySubmitted(false);
                      setWarmupStep(2);
                    }}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    Bellek Provasına Geç <ArrowRight size={17} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={() => setWarmupTapSubmitted(true)}
                  className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  Cevabı Onayla (Prova) <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}

          {warmupStep === 2 && warmupMemoryQuestion && (
            <div className="space-y-4">
              <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col items-center gap-4 shadow-xs">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-black text-slate-900">3. Adım: Bellek Sorularında Desen Kapanır</h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {!warmupMemoryHidden
                      ? 'Şimdi ekrandaki desene dikkatlice bak! 4 saniye sonra otomatik kapanacak.'
                      : 'Desen kapandı! Artık aklında kalan doğru seçeneği işaretleyebilirsin.'}
                  </p>
                </div>

                {!warmupMemoryHidden ? (
                  <div className="w-full max-w-md flex flex-col items-center gap-3">
                    <div className="w-full">
                      <MemoryCountdownBar
                        durationMs={4000}
                        resetKey={`warmup_mem_${warmupMemoryQuestion.id}`}
                        label="Desen 4 sn sonra kapanacak"
                      />
                    </div>
                    <ExamVisualBoard
                      visualData={warmupMemoryQuestion.visualData}
                      blankMark={false}
                      memoryPhase="before"
                    />
                  </div>
                ) : (
                  <div className="py-4 flex flex-col items-center gap-2 text-slate-500">
                    <EyeOff size={40} className="text-rose-400" />
                    <span className="text-xs font-extrabold text-slate-600">Desen gizlendi — şimdi aşağıdan seç!</span>
                  </div>
                )}
              </section>

              {warmupMemoryHidden && (
                <>
                  <div className={`grid gap-3 ${warmupMemoryQuestion.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
                    {warmupMemoryQuestion.options.map((option) => {
                      const isSelected = selectedOptionId === option.id;
                      const showRight = warmupMemorySubmitted && option.id === warmupMemoryQuestion.correctOptionId;
                      const showWrong = warmupMemorySubmitted && isSelected && option.id !== warmupMemoryQuestion.correctOptionId;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={warmupMemorySubmitted}
                          onClick={() => setSelectedOptionId(option.id)}
                          className={`relative min-h-24 p-3 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${
                            showRight
                              ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                              : showWrong
                              ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200'
                              : isSelected
                              ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                              : 'bg-white border-slate-200 hover:border-indigo-400'
                          }`}
                        >
                          <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">{option.id}</span>
                          <ExamOptionContent question={warmupMemoryQuestion} option={option} />
                        </button>
                      );
                    })}
                  </div>

                  {warmupMemorySubmitted ? (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <p className="text-sm font-bold text-emerald-950">
                        Süper! Bellek sorularının nasıl çalıştığını gördün. Son adıma geçelim.
                      </p>
                      <button
                        type="button"
                        onClick={() => setWarmupStep(3)}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        Son Adıma Geç <ArrowRight size={17} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!selectedOptionId}
                      onClick={() => setWarmupMemorySubmitted(true)}
                      className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-black flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Bellek Provasını Onayla <ArrowRight size={18} />
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {warmupStep === 3 && (
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-xs">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-emerald-600">
                <ShieldCheck size={40} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-slate-900">Harika! Gerçek Sınava Hazırsın</h2>
                <p className="text-sm text-slate-600">
                  Derin bir nefes al ve dikkatini odakla. Yanlış cevaplar doğruları götürmez.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3.5">
                  <div className="text-xs font-bold text-indigo-700">Toplam Soru</div>
                  <div className="text-xl font-black text-indigo-900 mt-0.5">{questionCount} Soru</div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
                  <div className="text-xs font-bold text-amber-800">Soru Başı Süre</div>
                  <div className="text-xl font-black text-amber-950 mt-0.5">{secondsPerQuestion} Saniye</div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
                  <div className="text-xs font-bold text-emerald-700">Görsel Mod</div>
                  <div className="text-xl font-black text-emerald-900 mt-0.5">{pureVisualMode ? 'Saf Görsel' : 'Rehberli'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={beginRealExam}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                Gerçek Sınava Başla <ArrowRight size={20} />
              </button>
            </section>
          )}
        </div>
      </main>
    );
  }

  // ======================================================
  // 3. KAYIT / HATA / İNCELEME / KARNE EKRANLARI
  // ======================================================
  if (phase === 'saving') {
    return (
      <main className="min-h-screen bg-slate-50 grid place-items-center p-4">
        <p role="status" className="font-bold text-slate-700">Sonuçlar kaydediliyor…</p>
      </main>
    );
  }

  if (phase === 'save_error') {
    return (
      <main className="min-h-screen bg-slate-50 grid place-items-center p-4">
        <section className="w-full max-w-md bg-white rounded-3xl border border-red-200 p-6 space-y-4">
          <h1 className="text-xl font-black text-red-800">Simülasyon tamamlanamadı</h1>
          <p role="alert" className="text-sm text-slate-700">{saveError}</p>
          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
          >
            Ana menüye dön
          </button>
        </section>
      </main>
    );
  }

  if (phase === 'review') {
    return (
      <ExamReviewPanel
        results={results}
        examTitle={`Tablet Simülasyonu (${questionCount} Soru)`}
        onClose={() => setPhase('result')}
      />
    );
  }

  if (phase === 'result' && summary) {
    const savedMistakes = analysis.incorrect + analysis.unanswered;
    return (
      <main className="min-h-screen bg-slate-50 p-3.5 sm:p-6 pb-28 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <CheckCircle2 size={46} className="mx-auto text-emerald-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Simülasyon Tamamlandı!
            </h1>
            <p className="text-sm font-bold text-indigo-700">
              {profile.name} • {getGradeLabel(grade)} · {analysis.headline}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {analysis.encouragement}
            </p>
          </div>

          <ExamCategoryReport analysis={analysis} earnedStars={summary.earnedStars} />

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
            <p className="font-extrabold">Resmi olmayan referans bandı</p>
            <p>{getReferenceResult(grade, summary.correct, summary.total)}</p>
            <p className="text-xs mt-1 opacity-85">
              Bilgilendirme amaçlıdır; resmi MEB barajı veya yerleştirme sonucu değildir. Yanlış yanıtlar doğruları götürmez.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => setPhase('review')}
              className="flex-1 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Eye size={18} />
              {savedMistakes > 0
                ? `Sınavı İncele (${savedMistakes} Yanlış/Boş)`
                : 'Tüm Soruları İncele'}
            </button>
            <button
              type="button"
              onClick={() => startSimulation(questionCount)}
              className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={17} /> Yeni Simülasyon Başlat
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {savedMistakes > 0 && onStartMistakeReview && (
              <button
                type="button"
                onClick={onStartMistakeReview}
                className="flex-1 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={16} /> Hata Kutusunu Çalış
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                clearScheduledTimeouts();
                voiceService.stop();
                onBack();
              }}
              className="flex-1 py-3 rounded-2xl border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home size={16} /> Deneme Listesine Dön
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ======================================================
  // 4. CANLI TABLET SİMÜLASYONU EKRANI
  // ======================================================
  if (!currentQuestion) return null;
  const isLowTime = timeLeft <= 10;
  const categoryLabel = EXAM_CATEGORY_LABELS[currentQuestion.category] || '';

  return (
    <main className="min-h-[100dvh] bg-slate-50 px-2 pt-1.5 sm:p-4 pb-28 lg:pb-12 flex flex-col items-center">
      <ExamExitConfirmModal
        open={showExitConfirm}
        answeredCount={index}
        totalCount={questions.length}
        onCancel={cancelExitConfirm}
        onConfirm={() => {
          clearScheduledTimeouts();
          voiceService.stop();
          onBack();
        }}
      />

      <div className="w-full max-w-3xl space-y-1.5 sm:space-y-3.5">
        <header className="flex items-center justify-between gap-1.5 sm:gap-2 bg-white px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={openExitConfirm}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-slate-500 hover:text-rose-600 cursor-pointer shrink-0 !min-h-[36px] sm:!min-h-0"
            >
              <LogOut size={15} /> Çıkış
            </button>
            <div className="min-w-0">
              <div className="font-extrabold text-slate-800 text-xs sm:text-base truncate">
                Tablet Simülasyonu • {index + 1}/{questions.length}
              </div>
              {!pureVisualMode && (
                <div className="text-[11px] sm:text-xs text-slate-500 truncate">
                  {categoryLabel}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {voiceEnabled && (
              <button
                type="button"
                onClick={speakCurrentInstruction}
                aria-label="Sesli yönergeyi dinle"
                className="p-1.5 sm:p-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer !min-h-[36px] sm:!min-h-0"
              >
                <Volume2 size={16} className="sm:w-[17px] sm:h-[17px]" />
              </button>
            )}
            <div
              role="timer"
              aria-label={`Soru süresi ${timeLeft} saniye`}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-3 rounded-xl font-extrabold text-xs sm:text-sm tabular-nums ${
                isLowTime ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <Timer size={14} className="sm:w-4 sm:h-4" /> {timeLeft} sn
            </div>
          </div>
        </header>

        <div className="w-full h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full transition-all bg-indigo-600"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        <section className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-2.5 sm:p-5 min-h-32 sm:min-h-48 flex flex-col items-center justify-center gap-2 sm:gap-3.5 shadow-xs [&_svg]:max-h-[175px] sm:[&_svg]:max-h-none">
          <VisualRuleCue question={currentQuestion} compact={!pureVisualMode} />

          {isMemory ? (
            <div
              aria-label="Görsel bellek deseni"
              className="w-full max-w-md min-h-28 sm:min-h-36 flex flex-col items-center justify-center gap-2 sm:gap-3"
            >
              {isShowingMemory ? (
                <>
                  <div className="w-full">
                    <MemoryCountdownBar
                      durationMs={previewDurationSec * 1000}
                      resetKey={`${phase}:${index}:${currentQuestion.id}`}
                      label={pureVisualMode ? 'Süre' : 'Deseni dikkatlice incele'}
                    />
                  </div>
                  <ExamVisualBoard
                    visualData={currentQuestion.visualData}
                    blankMark={false}
                    memoryPhase={isChangedFrameMemory ? 'before' : 'both'}
                  />
                </>
              ) : isChangedFrameMemory ? (
                <ExamVisualBoard
                  visualData={currentQuestion.visualData}
                  blankMark={false}
                  memoryPhase="after"
                />
              ) : (
                <EyeOff size={42} className="text-slate-300" aria-label="Desen gizlendi" />
              )}
            </div>
          ) : currentQuestion.category === 'cipher' ? (
            <CipherQuestionBoard question={currentQuestion} compact showPrompt={!pureVisualMode} />
          ) : (
            <>
              {!pureVisualMode && (
                <p className="text-center text-xs sm:text-base font-extrabold text-slate-800 leading-snug">
                  {currentQuestion.promptText}
                </p>
              )}
              <ExamVisualBoard visualData={currentQuestion.visualData} />
            </>
          )}
        </section>

        {(!isMemory || !isShowingMemory) && (
          <div className="space-y-2 sm:space-y-3">
            {isMemory && !pureVisualMode && (
              <p className="text-center text-xs sm:text-sm font-bold text-slate-600">
                {isChangedFrameMemory
                  ? 'İlk desen gizlendi. Yeni hâlde değişen kareyi seç.'
                  : 'Desen gizlendi. Eşleşen seçeneği bul.'}
              </p>
            )}
            <div
              className={`grid gap-1.5 sm:gap-3 ${
                currentQuestion.options.length === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedOptionId === option.id;
                const spanLast =
                  currentQuestion.options.length === 5 && optIdx === 4
                    ? 'col-span-2 sm:col-span-1'
                    : '';
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      if (voiceEnabled) soundService.playClick();
                      setSelectedOptionId(option.id);
                    }}
                    aria-label={`Seçenek ${option.id}`}
                    aria-pressed={isSelected}
                    className={`relative min-h-[68px] sm:min-h-24 p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 flex items-center justify-center transition cursor-pointer touch-manipulation ${spanLast} ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200 scale-[1.01]'
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-extrabold ${
                        isSelected ? 'text-indigo-700' : 'text-slate-400'
                      }`}
                    >
                      {option.id}
                    </span>
                    <ExamOptionContent question={currentQuestion} option={option} />
                  </button>
                );
              })}
            </div>

            <StickyExamActionBar
              disabled={!selectedOptionId}
              label={
                index + 1 < questions.length
                  ? 'Sonraki Soru'
                  : 'Sınavı Bitir ve Karneyi Gör'
              }
              hintText="Bir seçenek işaretle"
              onConfirm={() => submitAnswer(selectedOptionId)}
              questionKey={`tablet:${phase}:${index}:${currentQuestion.id || index}`}
            />
          </div>
        )}
      </div>
    </main>
  );
}
