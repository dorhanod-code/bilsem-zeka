import { ShapeSvg } from './ShapeSvg';

export function PartWholeRuleExample({ example }) {
  if (!example) return null;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-center">
      <p className="text-xs font-extrabold text-amber-900 mb-2">
        Örnek: Ortak dilimleri sil
      </p>
      <div className="flex items-center justify-center gap-2">
        <ShapeSvg kind="quad" slices={example.first} color={example.color} size={48} />
        <span aria-hidden="true" className="font-black text-amber-800">+</span>
        <ShapeSvg kind="quad" slices={example.second} color={example.color} size={48} />
        <span aria-hidden="true" className="font-black text-amber-800">=</span>
        <ShapeSvg kind="quad" slices={example.result} color={example.color} size={48} />
      </div>
    </div>
  );
}
