import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';

const BUTTON_THEMES = {
  indigo: 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-indigo-600/25',
  emerald: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-emerald-600/25',
  amber: 'bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white shadow-amber-500/25',
  rose: 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-rose-600/25',
  orange: 'bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white shadow-orange-600/25',
};

/**
 * Mobil ve tablette ekranın en altına sabitlenen (fixed bottom-0) geri bildirim & Sonraki Soru çubuğu.
 * Çocuk kaydırma yapmadan açıklamayı görüp başparmağıyla anında ilerleyebilir;
 * çift tıklama koruması (lockedRef) iki soru birden atlanmasını engeller.
 */
export function StickyFeedbackBar({
  isCorrect,
  title,
  explanation,
  onSpeak,
  onNext,
  nextLabel = 'Sonraki Soru',
  accent = 'indigo',
  maxWidthClass = 'max-w-2xl',
  questionKey = '',
}) {
  const lockedRef = useRef(false);
  const unlockTimerRef = useRef(null);
  const [expandedKey, setExpandedKey] = useState(null);
  const expanded = expandedKey === questionKey;

  useEffect(() => {
    lockedRef.current = false;
    if (unlockTimerRef.current) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, [questionKey]);

  useEffect(() => () => {
    if (unlockTimerRef.current) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, []);

  const handleNextClick = () => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    onNext?.();
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => {
      lockedRef.current = false;
      unlockTimerRef.current = null;
    }, 350);
  };

  const buttonTone = BUTTON_THEMES[accent] || BUTTON_THEMES.indigo;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`bottom-bar-enter fixed bottom-0 inset-x-0 z-40 border-t-2 shadow-[0_-10px_30px_-8px_rgba(15,23,42,0.2)] backdrop-blur-md ${
        isCorrect
          ? 'bg-emerald-50/96 border-emerald-400'
          : 'bg-amber-50/96 border-amber-400'
      }`}
    >
      <div
        className={`w-full ${maxWidthClass} mx-auto px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4`}
      >
        <div className="flex items-start gap-2 sm:gap-2.5 min-w-0 flex-1">
          {isCorrect ? (
            <CheckCircle2 size={21} className="text-emerald-600 shrink-0 mt-0.5 sm:w-6 sm:h-6" />
          ) : (
            <XCircle size={21} className="text-amber-600 shrink-0 mt-0.5 sm:w-6 sm:h-6" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div
                className={`font-extrabold text-xs sm:text-base leading-tight truncate ${
                  isCorrect ? 'text-emerald-950' : 'text-amber-950'
                }`}
              >
                {title}
              </div>
              {typeof onSpeak === 'function' && (
                <button
                  type="button"
                  onClick={onSpeak}
                  aria-label="Çözümü sesli dinle"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/90 border border-slate-200 text-[11px] sm:text-xs font-bold text-slate-700 hover:bg-white shrink-0 cursor-pointer !min-h-0"
                >
                  <Volume2 size={12} />
                  <span>Dinle</span>
                </button>
              )}
            </div>
            {explanation && (
              <p
                onClick={() =>
                  setExpandedKey((prev) => (prev === questionKey ? null : questionKey))
                }
                className={`text-xs sm:text-sm text-slate-700 mt-0.5 leading-snug break-words cursor-pointer ${
                  expanded ? '' : 'line-clamp-2 sm:line-clamp-3'
                }`}
              >
                {explanation}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextClick}
          className={`w-full sm:w-auto min-h-[48px] sm:min-h-[46px] px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-md transition active:scale-[0.98] touch-manipulation whitespace-nowrap ${buttonTone}`}
        >
          <span>{nextLabel}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

/**
 * Deneme sınavları (MiniExamRunner / TabletSimulation) için mobilde her zaman ekranın en altına sabitlenen
 * "Onayla ve Geç" / "Sınavı Bitir" çubuğu.
 */
export function StickyExamActionBar({
  disabled,
  label,
  hintText = 'Bir seçenek işaretle',
  onConfirm,
  maxWidthClass = 'max-w-3xl',
  questionKey = '',
}) {
  const lockedRef = useRef(false);
  const unlockTimerRef = useRef(null);

  useEffect(() => {
    lockedRef.current = false;
    if (unlockTimerRef.current) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, [questionKey]);

  useEffect(() => () => {
    if (unlockTimerRef.current) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
  }, []);

  const handleConfirmClick = () => {
    if (disabled || lockedRef.current) return;
    lockedRef.current = true;
    onConfirm?.();
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => {
      lockedRef.current = false;
      unlockTimerRef.current = null;
    }, 350);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_24px_-8px_rgba(15,23,42,0.14)] lg:static lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:shadow-none">
      <div
        className={`w-full ${maxWidthClass} mx-auto px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:p-0`}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={handleConfirmClick}
          className="w-full min-h-[50px] sm:min-h-[52px] py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-500 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed shadow-sm touch-manipulation"
        >
          <span>{disabled ? hintText : label}</span>
          {!disabled && <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
}
