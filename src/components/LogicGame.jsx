import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  EyeOff,
  Lock,
  Play,
  Star,
  Volume2,
} from 'lucide-react';
import { generateLogicTour, makeLogicQuestion } from '../engines/logicEngine';
import { healQuestionBatch } from '../utils/questionHealthGuard';
import { VisualAnswer, VisualQuestionBoard } from './VisualQuestionBoard';
import { VisualRuleCue } from './VisualRuleCue';
import { FlagQuestionButton } from './FlagQuestionButton';
import { GameHeader } from './GameHeader';
import { MemoryCountdownBar } from './MemoryCountdownBar';
import { StickyFeedbackBar } from './StickyFeedbackBar';
import { scrollToTopInstant } from '../utils/scrollTop';
import { useGameKeyboard } from '../hooks/useGameKeyboard';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getGradeLabel, GRADE_RULES } from '../config/gradeRules';
import { getTestLevelInfo } from '../config/testLevelInfo';
import SpeedModeToggle from './SpeedModeToggle';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/helperAvatarStore';
import { buildGuidingHint } from '../config/pedagogicalHelper';

const MODULES = {
  analogy: { title: 'Benzeşim (Analoji)', accent: 'violet' },
  number_sequence: { title: 'Sayı Dizisi ve Mantık', accent: 'amber' },
  verbal_antonym: { title: 'Sözel Akıl Yürütme', accent: 'emerald' },
  visual_classification: { title: 'Görsel Sınıflandırma', accent: 'violet' },
  visual_attention: { title: 'Görsel Dikkat ve Tarama', accent: 'lime' },
  memory: { title: 'Kısa Süreli Bellek', accent: 'rose' },
  spatial: { title: '3B Küp ve Perspektif', accent: 'indigo' },
  shadow_reflection: { title: 'Gölge ve Yansıma', accent: 'indigo' },
  story_order: { title: 'Görsel Olay Sıralama', accent: 'amber' },
  figure_ground: { title: 'Şekil–Zemin Algısı', accent: 'sky' },
};

export function LogicGame({ profile, category, onBack, onProfileUpdated, onToggleVoice }) {
  const speedSeconds = GRADE_RULES[profile.grade]?.timePerQuestionSec || 45;
  const [level, setLevel] = useState(() => profile.stats?.[category]?.unlockedLevel || 1);
  const [questions, setQuestions] = useState(() => {
    const initialLevel = profile.stats?.[category]?.unlockedLevel || 1;
    return healQuestionBatch(
      generateLogicTour(category, profile.grade, 10, initialLevel),
      (idx, attempt) => makeLogicQuestion(category, profile.grade, idx + attempt * 11, initialLevel),
      { screen: 'logic_game', category, grade: profile.grade, level: initialLevel },
      3
    );
  });
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [hiddenMemoryIndex, setHiddenMemoryIndex] = useState(-1);
  const startRef = useRef(0);
  const handleAnswerRef = useRef(null);
  const advancingRef = useRef(false);
  const [summary, setSummary] = useState(null);
  const [showLevelSelect, setShowLevelSelect] = useState(true);
  const [isSpeedMode, setIsSpeedMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(speedSeconds);
  const meta = MODULES[category] || { title: 'BİLSEM Testi', accent: 'indigo' };
  const levelInfoList = getTestLevelInfo(category);
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  useEffect(() => {
    startRef.current = Date.now();
    return () => voiceService.stop();
  }, []);

  const current = questions[index];
  const previewDurationMs = (current?.questionData?.previewDurationSec || 5) * 1000;

  useEffect(() => {
    if (category !== 'memory' || !current || showLevelSelect || summary) return undefined;

    const timer = window.setTimeout(() => {
      setHiddenMemoryIndex(index);
      soundService.playMemoryHide();
    }, previewDurationMs);
    return () => window.clearTimeout(timer);
  }, [category, current, index, previewDurationMs, showLevelSelect, summary]);

  const showMemorySequence = category === 'memory' && hiddenMemoryIndex !== index;
  const isPlayingActive = !showLevelSelect && !summary && Boolean(current) && !showMemorySequence;

  useHelperAvatarSession({
    visible: !showLevelSelect,
    mode: summary ? 'summary' : 'practice',
    questionKey:
      !showLevelSelect && !summary && current
        ? `logic_${category}_${level}_${index}_${current.id || index}`
        : '',
    questionText: current?.voiceText || current?.promptText || '',
    hintText: current ? buildGuidingHint({ question: current, category }) : '',
    category,
    audioKey: current?.audioKey || '',
    subMode: current?.questionData?.subMode || current?.questionData?.mode || '',
    isAnswered: selectedId !== null || showMemorySequence,
    autoSpeak: !showLevelSelect && !summary,
  });

  const startLevel = (nextLevel) => {
    voiceService.stop();
    if (profile.voiceEnabled) soundService.playClick();
    setLevel(nextLevel);
    setQuestions(
      healQuestionBatch(
        generateLogicTour(category, profile.grade, 10, nextLevel),
        (idx, attempt) => makeLogicQuestion(category, profile.grade, idx + attempt * 11, nextLevel),
        { screen: 'logic_game', category, grade: profile.grade, level: nextLevel },
        3
      )
    );
    setIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setStreak(0);
    setTotalTimeMs(0);
    setHiddenMemoryIndex(-1);
    setTimeLeft(speedSeconds);
    setSummary(null);
    setShowLevelSelect(false);
    startRef.current = Date.now();
  };

  const handleAnswer = (optionId) => {
    if (!current || selectedId || (category === 'memory' && showMemorySequence)) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctOptionId;
    const elapsed = Date.now() - startRef.current;

    if (isCorrect) {
      setCorrectCount((count) => count + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setTotalTimeMs((t) => t + elapsed);

    storageService.recordAnswer(profile.id, {
      category,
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
      else encourageWrong(category);
    }, 220);
  };

  useEffect(() => {
    handleAnswerRef.current = handleAnswer;
  });

  useEffect(() => {
    if (!isSpeedMode || !isPlayingActive || selectedId !== null) return undefined;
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
  }, [isSpeedMode, isPlayingActive, selectedId, index, level]);

  useEffect(() => {
    advancingRef.current = false;
    if (!showLevelSelect && !summary) {
      scrollToTopInstant();
    }
  }, [index, level, showLevelSelect, summary]);

  const handleNext = () => {
    if (selectedId === null || advancingRef.current) return;
    advancingRef.current = true;
    voiceService.stop();
    if (index + 1 < questions.length) {
      if (profile.voiceEnabled) soundService.playClick();
      setIndex((value) => value + 1);
      setSelectedId(null);
      setTimeLeft(speedSeconds);
      startRef.current = Date.now();
      scrollToTopInstant();
    } else {
      const result = storageService.recordTourCompletion(profile.id, {
        category,
        level,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary({
        ...result,
        correct: correctCount,
        total: questions.length,
        avgTimeSec: Number((totalTimeMs / Math.max(1, questions.length) / 1000).toFixed(1)),
      });
      if (profile.voiceEnabled) soundService.playFanfare();
      window.setTimeout(() => {
        announceSummary({
          areaTitle: meta.title,
          category,
          correct: correctCount,
          total: questions.length,
          studentName: profile?.name,
        });
      }, 420);
    }
  };

  useGameKeyboard({
    enabled: !showLevelSelect && !summary && Boolean(current),
    options: current?.options || [],
    canSelect: selectedId === null && !(category === 'memory' && showMemorySequence),
    canNext: selectedId !== null,
    onSelect: handleAnswer,
    onNext: handleNext,
  });

  if (showLevelSelect) {
    const stat = profile.stats?.[category] || { unlockedLevel: 1, levelStars: {} };
    const unlockedLevel = stat.unlockedLevel || 1;
    return (
      <div className="min-h-screen bg-[#f6f8fc] p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-4">
          <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                voiceService.stop();
                onBack();
              }}
              className="inline-flex items-center gap-1.5 font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={18} /> Testler
            </button>
            <h1 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
              {meta.title} · {getGradeLabel(profile.grade)}
            </h1>
            <span className="text-xs font-bold text-indigo-700 whitespace-nowrap">10 Soru</span>
          </div>

          <div className="bg-indigo-50 border border-indigo-200/80 rounded-2xl p-4 text-sm text-indigo-950 font-medium">
            Her seviyede <strong>10 soru</strong> çözülür. Sonraki seviyenin kilidini açmak için en az{' '}
            <strong>8 doğru (%80)</strong> yapmalısın.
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
            {levelInfoList.map((lvl) => {
              const unlocked = lvl.level <= unlockedLevel;
              const stars = stat.levelStars?.[lvl.level] || 0;
              return (
                <div
                  key={lvl.level}
                  className={`p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 transition ${
                    unlocked
                      ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'
                      }`}
                    >
                      {unlocked ? lvl.level : <Lock size={14} />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                          {lvl.title}
                        </span>
                        {lvl.badge && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                            {lvl.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{lvl.desc}</div>
                    </div>
                  </div>

                  {unlocked ? (
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden sm:flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            size={16}
                            className={s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => startLevel(lvl.level)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play size={14} className="fill-white" /> Başlat
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                      Sv. {lvl.level - 1} tamamlanınca açılır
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

  if (summary) {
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
              {summary.passed ? `${meta.title} Sv. ${level} Tamamlandı!` : `Seviye ${level} Bitti`}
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
                className="py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                Tekrar Dene
              </button>
              <button
                type="button"
                onClick={() => setShowLevelSelect(true)}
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
  const isTimedOut = selectedId === '__TIMEOUT__';
  const hasTextOnlyOptions = current.options.every((opt) => !opt.visualData);
  const speakAllOptions = () => {
    const spoken = current.options
      .map((opt) => `${opt.id} şıkkı: ${opt.value ?? ''}`)
      .join('. ');
    voiceService.speak(spoken, { force: true, dynamic: true });
  };

  return (
    <div className="min-h-[100dvh] bg-[#f6f8fc] px-2 pt-1.5 sm:p-5 pb-40 sm:pb-28 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-1.5 sm:space-y-3.5">
        <GameHeader
          backLabel="Seviyeler"
          onBack={() => {
            voiceService.stop();
            setShowLevelSelect(true);
          }}
          title={meta.title}
          progressText={`Soru ${index + 1} / ${questions.length}`}
          progressPct={((index + 1) / questions.length) * 100}
          accent={meta.accent}
          levelLabel={`Sv. ${level}`}
          onSelectLevel={() => {
            voiceService.stop();
            setShowLevelSelect(true);
          }}
          streak={streak}
          stars={profile.stars}
          voiceEnabled={profile.voiceEnabled}
          onToggleVoice={onToggleVoice}
          isSpeedMode={isSpeedMode}
          timeLeft={timeLeft}
          flagNode={
            <FlagQuestionButton
              profile={profile}
              category={category}
              grade={profile.grade}
              level={level}
              question={current}
              onSaved={onProfileUpdated}
            />
          }
        />

        {/* Soru Yönerge Bandı */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 px-2.5 py-1.5 sm:px-4 sm:py-3 shadow-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {category === 'visual_classification' && <VisualRuleCue question={current} compact />}
            <p className="font-extrabold text-slate-900 text-xs sm:text-lg leading-snug">
              {current.promptText}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {hasTextOnlyOptions && (
              <button
                type="button"
                onClick={speakAllOptions}
                title="Tüm şıkları sesli dinle"
                aria-label="Tüm şıkları sesli dinle"
                className="inline-flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer whitespace-nowrap !min-h-[38px] sm:!min-h-0"
              >
                <Volume2 size={14} />
                <span className="hidden sm:inline">Şıkları Dinle</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                voiceService.speak(current.voiceText || current.promptText, {
                  category,
                  audioKey: current.audioKey || '',
                  subMode: current.questionData?.subMode || current.questionData?.mode || '',
                  force: true,
                })
              }
              title="Soruyu sesli dinle"
              aria-label="Soruyu sesli dinle"
              className="p-2 sm:p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 transition cursor-pointer !min-h-[38px] sm:!min-h-0"
            >
              <Volume2 size={16} className="sm:w-[17px] sm:h-[17px]" />
            </button>
          </div>
        </div>

        {/* Görsel Soru Tahtası */}
        {(current.visualData || category === 'memory') && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-2 sm:p-5 shadow-xs space-y-1.5 sm:space-y-3 text-center">
            <div className="flex justify-center">
              <VisualRuleCue question={current} compact />
            </div>

            {category === 'memory' && showMemorySequence && (
              <MemoryCountdownBar
                durationMs={previewDurationMs}
                resetKey={`${level}:${index}:${current.id}`}
                label={
                  current.questionData?.mode === 'changed_frame'
                    ? 'İlk sahneyi dikkatle incele, birazdan bir şey değişecek!'
                    : 'Deseni dikkatlice incele'
                }
              />
            )}

            {category === 'memory' && !showMemorySequence ? (
              current.questionData?.mode === 'changed_frame' ? (
                <div className="flex justify-center [&_svg]:max-h-[180px] sm:[&_svg]:max-h-none">
                  <VisualQuestionBoard visualData={current.visualData} size={200} memoryPhase="after" />
                </div>
              ) : (
                <div className="py-3 sm:py-6 flex flex-col items-center justify-center gap-1.5 text-slate-500">
                  <EyeOff size={26} className="text-rose-400" />
                  <p className="text-xs sm:text-sm font-bold text-slate-700">
                    Desen gizlendi. Hatırladığın doğru seçeneği aşağıdan seç.
                  </p>
                </div>
              )
            ) : current.visualData ? (
              <div className="flex justify-center [&_svg]:max-h-[180px] sm:[&_svg]:max-h-none">
                <VisualQuestionBoard
                  visualData={current.visualData}
                  size={200}
                  memoryPhase={
                    category === 'memory' && current.questionData?.mode === 'changed_frame'
                      ? 'before'
                      : 'both'
                  }
                />
              </div>
            ) : null}
          </div>
        )}

        {/* Şıklar (4 ve 5 şıklı uyumlu simetrik düzen) */}
        <div
          className={`grid gap-1.5 sm:gap-3 ${
            current.options.length === 5
              ? 'grid-cols-2 sm:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {current.options.map((option, optIdx) => {
            const isCorrectOpt = isAnswered && option.id === current.correctOptionId;
            const isWrongSelected = isAnswered && selectedId === option.id && !isCorrectOpt;

            let btnStyle =
              'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/30';
            if (isCorrectOpt) {
              btnStyle =
                'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200 feedback-pop';
            } else if (isWrongSelected) {
              btnStyle =
                'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-200 feedback-shake';
            } else if (isAnswered) {
              btnStyle = 'bg-white border-slate-200 opacity-50';
            }

            const spanLastOnMobile =
              current.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';

            return (
              <div key={option.id} className={`relative ${spanLastOnMobile}`}>
                <button
                  type="button"
                  disabled={isAnswered || (category === 'memory' && showMemorySequence)}
                  onClick={() => handleAnswer(option.id)}
                  className={`relative w-full ${
                    category === 'visual_classification'
                      ? 'min-h-[96px] sm:min-h-36 pt-5 pb-2 px-2 sm:pt-7 sm:pb-4 sm:px-3.5'
                      : 'min-h-[68px] sm:min-h-24 p-2 sm:p-3.5'
                  } rounded-xl sm:rounded-2xl border-2 text-sm sm:text-lg font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:cursor-default transition ${btnStyle}`}
                >
                  <span className="absolute top-1 left-2 sm:top-2 sm:left-2.5 text-[11px] sm:text-xs font-extrabold text-slate-400">
                    {option.id}
                  </span>
                  {category === 'visual_classification' ? (
                    <div className="w-full flex items-center justify-center overflow-hidden [&>svg]:w-[62px] [&>svg]:h-[62px] sm:[&>svg]:w-[86px] sm:[&>svg]:h-[86px] [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:shrink-0">
                      <VisualAnswer option={option} size={86} />
                    </div>
                  ) : (
                    <VisualAnswer option={option} size={68} />
                  )}
                </button>
                {!option.visualData && option.value !== undefined && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      voiceService.speak(`${option.id} şıkkı: ${option.value}`, {
                        force: true,
                        dynamic: true,
                      });
                    }}
                    title={`${option.id} şıkkını dinle`}
                    aria-label={`${option.id} şıkkını sesli dinle`}
                    className="absolute top-1 right-1 p-1.5 rounded-lg bg-slate-100/90 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 transition cursor-pointer !min-h-0"
                  >
                    <Volume2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Klavye ipucu (yalnızca masaüstü) */}
        {!isAnswered && !(category === 'memory' && showMemorySequence) && (
          <p className="hidden sm:block text-center text-[11px] font-medium text-slate-400">
            İpucu: Klavyeden 1–{current.options.length} veya A–{current.options[current.options.length - 1]?.id} tuşlarıyla seçebilirsin.
          </p>
        )}
      </div>

      {/* Sabit Alt Geri Bildirim ve Sonraki Soru Çubuğu */}
      {isAnswered && (
        <StickyFeedbackBar
          isCorrect={isCorrect}
          title={
            isCorrect
              ? 'Harika! Doğru Cevap (+10 ⭐)'
              : isTimedOut
              ? `Süre doldu — Doğru Cevap: ${current.correctOptionId} şıkkı`
              : `Doğru Cevap: ${current.correctOptionId} şıkkı`
          }
          explanation={current.explanation}
          onSpeak={
            current.explanation
              ? () => voiceService.speak(current.explanation, { dynamic: true, force: true })
              : null
          }
          onNext={handleNext}
          nextLabel={index + 1 < questions.length ? 'Sonraki Soru' : 'Özeti Gör'}
          accent="indigo"
          questionKey={`${level}:${index}:${current.id || index}`}
        />
      )}
    </div>
  );
}
