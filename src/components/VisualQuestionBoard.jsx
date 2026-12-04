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

export function VisualQuestionBoard({ visualData, size = 220, compact = false, blankMark = true }) {
  if (!visualData) return null;
  const visualSize = compact ? Math.min(size, 80) : size;

  if (visualData.layout === 'sequence') {
    return (
      <div className={`flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-2'}`}>
        {(visualData.sequence || []).map((cell, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div className={`${compact ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20'} rounded-xl border-2 flex items-center justify-center ${cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-400 bg-indigo-50'}`}>
              {cell
                ? <ShapeSvg {...cell} size={compact ? 34 : 56} />
                : blankMark && <span className="text-2xl font-black text-indigo-500">?</span>}
            </div>
            {index < visualData.sequence.length - 1 && <ArrowRight size={14} className="text-slate-300" />}
          </div>
        ))}
      </div>
    );
  }

  if (visualData.layout === 'memory_change') {
    return (
      <div className="flex items-center justify-center gap-3 sm:gap-6">
        {[['Önce', visualData.before], ['Sonra', visualData.after]].map(([label, grid]) => (
          <div key={label} className="space-y-2 text-center">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
            <GridView grid={grid} gridSize={3} size={compact ? 140 : 190} blankMark={false} />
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

  if (visualData.kind) return <ShapeSvg {...visualData} size={visualSize} />;
  return null;
}

export function VisualAnswer({ option, size = 80, compact = false }) {
  if (!option?.visualData) return option?.value;
  return <VisualQuestionBoard visualData={option.visualData} size={size} compact={compact} blankMark={false} />;
}
