import { ArrowRight } from 'lucide-react';
import { CipherSymbol, CipherSymbolStrip } from './CipherSymbol';

const VISUAL_CUE_BADGES = {
  reverse: { symbol: '⇄', aria: 'Ters yön şifreleme', tone: 'bg-rose-50 border-rose-200 text-rose-700' },
  swap_ends: { symbol: '↔', aria: 'Uç yer değiştirme', tone: 'bg-violet-50 border-violet-200 text-violet-700' },
  machine: { symbol: '⚙', aria: 'Şifre makinesi', tone: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  double_machine: { symbol: '⚙ + ⇄', aria: 'Çift kural makinesi', tone: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700' },
  shuffled: { symbol: '🔀', aria: 'Karışık kod tablosu', tone: 'bg-amber-50 border-amber-200 text-amber-800' },
};

function DigitStrip({ digits, compact }) {
  const list = Array.isArray(digits) ? digits : [];
  const isDense = list.length >= 5;
  const isFour = list.length === 4;
  const tileCls = compact
    ? isDense
      ? 'w-6 h-7 sm:w-7 sm:h-8 text-xs sm:text-sm'
      : isFour
        ? 'w-7 h-7 sm:w-8 sm:h-8 text-xs sm:text-sm'
        : 'w-7 h-8 sm:w-8 sm:h-8 text-sm'
    : isDense
      ? 'w-7 h-8 sm:w-9 sm:h-10 text-sm sm:text-base'
      : 'w-8 h-9 sm:w-9 sm:h-10 text-sm sm:text-base';

  return (
    <div className={`flex items-center justify-center ${isDense ? 'gap-0.5 sm:gap-1' : 'gap-1'} flex-nowrap`}>
      {list.map((digit, index) => (
        <span
          key={`${digit}-${index}`}
          className={`${tileCls} shrink-0 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center font-black text-indigo-800`}
        >
          {digit}
        </span>
      ))}
    </div>
  );
}

export function CipherQuestionBoard({ question, compact = false, showPrompt = true }) {
  const gap = compact ? 'space-y-2' : 'space-y-4';
  const cue = VISUAL_CUE_BADGES[question.visualCue] || null;

  return (
    <div className={gap}>
      {showPrompt && (
        <p className="text-center font-extrabold text-slate-800">{question.promptText}</p>
      )}
      {!showPrompt && cue && (
        <div className="flex justify-center">
          <span
            role="img"
            aria-label={cue.aria}
            className={`inline-flex items-center px-2.5 py-0.5 rounded-xl border text-xs font-black ${cue.tone}`}
          >
            {cue.symbol}
          </span>
        </div>
      )}
      {question.legend?.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {question.legend.map((item, index) => (
            <div
              key={`${item.symbol}-${index}`}
              className="min-w-12 px-2 py-1.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center"
            >
              <CipherSymbol symbol={item.symbol} size={compact ? 24 : 30} />
              <div className="text-sm font-black text-amber-800 mt-0.5">= {item.digit}</div>
            </div>
          ))}
        </div>
      )}
      {question.clueRows?.length > 0 && (
        <div className="space-y-2">
          {question.clueRows.map((row, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-1.5 sm:gap-2 rounded-xl bg-slate-50 border border-slate-200 px-2 py-1.5 sm:p-2"
            >
              <CipherSymbolStrip symbols={row.symbols} size={compact ? 'sm' : 'md'} />
              <ArrowRight size={15} className="text-slate-400 shrink-0" />
              <DigitStrip digits={row.digits} compact={compact} />
            </div>
          ))}
        </div>
      )}
      {question.symbolRows?.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <div className="space-y-1.5 sm:space-y-2">
            {question.symbolRows.map((row, index) => (
              <div
                key={index}
                className={`rounded-xl border px-1.5 py-2 sm:p-2 flex items-center justify-center ${
                  index === question.highlightRowIndex
                    ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <CipherSymbolStrip symbols={row} size="sm" />
              </div>
            ))}
          </div>
          <div className="space-y-1.5 sm:space-y-2">
            {(question.shuffledCodes || []).map((digits, index) => (
              <div
                key={index}
                className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 px-1.5 py-2 sm:p-2 flex items-center justify-center"
              >
                <DigitStrip digits={digits} compact />
              </div>
            ))}
          </div>
        </div>
      )}
      {question.machineExample && (
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-2 py-2 flex-nowrap">
          <CipherSymbolStrip symbols={question.machineExample.symbols} size="sm" />
          <ArrowRight size={15} className="text-indigo-500 shrink-0" />
          <DigitStrip digits={question.machineExample.digits} compact={compact} />
        </div>
      )}
      {question.target && (
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-nowrap">
          {question.target.type === 'symbols' ? (
            <CipherSymbolStrip symbols={question.target.values} size={compact ? 'sm' : 'md'} />
          ) : (
            <DigitStrip digits={question.target.values} compact={compact} />
          )}
          <ArrowRight size={16} className="text-indigo-400 shrink-0" />
          <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-lg border-2 border-dashed border-indigo-400 bg-indigo-50 text-indigo-600 text-lg sm:text-xl font-black flex items-center justify-center">
            ?
          </span>
        </div>
      )}
    </div>
  );
}
