import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  RotateCw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { makeWorkshopRound } from '../engines/workshopEngine';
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
    prompt: 'İşaretli karelerin saat yönünde döndürülmüş yerlerini boya.',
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
    prompt: 'Gösterilen sayıları sırayla hatırla ve yaz.',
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
    prompt: 'Sesi dinle, gördüğün değil duyduğun sırayı aklında tutup yaz.',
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

function RotateGrid({ round, selected, onSelect, isChecked, size, sourceVisible }) {
  return (
    <div
      className="grid gap-2 max-w-sm mx-auto"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: size * size }, (_, index) => {
        const isSelected = selected.includes(index);
        const isAnswer = round.answer.includes(index);
        const isSource = round.marked.includes(index);
        let cls = 'bg-white border-slate-200';
        if (sourceVisible) {
          cls = isSource
            ? 'bg-indigo-500 border-indigo-700 text-white'
            : 'bg-slate-50 border-slate-200';
        } else if (isChecked) {
          if (isSelected && isAnswer) cls = 'bg-emerald-100 border-emerald-500';
          else if (isSelected) cls = 'bg-rose-100 border-rose-500';
          else if (isAnswer) cls = 'bg-amber-50 border-amber-400 border-dashed';
        } else if (isSelected) {
          cls = 'bg-rose-500 border-rose-600 text-white';
        }
        return (
          <button
            key={index}
            type="button"
            disabled={isChecked || sourceVisible}
            onClick={() => onSelect(index)}
            className={`aspect-square rounded-xl border-2 font-black transition ${cls}`}
            aria-label={`${index + 1}. kare`}
          >
            {isSelected ? <RotateCw className="mx-auto" size={22} /> : ''}
          </button>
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
  const stat = profile?.stats?.[gameId] || { unlockedLevel: 1, levelStars: {} };
  const [level, setLevel] = useState(adventureMission?.node?.level || 1);
  const [view, setView] = useState(adventureMission ? 'playing' : 'levels');
  const [roundIndex, setRoundIndex] = useState(0);
  const [round, setRound] = useState(null);
  const [selected, setSelected] = useState([]);
  const [input, setInput] = useState('');
  const [sequenceInput, setSequenceInput] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [constellationStep, setConstellationStep] = useState(-1);
  const [rhythmPlaying, setRhythmPlaying] = useState(false);
  const [rhythmError, setRhythmError] = useState('');
  const [audioReplaysUsed, setAudioReplaysUsed] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [melodyCursor, setMelodyCursor] = useState({ phrase: null, index: -1 });
  const [summary, setSummary] = useState(null);
  const roundStartRef = useRef(0);
  const timeoutIdsRef = useRef(new Set());
  const missionInitRef = useRef(null);
  const roundCount = adventureMission?.roundCount || 5;
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  useHelperAvatarSession({
    visible: view === 'playing' || view === 'summary',
    mode: view === 'summary' ? 'summary' : 'practice',
    questionKey:
      view === 'playing' && round ? `workshop_${gameId}_${level}_${roundIndex}` : '',
    questionText: meta?.prompt || '',
    hintText: round
      ? buildGuidingHint({ question: round, category: gameId, customHint: round.hint })
      : '',
    category: gameId,
    isAnswered: isChecked || memoryVisible || rhythmPlaying || audioPlaying,
    autoSpeak: view === 'playing' && !AUDIO_STIMULUS_WORKSHOPS.has(gameId),
  });

  const clearScheduledTimeouts = () => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutIdsRef.current.clear();
  };

  const scheduleTimeout = (callback, delay) => {
    const timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current.delete(timeoutId);
      callback();
    }, delay);
    timeoutIdsRef.current.add(timeoutId);
  };

  const playRhythmTone = (tone, waveType = 'triangle', duration = 0.32, force = true) => {
    soundService.playNote(NOTE_FREQUENCIES[tone] || 329.63, duration, {
      wave: waveType,
      force,
    });
  };

  const handleRhythmTone = (tone) => {
    if (isChecked) return;
    setSequenceInput((previous) => [...previous, tone]);
    playRhythmTone(tone, 'triangle', 0.28, true);
  };

  useEffect(() => () => {
    voiceService.stop();
    clearScheduledTimeouts();
  }, []);

  const setupRound = (lvl, index) => {
    clearScheduledTimeouts();
    voiceService.stop();
    setRhythmPlaying(false);
    setAudioPlaying(false);
    setAudioReplaysUsed(0);
    setMelodyCursor({ phrase: null, index: -1 });
    const next = makeWorkshopRound(gameId, profile.grade, lvl, index);
    setRound(next);
    setSelected([]);
    setInput('');
    setSequenceInput([]);
    setIsChecked(false);
    setShowHint(false);
    setConstellationStep(-1);
    setRhythmError('');
    setMemoryVisible(
      gameId === 'memory_wheel' ||
      gameId === 'constellation' ||
      gameId === 'rotate_look'
    );
    roundStartRef.current = performance.now();

    if (gameId === 'memory_wheel') {
      const gradeDuration =
        profile.grade === 1 ? 3000 : profile.grade === 2 ? 2500 : profile.grade === 3 ? 2200 : 1900;
      scheduleTimeout(() => {
        setMemoryVisible(false);
        soundService.playMemoryHide();
      }, gradeDuration + lvl * 200);
    } else if (gameId === 'rotate_look') {
      scheduleTimeout(() => {
        setMemoryVisible(false);
        soundService.playMemoryHide();
      }, profile.grade <= 2 ? 4000 : 3000);
    } else if (gameId === 'constellation') {
      const duration = profile.grade <= 2 ? 900 : 700;
      next.sequence.forEach((_, step) => {
        scheduleTimeout(() => setConstellationStep(step), step * duration);
      });
      scheduleTimeout(
        () => {
          setConstellationStep(-1);
          setMemoryVisible(false);
          soundService.playMemoryHide();
        },
        next.sequence.length * duration + 300
      );
    }
  };

  const startLevel = (lvl) => {
    if (profile?.voiceEnabled && !adventureMission) soundService.playClick();
    setLevel(lvl);
    setRoundIndex(0);
    setCorrectCount(0);
    setTotalTimeMs(0);
    setSummary(null);
    setView('playing');
    setupRound(lvl, 0);
  };

  useEffect(() => {
    if (!adventureMission) return;
    const key = `${gameId}_${adventureMission.node?.step}_${adventureMission.roundCount || 3}`;
    if (missionInitRef.current === key) return;
    missionInitRef.current = key;
    startLevel(adventureMission.node?.level || 1);
  }, [adventureMission, gameId]);

  const getAnswer = () => {
    if (gameId === 'rotate_look') {
      return JSON.stringify([...selected].sort((a, b) => a - b)) ===
        JSON.stringify([...round.answer].sort((a, b) => a - b));
    }
    if (gameId === 'constellation') {
      return JSON.stringify(sequenceInput) === JSON.stringify(round.sequence);
    }
    if (gameId === 'memory_wheel') {
      const expected = round.reverse
        ? [...round.numbers].reverse().join('')
        : round.numbers.join('');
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
    if (isChecked || !round) return;
    const elapsed = Math.round(performance.now() - roundStartRef.current);
    const isCorrect = getAnswer();
    setIsChecked(true);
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
        promptText: meta.prompt,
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
    window.setTimeout(() => {
      if (isCorrect) celebrateCorrect(nextCorrect);
      else encourageWrong(gameId);
    }, 220);
  };

  const nextRound = () => {
    voiceService.stop();
    if (roundIndex + 1 < roundCount) {
      const nextIndex = roundIndex + 1;
      setRoundIndex(nextIndex);
      setupRound(level, nextIndex);
    } else {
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
      setSummary({ ...outcome, correct: correctCount, total: roundCount });
      setView('summary');
      if (profile?.voiceEnabled) soundService.playFanfare();
      window.setTimeout(() => {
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
    if (!round || rhythmPlaying) return;
    setRhythmPlaying(true);
    setRhythmError('');
    round.sequence.forEach((tone, index) => {
      scheduleTimeout(() => playRhythmTone(tone, 'triangle', 0.34, true), index * 520);
    });
    scheduleTimeout(() => setRhythmPlaying(false), round.sequence.length * 520 + 350);
  };

  const playAuditorySequence = async () => {
    if (!round || audioPlaying) return;
    const maxReplays = round.maxReplays || 2;
    if (audioReplaysUsed >= maxReplays) return;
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
      setAudioPlaying(false);
    }
  };

  const playMelodyComparison = () => {
    if (!round || rhythmPlaying) return;
    setRhythmPlaying(true);
    setRhythmError('');
    const stepMs = 480;
    const phraseA = round.phraseA || [];
    const phraseB = round.phraseB || null;

    phraseA.forEach((note, idx) => {
      scheduleTimeout(() => {
        setMelodyCursor({ phrase: 'A', index: idx });
        playRhythmTone(note, 'triangle', 0.42, true);
      }, idx * stepMs);
    });

    let totalMs = phraseA.length * stepMs + 350;
    if (phraseB) {
      const gapStart = phraseA.length * stepMs + 650;
      scheduleTimeout(() => setMelodyCursor({ phrase: null, index: -1 }), phraseA.length * stepMs + 150);
      phraseB.forEach((note, idx) => {
        scheduleTimeout(() => {
          setMelodyCursor({ phrase: 'B', index: idx });
          playRhythmTone(note, 'triangle', 0.42, true);
        }, gapStart + idx * stepMs);
      });
      totalMs = gapStart + phraseB.length * stepMs + 350;
    }

    scheduleTimeout(() => {
      setMelodyCursor({ phrase: null, index: -1 });
      setRhythmPlaying(false);
    }, totalMs);
  };

  if (!meta) return null;

  if (view === 'levels') {
    const unlockedLevel = stat.unlockedLevel || 1;
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="bg-white px-4 py-3.5 rounded-2xl border border-slate-200 flex items-center justify-between">
            <button onClick={onBack} className="flex items-center gap-1.5 font-bold text-slate-600">
              <ArrowLeft size={20} /> Atölye
            </button>
            <div className="font-extrabold text-orange-700">{meta.emoji} {meta.title}</div>
            <div className="text-xs font-bold bg-orange-50 text-orange-700 px-2.5 py-1 rounded-xl">
              {roundCount} Tur
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-sm text-orange-950">
            Her seviyede <strong>{roundCount} tur</strong> tamamla. Sonraki seviye için en az
            <strong> 4 doğru</strong> yapmalısın.
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((lvl) => {
              const unlocked = lvl <= unlockedLevel;
              const stars = stat.levelStars?.[lvl] || 0;
              return (
                <div
                  key={lvl}
                  className={`p-4 rounded-3xl border-2 flex items-center justify-between gap-3 ${
                    unlocked ? 'bg-white border-orange-200' : 'bg-slate-100 border-dashed border-slate-200 opacity-70'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black ${unlocked ? 'bg-orange-500 text-white' : 'bg-slate-300'}`}>
                        {unlocked ? lvl : <Lock size={14} />}
                      </span>
                      <strong>Seviye {lvl}</strong>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 pl-10">Yeni görevler ve daha fazla bilgi yükü</p>
                  </div>
                  {unlocked ? (
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex">
                        {[1, 2, 3].map((star) => (
                          <Star key={star} size={16} className={star <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'} />
                        ))}
                      </div>
                      <button onClick={() => startLevel(lvl)} className="px-4 py-2.5 rounded-xl bg-orange-500 text-white font-bold">
                        Başlat
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">Sv. {lvl - 1} tamamlanınca açılır</span>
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
      <div className="min-h-screen bg-slate-50 p-4 pb-28 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          {summary?.passed ? <CheckCircle2 size={48} className="mx-auto text-emerald-600" /> : <XCircle size={48} className="mx-auto text-rose-500" />}
          <h1 className="text-2xl font-black">Seviye {level} Tamamlandı</h1>
          <p className="text-slate-600">{summary.correct}/{summary.total} doğru</p>
          {summary.passed && summary.nextLevel && (
            <button onClick={() => startLevel(summary.nextLevel)} className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-bold">
              Sonraki Seviye
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => startLevel(level)} className="py-3 rounded-2xl bg-orange-500 text-white font-bold">Tekrarla</button>
            <button onClick={() => setView('levels')} className="py-3 rounded-2xl border border-slate-200 text-slate-700 font-bold">Seviyeler</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-2.5 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-2.5 sm:space-y-4">
        <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              voiceService.stop();
              clearScheduledTimeouts();
              if (adventureMission) onBack();
              else setView('levels');
            }}
            className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft size={18} /> {adventureMission ? 'Harita' : 'Seviye'}
          </button>
          <div className="text-center min-w-0">
            {adventureMission && (
              <div className="text-[11px] font-black text-teal-700 truncate">
                Macera · Durak {adventureMission.node.step} · {adventureMission.node.title}
              </div>
            )}
            <strong className="text-sm text-slate-900 tabular-nums">
              {roundIndex + 1} / {roundCount}
            </strong>
          </div>
          <div className="flex items-center gap-1">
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
                  promptText: meta.prompt,
                  explanation: round.hint,
                  correctOptionId: 'solution',
                  visualData: round,
                }}
                onSaved={onProfileUpdated}
              />
            )}
            <button onClick={() => setShowHint((value) => !value)} aria-label="İpucunu göster" className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Lightbulb size={18} />
            </button>
          </div>
        </div>

        {showHint && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-sm font-semibold text-amber-900">
            {round?.hint}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 space-y-3 sm:space-y-4">
          <p className="font-extrabold text-slate-900 text-sm sm:text-base text-center">{meta.prompt}</p>

          {gameId === 'rotate_look' && round && (
            <RotateGrid round={round} selected={selected} size={round.size} isChecked={isChecked}
              sourceVisible={memoryVisible}
              onSelect={(index) => setSelected((prev) => prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index])}
            />
          )}

          {gameId === 'constellation' && round && (
            <>
              {memoryVisible ? (
                <div className="text-center text-sm font-bold text-indigo-700">
                  Yıldızları sırayla izle
                </div>
              ) : null}
              <div
                className="grid gap-2 max-w-sm mx-auto"
                style={{ gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: round.size * round.size }, (_, index) => {
                  const seqIndex = round.sequence.indexOf(index);
                  const active =
                    constellationStep >= 0 &&
                    seqIndex === constellationStep &&
                    round.sequence[constellationStep] === index;
                  const selectedIndex = sequenceInput.indexOf(index);
                  return (
                    <button
                      key={index}
                      disabled={memoryVisible || isChecked}
                      onClick={() => setSequenceInput((prev) => [...prev, index])}
                      className={`aspect-square rounded-full border-2 flex items-center justify-center text-lg font-black ${
                        active ? 'bg-indigo-500 border-indigo-700 text-white scale-110'
                        : selectedIndex >= 0 ? 'bg-amber-100 border-amber-500 text-amber-800'
                        : 'bg-slate-50 border-slate-200 text-slate-300'
                      }`}
                      aria-label={`${index + 1}. yıldız`}
                    >
                      {active ? seqIndex + 1 : selectedIndex >= 0 ? selectedIndex + 1 : '•'}
                    </button>
                  );
                })}
              </div>
              {!memoryVisible && !isChecked && (
                <button onClick={() => setSequenceInput([])} className="w-full text-xs font-bold text-slate-500">
                  Seçimi Temizle
                </button>
              )}
            </>
          )}

          {gameId === 'memory_wheel' && round && (
            <div className="space-y-4 text-center">
              {round.reverse && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black">
                  ↩️ TERSTEN YAZMA TURU (Sondan Başa!)
                </div>
              )}
              {memoryVisible ? (
                <div className="flex justify-center gap-2 flex-wrap">
                  {round.numbers.map((number, index) => (
                    <span key={index} className="w-12 h-12 rounded-2xl bg-cyan-500 text-white text-xl font-black flex items-center justify-center shadow-xs">
                      {number}
                    </span>
                  ))}
                </div>
              ) : (
                <Eye className="mx-auto text-cyan-500" size={32} />
              )}
              {!memoryVisible && (
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  inputMode="numeric"
                  placeholder={round.reverse ? 'Sayıları SONDAN BAŞA yaz...' : 'Sayıları sırasıyla yaz...'}
                  className="w-full max-w-sm px-4 py-3 rounded-xl border-2 border-slate-300 text-center text-xl font-bold"
                />
              )}
            </div>
          )}

          {gameId === 'balance_scale' && round && (
            <div className="space-y-4">
              {round.rules?.length > 0 && (
                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 flex flex-wrap items-center justify-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wide text-indigo-700">
                    Ağırlık Kuralı:
                  </span>
                  {round.rules.map((rule, rIdx) => {
                    const heavy = BALANCE_TOKENS[rule.heavy] || BALANCE_TOKENS.square;
                    const light = BALANCE_TOKENS[rule.light] || BALANCE_TOKENS.circle;
                    return (
                      <div key={rIdx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-indigo-100">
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

              <div className="grid grid-cols-3 gap-3 items-end">
                <div className="text-center">
                  <div className="min-h-24 border-b-4 border-slate-700 bg-slate-50/70 rounded-t-xl flex flex-wrap items-end justify-center gap-1.5 p-2">
                    {(round.leftItems || Array(round.left).fill('circle')).map((token, i) => {
                      const cfg = BALANCE_TOKENS[token] || BALANCE_TOKENS.circle;
                      return <ShapeSvg key={i} shape={cfg.shape} color={cfg.color} size={26} />;
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelected(['left'])}
                    className={`mt-3 w-full py-3 rounded-xl border-2 font-black cursor-pointer ${
                      selected[0] === 'left' ? 'bg-emerald-100 border-emerald-500 text-emerald-900' : 'border-slate-200'
                    }`}
                  >
                    Sol Daha Ağır
                  </button>
                </div>
                <div className="text-center font-black text-3xl text-slate-500 pb-12">⚖️</div>
                <div className="text-center">
                  <div className="min-h-24 border-b-4 border-slate-700 bg-slate-50/70 rounded-t-xl flex flex-wrap items-end justify-center gap-1.5 p-2">
                    {(round.rightItems || Array(round.right).fill('circle')).map((token, i) => {
                      const cfg = BALANCE_TOKENS[token] || BALANCE_TOKENS.circle;
                      return <ShapeSvg key={i} shape={cfg.shape} color={cfg.color} size={26} />;
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelected(['right'])}
                    className={`mt-3 w-full py-3 rounded-xl border-2 font-black cursor-pointer ${
                      selected[0] === 'right' ? 'bg-violet-100 border-violet-500 text-violet-900' : 'border-slate-200'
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
                className={`w-full py-3 rounded-xl border-2 font-black cursor-pointer ${
                  selected[0] === 'equal' ? 'bg-amber-100 border-amber-500 text-amber-900' : 'border-slate-200'
                }`}
              >
                İki Taraf Eşit
              </button>
            </div>
          )}

          {gameId === 'rhythm_repeat' && round && (
            <div className="space-y-4">
              <button
                onClick={playRhythm}
                disabled={rhythmPlaying}
                className="mx-auto px-5 py-3 rounded-2xl bg-fuchsia-600 text-white font-bold flex items-center gap-2"
              >
                <Volume2 size={18} /> {rhythmPlaying ? 'Dinle...' : 'Ritmi Çal'}
              </button>
              {rhythmError && <p role="alert" className="text-center text-sm font-bold text-rose-700">{rhythmError}</p>}
              <div aria-live="polite" className="min-h-12 rounded-xl bg-fuchsia-50 p-3 text-center">
                <span className="mr-2 text-xs font-bold text-fuchsia-700">Senin sıran:</span>
                {sequenceInput.length > 0
                  ? sequenceInput.map((tone, index) => (
                    <span key={`${tone}-${index}`} className="mx-0.5 inline-flex w-7 h-7 items-center justify-center rounded-full bg-white text-sm font-black text-fuchsia-800">
                      {tone}
                    </span>
                  ))
                  : <span className="text-xs text-slate-500">Henüz nota seçmedin</span>}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {round.tones.map((tone) => (
                  <button
                    key={tone}
                    disabled={isChecked}
                    onClick={() => handleRhythmTone(tone)}
                    className="aspect-square rounded-2xl bg-fuchsia-50 border-2 border-fuchsia-300 text-fuchsia-800 text-xl font-black"
                  >
                    {tone}
                  </button>
                ))}
              </div>
              {!isChecked && sequenceInput.length > 0 && (
                <button onClick={() => setSequenceInput([])} className="w-full text-xs font-bold text-slate-500">
                  Ritmi Temizle
                </button>
              )}
            </div>
          )}

          {gameId === 'auditory_memory' && round && (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-900 border border-sky-200 text-xs font-black">
                🎧 {round.titleBadge}
              </div>
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                {round.instruction}
              </p>

              <div className="flex flex-col items-center gap-2 py-2">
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
                <span className="text-xs font-bold text-slate-400">
                  {audioReplaysUsed === 0
                    ? 'Önce “Sesi Dinle” düğmesine bas.'
                    : `Dinlenen öğe sayısı: ${round.spokenItems?.length || 0}`}
                </span>
              </div>

              {isChecked && (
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
              )}

              <input
                value={input}
                disabled={isChecked || audioReplaysUsed === 0}
                onChange={(event) => setInput(event.target.value)}
                inputMode={round.mode === 'letter_number' ? 'text' : 'numeric'}
                placeholder={
                  round.mode === 'letter_number'
                    ? 'Önce rakamlar, sonra harfler (örn: 24AK)'
                    : round.mode === 'backward_digits'
                      ? 'Duyduğun sayıları TERSTEN yaz...'
                      : 'Duyduğun sayıları SIRAYLA yaz...'
                }
                className="w-full max-w-sm mx-auto block px-4 py-3 rounded-xl border-2 border-slate-300 text-center text-xl font-black uppercase tracking-widest disabled:bg-slate-100"
              />
            </div>
          )}

          {gameId === 'melody_ear' && round && (
            <div className="space-y-4 text-center">
              <p className="text-sm font-semibold text-slate-600 max-w-md mx-auto">
                {round.instruction}
              </p>

              <button
                type="button"
                onClick={playMelodyComparison}
                disabled={rhythmPlaying}
                className="mx-auto px-6 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-black flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Volume2 size={20} />
                {rhythmPlaying
                  ? melodyCursor.phrase === 'B'
                    ? '2. Ezgi Çalıyor...'
                    : '1. Ezgi Çalıyor...'
                  : round.phraseB
                    ? 'İki Ezgiyi Dinle'
                    : 'Ezgiyi Dinle'}
              </button>

              {rhythmError && (
                <p role="alert" className="text-center text-sm font-bold text-rose-700">
                  {rhythmError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 py-1">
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
                      {round.phraseB.map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-4 h-4 rounded-full transition-transform ${
                            melodyCursor.phrase === 'B' && melodyCursor.index === idx
                              ? 'bg-fuchsia-600 scale-125'
                              : 'bg-fuchsia-200'
                          }`}
                        />
                      ))}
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
                      disabled={isChecked}
                      onClick={() => setSelected([opt.id])}
                      className={`py-3.5 px-4 rounded-2xl border-2 font-black text-sm transition cursor-pointer ${
                        isCorrectOpt
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                          : isWrongSelected
                            ? 'bg-rose-100 border-rose-500 text-rose-900'
                            : active
                              ? 'bg-violet-100 border-violet-600 text-violet-950'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300'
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

        {!isChecked ? (
          <button
            onClick={checkAnswer}
            disabled={
              (gameId === 'rotate_look' && selected.length === 0) ||
              (gameId === 'constellation' && sequenceInput.length === 0) ||
              (gameId === 'memory_wheel' && (memoryVisible || input.trim() === '')) ||
              (gameId === 'balance_scale' && selected.length === 0) ||
              (gameId === 'rhythm_repeat' && sequenceInput.length === 0) ||
              (gameId === 'auditory_memory' && (audioReplaysUsed === 0 || input.trim() === '')) ||
              (gameId === 'melody_ear' && selected.length === 0)
            }
            className="w-full py-3.5 rounded-2xl bg-orange-600 text-white font-extrabold disabled:opacity-50"
          >
            Cevabı Kontrol Et
          </button>
        ) : (
          <div className="space-y-3">
            {round && (
              <div
                className={`rounded-2xl border-2 p-3.5 text-sm font-semibold ${
                  getAnswer()
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="font-black mb-0.5">
                  {getAnswer() ? '✓ Harika! Doğru Cevap' : 'Çözüm İpucu:'}
                </div>
                {round.hint}
              </div>
            )}
            <button onClick={nextRound} className="w-full py-3.5 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer">
              {roundIndex + 1 < roundCount ? 'Sonraki Tur' : 'Özeti Gör'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
