import { ArrowRight } from 'lucide-react';
import { CipherSymbol, CipherSymbolStrip } from './CipherSymbol';

function DigitStrip({ digits, compact }) {
  return (
    <div className="flex items-center justify-center gap-1 flex-wrap">
      {digits.map((digit, index) => (
        <span
          key={`${digit}-${index}`}
          className={`${compact ? 'min-w-7 h-8 text-sm' : 'min-w-9 h-10 text-base'} px-1 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center font-black text-indigo-800`}
        >
          {digit}
        </span>
      ))}
    </div>
  );
}

export function CipherQuestionBoard({ question, compact = false, showPrompt = true }) {
  const gap = compact ? 'space-y-2' : 'space-y-4';

  return (
    <div className={gap}>
      {showPrompt && (
        <p className="text-center font-extrabold text-slate-800">{question.promptText}</p>
      )}
      {question.legend?.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {question.legend.map((item, index) => (
            <div
              key={`${item.symbol}-${index}`}
              className="min-w-12 px-2 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-center"
            >
              <CipherSymbol symbol={item.symbol} size={compact ? 24 : 30} />
              <div className="text-sm font-black text-amber-800">= {item.digit}</div>
            </div>
          ))}
        </div>
      )}
      {question.clueRows?.length > 0 && (
        <div className="space-y-2">
          {question.ruleHint && (
            <p className="text-center text-xs font-extrabold text-rose-700">{question.ruleHint}</p>
          )}
          {question.clueRows.map((row, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 p-2"
            >
              <CipherSymbolStrip symbols={row.symbols} size={compact ? 'sm' : 'md'} />
              <ArrowRight size={16} className="text-slate-400 shrink-0" />
              <DigitStrip digits={row.digits} compact={compact} />
            </div>
          ))}
        </div>
      )}
      {question.symbolRows?.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            {question.symbolRows.map((row, index) => (
              <div
                key={index}
                className={`rounded-xl border p-2 ${index === question.highlightRowIndex ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200'}`}
              >
                <CipherSymbolStrip symbols={row} size={compact ? 'sm' : 'md'} />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {(question.shuffledCodes || []).map((digits, index) => (
              <div key={index} className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-2">
                <DigitStrip digits={digits} compact={compact} />
              </div>
            ))}
          </div>
        </div>
      )}
      {question.machineExample && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-indigo-50 p-2">
          <CipherSymbolStrip symbols={question.machineExample.symbols} size={compact ? 'sm' : 'md'} />
          <ArrowRight size={16} className="text-indigo-500" />
          <DigitStrip digits={question.machineExample.digits} compact={compact} />
        </div>
      )}
      {question.target && (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {question.target.type === 'symbols' ? (
            <CipherSymbolStrip symbols={question.target.values} size={compact ? 'sm' : 'md'} />
          ) : (
            <DigitStrip digits={question.target.values} compact={compact} />
          )}
          <ArrowRight size={18} className="text-indigo-400" />
          <span className="w-9 h-9 rounded-lg border-2 border-dashed border-indigo-400 bg-indigo-50 text-indigo-600 text-xl font-black flex items-center justify-center">
            ?
          </span>
        </div>
      )}
    </div>
  );
}
