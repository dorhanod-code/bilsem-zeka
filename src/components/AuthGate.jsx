import { useRef, useState } from 'react';
import {
  Brain,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Loader2,
  LogIn,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { normalizeStudentUsername, sanitizePinInput } from '../utils/studentAuth';
import { AnimatedAvatar } from './AnimatedAvatar';

function GoogleBadgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

export function AuthGate({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(true);
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [busyAction, setBusyAction] = useState(''); // '' | 'pin' | 'google'
  const [error, setError] = useState('');
  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const pinInputRef = useRef(null);

  const isBusy = Boolean(busyAction);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handlePinChange = (event) => {
    const cleaned = sanitizePinInput(event.target.value);
    setPin(cleaned);
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();

    if (!trimmedFirst || !normalizeStudentUsername(trimmedFirst)) {
      setError('Lütfen adını yaz (örneğin: Zeynep).');
      firstNameRef.current?.focus();
      return;
    }

    if (!trimmedLast || !normalizeStudentUsername(trimmedLast)) {
      setError('Lütfen soyadını yaz (örneğin: Yılmaz).');
      lastNameRef.current?.focus();
      return;
    }

    const cleanPin = sanitizePinInput(pin);
    if (cleanPin.length !== 4) {
      setError('Lütfen 4 haneli rakamlardan oluşan PIN kodunu gir.');
      pinInputRef.current?.focus();
      return;
    }

    setBusyAction('pin');
    try {
      const payload = {
        firstName: trimmedFirst,
        lastName: trimmedLast,
        pin: cleanPin,
      };
      const result =
        mode === 'register'
          ? await storageService.registerWithStudentPin(payload)
          : await storageService.signInWithStudentPin(payload);
      if (typeof onAuthenticated === 'function') onAuthenticated(result);
    } catch (err) {
      setError(err?.message || 'İşlem tamamlanamadı. Lütfen tekrar dene.');
    } finally {
      setBusyAction('');
    }
  };

  const handleGoogleSignIn = async () => {
    setBusyAction('google');
    setError('');
    try {
      const result = await storageService.signInWithGoogle();
      if (typeof onAuthenticated === 'function') onAuthenticated(result);
    } catch (err) {
      setError(err?.message || 'Google ile giriş yapılamadı.');
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-[#fdfaf4] via-[#f7f9fd] to-[#eef2ff] flex flex-col justify-between relative overflow-x-hidden">
      {/* Yumuşak Geometrik Arka Plan Motifleri */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-35"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="95" cy="145" r="64" fill="#fde68a" fillOpacity="0.45" />
        <polygon points="1110,105 1170,205 1050,205" fill="#c7d2fe" fillOpacity="0.5" />
        <rect
          x="1040"
          y="640"
          width="72"
          height="72"
          rx="18"
          transform="rotate(14 1076 676)"
          fill="#bbf7d0"
          fillOpacity="0.45"
        />
        <circle cx="135" cy="705" r="46" fill="#fecdd3" fillOpacity="0.4" />
      </svg>

      {/* Üst Başlık */}
      <header className="relative z-10 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-center gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Brain size={19} />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
              BİLSEM Zeka Atölyesi
            </span>
          </div>
        </div>
      </header>

      {/* Orta Giriş / Kayıt Kartı */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md space-y-4">
          {/* Karşılama Üst Bandı */}
          <div className="bg-white/95 border border-amber-200/80 rounded-2xl px-4 py-3 shadow-xs flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/90 flex items-center justify-center shrink-0">
              <AnimatedAvatar emoji="🦉" size="xs" mood="idle" className="bg-transparent" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                Hoş geldin kâşif!
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-snug mt-0.5">
                Ad soyadını ve 4 haneli PIN kodunu yaz; yıldızların ve seviyelerin her yerde seninle olsun.
              </p>
            </div>
          </div>

          {/* Ana Kimlik Doğrulama Kartı */}
          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-indigo-950/5 p-5 sm:p-7 space-y-5">
            {/* Öğrenci Girişi / Yeni Kayıt Sekmeleri */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => switchMode('login')}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn size={16} /> Öğrenci Girişi
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => switchMode('register')}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus size={16} /> Yeni Kayıt
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Ayrı Ad ve Soyad Kutuları (Yan Yana Zorunlu) */}
              <div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="student-first-name-input"
                      className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
                    >
                      Ad
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                      <input
                        ref={firstNameRef}
                        id="student-first-name-input"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Örn: Zeynep"
                        maxLength={24}
                        className="w-full min-h-[50px] pl-9 pr-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900 bg-slate-50/60 focus:bg-white transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="student-last-name-input"
                      className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
                    >
                      Soyad
                    </label>
                    <input
                      ref={lastNameRef}
                      id="student-last-name-input"
                      type="text"
                      autoComplete="family-name"
                      required
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Örn: Yılmaz"
                      maxLength={24}
                      className="w-full min-h-[50px] px-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900 bg-slate-50/60 focus:bg-white transition"
                    />
                  </div>
                </div>
                {mode === 'register' && (
                  <p className="text-[11px] font-semibold text-slate-500 mt-1.5">
                    E-posta gerekmez; adını, soyadını ve kolay hatırlayacağın 4 rakamı seç.
                  </p>
                )}
              </div>

              {/* 4 Haneli PIN */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="student-pin-input"
                    className="text-xs sm:text-sm font-extrabold text-slate-800 inline-flex items-center gap-1.5"
                  >
                    <KeyRound size={15} className="text-indigo-500" />
                    4 Haneli PIN
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'PIN kodunu gizle' : 'PIN kodunu göster'}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-indigo-700 cursor-pointer"
                  >
                    {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPin ? 'Gizle' : 'Göster'}</span>
                  </button>
                </div>

                {/* Büyük 4 kutucuklu görsel + erişilebilir tek rakam girişi */}
                <div
                  className="relative"
                  onClick={() => pinInputRef.current?.focus()}
                >
                  <input
                    ref={pinInputRef}
                    id="student-pin-input"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={pin}
                    onChange={handlePinChange}
                    aria-label="4 Haneli PIN"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
                  />
                  <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const digit = pin[slotIdx] || '';
                      const isActive =
                        pin.length === slotIdx || (pin.length === 4 && slotIdx === 3);
                      return (
                        <div
                          key={slotIdx}
                          className={`h-14 sm:h-16 rounded-2xl border-2 flex items-center justify-center text-2xl sm:text-3xl font-black tracking-widest transition select-none ${
                            digit
                              ? 'border-indigo-500 bg-indigo-50/60 text-indigo-900 shadow-xs'
                              : isActive
                                ? 'border-indigo-300 bg-white text-slate-300 ring-2 ring-indigo-100'
                                : 'border-slate-200 bg-slate-50/70 text-slate-300'
                          }`}
                        >
                          {digit ? (showPin ? digit : '•') : '—'}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <p className="text-[11px] font-semibold text-slate-500 mt-1.5 text-center">
                  4 rakam yaz (örneğin: doğum yılın 2018)
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-700 leading-relaxed"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'pin' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>{mode === 'register' ? 'Kayıt oluşturuluyor…' : 'Giriş yapılıyor…'}</span>
                  </>
                ) : mode === 'register' ? (
                  <>
                    <Sparkles size={17} />
                    <span>Yeni Öğrenci Kaydı Oluştur</span>
                  </>
                ) : (
                  <>
                    <LogIn size={17} />
                    <span>Giriş Yap</span>
                  </>
                )}
              </button>

              {mode === 'login' && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowForgotPin(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition cursor-pointer py-1"
                  >
                    <HelpCircle size={13} />
                    <span>PIN&apos;imi Unuttum?</span>
                  </button>
                </div>
              )}
            </form>

            {/* Veliler için İsteğe Bağlı Google ile Giriş */}
            <div className="pt-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-bold text-slate-400">
                  Veliler için isteğe bağlı
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-300 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'google' ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-indigo-600" />
                    <span>Google ile bağlanılıyor…</span>
                  </>
                ) : (
                  <>
                    <GoogleBadgeIcon />
                    <span>Google ile Giriş Yap</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* PIN'imi Unuttum? Yardım Penceresi */}
      {showForgotPin && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowForgotPin(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-pin-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <KeyRound size={18} />
                </div>
                <h2 id="forgot-pin-title" className="text-base font-extrabold text-slate-900">
                  PIN&apos;ini mi unuttun?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotPin(false)}
                aria-label="Yardım penceresini kapat"
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>Hiç sorun değil! Şu adımları deneyebilirsin:</p>
              <ul className="space-y-2 text-slate-700 font-medium">
                <li className="rounded-xl bg-indigo-50/60 border border-indigo-100 px-3 py-2">
                  🎂 Önce <strong>doğum yılını</strong> (örneğin <span className="font-extrabold">2018</span>) PIN olarak girmeyi dene.
                </li>
                <li className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2">
                  🔐 İstersen alttaki <strong>“Google ile Giriş Yap”</strong> seçeneğini kullanarak devam edebilirsin.
                </li>
                <li className="rounded-xl bg-amber-50/70 border border-amber-200/70 px-3 py-2">
                  ✨ Yine hatırlayamazsan <strong>Yeni Kayıt</strong> sekmesinden soyadının sonuna numara ekleyerek (ör: <span className="font-extrabold">Yılmaz2</span>) yeni bir kayıt açabilirsin.
                </li>
              </ul>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPin(false);
                  switchMode('register');
                }}
                className="flex-1 min-h-[42px] px-3 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs cursor-pointer"
              >
                Yeni Kayıt Aç
              </button>
              <button
                type="button"
                onClick={() => setShowForgotPin(false)}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
