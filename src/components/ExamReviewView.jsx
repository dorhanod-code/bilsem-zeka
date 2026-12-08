import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  HelpCircle,
  Sparkles,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';
import { CipherSymbolStrip, CipherText } from './CipherSymbol';
import { cipherTextForSpeech } from '../utils/cipherSpeech';
import { CipherQuestionBoard } from './CipherQuestionBoard';
import { PartWholeAnswerVisual, PartWholeQuestionVisual } from './PartWholeQuestionVisual';
import { VisualQuestionBoard } from './VisualQuestionBoard';
import { voiceService } from '../services/voiceService';
import { EXAM_CATEGORY_LABELS, formatDurationCompact } from '../engines/tabletSimulationEngine';

export function ExamVisualBoard({
  visualData,
  compact = false,
  blankMark = true,
  memoryPhase = 'both',
}) {
  if (!visualData) return null;

  if (
    visualData?.layout === 'single' ||
    visualData?.layout === 'memory_change' ||
    visualData?.layout === 'attention_search' ||
    visualData?.relationStyle === 'analogy' ||
    visualData?.relationStyle === 'story' ||
    visualData?.mirrorAxis
  ) {
    return (
      <div className="w-full flex items-center justify-center overflow-hidden">
        <VisualQuestionBoard
          visualData={visualData}
          size={compact ? 140 : 220}
          compact={compact}
          blankMark={blankMark}
          memoryPhase={memoryPhase}
        />
      </div>
    );
  }

  if (visualData?.layout === 'sequence') {
    const seq = visualData.sequence || [];
    return (
      <div className={`flex items-center justify-center flex-wrap ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2.5'}`}>
        {seq.map((cell, index) => (
          <div key={index} className="flex items-center gap-1 sm:gap-2">
            <div
              className={`${
                compact ? 'w-11 h-11' : 'w-14 h-14 sm:w-20 sm:h-20'
              } rounded-xl border-2 flex items-center justify-center shrink-0 ${
                cell ? 'border-slate-200 bg-slate-50' : 'border-dashed border-indigo-400 bg-indigo-50'
              }`}
            >
              {cell ? (
                <ShapeSvg {...cell} size={compact ? 32 : 54} />
              ) : (
                blankMark && <span className="text-xl sm:text-2xl font-black text-indigo-500">?</span>
              )}
            </div>
            {index < seq.length - 1 && (
              <ArrowRight size={14} className="text-slate-300 shrink-0 hidden sm:block" />
            )}
          </div>
        ))}
      </div>
    );
  }

  if (
    visualData?.layout === 'part_whole' ||
    visualData?.layout === 'polyomino' ||
    visualData?.layout === 'mosaic'
  ) {
    return (
      <div className="w-full flex items-center justify-center overflow-hidden">
        <PartWholeQuestionVisual visualData={visualData} size={compact ? 160 : 230} />
      </div>
    );
  }

  if (visualData?.kind) {
    if (visualData.kind === 'reflection') {
      return (
        <div className="flex items-center justify-center gap-5 rounded-2xl bg-slate-50 border border-slate-200 px-6 py-4">
          <span className="text-5xl sm:text-6xl font-black text-indigo-700" aria-label={`Ok ${visualData.source}`}>
            {visualData.source}
          </span>
          <span
            aria-hidden="true"
            className={`${
              visualData.axis === 'dikey' ? 'h-16 sm:h-20 border-l-4' : 'w-16 sm:w-20 border-t-4'
            } border-dashed border-amber-500`}
          />
          <span className="sr-only">Ayna ekseni</span>
        </div>
      );
    }
    const shapeSize =
      visualData.kind === 'figure_ground'
        ? compact
          ? 76
          : 220
        : compact
        ? 64
        : 160;
    return (
      <div className="w-full flex items-center justify-center overflow-hidden">
        <ShapeSvg {...visualData} size={shapeSize} />
      </div>
    );
  }

  const { gridSize = 3, grid = [] } = visualData || {};
  return (
    <div
      className={`grid ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2'} mx-auto`}
      style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
    >
      {grid.flat().map((cell, index) => (
        <div
          key={index}
          className={`${
            compact ? 'w-10 h-10 sm:w-11 sm:h-11' : 'w-14 h-14 sm:w-20 sm:h-20'
          } rounded-xl border-2 flex items-center justify-center ${
            cell ? 'border-slate-200 bg-slate-50' : 'border-slate-100 bg-white'
          }`}
        >
          {cell ? (
            <ShapeSvg {...cell} size={compact ? 30 : gridSize === 2 ? 64 : 52} />
          ) : (
            blankMark && <span className="text-xl sm:text-2xl font-black text-indigo-500">?</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function ExamOptionContent({ question, option }) {
  if (!option) return null;

  if (question?.category === 'part_whole') {
    return <PartWholeAnswerVisual option={option} size={54} />;
  }
  if (question?.category === 'memory') {
    return <ExamVisualBoard visualData={option.visualData} compact blankMark={false} />;
  }
  if (option.visualData) {
    if (option.visualData.layout) {
      return <ExamVisualBoard visualData={option.visualData} compact blankMark={false} />;
    }
    return <ShapeSvg {...option.visualData} size={58} />;
  }
  if (question?.category === 'matrix') {
    return <ExamVisualBoard visualData={option.visualData} compact />;
  }
  if (option.type === 'symbols') {
    return <CipherSymbolStrip symbols={option.values || []} size="sm" />;
  }
  if (option.kind === 'quad') {
    return <ShapeSvg kind="quad" slices={option.slices} color={option.color} size={58} />;
  }
  if (option.value !== undefined) {
    return (
      <span className="text-lg sm:text-2xl font-black text-slate-800 text-center break-words">
        {option.value}
      </span>
    );
  }
  return (
    <div className="flex justify-center flex-wrap gap-1.5 pt-1">
      {(option.values || []).map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="min-w-8 h-8 sm:min-w-9 sm:h-9 px-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-800 text-sm sm:text-base"
        >
          {value}
        </span>
      ))}
    </div>
  );
}

export function ExamExitConfirmModal({ open, answeredCount, totalCount, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-exit-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-xl p-6 space-y-4 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
          <HelpCircle size={28} />
        </div>
        <div className="space-y-1">
          <h2 id="exam-exit-title" className="text-lg font-black text-slate-900">
            Sınavdan Çıkmak İstiyor Musun?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Şu ana kadar <strong>{answeredCount} / {totalCount}</strong> soru ilerledin. Şimdi çıkarsan bu deneme kaydedilmez.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm cursor-pointer"
          >
            Sınava Devam Et
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="py-3 rounded-2xl border-2 border-slate-200 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-slate-700 font-bold text-sm cursor-pointer"
          >
            Evet, Çık
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExamCategoryReport({ analysis, earnedStars = null }) {
  if (!analysis) return null;
  return (
    <div className="space-y-4">
      {/* Özet Kartları */}
      <div className={`grid gap-2 text-center ${earnedStars !== null ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
        <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-3">
          <div className="text-[11px] font-bold text-indigo-700">Başarı</div>
          <div className="text-xl sm:text-2xl font-black text-indigo-900 mt-0.5 tabular-nums">
            %{analysis.accuracy}
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3">
          <div className="text-[11px] font-bold text-emerald-700">Doğru</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-800 mt-0.5 tabular-nums">
            {analysis.correct}/{analysis.total}
          </div>
        </div>
        <div className="rounded-2xl bg-rose-50 border border-rose-100 p-3">
          <div className="text-[11px] font-bold text-rose-700">Yanlış / Boş</div>
          <div className="text-xl sm:text-2xl font-black text-rose-800 mt-0.5 tabular-nums">
            {analysis.incorrect} / {analysis.unanswered}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-100 border border-slate-200 p-3">
          <div className="text-[11px] font-bold text-slate-600 flex items-center justify-center gap-1">
            <Clock size={12} /> Süre
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 mt-1 tabular-nums">
            {formatDurationCompact(analysis.totalTimeSec)}
          </div>
          <div className="text-[10px] font-bold text-slate-500">Ort. {analysis.avgTimeSec} sn</div>
        </div>
        {earnedStars !== null && (
          <div className="col-span-2 sm:col-span-1 rounded-2xl bg-amber-50 border border-amber-200 p-3">
            <div className="text-[11px] font-bold text-amber-800">Kazanılan</div>
            <div className="text-xl sm:text-2xl font-black text-amber-800 mt-0.5 tabular-nums">
              +{earnedStars} ⭐
            </div>
          </div>
        )}
      </div>

      {/* Güçlü & Geliştirilecek Alan Özeti */}
      {(analysis.strongAreas.length > 0 || analysis.focusAreas.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
              <Award size={15} className="text-emerald-600" /> Güçlü Alanların
            </div>
            {analysis.strongAreas.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {analysis.strongAreas.slice(0, 5).map((area) => (
                  <span
                    key={area.category}
                    className="px-2.5 py-1 rounded-xl bg-white border border-emerald-200 text-emerald-900 text-xs font-bold"
                  >
                    {area.label} ({area.correct}/{area.total})
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-800">
                İlk denemeler ısınma aşamasıdır; tekrar ettikçe güçlü alanların hızla ortaya çıkacak.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-950">
              <Target size={15} className="text-amber-600" /> Birlikte Güçlendirelim
            </div>
            {analysis.focusAreas.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {analysis.focusAreas.slice(0, 5).map((area) => (
                  <span
                    key={area.category}
                    className="px-2.5 py-1 rounded-xl bg-white border border-amber-200 text-amber-950 text-xs font-bold"
                  >
                    {area.label} ({area.correct}/{area.total})
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-amber-900 font-semibold flex items-center gap-1">
                <Sparkles size={13} /> Tüm kategorilerde %75 ve üzeri başarı sağladın!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Kategori Kırılım Çubukları */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black text-slate-800">
            BİLSEM Alan Bazlı Karne ({analysis.categoryBreakdown.length} Alan)
          </h3>
          <span className="text-[11px] font-bold text-slate-500">Doğru / Toplam</span>
        </div>
        <div className="space-y-2">
          {analysis.categoryBreakdown.map((area) => {
            const barColor =
              area.accuracy >= 75
                ? 'bg-emerald-500'
                : area.accuracy >= 50
                ? 'bg-amber-400'
                : 'bg-rose-400';
            return (
              <div key={area.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 gap-2">
                  <span className="truncate">{area.label}</span>
                  <span className="tabular-nums shrink-0 text-slate-800">
                    {area.correct}/{area.total} (%{area.accuracy})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.max(4, area.accuracy)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ExamReviewPanel({ results = [], examTitle = 'Deneme Sınavı', onClose }) {
  const wrongOrBlankEntries = results
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !item.isCorrect);

  const [filter, setFilter] = useState(wrongOrBlankEntries.length > 0 ? 'mistakes' : 'all');
  const [cursor, setCursor] = useState(0);

  const visibleEntries =
    filter === 'mistakes'
      ? wrongOrBlankEntries
      : results.map((item, idx) => ({ item, idx }));

  const safeCursor = Math.min(cursor, Math.max(0, visibleEntries.length - 1));
  const activeEntry = visibleEntries[safeCursor];
  const res = activeEntry?.item;
  const q = res?.question;

  const speakExplanation = () => {
    if (!q?.explanation) return;
    const text =
      q.category === 'cipher' ? cipherTextForSpeech(q.explanation) : q.explanation;
    voiceService.speak(text, { tone: 'hint' });
  };

  return (
    <main className="min-h-screen bg-slate-50 px-2.5 pt-3 sm:p-6 pb-28 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-3.5">
        {/* Üst Çubuk */}
        <header className="bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              voiceService.stop();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-700 hover:text-indigo-700 cursor-pointer"
          >
            <ArrowLeft size={18} /> Karneye Dön
          </button>

          <div className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
            <Eye size={17} className="text-indigo-600" /> {examTitle} · Çözüm İnceleme
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFilter('mistakes');
                setCursor(0);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                filter === 'mistakes'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Yanlış & Boş ({wrongOrBlankEntries.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setCursor(0);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tümü ({results.length})
            </button>
          </div>
        </header>

        {/* Numaralı Soru Şeridi */}
        {visibleEntries.length > 0 && (
          <div className="bg-white px-3 py-2.5 rounded-2xl border border-slate-200 flex items-center gap-1.5 overflow-x-auto">
            {visibleEntries.map(({ item, idx }, pos) => {
              const isCurrent = pos === safeCursor;
              const isBlank = item.selectedId === null || item.selectedId === undefined;
              const tone = item.isCorrect
                ? isCurrent
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : isBlank
                ? isCurrent
                  ? 'bg-slate-700 text-white border-slate-800'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
                : isCurrent
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-rose-50 text-rose-800 border-rose-200';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    voiceService.stop();
                    setCursor(pos);
                  }}
                  className={`min-w-9 h-9 px-2 rounded-xl border-2 text-xs font-black shrink-0 cursor-pointer transition ${tone}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}

        {!activeEntry || !q ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-8 text-center space-y-3">
            <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
            <h2 className="text-xl font-black text-slate-900">Tebrikler, Yanlış veya Boş Sorun Yok!</h2>
            <p className="text-sm text-slate-600">
              İstersen yukarıdaki “Tümü” sekmesinden çözdüğün tüm soruları inceleyebilirsin.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Soru Durum Bandı */}
            <div
              className={`rounded-2xl border-2 px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
                res.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-black text-sm">
                {res.isCorrect ? (
                  <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                ) : (
                  <XCircle size={20} className="text-rose-600 shrink-0" />
                )}
                <span>
                  Soru {activeEntry.idx + 1} · {EXAM_CATEGORY_LABELS[q.category] || q.category} · Sv.{' '}
                  {q.difficulty || q.level || 1}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span>
                  {res.isCorrect
                    ? 'Doğru Cevapladın'
                    : res.selectedId === null
                    ? `Boş Bırakıldı (Doğru: ${q.correctOptionId})`
                    : `Senin Seçimin: ${res.selectedId} · Doğru: ${q.correctOptionId}`}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white/80 text-slate-700 tabular-nums">
                  {(Math.max(0, res.responseTimeMs || 0) / 1000).toFixed(1)} sn
                </span>
              </div>
            </div>

            {/* Soru Görseli */}
            <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 flex flex-col items-center gap-3.5 shadow-xs">
              {q.category === 'cipher' ? (
                <CipherQuestionBoard question={q} compact showPrompt />
              ) : (
                <>
                  {q.promptText && (
                    <p className="text-center text-sm sm:text-base font-extrabold text-slate-800 leading-snug">
                      {q.promptText}
                    </p>
                  )}
                  <ExamVisualBoard visualData={q.visualData} blankMark={q.category !== 'memory'} memoryPhase="both" />
                </>
              )}
            </section>

            {/* Şıklar (Doğru & Seçilen Vurgulu) */}
            <div
              className={`grid gap-2.5 ${
                (q.options || []).length === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {(q.options || []).map((option, optIdx) => {
                const isCorrectOpt = option.id === q.correctOptionId;
                const isPickedWrong = option.id === res.selectedId && !isCorrectOpt;
                const spanLast =
                  q.options.length === 5 && optIdx === 4 ? 'col-span-2 sm:col-span-1' : '';
                return (
                  <div
                    key={option.id}
                    className={`relative min-h-24 p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 ${spanLast} ${
                      isCorrectOpt
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isPickedWrong
                        ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-200'
                        : 'bg-white border-slate-200 opacity-75'
                    }`}
                  >
                    <span className="absolute top-1.5 left-2 text-xs font-black text-slate-500">
                      {option.id}
                    </span>
                    {isCorrectOpt && (
                      <span className="absolute top-1.5 right-2 text-[10px] font-black px-1.5 py-0.5 rounded-md bg-emerald-600 text-white">
                        Doğru
                      </span>
                    )}
                    {isPickedWrong && (
                      <span className="absolute top-1.5 right-2 text-[10px] font-black px-1.5 py-0.5 rounded-md bg-rose-600 text-white">
                        Seçimin
                      </span>
                    )}
                    <div className="pt-3">
                      <ExamOptionContent question={q} option={option} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Kural Açıklaması */}
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-black text-amber-900 uppercase tracking-wide">
                  Çözüm Kuralı
                </div>
                <p className="text-sm font-semibold text-amber-950 leading-relaxed">
                  {q.category === 'cipher' ? (
                    <CipherText text={q.explanation || 'Sembol–sayı eşleşmesini satır satır karşılaştır.'} />
                  ) : (
                    q.explanation || 'Örüntü veya dönüşüm kuralını adım adım takip et.'
                  )}
                </p>
              </div>
              {q.explanation && (
                <button
                  type="button"
                  onClick={speakExplanation}
                  aria-label="Açıklamayı sesli dinle"
                  className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shrink-0 cursor-pointer"
                >
                  <Volume2 size={18} />
                </button>
              )}
            </div>

            {/* Önceki / Sonraki Gezinme */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeCursor <= 0}
                onClick={() => {
                  voiceService.stop();
                  setCursor((c) => Math.max(0, c - 1));
                }}
                className="flex-1 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 font-extrabold text-slate-700 disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={17} /> Önceki Soru
              </button>
              <button
                type="button"
                disabled={safeCursor >= visibleEntries.length - 1}
                onClick={() => {
                  voiceService.stop();
                  setCursor((c) => Math.min(visibleEntries.length - 1, c + 1));
                }}
                className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Sonraki Soru <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
