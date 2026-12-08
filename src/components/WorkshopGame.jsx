import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Delete,
  Eye,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  Undo2,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import {
  AUDITORY_LETTERS,
  WORKSHOP_LEVEL_INFO,
  makeWorkshopRound,
} from '../engines/workshopEngine';
import { getGradeLabel } from '../config/gradeRules';
import { FlagQuestionButton } from './FlagQuestionButton';
import { ShapeSvg } from './ShapeSvg';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';
import { buildGuidingHint } from '../config/pedagogicalHelper';

const AUDIO_STIMULUS_WORKSHOPS = new Set(['rhythm_repeat', 'auditory_memory', 'melody_ear']);

const BALANCE_TOKENS = {
  circle: { shape: 'circle', color: '#dc2626', label: 'Kırmızı Daire' },
  square: { shape: 'square', color: '#2563eb', label: 'Mavi Kare' },
  star: { shape: 'star', color: '#ea580c', label: 'Turuncu Yıldız' },
};

const GAME_META = {
  rotate_look: {
    title: 'DÖN BAK',
    emoji: '🔄',
    accent: 'rose',
    prompt: 'İşaretli karelerin döndürülmüş yeni yerlerini boya.',
  },
  constellation: {
    title: 'AKLIMDAKİ TAKIMYILDIZI',
    emoji: '✨',
    accent: 'indigo',
    prompt: 'Yıldızların yanma sırasını hatırla ve aynı sırayla dokun.',
  },
  memory_wheel: {
    title: 'HAFIZA ÇARKI',
    emoji: '🎡',
    accent: 'cyan',
    prompt: 'Gösterilen sayıları sırayla hatırla ve tuşla.',
  },
  balance_scale: {
    title: 'TERAZİYİ DENGELE',
    emoji: '⚖️',
    accent: 'emerald',
    prompt: 'Hangi taraf daha ağır? Eşitse “İki Taraf Eşit” seç.',
  },
  rhythm_repeat: {
    title: 'RİTİM TEKRARI',
    emoji: '🎵',
    accent: 'fuchsia',
    prompt: 'Çalınan nota sırasını dinle ve aynı sırayla tekrar et.',
  },
  auditory_memory: {
    title: 'İŞİTSEL BELLEK & HARF–SAYI',
    emoji: '🎧',
    accent: 'sky',
    prompt: 'Sesi dinle, duyduğun sırayı aklında tutup tuşla.',
  },
  melody_ear: {
    title: 'MELODİ VE KULAK EĞİTİMİ',
    emoji: '🎹',
    accent: 'violet',
    prompt: 'Ezgileri dikkatle dinle ve müziksel farkı veya yönü bul.',
  },
};

const NOTE_FREQUENCIES = {
  A: 261.63,
  B: 329.63,
  C: 392.0,
  D: 523.25,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
};

const CONSTELLATION_CHIMES = [293.66, 329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];

const RHYTHM_PAD_STYLES = {
  A: {
    idle: 'bg-sky-50 border-sky-300 text-sky-900 hover:bg-sky-100',
    glow: 'bg-sky-500 border-sky-700 text-white scale-105 shadow-md',
    note: 'Do',
  },
  B: {
    idle: 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100',
    glow: 'bg-emerald-500 border-emerald-700 text-white scale-105 shadow-md',
    note: 'Mi',
  },
  C: {
    idle: 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100',
    glow: 'bg-amber-500 border-amber-700 text-white scale-105 shadow-md',
    note: 'Sol',
  },
  D: {
    idle: 'bg-fuchsia-50 border-fuchsia-300 text-fuchsia-900 hover:bg-fuchsia-100',
    glow: 'bg-fuchsia-500 border-fuchsia-700 text-white scale-105 shadow-md',
    note: 'Do+',
  },
};

const DIGITS_1_TO_9 = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

function BalanceScaleVisual({ tilt }) {
  // tilt: 'left' | 'right' | 'equal' | 'neutral'
  const rotation = tilt === 'left' ? -10 : tilt === 'right' ? 10 : 0;
  return (
    <div className="flex flex-col items-center justify-center py-1 select-none">
      <svg
        viewBox="0 0 120 76"
        className="w-24 sm:w-28 h-16 overflow-visible"
        aria-hidden="true"
      >
        {/* Taban */}
        <path d="M36 70 L84 70 L76 62 L44 62 Z" fill="#475569" />
        <rect x="57" y="18" width="6" height="46" rx="3" fill="#64748b" />
        {/* Dönen Kol */}
        <g
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: '60px 22px',
            transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <rect x="14" y="19" width="92" height="6" rx="3" fill="#0f172a" />
          <line x1="22" y1="25" x2="22" y2="44" stroke="#64748b" strokeWidth="2.5" />
          <line x1="98" y1="25" x2="98" y2="44" stroke="#64748b" strokeWidth="2.5" />
          <path d="M10 44 Q22 54 34 44 Z" fill="#10b981" />
          <path d="M86 44 Q98 54 110 44 Z" fill="#8b5cf6" />
        </g>
        <circle cx="60" cy="22" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
      </svg>
    </div>
  );
}

function RotateGrid({ round, selected, onSelect, isChecked, size, sourceVisible }) {
  return (
    <div
      className="grid gap-2 max-w-xs sm:max-w-sm mx-auto"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: size * size }, (_, index) => {
        const isSelected = selected.includes(index);
        const isAnswer = round.answer.includes(index);
        const isSource = round.marked.includes(index);
        let cls = 'bg-white border-slate-200 hover:border-rose-300 hover:bg-rose-50/40 active:scale-95';
        let icon = null;

        if (sourceVisible) {
          cls = isSource
            ? 'bg-indigo-500 border-indigo-700 text-white shadow-xs'
            : 'bg-slate-50 border-slate-200';
          if (isSource) icon = <span className="w-3.5 h-3.5 rounded-full bg-white/90" />;
        } else if (isChecked) {
          if (isSelected && isAnswer) {
            cls = 'bg-emerald-100 border-emerald-500 text-emerald-700';
            icon = <Check size={22} strokeWidth={3} />;
          } else if (isSelected) {
            cls = 'bg-rose-100 border-rose-500 text-rose-700';
            icon = <X size={22} strokeWidth={3} />;
          } else if (isAnswer) {
            cls = 'bg-amber-50 border-amber-400 border-dashed text-amber-600 animate-pulse';
            icon = <span className="w-3.5 h-3.5 rounded-full bg-amber-500" />;
          } else {
            cls = 'bg-slate-50/70 border-slate-200';
          }
        } else if (isSelected) {
          cls = 'bg-rose-500 border-rose-600 text-white shadow-xs';
          icon =
            round.angle === 270 ? (
              <RotateCcw size={22} strokeWidth={2.5} />
            ) : (
              <RotateCw size={22} strokeWidth={2.5} />
            );
        }

        return (
          <button
            key={index}
            type="button"
            disabled={isChecked || sourceVisible}
            onClick={() => onSelect(index)}
            className={`aspect-square rounded-xl border-2 font-black transition flex items-center justify-center cursor-pointer disabled:cursor-default touch-manipulation ${cls}`}
            aria-label={`${index + 1}. kare`}
          >
            {icon}
          </button>
        );
      })}
    </div>
  );
}

function TokenSlots({ value, maxLength, expected, isChecked, accentClass = 'border-cyan-400 bg-cyan-50 text-cyan-950' }) {
  const chars = value.split('');
  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
      {Array.from({ length: maxLength }, (_, idx) => {
        const ch = chars[idx] || '';
        const expCh = expected ? expected[idx] : '';
        let slotClass = ch ? accentClass : 'border-slate-200 bg-slate-50 text-slate-300';
        if (isChecked) {
          if (ch && ch === expCh) {
            slotClass = 'border-emerald-500 bg-emerald-100 text-emerald-900';
          } else {
            slotClass = 'border-rose-500 bg-rose-100 text-rose-900';
          }
        }
        return (
          <div
            key={idx}
            className={`w-11 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center text-xl font-black transition ${slotClass}`}
          >
            {ch || '·'}
          </div>
        );
      })}
    </div>
  );
}

export function WorkshopGame({
  profile,
  gameId,
  onBack,
  onProfileUpdated,
  adventureMission = null,
}) {
  const meta = GAME_META[gameId];
  const levelInfoList = WORKSHOP_LEVEL_INFO[gameId] || [];
  const stat = profile?.stats?.[gameId] || { unlockedLevel: 1, levelStars: {} };

  const [level, setLevel] = useState(adventureMission?.node?.level || 1);
  const [view, setView] = useState(adventureMission ? 'playing' : 'levels');
  const [roundIndex, setRoundIndex] = useState(0);
  const [round, setRound] = useState(null);
  const [selected, setSelected] = useState([]);
  const [input, setInput] = useState('');
  const [sequenceInput, setSequenceInput] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const [lastResultCorrect, setLastResultCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [previewPct, setPreviewPct] = useState(100);
  const [constellationStep, setConstellationStep] = useState(-1);
  const [rhythmPlaying, setRhythmPlaying] = useState(false);
  const [activeRhythmTone, setActiveRhythmTone] = useState(null);
  const [hasListened, setHasListened] = useState(false);
  const [melodyPlaysUsed, setMelodyPlaysUsed] = useState(0);
  const [audioReplaysUsed, setAudioReplaysUsed] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [melodyCursor, setMelodyCursor] = useState({ phrase: null, index: -1 });
  const [summary, setSummary] = useState(null);

  const roundStartRef = useRef(0);
  const timeoutIdsRef = useRef(new Set());
  const previewIntervalRef = useRef(null);
  const roundTokenRef = useRef(0);
  const checkingRef = useRef(false);
  const advancingRef = useRef(false);
  const missionInitRef = useRef(null);

  const roundCount = adventureMission?.roundCount || 5;
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  const clearScheduledTimers = useCallback(() => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutIdsRef.current.clear();
    if (previewIntervalRef.current) {
      window.clearInterval(previewIntervalRef.current);
      previewIntervalRef.current = null;
    }
  }, []);

  const scheduleTimeout = useCallback((callback, delay) => {
    const token = roundTokenRef.current;
    const timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current.delete(timeoutId);
      if (roundTokenRef.current !== token) return;
      callback();
    }, delay);
    timeoutIdsRef.current.add(timeoutId);
    return timeoutId;
  }, []);

  const startPreviewCountdown = useCallback((durationMs) => {
    if (previewIntervalRef.current) {
      window.clearInterval(previewIntervalRef.current);
      previewIntervalRef.current = null;
    }
    const start = performance.now();
    setPreviewPct(100);
    previewIntervalRef.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.max(0, 100 - (elapsed / durationMs) * 100);
      setPreviewPct(pct);
      if (pct <= 0 && previewIntervalRef.current) {
        window.clearInterval(previewIntervalRef.current);
        previewIntervalRef.current = null;
      }
    }, 60);
  }, []);

  const activePrompt = round?.prompt || round?.instruction || meta?.prompt || '';

  useHelperAvatarSession({
    visible: view === 'playing' || view === 'summary',
    mode: view === 'summary' ? 'summary' : 'practice',
    questionKey:
      view === 'playing' && round ? `workshop_${gameId}_${level}_${roundIndex}` : '',
    questionText: activePrompt,
    hintText: round
      ? buildGuidingHint({ question: round, category: gameId, customHint: round.hint })
      : '',
    category: gameId,
    isAnswered: isChecked || memoryVisible || rhythmPlaying || audioPlaying,
    autoSpeak: view === 'playing' && !AUDIO_STIMULUS_WORKSHOPS.has(gameId),
  });

  const playRhythmTone = useCallback((tone, waveType = 'triangle', duration = 0.32, force = true) => {
    soundService.playNote(NOTE_FREQUENCIES[tone] || 329.63, duration, {
      wave: waveType,
      force,
    });
  }, []);

  useEffect(() => {
    return () => {
      roundTokenRef.current += 1;
      voiceService.stop();
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const profileGrade = profile?.grade || 1;
  const voiceEnabled = Boolean(profile?.voiceEnabled);

  const setupRound = (lvl, index) => {
    roundTokenRef.current += 1;
    clearScheduledTimers();
    voiceService.stop();
    checkingRef.current = false;
    advancingRef.current = false;

    setRhythmPlaying(false);
    setActiveRhythmTone(null);
    setHasListened(false);
    setMelodyPlaysUsed(0);
    setAudioPlaying(false);
    setAudioReplaysUsed(0);
    setMelodyCursor({ phrase: null, index: -1 });

    const next = makeWorkshopRound(gameId, profileGrade, lvl, index);
    setRound(next);
    setSelected([]);
    setInput('');
    setSequenceInput([]);
    setIsChecked(false);
    setLastResultCorrect(false);
    setShowHint(false);
    setConstellationStep(-1);
    setPreviewPct(100);

    const needsPreview =
      gameId === 'memory_wheel' ||
      gameId === 'constellation' ||
      gameId === 'rotate_look';
    setMemoryVisible(needsPreview);
    roundStartRef.current = performance.now();

    if (gameId === 'memory_wheel') {
      const previewMs = next.previewMs || 3200;
      startPreviewCountdown(previewMs);
      scheduleTimeout(() => {
        setMemoryVisible(false);
        soundService.playMemoryHide();
      }, previewMs);
    } else if (gameId === 'rotate_look') {
      const previewMs = next.previewMs || 3600;
      startPreviewCountdown(previewMs);
      scheduleTimeout(() => {
        setMemoryVisible(false);
        soundService.playMemoryHide();
      }, previewMs);
    } else if (gameId === 'constellation') {
      const stepMs = next.stepMs || 820;
      const totalMs = next.sequence.length * stepMs + 280;
      startPreviewCountdown(totalMs);
      next.sequence.forEach((_, step) => {
        scheduleTimeout(() => {
          setConstellationStep(step);
          if (voiceEnabled) {
            soundService.playNote(
              CONSTELLATION_CHIMES[step % CONSTELLATION_CHIMES.length],
              0.22,
              { wave: 'sine', force: false }
            );
          }
        }, step * stepMs);
      });
      scheduleTimeout(() => {
        setConstellationStep(-1);
        setMemoryVisible(false);
        soundService.playMemoryHide();
      }, totalMs);
    }
  };

  const startLevel = (lvl) => {
    if (voiceEnabled && !adventureMission) soundService.playClick();
    setLevel(lvl);
    setRoundIndex(0);
    setCorrectCount(0);
    setTotalTimeMs(0);
    setSummary(null);
    setView('playing');
    setupRound(lvl, 0);
  };

  const startLevelRef = useRef(startLevel);
  useEffect(() => {
    startLevelRef.current = startLevel;
  });

  useEffect(() => {
    if (!adventureMission) return;
    const key = `${gameId}_${adventureMission.node?.step}_${roundCount}`;
    if (missionInitRef.current === key) return;
    missionInitRef.current = key;
    startLevelRef.current(adventureMission.node?.level || 1);
  }, [adventureMission, gameId, roundCount]);

  // Fiziksel klavye desteği (memory_wheel & auditory_memory için dokunmatik tuş takımına ek)
  useEffect(() => {
    if (view !== 'playing' || isChecked || !round) return;
    if (gameId !== 'memory_wheel' && gameId !== 'auditory_memory') return;
    if (gameId === 'memory_wheel' && memoryVisible) return;
    if (gameId === 'auditory_memory' && (audioReplaysUsed === 0 || audioPlaying)) return;

    const maxLen =
      gameId === 'memory_wheel'
        ? round.numbers?.length || 6
        : round.expectedAnswer?.length || 6;

    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        setInput((prev) => prev.slice(0, -1));
        return;
      }
      const key = event.key.toLocaleUpperCase('tr-TR');
      if (/^[1-9]$/.test(key)) {
        event.preventDefault();
        setInput((prev) => (prev.length < maxLen ? prev + key : prev));
      } else if (
        gameId === 'auditory_memory' &&
        round.mode === 'letter_number' &&
        AUDITORY_LETTERS.includes(key)
      ) {
        event.preventDefault();
        setInput((prev) => (prev.length < maxLen ? prev + key : prev));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [audioPlaying, audioReplaysUsed, gameId, isChecked, memoryVisible, round, view]);

  const handleTokenAppend = (token) => {
    if (isChecked || !round) return;
    const maxLen =
      gameId === 'memory_wheel'
        ? round.numbers?.length || 6
        : round.expectedAnswer?.length || 6;
    if (input.length >= maxLen) return;
    if (profile?.voiceEnabled) soundService.playClick();
    setInput((prev) => prev + token);
  };

  const handleTokenBackspace = () => {
    if (isChecked || input.length === 0) return;
    if (profile?.voiceEnabled) soundService.playClick();
    setInput((prev) => prev.slice(0, -1));
  };

  const handleRotateSelect = (index) => {
    if (isChecked || memoryVisible || !round) return;
    setSelected((prev) => {
      if (prev.includes(index)) {
        if (profile?.voiceEnabled) soundService.playClick();
        return prev.filter((item) => item !== index);
      }
      if (prev.length >= round.answer.length) return prev;
      if (profile?.voiceEnabled) soundService.playClick();
      return [...prev, index];
    });
  };

  const handleConstellationTap = (index) => {
    if (memoryVisible || isChecked || !round) return;
    setSequenceInput((prev) => {
      // Son seçilen yıldıza tekrar basılırsa geri al
      if (prev.length > 0 && prev[prev.length - 1] === index) {
        if (profile?.voiceEnabled) soundService.playClick();
        return prev.slice(0, -1);
      }
      // Zaten seçilmiş başka bir yıldıza tekrar eklemeyi engelle!
      if (prev.includes(index)) return prev;
      if (prev.length >= round.sequence.length) return prev;
      if (profile?.voiceEnabled) {
        soundService.playNote(
          CONSTELLATION_CHIMES[prev.length % CONSTELLATION_CHIMES.length],
          0.18,
          { wave: 'sine', force: false }
        );
      }
      return [...prev, index];
    });
  };

  const handleRhythmTone = (tone) => {
    if (isChecked || rhythmPlaying || !hasListened || !round) return;
    if (sequenceInput.length >= round.sequence.length) return;
    setSequenceInput((previous) => [...previous, tone]);
    playRhythmTone(tone, 'triangle', 0.28, true);
  };

  const evaluateAnswer = () => {
    if (!round) return false;
    if (gameId === 'rotate_look') {
      return (
        JSON.stringify([...selected].sort((a, b) => a - b)) ===
        JSON.stringify([...round.answer].sort((a, b) => a - b))
      );
    }
    if (gameId === 'constellation') {
      return JSON.stringify(sequenceInput) === JSON.stringify(round.sequence);
    }
    if (gameId === 'memory_wheel') {
      const expected =
        round.expectedAnswer ||
        (round.reverse ? [...round.numbers].reverse().join('') : round.numbers.join(''));
      return input.trim().replace(/[,.; ]+/g, '') === expected;
    }
    if (gameId === 'balance_scale') return selected[0] === round.answer;
    if (gameId === 'auditory_memory') {
      const cleaned = input.trim().toLocaleUpperCase('tr-TR').replace(/[^0-9A-ZÇĞİÖŞÜ]/g, '');
      return cleaned === round.expectedAnswer;
    }
    if (gameId === 'melody_ear') {
      return selected[0] === round.answer;
    }
    return JSON.stringify(sequenceInput) === JSON.stringify(round.sequence);
  };

  const checkAnswer = () => {
    if (isChecked || checkingRef.current || !round) return;
    checkingRef.current = true;
    const elapsed = Math.max(100, Math.round(performance.now() - roundStartRef.current));
    const isCorrect = evaluateAnswer();

    setIsChecked(true);
    setLastResultCorrect(isCorrect);
    if (isCorrect) setCorrectCount((count) => count + 1);
    setTotalTimeMs((t) => t + elapsed);

    storageService.recordAnswer(profile.id, {
      category: gameId,
      isCorrect,
      responseTimeMs: elapsed,
      question: {
        id: `${gameId}_${level}_${roundIndex}_${Date.now()}`,
        category: gameId,
        grade: profile.grade,
        level,
        promptText: activePrompt,
        explanation: round.hint,
        correctOptionId: 'solution',
      },
    });
    onProfileUpdated();

    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    if (profile?.voiceEnabled) {
      if (isCorrect) soundService.playCorrect(nextCorrect);
      else soundService.playWrong();
    }
    scheduleTimeout(() => {
      if (isCorrect) celebrateCorrect(nextCorrect);
      else encourageWrong(gameId);
    }, 220);
  };

  const nextRound = () => {
    if (!isChecked || advancingRef.current) return;
    advancingRef.current = true;
    voiceService.stop();

    if (roundIndex + 1 < roundCount) {
      const nextIndex = roundIndex + 1;
      setRoundIndex(nextIndex);
      setupRound(level, nextIndex);
      if (profile?.voiceEnabled) soundService.playClick();
    } else {
      roundTokenRef.current += 1;
      clearScheduledTimers();
      const avgTimeSec = Number((totalTimeMs / Math.max(1, roundCount) / 1000).toFixed(1));
      if (adventureMission && typeof adventureMission.onComplete === 'function') {
        adventureMission.onComplete({
          correct: correctCount,
          total: roundCount,
          avgTimeSec,
          categoryResults: { [gameId]: { correct: correctCount, total: roundCount } },
        });
        return;
      }
      const outcome = storageService.recordTourCompletion(profile.id, {
        category: gameId,
        level,
        correct: correctCount,
        total: roundCount,
      });
      onProfileUpdated();
      setSummary({
        ...outcome,
        correct: correctCount,
        total: roundCount,
        avgTimeSec,
      });
      setView('summary');
      if (profile?.voiceEnabled) soundService.playFanfare();
      scheduleTimeout(() => {
        announceSummary({
          areaTitle: meta?.title || 'Atölye',
          category: gameId,
          correct: correctCount,
          total: roundCount,
          studentName: profile?.name,
        });
      }, 420);
    }
  };

  const playRhythm = () => {
    if (!round || rhythmPlaying || isChecked) return;
    setRhythmPlaying(true);
    setHasListened(true);
    const stepMs = round.stepMs || 520;

    round.sequence.forEach((tone, index) => {
      scheduleTimeout(() => {
        if (round.showPadGlow) setActiveRhythmTone(tone);
        playRhythmTone(tone, 'triangle', 0.34, true);
      }, index * stepMs);
      if (round.showPadGlow) {
        scheduleTimeout(() => {
          setActiveRhythmTone(null);
        }, index * stepMs + Math.round(stepMs * 0.68));
      }
    });
    scheduleTimeout(() => {
      setActiveRhythmTone(null);
      setRhythmPlaying(false);
    }, round.sequence.length * stepMs + 260);
  };

  const playAuditorySequence = async () => {
    if (!round || audioPlaying || isChecked) return;
    const maxReplays = round.maxReplays || 2;
    if (audioReplaysUsed >= maxReplays) return;

    const myToken = roundTokenRef.current;
    setAudioPlaying(true);
    setAudioReplaysUsed((count) => count + 1);
    const items = round.spokenItems || [];
    try {
      await voiceService.speakSequence(items, {
        rate: 0.84,
        pitch: 1.02,
        pauseMs: 420,
        force: true,
      });
    } finally {
      if (roundTokenRef.current === myToken) {
        setAudioPlaying(false);
      }
    }
  };

  const playMelodyComparison = () => {
    if (!round || rhythmPlaying || isChecked || melodyPlaysUsed >= 3) return;
    setRhythmPlaying(true);
    setHasListened(true);
    setMelodyPlaysUsed((c) => c + 1);

    const stepMs = 480;
    const phraseA = round.phraseA || [];
    const phraseB = round.phraseB || null;

    phraseA.forEach((note, idx) => {
      scheduleTimeout(() => {
        setMelodyCursor({ phrase: 'A', index: idx });
        playRhythmTone(note, 'triangle', 0.42, true);
      }, idx * stepMs);
    });

    let totalMs = phraseA.length * stepMs + 340;
    if (phraseB) {
      const gapStart = phraseA.length * stepMs + 650;
      scheduleTimeout(
        () => setMelodyCursor({ phrase: null, index: -1 }),
        phraseA.length * stepMs + 150
      );
      phraseB.forEach((note, idx) => {
        scheduleTimeout(() => {
          setMelodyCursor({ phrase: 'B', index: idx });
          playRhythmTone(note, 'triangle', 0.42, true);
        }, gapStart + idx * stepMs);
      });
      totalMs = gapStart + phraseB.length * stepMs + 340;
    }

    scheduleTimeout(() => {
      setMelodyCursor({ phrase: null, index: -1 });
      setRhythmPlaying(false);
    }, totalMs);
  };

  if (!meta) return null;

  // ==========================================
  // EKRAN 1: SEVİYE SEÇİMİ
  // ==========================================
  if (view === 'levels') {
    const unlockedLevel = stat.unlockedLevel || 1;
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 shadow-xs">
            <button
              type="button"
              onClick={() => {
                roundTokenRef.current += 1;
                clearScheduledTimers();
                voiceService.stop();
                onBack();
              }}
              className="flex items-center gap-1.5 font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={20} /> Atölye
            </button>
            <div className="font-extrabold text-orange-700 text-sm sm:text-base truncate">
              {meta.emoji} {meta.title} • {getGradeLabel(profile.grade)}
            </div>
            <div className="text-xs font-bold bg-orange-50 text-orange-700 px-2.5 py-1 rounded-xl shrink-0">
              {roundCount} Tur
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-sm text-orange-950 font-medium">
            Her seviyede <strong>{roundCount} benzersiz tur</strong> tamamla. Sonraki seviyenin kilidini açmak için en az{' '}
            <strong>4 doğru (%80)</strong> yapmalısın.
          </div>

          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((lvl) => {
              const unlocked = lvl <= unlockedLevel;
              const stars = stat.levelStars?.[lvl] || 0;
              const info = levelInfoList.find((item) => item.level === lvl) || {
                title: `Seviye ${lvl}`,
                desc: 'Yeni görevler ve artan dikkat seviyesi.',
                badge: `Sv. ${lvl}`,
              };

              return (
                <div
                  key={lvl}
                  className={`p-4 sm:p-5 rounded-3xl border-2 flex flex-wrap items-center justify-between gap-3 transition ${
                    unlocked
                      ? 'bg-white border-orange-200 hover:border-orange-400 shadow-xs'
                      : 'bg-slate-100/70 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm ${
                          unlocked ? 'bg-orange-500 text-white' : 'bg-slate-300 text-slate-600'
                        }`}
                      >
                        {unlocked ? lvl : <Lock size={14} />}
                      </span>
                      <strong className="text-slate-900">{info.title}</strong>
                      <span className="px-2 py-0.5 rounded-lg bg-orange-50 text-orange-700 text-[11px] font-bold">
                        {info.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 pl-10">{info.desc}</p>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    {unlocked ? (
                      <>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3].map((star) => (
                            <Star
                              key={star}
                              size={17}
                              className={
                                star <= stars
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300'
                              }
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => startLevel(lvl)}
                          className="px-4 sm:px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play size={14} className="fill-white" /> Başlat
                        </button>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 bg-slate-200 px-3 py-1.5 rounded-xl">
                        Sv. {lvl - 1} tamamlanınca açılır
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
  // EKRAN 3: TUR SONU ÖZETİ
  // ==========================================
  if (view === 'summary' && summary) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 pb-28 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-7 text-center space-y-5 shadow-sm">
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
                ? `Seviye ${level} Tamamlandı!`
                : `Seviye ${level} Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {summary.unlockedNewLevel
                ? `🎉 Tebrikler! Seviye ${summary.nextLevel} kilidi açıldı (+${summary.bonusStars || 0} ⭐ bonus)!`
                : summary.passed
                ? `Harika performans! (+${summary.bonusStars || 0} ⭐ bonus)`
                : 'Sonraki seviyeyi açmak için 5 turdan en az 4 doğru yapmalısın.'}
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
                {summary.avgTimeSec || 0} sn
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
                className="py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold cursor-pointer"
              >
                Tekrar Oyna
              </button>
              <button
                type="button"
                onClick={() => {
                  roundTokenRef.current += 1;
                  clearScheduledTimers();
                  voiceService.stop();
                  setView('levels');
                }}
                className="py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                Seviyeler
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 2: OYUN ALANI (7 ATÖLYE MODÜLÜ)
  // ==========================================
  const isSubmitDisabled =
    !round ||
    (gameId === 'rotate_look' && (memoryVisible || selected.length === 0)) ||
    (gameId === 'constellation' && (memoryVisible || sequenceInput.length < round.sequence.length)) ||
    (gameId === 'memory_wheel' && (memoryVisible || input.trim().length < (round.numbers?.length || 1))) ||
    (gameId === 'balance_scale' && selected.length === 0) ||
    (gameId === 'rhythm_repeat' && (rhythmPlaying || !hasListened || sequenceInput.length < round.sequence.length)) ||
    (gameId === 'auditory_memory' && (audioReplaysUsed === 0 || audioPlaying || input.trim().length < (round.expectedAnswer?.length || 1))) ||
    (gameId === 'melody_ear' && (!hasListened || rhythmPlaying || selected.length === 0));

  return (
    <div className="min-h-screen bg-slate-50 px-2.5 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
        <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 shadow-xs">
          <button
            type="button"
            onClick={() => {
              roundTokenRef.current += 1;
              voiceService.stop();
              clearScheduledTimers();
              if (adventureMission) onBack();
              else setView('levels');
            }}
            className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft size={18} /> {adventureMission ? 'Harita' : 'Seviye'}
          </button>
          <div className="text-center min-w-0">
            {adventureMission ? (
              <div className="text-[11px] font-black text-teal-700 truncate">
                Macera · Durak {adventureMission.node.step} · {adventureMission.node.title}
              </div>
            ) : (
              <div className="text-[11px] font-bold text-slate-500 truncate">
                {meta.emoji} {meta.title} · Sv. {level}
              </div>
            )}
            <strong className="text-sm text-slate-900 tabular-nums">
              Tur {roundIndex + 1} / {roundCount}
            </strong>
          </div>
          <div className="flex items-center gap-1.5">
            {round && (
              <FlagQuestionButton
                profile={profile}
                category={gameId}
                grade={profile.grade}
                level={level}
                question={{
                  ...round,
                  id: `${gameId}_${level}_${roundIndex}`,
                  category: gameId,
                  grade: profile.grade,
                  level,
                  promptText: activePrompt,
                  explanation: round.hint,
                  correctOptionId: 'solution',
                  visualData: round,
                }}
                onSaved={onProfileUpdated}
              />
            )}
            <button
              type="button"
              onClick={() => setShowHint((value) => !value)}
              aria-label="İpucunu göster"
              className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
            >
              <Lightbulb size={18} />
            </button>
          </div>
        </div>

        {/* İlerleme Çubuğu */}
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-300"
            style={{ width: `${((roundIndex + 1) / roundCount) * 100}%` }}
          />
        </div>

        {showHint && round && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs sm:text-sm font-semibold text-amber-900">
            💡 {round.hint}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
          <p className="font-extrabold text-slate-900 text-sm sm:text-base text-center leading-snug">
            {activePrompt}
          </p>

          {/* 1) DÖN BAK */}
          {gameId === 'rotate_look' && round && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-black">
                  {round.angle === 270 ? <RotateCcw size={14} /> : <RotateCw size={14} />}
                  {round.angleLabel}
                </span>
                <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold">
                  {memoryVisible
                    ? 'Önce Aklında Tut...'
                    : `Seçilen: ${selected.length} / ${round.answer.length}`}
                </span>
              </div>

              {memoryVisible && (
                <div className="max-w-xs sm:max-w-sm mx-auto h-2 bg-indigo-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-75"
                    style={{ width: `${previewPct}%` }}
                  />
                </div>
              )}

              <RotateGrid
                round={round}
                selected={selected}
                size={round.size}
                isChecked={isChecked}
                sourceVisible={memoryVisible}
                onSelect={handleRotateSelect}
              />

              {!memoryVisible && !isChecked && selected.length > 0 && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={13} /> Seçimi Temizle
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 2) AKLIMDAKİ TAKIMYILDIZI */}
          {gameId === 'constellation' && round && (
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold">
                {memoryVisible ? (
                  <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200">
                    ✨ Yıldızların yanma sırasını izle ({Math.max(0, constellationStep + 1)}/{round.sequence.length})
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                    Dokunulan yıldız: {sequenceInput.length} / {round.sequence.length}
                  </span>
                )}
              </div>

              {memoryVisible && (
                <div className="max-w-xs sm:max-w-sm mx-auto h-2 bg-indigo-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-75"
                    style={{ width: `${previewPct}%` }}
                  />
                </div>
              )}

              <div
                className="grid gap-2.5 max-w-xs sm:max-w-sm mx-auto"
                style={{ gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: round.size * round.size }, (_, index) => {
                  const seqIndex = round.sequence.indexOf(index);
                  const active =
                    constellationStep >= 0 && round.sequence[constellationStep] === index;
                  const selectedIndex = sequenceInput.indexOf(index);

                  let btnClass = 'bg-slate-50 border-slate-200 text-slate-300 hover:border-indigo-300';
                  let label = '•';

                  if (active) {
                    btnClass = 'bg-indigo-500 border-indigo-700 text-white scale-110 shadow-md';
                    label = String(seqIndex + 1);
                  } else if (isChecked) {
                    const matchedExact = selectedIndex >= 0 && selectedIndex === seqIndex;
                    if (matchedExact) {
                      btnClass = 'bg-emerald-100 border-emerald-500 text-emerald-800';
                      label = `✓${seqIndex + 1}`;
                    } else if (selectedIndex >= 0) {
                      btnClass = 'bg-rose-100 border-rose-500 text-rose-800';
                      label = seqIndex >= 0 ? `${selectedIndex + 1}→${seqIndex + 1}` : `✕${selectedIndex + 1}`;
                    } else if (seqIndex >= 0) {
                      btnClass = 'bg-amber-50 border-amber-400 border-dashed text-amber-800';
                      label = String(seqIndex + 1);
                    }
                  } else if (selectedIndex >= 0) {
                    btnClass = 'bg-amber-100 border-amber-500 text-amber-900 shadow-xs';
                    label = String(selectedIndex + 1);
                  }

                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={memoryVisible || isChecked}
                      onClick={() => handleConstellationTap(index)}
                      className={`aspect-square rounded-full border-2 flex items-center justify-center text-base sm:text-lg font-black transition cursor-pointer disabled:cursor-default touch-manipulation ${btnClass}`}
                      aria-label={`${index + 1}. yıldız`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {!memoryVisible && !isChecked && sequenceInput.length > 0 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSequenceInput((prev) => prev.slice(0, -1))}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                  >
                    <Undo2 size={14} /> Geri Al
                  </button>
                  <button
                    type="button"
                    onClick={() => setSequenceInput([])}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw size={13} /> Temizle
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3) HAFIZA ÇARKI */}
          {gameId === 'memory_wheel' && round && (
            <div className="space-y-4 text-center">
              {round.reverse && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black">
                  ↩️ TERSTEN YAZMA TURU (Sondan Başa!)
                </div>
              )}

              {memoryVisible ? (
                <div className="space-y-3 py-1">
                  <div className="flex justify-center gap-2 flex-wrap">
                    {round.numbers.map((number, index) => (
                      <span
                        key={index}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-cyan-500 text-white text-2xl font-black flex items-center justify-center shadow-xs"
                      >
                        {number}
                      </span>
                    ))}
                  </div>
                  <div className="max-w-xs mx-auto h-2 bg-cyan-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all duration-75"
                      style={{ width: `${previewPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-cyan-800">
                    <Eye size={16} className="text-cyan-600" />
                    {round.reverse
                      ? `Sayıları SONDAN BAŞA tuşla (${input.length}/${round.numbers.length})`
                      : `Sayıları SIRAYLA tuşla (${input.length}/${round.numbers.length})`}
                  </div>

                  <TokenSlots
                    value={input}
                    maxLength={round.numbers.length}
                    expected={round.expectedAnswer}
                    isChecked={isChecked}
                  />

                  {isChecked && (
                    <div className="text-xs font-bold text-slate-600">
                      Gösterilen: <span className="font-black text-slate-900">{round.numbers.join(' ')}</span>
                      {' · '}Beklenen: <span className="font-black text-emerald-700">{round.expectedAnswer}</span>
                    </div>
                  )}

                  {!isChecked && (
                    <div className="max-w-xs mx-auto space-y-2 pt-1">
                      <div className="grid grid-cols-3 gap-2">
                        {DIGITS_1_TO_9.map((digit) => (
                          <button
                            key={digit}
                            type="button"
                            disabled={input.length >= round.numbers.length}
                            onClick={() => handleTokenAppend(digit)}
                            className="h-12 sm:h-13 rounded-2xl bg-cyan-50 hover:bg-cyan-100 active:scale-95 border-2 border-cyan-200 text-cyan-950 text-xl font-black cursor-pointer disabled:opacity-45 touch-manipulation"
                          >
                            {digit}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={input.length === 0}
                          onClick={handleTokenBackspace}
                          className="py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <Delete size={16} /> Sil
                        </button>
                        <button
                          type="button"
                          disabled={input.length === 0}
                          onClick={() => setInput('')}
                          className="py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <RotateCcw size={15} /> Temizle
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4) TERAZİYİ DENGELE */}
          {gameId === 'balance_scale' && round && (
            <div className="space-y-4">
              {round.rules?.length > 0 && (
                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <span className="text-xs font-black uppercase tracking-wide text-indigo-700">
                    Ağırlık Kuralı:
                  </span>
                  {round.rules.map((rule, rIdx) => {
                    const heavy = BALANCE_TOKENS[rule.heavy] || BALANCE_TOKENS.square;
                    const light = BALANCE_TOKENS[rule.light] || BALANCE_TOKENS.circle;
                    return (
                      <div
                        key={rIdx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-indigo-100"
                      >
                        <ShapeSvg shape={heavy.shape} color={heavy.color} size={22} />
                        <span className="font-black text-slate-600 text-sm">=</span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rule.ratio }, (_, idx) => (
                            <ShapeSvg key={idx} shape={light.shape} color={light.color} size={18} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <BalanceScaleVisual tilt={isChecked ? round.answer : 'neutral'} />

              <div className="grid grid-cols-2 gap-3 items-stretch">
                {/* Sol Kefe */}
                <div className="flex flex-col">
                  <div className="text-center text-xs font-extrabold text-slate-500 mb-1">
                    Sol Kefe {isChecked ? `(${round.left} birim)` : ''}
                  </div>
                  <div className="flex-1 min-h-24 border-b-4 border-emerald-600 bg-slate-50/80 rounded-t-2xl border-x border-t border-slate-200 flex flex-wrap items-center justify-center gap-1.5 p-2.5">
                    {(round.leftItems || Array(round.left).fill('circle')).map((token, i) => {
                      const cfg = BALANCE_TOKENS[token] || BALANCE_TOKENS.circle;
                      return <ShapeSvg key={i} shape={cfg.shape} color={cfg.color} size={26} />;
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelected(['left'])}
                    className={`mt-2.5 w-full py-3 rounded-xl border-2 font-black text-xs sm:text-sm cursor-pointer transition ${
                      isChecked && round.answer === 'left'
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : isChecked && selected[0] === 'left' && round.answer !== 'left'
                        ? 'bg-rose-100 border-rose-500 text-rose-900'
                        : selected[0] === 'left'
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-300'
                    }`}
                  >
                    Sol Daha Ağır
                  </button>
                </div>

                {/* Sağ Kefe */}
                <div className="flex flex-col">
                  <div className="text-center text-xs font-extrabold text-slate-500 mb-1">
                    Sağ Kefe {isChecked ? `(${round.right} birim)` : ''}
                  </div>
                  <div className="flex-1 min-h-24 border-b-4 border-violet-600 bg-slate-50/80 rounded-t-2xl border-x border-t border-slate-200 flex flex-wrap items-center justify-center gap-1.5 p-2.5">
                    {(round.rightItems || Array(round.right).fill('circle')).map((token, i) => {
                      const cfg = BALANCE_TOKENS[token] || BALANCE_TOKENS.circle;
                      return <ShapeSvg key={i} shape={cfg.shape} color={cfg.color} size={26} />;
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelected(['right'])}
                    className={`mt-2.5 w-full py-3 rounded-xl border-2 font-black text-xs sm:text-sm cursor-pointer transition ${
                      isChecked && round.answer === 'right'
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : isChecked && selected[0] === 'right' && round.answer !== 'right'
                        ? 'bg-rose-100 border-rose-500 text-rose-900'
                        : selected[0] === 'right'
                        ? 'bg-violet-100 border-violet-500 text-violet-900'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300'
                    }`}
                  >
                    Sağ Daha Ağır
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isChecked}
                onClick={() => setSelected(['equal'])}
                className={`w-full py-3 rounded-xl border-2 font-black text-sm cursor-pointer transition ${
                  isChecked && round.answer === 'equal'
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                    : isChecked && selected[0] === 'equal' && round.answer !== 'equal'
                    ? 'bg-rose-100 border-rose-500 text-rose-900'
                    : selected[0] === 'equal'
                    ? 'bg-amber-100 border-amber-500 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-amber-300'
                }`}
              >
                ⚖️ İki Taraf Eşit
              </button>
            </div>
          )}

          {/* 5) RİTİM TEKRARI */}
          {gameId === 'rhythm_repeat' && round && (
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={playRhythm}
                  disabled={rhythmPlaying || isChecked}
                  className="px-6 py-3 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-55 text-white font-extrabold flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <Volume2 size={18} />
                  {rhythmPlaying
                    ? 'Dikkatle Dinle...'
                    : hasListened
                    ? 'Ritmi Tekrar Çal'
                    : 'Ritmi Dinle'}
                </button>
                <span className="text-xs font-bold text-slate-500">
                  {!hasListened
                    ? 'Önce “Ritmi Dinle” düğmesine bas.'
                    : !round.showPadGlow
                    ? `Saf Kulak Modu · ${round.sequence.length} notayı sırayla çal`
                    : `${sequenceInput.length} / ${round.sequence.length} nota seçildi`}
                </span>
              </div>

              {/* Hedef Nota Yuvaları */}
              <div aria-live="polite" className="flex items-center justify-center gap-1.5 flex-wrap">
                {round.sequence.map((expectedTone, idx) => {
                  const chosen = sequenceInput[idx];
                  let slotCls = chosen
                    ? 'bg-fuchsia-100 border-fuchsia-400 text-fuchsia-900'
                    : 'bg-slate-50 border-slate-200 text-slate-300';
                  if (isChecked) {
                    slotCls =
                      chosen === expectedTone
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                        : 'bg-rose-100 border-rose-500 text-rose-900';
                  }
                  return (
                    <span
                      key={idx}
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 flex items-center justify-center text-base font-black transition ${slotCls}`}
                    >
                      {chosen || '·'}
                    </span>
                  );
                })}
              </div>

              {/* Renkli Müzik Pedleri */}
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {round.tones.map((tone) => {
                  const style = RHYTHM_PAD_STYLES[tone] || RHYTHM_PAD_STYLES.A;
                  const glowing = activeRhythmTone === tone;
                  const padDisabled =
                    isChecked ||
                    rhythmPlaying ||
                    !hasListened ||
                    sequenceInput.length >= round.sequence.length;
                  return (
                    <button
                      key={tone}
                      type="button"
                      disabled={padDisabled}
                      onClick={() => handleRhythmTone(tone)}
                      className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition cursor-pointer disabled:cursor-not-allowed touch-manipulation ${
                        glowing ? style.glow : style.idle
                      } ${!glowing && padDisabled ? 'opacity-60' : ''}`}
                    >
                      <span className="text-xl sm:text-2xl font-black">{tone}</span>
                      <span className="text-[11px] font-bold opacity-80">{style.note}</span>
                    </button>
                  );
                })}
              </div>

              {!isChecked && sequenceInput.length > 0 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSequenceInput((prev) => prev.slice(0, -1))}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                  >
                    <Undo2 size={14} /> Geri Al
                  </button>
                  <button
                    type="button"
                    onClick={() => setSequenceInput([])}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw size={13} /> Temizle
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 6) İŞİTSEL BELLEK & HARF–SAYI */}
          {gameId === 'auditory_memory' && round && (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-100 text-sky-900 border border-sky-200 text-xs font-black">
                🎧 {round.titleBadge}
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={playAuditorySequence}
                  disabled={audioPlaying || audioReplaysUsed >= (round.maxReplays || 2) || isChecked}
                  className="px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-black flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Volume2 size={20} />
                  {audioPlaying
                    ? 'Dikkatle Dinle...'
                    : audioReplaysUsed === 0
                    ? 'Sesi Dinle'
                    : `Tekrar Dinle (${Math.max(0, (round.maxReplays || 2) - audioReplaysUsed)} hak)`}
                </button>
                <span className="text-xs font-bold text-slate-500">
                  {audioReplaysUsed === 0
                    ? 'Önce “Sesi Dinle” düğmesine bas.'
                    : `Dinlenen öğe sayısı: ${round.spokenItems?.length || 0}`}
                </span>
              </div>

              {isChecked && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-500">Okunan Dizi:</div>
                  <div className="flex justify-center gap-1.5 flex-wrap">
                    {(round.spokenItems || []).map((item, idx) => (
                      <span
                        key={idx}
                        className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 font-black flex items-center justify-center"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <TokenSlots
                value={input}
                maxLength={round.expectedAnswer?.length || 4}
                expected={round.expectedAnswer}
                isChecked={isChecked}
                accentClass="border-sky-400 bg-sky-50 text-sky-950"
              />

              {!isChecked && audioReplaysUsed > 0 && !audioPlaying && (
                <div className="max-w-sm mx-auto space-y-2.5 pt-1">
                  <div className="grid grid-cols-3 gap-2">
                    {DIGITS_1_TO_9.map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        disabled={input.length >= (round.expectedAnswer?.length || 6)}
                        onClick={() => handleTokenAppend(digit)}
                        className="h-11 sm:h-12 rounded-xl bg-sky-50 hover:bg-sky-100 active:scale-95 border-2 border-sky-200 text-sky-950 text-lg font-black cursor-pointer disabled:opacity-45 touch-manipulation"
                      >
                        {digit}
                      </button>
                    ))}
                  </div>

                  {round.mode === 'letter_number' && (
                    <div className="grid grid-cols-4 gap-2">
                      {AUDITORY_LETTERS.map((letter) => (
                        <button
                          key={letter}
                          type="button"
                          disabled={input.length >= (round.expectedAnswer?.length || 6)}
                          onClick={() => handleTokenAppend(letter)}
                          className="h-11 rounded-xl bg-indigo-50 hover:bg-indigo-100 active:scale-95 border-2 border-indigo-200 text-indigo-950 text-base font-black cursor-pointer disabled:opacity-45 touch-manipulation"
                        >
                          {letter}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={input.length === 0}
                      onClick={handleTokenBackspace}
                      className="py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Delete size={16} /> Sil
                    </button>
                    <button
                      type="button"
                      disabled={input.length === 0}
                      onClick={() => setInput('')}
                      className="py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <RotateCcw size={15} /> Temizle
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7) MELODİ VE KULAK EĞİTİMİ */}
          {gameId === 'melody_ear' && round && (
            <div className="space-y-4 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={playMelodyComparison}
                  disabled={rhythmPlaying || isChecked || melodyPlaysUsed >= 3}
                  className="px-6 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-700 disabled:opacity-55 text-white font-black flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Volume2 size={20} />
                  {rhythmPlaying
                    ? melodyCursor.phrase === 'B'
                      ? '2. Ezgi Çalıyor...'
                      : '1. Ezgi Çalıyor...'
                    : melodyPlaysUsed === 0
                    ? round.phraseB
                      ? 'İki Ezgiyi Dinle'
                      : 'Ezgiyi Dinle'
                    : `Tekrar Dinle (${Math.max(0, 3 - melodyPlaysUsed)} hak)`}
                </button>
                {!hasListened && (
                  <span className="text-xs font-bold text-violet-700">
                    Cevaplamadan önce ezgiyi en az bir kez dinlemelisin.
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 py-1">
                <div className="px-3.5 py-2.5 rounded-2xl bg-violet-50 border border-violet-200 flex items-center gap-2">
                  <span className="text-xs font-black text-violet-800">
                    {round.phraseB ? '1. Ezgi' : 'Ezgi'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(round.phraseA || []).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-4 h-4 rounded-full transition-transform ${
                          melodyCursor.phrase === 'A' && melodyCursor.index === idx
                            ? 'bg-violet-600 scale-125'
                            : 'bg-violet-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {round.phraseB && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-fuchsia-50 border border-fuchsia-200 flex items-center gap-2">
                    <span className="text-xs font-black text-fuchsia-800">2. Ezgi</span>
                    <div className="flex items-center gap-1.5">
                      {round.phraseB.map((note, idx) => {
                        const isDiffSlot = isChecked && round.phraseA?.[idx] !== note;
                        return (
                          <span
                            key={idx}
                            className={`w-4 h-4 rounded-full transition-transform ${
                              isDiffSlot
                                ? 'bg-amber-500 ring-2 ring-amber-300 scale-110'
                                : melodyCursor.phrase === 'B' && melodyCursor.index === idx
                                ? 'bg-fuchsia-600 scale-125'
                                : 'bg-fuchsia-200'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {(round.options || []).map((opt) => {
                  const active = selected[0] === opt.id;
                  const isCorrectOpt = isChecked && opt.id === round.answer;
                  const isWrongSelected = isChecked && active && opt.id !== round.answer;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isChecked || !hasListened || rhythmPlaying}
                      onClick={() => setSelected([opt.id])}
                      className={`py-3.5 px-4 rounded-2xl border-2 font-black text-sm transition cursor-pointer disabled:cursor-not-allowed ${
                        isCorrectOpt
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                          : isWrongSelected
                          ? 'bg-rose-100 border-rose-500 text-rose-900'
                          : active
                          ? 'bg-violet-100 border-violet-600 text-violet-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300 disabled:opacity-55'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Kontrol veya Sonuç Bandı */}
        {!isChecked ? (
          <button
            type="button"
            onClick={checkAnswer}
            disabled={isSubmitDisabled}
            className="w-full py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold shadow-xs cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition"
          >
            Cevabı Kontrol Et
          </button>
        ) : (
          <div className="space-y-3">
            {round && (
              <div
                className={`rounded-2xl border-2 p-3.5 text-sm font-semibold flex items-start gap-2.5 ${
                  lastResultCorrect
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                {lastResultCorrect ? (
                  <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={22} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-black mb-0.5">
                    {lastResultCorrect ? 'Harika! Doğru Cevap (+10 ⭐)' : 'Çözüm İpucu:'}
                  </div>
                  {round.hint}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={nextRound}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {roundIndex + 1 < roundCount ? 'Sonraki Tur' : 'Özeti Gör'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
