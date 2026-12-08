import { ArrowLeft, Flame, Layers, Star, Timer, Volume2, VolumeX } from 'lucide-react';

const BAR_COLORS = {
  indigo: 'bg-indigo-600',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-600',
  rose: 'bg-rose-500',
  lime: 'bg-lime-600',
  violet: 'bg-violet-600',
};

export function GameHeader({
  backLabel = 'Geri',
  onBack,
  title,
  progressText,
  progressPct = 0,
  accent = 'indigo',
  levelLabel,
  onSelectLevel,
  streak = 0,
  stars,
  voiceEnabled,
  onToggleVoice,
  flagNode = null,
  isSpeedMode = false,
  timeLeft = null,
}) {
  const barColor = BAR_COLORS[accent] || BAR_COLORS.indigo;
  const clampedPct = Math.max(0, Math.min(100, progressPct));

  return (
    <div className="space-y-1 sm:space-y-2">
      <header className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 px-2 sm:px-4 py-1 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2 shadow-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap shrink-0 !min-h-[38px] sm:!min-h-0"
        >
          <ArrowLeft size={16} />
          <span className="hidden xs:inline sm:inline">{backLabel}</span>
        </button>

        <div className="min-w-0 flex-1 text-center px-1">
          <div className="font-extrabold text-slate-900 text-xs sm:text-base truncate">
            {title}
          </div>
          {progressText && (
            <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 tabular-nums">
              <span>{progressText}</span>
              {streak >= 2 && (
                <span className="inline-flex items-center gap-0.5 text-orange-600 font-extrabold">
                  <Flame size={12} className="fill-orange-400" />
                  {streak} seri
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isSpeedMode && typeof timeLeft === 'number' && (
            <div
              className={`inline-flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-extrabold tabular-nums shrink-0 transition-colors ${
                timeLeft <= 10
                  ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
              aria-label={`Kalan süre ${timeLeft} saniye`}
            >
              <Timer size={13} />
              <span>{timeLeft} sn</span>
            </div>
          )}

          {levelLabel && onSelectLevel && (
            <button
              type="button"
              onClick={onSelectLevel}
              title="Seviye Değiştir"
              aria-label="Seviye değiştir"
              className="inline-flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Layers size={14} />
              <span>{levelLabel}</span>
            </button>
          )}

          {flagNode}

          {typeof onToggleVoice === 'function' && (
            <button
              type="button"
              onClick={onToggleVoice}
              title={voiceEnabled ? 'Sesi kapat' : 'Sesi aç'}
              aria-label={voiceEnabled ? 'Sesi kapat' : 'Sesi aç'}
              className={`p-1.5 sm:p-2 rounded-xl border transition cursor-pointer shrink-0 ${
                voiceEnabled
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                  : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          )}

          {typeof stars === 'number' && (
            <div
              className="hidden sm:inline-flex items-center gap-1 font-extrabold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 rounded-xl text-xs tabular-nums shrink-0"
              aria-label={`Toplam ${stars} yıldız`}
            >
              <Star size={14} className="fill-amber-400 text-amber-500" />
              {stars}
            </div>
          )}
        </div>
      </header>

      <div
        className="w-full h-1.5 sm:h-2 bg-slate-200/90 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(clampedPct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-300`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>
    </div>
  );
}
