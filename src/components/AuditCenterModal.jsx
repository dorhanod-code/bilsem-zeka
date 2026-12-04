import { useState, useEffect, useRef } from 'react';
import {
  X,
  ShieldCheck,
  Eye,
  EyeOff,
  RefreshCw,
  Flag,
  Copy,
  Check,
  Trash2,
  BarChart3,
  Search,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { generateMatrixQuestion } from '../engines/matrixEngine';
import { generateCipherTour } from '../engines/cipherEngine';
import { generateSymmetryTour, SYMMETRY_COLORS } from '../engines/symmetryEngine';
import { generatePartWholeTour } from '../engines/partWholeEngine';
import { makeLogicQuestion } from '../engines/logicEngine';
import { CipherSymbol, CipherSymbolStrip, CipherText } from './CipherSymbol';
import { ShapeSvg } from './ShapeSvg';
import { storageService } from '../services/storageService';
import { createQuestionFlag } from '../services/flaggedQuestionService';
import { verifyParentPin } from '../services/parentPinService';
import { useEscapeKey } from '../hooks/useEscapeKey';

const MODULE_META = [
  { id: 'matrix', label: 'Matris ve Örüntü', emoji: '🧩' },
  { id: 'cipher', label: 'Şifreleme ve Kodlama', emoji: '🔐' },
  { id: 'part_whole', label: 'Parça – Bütün', emoji: '🧱' },
  { id: 'symmetry', label: 'Simetri Aynası', emoji: '🪞' },
  { id: 'analogy', label: 'Benzeşim', emoji: '🔗' },
  { id: 'number_sequence', label: 'Sayı Dizisi', emoji: '🔢' },
  { id: 'verbal_antonym', label: 'Eş – Zıt Anlam', emoji: '📖' },
  { id: 'memory', label: 'Kısa Süreli Bellek', emoji: '🧠' },
  { id: 'spatial', label: 'Küp ve Perspektif', emoji: '🧊' },
  { id: 'shadow_reflection', label: 'Gölge ve Yansıma', emoji: '🪞' },
];

const MODULE_LABELS = {
  matrix: 'Matris ve Örüntü',
  cipher: 'Şifreleme ve Kodlama',
  part_whole: 'Parça – Bütün',
  symmetry: 'Simetri Aynası',
  analogy: 'Benzeşim',
  number_sequence: 'Sayı Dizisi ve Mantık',
  verbal_antonym: 'Eş – Zıt Anlam',
  memory: 'Kısa Süreli Bellek',
  spatial: 'Küp ve Perspektif',
  shadow_reflection: 'Gölge ve Yansıma',
};

function generatePreviewSample(moduleId, grade, level) {
  if (moduleId === 'matrix') {
    return generateMatrixQuestion(grade, level);
  }
  if (moduleId === 'cipher') {
    return generateCipherTour(grade, level, 1)[0];
  }
  if (moduleId === 'symmetry') {
    return generateSymmetryTour(grade, level, 1)[0];
  }
  if (moduleId === 'part_whole') {
    return generatePartWholeTour(grade, level, 1)[0];
  }
  return makeLogicQuestion(moduleId, grade, Date.now() % 100, level);
}

function buildDiagnosticText(item) {
  return [
    `[BİLSEM DENETİM KAYDI]`,
    `Tarih: ${item.createdAt}`,
    `Modül: ${MODULE_LABELS[item.category] || item.category} | Sınıf: ${item.grade}. Sınıf | Seviye: ${item.level}`,
    `Sebep: ${item.reason}${item.note ? ` | Not: ${item.note}` : ''}`,
    `Soru: ${item.promptText}`,
    item.correctOptionId ? `Doğru Şık: ${item.correctOptionId}` : null,
    `Açıklama: ${item.explanation}`,
    `Teknik Özet: ${item.summary || JSON.stringify(item.snapshot || {})}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function MatrixPreview({ question, showAnswer }) {
  const vd = question.visualData;
  return (
    <div className="space-y-3">
      {vd?.layout === 'sequence' ? (
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-center flex-wrap gap-2">
          {(vd.sequence || []).map((cell, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <div
                className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center ${
                  cell === null
                    ? 'border-dashed border-indigo-400 bg-indigo-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {cell ? (
                  <ShapeSvg {...cell} size={42} />
                ) : (
                  <span className="text-xl font-black text-indigo-500">?</span>
                )}
              </div>
              {idx < vd.sequence.length - 1 && (
                <ArrowRight size={14} className="text-slate-300" />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex justify-center">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${vd?.gridSize || 3}, minmax(0, 1fr))` }}
          >
            {(vd?.grid || []).flat().map((cell, idx) => (
              <div
                key={idx}
                className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center ${
                  cell === null
                    ? 'border-dashed border-indigo-400 bg-indigo-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {cell ? (
                  <ShapeSvg {...cell} size={46} />
                ) : (
                  <span className="text-2xl font-black text-indigo-500">?</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        className={`grid gap-2 ${
          question.options.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {question.options.map((opt) => {
          const isRight = showAnswer && opt.id === question.correctOptionId;
          return (
            <div
              key={opt.id}
              className={`relative p-2.5 rounded-xl border-2 flex flex-col items-center justify-center ${
                isRight
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <span className="absolute top-1 left-1.5 text-[10px] font-black text-slate-400">
                {opt.id}
              </span>
              <ShapeSvg {...opt.visualData} size={42} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CipherPreview({ question, showAnswer }) {
  return (
    <div className="space-y-3">
      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5 text-sm">
        {question.legend && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {question.legend.map((pair, i) => (
              <div
                key={i}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 flex items-center gap-1.5 font-extrabold"
              >
                <CipherSymbol symbol={pair.symbol} size={24} />
                <span className="text-slate-400">=</span>
                <span className="text-indigo-700">{pair.digit}</span>
              </div>
            ))}
          </div>
        )}

        {question.machineExample && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 text-center text-xs font-extrabold text-indigo-900">
            <div className="flex items-center justify-center gap-2">
              <CipherSymbolStrip symbols={question.machineExample.symbols} size="sm" />
              <span>→</span>
              <span>{question.machineExample.digits.join(' ')}</span>
            </div>
          </div>
        )}

        {question.clueRows && (
          <div className="space-y-1.5">
            {question.clueRows.map((row, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center gap-3 bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-bold"
              >
                <CipherSymbolStrip symbols={row.symbols} size="sm" />
                <ArrowRight size={14} className="text-slate-400" />
                <span className="text-indigo-700">{row.digits.join(' ')}</span>
              </div>
            ))}
          </div>
        )}

        {question.symbolRows && (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              {question.symbolRows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className={`px-2 py-1.5 rounded-xl border text-center text-base ${
                    rIdx === question.highlightRowIndex
                      ? 'bg-amber-50 border-amber-400 font-bold'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <CipherSymbolStrip symbols={row} size="sm" />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              {question.shuffledCodes.map((code, cIdx) => (
                <div
                  key={cIdx}
                  className="px-2 py-1.5 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 text-center font-black text-indigo-800"
                >
                  {code.join(' ')}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-center pt-1 border-t border-slate-200 font-extrabold text-amber-800">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span>Hedef:</span>
            <CipherSymbolStrip symbols={question.target?.values || []} size="sm" />
            <span>→ ?</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {question.options.map((opt) => {
          const isRight = showAnswer && opt.id === question.correctOptionId;
          return (
            <div
              key={opt.id}
              className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 text-sm font-black ${
                isRight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <span className="text-xs text-slate-400">{opt.id})</span>
              <span>{opt.values.join(' ')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SymmetryPreview({ puzzle, showAnswer }) {
  const renderGrid = (grid, muted = false) => (
    <div
      className="grid gap-1 p-1.5 rounded-xl bg-white border border-slate-200"
      style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
    >
      {grid.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md border ${
              cell && !muted
                ? SYMMETRY_COLORS[cell]?.fillClass || 'bg-sky-500'
                : 'bg-slate-50 border-slate-200'
            }`}
          />
        ))
      )}
    </div>
  );

  if (puzzle.axis === 'diagonal') {
    return (
      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col items-center gap-2">
        <span className="text-[11px] font-extrabold text-slate-500">
          45° Köşegen Ayna ({puzzle.rows}×{puzzle.cols})
        </span>
        <div
          className="grid gap-1 p-1.5 rounded-xl bg-white border border-slate-200"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: puzzle.rows }).map((_, r) =>
            Array.from({ length: puzzle.cols }).map((__, c) => {
              if (r === c) {
                return (
                  <div
                    key={`${r}-${c}`}
                    className="w-8 h-8 rounded-md bg-amber-200 border border-amber-400 flex items-center justify-center text-[10px] font-black text-amber-800"
                  >
                    ╲
                  </div>
                );
              }
              const val = c > r ? puzzle.source[r][c] : showAnswer ? puzzle.solution[r][c] : null;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`w-8 h-8 rounded-md border ${
                    val
                      ? `${SYMMETRY_COLORS[val]?.fillClass || 'bg-sky-500'} ${
                          r > c ? 'ring-2 ring-emerald-400' : ''
                        }`
                      : 'bg-slate-50 border-slate-200'
                  }`}
                />
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col items-center gap-2">
      <span className="text-[11px] font-extrabold text-slate-500">
        {puzzle.axis === 'vertical' ? 'Dikey Ayna (Sol ↔ Sağ)' : 'Yatay Su Aynası (Üst ↕ Alt)'} •{' '}
        {puzzle.rows}×{puzzle.cols}
      </span>
      <div
        className={`flex items-center justify-center gap-2 ${
          puzzle.axis === 'horizontal' ? 'flex-col' : 'flex-row'
        }`}
      >
        {renderGrid(puzzle.source, false)}
        <div
          className={
            puzzle.axis === 'horizontal'
              ? 'w-32 h-1.5 rounded-full bg-sky-400'
              : 'w-1.5 h-28 rounded-full bg-amber-400'
          }
        />
        {renderGrid(puzzle.solution, !showAnswer)}
      </div>
    </div>
  );
}

function PartWholePreview({ question, showAnswer }) {
  const { gridSize, grid } = question.visualData;
  return (
    <div className="space-y-3">
      <div
        className="grid gap-2 max-w-xs mx-auto"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell, index) => (
          <div key={index} className="aspect-square rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center">
            {cell ? <ShapeSvg {...cell} size={gridSize === 2 ? 72 : 54} /> : <span className="text-2xl font-black text-indigo-500">?</span>}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {question.options.map((option) => (
          <div
            key={option.id}
            className={`p-2 rounded-xl border-2 flex justify-center ${
              showAnswer && option.id === question.correctOptionId
                ? 'bg-emerald-50 border-emerald-500'
                : 'bg-white border-slate-200'
            }`}
          >
            <ShapeSvg kind="quad" slices={option.slices} color={option.color} size={54} />
          </div>
        ))}
      </div>
    </div>
  );
}

function LogicPreview({ question, showAnswer }) {
  return (
    <div className="space-y-2">
      {question.category === 'memory' && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-center font-bold text-rose-900">
          Gösterilecek dizi: {question.questionData.sequence.join(' → ')}
        </div>
      )}
      {question.visualData?.kind && (
        <div className="rounded-xl border border-slate-200 bg-white p-2 flex justify-center">
          <ShapeSvg {...question.visualData} size={150} />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {question.options.map((option) => (
          <div
            key={option.id}
            className={`rounded-xl border-2 px-3 py-2.5 font-bold ${
              showAnswer && option.id === question.correctOptionId
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <span className="mr-2 text-xs text-slate-400">{option.id}</span>
            {option.visualData
              ? <ShapeSvg {...option.visualData} size={80} />
              : option.value}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditCenterModal({ profile, onClose, onProfileUpdated }) {
  useEscapeKey(onClose);
  const [mathChallenge] = useState(() => {
    const a = Math.floor(Math.random() * 30) + 20;
    const b = Math.floor(Math.random() * 30) + 20;
    return { a, b, answer: a + b };
  });
  const [pinInput, setPinInput] = useState('');
  const hasParentPin = Boolean(profile?.parentPinHash && profile?.parentPinSalt);
  const [challengeAccepted, setChallengeAccepted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [holdProgress, setHoldProgress] = useState(false);
  const holdTimerRef = useRef(null);

  const [tab, setTab] = useState('preview'); // 'preview' | 'flags' | 'calibration'
  const [previewModule, setPreviewModule] = useState('matrix');
  const [previewGrade, setPreviewGrade] = useState(profile?.grade || 1);
  const [previewLevel, setPreviewLevel] = useState(1);
  const [showAnswer, setShowAnswer] = useState(true);
  const [sample, setSample] = useState(() =>
    generatePreviewSample('matrix', profile?.grade || 1, 1)
  );
  const [previewFlagged, setPreviewFlagged] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => () => window.clearTimeout(holdTimerRef.current), []);

  const updatePreviewSettings = (updates) => {
    const nextModule = updates.module ?? previewModule;
    const nextGrade = updates.grade ?? previewGrade;
    const nextLevel = updates.level ?? previewLevel;
    if (updates.module !== undefined) setPreviewModule(nextModule);
    if (updates.grade !== undefined) setPreviewGrade(nextGrade);
    if (updates.level !== undefined) setPreviewLevel(nextLevel);
    setSample(generatePreviewSample(nextModule, nextGrade, nextLevel));
    setPreviewFlagged(false);
  };

  const flaggedList = Array.isArray(profile?.flaggedQuestions) ? profile.flaggedQuestions : [];

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (hasParentPin) {
      try {
        const valid = await verifyParentPin(pinInput, profile);
        if (!valid) {
          setPinError('PIN yanlış. Tekrar deneyin.');
          setPinInput('');
          return;
        }
        setUnlocked(true);
        setPinInput('');
        setPinError('');
      } catch (error) {
        setPinError(error.message || 'PIN doğrulanamadı.');
        setPinInput('');
      }
      return;
    }

    if (Number(pinInput.trim()) === mathChallenge.answer) {
      setChallengeAccepted(true);
      setPinError('');
    } else {
      setPinError('Yanlış sonuç, tekrar deneyin.');
      setChallengeAccepted(false);
    }
  };

  const beginUnlockHold = (event) => {
    if (!challengeAccepted || holdTimerRef.current) return;
    if (event.type === 'keydown') {
      if (event.repeat || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
    }
    setHoldProgress(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHoldProgress(false);
      setUnlocked(true);
    }, 1500);
  };

  const cancelUnlockHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(false);
  };

  const handleRegenerate = () => {
    setSample(generatePreviewSample(previewModule, previewGrade, previewLevel));
    setPreviewFlagged(false);
  };

  const handleFlagFromPreview = () => {
    if (!sample) return;
    const latest = storageService.getActiveProfile() || profile;
    const prev = Array.isArray(latest.flaggedQuestions) ? latest.flaggedQuestions : [];
    const entry = createQuestionFlag({
      question: sample,
      category: previewModule,
      grade: previewGrade,
      level: previewLevel,
      reason: 'Veli önizlemesinde işaretlendi',
    });
    storageService.updateProfileSettings(latest.id, {
      flaggedQuestions: [entry, ...prev].slice(0, 30),
    });
    onProfileUpdated();
    setPreviewFlagged(true);
  };

  const handleDeleteFlag = (flagId) => {
    const latest = storageService.getActiveProfile() || profile;
    const next = (latest.flaggedQuestions || []).filter((f) => f.id !== flagId);
    storageService.updateProfileSettings(latest.id, { flaggedQuestions: next });
    onProfileUpdated();
  };

  const handleClearFlags = () => {
    const latest = storageService.getActiveProfile() || profile;
    storageService.updateProfileSettings(latest.id, { flaggedQuestions: [] });
    onProfileUpdated();
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const getCalibrationStatus = (stat) => {
    const solved = stat?.solved || 0;
    const correct = stat?.correct || 0;
    const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

    if (solved < 5) {
      return {
        acc,
        badge: 'Veri Birikiyor',
        cls: 'bg-slate-100 text-slate-600 border-slate-200',
        advice: 'Sağlıklı zorluk ölçümü için bu alanda en az 5 soru çözülmelidir.',
      };
    }
    if (acc >= 92) {
      return {
        acc,
        badge: 'Çok Rahat',
        cls: 'bg-sky-50 text-sky-800 border-sky-200',
        advice: 'Başarı oranı çok yüksek; öğrenci bir üst seviyeye veya karma denemeye geçmeye hazır.',
      };
    }
    if (acc >= 70) {
      return {
        acc,
        badge: 'İdeal Gelişim',
        cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        advice: 'Zorluk düzeyi BİLSEM gelişimi için tam dengede ilerliyor.',
      };
    }
    return {
      acc,
      badge: 'Destek Gerekli',
      cls: 'bg-amber-50 text-amber-900 border-amber-200',
      advice: 'Bu alanda zorlanma görünüyor; Hata Kutusu tekrarı veya bir alt seviyede pekiştirme önerilir.',
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="audit-modal-title" className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Başlık */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="audit-modal-title" className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Search size={20} className="text-indigo-600" /> Veli Denetim ve Soru İnceleme Merkezi
          </h2>
          <button
            onClick={onClose}
            aria-label="Denetim merkezini kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="p-7 text-center space-y-4 max-w-xs mx-auto">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900">Veli Denetim Kilidi</h3>
              <p className="text-xs text-slate-500 mt-1">
                {hasParentPin
                  ? 'Veli Paneli’nde belirlediğiniz 4 haneli PIN’i girin.'
                  : 'İşlemi çözün, ardından açma düğmesini 1,5 saniye basılı tutun:'}
              </p>
            </div>
            {!hasParentPin && (
              <div className="text-2xl font-black text-indigo-700 bg-indigo-50 py-3 rounded-2xl">
                {mathChallenge.a} + {mathChallenge.b} = ?
              </div>
            )}
            <input
              type={hasParentPin ? 'password' : 'number'}
              inputMode={hasParentPin ? 'numeric' : 'decimal'}
              pattern={hasParentPin ? '[0-9]{4}' : undefined}
              maxLength={hasParentPin ? 4 : undefined}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError('');
                setChallengeAccepted(false);
              }}
              placeholder={hasParentPin ? '4 haneli PIN' : 'Sonucu yazın...'}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            {pinError && <p className="text-xs font-bold text-red-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
            >
              {hasParentPin ? 'PIN’i Doğrula' : 'İşlemi Doğrula'}
            </button>
            {!hasParentPin && <button
              type="button"
              disabled={!challengeAccepted}
              aria-pressed={holdProgress}
              onPointerDown={beginUnlockHold}
              onPointerUp={cancelUnlockHold}
              onPointerLeave={cancelUnlockHold}
              onPointerCancel={cancelUnlockHold}
              onKeyDown={beginUnlockHold}
              onKeyUp={cancelUnlockHold}
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold cursor-pointer disabled:cursor-not-allowed touch-none select-none"
            >
              {holdProgress ? 'Basılı tutun…' : 'Denetim merkezini açmak için basılı tut'}
            </button>}
          </form>
        ) : (
          <>
            {/* 3 Sekme */}
            <div className="px-5 pt-3 pb-2 bg-slate-50 border-b border-slate-100 grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setTab('preview')}
                className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  tab === 'preview'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                <Eye size={15} /> Hızlı Önizleme
              </button>

              <button
                onClick={() => setTab('flags')}
                className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  tab === 'flags'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                <Flag size={15} /> İşaretliler ({flaggedList.length})
              </button>

              <button
                onClick={() => setTab('calibration')}
                className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  tab === 'calibration'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                <BarChart3 size={15} /> Zorluk Analizi
              </button>
            </div>

            {/* İçerik */}
            <div className="p-5 overflow-y-auto space-y-4">
              {/* SEKME 1: HIZLI SORU ÖNİZLEME */}
              {tab === 'preview' && (
                <div className="space-y-3.5">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2.5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {MODULE_META.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => updatePreviewSettings({ module: m.id })}
                          aria-label={m.label}
                          title={m.label}
                          className={`py-2 px-2 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                            previewModule === m.id
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {m.emoji} {m.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4].map((g) => (
                          <button
                            key={g}
                            onClick={() => updatePreviewSettings({ grade: g })}
                            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                              previewGrade === g
                                ? 'bg-slate-900 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {g}. Sın
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => updatePreviewSettings({ level: lvl })}
                            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                              previewLevel === lvl
                                ? 'bg-amber-500 text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            Sv.{lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Aksiyon Çubuğu */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleRegenerate}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw size={14} /> Yeni Soru Üret
                      </button>

                      <button
                        onClick={() => setShowAnswer((v) => !v)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        {showAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                        {showAnswer ? 'Cevabı Gizle' : 'Cevabı Göster'}
                      </button>
                    </div>

                    <button
                      onClick={handleFlagFromPreview}
                      disabled={previewFlagged}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                        previewFlagged
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {previewFlagged ? <Check size={14} /> : <Flag size={14} />}
                      {previewFlagged ? 'İşaretlendi' : 'Hatalı İşaretle'}
                    </button>
                  </div>

                  {/* Canlı Soru Önizleme */}
                  {sample && (
                    <div className="space-y-3">
                      <div className="px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-100 text-xs sm:text-sm font-bold text-indigo-950">
                        {sample.promptText}
                      </div>

                      {previewModule === 'matrix' && (
                        <MatrixPreview question={sample} showAnswer={showAnswer} />
                      )}
                      {previewModule === 'cipher' && (
                        <CipherPreview question={sample} showAnswer={showAnswer} />
                      )}
                      {previewModule === 'symmetry' && (
                        <SymmetryPreview puzzle={sample} showAnswer={showAnswer} />
                      )}
                      {previewModule === 'part_whole' && (
                        <PartWholePreview question={sample} showAnswer={showAnswer} />
                      )}
                      {['analogy', 'number_sequence', 'verbal_antonym', 'memory', 'spatial', 'shadow_reflection'].includes(previewModule) && (
                        <LogicPreview question={sample} showAnswer={showAnswer} />
                      )}

                      {showAnswer && (
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-0.5">
                          <div className="font-extrabold flex items-center gap-1.5">
                            <CheckCircle2 size={15} className="text-emerald-600" />
                            {sample.correctOptionId
                              ? `Doğru Cevap: ${sample.correctOptionId} şıkkı`
                              : 'Çözüm Kuralı'}
                          </div>
                          <p>
                            {previewModule === 'cipher'
                              ? <CipherText text={sample.explanation} />
                              : sample.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SEKME 2: İŞARETLENEN SORULAR */}
              {tab === 'flags' && (
                <div className="space-y-3">
                  {flaggedList.length > 0 ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-2xl p-3">
                        <span className="text-xs font-bold text-rose-900">
                          İşaretlenen soruları kopyalayıp doğrudan geliştirme sohbetine yapıştırabilirsiniz.
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleCopy(
                                flaggedList.map(buildDiagnosticText).join('\n\n---\n\n'),
                                'ALL'
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === 'ALL' ? <Check size={13} /> : <Copy size={13} />}
                            {copiedId === 'ALL' ? 'Kopyalandı' : 'Tümünü Kopyala'}
                          </button>
                          <button
                            onClick={handleClearFlags}
                            className="px-2.5 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            Temizle
                          </button>
                        </div>
                      </div>

                      {flaggedList.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-extrabold">
                                {MODULE_LABELS[item.category] || item.category}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                                {item.grade}. Sınıf • Sv.{item.level}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">
                                {item.reason}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">
                              {item.createdAt}
                            </span>
                          </div>

                          <p className="text-xs font-bold text-slate-800">{item.promptText}</p>
                          {item.note && (
                            <p className="text-xs text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-xl">
                              Not: {item.note}
                            </p>
                          )}
                          <p className="text-xs text-slate-500">
                            {item.correctOptionId ? `Doğru: ${item.correctOptionId} • ` : ''}
                            {item.explanation}
                          </p>

                          <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                            <button
                              onClick={() => handleCopy(buildDiagnosticText(item), item.id)}
                              className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                              {copiedId === item.id ? 'Rapor Kopyalandı' : 'Raporu Kopyala'}
                            </button>
                            <button
                              onClick={() => handleDeleteFlag(item.id)}
                              className="p-1.5 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                              title="Kaydı Sil"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="py-10 text-center space-y-2 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                      <div className="text-4xl">🚩</div>
                      <div className="font-extrabold text-slate-800">
                        Henüz işaretlenmiş bir soru yok
                      </div>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Çocuk soruları çözerken üst çubuktaki bayrak ikonuna dokunarak anlaşılmayan veya sorunlu soruları buraya gönderebilirsiniz.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* SEKME 3: PEDAGOJİK ZORLUK ANALİZİ */}
              {tab === 'calibration' && (
                <div className="space-y-3.5">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                    <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <span>
                      <strong>{profile.name} ({profile.grade}. Sınıf)</strong> için aktif modüllerdeki başarı oranı ve seviye ilerlemesine göre otomatik zorluk değerlendirmesi:
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {MODULE_META.map((mod) => {
                      const stat = profile.stats?.[mod.id] || {
                        solved: 0,
                        correct: 0,
                        unlockedLevel: 1,
                      };
                      const cal = getCalibrationStatus(stat);
                      const avgSec =
                        stat.totalTimeMs && stat.solved
                          ? `${(stat.totalTimeMs / stat.solved / 1000).toFixed(1)} sn`
                          : null;

                      return (
                        <div
                          key={mod.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="font-extrabold text-slate-900 flex items-center gap-2">
                              <span>{mod.emoji}</span> {mod.label}
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${cal.cls}`}
                            >
                              {cal.badge}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="bg-slate-50 rounded-xl p-2">
                              <div className="text-slate-500">Çözülen</div>
                              <div className="font-black text-slate-900 text-sm">
                                {stat.solved || 0}
                              </div>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-2">
                              <div className="text-slate-500">Başarı</div>
                              <div className="font-black text-emerald-700 text-sm">%{cal.acc}</div>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-2">
                              <div className="text-slate-500">{avgSec ? 'Ort. Hız' : 'Seviye'}</div>
                              <div className="font-black text-indigo-700 text-sm">
                                {avgSec || `Sv. ${stat.unlockedLevel || 1}/5`}
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600">{cal.advice}</p>
                        </div>
                      );
                    })}
                  </div>

                  {Array.isArray(profile.history) && profile.history.length > 0 && (
                    <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-2">
                      <div className="font-extrabold text-xs uppercase tracking-wide text-indigo-700">
                        Son Deneme Performansı ({profile.history.length} Deneme)
                      </div>
                      <div className="space-y-1.5">
                        {profile.history.slice(0, 4).map((h, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-indigo-100 text-xs font-bold"
                          >
                            <span className="text-slate-700">{h.date || `Deneme #${profile.history.length - i}`}</span>
                            <span className="text-emerald-700">
                              {h.correct}/{h.total} Doğru
                            </span>
                            <span className="text-indigo-700">{h.avgTimeSec} sn/soru</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}