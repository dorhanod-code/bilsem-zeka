import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  Flame,
  Gamepad2,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Star,
  Tablet,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GRADE_RULES, getGradeLabel } from '../config/gradeRules';
import { STARTER_AVATARS, getAvatarMeta } from '../config/avatars';
import {
  CHILD_VOICE_PROFILES,
  DEFAULT_VOICE_PROFILE_ID,
  getVoiceProfile,
} from '../config/voices';
import { AnimatedAvatar } from './AnimatedAvatar';
import { voiceService } from '../services/voiceService';
import { soundService } from '../services/soundService';
import { verifyParentPin } from '../services/parentPinService';
import { WELCOME_GREETING_DEFAULT } from '../config/pedagogicalHelper';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';

const GRADE_CHOICES = [
  { grade: 1, title: '1. Sınıf', hint: '4 seçenek · Temel örüntü ve görsel keşif' },
  { grade: 2, title: '2. Sınıf', hint: '4 seçenek · Çoklu kural ve uzamsal düşünme' },
  { grade: 3, title: '3. Sınıf', hint: '5 seçenek · İleri matris, bellek ve perspektif' },
  {
    grade: 4,
    title: 'İleri Gelişim Seviyesi',
    hint: '5 seçenek · Tanılama üstü yüksek zorluklu zekâ programı',
  },
];

const STUDIO_HIGHLIGHTS = [
  {
    icon: Brain,
    title: '11 BİLSEM Alanı',
    desc: 'Matris, sınıflandırma, 3B küp, dikkat ve bellek',
    tint: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: Gamepad2,
    title: '8 Etkileşimli Atölye',
    desc: 'Simetri aynası, ritim, melodi ve işitsel bellek',
    tint: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Tablet,
    title: 'Tablet Sınav Provası',
    desc: 'Saf MEB görsel modu ve 2 alıştırma sorusu',
    tint: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: ShieldCheck,
    title: 'Veli Raporu & Sertifika',
    desc: 'Haftalık koçluk planı ve başarı belgesi',
    tint: 'bg-violet-50 text-violet-700',
  },
];

function ParentProfileGateModal({ profiles, onDeleteProfile, onClose }) {
  const dialogRef = useRef(null);
  useEscapeKey(onClose);
  useDialogFocus(dialogRef);

  const pinProfile = useMemo(
    () => profiles.find((p) => p.parentPinHash && p.parentPinSalt) || null,
    [profiles]
  );
  const [challenge] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 7 + Math.floor(Math.random() * 3);
    const c = 4 + Math.floor(Math.random() * 6);
    return { text: `${a} × ${b} + ${c}`, answer: a * b + c };
  });

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [mathInput, setMathInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const handleUnlock = async (event) => {
    event.preventDefault();
    setGateError('');

    if (pinProfile) {
      if (!/^\d{4}$/.test(pinInput)) {
        setGateError('Lütfen 4 haneli Veli PIN kodunu girin.');
        return;
      }
      setBusy(true);
      try {
        const ok = await verifyParentPin(pinInput, pinProfile);
        if (!ok) {
          setGateError('Veli PIN kodu yanlış. Tekrar deneyin.');
          setPinInput('');
          return;
        }
        setUnlocked(true);
      } finally {
        setBusy(false);
      }
      return;
    }

    if (Number(mathInput.trim()) !== challenge.answer) {
      setGateError('İşlem sonucu doğru değil. Lütfen tekrar deneyin.');
      return;
    }
    setUnlocked(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="parent-gate-title"
        className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Lock size={16} />
            </div>
            <div>
              <h2 id="parent-gate-title" className="text-base font-extrabold text-slate-900">
                Veli Profil Yönetimi
              </h2>
              <p className="text-xs text-slate-500">
                Profil silme işlemi yalnızca veli onayıyla yapılabilir.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="space-y-4">
            {pinProfile ? (
              <div className="space-y-2">
                <label htmlFor="parent-pin-gate" className="block text-sm font-bold text-slate-700">
                  4 Haneli Veli PIN Kodu
                </label>
                <input
                  id="parent-pin-gate"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setGateError('');
                  }}
                  placeholder="••••"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-center text-2xl tracking-[0.45em] font-black tabular-nums"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  Henüz Veli PIN’i tanımlanmadığı için yetişkin doğrulaması gerekiyor.
                </p>
                <label htmlFor="parent-math-gate" className="block text-sm font-bold text-slate-800">
                  Devam etmek için sonucu yazın: <span className="text-indigo-700">{challenge.text} = ?</span>
                </label>
                <input
                  id="parent-math-gate"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={mathInput}
                  onChange={(e) => {
                    setMathInput(e.target.value.replace(/\D/g, ''));
                    setGateError('');
                  }}
                  placeholder="Sonuç..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-extrabold text-slate-900 tabular-nums"
                />
              </div>
            )}

            {gateError && (
              <p role="alert" className="text-xs font-bold text-rose-600">
                {gateError}
              </p>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Kontrol ediliyor...' : 'Kilidi Aç'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Silmek istediğiniz öğrenci profilini seçin. Silinen profildeki yıldızlar ve ilerleme geri alınamaz.
            </p>
            {profiles.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 text-center text-sm font-semibold text-slate-500">
                Kayıtlı öğrenci profili bulunmuyor.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {profiles.map((p) => {
                  const isConfirming = confirmId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AnimatedAvatar emoji={p.avatar} size="xs" motion="idle" />
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-slate-900 truncate">
                            {p.name}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {getGradeLabel(p.grade)} · ⭐ {p.stars || 0}
                          </div>
                        </div>
                      </div>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              onDeleteProfile(e, p.id);
                              setConfirmId(null);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Evet, Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(p.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer shrink-0"
                        >
                          <Trash2 size={13} /> Sil
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
            >
              Tamam
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WelcomeStudio({
  profiles = [],
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
}) {
  const [mode, setMode] = useState(profiles.length > 0 ? 'picker' : 'wizard');
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [avatar, setAvatar] = useState('🐱');
  const [error, setError] = useState('');
  const [spotlightAvatar, setSpotlightAvatar] = useState(
    () => profiles[0]?.avatar || '🐱'
  );
  const [hoveredProfile, setHoveredProfile] = useState(null);
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const [selectedVoiceId, setSelectedVoiceId] = useState(() => {
    if (profiles[0]?.voiceProfileId) return getVoiceProfile(profiles[0].voiceProfileId).id;
    try {
      const saved = localStorage.getItem('bilsem_preferred_voice_v1');
      if (saved) return getVoiceProfile(saved).id;
    } catch {
      // localStorage kapalı olabilir
    }
    return DEFAULT_VOICE_PROFILE_ID;
  });
  const [avatarMotion, setAvatarMotion] = useState('welcome');
  const [showParentGate, setShowParentGate] = useState(false);

  const activeMode = profiles.length === 0 ? 'wizard' : mode;
  const isSpeaking = voiceState.isSpeaking;
  const isVoiceLoading = voiceState.isLoading;
  const effectiveGrade =
    activeMode === 'wizard'
      ? grade
      : hoveredProfile?.grade || profiles[0]?.grade || 1;
  const activeVoiceProfile = getVoiceProfile(selectedVoiceId);

  useEffect(() => {
    const unsubscribe = voiceService.subscribeState((nextState) => {
      setVoiceState(nextState);
      if (!nextState.isSpeaking && !nextState.isLoading) {
        setAvatarMotion('idle');
      }
    });
    return () => {
      unsubscribe();
      voiceService.stop();
    };
  }, []);

  const displayedEmoji =
    activeMode === 'wizard'
      ? avatar
      : hoveredProfile?.avatar || spotlightAvatar || '🐱';

  const activeMascot = getAvatarMeta(displayedEmoji);

  const mascotSpeech = useMemo(() => {
    if (activeMode === 'wizard') {
      if (step === 1) {
        return name.trim().length >= 2
          ? `Harika bir isim ${name.trim()}! Şimdi seviyeni seçmeye geçebiliriz.`
          : `Merhaba! Ben ${activeMascot.label}. Adını yaz, zekâ dolu maceramıza hemen başlayalım!`;
      }
      if (step === 2) {
        return `Süper ${name.trim()}! Hangi sınıfta veya gelişim düzeyinde çalışmak istersin?`;
      }
      return `Harika seçim ${name.trim()}! ${activeMascot.greeting}`;
    }

    if (hoveredProfile) {
      return `Merhaba ${hoveredProfile.name}! ${hoveredProfile.stars || 0} yıldızın ve yeni görevlerin seni bekliyor. Bugün hangi maceraya başlayalım?`;
    }

    return WELCOME_GREETING_DEFAULT;
  }, [activeMascot, activeMode, hoveredProfile, name, step]);

  const speakGreeting = (
    customText = mascotSpeech,
    motion = 'success',
    overrideVoiceId = selectedVoiceId
  ) => {
    setAvatarMotion(motion);
    voiceService.speak(customText, {
      voiceProfileId: overrideVoiceId,
      grade: effectiveGrade,
      tone: 'welcome',
      force: true,
    });
  };

  const stopGreeting = () => {
    voiceService.stop();
    setAvatarMotion('idle');
  };

  const handleSelectVoice = (nextId) => {
    const profile = getVoiceProfile(nextId);
    setSelectedVoiceId(profile.id);
    try {
      localStorage.setItem('bilsem_preferred_voice_v1', profile.id);
    } catch {
      // yoksay
    }
    soundService.playVoiceCue(profile.id);
    speakGreeting(mascotSpeech, 'welcome', profile.id);
  };

  const openWizard = () => {
    stopGreeting();
    setName('');
    setGrade(1);
    setAvatar('🐱');
    setStep(1);
    setError('');
    setHoveredProfile(null);
    setAvatarMotion('welcome');
    setMode('wizard');
  };

  const handleStep1Next = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Lütfen öğrencinin adını yaz.');
      return;
    }
    if (trimmed.length < 2) {
      setError('İsim en az 2 karakter olmalı.');
      return;
    }
    setError('');
    soundService.playClick();
    setStep(2);
  };

  const handleSubmitWizard = (event) => {
    event.preventDefault();
    if (step === 1) {
      handleStep1Next();
      return;
    }
    if (step === 2) {
      soundService.playClick();
      setStep(3);
      return;
    }
    stopGreeting();
    const result = onCreateProfile({
      name: name.trim(),
      grade,
      avatar,
      voiceProfileId: selectedVoiceId,
    });
    if (result?.error) {
      setError(result.error);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#fdf8f0] via-[#f6f8fc] to-[#eef2ff] px-4 py-6 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      {/* Yumuşak Geometrik BİLSEM Arka Plan Motifleri */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-45"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="90" cy="110" r="64" fill="#fde68a" fillOpacity="0.45" />
        <polygon points="1110,95 1170,195 1050,195" fill="#c7d2fe" fillOpacity="0.5" />
        <rect
          x="1040"
          y="640"
          width="74"
          height="74"
          rx="18"
          transform="rotate(14 1077 677)"
          fill="#bbf7d0"
          fillOpacity="0.45"
        />
        <circle cx="140" cy="710" r="46" fill="#fecdd3" fillOpacity="0.4" />
      </svg>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* SOL SÜTUN: Sıcak Konuşan Avatar Karşılama Sahnesi */}
        <section className="lg:col-span-5 bg-white/95 backdrop-blur-xs rounded-3xl border border-amber-200/70 shadow-sm p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-indigo-700 tracking-tight">
                İlkokul 1–3. Sınıf · İleri Gelişim Seviyesi
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                BİLSEM Zeka Atölyesi
              </h1>
            </div>

            {/* Canlı Konuşan Maskot Sahnesi */}
            <div
              className={`relative rounded-3xl border ${activeMascot.ring} bg-gradient-to-br ${activeMascot.accentBg} p-5 sm:p-6 overflow-hidden`}
            >
              {/* Sahne içi yumuşak geometrik parıltılar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/50"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-white/40"
              />

              <div className="relative flex flex-col items-center text-center gap-3.5">
                {/* Konuşma dalgalı büyük canlı avatar */}
                <button
                  type="button"
                  onClick={() => (isSpeaking ? stopGreeting() : speakGreeting())}
                  aria-label={isSpeaking ? 'Konuşmayı durdur' : `${activeMascot.label} ile konuş`}
                  className="relative group cursor-pointer focus-visible:rounded-full"
                >
                  {isSpeaking && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-full border-2 border-indigo-400/60 avatar-sparkle"
                    />
                  )}
                  <div className="mascot-float w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white/95 border-4 border-white shadow-md flex items-center justify-center p-1.5">
                    <AnimatedAvatar
                      emoji={activeMascot.emoji}
                      motion={avatarMotion}
                      mood={
                        isSpeaking
                          ? 'talking'
                          : hoveredProfile
                            ? 'celebrating'
                            : avatarMotion === 'success'
                              ? 'celebrating'
                              : 'idle'
                      }
                      speaking={isSpeaking}
                      size="xl"
                      className="bg-transparent"
                    />
                  </div>
                </button>

                <div>
                  <div className="text-base font-extrabold text-slate-900">
                    {activeMascot.label}
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {activeMascot.tagline}
                  </div>
                </div>

                {/* Sıcak Konuşma Balonu */}
                <div className="relative w-full bg-white/95 rounded-2xl border border-white shadow-xs p-4 text-left">
                  <div
                    aria-hidden="true"
                    className="w-3.5 h-3.5 bg-white rotate-45 absolute -top-2 left-1/2 -translate-x-1/2 border-l border-t border-white"
                  />
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    “{mascotSpeech}”
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking || isVoiceLoading ? stopGreeting() : speakGreeting()
                        }
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                          isSpeaking
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                            : isVoiceLoading
                              ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                        }`}
                      >
                        {isVoiceLoading ? (
                          <>
                            <Loader2 size={14} className="animate-spin" /> Ses Yükleniyor…
                          </>
                        ) : isSpeaking ? (
                          <>
                            <VolumeX size={14} /> Durdur
                          </>
                        ) : (
                          <>
                            <Volume2 size={14} /> Beni Dinle
                          </>
                        )}
                      </button>

                      {(isSpeaking || isVoiceLoading) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700">
                          Yapay Zeka Sesi: {voiceState.activeVoiceName || activeVoiceProfile.voiceName}
                        </span>
                      )}
                    </div>

                    {isSpeaking && (
                      <div
                        className="flex items-end gap-1 h-4 pr-1"
                        aria-label="Avatar konuşuyor"
                      >
                        <span
                          className="w-1 h-4 rounded-full bg-indigo-500 voice-bar"
                          style={{ animationDelay: '0ms' }}
                        />
                        <span
                          className="w-1 h-4 rounded-full bg-amber-500 voice-bar"
                          style={{ animationDelay: '150ms' }}
                        />
                        <span
                          className="w-1 h-4 rounded-full bg-emerald-500 voice-bar"
                          style={{ animationDelay: '300ms' }}
                        />
                        <span
                          className="w-1 h-4 rounded-full bg-indigo-500 voice-bar"
                          style={{ animationDelay: '450ms' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* 4 Farklı Gemini TTS Ses Karakteri */}
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-500">Konuşan Ses</span>
                      <span className="font-semibold text-indigo-600">
                        {activeVoiceProfile.label} · {activeVoiceProfile.voiceName}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {CHILD_VOICE_PROFILES.map((vp) => {
                        const active = vp.id === selectedVoiceId;
                        return (
                          <button
                            key={vp.id}
                            type="button"
                            onClick={() => handleSelectVoice(vp.id)}
                            title={`${vp.label} (${vp.voiceName}) — ${vp.desc}`}
                            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                              active
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                            }`}
                          >
                            {vp.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Maskot arkadaş seçici (picker modunda çocuk dokunup selamlaşabilir) */}
                {activeMode === 'picker' && (
                  <div className="w-full pt-1">
                    <div className="text-[11px] font-bold text-slate-500 mb-2">
                      Bir arkadaşa dokun, seni selamlasın
                    </div>
                    <div className="grid grid-cols-6 gap-1.5 max-w-xs mx-auto">
                      {STARTER_AVATARS.map((item) => {
                        const isCurrent = activeMascot.emoji === item.emoji;
                        return (
                          <button
                            key={item.emoji}
                            type="button"
                            onClick={() => {
                              setHoveredProfile(null);
                              setSpotlightAvatar(item.emoji);
                              soundService.playClick();
                              speakGreeting(item.greeting, 'welcome');
                            }}
                            title={item.label}
                            aria-label={`${item.label} ile tanış`}
                            className={`p-1 rounded-xl flex items-center justify-center transition cursor-pointer ${
                              isCurrent
                                ? 'bg-white border-2 border-indigo-500 shadow-xs scale-105'
                                : 'bg-white/70 border border-white hover:bg-white'
                            }`}
                          >
                            <AnimatedAvatar emoji={item.emoji} size="xs" motion="idle" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4 Kısa Veli Güven Özeti */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STUDIO_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/90 border border-slate-100"
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.tint}`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">{item.title}</div>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SAĞ SÜTUN: Çocuk Odaklı Keşif Kapısı (Silme Tuşsuz Temiz Kartlar + 3 Adımlı Sihirbaz) */}
        <section className="lg:col-span-7 bg-white/95 backdrop-blur-xs rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-8 flex flex-col justify-between">
          {activeMode === 'picker' ? (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      Bugün kim çalışıyor?
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Kendi kâşif kartına dokun ve macerana kaldığın yerden devam et.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openWizard}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus size={16} /> Yeni Öğrenci
                  </button>
                </div>

                {/* Tamamen silme düğmesiz, sıcak öğrenci kartları */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {profiles.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onMouseEnter={() => setHoveredProfile(profile)}
                      onFocus={() => setHoveredProfile(profile)}
                      onMouseLeave={() => setHoveredProfile(null)}
                      onClick={() => {
                        stopGreeting();
                        onSelectProfile(profile, selectedVoiceId);
                      }}
                      className="group rounded-2xl border-2 border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50/35 p-5 text-left flex flex-col gap-3.5 transition shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 w-full">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-50 to-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                          <AnimatedAvatar
                            emoji={profile.avatar}
                            size="md"
                            motion="idle"
                            className="bg-transparent"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-lg font-extrabold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                            {profile.name}
                          </div>
                          <div className="text-xs font-semibold text-slate-500 mt-0.5">
                            {getGradeLabel(profile.grade)}
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 text-xs font-bold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <Star size={13} className="fill-amber-400 text-amber-500" />
                              {profile.stars || 0}
                            </span>
                            {(profile.dayStreak || 0) > 0 && (
                              <span className="inline-flex items-center gap-1 text-orange-600">
                                <Flame size={13} className="fill-orange-400" />
                                {profile.dayStreak} gün
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="w-full pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                        <span>Maceraya Başla</span>
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </div>
                    </button>
                  ))}

                  {/* Büyük + Yeni Kâşif Kartı */}
                  <button
                    type="button"
                    onClick={openWizard}
                    className="rounded-2xl border-2 border-dashed border-amber-300 hover:border-indigo-400 bg-amber-50/35 hover:bg-indigo-50/35 p-5 flex flex-col items-center justify-center gap-2.5 text-slate-700 hover:text-indigo-700 min-h-[154px] transition cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-white border border-amber-200 text-indigo-600 flex items-center justify-center shadow-xs">
                      <Plus size={24} />
                    </span>
                    <div className="text-center">
                      <div className="font-extrabold text-sm">Yeni Kâşif Ekle</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        3 kolay adımda profil oluştur
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Veli Denetimli Alt Çubuk */}
              <div className="pt-5 mt-6 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap text-xs text-slate-500">
                <span className="tabular-nums">
                  {profiles.length} öğrenci hazır · İlerlemeler güvenle saklanır
                </span>
                <button
                  type="button"
                  onClick={() => setShowParentGate(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold transition cursor-pointer whitespace-nowrap"
                >
                  <Lock size={13} /> Veli Denetimi · Profil Yönetimi
                </button>
              </div>
            </div>
          ) : (
            /* 3 ADIMLI YENİ ÖĞRENCİ SİHİRBAZI */
            <form
              onSubmit={handleSubmitWizard}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                  {profiles.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopGreeting();
                        setMode('picker');
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <ArrowLeft size={17} /> Profillere Dön
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-indigo-700">Yeni Kâşif Kaydı</span>
                  )}

                  {/* 3 Adım Göstergesi */}
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {[
                      { num: 1, label: 'Adın' },
                      { num: 2, label: 'Sınıfın' },
                      { num: 3, label: 'Avatarın' },
                    ].map((s) => {
                      const done = step > s.num;
                      const current = step === s.num;
                      return (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => {
                            if (s.num < step) setStep(s.num);
                          }}
                          disabled={s.num > step}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition ${
                            current
                              ? 'bg-indigo-600 text-white'
                              : done
                              ? 'bg-emerald-50 text-emerald-700 cursor-pointer'
                              : 'bg-slate-100 text-slate-400 cursor-default'
                          }`}
                        >
                          <span className="tabular-nums">
                            {done ? <Check size={12} /> : s.num}
                          </span>
                          <span className="hidden sm:inline">{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ADIM 1: İSİM */}
                {step === 1 && (
                  <div className="space-y-4 py-2">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Merhaba! Adın ne?
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Sertifikaların ve günlük hedeflerin senin adına hazırlanacak.
                      </p>
                    </div>

                    <div className="space-y-2 pt-2">
                      <label htmlFor="student-name-input" className="block text-sm font-bold text-slate-700">
                        Öğrencinin Adı
                      </label>
                      <input
                        id="student-name-input"
                        type="text"
                        autoFocus
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setError('');
                        }}
                        placeholder="Örn: Zeynep, Kerem..."
                        className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400"
                      />
                      {error && (
                        <p role="alert" className="text-sm font-bold text-rose-600">
                          {error}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* ADIM 2: SINIF SEÇİMİ */}
                {step === 2 && (
                  <div className="space-y-4 py-2">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Harika {name.trim()}! Hangi düzeyde çalışalım?
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Soru zorluğu, seçenek sayısı ve süre seçtiğin düzeye göre otomatik ayarlanır.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {GRADE_CHOICES.map((item) => {
                        const selected = grade === item.grade;
                        return (
                          <button
                            key={item.grade}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              setGrade(item.grade);
                            }}
                            className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                                : 'border-slate-200 bg-white hover:border-indigo-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-slate-900 text-base">
                                {item.title}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                  selected
                                    ? 'bg-indigo-600 text-white'
                                    : 'border-2 border-slate-300'
                                }`}
                              >
                                {selected && <Check size={12} />}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {item.hint}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs font-medium text-slate-500">
                      Seçili program: <strong className="text-slate-700">{GRADE_RULES[grade].programLabel}</strong>
                    </p>
                  </div>
                )}

                {/* ADIM 3: AVATAR SEÇİMİ */}
                {step === 3 && (
                  <div className="space-y-5 py-1">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Yol arkadaşını seç!
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Bir avatara dokun; sol tarafta seninle hemen tanışsın!
                      </p>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {STARTER_AVATARS.map((item) => {
                        const selected = avatar === item.emoji;
                        return (
                          <button
                            key={item.emoji}
                            type="button"
                            onClick={() => {
                              setAvatar(item.emoji);
                              soundService.playClick();
                              speakGreeting(
                                `Harika seçim ${name.trim()}! ${item.greeting}`,
                                'welcome'
                              );
                            }}
                            className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition cursor-pointer ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                                : 'border-slate-200 bg-white hover:border-indigo-300'
                            }`}
                          >
                            <AnimatedAvatar
                              emoji={item.emoji}
                              size="sm"
                              motion={selected ? 'success' : 'idle'}
                            />
                            <span className="text-[11px] font-bold text-slate-700 text-center leading-tight">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Canlı Önizleme Kartı */}
                    <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4 flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
                        <AnimatedAvatar emoji={avatar} size="sm" motion="welcome" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-amber-800">Maceraya Hazırsın!</div>
                        <div className="font-extrabold text-slate-900 truncate">
                          {name.trim()} · {getGradeLabel(grade)}
                        </div>
                        <div className="text-xs text-slate-600">
                          Yol arkadaşın: {activeMascot.label}
                        </div>
                      </div>
                    </div>

                    {error && (
                      <p role="alert" className="text-sm font-bold text-rose-600">
                        {error}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Sihirbaz Alt Düğmeleri */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Geri
                  </button>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm inline-flex items-center gap-2 transition cursor-pointer"
                  >
                    Devam Et <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base inline-flex items-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    Keşfe Başla <ArrowRight size={18} />
                  </button>
                )}
              </div>
            </form>
          )}
        </section>
      </div>

      {showParentGate && (
        <ParentProfileGateModal
          profiles={profiles}
          onDeleteProfile={onDeleteProfile}
          onClose={() => setShowParentGate(false)}
        />
      )}
    </main>
  );
}
