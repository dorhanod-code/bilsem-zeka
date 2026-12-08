import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Star,
  Lock,
  Play,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Eraser,
  RotateCcw,
  Undo2,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import {
  SYMMETRY_LEVEL_INFO,
  SYMMETRY_COLORS,
  generateSymmetryTour,
} from '../engines/symmetryEngine';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getGradeLabel } from '../config/gradeRules';
import { FlagQuestionButton } from './FlagQuestionButton';
import { GameHeader } from './GameHeader';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';
import { buildGuidingHint } from '../config/pedagogicalHelper';

const TOUR_COUNT = 5;

function createEmptyUserGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

function countGridCells(grid) {
  let total = 0;
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c]) total += 1;
    }
  }
  return total;
}

export function SymmetryGame({
  profile,
  onBack,
  onProfileUpdated,
  onToggleVoice,
  adventureMission = null,
}) {
  const missionRounds = adventureMission?.roundCount || TOUR_COUNT;
  const [view, setView] = useState(adventureMission ? 'playing' : 'levels'); // 'levels' | 'playing' | 'summary'
  const [level, setLevel] = useState(adventureMission?.node?.level || 1);
  const [puzzles, setPuzzles] = useState([]);
  const [idx, setIdx] = useState(0);
  const [userGrid, setUserGrid] = useState([]);
  const [gridHistory, setGridHistory] = useState([]);
  const [selectedColor, setSelectedColor] = useState('sky');
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [summary, setSummary] = useState(null);

  const roundStartRef = useRef(0);
  const missionInitRef = useRef(null);
  const timeoutsRef = useRef([]);
  const checkingRef = useRef(false);
  const advancingRef = useRef(false);
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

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
    return () => {
      clearScheduledTimeouts();
      voiceService.stop();
    };
  }, [clearScheduledTimeouts]);

  useEffect(() => {
    return () => voiceService.stop();
  }, [view]);

  const stat = profile?.stats?.symmetry || { unlockedLevel: 1, levelStars: {} };
  const unlockedLevel = stat.unlockedLevel || 1;
  const currentPuzzle = puzzles[idx];

  useHelperAvatarSession({
    visible: view === 'playing' || view === 'summary',
    mode: view === 'summary' ? 'summary' : 'practice',
    questionKey:
      view === 'playing' && currentPuzzle
        ? `symmetry_${level}_${idx}_${currentPuzzle.id || idx}`
        : '',
    questionText: currentPuzzle?.promptText || '',
    hintText: currentPuzzle
      ? buildGuidingHint({ question: currentPuzzle, category: 'symmetry' })
      : '',
    category: 'symmetry',
    isAnswered: isChecked,
    autoSpeak: view === 'playing',
  });

  const profileGrade = profile?.grade || 1;
  const voiceEnabled = Boolean(profile?.voiceEnabled);

  const setupRound = (puzzle) => {
    clearScheduledTimeouts();
    checkingRef.current = false;
    advancingRef.current = false;
    setUserGrid(createEmptyUserGrid(puzzle.rows, puzzle.cols));
    setGridHistory([]);
    setSelectedColor(puzzle.colorIds[0]);
    setIsChecked(false);
    setIsCorrect(false);
    roundStartRef.current = Date.now();
  };

  const startLevel = (lvl, customCount = TOUR_COUNT) => {
    clearScheduledTimeouts();
    voiceService.stop();
    if (voiceEnabled && !adventureMission) soundService.playClick();
    const list = generateSymmetryTour(profileGrade, lvl, customCount);
    setLevel(lvl);
    setPuzzles(list);
    setIdx(0);
    setCorrectCount(0);
    setStreak(0);
    setTotalTimeMs(0);
    setSummary(null);
    setView('playing');
    if (list[0]) setupRound(list[0]);
  };

  const startLevelRef = useRef(startLevel);
  useEffect(() => {
    startLevelRef.current = startLevel;
  });

  useEffect(() => {
    if (!adventureMission) return;
    const key = `${adventureMission.node?.step}_${missionRounds}`;
    if (missionInitRef.current === key) return;
    missionInitRef.current = key;
    startLevelRef.current(adventureMission.node?.level || 1, missionRounds);
  }, [adventureMission, missionRounds]);

  const handleCellTap = (r, c) => {
    if (isChecked || checkingRef.current || !currentPuzzle) return;
    if (currentPuzzle.axis === 'diagonal' && r <= c) return;

    const currentVal = userGrid[r]?.[c] || null;
    let nextVal = currentVal;
    if (selectedColor === 'eraser') {
      nextVal = null;
    } else if (currentPuzzle.colorIds.length === 1) {
      nextVal = currentVal ? null : currentPuzzle.colorIds[0];
    } else {
      nextVal = currentVal === selectedColor ? null : selectedColor;
    }

    if (nextVal === currentVal) return;

    if (profile?.voiceEnabled) soundService.playClick();

    setGridHistory((hist) => [...hist.slice(-24), cloneGrid(userGrid)]);
    setUserGrid((prev) =>
      prev.map((row, rIdx) =>
        row.map((val, cIdx) => (rIdx === r && cIdx === c ? nextVal : val))
      )
    );
  };

  const handleUndo = () => {
    if (isChecked || checkingRef.current || gridHistory.length === 0) return;
    if (profile?.voiceEnabled) soundService.playClick();
    const previous = gridHistory[gridHistory.length - 1];
    setGridHistory((hist) => hist.slice(0, -1));
    setUserGrid(previous);
  };

  const handleClearBoard = () => {
    if (isChecked || checkingRef.current || !currentPuzzle) return;
    if (countGridCells(userGrid) === 0) return;
    if (profile?.voiceEnabled) soundService.playClick();
    setGridHistory((hist) => [...hist.slice(-24), cloneGrid(userGrid)]);
    setUserGrid(createEmptyUserGrid(currentPuzzle.rows, currentPuzzle.cols));
  };

  const handleCheckAnswer = () => {
    if (isChecked || checkingRef.current || !currentPuzzle) return;
    checkingRef.current = true;
    const elapsed = Math.max(100, Date.now() - roundStartRef.current);

    let allMatch = true;
    for (let r = 0; r < currentPuzzle.rows; r += 1) {
      for (let c = 0; c < currentPuzzle.cols; c += 1) {
        if (currentPuzzle.axis === 'diagonal' && r <= c) continue;
        if ((userGrid[r]?.[c] || null) !== (currentPuzzle.solution[r]?.[c] || null)) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) break;
    }

    setIsChecked(true);
    setIsCorrect(allMatch);
    if (allMatch) {
      setCorrectCount((n) => n + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setTotalTimeMs((t) => t + elapsed);

    storageService.recordAnswer(profile.id, {
      category: 'symmetry',
      isCorrect: allMatch,
      responseTimeMs: elapsed,
      question: {
        id: currentPuzzle.id,
        category: 'symmetry',
        grade: profile.grade,
        level,
        promptText: currentPuzzle.promptText,
        explanation: currentPuzzle.explanation,
        axis: currentPuzzle.axis,
        source: currentPuzzle.source,
        solution: currentPuzzle.solution,
        correctOptionId: 'symmetry_solution',
      },
    });
    onProfileUpdated();

    const nextStreak = allMatch ? streak + 1 : 0;
    if (profile?.voiceEnabled) {
      if (allMatch) soundService.playCorrect(nextStreak);
      else soundService.playWrong();
    }
    scheduleTimeout(() => {
      if (allMatch) celebrateCorrect(nextStreak);
      else encourageWrong('symmetry');
    }, 220);
  };

  const handleNextRound = () => {
    if (!isChecked || advancingRef.current) return;
    advancingRef.current = true;
    clearScheduledTimeouts();
    voiceService.stop();

    if (idx + 1 < puzzles.length) {
      const next = idx + 1;
      setIdx(next);
      setupRound(puzzles[next]);
      if (profile?.voiceEnabled) soundService.playClick();
    } else {
      const avgTimeSec = Number((totalTimeMs / Math.max(1, puzzles.length) / 1000).toFixed(1));
      if (adventureMission && typeof adventureMission.onComplete === 'function') {
        adventureMission.onComplete({
          correct: correctCount,
          total: puzzles.length,
          avgTimeSec,
          categoryResults: { symmetry: { correct: correctCount, total: puzzles.length } },
        });
        return;
      }
      const outcome = storageService.recordTourCompletion(profile.id, {
        category: 'symmetry',
        level,
        correct: correctCount,
        total: puzzles.length,
      });
      onProfileUpdated();
      setSummary({
        ...outcome,
        correct: correctCount,
        total: puzzles.length,
        avgTimeSec,
      });
      if (profile?.voiceEnabled) soundService.playFanfare();
      setView('summary');
      scheduleTimeout(() => {
        announceSummary({
          areaTitle: 'Simetri Aynası',
          category: 'symmetry',
          correct: correctCount,
          total: puzzles.length,
          studentName: profile?.name,
        });
      }, 420);
    }
  };

  const renderEditableCell = (r, c) => {
    const val = userGrid[r]?.[c] || null;
    const expected = currentPuzzle.solution[r]?.[c] || null;
    const colorObj = val ? SYMMETRY_COLORS[val] : null;
    const expectedObj = expected ? SYMMETRY_COLORS[expected] : null;
    const isDense = currentPuzzle.cols >= 5;

    let cellClasses = val
      ? `${colorObj.fillClass} border-2 shadow-xs`
      : 'bg-white border-2 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 active:scale-95';

    let badge = null;

    if (isChecked) {
      if (val && val === expected) {
        badge = (
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/90 text-emerald-600 flex items-center justify-center shadow-xs">
            <Check size={isDense ? 11 : 13} strokeWidth={3} />
          </span>
        );
      } else if (val && val !== expected) {
        cellClasses = `${colorObj.fillClass} border-2 ring-2 sm:ring-3 ring-red-500 opacity-85`;
        badge = (
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
            <X size={isDense ? 11 : 13} strokeWidth={3} />
          </span>
        );
      } else if (!val && expected) {
        cellClasses = `${expectedObj.ringClass} border-2 border-dashed animate-pulse`;
        badge = (
          <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${expectedObj.dotClass} opacity-80`} />
        );
      }
    }

    return (
      <button
        key={`edit-${r}-${c}`}
        type="button"
        disabled={isChecked}
        aria-label={`Satır ${r + 1} Sütun ${c + 1}`}
        onClick={() => handleCellTap(r, c)}
        className={`aspect-square w-full ${
          isDense ? 'rounded-lg sm:rounded-xl' : 'rounded-xl'
        } flex items-center justify-center transition-all cursor-pointer disabled:cursor-default touch-manipulation ${cellClasses}`}
      >
        {badge}
      </button>
    );
  };

  // ==========================================
  // EKRAN 1: SEVİYE SEÇİMİ
  // ==========================================
  if (view === 'levels') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => {
                clearScheduledTimeouts();
                voiceService.stop();
                onBack();
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Atölye
            </button>
            <div className="font-extrabold text-orange-600 flex items-center gap-1.5">
              🪞 Simetri Aynası • {getGradeLabel(profile.grade)}
            </div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700">
              {TOUR_COUNT} Bulmaca
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-950 font-medium">
            Her seviyede <strong>{TOUR_COUNT} benzersiz ayna bulmacası</strong> bulunur. Sonraki seviyenin kilidini açmak için en az{' '}
            <strong>4 doğru (%80)</strong> yapmalısın.
          </div>

          <div className="space-y-3">
            {SYMMETRY_LEVEL_INFO.map((lvl) => {
              const isUnlocked = lvl.level <= unlockedLevel;
              const bestStars = stat.levelStars?.[lvl.level] || 0;

              return (
                <div
                  key={lvl.level}
                  className={`p-5 rounded-3xl border-2 flex flex-wrap items-center justify-between gap-4 transition ${
                    isUnlocked
                      ? 'bg-white border-amber-200 hover:border-amber-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${
                          isUnlocked ? 'bg-amber-500 text-white' : 'bg-slate-300 text-slate-600'
                        }`}
                      >
                        {isUnlocked ? lvl.level : <Lock size={14} />}
                      </span>
                      <h3 className="font-extrabold text-slate-900">{lvl.title}</h3>
                      <span className="px-2 py-0.5 rounded-lg bg-orange-50 text-orange-700 text-[11px] font-bold">
                        {lvl.badge}
                      </span>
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
                          onClick={() => startLevel(lvl.level)}
                          className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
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
  // EKRAN 2: SİMETRİ OYUN ALANI
  // ==========================================
  if (view === 'playing' && currentPuzzle) {
    const paintedCount = countGridCells(userGrid);
    const targetCount = currentPuzzle.targetCellCount || countGridCells(currentPuzzle.solution);
    const isMultiColor = currentPuzzle.colorIds.length > 1;
    const isDenseVertical = currentPuzzle.axis === 'vertical' && currentPuzzle.cols >= 5;

    return (
      <div className="min-h-screen bg-[#f6f8fc] px-2 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
          <GameHeader
            backLabel={adventureMission ? 'Harita' : 'Seviyeler'}
            onBack={() => {
              clearScheduledTimeouts();
              voiceService.stop();
              if (adventureMission) {
                onBack();
              } else {
                setView('levels');
              }
            }}
            title={
              adventureMission
                ? `Macera · Durak ${adventureMission.node.step} · ${adventureMission.node.title}`
                : `Simetri Aynası Sv. ${level}`
            }
            progressText={`Bulmaca ${idx + 1} / ${puzzles.length}`}
            progressPct={((idx + 1) / puzzles.length) * 100}
            accent={adventureMission ? 'lime' : 'amber'}
            streak={streak}
            stars={profile.stars}
            voiceEnabled={profile.voiceEnabled}
            onToggleVoice={onToggleVoice}
            flagNode={
              <FlagQuestionButton
                profile={profile}
                category="symmetry"
                grade={profile.grade}
                level={level}
                question={currentPuzzle}
                onSaved={onProfileUpdated}
              />
            }
          />

          {/* Yönerge */}
          <div className="flex items-center justify-between gap-2.5 bg-amber-50 border border-amber-200 px-3 py-2 sm:px-4 sm:py-3 rounded-2xl">
            <p className="font-bold text-amber-950 text-xs sm:text-base leading-snug">
              {currentPuzzle.promptText}
            </p>
            <button
              type="button"
              onClick={() =>
                voiceService.speak(currentPuzzle.promptText, { audioKey: 'prompt_symmetry' })
              }
              title="Sesli Dinle"
              className="p-2 sm:p-2.5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 shrink-0 cursor-pointer"
            >
              <Volume2 size={18} className="sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Çoklu Renk Paleti (2+ renk varsa) */}
          {isMultiColor && (
            <div className="bg-white px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-extrabold text-slate-500 mr-1">Boya Seç:</span>
              {currentPuzzle.colorIds.map((cId) => {
                const cObj = SYMMETRY_COLORS[cId];
                const active = selectedColor === cId;
                return (
                  <button
                    key={cId}
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelectedColor(cId)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 font-extrabold text-xs transition cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white scale-105'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full ${cObj.dotClass} border border-white/70`} />
                    {cObj.label}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={isChecked}
                onClick={() => setSelectedColor('eraser')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-extrabold text-xs transition cursor-pointer disabled:opacity-50 ${
                  selectedColor === 'eraser'
                    ? 'border-slate-900 bg-slate-900 text-white scale-105'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                }`}
              >
                <Eraser size={14} /> Silgi
              </button>
            </div>
          )}

          {/* AYNA TAHTASI */}
          <div className="bg-white p-2.5 sm:p-6 rounded-3xl shadow-sm border border-slate-200">
            {/* 1) DİKEY AYNA (SOL ↔ SAĞ) */}
            {currentPuzzle.axis === 'vertical' && (
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_18px_1fr] items-center text-center text-[11px] sm:text-xs font-extrabold text-slate-500">
                  <span>Örnek Desen</span>
                  <span className="text-amber-500">🪞</span>
                  <span className="text-amber-700">Senin Aynan ({paintedCount}/{targetCount})</span>
                </div>

                <div
                  className={`grid ${
                    isDenseVertical
                      ? 'grid-cols-[1fr_10px_1fr] gap-1 sm:gap-2.5 max-w-xl'
                      : 'grid-cols-[1fr_14px_1fr] gap-1.5 sm:gap-3 max-w-lg'
                  } items-stretch mx-auto`}
                >
                  {/* Sol: Sabit Desen */}
                  <div
                    className={`grid ${
                      isDenseVertical ? 'gap-1 sm:gap-1.5 p-1.5 sm:p-2' : 'gap-1.5 sm:gap-2 p-1.5 sm:p-2'
                    } rounded-2xl bg-slate-100/80 border border-slate-200`}
                    style={{
                      gridTemplateColumns: `repeat(${currentPuzzle.cols}, minmax(0, 1fr))`,
                    }}
                  >
                    {currentPuzzle.source.map((row, r) =>
                      row.map((cell, c) => (
                        <div
                          key={`src-${r}-${c}`}
                          className={`aspect-square w-full ${
                            isDenseVertical ? 'rounded-lg sm:rounded-xl' : 'rounded-xl'
                          } border-2 ${
                            cell
                              ? SYMMETRY_COLORS[cell].fillClass
                              : 'bg-white/80 border-slate-200'
                          }`}
                        />
                      ))
                    )}
                  </div>

                  {/* Orta: Parlayan Ayna Çizgisi */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-1.5 sm:w-2 h-full rounded-full bg-gradient-to-b from-amber-300 via-sky-300 to-amber-400 shadow-xs border border-amber-500/40" />
                  </div>

                  {/* Sağ: Etkileşimli Alan */}
                  <div
                    className={`grid ${
                      isDenseVertical ? 'gap-1 sm:gap-1.5 p-1.5 sm:p-2' : 'gap-1.5 sm:gap-2 p-1.5 sm:p-2'
                    } rounded-2xl bg-amber-50/50 border-2 border-amber-200`}
                    style={{
                      gridTemplateColumns: `repeat(${currentPuzzle.cols}, minmax(0, 1fr))`,
                    }}
                  >
                    {currentPuzzle.solution.map((row, r) =>
                      row.map((_, c) => renderEditableCell(r, c))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2) YATAY AYNA (ÜST ↕ ALT) */}
            {currentPuzzle.axis === 'horizontal' && (
              <div className="max-w-xs sm:max-w-sm mx-auto space-y-2">
                <div className="text-center text-xs font-extrabold text-slate-500">
                  Örnek Desen (Üst)
                </div>

                <div
                  className="grid gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl bg-slate-100/80 border border-slate-200"
                  style={{
                    gridTemplateColumns: `repeat(${currentPuzzle.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {currentPuzzle.source.map((row, r) =>
                    row.map((cell, c) => (
                      <div
                        key={`hsrc-${r}-${c}`}
                        className={`aspect-square w-full rounded-xl border-2 ${
                          cell
                            ? SYMMETRY_COLORS[cell].fillClass
                            : 'bg-white/80 border-slate-200'
                        }`}
                      />
                    ))
                  )}
                </div>

                {/* Yatay Su Aynası Çizgisi */}
                <div className="flex items-center gap-2 py-0.5">
                  <div className="h-2 flex-1 rounded-full bg-gradient-to-r from-amber-300 via-sky-400 to-amber-400 border border-sky-500/40" />
                  <span className="text-xs font-black text-sky-700">🌊 AYNA</span>
                  <div className="h-2 flex-1 rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-amber-300 border border-sky-500/40" />
                </div>

                <div
                  className="grid gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl bg-amber-50/50 border-2 border-amber-200"
                  style={{
                    gridTemplateColumns: `repeat(${currentPuzzle.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {currentPuzzle.solution.map((row, r) =>
                    row.map((_, c) => renderEditableCell(r, c))
                  )}
                </div>

                <div className="text-center text-xs font-extrabold text-amber-700">
                  Senin Aynan ({paintedCount}/{targetCount} kare boyandı)
                </div>
              </div>
            )}

            {/* 3) KÖŞEGEN AYNA (45° ÇAPRAZ) */}
            {currentPuzzle.axis === 'diagonal' && (
              <div className="max-w-xs sm:max-w-sm mx-auto space-y-2.5">
                <div className="flex items-center justify-between text-xs font-extrabold px-1">
                  <span className="text-amber-700">
                    ↙ Alt-Sol: Senin Aynan ({paintedCount}/{targetCount})
                  </span>
                  <span className="text-slate-500">Üst-Sağ: Örnek ↗</span>
                </div>

                <div
                  className="grid gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl bg-slate-100/70 border border-slate-200"
                  style={{
                    gridTemplateColumns: `repeat(${currentPuzzle.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: currentPuzzle.rows }).map((_, r) =>
                    Array.from({ length: currentPuzzle.cols }).map((__, c) => {
                      if (r === c) {
                        return (
                          <div
                            key={`diag-${r}-${c}`}
                            className="aspect-square w-full rounded-xl bg-gradient-to-br from-amber-200 via-sky-200 to-amber-300 border-2 border-amber-400 relative overflow-hidden flex items-center justify-center"
                          >
                            <svg viewBox="0 0 100 100" className="w-full h-full">
                              <line
                                x1="0"
                                y1="0"
                                x2="100"
                                y2="100"
                                stroke="#0284c7"
                                strokeWidth="10"
                                strokeDasharray="14 10"
                              />
                            </svg>
                          </div>
                        );
                      }

                      if (c > r) {
                        const cell = currentPuzzle.source[r][c];
                        return (
                          <div
                            key={`dsrc-${r}-${c}`}
                            className={`aspect-square w-full rounded-xl border-2 ${
                              cell
                                ? SYMMETRY_COLORS[cell].fillClass
                                : 'bg-slate-200/70 border-slate-300/80'
                            }`}
                          />
                        );
                      }

                      return renderEditableCell(r, c);
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Kontrol / Geri Al / Temizle Düğmeleri veya Sonuç Bandı */}
          {!isChecked ? (
            <div className="relative z-20 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm flex gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={gridHistory.length === 0}
                className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm"
              >
                <Undo2 size={16} /> Geri Al
              </button>

              <button
                type="button"
                onClick={handleClearBoard}
                disabled={paintedCount === 0}
                className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm"
              >
                <RotateCcw size={16} /> Temizle
              </button>

              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={paintedCount === 0}
                className="flex-1 py-2.5 sm:py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm sm:text-base shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Sparkles size={17} /> Kontrol Et
              </button>
            </div>
          ) : (
            <div
              className={`relative z-20 shadow-md p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'
              }`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                {isCorrect ? (
                  <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5 sm:w-7 sm:h-7" />
                ) : (
                  <XCircle size={24} className="text-amber-600 shrink-0 mt-0.5 sm:w-7 sm:h-7" />
                )}
                <div className="min-w-0">
                  <div
                    className={`font-extrabold text-base sm:text-lg ${
                      isCorrect ? 'text-emerald-900' : 'text-amber-950'
                    }`}
                  >
                    {isCorrect
                      ? 'Harika! Kusursuz Simetri (+10 ⭐)'
                      : 'Kesikli çerçeveli kareler eksik kalan doğru yerleri gösteriyor'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed break-words">
                    {currentPuzzle.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextRound}
                className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {idx + 1 < puzzles.length ? 'Sonraki Bulmaca' : 'Turu Bitir'}{' '}
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 3: TUR SONU ÖZETİ
  // ==========================================
  if (view === 'summary' && summary) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 pb-28 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200 p-7 text-center space-y-5">
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={44}
                className={
                  s <= summary.earnedLevelStars
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-200'
                }
              />
            ))}
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {summary.passed
                ? `Simetri Seviye ${level} Tamamlandı!`
                : `Simetri Seviye ${level} Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {summary.unlockedNewLevel
                ? `🎉 Tebrikler! Seviye ${summary.nextLevel} kilidi açıldı (+${summary.bonusStars} ⭐ bonus)!`
                : summary.passed
                ? `Harika ayna ustası! (+${summary.bonusStars} ⭐ bonus)`
                : 'Sonraki seviyeyi açmak için 5 bulmacadan en az 4 doğru yapmalısın.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Doğru</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {summary.correct} / {summary.total}
              </div>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
              <div className="text-xs font-bold text-amber-700">Ort. Süre</div>
              <div className="text-2xl font-black text-amber-700 mt-1">
                {summary.avgTimeSec} sn
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            {summary.passed && summary.nextLevel && (
              <button
                type="button"
                onClick={() => startLevel(summary.nextLevel)}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
              >
                Seviye {summary.nextLevel} Turuna Geç →
              </button>
            )}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => startLevel(level)}
                className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
              >
                Tekrar Oyna
              </button>
              <button
                type="button"
                onClick={() => {
                  clearScheduledTimeouts();
                  voiceService.stop();
                  setView('levels');
                }}
                className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Seviyeler
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}