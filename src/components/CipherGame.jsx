import { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Star,
  Lock,
  Play,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { CIPHER_LEVEL_INFO, generateCipherTour } from '../engines/cipherEngine';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { getGradeLabel, GRADE_RULES } from '../config/gradeRules';
import SpeedModeToggle from './SpeedModeToggle';
import { FlagQuestionButton } from './FlagQuestionButton';
import { GameHeader } from './GameHeader';
import { useGameKeyboard } from '../hooks/useGameKeyboard';
import {
  CipherSymbol,
  CipherSymbolStrip,
  CipherText,
  cipherTextForSpeech,
} from './CipherSymbol';
import {
  useHelperAvatar,
  useHelperAvatarSession,
} from '../context/HelperAvatarContext';
import { buildGuidingHint } from '../config/pedagogicalHelper';

const TOUR_COUNT = 10;

function SymbolStrip({ items, size = 'md' }) {
  return <CipherSymbolStrip symbols={items} size={size} />;
}

const CIPHER_CUE_META = {
  reverse: { symbol: '⇄', tone: 'bg-rose-50 border-rose-200 text-rose-700', label: 'Ters yön' },
  swap_ends: { symbol: '↔', tone: 'bg-violet-50 border-violet-200 text-violet-700', label: 'Uç değişimi' },
  machine: { symbol: '⚙', tone: 'bg-indigo-50 border-indigo-200 text-indigo-700', label: 'Makine kuralı' },
  double_machine: { symbol: '⚙ + ⇄', tone: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700', label: 'Çift kural' },
  shuffled: { symbol: '🔀', tone: 'bg-amber-100 border-amber-300 text-amber-800', label: 'Karışık tablo' },
};

function DigitStrip({ items, size = 'md', highlight = false }) {
  const list = Array.isArray(items) ? items : [];
  const isDense = list.length >= 5;
  const isFour = list.length === 4;
  const boxCls =
    size === 'sm'
      ? isDense
        ? 'w-6 h-7 sm:w-8 sm:h-9 text-xs sm:text-base rounded-lg'
        : isFour
          ? 'w-7 h-8 sm:w-8 sm:h-9 text-sm sm:text-base rounded-lg'
          : 'w-8 h-9 text-base rounded-lg'
      : size === 'lg'
        ? 'w-11 h-12 sm:w-12 sm:h-14 text-xl sm:text-2xl rounded-2xl'
        : isDense
          ? 'w-8 h-9 sm:w-9 sm:h-10 text-base sm:text-lg rounded-xl'
          : 'w-9 h-10 text-lg rounded-xl';

  return (
    <div className={`flex items-center justify-center ${isDense ? 'gap-1' : 'gap-1 sm:gap-1.5'} flex-nowrap`}>
      {list.map((d, i) => (
        <span
          key={i}
          className={`${boxCls} shrink-0 font-black flex items-center justify-center border ${
            highlight
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-indigo-50/70 border-indigo-200 text-indigo-800'
          }`}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

export function CipherGame({
  profile,
  onBack,
  onProfileUpdated,
  onToggleVoice,
}) {
  const speedSeconds = GRADE_RULES[profile?.grade || 1]?.timePerQuestionSec || 45;
  const [view, setView] = useState('levels'); // 'levels' | 'playing' | 'summary'
  const [level, setLevel] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [summary, setSummary] = useState(null);
  const [isSpeedMode, setIsSpeedMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(speedSeconds);
  const startRef = useRef(0);
  const handleSelectOptionRef = useRef(null);
  const { celebrateCorrect, encourageWrong, announceSummary } = useHelperAvatar();

  useEffect(() => {
    return () => voiceService.stop();
  }, [view]);

  const stat = profile?.stats?.cipher || { unlockedLevel: 1, levelStars: {} };
  const unlockedLevel = stat.unlockedLevel || 1;
  const currentQ = questions[idx];

  useHelperAvatarSession({
    visible: view === 'playing' || view === 'summary',
    mode: view === 'summary' ? 'summary' : 'practice',
    questionKey: view === 'playing' && currentQ ? `cipher_${level}_${idx}_${currentQ.id || idx}` : '',
    questionText: currentQ ? cipherTextForSpeech(currentQ.voiceText || currentQ.promptText || '') : '',
    hintText: currentQ ? buildGuidingHint({ question: currentQ, category: 'cipher' }) : '',
    category: 'cipher',
    isAnswered: selectedId !== null,
    autoSpeak: view === 'playing',
  });

  const startLevel = (lvl) => {
    if (profile?.voiceEnabled) soundService.playClick();
    const list = generateCipherTour(profile?.grade || 1, lvl, TOUR_COUNT);
    setLevel(lvl);
    setQuestions(list);
    setIdx(0);
    setSelectedId(null);
    setCorrectCount(0);
    setStreak(0);
    setTotalTimeMs(0);
    setTimeLeft(speedSeconds);
    setSummary(null);
    startRef.current = Date.now();
    setView('playing');
  };

  const handleSelectOption = (optId) => {
    if (selectedId || !currentQ) return;
    setSelectedId(optId);
    const isCorrect = optId === currentQ.correctOptionId;
    const elapsed = Date.now() - startRef.current;

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setTotalTimeMs((t) => t + elapsed);

    storageService.recordAnswer(profile.id, {
      category: 'cipher',
      isCorrect,
      responseTimeMs: elapsed,
      question: currentQ,
    });
    onProfileUpdated();

    const nextStreak = isCorrect ? streak + 1 : 0;
    if (profile?.voiceEnabled) {
      if (isCorrect) soundService.playCorrect(nextStreak);
      else soundService.playWrong();
    }
    window.setTimeout(() => {
      if (isCorrect) celebrateCorrect(nextStreak);
      else encourageWrong('cipher');
    }, 220);
  };

  useEffect(() => {
    handleSelectOptionRef.current = handleSelectOption;
  });

  useEffect(() => {
    if (!isSpeedMode || view !== 'playing' || !currentQ || selectedId !== null) return undefined;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(() => handleSelectOptionRef.current?.('__TIMEOUT__'), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isSpeedMode, view, currentQ, selectedId, idx, level]);

  const handleNext = () => {
    voiceService.stop();
    if (idx + 1 < questions.length) {
      const next = idx + 1;
      setIdx(next);
      setSelectedId(null);
      setTimeLeft(speedSeconds);
      startRef.current = Date.now();
      if (profile?.voiceEnabled) {
        soundService.playClick();
      }
    } else {
      const outcome = storageService.recordTourCompletion(profile.id, {
        category: 'cipher',
        level,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary({
        ...outcome,
        correct: correctCount,
        total: questions.length,
        avgTimeSec: Number((totalTimeMs / questions.length / 1000).toFixed(1)),
      });
      if (profile?.voiceEnabled) soundService.playFanfare();
      setView('summary');
      window.setTimeout(() => {
        announceSummary({
          areaTitle: 'Şifreleme ve Kodlama',
          category: 'cipher',
          correct: correctCount,
          total: questions.length,
          studentName: profile?.name,
        });
      }, 420);
    }
  };

  useGameKeyboard({
    enabled: view === 'playing' && Boolean(currentQ),
    options: currentQ?.options || [],
    canSelect: selectedId === null,
    canNext: selectedId !== null,
    onSelect: handleSelectOption,
    onNext: handleNext,
  });

  // ==========================================
  // EKRAN 1: SEVİYE SEÇİMİ
  // ==========================================
  if (view === 'levels') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Testler
            </button>
            <div className="font-extrabold text-amber-700 flex items-center gap-1.5">
              <KeyRound size={18} /> Şifreleme ve Kodlama • {getGradeLabel(profile.grade)}
            </div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700">
              {TOUR_COUNT} Soru
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-950 font-medium">
            Her seviyede <strong>{TOUR_COUNT} benzersiz şifreleme sorusu</strong> çözülür. Sonraki seviyenin kilidini açmak için en az{' '}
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
            {CIPHER_LEVEL_INFO.map((lvl) => {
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
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">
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
  // EKRAN 2: KOMPAKT 2 SÜTUNLU ŞİFRELEME EKRANI
  // ==========================================
  if (view === 'playing' && currentQ) {
    const isAnswered = selectedId !== null;
    const isCorrect = selectedId === currentQ.correctOptionId;

    return (
      <div className="min-h-screen bg-[#f6f8fc] px-2.5 pt-2 sm:p-5 pb-28 sm:pb-28 flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-2.5 sm:space-y-3.5">
          <GameHeader
            backLabel="Seviyeler"
            onBack={() => {
              voiceService.stop();
              setView('levels');
            }}
            title={`Şifreleme Sv. ${level}`}
            progressText={`Soru ${idx + 1} / ${questions.length}`}
            progressPct={((idx + 1) / questions.length) * 100}
            accent="amber"
            streak={streak}
            stars={profile.stars}
            voiceEnabled={profile.voiceEnabled}
            onToggleVoice={onToggleVoice}
            isSpeedMode={isSpeedMode}
            timeLeft={timeLeft}
            flagNode={
              <FlagQuestionButton
                profile={profile}
                category="cipher"
                grade={profile.grade}
                level={level}
                question={currentQ}
                onSaved={onProfileUpdated}
              />
            }
          />

          {/* Yönerge */}
          <div className="flex items-center justify-between gap-2.5 bg-amber-50 border border-amber-200 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl">
            <div className="flex items-center gap-2 min-w-0">
              {CIPHER_CUE_META[currentQ.visualCue] && (
                <span
                  role="img"
                  aria-label={CIPHER_CUE_META[currentQ.visualCue].label}
                  className={`inline-flex items-center px-2 py-0.5 rounded-xl border text-xs font-black shrink-0 ${CIPHER_CUE_META[currentQ.visualCue].tone}`}
                >
                  {CIPHER_CUE_META[currentQ.visualCue].symbol}
                </span>
              )}
              <p className="font-bold text-amber-950 text-xs sm:text-base leading-snug">{currentQ.promptText}</p>
            </div>
            <button
              type="button"
              onClick={() => voiceService.speak(currentQ.voiceText || currentQ.promptText, { category: 'cipher', force: true })}
              title="Sesli Dinle"
              aria-label="Soruyu sesli dinle"
              className="p-1.5 sm:p-2 rounded-xl bg-amber-500 text-white hover:bg-amber-600 shrink-0 cursor-pointer"
            >
              <Volume2 size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>

          {/* MASAÜSTÜNDE 2 SÜTUN, MOBİLDE TEK SÜTUN */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 items-start">
            {/* SOL PANEL: İPUÇLARI / SÖZLÜK / KARIŞIK TABLO */}
            <div className="lg:col-span-7 bg-white p-4 rounded-3xl shadow-xs border border-slate-200 space-y-3">
              {/* 1) Şifre Sözlüğü (Seviye 1 ve Seviye 4 Makine) */}
              {currentQ.legend && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
                    Şifre Sözlüğü
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {currentQ.legend.map((pair, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center bg-slate-50 border-2 border-slate-200 rounded-2xl px-3.5 py-2 min-w-[66px]"
                      >
                        <CipherSymbol symbol={pair.symbol} size={32} />
                        <span className="text-xs text-slate-400 font-bold my-0.5">↓</span>
                        <span className="text-lg font-black text-indigo-700">{pair.digit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Şifre Makinesi / Dönüşüm Örneği */}
              {currentQ.machineExample && (
                <div className="bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl p-2.5 sm:p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700">
                    <Sparkles size={14} /> Örnek Dönüşüm (Kuralı Keşfet!)
                  </div>
                  <div className="flex items-center justify-center gap-2 sm:gap-3 flex-nowrap">
                    <SymbolStrip items={currentQ.machineExample.symbols} size="sm" />
                    <ArrowRight size={16} className="text-indigo-500 shrink-0" />
                    <DigitStrip items={currentQ.machineExample.digits} size="sm" highlight />
                  </div>
                </div>
              )}

              {/* 2) Örnek Satırlar (Seviye 2 ve Seviye 4 Ters Kod) */}
              {currentQ.clueRows && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
                      Örnek Şifreler
                    </span>
                    {CIPHER_CUE_META[currentQ.visualCue] && (
                      <span className={`px-2 py-0.5 rounded-xl border text-[11px] font-black ${CIPHER_CUE_META[currentQ.visualCue].tone}`}>
                        {CIPHER_CUE_META[currentQ.visualCue].symbol}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {currentQ.clueRows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex items-center justify-between gap-1.5 sm:gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-2.5 py-2 sm:px-3"
                      >
                        <SymbolStrip items={row.symbols} size="sm" />
                        <ArrowRight size={15} className="text-slate-400 shrink-0" />
                        <DigitStrip items={row.digits} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3) Karışık Kod Tablosu (Seviye 3 ve Seviye 5) */}
              {currentQ.symbolRows && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-extrabold uppercase tracking-wide text-slate-400">
                    <span>Sembol Satırları</span>
                    <span>Karışık Kodlar 🔀</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5">
                    <div className="space-y-2">
                      {currentQ.symbolRows.map((row, rIdx) => {
                        const isTarget = rIdx === currentQ.highlightRowIndex;
                        return (
                          <div
                            key={rIdx}
                            className={`px-1.5 py-2 sm:p-2 rounded-2xl border-2 flex items-center justify-center relative min-h-[48px] sm:min-h-[54px] ${
                              isTarget
                                ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            {isTarget && (
                              <span className="absolute -top-2.5 left-2 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black leading-none">
                                Hedef
                              </span>
                            )}
                            <SymbolStrip items={row} size="sm" />
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      {currentQ.shuffledCodes.map((code, cIdx) => (
                        <div
                          key={cIdx}
                          className="px-1.5 py-2 sm:p-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/35 flex items-center justify-center min-h-[48px] sm:min-h-[54px]"
                        >
                          <DigitStrip items={code} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* SAĞ PANEL: HEDEF SORU + ŞIKLAR */}
            <div className="lg:col-span-5 space-y-3">
              {/* Hedef Soru Kutusu */}
              <div className="bg-white p-3.5 rounded-3xl shadow-xs border-2 border-amber-300 text-center space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wide text-amber-700">
                  Şifresi İstenen Dizi
                </div>
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  {currentQ.target.type === 'symbols' ? (
                    <SymbolStrip items={currentQ.target.values} size="md" />
                  ) : (
                    <DigitStrip items={currentQ.target.values} size="md" highlight />
                  )}
                  <ArrowRight size={18} className="text-amber-500" />
                  <span className="w-10 h-10 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 text-amber-600 font-black text-xl flex items-center justify-center">
                    ?
                  </span>
                </div>
              </div>

              {/* Şıklar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {currentQ.options.map((opt) => {
                  let btnStyle =
                    'bg-white border-slate-200 hover:border-amber-400 hover:bg-amber-50/30';
                  if (isAnswered) {
                    if (opt.id === currentQ.correctOptionId) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 feedback-pop';
                    } else if (opt.id === selectedId) {
                      btnStyle = 'bg-red-50 border-red-500 ring-2 ring-red-200 feedback-shake';
                    } else {
                      btnStyle = 'bg-white border-slate-200 opacity-50';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`min-h-[54px] sm:min-h-[60px] px-3 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 sm:gap-3 transition cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-black text-xs flex items-center justify-center shrink-0">
                        {opt.id}
                      </span>
                      <div className="flex-1 flex justify-center overflow-hidden">
                        {opt.type === 'digits' ? (
                          <DigitStrip items={opt.values} size="sm" />
                        ) : (
                          <SymbolStrip items={opt.values} size="sm" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SONUÇ VE SONRAKİ SORU KARTI */}
          {isAnswered && (
            <div
              className={`relative z-20 shadow-md p-3.5 sm:p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {isCorrect ? (
                  <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div
                      className={`font-extrabold text-sm sm:text-base ${
                        isCorrect ? 'text-emerald-900' : 'text-amber-950'
                      }`}
                    >
                      {isCorrect
                        ? 'Harika! Doğru Şifre (+10 ⭐)'
                        : selectedId === '__TIMEOUT__'
                        ? `Süre doldu — Doğru Cevap: ${currentQ.correctOptionId} şıkkı`
                        : `Doğru Cevap: ${currentQ.correctOptionId} şıkkı`}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        voiceService.speak(cipherTextForSpeech(currentQ.explanation), {
                          dynamic: true,
                          force: true,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
                    >
                      <Volume2 size={13} /> Çözümü Dinle
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed break-words">
                    <CipherText text={currentQ.explanation} />
                  </p>
                </div>
              </div>

              <button
                onClick={handleNext}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {idx + 1 < questions.length ? 'Sonraki Soru' : 'Turu Bitir'}{' '}
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // EKRAN 3: TUR ÖZETİ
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
                ? `Şifreleme Seviye ${level} Tamamlandı!`
                : `Şifreleme Seviye ${level} Bitti`}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {summary.unlockedNewLevel
                ? `🎉 Tebrikler! Seviye ${summary.nextLevel} kilidi açıldı (+${summary.bonusStars} ⭐ bonus)!`
                : summary.passed
                ? `Harika şifre çözücü! (+${summary.bonusStars} ⭐ bonus)`
                : 'Sonraki seviye için 10 sorudan en az 8 doğru yapmalısın.'}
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
                onClick={() => startLevel(summary.nextLevel)}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
              >
                Seviye {summary.nextLevel} Turuna Geç →
              </button>
            )}
            <div className="flex gap-2.5">
              <button
                onClick={() => startLevel(level)}
                className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
              >
                Tekrar Çöz
              </button>
              <button
                onClick={() => setView('levels')}
                className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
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

  return null;
}