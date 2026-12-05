import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

export function MemoryCountdownBar({ durationMs = 5000, resetKey, label = 'Deseni aklında tut' }) {
  const [tickState, setTickState] = useState({ key: resetKey, remainingMs: durationMs });

  useEffect(() => {
    const start = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const next = Math.max(0, durationMs - elapsed);
      setTickState({ key: resetKey, remainingMs: next });
      if (next <= 0) {
        window.clearInterval(timer);
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [durationMs, resetKey]);

  const remainingMs = tickState.key === resetKey ? tickState.remainingMs : durationMs;
  const pct = durationMs > 0 ? Math.max(0, Math.min(100, (remainingMs / durationMs) * 100)) : 0;
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const isUrgent = pct <= 35;

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className={isUrgent ? 'text-rose-700' : 'text-slate-600'}>{label}</span>
        <span
          className={`inline-flex items-center gap-1 tabular-nums ${
            isUrgent ? 'text-rose-700' : 'text-slate-700'
          }`}
        >
          <Clock size={13} />
          {secondsLeft} sn
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-75 ease-linear ${
            isUrgent ? 'bg-rose-500' : 'bg-indigo-600'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
