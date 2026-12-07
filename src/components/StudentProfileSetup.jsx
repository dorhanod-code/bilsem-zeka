import { useRef, useState } from 'react';
import { ArrowRight, Brain, Check, LogOut, ShieldCheck, Sparkles, UserRoundCog, X } from 'lucide-react';
import { STARTER_AVATARS, SECRET_AVATAR_META, getAvatarMeta } from '../config/avatars';
import { getGradeLabel } from '../config/gradeRules';
import { soundService } from '../services/soundService';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import {
  formatStudentName,
  getStudentFirstName,
  splitStudentFullName,
} from '../utils/formatStudentName';
import { AnimatedAvatar } from './AnimatedAvatar';

const GRADE_CHOICES = [
  { grade: 1, title: '1. Sınıf', hint: '4 seçenek · Temel örüntü ve keşif' },
  { grade: 2, title: '2. Sınıf', hint: '4 seçenek · Çoklu kural ve mantık' },
  { grade: 3, title: '3. Sınıf', hint: '5 seçenek · İleri matris ve bellek' },
  { grade: 4, title: '4. Sınıf', hint: '5 seçenek · İleri gelişim düzeyi' },
];

function shortAvatarLabel(label) {
  return String(label || '')
    .replace(/^BİLSEM\s+Kedisi$/i, 'Kedi')
    .replace(/^Yıldız\s+Roketi$/i, 'Roket')
    .split(' ')
    .slice(-1)[0];
}

function buildAvatarList(unlockedAvatars = []) {
  const starterEmojis = new Set(STARTER_AVATARS.map((a) => a.emoji));
  const extras = (Array.isArray(unlockedAvatars) ? unlockedAvatars : [])
    .filter((emoji) => !starterEmojis.has(emoji) && SECRET_AVATAR_META[emoji])
    .map((emoji) => SECRET_AVATAR_META[emoji]);
  return [...STARTER_AVATARS, ...extras];
}

export function StudentOnboarding({
  authAccount,
  onComplete,
  onSignOutAccount,
  onOpenAdmin = null,
}) {
  const initialParts = splitStudentFullName(authAccount?.displayName || '');
  const [firstName, setFirstName] = useState(initialParts.firstName);
  const [lastName, setLastName] = useState(initialParts.lastName);
  const [grade, setGrade] = useState(1);
  const [avatar, setAvatar] = useState('🦉');
  const [error, setError] = useState('');

  const greetingName = getStudentFirstName(firstName);
  const activeMascot = getAvatarMeta(avatar);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanFirst = formatStudentName(firstName);
    const cleanLast = formatStudentName(lastName);
    if (!cleanFirst || cleanFirst.length < 2) {
      setError('Lütfen en az 2 harfli adını yaz (örneğin: Zeynep).');
      return;
    }
    if (!cleanLast || cleanLast.length < 2) {
      setError('Lütfen en az 2 harfli soyadını yaz (örneğin: Yılmaz).');
      return;
    }
    setError('');
    const result = onComplete({
      name: `${cleanFirst} ${cleanLast}`,
      firstName: cleanFirst,
      lastName: cleanLast,
      grade,
      avatar,
    });
    if (result?.error) {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-[#fdfaf4] via-[#f7f9fd] to-[#eef2ff] flex flex-col">
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Brain size={19} />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
              BİLSEM Zeka Atölyesi
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {typeof onOpenAdmin === 'function' && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <ShieldCheck size={15} />
                <span>Yönetici Paneli</span>
              </button>
            )}
            {typeof onSignOutAccount === 'function' && (
              <button
                type="button"
                onClick={onSignOutAccount}
                aria-label="Çıkış Yap / Öğrenci Değiştir"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <LogOut size={15} />
                <span>Çıkış Yap</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-xl bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-indigo-950/5 p-5 sm:p-7 space-y-5"
        >
          {/* Karşılama Başlığı */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-50 to-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <AnimatedAvatar emoji={avatar} size="xs" mood="welcome" className="bg-transparent" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600">
                <Sparkles size={13} /> İlk Kurulum · Tek Seferlik
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight truncate">
                Hoş geldin{greetingName ? ` ${greetingName}` : ' kâşif'}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                Sınıfını ve avatarını seç, hemen çalışmaya başlayalım.
              </p>
            </div>
          </div>

          {/* Ad ve Soyad */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="onboarding-first-name"
                className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
              >
                Ad
              </label>
              <input
                id="onboarding-first-name"
                type="text"
                required
                value={firstName}
                maxLength={24}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Örn: Zeynep"
                className="w-full min-h-[48px] px-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900 bg-slate-50/60 focus:bg-white transition"
              />
            </div>
            <div>
              <label
                htmlFor="onboarding-last-name"
                className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
              >
                Soyad
              </label>
              <input
                id="onboarding-last-name"
                type="text"
                required
                value={lastName}
                maxLength={24}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Örn: Yılmaz"
                className="w-full min-h-[48px] px-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900 bg-slate-50/60 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Sınıf Seçimi (1-4. Sınıf) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                Sınıfını Seç
              </span>
              <span className="text-xs font-bold text-indigo-700">{getGradeLabel(grade)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {GRADE_CHOICES.map((item) => {
                const selected = grade === item.grade;
                return (
                  <button
                    key={item.grade}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      soundService.playClick();
                      setGrade(item.grade);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-100'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm sm:text-base text-slate-900">
                        {item.title}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          selected ? 'bg-indigo-600 text-white' : 'border-2 border-slate-300'
                        }`}
                      >
                        {selected && <Check size={12} />}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">{item.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Seçimi */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-slate-800">
                Avatarını Seç
              </span>
              <span className="text-xs font-bold text-indigo-700">{activeMascot.label}</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {STARTER_AVATARS.map((item) => {
                const selected = avatar === item.emoji;
                return (
                  <button
                    key={item.emoji}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      soundService.playClick();
                      setAvatar(item.emoji);
                    }}
                    className={`min-h-[64px] p-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <AnimatedAvatar
                      emoji={item.emoji}
                      size="xs"
                      motion={selected ? 'success' : 'idle'}
                    />
                    <span className="text-[10px] font-bold text-slate-700 leading-tight truncate max-w-full">
                      {shortAvatarLabel(item.label)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <span>Başla ve Ana Ekrana Geç</span>
            <ArrowRight size={18} />
          </button>
        </form>
      </main>
    </div>
  );
}

export function StudentProfileModal({ profile, onSave, onClose }) {
  const dialogRef = useRef(null);
  useEscapeKey(onClose);
  useDialogFocus(dialogRef);

  const initialParts = splitStudentFullName(
    profile?.name || '',
    profile?.firstName || '',
    profile?.lastName || ''
  );
  const [firstName, setFirstName] = useState(initialParts.firstName);
  const [lastName, setLastName] = useState(initialParts.lastName);
  const [grade, setGrade] = useState(() => Number(profile?.grade) || 1);
  const [avatar, setAvatar] = useState(() => profile?.avatar || '🐱');
  const [error, setError] = useState('');

  const availableAvatars = buildAvatarList(profile?.unlockedAvatars);
  const activeMascot = getAvatarMeta(avatar);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanFirst = formatStudentName(firstName);
    const cleanLast = formatStudentName(lastName);
    if (!cleanFirst || cleanFirst.length < 2) {
      setError('Ad en az 2 karakter olmalıdır.');
      return;
    }
    if (!cleanLast || cleanLast.length < 2) {
      setError('Soyad en az 2 karakter olmalıdır.');
      return;
    }
    setError('');
    if (profile?.voiceEnabled) soundService.playClick();
    onSave({
      name: `${cleanFirst} ${cleanLast}`,
      firstName: cleanFirst,
      lastName: cleanLast,
      grade: Number(grade),
      avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-profile-modal-title"
        className="bg-white w-full max-w-lg max-h-[88dvh] overflow-y-auto thin-scrollbar rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <UserRoundCog size={18} />
            </div>
            <div>
              <h2
                id="student-profile-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900"
              >
                Profili Düzenle
              </h2>
              <p className="text-xs text-slate-500">Adını, sınıfını ve avatarını güncelle.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Profil düzenleme penceresini kapat"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="edit-first-name"
                className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
              >
                Ad
              </label>
              <input
                id="edit-first-name"
                type="text"
                required
                value={firstName}
                maxLength={24}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Örn: Zeynep"
                className="w-full min-h-[46px] px-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900"
              />
            </div>
            <div>
              <label
                htmlFor="edit-last-name"
                className="block text-xs sm:text-sm font-extrabold text-slate-800 mb-1.5"
              >
                Soyad
              </label>
              <input
                id="edit-last-name"
                type="text"
                required
                value={lastName}
                maxLength={24}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Örn: Yılmaz"
                className="w-full min-h-[46px] px-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-sm sm:text-base font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-slate-800">Sınıf Düzeyi</span>
              <span className="text-xs font-bold text-indigo-700">{getGradeLabel(grade)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {GRADE_CHOICES.map((item) => {
                const selected = grade === item.grade;
                return (
                  <button
                    key={item.grade}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setGrade(item.grade)}
                    className={`p-2.5 rounded-xl border-2 text-left transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/80'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-slate-900">{item.title}</span>
                      {selected && <Check size={14} className="text-indigo-600 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-slate-800">Avatar</span>
              <span className="text-xs font-bold text-indigo-700">{activeMascot.label}</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {availableAvatars.map((item) => {
                const selected = avatar === item.emoji;
                return (
                  <button
                    key={item.emoji}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAvatar(item.emoji)}
                    className={`min-h-[60px] p-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <AnimatedAvatar
                      emoji={item.emoji}
                      size="xs"
                      motion={selected ? 'success' : 'idle'}
                    />
                    <span className="text-[10px] font-bold text-slate-700 leading-tight truncate max-w-full">
                      {shortAvatarLabel(item.label)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold text-sm cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm cursor-pointer"
            >
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
