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
  DEFAULT_VOICE_PROFILE_ID,
  PRIMARY_VOICE_PROFILES,
  getPrimaryVoiceProfile,
} from '../config/voices';
import { AnimatedAvatar } from './AnimatedAvatar';
import { EntryAudioSettingsPopover } from './AudioSettingsPopover';
import { voiceService } from '../services/voiceService';
import { soundService } from '../services/soundService';
import { verifyParentPin } from '../services/parentPinService';
import { useHelperAvatar } from '../context/HelperAvatarContext';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { formatStudentName } from '../utils/formatStudentName';

const ENTRY_AUDIO_STORAGE_KEY = 'bilsem_entry_audio_prefs';

function readEntryAudioPrefs(fallbackVoiceId = DEFAULT_VOICE_PROFILE_ID) {
  const defaultVoice = getPrimaryVoiceProfile(fallbackVoiceId).id;
  try {
    const raw = window.localStorage.getItem(ENTRY_AUDIO_STORAGE_KEY);
    if (!raw) {
      return { voiceProfileId: defaultVoice, soundVolume: 0.8, speechRate: 'normal' };
    }
    const parsed = JSON.parse(raw);
    const voiceProfileId = getPrimaryVoiceProfile(parsed?.voiceProfileId || defaultVoice).id;
    const soundVolume =
      typeof parsed?.soundVolume === 'number' && Number.isFinite(parsed.soundVolume)
        ? Math.max(0.1, Math.min(1, parsed.soundVolume))
        : 0.8;
    const speechRate = ['slow', 'normal', 'fast'].includes(parsed?.speechRate)
      ? parsed.speechRate
      : 'normal';
    return { voiceProfileId, soundVolume, speechRate };
  } catch {
    return { voiceProfileId: defaultVoice, soundVolume: 0.8, speechRate: 'normal' };
  }
}

function saveEntryAudioPrefs(prefs) {
  try {
    window.localStorage.setItem(ENTRY_AUDIO_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // yoksay
  }
}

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
    desc: 'Matris, 3B küp, dikkat',
    tint: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: Gamepad2,
    title: '8 Etkileşimli Atölye',
    desc: 'Simetri, ritim ve oyun',
    tint: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Tablet,
    title: 'Tablet Sınav Provası',
    desc: 'MEB görsel sınav akışı',
    tint: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: ShieldCheck,
    title: 'Veli Raporu & Sertifika',
    desc: 'Haftalık plan ve belge',
    tint: 'bg-violet-50 text-violet-700',
  },
];

const ENTRY_GREETING = 'Merhaba kâşif! Profilini seç ve maceraya başla.';

function hasProfileProgress(profile) {
  if (!profile) return false;
  if ((profile.stars || 0) > 0 || (profile.dayStreak || 0) > 0) return true;
  const stats = profile.stats || {};
  return Object.values(stats).some((entry) => (entry?.solved || 0) > 0);
}

function ParentProfileGateModal({
  profiles,
  onDeleteProfile,
  onUpdateProfileSettings,
  onClose,
}) {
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
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="parent-gate-title"
        className="bg-white w-full max-w-md max-h-[85dvh] overflow-y-auto thin-scrollbar rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 my-auto"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Lock size={16} />
            </div>
            <div>
              <h2 id="parent-gate-title" className="text-base font-extrabold text-slate-900">
                Veli Paneli · Profil Yönetimi
              </h2>
              <p className="text-xs text-slate-500">
                Profil sesini düzenleyebilir veya profili silebilirsiniz.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="min-w-[48px] min-h-[48px] rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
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
                  Devam etmek için sonucu yazın:{' '}
                  <span className="text-indigo-700">{challenge.text} = ?</span>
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
                className="flex-1 min-h-[48px] py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 min-h-[48px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Kontrol ediliyor...' : 'Kilidi Aç'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Her öğrencinin konuşan sesini değiştirebilir veya profilini silebilirsiniz.
            </p>
            {profiles.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 text-center text-sm font-semibold text-slate-500">
                Kayıtlı öğrenci profili bulunmuyor.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto thin-scrollbar pr-1">
                {profiles.map((p) => {
                  const isConfirming = confirmId === p.id;
                  const currentVoice = getPrimaryVoiceProfile(p.voiceProfileId);
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <AnimatedAvatar emoji={p.avatar} size="xs" motion="idle" />
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm text-slate-900 truncate">
                              {formatStudentName(p.name)}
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
                              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Evet, Sil
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(p.id)}
                            className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer shrink-0"
                          >
                            <Trash2 size={13} /> Sil
                          </button>
                        )}
                      </div>

                      {typeof onUpdateProfileSettings === 'function' && (
                        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-200/70">
                          {PRIMARY_VOICE_PROFILES.map((vp) => {
                            const selected = vp.id === currentVoice.id;
                            return (
                              <button
                                key={vp.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                  onUpdateProfileSettings(p.id, { voiceProfileId: vp.id });
                                  voiceService.testVoice({
                                    audioKey: 'welcome_owl',
                                    voiceProfileId: vp.id,
                                    grade: p.grade,
                                  });
                                }}
                                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                  selected
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                                }`}
                              >
                                {selected && <Check size={12} />}
                                <span>{vp.displayLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
            >
              Tamam
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function NewStudentWizardModal({
  muted,
  voiceState,
  initialVoiceProfileId = DEFAULT_VOICE_PROFILE_ID,
  soundVolume = 0.8,
  speechRate = 'normal',
  onCreateProfile,
  onClose,
}) {
  const dialogRef = useRef(null);
  useEscapeKey(onClose);
  useDialogFocus(dialogRef);

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [avatar, setAvatar] = useState('🐱');
  const [voiceProfileId, setVoiceProfileId] = useState(
    () => getPrimaryVoiceProfile(initialVoiceProfileId).id
  );
  const [error, setError] = useState('');

  const formattedName = formatStudentName(name);
  const activeMascot = getAvatarMeta(avatar);
  const activeVoice = getPrimaryVoiceProfile(voiceProfileId);
  const isSpeaking = voiceState.isSpeaking;
  const isVoiceLoading = voiceState.isLoading;

  useEffect(() => {
    return () => {
      voiceService.stop();
    };
  }, []);

  const previewSpeech = (text, targetVoiceId = voiceProfileId, audioKey = 'welcome_owl') => {
    if (muted) return;
    voiceService.speak(text, {
      voiceProfileId: targetVoiceId,
      grade,
      tone: 'welcome',
      audioKey,
      volume: soundVolume,
      speed: speechRate,
      force: true,
    });
  };

  const handleStep1Next = () => {
    const cleaned = formatStudentName(name);
    if (!cleaned) {
      setError('Lütfen öğrencinin adını yaz.');
      return;
    }
    if (cleaned.length < 2) {
      setError('İsim en az 2 karakter olmalı.');
      return;
    }
    setError('');
    if (!muted) soundService.playClick();
    setStep(2);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step === 1) {
      handleStep1Next();
      return;
    }
    if (step === 2) {
      if (!muted) soundService.playClick();
      setStep(3);
      return;
    }

    voiceService.stop();
    const cleaned = formatStudentName(name);
    const result = onCreateProfile({
      name: cleaned,
      grade,
      avatar,
      voiceProfileId,
    });
    if (result?.error) {
      setError(result.error);
      return;
    }
    onClose();
  };

  const handleSelectVoice = (nextId) => {
    const vp = getPrimaryVoiceProfile(nextId);
    setVoiceProfileId(vp.id);
    if (!muted) {
      soundService.playVoiceCue(vp.id);
      previewSpeech(
        `Merhaba ${formattedName || 'kâşif'}! Ben ${activeMascot.label}. Artık bu sesle birlikte çalışacağız!`,
        vp.id,
        'welcome_owl'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-student-modal-title"
        className="bg-white w-full max-w-xl max-h-[85dvh] overflow-y-auto thin-scrollbar rounded-3xl border border-slate-200 shadow-2xl flex flex-col my-auto"
      >
        {/* Modal Üst Çubuğu */}
        <div className="sticky top-0 z-10 bg-white px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 id="new-student-modal-title" className="text-lg font-extrabold text-slate-900">
              Yeni Öğrenci Oluştur
            </h2>
            <p className="text-xs text-slate-500">
              Her öğrenci kendi avatarını ve konuşan sesini özgürce seçer.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              voiceService.stop();
              onClose();
            }}
            aria-label="Pencereyi kapat"
            className="min-w-[48px] min-h-[48px] rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* 3 Adımlı İlerleme Çubuğu */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
          {[
            { num: 1, label: 'Adın' },
            { num: 2, label: 'Sınıfın' },
            { num: 3, label: 'Avatar & Ses' },
          ].map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                disabled={s.num > step}
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                className={`flex-1 min-h-[40px] py-1.5 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                  current
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : done
                      ? 'bg-emerald-50 text-emerald-700 cursor-pointer'
                      : 'bg-white text-slate-400 border border-slate-200 cursor-default'
                }`}
              >
                <span className="tabular-nums">{done ? <Check size={12} /> : s.num}</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Gövdesi */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="p-4 sm:p-6 space-y-5 flex-1">
            {step === 1 && (
              <div className="space-y-4 py-1">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Merhaba kâşif! Adın ne?
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Baş harfin otomatik büyütülür; sertifikaların bu isimle hazırlanır.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="wizard-student-name" className="block text-sm font-bold text-slate-700">
                    Öğrencinin Adı
                  </label>
                  <input
                    id="wizard-student-name"
                    type="text"
                    autoFocus
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                    placeholder="Örn: Feyza, Esma, Kerem..."
                    className="w-full min-h-[52px] px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400"
                  />
                  {formattedName && (
                    <p className="text-xs font-semibold text-indigo-700">
                      Profilde görünecek ad: <span className="font-extrabold">{formattedName}</span>
                    </p>
                  )}
                  {error && (
                    <p role="alert" className="text-sm font-bold text-rose-600">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Harika {formattedName}! Hangi düzeyde çalışalım?
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Soru zorluğu, seçenek sayısı ve süre seviyene göre otomatik ayarlanır.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GRADE_CHOICES.map((item) => {
                    const selected = grade === item.grade;
                    return (
                      <button
                        key={item.grade}
                        type="button"
                        onClick={() => {
                          if (!muted) soundService.playClick();
                          setGrade(item.grade);
                        }}
                        className={`min-h-[64px] p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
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
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.hint}</p>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs font-medium text-slate-500">
                  Seçili program:{' '}
                  <strong className="text-slate-700">{GRADE_RULES[grade].programLabel}</strong>
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                {/* Canlı Önizleme Şeridi */}
                <div className="rounded-2xl bg-gradient-to-r from-amber-50/90 to-indigo-50/80 border border-amber-200/80 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
                      <AnimatedAvatar
                        emoji={avatar}
                        size="xs"
                        mood={isSpeaking ? 'talking' : 'welcome'}
                        speaking={isSpeaking}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 truncate text-sm sm:text-base">
                        {formattedName} · {getGradeLabel(grade)}
                      </div>
                      <div className="text-xs text-slate-600 truncate">
                        {activeMascot.label} · Ses: {activeVoice.displayLabel}
                      </div>
                    </div>
                  </div>
                  {(isSpeaking || isVoiceLoading) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-[11px] font-bold text-indigo-700 shrink-0">
                      {isVoiceLoading ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Volume2 size={12} />
                      )}
                      {activeVoice.displayLabel}
                    </span>
                  )}
                </div>

                {/* 12 Avatar Seçici (Telefonda 4 sütun, tablet/masaüstünde 6 sütun) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      1. Yol Arkadaşını Seç (12 Avatar)
                    </h3>
                    <span className="text-xs font-semibold text-indigo-700">
                      {activeMascot.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {STARTER_AVATARS.map((item) => {
                      const selected = avatar === item.emoji;
                      return (
                        <button
                          key={item.emoji}
                          type="button"
                          onClick={() => {
                            setAvatar(item.emoji);
                            if (!muted) {
                              soundService.playClick();
                              previewSpeech(`Harika seçim ${formattedName}! ${item.greeting}`);
                            }
                          }}
                          className={`min-h-[68px] p-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                            selected
                              ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                              : 'border-slate-200 bg-white hover:border-indigo-300'
                          }`}
                        >
                          <AnimatedAvatar
                            emoji={item.emoji}
                            size="xs"
                            motion={selected ? 'success' : 'idle'}
                          />
                          <span className="text-[10px] font-bold text-slate-700 text-center leading-tight line-clamp-1">
                            {item.label
                              .replace(/^BİLSEM\s+Kedisi$/i, 'Kedi')
                              .replace(/^Yıldız\s+Roketi$/i, 'Roket')
                              .split(' ')
                              .slice(-1)[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2 Yerel Konuşan Ses Seçici: Öğretmen (Emel) & Çocuk (Leda) */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Volume2 size={15} className="text-indigo-600" /> 2. Konuşan Sesini Seç
                    </h3>
                    <span className="text-xs font-semibold text-indigo-700">
                      {activeVoice.displayLabel}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PRIMARY_VOICE_PROFILES.map((vp) => {
                      const active = vp.id === activeVoice.id;
                      return (
                        <button
                          key={vp.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectVoice(vp.id)}
                          title={`${vp.displayLabel} — ${vp.desc}`}
                          className={`min-h-[58px] p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold leading-tight">
                              {vp.displayLabel}
                            </span>
                            {active && (
                              <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
                                <Check size={12} />
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-[11px] mt-1 font-medium leading-snug ${
                              active ? 'text-indigo-100' : 'text-slate-500'
                            }`}
                          >
                            {vp.desc}
                          </div>
                        </button>
                      );
                    })}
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

          {/* Modal Alt Düğmeleri */}
          <div className="sticky bottom-0 z-10 px-5 py-3.5 border-t border-slate-100 bg-slate-50/95 backdrop-blur-xs flex items-center justify-between gap-3 shrink-0">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={16} /> Geri
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  voiceService.stop();
                  onClose();
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-bold text-sm cursor-pointer"
              >
                Vazgeç
              </button>
            )}

            {step < 3 ? (
              <button
                type="submit"
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                Devam Et <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                Profili Oluştur ve Başla <ArrowRight size={16} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function WelcomeStudio({
  profiles = [],
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onUpdateProfileSettings,
}) {
  const { muted, toggleMute } = useHelperAvatar();
  const [hoveredProfile, setHoveredProfile] = useState(null);
  const [voiceState, setVoiceState] = useState(() => voiceService.getState());
  const [showWizardModal, setShowWizardModal] = useState(false);
  const [showParentGate, setShowParentGate] = useState(false);
  const [entryAudio, setEntryAudio] = useState(() =>
    readEntryAudioPrefs(profiles[0]?.voiceProfileId || DEFAULT_VOICE_PROFILE_ID)
  );

  const isSpeaking = voiceState.isSpeaking;
  const isVoiceLoading = voiceState.isLoading;

  useEffect(() => {
    const unsubscribe = voiceService.subscribeState((nextState) => {
      setVoiceState(nextState);
    });
    return () => {
      unsubscribe();
      voiceService.stop();
    };
  }, []);

  useEffect(() => {
    soundService.configure({ enabled: !muted, volume: entryAudio.soundVolume });
    voiceService.configure({
      enabled: !muted,
      rate: entryAudio.speechRate,
      volume: entryAudio.soundVolume,
      voiceProfileId: entryAudio.voiceProfileId,
    });
  }, [entryAudio, muted]);

  const stripMascotEmoji = hoveredProfile?.avatar || profiles[0]?.avatar || '🦉';
  const stripGrade = hoveredProfile?.grade || profiles[0]?.grade || 1;
  const activeEntryVoice = getPrimaryVoiceProfile(entryAudio.voiceProfileId);

  const welcomeMessage = hoveredProfile
    ? `Merhaba ${formatStudentName(hoveredProfile.name)}! Kaldığın yerden devam etmeye hazır mısın?`
    : ENTRY_GREETING;

  const handleEntryAudioChange = (nextPrefs) => {
    setEntryAudio(nextPrefs);
    saveEntryAudioPrefs(nextPrefs);
  };

  const handleSpeakStrip = () => {
    if (isSpeaking || isVoiceLoading) {
      voiceService.stop();
      return;
    }
    if (muted) {
      toggleMute();
    }
    voiceService.speak(welcomeMessage, {
      voiceProfileId: activeEntryVoice.id,
      grade: stripGrade,
      tone: 'welcome',
      audioKey: 'select_profile',
      volume: entryAudio.soundVolume,
      speed: entryAudio.speechRate,
      force: true,
    });
  };

  const handleHeaderToggleMute = () => {
    if (!muted) {
      voiceService.stop();
    }
    toggleMute();
  };

  const openWizard = () => {
    voiceService.stop();
    setHoveredProfile(null);
    setShowWizardModal(true);
  };

  // Yatay tablette 2+ öğrenci (+ Yeni Öğrenci kartıyla 3+ kart) olduğunda 3 sütun, aksi halde 2 sütun
  const landscapeGridCols =
    profiles.length >= 2 ? 'md:landscape:grid-cols-3' : 'md:landscape:grid-cols-2';

  return (
    <div className="min-h-[100dvh] overflow-y-auto overflow-x-hidden md:h-[100dvh] md:min-h-0 md:overflow-hidden bg-gradient-to-br from-[#fdfaf4] via-[#f7f9fd] to-[#eef2ff] flex flex-col justify-between relative select-none">
      {/* Yumuşak Geometrik Arka Plan Motifleri */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="80" cy="140" r="60" fill="#fde68a" fillOpacity="0.45" />
        <polygon points="1115,110 1170,200 1060,200" fill="#c7d2fe" fillOpacity="0.5" />
        <rect
          x="1050"
          y="650"
          width="68"
          height="68"
          rx="16"
          transform="rotate(14 1084 684)"
          fill="#bbf7d0"
          fillOpacity="0.45"
        />
        <circle cx="130" cy="700" r="44" fill="#fecdd3" fillOpacity="0.4" />
      </svg>

      {/* 1. SABİT VE KOMPAKT ÜST ÇUBUK (HEADER + SAFE-AREA-INSET-TOP) */}
      <header className="sticky top-0 z-30 shrink-0 bg-white/90 backdrop-blur-md border-b border-slate-200/80 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-14 md:h-16 md:landscape:h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Brain size={18} />
            </div>
            <span className="text-[14px] sm:text-lg font-extrabold text-slate-900 tracking-tight whitespace-nowrap truncate">
              BİLSEM Zeka Atölyesi
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleHeaderToggleMute}
              aria-pressed={!muted}
              aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
              className={`min-h-[48px] md:landscape:min-h-[44px] min-w-[48px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 rounded-xl border text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                muted
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/70'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/80'
              }`}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span className="hidden sm:inline">{muted ? 'Ses Kapalı' : 'Ses Açık'}</span>
            </button>

            <EntryAudioSettingsPopover
              voiceProfileId={entryAudio.voiceProfileId}
              soundVolume={entryAudio.soundVolume}
              speechRate={entryAudio.speechRate}
              muted={muted}
              onUnmute={() => {
                if (muted) toggleMute();
              }}
              onChange={handleEntryAudioChange}
            />

            <button
              type="button"
              onClick={() => setShowParentGate(true)}
              className="min-h-[48px] md:landscape:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap"
            >
              <Lock size={14} className="text-slate-500" />
              <span>Veli Paneli</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. ORTA ALAN (KARŞILAMA + ÖĞRENCİ PROFİLLERİ — TABLETTE ORTALANMIŞ VE SIĞDIRILMIŞ) */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-5xl mx-auto px-4 sm:px-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-4 md:portrait:py-6 md:landscape:py-2 flex flex-col md:justify-center gap-4 md:portrait:gap-6 md:landscape:gap-3">
        {/* KOMPAKT YATAY KARŞILAMA ŞERİDİ */}
        <div className="shrink-0 rounded-2xl bg-white/95 border border-amber-200/80 shadow-xs px-3 py-2 sm:px-4 md:landscape:py-1.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 md:landscape:w-9 md:landscape:h-9 rounded-full bg-amber-50 border border-amber-200/90 flex items-center justify-center shrink-0">
              <AnimatedAvatar
                emoji={stripMascotEmoji}
                size="xs"
                mood={isSpeaking ? 'talking' : hoveredProfile ? 'celebrating' : 'idle'}
                speaking={isSpeaking}
                className="bg-transparent"
              />
            </div>
            <p className="text-[clamp(0.84rem,1.8vw,0.98rem)] md:landscape:text-sm font-bold text-slate-800 leading-snug md:landscape:truncate">
              {welcomeMessage}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(isSpeaking || isVoiceLoading) && (
              <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700 whitespace-nowrap">
                {activeEntryVoice.displayLabel}
              </span>
            )}
            <button
              type="button"
              onClick={handleSpeakStrip}
              aria-label={isSpeaking || isVoiceLoading ? 'Sesli okumayı durdur' : 'Karşılamayı dinle'}
              className={`min-h-[48px] md:landscape:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                isSpeaking
                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                  : isVoiceLoading
                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
              }`}
            >
              {isVoiceLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span className="hidden sm:inline">Yükleniyor…</span>
                </>
              ) : isSpeaking ? (
                <>
                  <VolumeX size={14} />
                  <span>Durdur</span>
                </>
              ) : (
                <>
                  <Volume2 size={14} />
                  <span>Beni Dinle</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* "BUGÜN KİM ÇALIŞIYOR?" ÖĞRENCİ PROFİL BÖLÜMÜ (4+ ÖĞRENCİDE YALNIZCA BU ALAN KAYAR) */}
        <section
          aria-labelledby="who-is-studying-heading"
          className="flex flex-col min-h-0 gap-3 md:portrait:gap-5 md:landscape:gap-2.5"
        >
          <div className="shrink-0">
            <h1
              id="who-is-studying-heading"
              className="text-[clamp(1.35rem,3vw,1.9rem)] md:landscape:text-[clamp(1.25rem,2.3vw,1.65rem)] font-extrabold text-slate-900 tracking-tight leading-tight"
            >
              Bugün kim çalışıyor?
            </h1>
            <p className="text-xs sm:text-sm md:landscape:text-xs text-slate-500 mt-0.5">
              Kendi kartına dokun, kaldığın yerden yıldızlarını toplamaya başla.
            </p>
          </div>

          {/* Yalnızca öğrenci kartları bölgesi 4+ öğrencide kendi içinde zarif ince kaydırma çubuğuyla kayar */}
          <div className="md:min-h-0 md:overflow-y-auto md:overscroll-contain md:pr-1 md:pb-1 thin-scrollbar">
            {profiles.length > 0 ? (
              <div
                className={`grid grid-cols-1 gap-3 md:grid-cols-2 md:portrait:gap-4 ${landscapeGridCols} md:landscape:gap-3`}
              >
                {profiles.map((profile) => {
                  const displayName = formatStudentName(profile.name);
                  const started = hasProfileProgress(profile);
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onMouseEnter={() => setHoveredProfile(profile)}
                      onFocus={() => setHoveredProfile(profile)}
                      onMouseLeave={() => setHoveredProfile(null)}
                      onClick={() => {
                        voiceService.stop();
                        onSelectProfile(profile);
                      }}
                      className="group min-h-[132px] md:portrait:min-h-[172px] md:landscape:min-h-[136px] rounded-2xl border-2 border-slate-200/90 hover:border-indigo-400 active:scale-[0.99] bg-white hover:shadow-md p-4 md:portrait:p-5 md:landscape:p-3.5 text-left flex flex-col justify-between gap-3 md:portrait:gap-4 md:landscape:gap-2.5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 md:portrait:gap-4 md:landscape:gap-3 w-full">
                        <div className="w-16 h-16 md:portrait:w-[76px] md:portrait:h-[76px] md:landscape:w-14 md:landscape:h-14 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <AnimatedAvatar
                            emoji={profile.avatar}
                            size="md"
                            motion="idle"
                            className="bg-transparent md:landscape:scale-90"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[clamp(1.08rem,2.4vw,1.3rem)] md:landscape:text-[clamp(1rem,1.6vw,1.18rem)] font-extrabold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                            {displayName}
                          </div>

                          <div className="mt-1">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                              {getGradeLabel(profile.grade)}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 mt-1.5 text-xs font-bold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <Star size={14} className="fill-amber-400 text-amber-500" />
                              {profile.stars || 0} Yıldız
                            </span>
                            {(profile.dayStreak || 0) > 0 && (
                              <span className="inline-flex items-center gap-1 text-orange-600">
                                <Flame size={14} className="fill-orange-400 text-orange-500" />
                                {profile.dayStreak} gün
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="w-full min-h-[44px] md:portrait:min-h-[48px] md:landscape:min-h-[40px] px-3.5 rounded-xl bg-indigo-50/90 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white font-extrabold text-sm flex items-center justify-between transition-colors">
                        <span>{started ? 'Devam Et' : 'Başla'}</span>
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </div>
                    </button>
                  );
                })}

                {/* Profillerin Yanında Kolay Erişilebilir + Yeni Öğrenci Kartı */}
                <button
                  type="button"
                  onClick={openWizard}
                  className="min-h-[120px] md:portrait:min-h-[172px] md:landscape:min-h-[136px] rounded-2xl border-2 border-dashed border-slate-300 hover:border-indigo-400 active:scale-[0.99] bg-white/75 hover:bg-indigo-50/35 p-4 md:landscape:p-3.5 flex flex-col items-center justify-center gap-2 text-slate-700 hover:text-indigo-700 transition cursor-pointer"
                >
                  <span className="w-11 h-11 md:landscape:w-10 md:landscape:h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Plus size={22} />
                  </span>
                  <div className="text-center">
                    <div className="font-extrabold text-sm">Yeni Öğrenci</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Avatar ve ses seçerek ekle
                    </div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white/90 p-6 sm:p-8 md:landscape:p-5 text-center flex flex-col items-center gap-3">
                <div className="w-14 h-14 md:landscape:w-12 md:landscape:h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <AnimatedAvatar emoji="🦉" size="sm" mood="welcome" />
                </div>
                <div className="max-w-md space-y-1">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    İlk kâşif profilini oluştur
                  </h2>
                  <p className="text-sm text-slate-500">
                    Öğrencinin adını, sınıfını, 12 avatardan yol arkadaşını ve konuşan sesini seçip
                    hemen başlayabilirsin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openWizard}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-xs transition cursor-pointer"
                >
                  <Plus size={18} /> Yeni Öğrenci Oluştur
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 3. SABİT ALT BİLGİ ŞERİDİ (4 ÖZELLİK ROZETİ + SAFE-AREA-INSET-BOTTOM) */}
      <footer className="relative z-10 shrink-0 border-t border-slate-200/75 bg-white/75 backdrop-blur-xs pt-2.5 md:landscape:pt-2 pb-[calc(0.65rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 sm:gap-2 lg:gap-2.5">
            {STUDIO_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-1.5 lg:gap-2 px-2 lg:px-2.5 py-2 md:landscape:py-1.5 rounded-xl bg-white/85 border border-slate-200/70"
                >
                  <div
                    className={`w-6 h-6 lg:w-7 lg:h-7 rounded-lg flex items-center justify-center shrink-0 ${item.tint}`}
                  >
                    <Icon size={13} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] lg:text-xs font-extrabold text-slate-800 truncate leading-tight tracking-tight">
                      {item.title}
                    </div>
                    <p className="text-[10px] lg:text-[11px] text-slate-500 truncate leading-tight mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </footer>

      {showWizardModal && (
        <NewStudentWizardModal
          muted={muted}
          voiceState={voiceState}
          initialVoiceProfileId={entryAudio.voiceProfileId}
          soundVolume={entryAudio.soundVolume}
          speechRate={entryAudio.speechRate}
          onCreateProfile={onCreateProfile}
          onClose={() => setShowWizardModal(false)}
        />
      )}

      {showParentGate && (
        <ParentProfileGateModal
          profiles={profiles}
          onDeleteProfile={onDeleteProfile}
          onUpdateProfileSettings={onUpdateProfileSettings}
          onClose={() => setShowParentGate(false)}
        />
      )}
    </div>
  );
}
