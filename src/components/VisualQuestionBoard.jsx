import { ArrowRight } from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';

function GridView({ grid, gridSize = 3, size, blankMark = true, fluid = false }) {
  if (fluid) {
    return (
      <div
        className="grid gap-1 sm:gap-1.5 w-full max-w-[152px] sm:max-w-[196px] mx-auto"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {(grid || []).flat().map((cell, index) => (
          <div
            key={index}
            className={`aspect-square w-full rounded-lg sm:rounded-xl border sm:border-2 flex items-center justify-center p-0.5 sm:p-1 [&>svg]:w-[82%] [&>svg]:h-[82%] ${
              cell ? 'border-slate-200 bg-white' : 'border-dashed border-indigo-300 bg-indigo-50'
            }`}
          >
            {cell
              ? <ShapeSvg {...cell} size={36} />
              : blankMark && <span className="text-lg sm:text-2xl font-black text-indigo-500">?</span>}
          </div>
        ))}
      </div>
    );
  }

  const cellSize = Math.max(30, Math.floor(size / gridSize));
  return (
    <div
      className="grid gap-1 sm:gap-1.5"
      style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
    >
      {(grid || []).flat().map((cell, index) => (
        <div
          key={index}
          className={`rounded-lg sm:rounded-xl border-2 flex items-center justify-center ${
            cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-300 bg-indigo-50'
          }`}
          style={{ width: cellSize, height: cellSize }}
        >
          {cell
            ? <ShapeSvg {...cell} size={Math.floor(cellSize * 0.78)} />
            : blankMark && <span className="text-xl sm:text-2xl font-black text-indigo-500">?</span>}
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
      const boxCls = 'w-13 h-13 sm:w-20 sm:h-20 rounded-xl border-2 flex items-center justify-center [&>svg]:w-10 [&>svg]:h-10 sm:[&>svg]:w-14 sm:[&>svg]:h-14';
      return (
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-xl sm:rounded-2xl bg-purple-50/70 border border-purple-200">
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[0] && <ShapeSvg {...seq[0]} size={52} />}
            </div>
            <ArrowRight size={15} className="text-purple-500 shrink-0" />
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[1] && <ShapeSvg {...seq[1]} size={52} />}
            </div>
          </div>

          <span className="hidden md:flex items-center justify-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-black text-sm">
            ::
          </span>

          <div className="flex items-center gap-1 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-xl sm:rounded-2xl bg-indigo-50/70 border border-indigo-200">
            <div className={`${boxCls} border-slate-200 bg-white`}>
              {seq[2] && <ShapeSvg {...seq[2]} size={52} />}
            </div>
            <ArrowRight size={15} className="text-indigo-500 shrink-0" />
            <div className={`${boxCls} border-dashed border-indigo-400 bg-white`}>
              {seq[3]
                ? <ShapeSvg {...seq[3]} size={52} />
                : blankMark && <span className="text-xl sm:text-2xl font-black text-indigo-500">?</span>}
            </div>
          </div>
        </div>
      );
    }

    if (visualData.relationStyle === 'story' && !compact) {
      return (
        <div className="flex items-center justify-center flex-wrap gap-1.5 sm:gap-3">
          {seq.map((cell, index) => (
            <div key={index} className="flex items-center gap-1 sm:gap-2">
              <div
                className={`relative w-16 h-16 sm:w-24 sm:h-24 rounded-xl sm:rounded-2xl border-2 flex items-center justify-center shadow-sm [&>svg]:w-12 [&>svg]:h-12 sm:[&>svg]:w-16 sm:[&>svg]:h-16 ${
                  cell
                    ? 'border-amber-200 bg-white'
                    : 'border-dashed border-indigo-400 bg-indigo-50/90'
                }`}
              >
                <span className="absolute -top-2 -left-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-500 text-white text-[10px] sm:text-xs font-black flex items-center justify-center shadow-sm">
                  {index + 1}
                </span>
                {cell
                  ? <ShapeSvg {...cell} size={64} />
                  : blankMark && <span className="text-2xl sm:text-3xl font-black text-indigo-500">?</span>}
              </div>
              {index < seq.length - 1 && (
                <ArrowRight size={15} className="text-amber-400 shrink-0" />
              )}
            </div>
          ))}
        </div>
      );
    }

    const isDenseCompact = compact && seq.length >= 4;
    return (
      <div
        className={`flex items-center justify-center ${
          isDenseCompact ? 'flex-nowrap gap-0.5 sm:gap-1 max-w-full' : compact ? 'flex-wrap gap-1' : 'flex-wrap gap-1.5 sm:gap-2'
        }`}
      >
        {seq.map((cell, index) => (
          <div key={index} className={`flex items-center ${isDenseCompact ? 'gap-0.5' : 'gap-1 sm:gap-1.5'}`}>
            <div
              className={`${
                isDenseCompact
                  ? 'w-7 h-7 sm:w-9 sm:h-9 rounded-lg border [&>svg]:w-5 [&>svg]:h-5 sm:[&>svg]:w-6 sm:[&>svg]:h-6'
                  : compact
                    ? 'w-9 h-9 sm:w-11 sm:h-11 rounded-xl border-2 [&>svg]:w-6 [&>svg]:h-6 sm:[&>svg]:w-8 sm:[&>svg]:h-8'
                    : 'w-13 h-13 sm:w-20 sm:h-20 rounded-xl border-2 [&>svg]:w-10 [&>svg]:h-10 sm:[&>svg]:w-14 sm:[&>svg]:h-14'
              } flex items-center justify-center shrink-0 ${
                cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-400 bg-indigo-50'
              }`}
            >
              {cell
                ? <ShapeSvg {...cell} size={isDenseCompact ? 22 : compact ? 32 : 54} />
                : blankMark && <span className="text-xl sm:text-2xl font-black text-indigo-500">?</span>}
            </div>
            {index < seq.length - 1 && (
              <ArrowRight size={isDenseCompact ? 9 : 13} className="text-slate-300 shrink-0" />
            )}
          </div>
        ))}
      </div>
    );
  }

  if (visualData.layout === 'attention_search') {
    const gridSize = visualData.gridSize || 3;
    return (
      <div className="flex flex-row items-center justify-center gap-2.5 sm:gap-4 w-full">
        <div className="px-2.5 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-lime-50 border-2 border-lime-300 flex flex-col items-center gap-1 shrink-0">
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-lime-800">
            Hedef
          </span>
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-xl bg-white border-2 border-lime-200 flex items-center justify-center [&>svg]:w-9 [&>svg]:h-9 sm:[&>svg]:w-12 sm:[&>svg]:h-12">
            {visualData.target && <ShapeSvg {...visualData.target} size={46} />}
          </div>
        </div>
        <div
          className="grid gap-1 sm:gap-1.5 p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 flex-1 max-w-[196px] sm:max-w-[230px]"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        >
          {(visualData.grid || []).flat().map((cell, idx) => (
            <div
              key={idx}
              className="aspect-square w-full rounded-lg sm:rounded-xl border border-slate-200 bg-white flex items-center justify-center p-0.5 [&>svg]:w-[80%] [&>svg]:h-[80%]"
            >
              {cell && <ShapeSvg {...cell} size={38} />}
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
        <div className="flex flex-col items-center justify-center gap-1.5 text-center w-full">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] sm:text-xs font-extrabold text-indigo-700">
            İlk Deseni Aklında Tut
          </span>
          <GridView grid={visualData.before} gridSize={gridSize} size={gridSize >= 4 ? 196 : 186} blankMark={false} fluid />
        </div>
      );
    }
    if (!compact && memoryPhase === 'after') {
      return (
        <div className="flex flex-col items-center justify-center gap-1.5 text-center w-full">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-[11px] sm:text-xs font-extrabold text-amber-800">
            Yeni Hâl · Değişen Kareyi Bul
          </span>
          <GridView grid={visualData.after} gridSize={gridSize} size={gridSize >= 4 ? 196 : 186} blankMark={false} fluid />
        </div>
      );
    }
    return (
      <div className="grid grid-cols-2 gap-2 sm:gap-4 w-full max-w-[440px] mx-auto items-start">
        {[[labels[0] || 'Önce', visualData.before], [labels[1] || 'Sonra', visualData.after]].map(([label, grid]) => (
          <div
            key={label}
            className="rounded-xl sm:rounded-2xl bg-slate-50/80 border border-slate-200/90 p-1.5 sm:p-2.5 flex flex-col items-center gap-1 sm:gap-1.5 text-center min-w-0"
          >
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-slate-600">
              {label}
            </span>
            <GridView grid={grid} gridSize={gridSize} size={compact ? 120 : 180} blankMark={false} fluid />
          </div>
        ))}
      </div>
    );
  }

  if (visualData.layout === 'single' && visualData.item) {
    return (
      <div className="flex items-center justify-center">
        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 shadow-xs flex items-center justify-center">
          <ShapeSvg {...visualData.item} size={compact ? 68 : Math.min(visualSize, 168)} />
        </div>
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
        <div className="inline-flex flex-col items-center justify-center gap-2 sm:gap-3 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-900">
            Çift Yansıma: Dikey (↔) + Yatay (↕)
          </div>
          <div className="flex items-center justify-center gap-2.5 sm:gap-4">
            <ShapeSvg {...visualData} size={Math.min(visualSize, 132)} />
            <div className="flex flex-col items-center gap-1 text-amber-700 font-black text-xs">
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-dashed border-amber-500">↔ + ↕</span>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/70 flex items-center justify-center text-xl sm:text-2xl font-black text-indigo-500">
              ?
            </div>
          </div>
        </div>
      );
    }

    const isVertical = visualData.mirrorAxis === 'vertical';
    return (
      <div
        className={`inline-flex items-center justify-center gap-2.5 sm:gap-4 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 ${
          isVertical ? 'flex-row' : 'flex-col'
        }`}
      >
        <ShapeSvg {...visualData} size={Math.min(visualSize, 140)} />
        <div
          aria-label={isVertical ? 'Dikey ayna çizgisi' : 'Yatay ayna çizgisi'}
          className={`flex items-center justify-center ${
            isVertical ? 'flex-col h-28 sm:h-36 border-l-4 pl-1.5 sm:pl-2' : 'flex-row w-28 sm:w-36 border-t-4 pt-1'
          } border-dashed border-amber-500`}
        >
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-1.5 sm:px-2 py-0.5 rounded-md border border-amber-200">
            Ayna
          </span>
        </div>
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/70 flex items-center justify-center text-xl sm:text-2xl font-black text-indigo-500">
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
