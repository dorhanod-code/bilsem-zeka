import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Volume2 } from 'lucide-react';
import { GRADE_RULES } from '../config/gradeRules';
import { generateLogicTour } from '../engines/logicEngine';
import { ShapeSvg } from './ShapeSvg';
import { FlagQuestionButton } from './FlagQuestionButton';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';

const MODULES = {
  analogy: {
    title: 'Benzeşim (Analoji)',
    accent: 'purple',
  },
  number_sequence: {
    title: 'Sayı Dizisi ve Mantık',
    accent: 'orange',
  },
  verbal_antonym: {
    title: 'Eş - Zıt Anlam',
    accent: 'teal',
  },
  memory: {
    title: 'Kısa Süreli Bellek',
    accent: 'rose',
  },
  spatial: {
    title: '3B Küp ve Perspektif',
    accent: 'cyan',
  },
  shadow_reflection: {
    title: 'Gölge ve Yansıma',
    accent: 'sky',
  },
};

export function LogicGame({ profile, category, onBack, onProfileUpdated }) {
  const [level] = useState(() => profile.stats?.[category]?.unlockedLevel || 1);
  const [questions] = useState(() =>
    generateLogicTour(category, profile.grade, 10, level)
  );
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [hiddenMemoryIndex, setHiddenMemoryIndex] = useState(-1);
  const startRef = useRef(0);
  const [summary, setSummary] = useState(null);
  const meta = MODULES[category];

  useEffect(() => {
    startRef.current = Date.now();
    return () => voiceService.stop();
  }, []);

  const current = questions[index];

  useEffect(() => {
    if (category !== 'memory' || !current) return undefined;

    const durationMs = (GRADE_RULES[profile.grade]?.memory?.showDurationSec || 4) * 1000;
    const timer = window.setTimeout(() => setHiddenMemoryIndex(index), durationMs);
    return () => window.clearTimeout(timer);
  }, [category, current, index, profile.grade]);

  const showMemorySequence = category === 'memory' && hiddenMemoryIndex !== index;

  const handleAnswer = (optionId) => {
    if (!current || selectedId || (category === 'memory' && showMemorySequence)) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctOptionId;
    if (isCorrect) setCorrectCount((count) => count + 1);
    storageService.recordAnswer(profile.id, {
      category,
      isCorrect,
      responseTimeMs: Date.now() - startRef.current,
      question: current,
    });
    onProfileUpdated();
    if (profile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();
      voiceService.speak(isCorrect ? 'Doğru cevap!' : current.explanation);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((value) => value + 1);
      setSelectedId(null);
      startRef.current = Date.now();
    } else {
      const result = storageService.recordTourCompletion(profile.id, {
        category,
        level,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary({ ...result, correct: correctCount, total: questions.length });
      if (profile.voiceEnabled) soundService.playFanfare();
    }
  };

  if (summary) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
          <h1 className="text-2xl font-black text-slate-900">Tur Tamamlandı</h1>
          <p className="text-slate-600">{summary.correct}/{summary.total} doğru</p>
          <button onClick={onBack} className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-bold">
            Menüye Dön
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 font-bold text-slate-600">
            <ArrowLeft size={18} /> Testler
          </button>
          <div className="font-black text-slate-900 text-center">{meta.title} • Sv. {level}</div>
          <div className="flex items-center gap-1">
            <FlagQuestionButton
              profile={profile}
              category={category}
              grade={profile.grade}
              level={level}
              question={current}
              onSaved={onProfileUpdated}
            />
            <button
              onClick={() => profile.voiceEnabled && voiceService.speak(current.voiceText)}
              aria-label="Soruyu sesli oku"
              className="p-2 rounded-xl bg-indigo-50 text-indigo-700"
            >
              <Volume2 size={18} />
            </button>
          </div>
        </div>

        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center">
          {category === 'memory' && (
            <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-3 font-bold text-rose-900">
              {showMemorySequence
                ? current.questionData.sequence.join(' → ')
                : 'Dizi gizlendi. Hatırladığın öğeyi seç.'}
            </div>
          )}
          <p className="text-xl font-extrabold text-slate-900">{current.promptText}</p>
          {current.visualData?.kind && (
            <div className="mt-4 flex justify-center">
              <ShapeSvg {...current.visualData} size={220} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {current.options.map((option) => (
            <button
              key={option.id}
              disabled={selectedId !== null || (category === 'memory' && showMemorySequence)}
              onClick={() => handleAnswer(option.id)}
              className={`min-h-20 rounded-2xl border-2 text-lg font-black ${
                selectedId && option.id === current.correctOptionId
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : selectedId === option.id
                  ? 'bg-rose-50 border-rose-500 text-rose-800'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <span className="mr-2 text-xs text-slate-400">{option.id}</span>
              {option.visualData
                ? <ShapeSvg {...option.visualData} size={96} />
                : option.value}
            </button>
          ))}
        </div>

        {selectedId && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-950">
              <strong>Açıklama:</strong> {current.explanation}
            </div>
            <button onClick={handleNext} className="w-full py-3.5 rounded-2xl bg-indigo-600 text-white font-bold flex justify-center gap-2">
              {index + 1 < questions.length ? 'Sonraki Soru' : 'Özeti Gör'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
