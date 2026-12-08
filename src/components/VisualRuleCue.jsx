// Saf MEB Görsel Modunda okuma bilmeyen 1. sınıf öğrencilerinin alt-modu tek bakışta
// ayırt edebilmesi için metinsiz / minimal görsel kural ipucu ikon şeridi.

import {
  Eye,
  ArrowDown,
  ArrowLeft,
  Plus,
  Minus,
  Search,
  Layers,
  Scissors,
  Box,
  Sun,
  FlipHorizontal2,
  Grid2X2,
  CopyCheck,
} from 'lucide-react';

export function VisualRuleCue({ question, compact = false }) {
  if (!question) return null;
  const cat = question.category;
  const mode = question.questionData?.mode || question.visualData?.mode || '';
  const subMode = question.questionData?.subMode || '';

  let cue = null;

  if (cat === 'spatial') {
    if (mode === 'cube_stack_count' && subMode === 'missing_to_prism') {
      cue = {
        aria: 'Eksik küpleri bul',
        tone: 'bg-cyan-50 border-cyan-200 text-cyan-800',
        content: (
          <>
            <Box size={15} />
            <Plus size={13} />
            <span className="font-black">?</span>
            <span className="font-black">= 3×3×3</span>
          </>
        ),
      };
    } else if (mode === 'cube_stack_count') {
      cue = {
        aria: 'Küp sayısını bul',
        tone: 'bg-cyan-50 border-cyan-200 text-cyan-800',
        content: (
          <>
            <Box size={15} />
            <span className="font-black tabular-nums">1·2·3… ?</span>
          </>
        ),
      };
    } else if (mode === 'cube_top_view') {
      cue = {
        aria: subMode === 'rotated_90_top_view' ? 'Üstten görünüş + 90 derece' : 'Üstten görünüş',
        tone: 'bg-indigo-50 border-indigo-200 text-indigo-800',
        content: (
          <>
            <Eye size={15} />
            <ArrowDown size={15} />
            {subMode === 'rotated_90_top_view' && <span className="font-black">↻ 90°</span>}
          </>
        ),
      };
    } else if (mode === 'cube_right_view') {
      cue = {
        aria: 'Sağdan görünüş',
        tone: 'bg-indigo-50 border-indigo-200 text-indigo-800',
        content: (
          <>
            <Box size={15} />
            <ArrowLeft size={15} />
            <Eye size={15} />
          </>
        ),
      };
    } else if (mode === 'paper_folding') {
      cue = {
        aria: 'Kâğıt katlama ve delme',
        tone: 'bg-rose-50 border-rose-200 text-rose-800',
        content: (
          <>
            <Scissors size={14} />
            <span className="font-black">→ ⊞ ?</span>
          </>
        ),
      };
    } else if (mode === 'cube_net') {
      cue = {
        aria: 'Küp açınımı katlama',
        tone: 'bg-violet-50 border-violet-200 text-violet-800',
        content: (
          <>
            <span className="font-black">✚</span>
            <span className="font-black">→</span>
            <Box size={15} />
          </>
        ),
      };
    }
  } else if (cat === 'part_whole') {
    if (mode === 'xor' || question.visualData?.rule === 'xor') {
      cue = {
        aria: 'Aynı yerler silinir (XOR)',
        tone: 'bg-amber-50 border-amber-200 text-amber-900',
        content: (
          <>
            <Plus size={14} />
            <span className="font-black">/</span>
            <Minus size={14} />
            <span className="font-black">⊕</span>
          </>
        ),
      };
    } else if (mode === 'mosaic_completion' || question.visualData?.layout === 'mosaic') {
      cue = {
        aria: 'Eksik mozaik parçasını bul',
        tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        content: (
          <>
            <Grid2X2 size={15} />
            <span className="font-black">→ ?</span>
          </>
        ),
      };
    } else if (mode === 'polyomino' || question.visualData?.layout === 'polyomino') {
      cue = {
        aria: 'Parçaları birleştir',
        tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        content: (
          <>
            <Layers size={15} />
            <Plus size={13} />
            <span className="font-black">= ?</span>
          </>
        ),
      };
    }
  } else if (cat === 'visual_attention') {
    if (mode === 'exact_match') {
      cue = {
        aria: 'Birebir aynısını bul',
        tone: 'bg-lime-50 border-lime-300 text-lime-900',
        content: (
          <>
            <CopyCheck size={15} />
            <span className="font-black">= ?</span>
          </>
        ),
      };
    } else if (mode === 'spot_difference') {
      cue = {
        aria: 'İki tablo arasındaki farkı bul',
        tone: 'bg-amber-50 border-amber-300 text-amber-900',
        content: (
          <>
            <Search size={14} />
            <span className="font-black">≠ ?</span>
          </>
        ),
      };
    } else if (mode === 'count_target') {
      cue = {
        aria: 'Hedef şekli say',
        tone: 'bg-lime-50 border-lime-300 text-lime-900',
        content: (
          <>
            <Search size={14} />
            <span className="font-black tabular-nums">1·2·3… ?</span>
          </>
        ),
      };
    }
  } else if (cat === 'number_sequence') {
    if (mode === 'number_matrix') {
      cue = {
        aria: 'Sayı matrisi kuralı',
        tone: 'bg-amber-50 border-amber-200 text-amber-900',
        content: (
          <>
            <Grid2X2 size={14} />
            <span className="font-black">⊞ ?</span>
          </>
        ),
      };
    } else if (mode === 'symbol_equation') {
      cue = {
        aria: 'Sembol denklemi',
        tone: 'bg-amber-50 border-amber-200 text-amber-900',
        content: <span className="font-black">▲ + ● = ?</span>,
      };
    }
  } else if (cat === 'shadow_reflection') {
    if (mode === 'shadow' || mode === 'silhouette_shadow') {
      cue = {
        aria: 'Siyah gölgeyi bul',
        tone: 'bg-slate-100 border-slate-300 text-slate-800',
        content: (
          <>
            <Sun size={15} className="text-amber-500" />
            <span className="font-black">→ ⬛</span>
          </>
        ),
      };
    } else if (mode === 'reflection') {
      cue = {
        aria: 'Ayna yansımasını bul',
        tone: 'bg-sky-50 border-sky-200 text-sky-800',
        content: (
          <>
            <FlipHorizontal2 size={15} />
            <span className="font-black">
              {question.questionData?.axis === 'double'
                ? '↔ + ↕'
                : question.questionData?.axis === 'horizontal'
                  ? '↕'
                  : '↔'}
            </span>
          </>
        ),
      };
    }
  } else if (cat === 'story_order') {
    cue = {
      aria: 'Olay sırası',
      tone: 'bg-amber-50 border-amber-200 text-amber-800',
      content: <span className="font-black tabular-nums">1 → 2 → 3 → ?</span>,
    };
  } else if (cat === 'figure_ground') {
    cue = {
      aria: mode === 'find_missing_from_overlap' ? 'İçinde olmayan şekli bul' : 'Gizli şekli bul',
      tone: mode === 'find_missing_from_overlap'
        ? 'bg-rose-50 border-rose-200 text-rose-800'
        : 'bg-teal-50 border-teal-200 text-teal-800',
      content: (
        <>
          <Search size={15} />
          <span className="font-black">
            {mode === 'find_missing_from_overlap' ? '∉' : '∈'}
          </span>
        </>
      ),
    };
  } else if (cat === 'visual_classification') {
    cue = {
      aria: 'Farklı olanı bul',
      tone: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-800',
      content: <span className="font-black">≠ ?</span>,
    };
  }

  if (!cue) return null;

  return (
    <div
      role="img"
      aria-label={cue.aria}
      title={cue.aria}
      className={`inline-flex items-center gap-1.5 rounded-xl border ${cue.tone} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      {cue.content}
    </div>
  );
}
