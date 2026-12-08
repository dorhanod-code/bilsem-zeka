import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Play,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { generatePartWholeTour } from '../engines/partWholeEngine';
import { PartWholeAnswerVisual, PartWholeQuestionVisual } from './PartWholeQuestionVisual';
import { VisualRuleCue } from './VisualRuleCue';
import { GameHeader } from './GameHeader';
import { useGameKeyboard } from '../hooks/useGameKeyboard';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getGradeLabel, GRADE_RULES } from '../config/gradeRules';
import { getTestLevelInfo } from '../config/testLevelInfo';
import SpeedModeToggle from './SpeedModeToggle';
import { FlagQuestionButton } from './FlagQuestionButton';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';
import { buildGuidingHint } from '../config/pedagogicalHelper';

const LEVEL_INFO = getTestLevelInfo('part_whole');

export function PartWholeGame({ profile, onBack, onProfileUpdated, onToggleVoice }) {
  const speedSeconds = GRADE_RULES[profile.grade]?.timePerQuestionSec || 45;
  const [view, setView] = useState('levels');
  const [level, setLevel] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [summary, setSummary] = useState(null);
  const [isSpeedMode, setIsSpeedMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(speedSeconds);
  const startRef = useRef(0);
  const handleAnswerRef = useRef(null);
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  useEffect(() => () => voiceService.stop(), []);

  const stat = profile?.stats?.part_whole || { unlockedLevel: 1, levelStars: {} };
  const unlockedLevel = stat.unlockedLevel || 1;
  const current = questions[index];

  useHelperAvatarSession({
    visible: view === 'playing' || view === 'summary',
    mode: view === 'summary' ? 'summary' : 'practice',
    questionKey: view === 'playing' && current ? `part_whole_${level}_${index}_${current.id || index}` : '',
    questionText: current?.voiceText || current?.promptText || '',
    hintText: current ? buildGuidingHint({ question: current, category: 'part_whole' }) : '',
    category: 'part_whole',
    audioKey: current?.audioKey || '',
    isAnswered: selectedId !== null,
    autoSpeak: view === 'playing',
  });

  const startLevel = (lvl) => {
    voiceService.stop();
    const list = generatePartWholeTour(profile.grade, lvl, 10);
    setLevel(lvl);
    setQuestions(list);
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setStreak(0);
    setTotalTimeMs(0);
    setTimeLeft(speedSeconds);
    setSummary(null);
    startRef.current = performance.now();
    setView('playing');
    if (profile.voiceEnabled) {
      soundService.playClick();
    }
  };

  const handleAnswer = (optionId) => {
    if (!current || selectedId) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctOptionId;
    const elapsed = Math.round(performance.now() - startRef.current);

    if (isCorrect) {
      setCorrectCount((count) => count + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setTotalTimeMs((t) => t + elapsed);

    storageService.recordAnswer(profile.id, {
      category: 'part_whole',
      isCorrect,
      responseTimeMs: elapsed,
      question: current,
    });
    onProfileUpdated();

    const nextStreak = isCorrect ? streak + 1 : 0;
    if (profile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect(nextStreak);
      else soundService.playWrong();
    }
    window.setTimeout(() => {
      if (isCorrect) celebrateCorrect(nextStreak);
      else encourageWrong('part_whole');
    }, 220);
  };

  useEffect(() => {
    handleAnswerRef.current = handleAnswer;
  });

  useEffect(() => {
    if (!isSpeedMode || view !== 'playing' || !current || selectedId !== null) return undefined;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(() => handleAnswerRef.current?.('__TIMEOUT__'), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isSpeedMode, view, current, selectedId, index, level]);

  const handleNext = () => {
    voiceService.stop();
    if (index + 1 < questions.length) {
      setIndex((value) => value + 1);
      setSelectedId(null);
      setTimeLeft(speedSeconds);
      startRef.current = performance.now();
      if (profile.voiceEnabled) {
        soundService.playClick();
      }
    } else {
      const outcome = storageService.recordTourCompletion(profile.id, {
        category: 'part_whole',
        level,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary({
        ...outcome,
        correct: correctCount,
        total: questions.length,
        avgTimeSec: Number((totalTimeMs / Math.max(1, questions.length) / 1000).toFixed(1)),
      });
      setView('summary');
      if (profile.voiceEnabled) soundService.playFanfare();
      window.setTimeout(() => {
        announceSummary({
          areaTitle: 'Parça - Bütün',
          category: 'part_whole',
          correct: correctCount,
          total: questions.length,
          studentName: profile?.name,
        });
      }, 420);
    }
  };

  useGameKeyboard({
    enabled: view === 'playing' && Boolean(current),
    options: current?.options || [],
    canSelect: selectedId === null,
    canNext: selectedId !== null,
    onSelect: handleAnswer,
    onNext: handleNext,
  });

  if (view === 'levels') {
    return (
      <div className="min-h-screen bg-[#f6f8fc] p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                voiceService.stop();
                onBack();
              }}
              className="inline-flex items-center gap-1.5 font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={20} /> Testler
            </button>
            <div className="font-extrabold text-emerald-700 text-sm sm:text-base truncate">
              🧱 Parça – Bütün · {getGradeLabel(profile.grade)}
            </div>
            <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">10 Soru</span>
          </div>

          <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 text-sm text-emerald-950 font-medium">
            Görsel mozaik desenleri, yapboz parçaları ve dilimleri birleştirerek eksik bütünü bul. Sonraki seviye için en az{' '}
            <strong>8 doğru (%80)</strong> gerekir.
          </div>

          <SpeedModeToggle
            isSpeedMode={isSpeedMode}
            onChange={(nextSpeed) => {
              setIsSpeedMode(nextSpeed);
              setTimeLeft(speedSeconds);
            }}
            secondsPerQuestion={speedSeconds}
          />

          <div className="space-y-3">
            {LEVEL_INFO.map((item) => {
              const unlocked = item.level <= unlockedLevel;
              const stars = stat.levelStars?.[item.level] || 0;
              return (
                <div
                  key={item.level}
                  className={`p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 transition ${
                    unlocked
                      ? 'bg-white border-slate-200 hover:border-emerald-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-600'
                      }`}
                    >
                      {unlocked ? item.level : <Lock size={14} />}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  {unlocked ? (
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden sm:flex items-center gap-0.5">
                        {[1, 2, 3].map((star) => (
                          <Star
                            key={star}
                            size={16}
                            className={
                              star <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                            }
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => startLevel(item.level)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play size={14} className="fill-white" /> Başlat
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                      Sv. {item.level - 1} tamamlanınca açılır
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'summary' && summary) {
    return (
      <div className="min-h-screen bg-[#f6f8fc] p-4 pb-28 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-sm p-7 text-center space-y-5">
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={44}
                className={
                  s <= (summary.earnedLevelStars || 0)
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-200'
                }
              />
            ))}
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {summary.passed
                ? `Parça–Bütün Sv. ${level} Tamamlandı!`
                : `Parça–Bütün Sv. ${level} Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {summary.unlockedNewLevel
                ? `Tebrikler! Seviye ${summary.nextLevel} kilidi açıldı (+${summary.bonusStars || 0} ⭐ bonus).`
                : summary.passed
                ? `Harika performans! (+${summary.bonusStars || 0} ⭐ bonus)`
                : 'Sonraki seviye için 10 sorudan en az 8 doğru yapmalısın.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Doğru</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {summary.correct} / {summary.total}
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
              <div className="text-xs font-bold text-indigo-700">Ort. Süre</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">
                {summary.avgTimeSec} sn
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {summary.passed && summary.nextLevel && (
              <button
                type="button"
                onClick={() => startLevel(summary.nextLevel)}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
              >
                Seviye {summary.nextLevel} Turuna Geç →
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => startLevel(level)}
                className="py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
              >
                Tekrarla
              </button>
              <button
                type="button"
                onClick={() => setView('levels')}
                className="py-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold cursor-pointer"
              >
                Seviyeler
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                voiceService.stop();
                onBack();
              }}
              className="w-full py-2.5 rounded-xl text-slate-500 hover:text-slate-800 font-bold text-sm cursor-pointer"
            >
              Testlere Dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === current.correctOptionId;

  return (
    <div className="min-h-screen bg-[#f6f8fc] px-2.5 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
        <GameHeader
          backLabel="Seviyeler"
          onBack={() => {
            voiceService.stop();
            setView('levels');
          }}
          title={`Parça – Bütün Sv. ${level}`}
          progressText={`Soru ${index + 1} / ${questions.length}`}
          progressPct={((index + 1) / questions.length) * 100}
          accent="emerald"
          streak={streak}
          stars={profile.stars}
          voiceEnabled={profile.voiceEnabled}
          onToggleVoice={onToggleVoice}
          isSpeedMode={isSpeedMode}
          timeLeft={timeLeft}
          flagNode={
            <FlagQuestionButton
              profile={profile}
              category="part_whole"
              grade={profile.grade}
              level={level}
              question={current}
              onSaved={onProfileUpdated}
            />
          }
        />

        <div className="bg-white rounded-2xl border border-slate-200 px-3 py-2 sm:px-4 sm:py-3.5 shadow-xs flex items-center justify-between gap-2.5">
          <p className="font-extrabold text-slate-900 text-sm sm:text-lg leading-snug">
            {current.promptText}
          </p>
          <button
            type="button"
            onClick={() =>
              voiceService.speak(current.voiceText || current.promptText, {
                category: 'part_whole',
                audioKey: current.audioKey || '',
                force: true,
              })
            }
            title="Soruyu sesli dinle"
            aria-label="Soruyu sesli dinle"
            className="p-2 sm:p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 transition cursor-pointer"
          >
            <Volume2 size={17} />
          </button>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-3 sm:p-5 shadow-xs flex flex-col items-center gap-2 sm:gap-3">
          <VisualRuleCue question={current} compact />
          <PartWholeQuestionVisual visualData={current.visualData} size={270} />
        </div>

        <div
          className={`grid gap-2 sm:gap-3 ${
            current.options.length === 5
              ? 'grid-cols-2 sm:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {current.options.map((option, optIdx) => {
            const isCorrectOpt = isAnswered && option.id === current.correctOptionId;
            const isWrongSelected = isAnswered && selectedId === option.id && !isCorrectOpt;

            let btnStyle =
              'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30';
            if (isCorrectOpt) {
              btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 feedback-pop';
            } else if (isWrongSelected) {
              btnStyle = 'bg-rose-50 border-rose-500 ring-2 ring-rose-200 feedback-shake';
            } else if (isAnswered) {
              btnStyle = 'bg-white border-slate-200 opacity-50';
            }

            const spanLastOnMobile =
              current.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';

            return (
              <button
                key={option.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleAnswer(option.id)}
                className={`relative min-h-20 sm:min-h-24 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border-2 flex items-center justify-center cursor-pointer disabled:cursor-default transition ${btnStyle} ${spanLastOnMobile}`}
              >
                <span className="absolute top-1.5 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-extrabold text-slate-400">
                  {option.id}
                </span>
                <PartWholeAnswerVisual option={option} size={64} />
              </button>
            );
          })}
        </div>

        {!isAnswered && (
          <p className="hidden sm:block text-center text-[11px] font-medium text-slate-400">
            İpucu: Klavyeden 1–{current.options.length} veya A–{current.options[current.options.length - 1]?.id} tuşlarıyla seçebilirsin.
          </p>
        )}

        {isAnswered && (
          <div
            className={`relative z-20 shadow-lg p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${
              isCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="flex items-start gap-2.5 w-full">
              {isCorrect ? (
                <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`font-extrabold text-sm sm:text-base ${
                      isCorrect ? 'text-emerald-900' : 'text-amber-950'
                    }`}
                  >
                    {isCorrect
                      ? 'Harika! Doğru Parça (+10 ⭐)'
                      : selectedId === '__TIMEOUT__'
                      ? `Süre doldu — Doğru Cevap: ${current.correctOptionId} şıkkı`
                      : `Doğru Cevap: ${current.correctOptionId} şıkkı`}
                  </span>
                  <button
                    type="button"
                    onClick={() => voiceService.speak(current.explanation, { dynamic: true, force: true })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
                  >
                    <Volume2 size={13} /> Çözümü Dinle
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed break-words">
                  {current.explanation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              {index + 1 < questions.length ? 'Sonraki Soru' : 'Özeti Gör'} <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
