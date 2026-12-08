import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EyeOff,
  Timer,
  ArrowRight,
  CheckCircle2,
  Home,
  RotateCcw,
  Volume2,
  Sparkles,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';
import { CipherSymbolStrip } from './CipherSymbol';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { PartWholeAnswerVisual, PartWholeQuestionVisual } from './PartWholeQuestionVisual';
import { VisualQuestionBoard } from './VisualQuestionBoard';
import { VisualRuleCue } from './VisualRuleCue';
import { MemoryCountdownBar } from './MemoryCountdownBar';
import { voiceService } from '../services/voiceService';
import { getGradeLabel } from '../config/gradeRules';
import { generateMatrixQuestion } from '../engines/matrixEngine';
import { generateVisualMemoryQuestion } from '../engines/memoryEngine';
import {
  generateTabletSimulationQuestions,
  getCutoffReference,
  RECOMMENDED_COUNT_BY_GRADE,
  TABLET_SIMULATION_COUNTS,
  TABLET_SIMULATION_SECONDS_BY_GRADE,
  VISUAL_MEMORY_SECONDS_BY_GRADE,
} from '../engines/tabletSimulationEngine';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';

const COUNT_DESCRIPTIONS = {
  30: { label: 'Hızlı Prova', desc: 'Kısa süreyle sınav ısınması' },
  40: { label: 'Standart Prova', desc: 'Dengeli karma simülasyon' },
  60: { label: 'MEB 1. Sınıf', desc: '1. sınıf tam tablet ölçeği' },
  70: { label: 'MEB 2–3. Sınıf', desc: 'Üst sınıf tam tablet ölçeği' },
};

const CATEGORY_LABELS = {
  matrix: 'Matris ve Örüntü',
  visual_classification: 'Görsel Sınıflandırma',
  visual_attention: 'Görsel Dikkat ve Tarama',
  cipher: 'Şifreleme',
  memory: 'Görsel Bellek',
  part_whole: 'Parça–Bütün',
  spatial: 'Uzamsal Düşünme',
  shadow_reflection: 'Gölge ve Yansıma',
  analogy: 'Benzeşim (Analoji)',
  story_order: 'Görsel Olay Sıralama',
  figure_ground: 'Şekil–Zemin Algısı',
};

function VisualBoard({ visualData, compact = false, blankMark = true, memoryPhase = 'both' }) {
  if (
    visualData?.layout === 'single' ||
    visualData?.layout === 'memory_change' ||
    visualData?.layout === 'attention_search' ||
    visualData?.relationStyle === 'analogy' ||
    visualData?.relationStyle === 'story' ||
    visualData?.mirrorAxis
  ) {
    return (
      <VisualQuestionBoard
        visualData={visualData}
        size={compact ? 140 : 220}
        compact={compact}
        blankMark={blankMark}
        memoryPhase={memoryPhase}
      />
    );
  }
  if (visualData?.layout === 'sequence') {
    return (
      <div className={`flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-2'}`}>
        {(visualData.sequence || []).map((cell, index) => (
          <div key={index} className="flex items-center gap-1">
            <div className={`${compact ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20'} rounded-xl border-2 flex items-center justify-center ${cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-400 bg-indigo-50'}`}>
              {cell ? <ShapeSvg {...cell} size={compact ? 34 : 56} /> : <span className="text-2xl font-black text-indigo-500">?</span>}
            </div>
            {index < visualData.sequence.length - 1 && <ArrowRight size={14} className="text-slate-300" />}
          </div>
        ))}
      </div>
    );
  }

  if (
    visualData?.layout === 'part_whole' ||
    visualData?.layout === 'polyomino' ||
    visualData?.layout === 'mosaic'
  ) {
    return <PartWholeQuestionVisual visualData={visualData} size={220} />;
  }

  if (visualData?.kind) {
    if (visualData.kind === 'reflection') {
      return (
        <div className="flex items-center justify-center gap-5 rounded-2xl bg-slate-50 border border-slate-200 px-8 py-5">
          <span className="text-6xl font-black text-indigo-700" aria-label={`Ok ${visualData.source}`}>
            {visualData.source}
          </span>
          <span
            aria-hidden="true"
            className={`${visualData.axis === 'dikey' ? 'h-20 border-l-4' : 'w-20 border-t-4'} border-dashed border-amber-500`}
          />
          <span aria-label="Ayna ekseni" className="sr-only">Ayna ekseni</span>
        </div>
      );
    }
    const shapeSize =
      visualData.kind === 'figure_ground'
        ? compact ? 76 : 220
        : compact ? 64 : 160;
    return <ShapeSvg {...visualData} size={shapeSize} />;
  }

  const { gridSize = 3, grid = [] } = visualData || {};
  return (
    <div
      className={`grid ${compact ? 'gap-1' : 'gap-2'}`}
      style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
    >
      {grid.flat().map((cell, index) => (
        <div
          key={index}
          className={`${compact ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20'} rounded-xl border-2 flex items-center justify-center ${
            cell ? 'border-slate-200 bg-slate-50' : 'border-slate-100 bg-white'
          }`}
        >
          {cell
            ? <ShapeSvg {...cell} size={compact ? 34 : gridSize === 2 ? 68 : 54} />
            : blankMark && <span className="text-2xl font-black text-indigo-500">?</span>}
        </div>
      ))}
    </div>
  );
}

function AnswerContent({ question, option }) {
  if (question.category === 'part_whole') {
    return <PartWholeAnswerVisual option={option} size={54} />;
  }
  if (question.category === 'memory') {
    return <VisualBoard visualData={option.visualData} compact blankMark={false} />;
  }
  if (option.visualData) {
    if (option.visualData.layout) {
      return <VisualBoard visualData={option.visualData} compact blankMark={false} />;
    }
    return <ShapeSvg {...option.visualData} size={58} />;
  }
  if (question.category === 'matrix') {
    return <VisualBoard visualData={option.visualData} compact />;
  }
  if (option.type === 'symbols') {
    return <CipherSymbolStrip symbols={option.values} size="sm" />;
  }
  if (option.kind === 'quad') {
    return <ShapeSvg kind="quad" slices={option.slices} color={option.color} size={58} />;
  }
  if (option.value !== undefined) {
    return <span className="text-2xl font-black text-slate-800">{option.value}</span>;
  }
  return (
    <div className="flex justify-center flex-wrap gap-1.5 pt-2">
      {(option.values || []).map((value, index) => (
        <span key={`${value}-${index}`} className="min-w-9 h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black">
          {value}
        </span>
      ))}
    </div>
  );
}

function getReferenceResult(grade, correct, total) {
  const cutoff = getCutoffReference(grade, total);
  if (!cutoff) return 'Bu sınıf için karşılaştırma eşiği verilmedi.';
  return correct >= cutoff
    ? `${total} soruluk ölçekte tahmini ${cutoff} doğru referansının üzerindesin.`
    : `${total} soruluk ölçekte tahmini ${cutoff} doğru referansına ${cutoff - correct} doğru kaldı.`;
}

export function TabletSimulation({ profile, onBack, onComplete, onStartMistakeReview }) {
  const isFirstGrade = Number(profile.grade) === 1;
  const recommendedCount = RECOMMENDED_COUNT_BY_GRADE[profile.grade] || 60;

  const [phase, setPhase] = useState('intro'); // 'intro' | 'warmup' | 'running' | 'saving' | 'save_error' | 'result'
  const [questionCount, setQuestionCount] = useState(recommendedCount);
  const [pureVisualMode, setPureVisualMode] = useState(isFirstGrade);
  const [includeWarmup, setIncludeWarmup] = useState(true);

  // 4-Adımlı İnteraktif MEB Alışma Ekranı durumu
  const [warmupStep, setWarmupStep] = useState(0); // 0: Ses, 1: Dokun-Onayla, 2: Bellek Kapanma, 3: Hazırım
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
  const [summary, setSummary] = useState(null);
  const [saveError, setSaveError] = useState('');

  const resultsRef = useRef([]);
  const questionStartRef = useRef(0);
  const deadlineRef = useRef(0);
  const advancingRef = useRef(false);
  const selectedOptionRef = useRef(null);
  const { announceSummary } = useHelperAvatar();

  const secondsPerQuestion = TABLET_SIMULATION_SECONDS_BY_GRADE[profile.grade] || 60;
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[profile.grade] || 5;
  const currentQuestion = phase === 'running' ? questions[index] : null;
  const isShowingMemory =
    phase === 'running' && currentQuestion?.category === 'memory' && memoryHiddenIndex !== index;

  useEffect(() => {
    selectedOptionRef.current = selectedOptionId;
  }, [selectedOptionId]);

  useEffect(() => () => voiceService.stop(), []);

  // Alışma 3. Adım (Bellek Kapanma Demosu) 4 saniye sonra deseni gizle
  useEffect(() => {
    if (phase !== 'warmup' || warmupStep !== 2 || warmupMemoryHidden) return undefined;
    const timer = window.setTimeout(() => {
      setWarmupMemoryHidden(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [phase, warmupStep, warmupMemoryHidden]);

  const beginRealExam = useCallback(() => {
    voiceService.stop();
    setIndex(0);
    setSelectedOptionId(null);
    selectedOptionRef.current = null;
    setTimeLeft(secondsPerQuestion);
    setMemoryHiddenIndex(-1);
    resultsRef.current = [];
    advancingRef.current = false;
    questionStartRef.current = Date.now();
    deadlineRef.current = questionStartRef.current + secondsPerQuestion * 1000;
    setPhase('running');
  }, [secondsPerQuestion]);

  const startSimulation = (count) => {
    try {
      const batch = generateTabletSimulationQuestions(profile.grade, count, {
        visualOnly: pureVisualMode || isFirstGrade,
      });
      setQuestions(batch);
      setQuestionCount(count);
      setSummary(null);
      setSaveError('');
      setSelectedOptionId(null);
      selectedOptionRef.current = null;

      if (includeWarmup) {
        setWarmupStep(0);
        setWarmupAudioTested(false);
        setWarmupTapQuestion(generateMatrixQuestion(profile.grade, 1));
        setWarmupTapSubmitted(false);
        setWarmupMemoryQuestion(generateVisualMemoryQuestion(profile.grade, 1, 0));
        setWarmupMemoryHidden(false);
        setWarmupMemorySubmitted(false);
        setPhase('warmup');
      } else {
        setIndex(0);
        setTimeLeft(secondsPerQuestion);
        setMemoryHiddenIndex(-1);
        resultsRef.current = [];
        advancingRef.current = false;
        questionStartRef.current = Date.now();
        deadlineRef.current = questionStartRef.current + secondsPerQuestion * 1000;
        setPhase('running');
      }
    } catch (error) {
      setSaveError(error.message || 'Simülasyon soruları oluşturulamadı.');
      setPhase('save_error');
    }
  };

  const submitAnswer = useCallback((optionId) => {
    if (phase !== 'running' || advancingRef.current || !currentQuestion) return;
    advancingRef.current = true;
    const elapsedMs = Math.max(0, Date.now() - questionStartRef.current);
    const validOptionId = elapsedMs < secondsPerQuestion * 1000 + 250 ? optionId : null;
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
      setPhase('saving');
      try {
        const savedSummary = onComplete(nextResults, {
          title: `Tablet Simülasyonu • ${questionCount} Soru`,
          questionCount,
        });
        if (!savedSummary) throw new Error('Simülasyon sonucu profile kaydedilemedi.');
        setSummary({
          ...savedSummary,
          unanswered: nextResults.filter((item) => item.selectedId === null).length,
        });
        setPhase('result');
        window.setTimeout(() => {
          announceSummary({
            areaTitle: 'Tablet Sınav Simülasyonu',
            category: 'exam',
            correct: savedSummary.correct,
            total: savedSummary.total,
            studentName: profile?.name,
          });
        }, 450);
      } catch (error) {
        setSaveError(error.message || 'Sınav sonucu kaydedilemedi.');
        setPhase('save_error');
      }
      return;
    }

    questionStartRef.current = Date.now();
    deadlineRef.current = questionStartRef.current + secondsPerQuestion * 1000;
    setTimeLeft(secondsPerQuestion);
    setSelectedOptionId(null);
    selectedOptionRef.current = null;
    setIndex((previous) => previous + 1);
    advancingRef.current = false;
  }, [
    announceSummary,
    currentQuestion,
    index,
    onComplete,
    phase,
    profile.name,
    questionCount,
    questions.length,
    secondsPerQuestion,
  ]);

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = window.setInterval(() => {
      const remainingMs = deadlineRef.current - Date.now();
      const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft((previous) => (previous === remainingSeconds ? previous : remainingSeconds));
      if (remainingMs <= 0) submitAnswer(selectedOptionRef.current || null);
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, index, submitAnswer]);

  useEffect(() => {
    if (phase !== 'running' || currentQuestion?.category !== 'memory') return undefined;
    const timer = window.setTimeout(
      () => setMemoryHiddenIndex(index),
      previewDurationSec * 1000
    );
    return () => window.clearTimeout(timer);
  }, [phase, index, currentQuestion, previewDurationSec]);

  const speakCurrentInstruction = useCallback(() => {
    if (!currentQuestion) return;
    const fallbackText =
      currentQuestion.voiceText ||
      currentQuestion.promptText ||
      'Soruyu dikkatle incele, seçeneği seç ve onayla.';
    voiceService.speak(fallbackText, {
      category: currentQuestion.category,
      audioKey: currentQuestion.audioKey || '',
      subMode: currentQuestion.questionData?.subMode || currentQuestion.questionData?.mode || '',
      tone: 'question',
    });
  }, [currentQuestion]);

  useEffect(() => {
    if (phase !== 'running' || !pureVisualMode || !profile.voiceEnabled || !currentQuestion) {
      return undefined;
    }
    speakCurrentInstruction();
    return () => voiceService.stop();
  }, [phase, index, pureVisualMode, profile.voiceEnabled, currentQuestion, speakCurrentInstruction]);

  useHelperAvatarSession({
    visible: phase === 'running' || phase === 'result',
    mode: phase === 'running' ? 'exam' : phase === 'result' ? 'summary' : 'hidden',
    questionKey:
      phase === 'running' && currentQuestion
        ? `tablet_run_${index}_${currentQuestion.id || index}`
        : '',
    questionText: currentQuestion?.voiceText || currentQuestion?.promptText || '',
    hintText: '',
    category: currentQuestion?.category || 'matrix',
    audioKey: currentQuestion?.audioKey || '',
    isAnswered: isShowingMemory,
    autoSpeak: phase === 'running' && !pureVisualMode,
    onRepeat: speakCurrentInstruction,
  });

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
            <button onClick={onBack} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-700 cursor-pointer">
              Geri Dön
            </button>
            <button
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

          {/* 4 Adımlı İlerleme Göstergesi */}
          <div className="grid grid-cols-4 gap-2">
            {stepLabels.map((label, idx) => (
              <div
                key={label}
                className={`rounded-xl px-2.5 py-2 text-center border text-xs font-extrabold transition ${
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

          {/* ADIM 1: SES KONTROLÜ */}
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

          {/* ADIM 2: DOKUN VE ONAYLA PROVASI */}
          {warmupStep === 1 && warmupTapQuestion && (
            <div className="space-y-4">
              <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col items-center gap-4 shadow-xs">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-black text-slate-900">2. Adım: Seçeneğe Dokun ve Onayla</h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Gerçek tablette şıkka basınca soru hemen geçmez; önce bir seçeneği işaretle, sonra alttaki onay düğmesine dokun.
                  </p>
                </div>
                <VisualBoard visualData={warmupTapQuestion.visualData} />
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
                      <AnswerContent question={warmupTapQuestion} option={option} />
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

          {/* ADIM 3: BELLEK KAPANMA DEMOSU */}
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
                    <VisualBoard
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
                          <AnswerContent question={warmupMemoryQuestion} option={option} />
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

          {/* ADIM 4: SINAVA HAZIRIM */}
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
          <button onClick={onBack} className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold">
            Ana menüye dön
          </button>
        </section>
      </main>
    );
  }

  if (phase === 'result' && summary) {
    const incorrect = summary.total - summary.correct - summary.unanswered;
    const savedMistakes = incorrect + summary.unanswered;
    return (
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 pb-28 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-5">
          <div className="text-center">
            <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
            <h1 className="text-2xl font-black text-slate-900 mt-2">Simülasyon Tamamlandı</h1>
            <p className="text-sm text-slate-600">{profile.name} • {getGradeLabel(profile.grade)}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 p-3">
              <div className="text-xs font-bold text-emerald-700">Doğru</div>
              <div className="text-xl font-black text-emerald-800">{summary.correct}/{summary.total}</div>
            </div>
            <div className="rounded-xl bg-rose-50 p-3">
              <div className="text-xs font-bold text-rose-700">Yanlış</div>
              <div className="text-xl font-black text-rose-800">{incorrect}</div>
            </div>
            <div className="rounded-xl bg-slate-100 p-3">
              <div className="text-xs font-bold text-slate-600">Boş</div>
              <div className="text-xl font-black text-slate-800">{summary.unanswered}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-xs font-bold text-indigo-700">Ort. Süre</div>
              <div className="text-xl font-black text-indigo-800">{summary.avgTimeSec} sn</div>
            </div>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
            <p className="font-extrabold">Resmi olmayan referans bandı</p>
            <p>{getReferenceResult(profile.grade, summary.correct, summary.total)}</p>
            <p className="text-xs mt-1">Bilgilendirme amaçlıdır; resmi MEB barajı veya yerleştirme sonucu değildir.</p>
          </div>
          <p className="text-sm text-slate-700 text-center">
            {savedMistakes > 0
              ? `${savedMistakes} yanlış/boş yanıt tespit edildi. Hata Kutusu en fazla 25 soru tutar; yeni kayıtlar eklendikçe en eskiler çıkar.`
              : 'Yanlış veya boş yanıt yok; Hata Kutusu’na soru eklenmedi.'}
            {' '}Yanlış yanıtlar doğruları götürmez.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            {savedMistakes > 0 && onStartMistakeReview && (
              <button onClick={onStartMistakeReview} className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold flex items-center justify-center gap-2 cursor-pointer">
                <RotateCcw size={17} /> Hata Kutusu'ndaki Soruları Çöz
              </button>
            )}
            <button onClick={onBack} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center gap-2 cursor-pointer">
              <Home size={17} /> Deneme Listesine Dön
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!currentQuestion) return null;
  const isMemory = currentQuestion.category === 'memory';
  const isChangedFrameMemory =
    isMemory && currentQuestion.questionData?.mode === 'changed_frame';
  const isLowTime = timeLeft <= 10;
  const categoryLabel = CATEGORY_LABELS[currentQuestion.category] || '';

  return (
    <main className="min-h-screen bg-slate-50 px-2.5 pt-2 sm:p-4 pb-28 sm:pb-28 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-2.5 sm:space-y-4">
        <header className="flex items-center justify-between gap-2 bg-white px-3 py-2 sm:px-4 sm:py-3 rounded-2xl border border-slate-200">
          <div>
            <div className="font-extrabold text-slate-800 text-xs sm:text-base">
              Tablet Simülasyonu • {index + 1}/{questions.length}
            </div>
            {!pureVisualMode && <div className="text-[11px] sm:text-xs text-slate-500">{categoryLabel}</div>}
          </div>

          <div className="flex items-center gap-2">
            {profile.voiceEnabled && (
              <button
                type="button"
                onClick={speakCurrentInstruction}
                aria-label="Sesli yönergeyi dinle"
                className="p-1.5 sm:p-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <Volume2 size={16} className="sm:w-[17px] sm:h-[17px]" />
              </button>
            )}
            <div
              role="timer"
              aria-label={`Soru süresi ${timeLeft} saniye`}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 rounded-xl font-extrabold text-xs sm:text-sm ${
                isLowTime ? 'bg-red-100 text-red-700' : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              <Timer size={15} className="sm:w-4 sm:h-4" /> {timeLeft} sn
            </div>
          </div>
        </header>

        <div className="w-full h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full transition-all bg-indigo-600"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        <section className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-3 sm:p-6 min-h-36 sm:min-h-48 flex flex-col items-center justify-center gap-2.5 sm:gap-4">
          <VisualRuleCue question={currentQuestion} compact={!pureVisualMode} />

          {isMemory ? (
            <div aria-label="Görsel bellek deseni" className="w-full max-w-md min-h-32 sm:min-h-40 flex flex-col items-center justify-center gap-2.5 sm:gap-3">
              {isShowingMemory ? (
                <>
                  <div className="w-full">
                    <MemoryCountdownBar
                      durationMs={previewDurationSec * 1000}
                      resetKey={`${phase}:${index}:${currentQuestion.id}`}
                      label={pureVisualMode ? 'Süre' : 'Deseni dikkatlice incele'}
                    />
                  </div>
                  <VisualBoard
                    visualData={currentQuestion.visualData}
                    blankMark={false}
                    memoryPhase={isChangedFrameMemory ? 'before' : 'both'}
                  />
                </>
              ) : isChangedFrameMemory ? (
                <VisualBoard
                  visualData={currentQuestion.visualData}
                  blankMark={false}
                  memoryPhase="after"
                />
              ) : (
                <EyeOff size={48} className="text-slate-300" aria-label="Desen gizlendi" />
              )}
            </div>
          ) : currentQuestion.category === 'cipher' ? (
            <CipherQuestionBoard question={currentQuestion} compact showPrompt={!pureVisualMode} />
          ) : (
            <>
              {!pureVisualMode && <p className="text-center text-xs sm:text-base font-extrabold text-slate-800 leading-snug">{currentQuestion.promptText}</p>}
              <VisualBoard visualData={currentQuestion.visualData} />
            </>
          )}
        </section>

        {(!isMemory || !isShowingMemory) && (
          <div className="space-y-2.5 sm:space-y-3">
            {isMemory && !pureVisualMode && (
              <p className="text-center text-xs sm:text-sm font-bold text-slate-600">
                {isChangedFrameMemory
                  ? 'İlk desen gizlendi. Yeni hâlde değişen kareyi seç.'
                  : 'Desen gizlendi. Eşleşen seçeneği bul.'}
              </p>
            )}
            <div className={`grid gap-2 sm:gap-3 ${currentQuestion.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedOptionId === option.id;
                const spanLast = currentQuestion.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedOptionId(option.id)}
                    aria-label={`Seçenek ${option.id}`}
                    aria-pressed={isSelected}
                    className={`relative min-h-20 sm:min-h-24 p-2.5 sm:p-3 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${spanLast} ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <span className={`absolute top-1.5 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-extrabold ${isSelected ? 'text-indigo-700' : 'text-slate-400'}`}>
                      {option.id}
                    </span>
                    <AnswerContent question={currentQuestion} option={option} />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!selectedOptionId}
              onClick={() => submitAnswer(selectedOptionId)}
              className="w-full py-3 sm:py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Cevabı Onayla ve Geç <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
