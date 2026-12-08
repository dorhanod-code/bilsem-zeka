import { useEffect, useRef, useState } from 'react';
import {
  X,
  Gift,
  Ticket,
  Sparkles,
  Lock,
  Check,
  CheckCircle2,
  Settings,
  ShieldCheck,
  Save,
  Volume2,
} from 'lucide-react';
import {
  STARTER_AVATARS,
  SECRET_AVATARS,
  COUPON_EMOJIS,
  getCouponTemplate,
} from '../config/rewards';
import { getAvatarMeta } from '../config/avatars';
import {
  DEFAULT_VOICE_PROFILE_ID,
  PRIMARY_VOICE_PROFILES,
  getPrimaryVoiceProfile,
} from '../config/voices';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';
import { AnimatedAvatar } from './AnimatedAvatar';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { verifyParentPin } from '../services/parentPinService';

export function RewardWalletModal({
  profile,
  onClose,
  onEquipAvatar,
  onRedeemCoupon,
  onSaveCustomCoupons,
  onUpdateAudioSettings,
}) {
  useEscapeKey(onClose);
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);
  const [tab, setTab] = useState('coupons');
  const [confirmRedeemId, setConfirmRedeemId] = useState(null);
  const [pinBusy, setPinBusy] = useState(false);
  const hasParentPin = Boolean(profile?.parentPinHash && profile?.parentPinSalt);

  const [pinInput, setPinInput] = useState('');
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const savedNoticeTimerRef = useRef(null);

  useEffect(() => () => {
    if (savedNoticeTimerRef.current) {
      window.clearTimeout(savedNoticeTimerRef.current);
      savedNoticeTimerRef.current = null;
    }
  }, []);

  const tpl10 = getCouponTemplate(profile, 10);
  const tpl16 = getCouponTemplate(profile, 16);

  const [form10, setForm10] = useState({
    emoji: tpl10.emoji,
    title: tpl10.title,
    desc: tpl10.desc,
  });
  const [form16, setForm16] = useState({
    emoji: tpl16.emoji,
    title: tpl16.title,
    desc: tpl16.desc,
  });

  const unlockedAvatars = Array.isArray(profile.unlockedAvatars) ? profile.unlockedAvatars : [];
  const earnedCoupons = Array.isArray(profile.earnedCoupons) ? profile.earnedCoupons : [];
  const hasStep10Coupon = earnedCoupons.some((c) => c.step === 10);
  const hasStep16Coupon = earnedCoupons.some((c) => c.step === 16);
  const activeVoiceId = getPrimaryVoiceProfile(
    profile.voiceProfileId || DEFAULT_VOICE_PROFILE_ID
  ).id;

  const handleSelectAvatarVoice = (voiceId) => {
    const chosen = getPrimaryVoiceProfile(voiceId);
    soundService.playVoiceCue(chosen.id);
    voiceService.configure({
      voiceProfileId: chosen.id,
      grade: profile.grade,
      deviceVoiceName: '',
    });
    if (typeof onUpdateAudioSettings === 'function') {
      onUpdateAudioSettings({
        voiceProfileId: chosen.id,
        deviceVoiceName: '',
      });
    }
    const mascot = getAvatarMeta(profile.avatar);
    voiceService.testVoice({
      text: `Merhaba ${profile.name}! Ben ${mascot.label}. Artık seninle bu sesle konuşacağım!`,
      audioKey: 'welcome_owl',
      voiceProfileId: chosen.id,
      grade: profile.grade,
    });
  };

  const handleUnlockParent = async (e) => {
    e.preventDefault();
    setPinBusy(true);
    setPinError(false);
    try {
      if (!hasParentPin) {
        throw new Error('Önce Veli Paneli’nde 4 haneli PIN belirleyin.');
      }
      if (!(await verifyParentPin(pinInput, profile))) {
        throw new Error('PIN yanlış. Tekrar deneyin.');
      }
      setParentUnlocked(true);
      setPinInput('');
    } catch (error) {
      setPinInput('');
      setPinError(error.message || 'PIN doğrulanamadı.');
    } finally {
      setPinBusy(false);
    }
  };

  const handleSaveCoupons = (e) => {
    e.preventDefault();
    onSaveCustomCoupons({
      10: form10,
      16: form16,
    });
    setSavedNotice(true);
    if (savedNoticeTimerRef.current) window.clearTimeout(savedNoticeTimerRef.current);
    savedNoticeTimerRef.current = window.setTimeout(() => {
      setSavedNotice(false);
      savedNoticeTimerRef.current = null;
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto">
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wallet-modal-title" className="bg-white w-full max-w-xl max-h-[85dvh] rounded-3xl shadow-xl border border-slate-200 flex flex-col overflow-hidden my-auto">
        {/* Başlık */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="wallet-modal-title" className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Gift className="text-amber-500" /> Hediye Cüzdanı, Avatar & Ses
          </h2>
          <button
            onClick={onClose}
            aria-label="Hediye cüzdanını kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3 Sekme */}
        <div className="px-6 pt-3 pb-2 bg-slate-50 border-b border-slate-100 grid grid-cols-3 gap-1.5">
          <button
            onClick={() => setTab('coupons')}
            className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'coupons'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <Ticket size={16} /> Kuponlarım
          </button>

          <button
            onClick={() => setTab('avatars')}
            className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'avatars'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <Sparkles size={16} /> Avatar & Ses ({unlockedAvatars.length}/{SECRET_AVATARS.length})
          </button>

          <button
            onClick={() => setTab('parent')}
            className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === 'parent'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <Settings size={16} /> Veli Ayarı
          </button>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* SEKME 1: KUPONLARIM */}
          {tab === 'coupons' && (
            <div className="space-y-4">
              {earnedCoupons.length > 0 ? (
                <div className="space-y-3">
                  {earnedCoupons.map((cpn) => (
                    <div
                      key={cpn.id}
                      className={`p-4 rounded-2xl border-2 transition ${
                        cpn.redeemed
                          ? 'bg-slate-50 border-slate-200 opacity-65'
                          : 'bg-gradient-to-br from-amber-50 to-orange-50 border-dashed border-amber-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-white border border-amber-200 text-2xl flex items-center justify-center shrink-0">
                            {cpn.emoji}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-extrabold text-slate-900">{cpn.title}</h3>
                              {cpn.redeemed ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                                  <CheckCircle2 size={12} /> Kullanıldı
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black">
                                  Kullanıma Hazır
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{cpn.desc}</p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Kazanıldığı tarih: {cpn.earnedAt}
                            </p>
                          </div>
                        </div>
                      </div>

                      {!cpn.redeemed && (
                        <div className="mt-3 pt-3 border-t border-amber-200/70 flex justify-end">
                          {confirmRedeemId === cpn.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-700">
                                Veli onayıyla kullanıldı mı?
                              </span>
                              <button
                                onClick={() => {
                                  onRedeemCoupon(cpn.id);
                                  setConfirmRedeemId(null);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Evet, İşaretle
                              </button>
                              <button
                                onClick={() => setConfirmRedeemId(null)}
                                className="px-2.5 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                Vazgeç
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmRedeemId(cpn.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-800 text-xs font-extrabold cursor-pointer"
                            >
                              Kullanıldı İşaretle
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-center">
                  <div className="text-3xl mb-1">🎟️</div>
                  <div className="font-extrabold text-slate-900 text-sm">
                    Henüz kazanılmış ödül kuponun yok
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Macera Yolu&apos;ndaki büyük sandıklara ulaştığında gerçek sürpriz kuponlar burada birikir!
                  </p>
                </div>
              )}

              {/* Yaklaşan Sandık Kuponları */}
              {(!hasStep10Coupon || !hasStep16Coupon) && (
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
                    Haritada Seni Bekleyen Kuponlar
                  </h4>
                  {!hasStep10Coupon && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl opacity-75">{tpl10.emoji}</span>
                        <div>
                          <div className="font-bold text-slate-700 text-sm">{tpl10.title}</div>
                          <div className="text-xs text-slate-500">10. Durak Hazine Sandığı&apos;nda açılır</div>
                        </div>
                      </div>
                      <Lock size={16} className="text-slate-400 shrink-0" />
                    </div>
                  )}
                  {!hasStep16Coupon && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl opacity-75">{tpl16.emoji}</span>
                        <div>
                          <div className="font-bold text-slate-700 text-sm">{tpl16.title}</div>
                          <div className="text-xs text-slate-500">16. Durak Büyük Final&apos;de açılır</div>
                        </div>
                      </div>
                      <Lock size={16} className="text-slate-400 shrink-0" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SEKME 2: AVATARLARIM & AVATAR SESİ */}
          {tab === 'avatars' && (
            <div className="space-y-5">
              {/* Avatar Sesi Seçimi (Öğretmen Emel / Çocuk Leda) */}
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/45 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-indigo-700 inline-flex items-center gap-1.5">
                    <Volume2 size={14} /> Konuşan Ses Profili
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Dinlemek için dokun
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRIMARY_VOICE_PROFILES.map((vp) => {
                    const isSelected = vp.id === activeVoiceId;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectAvatarVoice(vp.id)}
                        className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                          isSelected
                            ? 'bg-white border-indigo-600 shadow-xs'
                            : 'bg-white/80 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-extrabold text-slate-900 leading-tight">
                            {vp.displayLabel}
                          </span>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                              <Check size={10} />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {vp.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-indigo-600 mb-2.5">
                  Sandıktan Çıkan Gizli Avatarlar
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SECRET_AVATARS.map((av) => {
                    const isUnlocked = unlockedAvatars.includes(av.emoji);
                    const isEquipped = profile.avatar === av.emoji;

                    return (
                      <button
                        key={av.id}
                        disabled={!isUnlocked}
                        onClick={() => onEquipAvatar(av.emoji)}
                        className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition ${
                          isEquipped
                            ? 'bg-indigo-50 border-indigo-600'
                            : isUnlocked
                            ? 'bg-white border-slate-200 hover:border-indigo-400 cursor-pointer'
                            : 'bg-slate-50 border-dashed border-slate-200 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                              isUnlocked ? 'bg-indigo-50' : 'bg-slate-200 grayscale opacity-75'
                            }`}
                          >
                            <AnimatedAvatar emoji={av.emoji} size="sm" motion={isEquipped ? 'success' : 'idle'} />
                          </div>
                          <div>
                            <div className="font-extrabold text-sm text-slate-900">{av.name}</div>
                            <div className="text-[11px] text-slate-500">{av.source}</div>
                          </div>
                        </div>

                        {isEquipped ? (
                          <span className="p-1.5 rounded-full bg-indigo-600 text-white shrink-0">
                            <Check size={14} />
                          </span>
                        ) : !isUnlocked ? (
                          <Lock size={16} className="text-slate-400 shrink-0" />
                        ) : (
                          <span className="text-xs font-bold text-indigo-600 shrink-0">Seç</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400 mb-2.5">
                  Başlangıç Avatarları
                </h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {STARTER_AVATARS.map((av) => {
                    const isEquipped = profile.avatar === av.emoji;
                    return (
                      <button
                        key={av.emoji}
                        onClick={() => onEquipAvatar(av.emoji)}
                        className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition cursor-pointer ${
                          isEquipped
                            ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-200'
                            : 'bg-white border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <AnimatedAvatar
                          emoji={av.emoji}
                          size="sm"
                          motion={isEquipped ? 'success' : 'idle'}
                        />
                        <span className="text-[11px] font-bold text-slate-700 text-center leading-tight">
                          {av.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SEKME 3: VELİ KUPON AYARI */}
          {tab === 'parent' &&
            (!parentUnlocked ? (
              <form onSubmit={handleUnlockParent} className="py-4 text-center space-y-4 max-w-xs mx-auto">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900">Veli Onayı Gerekli</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {hasParentPin
                      ? 'Ödül kuponlarını düzenlemek için Veli PIN’inizi girin.'
                      : 'Önce Veli Paneli’nde 4 haneli PIN belirleyin.'}
                  </p>
                </div>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  aria-label="Veli PIN’i"
                  placeholder="4 haneli PIN"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center font-bold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required={hasParentPin}
                  disabled={!hasParentPin || pinBusy}
                />
                {pinError && (
                  <p role="alert" className="text-xs font-bold text-red-600">{pinError}</p>
                )}
                <button
                  type="submit"
                  disabled={!hasParentPin || pinBusy}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {pinBusy ? 'Kontrol ediliyor…' : 'Kilidi Aç'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveCoupons} className="space-y-4">
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  Burada belirlediğiniz ödüller, öğrenci <strong>10. Durak</strong> ve{' '}
                  <strong>16. Durak</strong> sandıklarını açtığında Altın Kupon olarak çıkar ve tüm cihazlarda eşitlenir.
                </p>

                {/* 10. Durak Kupon Ayarı */}
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-3">
                  <div className="font-extrabold text-sm text-amber-900">
                    10. Durak — Hazine Sandığı Ödülü
                  </div>
                  <div className="flex gap-2">
                    {COUPON_EMOJIS.map((em) => (
                      <button
                        type="button"
                        key={em}
                        onClick={() => setForm10((f) => ({ ...f, emoji: em }))}
                        className={`w-10 h-10 rounded-xl border-2 text-xl flex items-center justify-center cursor-pointer ${
                          form10.emoji === em
                            ? 'border-amber-500 bg-white scale-105'
                            : 'border-slate-200 bg-white/60'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={form10.title}
                    onChange={(e) => setForm10((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Ödül başlığı (ör. Akşam Film Seçimi)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
                    required
                  />
                  <input
                    type="text"
                    value={form10.desc}
                    onChange={(e) => setForm10((f) => ({ ...f, desc: e.target.value }))}
                    placeholder="Kısa açıklama..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>

                {/* 16. Durak Kupon Ayarı */}
                <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-3">
                  <div className="font-extrabold text-sm text-indigo-900">
                    16. Durak — Büyük Final Ödülü
                  </div>
                  <div className="flex gap-2">
                    {COUPON_EMOJIS.map((em) => (
                      <button
                        type="button"
                        key={em}
                        onClick={() => setForm16((f) => ({ ...f, emoji: em }))}
                        className={`w-10 h-10 rounded-xl border-2 text-xl flex items-center justify-center cursor-pointer ${
                          form16.emoji === em
                            ? 'border-indigo-600 bg-white scale-105'
                            : 'border-slate-200 bg-white/60'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={form16.title}
                    onChange={(e) => setForm16((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Büyük final ödülü (ör. Birlikte Dondurma Keyfi)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
                    required
                  />
                  <input
                    type="text"
                    value={form16.desc}
                    onChange={(e) => setForm16((f) => ({ ...f, desc: e.target.value }))}
                    placeholder="Kısa açıklama..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save size={18} /> {savedNotice ? 'Kaydedildi ✓' : 'Ödül Kuponlarını Kaydet'}
                </button>
              </form>
            ))}
        </div>
      </div>
    </div>
  );
}