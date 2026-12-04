import { useState, useEffect } from 'react';
import { Flag, X, Check } from 'lucide-react';
import { storageService } from '../services/storageService';

const FLAG_REASONS = [
  'Görsel / ekran taşması var',
  'Kural veya açıklama anlaşılmadı',
  'Şıklarda hata / çakışma şüphesi',
  'Sınıf düzeyine göre çok zor veya kolay',
];

export function FlagQuestionButton({
  profile,
  category,
  grade,
  level,
  question,
  onSaved,
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(FLAG_REASONS[0]);
  const [note, setNote] = useState('');
  const [flagged, setFlagged] = useState(false);

  useEffect(() => {
    setFlagged(false);
    setOpen(false);
    setReason(FLAG_REASONS[0]);
    setNote('');
  }, [question?.id]);

  if (!profile || !question) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const latest = storageService.getActiveProfile() || profile;
    const prev = Array.isArray(latest.flaggedQuestions) ? latest.flaggedQuestions : [];

    const entry = {
      id: `flg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleString('tr-TR'),
      category,
      grade: grade || latest.grade || 1,
      level: level || question.difficulty || question.level || 1,
      reason,
      note: note.trim(),
      promptText: question.promptText || '',
      explanation: question.explanation || '',
      correctOptionId: question.correctOptionId || null,
      snapshot: question,
    };

    storageService.updateProfileSettings(latest.id, {
      flaggedQuestions: [entry, ...prev].slice(0, 30),
    });

    if (typeof onSaved === 'function') onSaved();
    setFlagged(true);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={flagged ? 'Bu soru incelenmek üzere işaretlendi' : 'Bu soruyu veli denetimi için işaretle'}
        className={`p-2 rounded-xl border transition cursor-pointer ${
          flagged
            ? 'bg-rose-100 border-rose-300 text-rose-700'
            : 'bg-slate-100 border-transparent hover:bg-rose-50 hover:text-rose-600 text-slate-500'
        }`}
      >
        {flagged ? <Check size={16} /> : <Flag size={16} />}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
                <Flag size={18} className="text-rose-600" /> Soruyu İncelemeye Al
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                {FLAG_REASONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setReason(item)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-xs font-bold transition cursor-pointer ${
                      reason === item
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Kısa not (isteğe bağlı)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  Denetime Gönder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}