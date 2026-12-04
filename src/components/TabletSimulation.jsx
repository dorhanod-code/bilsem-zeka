import { useCallback, useEffect, useRef, useState } from 'react';
import { EyeOff, Timer, ArrowRight, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';
import { CipherSymbolStrip } from './CipherSymbol';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { PartWholeRuleExample } from './PartWholeRuleExample';
import { voiceService } from '../services/voiceService';
import {
  generateTabletSimulationQuestions,
  TABLET_SIMULATION_SECONDS_BY_GRADE,
  UNOFFICIAL_CUTOFF_REFERENCES,
  VISUAL_MEMORY_SECONDS_BY_GRADE,
} from '../engines/tabletSimulationEngine';

function VisualBoard({ visualData, compact = false, blankMark = true }) {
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
    const { gridSize = 2, grid = [], ruleExample } = visualData;
    return (
      <div className="space-y-3">
        <PartWholeRuleExample example={ruleExample} />
        <div
          className="grid gap-2 mx-auto max-w-sm"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        >
          {grid.flat().map((cell, index) => (
            <div
              key={index}
              className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center"
            >
              {cell
                ? <ShapeSvg {...cell} size={gridSize === 2 ? 80 : 62} />
                : <span aria-hidden="true" className="text-3xl font-black text-indigo-500">?</span>}
            </div>
          ))}
        </div>
      </div>
    );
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
  const [phase, setPhase] = useState('intro');
  const [questionCount, setQuestionCount] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [memoryHiddenIndex, setMemoryHiddenIndex] = useState(-1);
  const [summary, setSummary] = useState(null);
  const [saveError, setSaveError] = useState('');
  const resultsRef = useRef([]);
  const questionStartRef = useRef(0);
  const deadlineRef = useRef(0);
  const advancingRef = useRef(false);

  const secondsPerQuestion = TABLET_SIMULATION_SECONDS_BY_GRADE[profile.grade] || 60;
  const currentQuestion = questions[index];
  const previewDurationSec = VISUAL_MEMORY_SECONDS_BY_GRADE[profile.grade] || 6;
  const isShowingMemory = currentQuestion?.category === 'memory' && memoryHiddenIndex !== index;
  const isFirstGrade = Number(profile.grade) === 1;

  const startSimulation = (count) => {
    try {
      const batch = generateTabletSimulationQuestions(profile.grade, count);
      setQuestions(batch);
      setQuestionCount(count);
      setIndex(0);
      setTimeLeft(secondsPerQuestion);
      setMemoryHiddenIndex(-1);
      setSummary(null);
      setSaveError('');
      resultsRef.current = [];
      advancingRef.current = false;
      questionStartRef.current = Date.now();
      deadlineRef.current = questionStartRef.current + secondsPerQuestion * 1000;
      setPhase('running');
    } catch (error) {
      setSaveError(error.message || 'Simülasyon soruları oluşturulamadı.');
      setPhase('save_error');
    }
  };

  const submitAnswer = useCallback((optionId) => {
    if (phase !== 'running' || advancingRef.current || !currentQuestion) return;
    advancingRef.current = true;
    const elapsedMs = Math.max(0, Date.now() - questionStartRef.current);
    const validOptionId = elapsedMs < secondsPerQuestion * 1000 ? optionId : null;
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
      } catch (error) {
        setSaveError(error.message || 'Sınav sonucu kaydedilemedi.');
        setPhase('save_error');
      }
      return;
    }

    questionStartRef.current = Date.now();
    deadlineRef.current = questionStartRef.current + secondsPerQuestion * 1000;
    setTimeLeft(secondsPerQuestion);
    setIndex((previous) => previous + 1);
    advancingRef.current = false;
  }, [currentQuestion, index, onComplete, phase, questionCount, questions.length, secondsPerQuestion]);

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = window.setInterval(() => {
      const remainingMs = deadlineRef.current - Date.now();
      const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft((previous) => previous === remainingSeconds ? previous : remainingSeconds);
      if (remainingMs <= 0) submitAnswer(null);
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

  useEffect(() => {
    if (phase !== 'running' || !isFirstGrade || !profile.voiceEnabled || !currentQuestion) {
      return undefined;
    }
    const instructions = {
      matrix: 'Eksik şekli bul ve doğru seçeneği seç.',
      cipher: 'Sembollerin sayı karşılığını bul.',
      memory: 'Desene dikkat et. Birazdan eşleşeni seçeceksin.',
      part_whole: 'Parçaları incele ve eksik şekli bul.',
      spatial: 'Küp yığınını veya katlanmış kâğıdı dikkatle incele.',
      shadow_reflection: 'Oku aynada yansıt ve doğru yönü seç.',
      analogy: 'Önce şeklin küçükten büyüğe değişimine bak. Aynı değişikliği uygula.',
    };
    voiceService.speak(instructions[currentQuestion.category] || 'Soruyu dikkatle incele.');
    return () => voiceService.stop();
  }, [phase, index, isFirstGrade, profile.voiceEnabled, currentQuestion]);

  if (phase === 'intro') {
    return (
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
        <section className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-5">
          <div className="text-center">
            <div className="text-4xl mb-2">📱</div>
            <h1 className="text-2xl font-black text-slate-900">Tablet Simülasyonu</h1>
            <p className="text-sm text-slate-600 mt-2">
              Matris, şifreleme, bellek, parça-bütün, uzamsal düşünme, yansıma ve benzeşim alanlarından sorular.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[40, 49].map((count) => (
              <button
                key={count}
                onClick={() => setQuestionCount(count)}
                aria-pressed={questionCount === count}
                className={`rounded-2xl border-2 p-4 text-left transition ${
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
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1">
            <p>Her soru için {secondsPerQuestion} saniye verilir; süre dolunca otomatik ilerlenir.</p>
            <p>Önceki soruya dönülmez ve sınav sırasında doğru/yanlış bildirimi gösterilmez.</p>
            <p>Görsel bellek sorularında desen {previewDurationSec} saniye gösterilir, sonra gizlenir.</p>
            <p className="text-xs font-semibold pt-1">
              Bu, resmi MEB tablet uygulaması veya resmi soru/süre formatı değildir; çalışma amaçlı simülasyondur.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={onBack} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-700">
              Geri Dön
            </button>
            <button
              onClick={() => questionCount && startSimulation(questionCount)}
              disabled={!questionCount}
              className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold disabled:bg-slate-300"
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
            <p className="text-sm text-slate-600">{profile.name} • {profile.grade}. sınıf</p>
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
  const isMemory = currentQuestion.category === 'memory';
  const isLowTime = timeLeft <= 10;
  const categoryLabel = {
    matrix: 'Matris ve Örüntü',
    cipher: 'Şifreleme',
    memory: 'Görsel Bellek',
    part_whole: 'Parça–Bütün',
    spatial: 'Uzamsal Düşünme',
    shadow_reflection: 'Gölge ve Yansıma',
    analogy: currentQuestion.questionData?.mode === 'visual_analogy' ? 'Görsel Benzeşim' : 'Benzeşim',
  }[currentQuestion.category] || '';

  return (
    <main className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-4">
        <header className="flex items-center justify-between gap-2 bg-white px-4 py-3 rounded-2xl border border-slate-200">
          <div>
            <div className="font-extrabold text-slate-800 text-sm sm:text-base">
              Tablet Simülasyonu • {index + 1}/{questions.length}
            </div>
            {!isFirstGrade && <div className="text-xs text-slate-500">{categoryLabel}</div>}
          </div>
          <div
            role="timer"
            aria-label={`Soru süresi ${timeLeft} saniye`}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-extrabold ${
              isLowTime ? 'bg-red-100 text-red-700' : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            <Timer size={16} /> {timeLeft} sn
          </div>
        </header>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>

        <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 min-h-48 flex flex-col items-center justify-center gap-4">
          {isMemory ? (
            <div aria-label="Görsel bellek deseni" className="min-h-40 flex items-center justify-center">
              {isShowingMemory
                ? (
                  <div className="space-y-3 text-center">
                    {!isFirstGrade && <p className="text-sm font-bold text-slate-600">Deseni dikkatlice incele.</p>}
                    <VisualBoard visualData={currentQuestion.visualData} blankMark={false} />
                  </div>
                )
                : <EyeOff size={48} className="text-slate-300" aria-label="Desen gizlendi" />}
            </div>
          ) : currentQuestion.category === 'cipher' ? (
            <CipherQuestionBoard question={currentQuestion} compact showPrompt={!isFirstGrade} />
          ) : (
            <>
              {!isFirstGrade && <p className="text-center font-extrabold text-slate-800">{currentQuestion.promptText}</p>}
              <VisualBoard visualData={currentQuestion.visualData} />
            </>
          )}
        </section>

        {(!isMemory || !isShowingMemory) && (
          <div className="space-y-3">
            {isMemory && !isFirstGrade && (
              <p className="text-center text-sm font-bold text-slate-600">Desen gizlendi. Eşleşen seçeneği bul.</p>
            )}
            <div className={`grid gap-3 ${currentQuestion.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {currentQuestion.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => submitAnswer(option.id)}
                  aria-label={`Seçenek ${option.id}`}
                  className="relative min-h-24 p-3 rounded-2xl border-2 bg-white border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 flex items-center justify-center transition"
                >
                  <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">{option.id}</span>
                  <AnswerContent question={currentQuestion} option={option} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
