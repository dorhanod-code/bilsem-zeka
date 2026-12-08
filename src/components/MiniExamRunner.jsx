import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  LogOut,
  RotateCcw,
  Timer,
  Volume2,
} from 'lucide-react';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { CipherText, cipherTextForSpeech } from './CipherSymbol';
import { MemoryCountdownBar } from './MemoryCountdownBar';
import { VisualRuleCue } from './VisualRuleCue';
import { StickyExamActionBar } from './StickyFeedbackBar';
import { scrollToTopInstant } from '../utils/scrollTop';
import {
  ExamCategoryReport,
  ExamExitConfirmModal,
  ExamOptionContent,
  ExamReviewPanel,
  ExamVisualBoard,
} from './ExamReviewView';
import { GRADE_RULES, getGradeLabel } from '../config/gradeRules';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import {
  EXAM_CATEGORY_LABELS,
  VISUAL_MEMORY_SECONDS_BY_GRADE,
  analyzeExamResults,
  generateMiniExamBatch,
} from '../engines/tabletSimulationEngine';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';

export function MiniExamRunner({
  profile,
  examMeta,
  onComplete,
  onBackToExams,
  onStartMistakeReview,
}) {
  const grade = Number(profile?.grade) || 1;
  const isFirstGrade = grade === 1;
  const questionCount = Number(examMeta?.questionCount) || 10;
  const secondsPerQuestion = GRADE_RULES[grade]?.timePerQuestionSec || 50;
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[grade] || 5;
  const voiceEnabled = Boolean(profile?.voiceEnabled);

  const [phase, setPhase] = useState('running'); // 'running' | 'result' | 'review'
  const [examSeed, setExamSeed] = useState(0);
  const [questions, setQuestions] = useState(() =>
    generateMiniExamBatch(grade, questionCount, { visualOnly: isFirstGrade })
  );
  const [index, setIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(secondsPerQuestion);
  const [memoryHiddenIndex, setMemoryHiddenIndex] = useState(-1);
  const [results, setResults] = useState([]);
  const [savedSummary, setSavedSummary] = useState(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const resultsRef = useRef([]);
  const questionStartRef = useRef(0);
  const deadlineRef = useRef(0);
  const pausedRemainingMsRef = useRef(null);
  const selectedOptionRef = useRef(null);
  const advancingRef = useRef(false);
  const completedRef = useRef(false);
  const lastTickSecRef = useRef(-1);
  const timeoutsRef = useRef([]);

  const { announceSummary } = useHelperAvatar();

  const clearTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn, ms) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((item) => item !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  // İlk açılışta zamanlayıcı başlangıcını kur
  useEffect(() => {
    const now = Date.now();
    questionStartRef.current = now;
    deadlineRef.current = now + secondsPerQuestion * 1000;
    lastTickSecRef.current = secondsPerQuestion;
  }, [examSeed, secondsPerQuestion]);

  useEffect(() => {
    selectedOptionRef.current = selectedOptionId;
  }, [selectedOptionId]);

  useEffect(() => {
    return () => {
      clearTimeouts();
      voiceService.stop();
    };
  }, [clearTimeouts]);

  const currentQuestion = phase === 'running' ? questions[index] : null;
  const isMemory = currentQuestion?.category === 'memory';
  const isChangedFrameMemory =
    isMemory && currentQuestion?.questionData?.mode === 'changed_frame';
  const isShowingMemory = phase === 'running' && isMemory && memoryHiddenIndex !== index;

  const speakCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return;
    const rawText =
      currentQuestion.voiceText ||
      currentQuestion.promptText ||
      'Soruyu dikkatle incele, seçeneğini seç ve onayla.';
    const text =
      currentQuestion.category === 'cipher' ? cipherTextForSpeech(rawText) : rawText;
    voiceService.speak(text, {
      category: currentQuestion.category,
      audioKey: currentQuestion.audioKey || '',
      subMode: currentQuestion.questionData?.subMode || currentQuestion.questionData?.mode || '',
      tone: 'question',
    });
  }, [currentQuestion]);

  useHelperAvatarSession({
    visible: phase === 'running' || phase === 'result',
    mode: phase === 'running' ? 'exam' : 'summary',
    questionKey:
      phase === 'running' && currentQuestion
        ? `mini_exam_${examMeta?.number || 1}_${examSeed}_${index}_${currentQuestion.id}`
        : '',
    questionText: currentQuestion
      ? cipherTextForSpeech(currentQuestion.voiceText || currentQuestion.promptText || '')
      : '',
    hintText: '',
    category: currentQuestion?.category || 'matrix',
    audioKey: currentQuestion?.audioKey || '',
    isAnswered: isShowingMemory,
    autoSpeak: phase === 'running',
    onRepeat: speakCurrentQuestion,
  });

  const submitAnswer = useCallback(
    (optionId, { fromTimeout = false } = {}) => {
      if (phase !== 'running' || advancingRef.current || !currentQuestion) return;
      advancingRef.current = true;
      voiceService.stop();

      const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
      const chosenId = fromTimeout ? selectedOptionRef.current || null : optionId;
      const isCorrect = chosenId !== null && chosenId === currentQuestion.correctOptionId;

      const entry = {
        question: currentQuestion,
        category: currentQuestion.category,
        selectedId: chosenId,
        isCorrect,
        responseTimeMs: Math.min(elapsedMs, secondsPerQuestion * 1000),
      };

      const nextResults = [...resultsRef.current, entry];
      resultsRef.current = nextResults;

      if (index + 1 >= questions.length) {
        if (completedRef.current) return;
        completedRef.current = true;

        const saved = onComplete(nextResults, {
          examNumber: examMeta?.number ?? 1,
          examTitle: examMeta?.title || 'BİLSEM Mini Deneme',
        });
        setResults(nextResults);
        setSavedSummary(saved);
        setPhase('result');
        if (voiceEnabled) soundService.playFanfare();
        scheduleTimeout(() => {
          announceSummary({
            areaTitle: examMeta?.title || 'BİLSEM Deneme Sınavı',
            category: 'exam',
            correct: saved?.correct ?? nextResults.filter((r) => r.isCorrect).length,
            total: nextResults.length,
            studentName: profile?.name,
          });
        }, 420);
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
      setIndex((prev) => prev + 1);
      advancingRef.current = false;
    },
    [
      announceSummary,
      currentQuestion,
      examMeta?.number,
      examMeta?.title,
      index,
      onComplete,
      phase,
      profile?.name,
      questions.length,
      scheduleTimeout,
      secondsPerQuestion,
      voiceEnabled,
    ]
  );

  // Çıkış onay modalı açıkken zamanlayıcıyı güvenle duraklat / devam ettir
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
    const interval = window.setInterval(() => {
      if (advancingRef.current) return;
      const remainingMs = deadlineRef.current - Date.now();
      const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft((prev) => (prev === remainingSec ? prev : remainingSec));

      if (remainingSec > 0 && remainingSec <= 5 && lastTickSecRef.current !== remainingSec) {
        lastTickSecRef.current = remainingSec;
        if (voiceEnabled) soundService.playTick();
      }
      if (remainingMs <= 0) {
        submitAnswer(selectedOptionRef.current || null, { fromTimeout: true });
      }
    }, 150);
    return () => window.clearInterval(interval);
  }, [phase, index, showExitConfirm, submitAnswer, voiceEnabled]);

  // Görsel bellek sorusu önizleme zamanlayıcısı (çıkış onayında kilitlenmez)
  useEffect(() => {
    if (phase !== 'running' || !isMemory || memoryHiddenIndex === index || showExitConfirm) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setMemoryHiddenIndex(index);
      if (voiceEnabled) soundService.playMemoryHide();
      // Önizleme bittikten sonra çocuğa tam cevaplama süresini koru
      const remaining = deadlineRef.current - Date.now();
      if (remaining < secondsPerQuestion * 750) {
        deadlineRef.current = Date.now() + Math.max(20, secondsPerQuestion - 5) * 1000;
      }
    }, previewDurationSec * 1000);
    return () => window.clearTimeout(timer);
  }, [phase, index, isMemory, memoryHiddenIndex, previewDurationSec, secondsPerQuestion, showExitConfirm, voiceEnabled]);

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

  // Her yeni soruda sayfayı anında en üste sıfırla
  useEffect(() => {
    if (phase === 'running') {
      scrollToTopInstant();
    }
  }, [phase, index, examSeed]);

  const handleRestartExam = () => {
    clearTimeouts();
    voiceService.stop();
    if (voiceEnabled) soundService.playClick();
    const freshBatch = generateMiniExamBatch(grade, questionCount, { visualOnly: isFirstGrade });
    setQuestions(freshBatch);
    setIndex(0);
    setSelectedOptionId(null);
    selectedOptionRef.current = null;
    setResults([]);
    resultsRef.current = [];
    setSavedSummary(null);
    setMemoryHiddenIndex(-1);
    setShowExitConfirm(false);
    pausedRemainingMsRef.current = null;
    advancingRef.current = false;
    completedRef.current = false;
    setTimeLeft(secondsPerQuestion);
    setExamSeed((s) => s + 1);
    setPhase('running');
  };

  const analysis = useMemo(() => analyzeExamResults(results), [results]);

  // ==========================================
  // EKRAN 3: ÇÖZÜM İNCELEME (SINAVI İNCELE)
  // ==========================================
  if (phase === 'review') {
    return (
      <ExamReviewPanel
        results={results}
        examTitle={examMeta?.title || 'BİLSEM Mini Deneme'}
        onClose={() => setPhase('result')}
      />
    );
  }

  // ==========================================
  // EKRAN 2: SINAV SONU KARNE & ANALİZ
  // ==========================================
  if (phase === 'result') {
    const wrongOrBlankCount = analysis.incorrect + analysis.unanswered;
    return (
      <main className="min-h-screen bg-slate-50 p-3.5 sm:p-6 pb-28 flex flex-col items-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl shadow-sm border border-slate-200 p-5 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <CheckCircle2 size={46} className="mx-auto text-emerald-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {examMeta?.title || 'BİLSEM Denemesi'} Tamamlandı!
            </h1>
            <p className="text-sm font-bold text-indigo-700">
              {profile?.name} • {getGradeLabel(grade)} · {analysis.headline}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {analysis.encouragement}
            </p>
          </div>

          <ExamCategoryReport
            analysis={analysis}
            earnedStars={savedSummary?.earnedStars ?? analysis.correct * 15}
          />

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setPhase('review')}
              className="flex-1 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Eye size={18} />
              {wrongOrBlankCount > 0
                ? `Sınavı İncele (${wrongOrBlankCount} Yanlış/Boş)`
                : 'Tüm Soruları İncele'}
            </button>
            <button
              type="button"
              onClick={handleRestartExam}
              className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={17} /> Yeni Sorularla Tekrar Çöz
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {wrongOrBlankCount > 0 && onStartMistakeReview && (
              <button
                type="button"
                onClick={onStartMistakeReview}
                className="flex-1 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-extrabold text-sm cursor-pointer"
              >
                Hata Kutusunu Çalış
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                clearTimeouts();
                voiceService.stop();
                onBackToExams();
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

  // ==========================================
  // EKRAN 1: CANLI SINAV EKRANI
  // ==========================================
  if (!currentQuestion) return null;
  const isLowTime = timeLeft <= 10;
  const categoryLabel = EXAM_CATEGORY_LABELS[currentQuestion.category] || '';

  return (
    <main className="min-h-[100dvh] bg-slate-50 px-2 pt-1.5 sm:p-5 pb-28 lg:pb-12 flex flex-col items-center">
      <ExamExitConfirmModal
        open={showExitConfirm}
        answeredCount={index}
        totalCount={questions.length}
        onCancel={cancelExitConfirm}
        onConfirm={() => {
          clearTimeouts();
          voiceService.stop();
          onBackToExams();
        }}
      />

      <div className="w-full max-w-3xl space-y-1.5 sm:space-y-3.5">
        <header className="flex items-center justify-between gap-1.5 sm:gap-2 bg-white px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-xs border border-slate-200">
          <button
            type="button"
            onClick={openExitConfirm}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-slate-500 hover:text-rose-600 cursor-pointer shrink-0 !min-h-[36px] sm:!min-h-0"
          >
            <LogOut size={15} /> Çıkış
          </button>

          <div className="text-center min-w-0">
            <div className="font-black text-slate-900 text-xs sm:text-base truncate">
              {examMeta?.title || 'Deneme'} · {index + 1} / {questions.length}
            </div>
            {!isFirstGrade && (
              <div className="text-[11px] font-bold text-slate-500 truncate">
                {categoryLabel} · Sv. {currentQuestion.difficulty || currentQuestion.level || 1}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {voiceEnabled && (
              <button
                type="button"
                onClick={speakCurrentQuestion}
                aria-label="Soruyu sesli dinle"
                className="p-1.5 sm:p-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 cursor-pointer !min-h-[36px] sm:!min-h-0"
              >
                <Volume2 size={16} className="sm:w-[17px] sm:h-[17px]" />
              </button>
            )}
            <div
              role="timer"
              aria-label={`Kalan süre ${timeLeft} saniye`}
              className={`flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl font-extrabold text-xs sm:text-sm tabular-nums ${
                isLowTime ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <Timer size={14} /> {timeLeft} sn
            </div>
          </div>
        </header>

        {/* İlerleme Çubuğu */}
        <div className="w-full h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Soru Kartı */}
        <section className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-2.5 sm:p-5 min-h-32 sm:min-h-48 flex flex-col items-center justify-center gap-2 sm:gap-3 shadow-xs [&_svg]:max-h-[175px] sm:[&_svg]:max-h-none">
          <VisualRuleCue question={currentQuestion} compact={!isFirstGrade} />

          {isMemory ? (
            <div className="w-full max-w-md min-h-28 sm:min-h-36 flex flex-col items-center justify-center gap-2 sm:gap-3">
              {isShowingMemory ? (
                <>
                  <div className="w-full">
                    <MemoryCountdownBar
                      durationMs={previewDurationSec * 1000}
                      resetKey={`mini:${examSeed}:${index}:${currentQuestion.id}`}
                      label="Deseni aklında tut"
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
                <div className="py-2 sm:py-3 flex flex-col items-center gap-1.5 text-slate-400">
                  <EyeOff size={38} aria-label="Desen gizlendi" />
                  <span className="text-xs font-extrabold text-slate-600 text-center">
                    Desen gizlendi — aklında kalan seçeneği işaretle
                  </span>
                </div>
              )}
            </div>
          ) : currentQuestion.category === 'cipher' ? (
            <CipherQuestionBoard question={currentQuestion} compact showPrompt={!isFirstGrade} />
          ) : (
            <>
              {!isFirstGrade && currentQuestion.promptText && (
                <p className="text-center text-xs sm:text-base font-extrabold text-slate-800 leading-snug">
                  {currentQuestion.category === 'cipher' ? (
                    <CipherText text={currentQuestion.promptText} />
                  ) : (
                    currentQuestion.promptText
                  )}
                </p>
              )}
              <ExamVisualBoard visualData={currentQuestion.visualData} />
            </>
          )}
        </section>

        {/* Şıklar & Sabit Alt Onay Çubuğu */}
        {(!isMemory || !isShowingMemory) && (
          <div className="space-y-2 sm:space-y-3">
            <div
              className={`grid gap-1.5 sm:gap-3 ${
                currentQuestion.options.length === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {currentQuestion.options.map((opt, optIdx) => {
                const isSelected = selectedOptionId === opt.id;
                const spanLast =
                  currentQuestion.options.length === 5 && optIdx === 4
                    ? 'col-span-2 sm:col-span-1'
                    : '';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Seçenek ${opt.id}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (voiceEnabled) soundService.playClick();
                      setSelectedOptionId(opt.id);
                    }}
                    className={`relative min-h-[68px] sm:min-h-24 p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 flex items-center justify-center transition cursor-pointer touch-manipulation ${spanLast} ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200 scale-[1.01]'
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-black ${
                        isSelected ? 'text-indigo-700' : 'text-slate-400'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <ExamOptionContent question={currentQuestion} option={opt} />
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
              questionKey={`mini:${examSeed}:${index}:${currentQuestion.id}`}
            />
          </div>
        )}
      </div>
    </main>
  );
}
