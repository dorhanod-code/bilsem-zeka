import { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Star,
  ArrowLeft,
  Plus,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trash2,
  Grid,
  Brain,
  KeyRound,
  Lock,
} from 'lucide-react';
import { GRADE_RULES } from './config/gradeRules';
import { storageService } from './services/storageService';
import { voiceService } from './services/voiceService';
import { generateMatrixQuestion } from './engines/matrixEngine';
import { ShapeSvg } from './components/ShapeSvg';

const AVATARS = ['🦊', '🦉', '🦁', '🐼', '🚀', '🦄'];

export default function App() {
  const [profiles, setProfiles] = useState(() => storageService.getProfiles());
  const [activeProfile, setActiveProfile] = useState(() => storageService.getActiveProfile());
  const [screen, setScreen] = useState(() => (storageService.getActiveProfile() ? 'home' : 'profiles'));

  // Yeni profil formu
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState(1);
  const [newAvatar, setNewAvatar] = useState('🦊');

  // Alıştırma ekranı durumları
  const [question, setQuestion] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [sessionCount, setSessionCount] = useState(0);
  const questionStartRef = useRef(Date.now());

  const refreshProfiles = () => {
    setProfiles(storageService.getProfiles());
    setActiveProfile(storageService.getActiveProfile());
  };

  const loadNextMatrix = (profileObj = activeProfile) => {
    if (!profileObj) return;
    const diff = profileObj.stats?.matrix?.difficulty || 1;
    const q = generateMatrixQuestion(profileObj.grade, diff);
    setQuestion(q);
    setSelectedId(null);
    questionStartRef.current = Date.now();

    const rule = GRADE_RULES[profileObj.grade];
    if (rule?.autoVoice) {
      voiceService.speak(q.voiceText);
    }
  };

  useEffect(() => {
    return () => voiceService.stop();
  }, [screen]);

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = storageService.createProfile({
      name: newName,
      grade: newGrade,
      avatar: newAvatar,
    });
    setNewName('');
    refreshProfiles();
    setActiveProfile(created);
    setScreen('home');
  };

  const handleSelectProfile = (profile) => {
    storageService.setActiveProfile(profile.id);
    refreshProfiles();
    setScreen('home');
  };

  const handleDeleteProfile = (e, id) => {
    e.stopPropagation();
    storageService.deleteProfile(id);
    refreshProfiles();
  };

  const startMatrixPractice = () => {
    setSessionCount(1);
    setScreen('practice_matrix');
    loadNextMatrix(activeProfile);
  };

  const handleAnswer = (optId) => {
    if (selectedId || !question || !activeProfile) return;
    setSelectedId(optId);
    const isCorrect = optId === question.correctOptionId;
    const elapsed = Date.now() - questionStartRef.current;

    storageService.recordAnswer(activeProfile.id, {
      category: 'matrix',
      isCorrect,
      responseTimeMs: elapsed,
    });
    refreshProfiles();

    const rule = GRADE_RULES[activeProfile.grade];
    if (rule?.autoVoice) {
      voiceService.speak(isCorrect ? 'Harika, doğru cevap!' : question.explanation);
    }
  };

  const handleNextQuestion = () => {
    setSessionCount((c) => c + 1);
    loadNextMatrix(storageService.getActiveProfile());
  };

  // --- EKRAN 1: PROFİL SEÇİMİ VE OLUŞTURMA ---
  if (screen === 'profiles' || !activeProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-sm mb-2">
              İlkokul 1 – 4. Sınıf
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900">BİLSEM Zeka Atölyesi</h1>
            <p className="text-slate-500 mt-1">Devam etmek için öğrenci profilini seç veya yeni oluştur.</p>
          </div>

          {profiles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProfile(p)}
                  className="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{p.avatar}</span>
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.grade}. Sınıf • ⭐ {p.stars}
                      </div>
                    </div>
                  </div>
                  <span
                    onClick={(e) => handleDeleteProfile(e, p.id)}
                    title="Profili Sil"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </span>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleCreateProfile} className="space-y-4 border-t border-slate-100 pt-5">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Plus size={18} className="text-indigo-600" /> Yeni Öğrenci Ekle
            </h2>

            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Öğrencinin adı..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg"
              required
            />

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Sınıf Seçimi</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((g) => (
                  <button
                    type="button"
                    key={g}
                    onClick={() => setNewGrade(g)}
                    className={`py-3 rounded-xl font-bold border-2 transition ${
                      newGrade === g
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {g}. Sınıf
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Avatar</label>
              <div className="flex gap-2 justify-between">
                {AVATARS.map((av) => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => setNewAvatar(av)}
                    className={`w-12 h-12 text-2xl rounded-xl border-2 flex items-center justify-center transition ${
                      newAvatar === av ? 'border-indigo-600 bg-indigo-50 scale-105' : 'border-slate-200'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-sm transition cursor-pointer"
            >
              Başla
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- EKRAN 2: ANA MENÜ ---
  if (screen === 'home') {
    const matrixStat = activeProfile.stats?.matrix || { solved: 0, correct: 0, difficulty: 1 };
    const accuracy = matrixStat.solved > 0 ? Math.round((matrixStat.correct / matrixStat.solved) * 100) : 0;

    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Üst Bilgi Kartı */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-3xl">
                {activeProfile.avatar}
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">{activeProfile.name}</h1>
                <p className="text-sm text-slate-500">
                  {activeProfile.grade}. Sınıf • {GRADE_RULES[activeProfile.grade].optionsCount} Seçenekli Mod
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-50 text-amber-700 font-bold">
                <Star size={18} className="fill-amber-400 text-amber-500" />
                {activeProfile.stars}
              </div>
              <button
                onClick={() => setScreen('profiles')}
                className="px-4 py-2 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-sm cursor-pointer"
              >
                Profil Değiştir
              </button>
            </div>
          </div>

          {/* Modül Kartları */}
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-3 px-1">Zeka Modülleri</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Aktif Modül: Matris */}
              <button
                onClick={startMatrixPractice}
                className="bg-white p-6 rounded-3xl border-2 border-indigo-200 hover:border-indigo-500 hover:shadow-md transition text-left cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                    <Grid size={26} />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                    Aktif • Seviye {matrixStat.difficulty}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-indigo-700">
                  Matris ve Örüntü
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {activeProfile.grade === 1 ? '2×2' : '3×3'} şekil, renk ve döndürme kurallarını çöz.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs font-semibold text-slate-500">
                  <span>Çözülen: {matrixStat.solved}</span>
                  <span>Başarı: %{accuracy}</span>
                </div>
              </button>

              {/* Yakında: Görsel Hafıza */}
              <div className="bg-slate-100/80 p-6 rounded-3xl border-2 border-dashed border-slate-200 text-left opacity-75">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-300 text-slate-600 flex items-center justify-center">
                    <Brain size={26} />
                  </div>
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600">
                    <Lock size={12} /> Sıradaki Adım
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-700">Görsel Hafıza</h3>
                <p className="text-sm text-slate-500 mt-1">Kısa süreli konum ve şekil hatırlama alıştırmaları.</p>
              </div>

              {/* Yakında: Şifreleme */}
              <div className="bg-slate-100/80 p-6 rounded-3xl border-2 border-dashed border-slate-200 text-left opacity-75">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-300 text-slate-600 flex items-center justify-center">
                    <KeyRound size={26} />
                  </div>
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600">
                    <Lock size={12} /> Sıradaki Adım
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-700">Şifreleme ve Kodlama</h3>
                <p className="text-sm text-slate-500 mt-1">Sembol-sayı eşleme ve gizli kod çözme soruları.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- EKRAN 3: MATRİS ALIŞTIRMA EKRANI ---
  if (screen === 'practice_matrix' && question) {
    const { gridSize, grid } = question.visualData;
    const isAnswered = selectedId !== null;
    const isCorrect = selectedId === question.correctOptionId;

    return (
      <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl space-y-5">
          {/* Üst Çubuk */}
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200">
            <button
              onClick={() => {
                voiceService.stop();
                setScreen('home');
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
            >
              <ArrowLeft size={20} /> Menü
            </button>

            <div className="font-bold text-slate-700">
              Soru #{sessionCount} • {activeProfile.grade}. Sınıf
            </div>

            <div className="flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-xl">
              <Star size={16} className="fill-amber-400 text-amber-500" />
              {activeProfile.stars}
            </div>
          </div>

          {/* Yönerge + Ses Butonu */}
          <div className="flex items-center justify-between gap-3 bg-indigo-50 border border-indigo-100 px-5 py-3.5 rounded-2xl">
            <p className="font-bold text-indigo-950 text-base sm:text-lg">{question.promptText}</p>
            <button
              onClick={() => voiceService.speak(question.voiceText)}
              title="Soruyu Sesli Oku"
              className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shrink-0 cursor-pointer"
            >
              <Volume2 size={22} />
            </button>
          </div>

          {/* Matris Tablosu */}
          <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 flex justify-center">
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
            >
              {grid.flat().map((cell, idx) => (
                <div
                  key={idx}
                  className={`w-22 h-22 sm:w-28 sm:h-28 rounded-2xl border-2 flex items-center justify-center ${
                    cell === null
                      ? 'border-dashed border-indigo-400 bg-indigo-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  {cell ? (
                    <ShapeSvg {...cell} size={gridSize === 2 ? 78 : 68} />
                  ) : (
                    <span className="text-4xl font-black text-indigo-500">?</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Seçenek Kartları */}
          <div
            className={`grid gap-3 ${
              question.options.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {question.options.map((opt) => {
              let btnStyle = 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30';
              if (isAnswered) {
                if (opt.id === question.correctOptionId) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
                } else if (opt.id === selectedId) {
                  btnStyle = 'bg-red-50 border-red-500 ring-2 ring-red-200';
                } else {
                  btnStyle = 'bg-white border-slate-200 opacity-50';
                }
              }

              return (
                <button
                  key={opt.id}
                  disabled={isAnswered}
                  onClick={() => handleAnswer(opt.id)}
                  className={`relative p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${btnStyle}`}
                >
                  <span className="absolute top-2 left-2.5 text-xs font-extrabold text-slate-400">
                    {opt.id}
                  </span>
                  <ShapeSvg {...opt.visualData} size={64} />
                </button>
              );
            })}
          </div>

          {/* Geri Bildirim ve Sonraki Soru */}
          {isAnswered && (
            <div
              className={`p-5 rounded-3xl border-2 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 size={28} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={28} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className={`font-extrabold text-lg ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
                    {isCorrect ? 'Harika! Doğru Cevap (+10 ⭐)' : `Doğru Cevap: ${question.correctOptionId} şıkkı`}
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5">{question.explanation}</p>
                </div>
              </div>

              <button
                onClick={handleNextQuestion}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                Sonraki Soru <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}