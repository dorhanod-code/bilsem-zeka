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

export function WorkshopGame({ profile, gameId, onBack, onProfileUpdated }) {
  const meta = GAME_META[gameId];
  const stat = profile?.stats?.[gameId] || { unlockedLevel: 1, levelStars: {} };
  const [level, setLevel] = useState(1);
  const [view, setView] = useState('levels');
  const [roundIndex, setRoundIndex] = useState(0);
  const [round, setRound] = useState(null);
  const [selected, setSelected] = useState([]);
  const [input, setInput] = useState('');
  const [sequenceInput, setSequenceInput] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [constellationStep, setConstellationStep] = useState(-1);
  const [rhythmPlaying, setRhythmPlaying] = useState(false);
  const [rhythmError, setRhythmError] = useState('');
  const [summary, setSummary] = useState(null);
  const roundStartRef = useRef(0);
  const timeoutIdsRef = useRef(new Set());
  const audioContextRef = useRef(null);
  const roundCount = 5;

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

  const getAudioContext = () => {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) throw new Error('Bu tarayıcı sesli ritim çalmayı desteklemiyor.');
    const context =
      audioContextRef.current && audioContextRef.current.state !== 'closed'
        ? audioContextRef.current
        : new AudioContextConstructor();
    audioContextRef.current = context;
    return context;
  };

  const playRhythmTone = (context, tone) => {
    const frequencies = { A: 261.63, B: 329.63, C: 392, D: 523.25 };
    const volume = profile.voiceEnabled
      ? Math.max(0, Math.min(1, profile.soundVolume ?? 0.7))
      : 0;
    if (!volume) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startTime = context.currentTime;
    oscillator.frequency.value = frequencies[tone];
    oscillator.type = 'sine';
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.12 * volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.3);
  };

  const handleRhythmTone = async (tone) => {
    if (isChecked) return;
    setSequenceInput((previous) => [...previous, tone]);
    if (!profile.voiceEnabled) return;
    try {
      const context = getAudioContext();
      await context.resume();
      playRhythmTone(context, tone);
    } catch (error) {
      setRhythmError(`Nota çalınamadı: ${error.message || 'bilinmeyen hata'}`);
    }
  };

  useEffect(() => () => {
    voiceService.stop();
    clearScheduledTimeouts();
    const context = audioContextRef.current;
    if (context && context.state !== 'closed') {
      context.close().catch((error) => console.warn('Atölye sesi kapatılamadı:', error));
    }
  }, []);

  const setupRound = (lvl, index) => {
    clearScheduledTimeouts();
    setRhythmPlaying(false);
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
      scheduleTimeout(() => setMemoryVisible(false), gradeDuration + lvl * 200);
    } else if (gameId === 'rotate_look') {
      scheduleTimeout(() => setMemoryVisible(false), profile.grade <= 2 ? 4000 : 3000);
    } else if (gameId === 'constellation') {
      const duration = profile.grade <= 2 ? 900 : 700;
      next.sequence.forEach((_, step) => {
        scheduleTimeout(() => setConstellationStep(step), step * duration);
      });
      scheduleTimeout(
        () => {
          setConstellationStep(-1);
          setMemoryVisible(false);
        },
        next.sequence.length * duration + 300
      );
    }
  };

  const startLevel = (lvl) => {
    if (profile?.voiceEnabled) soundService.playClick();
    setLevel(lvl);
    setRoundIndex(0);
    setCorrectCount(0);
    setSummary(null);
    setView('playing');
    setupRound(lvl, 0);
  };

  const getAnswer = () => {
    if (gameId === 'rotate_look') {
      return JSON.stringify([...selected].sort((a, b) => a - b)) ===
        JSON.stringify([...round.answer].sort((a, b) => a - b));
    }
    if (gameId === 'constellation') {
      return JSON.stringify(sequenceInput) === JSON.stringify(round.sequence);
    }
    if (gameId === 'memory_wheel') {
      return input.trim().replace(/[,.; ]+/g, '') === round.numbers.join('');
    }
    if (gameId === 'balance_scale') return selected[0] === round.answer;
    return JSON.stringify(sequenceInput) === JSON.stringify(round.sequence);
  };

  const checkAnswer = () => {
    if (isChecked || !round) return;
    const elapsed = Math.round(performance.now() - roundStartRef.current);
    const isCorrect = getAnswer();
    setIsChecked(true);
    if (isCorrect) setCorrectCount((count) => count + 1);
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
    if (profile?.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();
      voiceService.speak(isCorrect ? 'Harika, doğru cevap!' : round.hint);
    }
  };

  const nextRound = () => {
    if (roundIndex + 1 < roundCount) {
      const nextIndex = roundIndex + 1;
      setRoundIndex(nextIndex);
      setupRound(level, nextIndex);
    } else {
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
    }
  };

  const playRhythm = async () => {
    if (!round || rhythmPlaying) return;
    setRhythmPlaying(true);
    setRhythmError('');
    try {
      const context = getAudioContext();
      await context.resume();
      round.sequence.forEach((tone, index) => {
        scheduleTimeout(() => playRhythmTone(context, tone), index * 520);
      });
      scheduleTimeout(() => setRhythmPlaying(false), round.sequence.length * 520 + 350);
    } catch (error) {
      setRhythmPlaying(false);
      setRhythmError(`Sesli ritim başlatılamadı: ${error.message || 'bilinmeyen hata'}`);
    }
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
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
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
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-4">
        <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between">
          <button onClick={() => setView('levels')} className="text-slate-600 font-bold flex items-center gap-1">
            <ArrowLeft size={18} /> Seviye
          </button>
          <strong>{roundIndex + 1} / {roundCount}</strong>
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

        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
          <p className="font-extrabold text-slate-900 text-center">{meta.prompt}</p>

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
              {memoryVisible ? (
                <div className="flex justify-center gap-2 flex-wrap">
                  {round.numbers.map((number, index) => (
                    <span key={index} className="w-12 h-12 rounded-2xl bg-cyan-500 text-white text-xl font-black flex items-center justify-center">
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
                  placeholder="Sayıları sırasıyla yaz..."
                  className="w-full max-w-sm px-4 py-3 rounded-xl border-2 border-slate-300 text-center text-xl font-bold"
                />
              )}
            </div>
          )}

          {gameId === 'balance_scale' && round && (
            <div className="grid grid-cols-3 gap-3 items-end">
              <div className="text-center">
                <div className="h-24 border-b-4 border-slate-700 flex items-end justify-center gap-1 pb-2">
                  {Array.from({ length: round.left }, (_, i) => <span key={i} className="w-3 h-3 rounded-full bg-emerald-500" />)}
                </div>
                <button onClick={() => setSelected(['left'])} className={`mt-3 w-full py-3 rounded-xl border-2 font-black ${selected[0] === 'left' ? 'bg-emerald-100 border-emerald-500' : 'border-slate-200'}`}>Sol</button>
              </div>
              <div className="text-center font-black text-slate-500 pb-12">⚖️</div>
              <div className="text-center">
                <div className="h-24 border-b-4 border-slate-700 flex items-end justify-center gap-1 pb-2">
                  {Array.from({ length: round.right }, (_, i) => <span key={i} className="w-3 h-3 rounded-full bg-violet-500" />)}
                </div>
                <button onClick={() => setSelected(['right'])} className={`mt-3 w-full py-3 rounded-xl border-2 font-black ${selected[0] === 'right' ? 'bg-violet-100 border-violet-500' : 'border-slate-200'}`}>Sağ</button>
              </div>
            </div>
          )}

          {gameId === 'balance_scale' && round && (
            <button
              onClick={() => setSelected(['equal'])}
              className={`w-full py-3 rounded-xl border-2 font-black ${selected[0] === 'equal' ? 'bg-amber-100 border-amber-500' : 'border-slate-200'}`}
            >
              İki Taraf Eşit
            </button>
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
        </div>

        {!isChecked ? (
          <button
            onClick={checkAnswer}
            disabled={
              (gameId === 'rotate_look' && selected.length === 0) ||
              (gameId === 'constellation' && sequenceInput.length === 0) ||
              (gameId === 'memory_wheel' && (memoryVisible || input.trim() === '')) ||
              (gameId === 'balance_scale' && selected.length === 0) ||
              (gameId === 'rhythm_repeat' && sequenceInput.length === 0)
            }
            className="w-full py-3.5 rounded-2xl bg-orange-600 text-white font-extrabold disabled:opacity-50"
          >
            Cevabı Kontrol Et
          </button>
        ) : (
          <button onClick={nextRound} className="w-full py-3.5 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center gap-2">
            {roundIndex + 1 < roundCount ? 'Sonraki Tur' : 'Özeti Gör'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
