import { ShapeSvg } from './ShapeSvg';
import { PartWholeRuleExample } from './PartWholeRuleExample';

export function PartWholeQuestionVisual({ visualData, size = 300 }) {
  if (visualData?.layout === 'polyomino') {
    return (
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        {(visualData.pieces || []).map((piece, index) => (
          <ShapeSvg
            key={index}
            kind="polyomino"
            gridSize={piece.gridSize || 3}
            cells={piece.cells.map((cell) => ({ ...cell, color: piece.color }))}
            size={Math.min(96, Math.floor(size / Math.max(2, visualData.pieces.length)))}
          />
        ))}
      </div>
    );
  }

  if (visualData?.layout !== 'part_whole') return null;
  const { gridSize = 2, grid = [], ruleExample } = visualData;
  const cellSize = Math.floor(Math.min(size, 300) / gridSize);
  return (
    <div className="space-y-3">
      {visualData.mode !== 'missing_piece' && <PartWholeRuleExample example={ruleExample} />}
      <div
        className="grid gap-2 mx-auto max-w-sm"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell, index) => (
          <div
            key={index}
            className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center"
            style={{ minWidth: Math.min(cellSize, 54) }}
          >
            {cell
              ? <ShapeSvg {...cell} size={gridSize === 2 ? 80 : 62} />
              : <span aria-hidden="true" className="text-3xl font-black text-indigo-500">?</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PartWholeAnswerVisual({ option, size = 72 }) {
  if (option?.kind === 'quad') {
    return <ShapeSvg kind="quad" slices={option.slices} color={option.color} size={size} />;
  }
  if (option?.visualData) return <ShapeSvg {...option.visualData} size={size} />;
  return null;
}
