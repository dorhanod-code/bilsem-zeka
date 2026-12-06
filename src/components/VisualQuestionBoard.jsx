import { ArrowRight } from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';

function GridView({ grid, gridSize = 3, size, blankMark = true }) {
  const cellSize = Math.max(34, Math.floor(size / gridSize));
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
    >
      {(grid || []).flat().map((cell, index) => (
        <div
          key={index}
          className={`rounded-xl border-2 flex items-center justify-center ${
            cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-300 bg-indigo-50'
          }`}
          style={{ width: cellSize, height: cellSize }}
        >
          {cell
            ? <ShapeSvg {...cell} size={Math.floor(cellSize * 0.78)} />
            : blankMark && <span className="text-2xl font-black text-indigo-500">?</span>}
        </div>
      ))}
    </div>
  );
}

export function VisualQuestionBoard({ visualData, size = 220, compact = false, blankMark = true, memoryPhase = 'both' }) {
  if (!visualData) return null;
  const visualSize = compact ? Math.min(size, 80) : size;

  if (visualData.layout === 'sequence') {
    const seq = visualData.sequence || [];
    if (visualData.relationStyle === 'analogy' && seq.length === 4 && !compact) {
      const boxCls = 'w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 flex items-center justify-center';
      return (
        <div className="flex items-center justify-center flex-wrap gap-2.5 sm:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-2.5 rounded-2xl bg-purple-50/70 border border-purple-200">
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[0] && <ShapeSvg {...seq[0]} size={56} />}
            </div>
            <ArrowRight size={18} className="text-purple-500 shrink-0" />
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[1] && <ShapeSvg {...seq[1]} size={56} />}
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-black text-sm">
            ::
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-200">
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[2] && <ShapeSvg {...seq[2]} size={56} />}
            </div>
            <ArrowRight size={18} className="text-indigo-500 shrink-0" />
            <div className={`${boxCls} border-dashed border-indigo-400 bg-white`}>
              {seq[3]
                ? <ShapeSvg {...seq[3]} size={56} />
                : blankMark && <span className="text-2xl font-black text-indigo-500">?</span>}
            </div>
          </div>
        </div>
      );
    }

    if (visualData.relationStyle === 'story' && !compact) {
      return (
        <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3">
          {seq.map((cell, index) => (
            <div key={index} className="flex items-center gap-1.5 sm:gap-2">
              <div
                className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center shadow-sm ${
                  cell
                    ? 'border-amber-200 bg-white'
                    : 'border-dashed border-indigo-400 bg-indigo-50/90'
                }`}
              >
                <span className="absolute -top-2.5 -left-2 w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center shadow-sm">
                  {index + 1}
                </span>
                {cell
                  ? <ShapeSvg {...cell} size={66} />
                  : blankMark && <span className="text-3xl font-black text-indigo-500">?</span>}
              </div>
              {index < seq.length - 1 && (
                <ArrowRight size={18} className="text-amber-400 shrink-0" />
              )}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className={`flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-2'}`}>
        {seq.map((cell, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div className={`${compact ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20'} rounded-xl border-2 flex items-center justify-center ${cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-400 bg-indigo-50'}`}>
              {cell
                ? <ShapeSvg {...cell} size={compact ? 34 : 56} />
                : blankMark && <span className="text-2xl font-black text-indigo-500">?</span>}
            </div>
            {index < seq.length - 1 && <ArrowRight size={14} className="text-slate-300" />}
          </div>
        ))}
      </div>
    );
  }

  if (visualData.layout === 'attention_search') {
    const gridSize = visualData.gridSize || 3;
    const cellSize = compact ? 32 : gridSize >= 4 ? 46 : 56;
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="px-4 py-3 rounded-2xl bg-lime-50 border-2 border-lime-300 flex flex-col items-center gap-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-lime-800">
            Aranan Hedef
          </span>
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-lime-200 flex items-center justify-center">
            {visualData.target && <ShapeSvg {...visualData.target} size={48} />}
          </div>
        </div>
        <div
          className="grid gap-1.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-200"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        >
          {(visualData.grid || []).flat().map((cell, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white flex items-center justify-center"
              style={{ width: cellSize, height: cellSize }}
            >
              {cell && <ShapeSvg {...cell} size={Math.floor(cellSize * 0.78)} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visualData.layout === 'memory_change') {
    const gridSize = visualData.gridSize || 3;
    const labels = visualData.labels || ['Önce', 'Sonra'];
    if (!compact && memoryPhase === 'before') {
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-extrabold text-indigo-700">
            İlk Deseni Aklında Tut
          </span>
          <GridView grid={visualData.before} gridSize={gridSize} size={gridSize >= 4 ? 210 : 200} blankMark={false} />
        </div>
      );
    }
    if (!compact && memoryPhase === 'after') {
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-xs font-extrabold text-amber-800">
            Yeni Hâl · Değişen Kareyi Bul
          </span>
          <GridView grid={visualData.after} gridSize={gridSize} size={gridSize >= 4 ? 210 : 200} blankMark={false} />
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
        {[[labels[0] || 'Önce', visualData.before], [labels[1] || 'Sonra', visualData.after]].map(([label, grid]) => (
          <div key={label} className="space-y-2 text-center">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
            <GridView grid={grid} gridSize={gridSize} size={compact ? 140 : gridSize >= 4 ? 200 : 190} blankMark={false} />
          </div>
        ))}
      </div>
    );
  }

  if (visualData.layout === 'grid') {
    return (
      <GridView
        grid={visualData.grid}
        gridSize={visualData.gridSize || 3}
        size={visualSize}
        blankMark={blankMark}
      />
    );
  }

  if (visualData.kind === 'polyomino' && visualData.mirrorAxis && !compact) {
    if (visualData.mirrorAxis === 'double') {
      return (
        <div className="inline-flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-[11px] font-black uppercase tracking-wider text-amber-900">
            Çift Yansıma: Önce Dikey (Sağ–Sol) + Sonra Yatay (Üst–Alt)
          </div>
          <div className="flex items-center justify-center gap-4">
            <ShapeSvg {...visualData} size={Math.min(visualSize, 156)} />
            <div className="flex flex-col items-center gap-1 text-amber-700 font-black text-xs">
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-dashed border-amber-500">↔ + ↕</span>
            </div>
            <div className="w-14 h-14 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/70 flex items-center justify-center text-2xl font-black text-indigo-500">
              ?
            </div>
          </div>
        </div>
      );
    }

    const isVertical = visualData.mirrorAxis === 'vertical';
    return (
      <div
        className={`inline-flex items-center justify-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 ${
          isVertical ? 'flex-row' : 'flex-col'
        }`}
      >
        <ShapeSvg {...visualData} size={Math.min(visualSize, 168)} />
        <div
          aria-label={isVertical ? 'Dikey ayna çizgisi' : 'Yatay ayna çizgisi'}
          className={`flex items-center justify-center ${
            isVertical ? 'flex-col h-36 border-l-4 pl-2' : 'flex-row w-36 border-t-4 pt-1'
          } border-dashed border-amber-500`}
        >
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            Ayna
          </span>
        </div>
        <div className="w-14 h-14 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/70 flex items-center justify-center text-2xl font-black text-indigo-500">
          ?
        </div>
      </div>
    );
  }

  if (visualData.kind || visualData.shape || visualData.segments || visualData.slices) {
    return <ShapeSvg {...visualData} size={visualSize} />;
  }
  return null;
}

export function VisualAnswer({ option, size = 80, compact = false }) {
  if (!option?.visualData) return option?.value;
  return <VisualQuestionBoard visualData={option.visualData} size={size} compact={compact} blankMark={false} />;
}
