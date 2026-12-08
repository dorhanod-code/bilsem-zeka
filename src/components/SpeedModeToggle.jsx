import React from 'react';
import { Coffee, Timer } from 'lucide-react';

/**
 * Reusable Rahat Mod / Süreli Hız Modu toggle rendered on test level-select screens.
 * Default is Rahat Mod (no timer pressure); Speed Mode activates per-question countdown
 * calibrated to MEB grade timing.
 */
export default function SpeedModeToggle({
  isSpeedMode = false,
  onChange,
  secondsPerQuestion = 45,
}) {
  return (
    <div className="mb-4 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div>
          <p className="text-xs font-extrabold text-slate-800">Çalışma Temposu</p>
          <p className="text-[11px] font-medium text-slate-500">
            {isSpeedMode
              ? `Sınav temposu: soru başına ${secondsPerQuestion} saniye geri sayım.`
              : 'Rahat mod: süre baskısı olmadan düşünerek çözebilirsin.'}
          </p>
        </div>
        <div
          className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto"
          role="group"
          aria-label="Çalışma temposu seçimi"
        >
          <button
            type="button"
            onClick={() => onChange?.(false)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              !isSpeedMode
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Coffee size={14} />
            Rahat Mod
          </button>
          <button
            type="button"
            onClick={() => onChange?.(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              isSpeedMode
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Timer size={14} />
            Süreli Hız ({secondsPerQuestion} sn)
          </button>
        </div>
      </div>
    </div>
  );
}
