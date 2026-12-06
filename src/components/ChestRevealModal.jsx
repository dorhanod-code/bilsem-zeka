import { useEffect, useRef, useState } from 'react';
import { Sparkles, Star, Ticket, Check, X } from 'lucide-react';
import { soundService } from '../services/soundService';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';

const CONFETTI_PIECES = [
  { left: '8%', color: '#f59e0b', delay: '0ms' },
  { left: '16%', color: '#ec4899', delay: '80ms' },
  { left: '25%', color: '#22c55e', delay: '140ms' },
  { left: '34%', color: '#3b82f6', delay: '40ms' },
  { left: '44%', color: '#a855f7', delay: '120ms' },
  { left: '53%', color: '#ef4444', delay: '60ms' },
  { left: '62%', color: '#eab308', delay: '160ms' },
  { left: '71%', color: '#06b6d4', delay: '90ms' },
  { left: '81%', color: '#f97316', delay: '30ms' },
  { left: '90%', color: '#10b981', delay: '110ms' },
];

export function ChestRevealModal({
  reward,
  currentAvatar,
  alreadyOpened = false,
  onReveal,
  onEquipAvatar,
  onClose,
  soundEnabled = true,
}) {
  useEscapeKey(onClose, Boolean(reward));
  const dialogRef = useRef(null);
  const revealTimerRef = useRef(null);
  useDialogFocus(dialogRef, Boolean(reward));
  const [phase, setPhase] = useState(alreadyOpened ? 'opened' : 'closed');
  const [equipped, setEquipped] = useState(
    Boolean(reward?.avatar && currentAvatar === reward.avatar.emoji)
  );

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  if (!reward) return null;

  const isEgg = reward.boxType === 'egg';
  const displayTitle = reward.boxTitle || reward.title || (isEgg ? 'Sürpriz Yumurta' : 'Sürpriz Sandık');

  const boxEmoji =
    isEgg
      ? phase === 'opened'
        ? '🐣'
        : '🥚'
      : reward.boxType === 'gift'
      ? '🎁'
      : phase === 'opened'
      ? '🏆'
      : '🧰';

  const handleOpenClick = () => {
    if (phase !== 'closed') return;
    setPhase('shaking');
    if (soundEnabled) {
      try {
        soundService.playUnlock?.();
      } catch {
        // Ses hatası yumurta/sandık açılışını engellememeli
      }
    }
    revealTimerRef.current = setTimeout(() => {
      revealTimerRef.current = null;
      setPhase('opened');
      if (soundEnabled) {
        try {
          soundService.playChest?.();
        } catch {
          // Ses hatası ödül kaydını engellememeli
        }
      }
      if (typeof onReveal === 'function') {
        onReveal();
      }
    }, 650);
  };

  const handleEquip = () => {
    if (!reward.avatar || typeof onEquipAvatar !== 'function') return;
    onEquipAvatar(reward.avatar.emoji);
    setEquipped(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <style>{`
        @keyframes chestShake {
          0%, 100% { transform: rotate(0deg) scale(1.06); }
          20% { transform: rotate(-12deg) scale(1.12); }
          40% { transform: rotate(12deg) scale(1.14); }
          60% { transform: rotate(-10deg) scale(1.16); }
          80% { transform: rotate(10deg) scale(1.12); }
        }
        @keyframes confettiDrop {
          0% { transform: translateY(-16px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(220px) rotate(360deg); opacity: 0; }
        }
      `}</style>

      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="chest-modal-title" className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl border-2 border-amber-200 p-6 sm:p-7 text-center overflow-hidden">
        {phase === 'opened' && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden">
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                className="absolute top-0 w-3 h-3 rounded-xs"
                style={{
                  left: c.left,
                  backgroundColor: c.color,
                  animation: `confettiDrop 1.4s ease-out ${c.delay} forwards`,
                }}
              />
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          aria-label="Ödül penceresini kapat"
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer z-10"
        >
          <X size={20} />
        </button>

        {phase !== 'opened' ? (
          <div className="py-4 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
              <Sparkles size={14} /> Sürpriz Ödül Hazır!
            </span>

            <h3 id="chest-modal-title" className="text-2xl font-black text-slate-900">{displayTitle}</h3>

            <button
              onClick={handleOpenClick}
              className="mx-auto w-36 h-36 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 border-4 border-white shadow-xl flex items-center justify-center text-7xl cursor-pointer transition hover:scale-105"
              style={
                phase === 'shaking'
                  ? { animation: 'chestShake 0.65s ease-in-out infinite' }
                  : undefined
              }
            >
              {boxEmoji}
            </button>

            <p className="text-sm text-slate-600 font-medium">
              {phase === 'shaking'
                ? isEgg
                  ? 'Yumurta çatlıyor...'
                  : 'Sandık açılıyor...'
                : isEgg
                ? 'İçindeki sürprizi görmek için yumurtaya dokun!'
                : 'İçindeki sürprizi görmek için sandığa dokun!'}
            </p>

            <button
              onClick={handleOpenClick}
              disabled={phase === 'shaking'}
              className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer disabled:opacity-70"
            >
              {phase === 'shaking'
                ? 'Açılıyor...'
                : isEgg
                ? 'Yumurtayı Aç! ✨'
                : 'Sandığı Aç! ✨'}
            </button>
          </div>
        ) : (
          <div className="space-y-4 pt-2 relative z-10">
            <div className="text-5xl">{boxEmoji}</div>

            <div>
              <h3 id="chest-modal-title" className="text-2xl font-black text-slate-900">
                {alreadyOpened
                  ? `${displayTitle} Ödülü`
                  : isEgg
                  ? 'Tebrikler! Yumurta Açıldı!'
                  : 'Tebrikler! Sandık Açıldı!'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {alreadyOpened
                  ? 'Bu ödül daha önce Hediye Cüzdanına eklendi.'
                  : 'Kazandığın tüm ödüller Hediye Cüzdanına kaydedildi.'}
              </p>
            </div>

            {!alreadyOpened && reward.stars > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 font-black text-lg">
                <Star size={20} className="fill-amber-400 text-amber-500" />+{reward.stars} Yıldız
              </div>
            )}

            {/* Gizli Avatar Kartı */}
            {reward.avatar && (
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-indigo-200 text-4xl flex items-center justify-center shrink-0 shadow-xs">
                    {reward.avatar.emoji}
                  </div>
                  <div>
                    <span className="text-[11px] font-black uppercase text-indigo-600">
                      Gizli Avatar Açıldı
                    </span>
                    <div className="font-extrabold text-slate-900">{reward.avatar.name}</div>
                  </div>
                </div>

                <button
                  onClick={handleEquip}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 transition cursor-pointer flex items-center gap-1 ${
                    equipped
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check size={14} /> Kullanılıyor
                    </>
                  ) : (
                    'Avatar Yap'
                  )}
                </button>
              </div>
            )}

            {/* Gerçek Hayat Ödül Kuponu */}
            {reward.coupon && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-dashed border-amber-400 rounded-2xl p-4 text-left space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black">
                    <Ticket size={12} /> ALTIN ÖDÜL KUPONU
                  </span>
                  <span className="text-2xl">{reward.coupon.emoji}</span>
                </div>
                <div className="font-black text-slate-900 text-base">{reward.coupon.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{reward.coupon.desc}</p>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base cursor-pointer"
            >
              Harika! Devam Et
            </button>
          </div>
        )}
      </div>
    </div>
  );
}