import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Play, Star, Volume2, XCircle } from 'lucide-react';
import { generatePartWholeTour } from '../engines/partWholeEngine';
import { ShapeSvg } from './ShapeSvg';
import { PartWholeRuleExample } from './PartWholeRuleExample';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { FlagQuestionButton } from './FlagQuestionButton';

const LEVEL_INFO = [
  { level: 1, title: 'Temel Parça Birleşimi', desc: 'İki parçayı birleştir.' },
  { level: 2, title: 'Renk ve Bölge Birleşimi', desc: 'Dilimleri karşılaştır.' },
  { level: 3, title: 'Satır Kuralları', desc: 'Satırdaki parçaları tamamla.' },
  { level: 4, title: 'Çoklu Birleşim', desc: 'Birden fazla kuralı izle.' },
  { level: 5, title: 'Parça-Bütün Ustalığı', desc: 'Eksik bütünü en hızlı bul.' },
];

export function PartWholeGame({ profile, onBack, onProfileUpdated }) {
  const [view, setView] = useState('levels');
  const [level, setLevel] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [summary, setSummary] = useState(null);
  const startRef = useRef(performance.now());

  useEffect(() => () => voiceService.stop(), []);

  const stat = profile?.stats?.part_whole || { unlockedLevel: 1, levelStars: {} };
  const unlockedLevel = stat.unlockedLevel || 1;
  const current = questions[index];

  const startLevel = (lvl) => {
    const list = generatePartWholeTour(profile.grade, lvl, 10);
    setLevel(lvl);
    setQuestions(list);
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setSummary(null);
    startRef.current = performance.now();
    setView('playing');
    if (profile.voiceEnabled) {
      soundService.playClick();
      voiceService.speak(list[0]?.voiceText);
    }
  };

  const handleAnswer = (optionId) => {
    if (!current || selectedId) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctOptionId;
    if (isCorrect) setCorrectCount((count) => count + 1);

    storageService.recordAnswer(profile.id, {
      category: 'part_whole',
      isCorrect,
      responseTimeMs: Math.round(performance.now() - startRef.current),
      question: current,
    });
    onProfileUpdated();

    if (profile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();
      voiceService.speak(isCorrect ? 'Doğru parça!' : current.explanation);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((value) => value + 1);
      setSelectedId(null);
      startRef.current = performance.now();
      if (profile.voiceEnabled) {
        soundService.playClick();
        voiceService.speak(questions[index + 1]?.voiceText);
      }
    } else {
      const outcome = storageService.recordTourCompletion(profile.id, {
        category: 'part_whole',
        level,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary(outcome);
      setView('summary');
      if (profile.voiceEnabled) soundService.playFanfare();
    }
  };

  if (view === 'levels') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200 flex items-center justify-between">
            <button onClick={onBack} className="flex items-center gap-1.5 font-bold text-slate-600">
              <ArrowLeft size={20} /> Testler
            </button>
            <div className="font-extrabold text-emerald-700">🧱 Parça – Bütün • {profile.grade}. Sınıf</div>
            <div className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-xl">10 Soru</div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-950">
            Parçaların dilimlerini birleştirip eksik bütünü bul. Sonraki seviye için en az <strong>8 doğru (%80)</strong> gerekir.
          </div>

          <div className="space-y-3">
            {LEVEL_INFO.map((item) => {
              const unlocked = item.level <= unlockedLevel;
              const stars = stat.levelStars?.[item.level] || 0;
              return (
                <div
                  key={item.level}
                  className={`p-5 rounded-3xl border-2 flex items-center justify-between gap-4 ${
                    unlocked ? 'bg-white border-emerald-200' : 'bg-slate-100 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-xl font-black flex items-center justify-center ${unlocked ? 'bg-emerald-500 text-white' : 'bg-slate-300'}`}>
                      {unlocked ? item.level : <Lock size={14} />}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                  {unlocked ? (
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex">
                        {[1, 2, 3].map((star) => (
                          <Star key={star} size={16} className={star <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'} />
                        ))}
                      </div>
                      <button onClick={() => startLevel(item.level)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold">
                        <Play size={15} className="inline mr-1 fill-white" /> Başlat
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">Sv. {item.level - 1} tamamlanınca açılır</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'summary') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          {summary?.passed ? <CheckCircle2 size={48} className="mx-auto text-emerald-600" /> : <XCircle size={48} className="mx-auto text-rose-500" />}
          <h1 className="text-2xl font-black">Seviye {level} Tamamlandı</h1>
          <p className="text-slate-600">{correctCount}/{questions.length} doğru</p>
          {summary?.passed && summary.nextLevel && (
            <button onClick={() => startLevel(summary.nextLevel)} className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-bold">
              Sonraki Seviye
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => startLevel(level)} className="py-3 rounded-2xl bg-emerald-600 text-white font-bold">Tekrarla</button>
            <button onClick={() => setView('levels')} className="py-3 rounded-2xl border border-slate-200 font-bold">Seviyeler</button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const grid = current.visualData.grid;
  const size = current.visualData.gridSize;

  return (
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-4">
        <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between">
          <button onClick={() => setView('levels')} className="text-slate-600 font-bold flex items-center gap-1">
            <ArrowLeft size={18} /> Seviye
          </button>
          <strong>{index + 1} / {questions.length}</strong>
          <button onClick={() => profile.voiceEnabled && voiceService.speak(current.voiceText)} className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <Volume2 size={18} />
          </button>
          <FlagQuestionButton
            profile={profile}
            category="part_whole"
            grade={profile.grade}
            level={level}
            question={current}
            onSaved={onProfileUpdated}
          />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          <p className="font-extrabold text-slate-900 text-center">{current.promptText}</p>
          <PartWholeRuleExample example={current.visualData.ruleExample} />
          <div
            className="grid gap-2 max-w-sm mx-auto"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {grid.flat().map((cell, cellIndex) => (
              <div
                key={cellIndex}
                className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center"
              >
                {cell ? (
                  <ShapeSvg {...cell} size={size === 2 ? 92 : 74} />
                ) : (
                  <span className="text-3xl font-black text-emerald-500">?</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className={`grid gap-3 ${current.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {current.options.map((option) => (
            <button
              key={option.id}
              disabled={selectedId !== null}
              onClick={() => handleAnswer(option.id)}
              className={`relative min-h-24 rounded-2xl border-2 flex items-center justify-center ${
                selectedId && option.id === current.correctOptionId
                  ? 'bg-emerald-50 border-emerald-500'
                  : selectedId === option.id
                  ? 'bg-rose-50 border-rose-500'
                  : 'bg-white border-slate-200'
              }`}
            >
              <span className="absolute top-2 left-2 text-xs font-black text-slate-400">{option.id}</span>
              <ShapeSvg kind="quad" slices={option.slices} color={option.color} size={72} />
            </button>
          ))}
        </div>

        {selectedId && (
          <div className="space-y-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-sm text-emerald-950">
              {current.explanation}
            </div>
            <button onClick={handleNext} className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2">
              {index + 1 < questions.length ? 'Sonraki Soru' : 'Özeti Gör'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
