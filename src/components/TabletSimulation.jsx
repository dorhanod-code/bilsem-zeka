import { useCallback, useEffect, useRef, useState } from 'react';
import { EyeOff, Timer, ArrowRight, CheckCircle2, Home, RotateCcw, Volume2, Sparkles } from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';
import { CipherSymbolStrip } from './CipherSymbol';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { PartWholeAnswerVisual, PartWholeQuestionVisual } from './PartWholeQuestionVisual';
import { VisualQuestionBoard } from './VisualQuestionBoard';
import { MemoryCountdownBar } from './MemoryCountdownBar';
import { voiceService } from '../services/voiceService';
import { getGradeLabel } from '../config/gradeRules';
import { generateMatrixQuestion } from '../engines/matrixEngine';
import { makeLogicQuestion } from '../engines/logicEngine';
import {
  generateTabletSimulationQuestions,
  TABLET_SIMULATION_SECONDS_BY_GRADE,
  UNOFFICIAL_CUTOFF_REFERENCES,
  VISUAL_MEMORY_SECONDS_BY_GRADE,
} from '../engines/tabletSimulationEngine';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';
import { buildGuidingHint } from '../config/pedagogicalHelper';

function VisualBoard({ visualData, compact = false, blankMark = true }) {
  if (
    visualData?.layout === 'memory_change' ||
    visualData?.layout === 'attention_search' ||
    visualData?.relationStyle === 'analogy' ||
    visualData?.mirrorAxis
  ) {
    return <VisualQuestionBoard visualData={visualData} size={compact ? 140 : 220} compact={compact} blankMark={blankMark} />;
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

  if (visualData?.layout === 'part_whole') {
    return <PartWholeQuestionVisual visualData={visualData} size={220} />;
  }
  if (visualData?.layout === 'polyomino') {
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
    return <ShapeSvg {...visualData} size={compact ? 64 : 160} />;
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
    return <ShapeSvg {...option.visualData} size={54} />;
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
  const cutoff = UNOFFICIAL_CUTOFF_REFERENCES[grade];
  if (!cutoff) return 'Bu sınıf için karşılaştırma eşiği verilmedi.';
  if (cutoff > total) return `Paylaşılan ${cutoff} doğru referansı bu ${total} soruluk modda karşılanamaz.`;
  return correct >= cutoff
    ? `Paylaşılan ${cutoff} doğru referansının üzerindesin.`
    : `Paylaşılan ${cutoff} doğru referansına ${cutoff - correct} doğru kaldı.`;
}

export function TabletSimulation({ profile, onBack, onComplete, onStartMistakeReview }) {
  const isFirstGrade = Number(profile.grade) === 1;
  const [phase, setPhase] = useState('intro');
  const [questionCount, setQuestionCount] = useState(null);
  const [pureVisualMode, setPureVisualMode] = useState(isFirstGrade);
  const [includeDemo, setIncludeDemo] = useState(true);
  const [demoQuestions, setDemoQuestions] = useState([]);
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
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
  const currentQuestion = phase === 'demo' ? demoQuestions[demoIndex] : questions[index];
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[profile.grade] || 6;
  const isShowingMemory =
    phase === 'running' && currentQuestion?.category === 'memory' && memoryHiddenIndex !== index;

  useEffect(() => {
    selectedOptionRef.current = selectedOptionId;
  }, [selectedOptionId]);

  const beginRealExam = useCallback(() => {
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
      const batch = generateTabletSimulationQuestions(profile.grade, count);
      setQuestions(batch);
      setQuestionCount(count);
      setSummary(null);
      setSaveError('');
      setSelectedOptionId(null);
      selectedOptionRef.current = null;

      if (includeDemo) {
        const demos = [
          generateMatrixQuestion(profile.grade, 1),
          makeLogicQuestion('analogy', profile.grade, 0, 1),
        ];
        setDemoQuestions(demos);
        setDemoIndex(0);
        setDemoSubmitted(false);
        setPhase('demo');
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
      setTimeLeft((previous) => previous === remainingSeconds ? previous : remainingSeconds);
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
    const instructions = {
      matrix: 'Eksik şekli bul, doğru seçeneği seç ve onayla.',
      cipher: 'Sembollerin sayı karşılığını bul, seçeneği seç ve onayla.',
      memory: 'Desene dikkat et. Birazdan eşleşen seçeneği seçip onaylayacaksın.',
      part_whole: 'Parçaları incele, eksik şekli seç ve onayla.',
      spatial: 'Küp yığınını, görünüşü veya küp açınımını dikkatle incele.',
      shadow_reflection: currentQuestion.voiceText || 'Şeklin gölgesini veya ayna yansımasını dikkatle incele.',
      analogy: currentQuestion.voiceText || 'Şekiller arasındaki dönüşümü bul ve doğru seçeneği onayla.',
    };
    voiceService.speak(instructions[currentQuestion.category] || 'Soruyu dikkatle incele, seçeneği seç ve onayla.');
  }, [currentQuestion]);

  useEffect(() => {
    if ((phase !== 'running' && phase !== 'demo') || !pureVisualMode || !profile.voiceEnabled || !currentQuestion) {
      return undefined;
    }
    speakCurrentInstruction();
    return () => voiceService.stop();
  }, [phase, index, demoIndex, pureVisualMode, profile.voiceEnabled, currentQuestion, speakCurrentInstruction]);

  useHelperAvatarSession({
    visible: phase === 'demo' || phase === 'running' || phase === 'result',
    mode: phase === 'demo' ? 'practice' : phase === 'running' ? 'exam' : phase === 'result' ? 'summary' : 'hidden',
    questionKey:
      phase === 'demo' && currentQuestion
        ? `tablet_demo_${demoIndex}_${currentQuestion.id || demoIndex}`
        : phase === 'running' && currentQuestion
          ? `tablet_run_${index}_${currentQuestion.id || index}`
          : '',
    questionText: currentQuestion?.voiceText || currentQuestion?.promptText || '',
    hintText:
      phase === 'demo' && currentQuestion
        ? buildGuidingHint({ question: currentQuestion, category: currentQuestion.category })
        : '',
    category: currentQuestion?.category || 'matrix',
    isAnswered: phase === 'demo' ? demoSubmitted : isShowingMemory,
    autoSpeak: (phase === 'demo' || phase === 'running') && !pureVisualMode,
    onRepeat: speakCurrentInstruction,
  });

  if (phase === 'intro') {
    return (
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-5">
          <div className="text-center">
            <div className="text-4xl mb-2">📱</div>
            <h1 className="text-2xl font-black text-slate-900">Tablet Sınav Simülasyonu</h1>
            <p className="text-sm text-slate-600 mt-2">
              Matris, görsel sınıflandırma, dikkat-tarama, şifreleme, bellek, parça-bütün, uzamsal düşünme, yansıma ve benzeşimden oluşan 9 bilişsel alanda gerçekçi tablet provası.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[40, 49].map((count) => (
              <button
                key={count}
                onClick={() => setQuestionCount(count)}
                aria-pressed={questionCount === count}
                className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  questionCount === count
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <span className="block text-2xl font-black text-indigo-700">{count} Soru</span>
                <span className="text-xs text-slate-600">
                  {count === 49 ? 'Tam simülasyon seçeneği' : 'Standart simülasyon seçeneği'}
                </span>
              </button>
            ))}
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
                Yazı ve kategori adı gizlenir; gerçek tabletteki gibi yalnızca görsel ve sesli yönerge sunulur.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setIncludeDemo((v) => !v)}
              aria-pressed={includeDemo}
              className={`rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                includeDemo
                  ? 'border-indigo-500 bg-indigo-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-slate-900">2 Alıştırma (Demo) Sorusu</span>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${includeDemo ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {includeDemo ? 'Açık' : 'Kapalı'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                1. sorudan önce süresiz ve puansız 2 ısınma sorusuyla “Seç ve Onayla” pratiği yapılır.
              </p>
            </button>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1">
            <p>Her soru için {secondsPerQuestion} saniye verilir; seçeneğe dokunup “Cevabı Onayla ve Geç” ile ilerlenir.</p>
            <p>Önceki soruya dönülmez ve gerçek sınav sırasında doğru/yanlış bildirimi gösterilmez.</p>
            <p>Görsel bellek sorularında desen {previewDurationSec} saniye gösterilir, sonra gizlenir.</p>
            <p className="text-xs font-semibold pt-1">
              Bu, resmi MEB tablet uygulaması veya resmi soru/süre formatı değildir; çalışma amaçlı simülasyondur.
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
              Simülasyonu Başlat
            </button>
          </div>
        </section>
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
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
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
              <button onClick={onStartMistakeReview} className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold flex items-center justify-center gap-2">
                <RotateCcw size={17} /> Hata Kutusu'ndaki Soruları Çöz
              </button>
            )}
            <button onClick={onBack} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center gap-2">
              <Home size={17} /> Deneme Listesine Dön
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!currentQuestion) return null;
  const isDemo = phase === 'demo';
  const isMemory = currentQuestion.category === 'memory';
  const isLowTime = !isDemo && timeLeft <= 10;
  const categoryLabel = {
    matrix: 'Matris ve Örüntü',
    cipher: 'Şifreleme',
    memory: 'Görsel Bellek',
    part_whole: 'Parça–Bütün',
    spatial: 'Uzamsal Düşünme',
    shadow_reflection: 'Gölge ve Yansıma',
    analogy: currentQuestion.questionData?.mode === 'visual_analogy' ? 'Görsel Benzeşim' : 'Benzeşim',
  }[currentQuestion.category] || '';

  const handleConfirmDemo = () => {
    if (!selectedOptionId) return;
    setDemoSubmitted(true);
  };

  const handleAdvanceDemo = () => {
    if (demoIndex + 1 < demoQuestions.length) {
      setDemoIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setDemoSubmitted(false);
    } else {
      beginRealExam();
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 pb-24 sm:pb-16 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-4">
        <header className="flex items-center justify-between gap-2 bg-white px-4 py-3 rounded-2xl border border-slate-200">
          <div>
            {isDemo ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                  <Sparkles size={13} /> Alıştırma {demoIndex + 1}/{demoQuestions.length} (Puansız)
                </span>
              </div>
            ) : (
              <>
                <div className="font-extrabold text-slate-800 text-sm sm:text-base">
                  Tablet Simülasyonu • {index + 1}/{questions.length}
                </div>
                {!pureVisualMode && <div className="text-xs text-slate-500">{categoryLabel}</div>}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {profile.voiceEnabled && (
              <button
                type="button"
                onClick={speakCurrentInstruction}
                aria-label="Sesli yönergeyi dinle"
                className="p-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <Volume2 size={17} />
              </button>
            )}
            {isDemo ? (
              <button
                type="button"
                onClick={beginRealExam}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Alıştırmayı Atla
              </button>
            ) : (
              <div
                role="timer"
                aria-label={`Soru süresi ${timeLeft} saniye`}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-extrabold ${
                  isLowTime ? 'bg-red-100 text-red-700' : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                <Timer size={16} /> {timeLeft} sn
              </div>
            )}
          </div>
        </header>

        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${isDemo ? 'bg-amber-500' : 'bg-indigo-600'}`}
            style={{
              width: `${
                isDemo
                  ? ((demoIndex + 1) / Math.max(1, demoQuestions.length)) * 100
                  : ((index + 1) / questions.length) * 100
              }%`,
            }}
          />
        </div>

        <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 min-h-48 flex flex-col items-center justify-center gap-4">
          {isMemory ? (
            <div aria-label="Görsel bellek deseni" className="w-full max-w-md min-h-40 flex flex-col items-center justify-center gap-3">
              {isShowingMemory ? (
                <>
                  <div className="w-full">
                    <MemoryCountdownBar
                      durationMs={previewDurationSec * 1000}
                      resetKey={`${phase}:${isDemo ? demoIndex : index}:${currentQuestion.id}`}
                      label={pureVisualMode ? 'Süre' : 'Deseni dikkatlice incele'}
                    />
                  </div>
                  <VisualBoard visualData={currentQuestion.visualData} blankMark={false} />
                </>
              ) : (
                <EyeOff size={48} className="text-slate-300" aria-label="Desen gizlendi" />
              )}
            </div>
          ) : currentQuestion.category === 'cipher' ? (
            <CipherQuestionBoard question={currentQuestion} compact showPrompt={!pureVisualMode} />
          ) : (
            <>
              {!pureVisualMode && <p className="text-center font-extrabold text-slate-800">{currentQuestion.promptText}</p>}
              <VisualBoard visualData={currentQuestion.visualData} />
            </>
          )}
        </section>

        {(!isMemory || !isShowingMemory) && (
          <div className="space-y-3">
            {isMemory && !pureVisualMode && (
              <p className="text-center text-sm font-bold text-slate-600">Desen gizlendi. Eşleşen seçeneği bul.</p>
            )}
            <div className={`grid gap-3 ${currentQuestion.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedOptionId === option.id;
                const demoRight = isDemo && demoSubmitted && option.id === currentQuestion.correctOptionId;
                const demoWrong = isDemo && demoSubmitted && isSelected && option.id !== currentQuestion.correctOptionId;
                const spanLast = currentQuestion.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isDemo && demoSubmitted}
                    onClick={() => setSelectedOptionId(option.id)}
                    aria-label={`Seçenek ${option.id}`}
                    aria-pressed={isSelected}
                    className={`relative min-h-24 p-3 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${spanLast} ${
                      demoRight
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 feedback-pop'
                        : demoWrong
                          ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200 feedback-shake'
                          : isSelected
                            ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                            : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <span className={`absolute top-2 left-2.5 text-xs font-extrabold ${isSelected ? 'text-indigo-700' : 'text-slate-400'}`}>
                      {option.id}
                    </span>
                    <AnswerContent question={currentQuestion} option={option} />
                  </button>
                );
              })}
            </div>

            {isDemo ? (
              demoSubmitted ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-sm text-emerald-950 font-semibold">
                    <strong>
                      {selectedOptionId === currentQuestion.correctOptionId
                        ? 'Harika! Doğru seçeneği seçip onayladın.'
                        : `Alıştırma tamamlandı (Doğru şık: ${currentQuestion.correctOptionId}).`}
                    </strong>{' '}
                    Gerçek sınavda da önce şıkkı seçip “Cevabı Onayla ve Geç” düğmesine basacaksın.
                  </div>
                  <button
                    type="button"
                    onClick={handleAdvanceDemo}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {demoIndex + 1 < demoQuestions.length ? '2. Alıştırmaya Geç' : 'Gerçek Sınava Başla'}
                    <ArrowRight size={17} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={handleConfirmDemo}
                  className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-black flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  Alıştırma Cevabını Onayla <ArrowRight size={18} />
                </button>
              )
            ) : (
              <button
                type="button"
                disabled={!selectedOptionId}
                onClick={() => submitAnswer(selectedOptionId)}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Cevabı Onayla ve Geç <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
