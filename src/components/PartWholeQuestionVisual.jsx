import { ShapeSvg } from './ShapeSvg';
import { PartWholeRuleExample } from './PartWholeRuleExample';

export function PartWholeQuestionVisual({ visualData, size = 300 }) {
  if (visualData?.layout === 'polyomino') {
    const pieces = visualData.pieces || [];
    const pieceSize = Math.min(92, Math.floor(size / Math.max(2.3, pieces.length + 0.5)));
    return (
      <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3">
        {pieces.map((piece, index) => (
          <div key={index} className="flex items-center gap-2 sm:gap-3">
            <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <ShapeSvg
                kind="polyomino"
                gridSize={piece.gridSize || 3}
                cells={piece.cells.map((cell) => ({ ...cell, color: piece.color }))}
                size={pieceSize}
              />
            </div>
            {index < pieces.length - 1 && (
              <span className="text-xl font-black text-slate-400" aria-hidden="true">+</span>
            )}
          </div>
        ))}
        <span className="text-xl font-black text-slate-400" aria-hidden="true">=</span>
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50 flex items-center justify-center text-2xl font-black text-emerald-600">
          ?
        </div>
      </div>
    );
  }

  if (visualData?.layout === 'mosaic' && visualData.board) {
    return (
      <div className="flex flex-col items-center justify-center w-full">
        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 shadow-xs max-w-full">
          <ShapeSvg {...visualData.board} size={Math.min(size, 232)} />
        </div>
      </div>
    );
  }

  if (visualData?.layout !== 'part_whole') return null;
  const { gridSize = 2, grid = [], ruleExample } = visualData;
  const cellSize = Math.floor(Math.min(size, 300) / gridSize);
  return (
    <div className="space-y-3 w-full">
      {visualData.mode !== 'missing_piece' && <PartWholeRuleExample example={ruleExample} />}
      <div
        className="grid gap-2 mx-auto w-full max-w-[272px] sm:max-w-sm"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell, index) => (
          <div
            key={index}
            className="aspect-square rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center p-1 [&>svg]:max-w-[84%] [&>svg]:max-h-[84%]"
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
