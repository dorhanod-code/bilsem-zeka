import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Volume2 } from 'lucide-react';
import { GRADE_RULES } from '../config/gradeRules';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { voiceService } from '../services/voiceService';

const MODULES = {
  analogy: {
    title: 'Benzeşim (Analoji)',
    accent: 'purple',
  },
  number_sequence: {
    title: 'Sayı Dizisi ve Mantık',
    accent: 'orange',
  },
  verbal_antonym: {
    title: 'Eş - Zıt Anlam',
    accent: 'teal',
  },
  memory: {
    title: 'Kısa Süreli Bellek',
    accent: 'rose',
  },
  spatial: {
    title: '3B Küp ve Perspektif',
    accent: 'cyan',
  },
  shadow_reflection: {
    title: 'Gölge ve Yansıma',
    accent: 'sky',
  },
};

function shuffle(values) {
  return [...values].sort(() => Math.random() - 0.5);
}

function makeQuestion(category, grade, index) {
  const optionCount = GRADE_RULES[grade]?.optionsCount || 4;
  let promptText;
  let answer;
  let options;
  let explanation;

  if (category === 'memory') {
    const symbols = ['kırmızı yıldız', 'mavi daire', 'yeşil kare', 'turuncu üçgen'];
    const order = shuffle(symbols).slice(0, grade >= 3 ? 4 : 3);
    answer = order[index % order.length];
    promptText = `Hatırla: ${order.join(' → ')}. Bu dizideki öğelerden biri hangisidir?`;
    explanation = `Doğru öğe dizideki “${answer}”dır.`;
  } else if (category === 'spatial') {
    const views = ['ön yüz', 'arka yüz', 'sol yüz', 'sağ yüz'];
    answer = views[index % views.length];
    promptText = `Bir küpün işaretli yüzüne bakıyoruz. “Ön yüz” hariç hangi bakış olamaz?`;
    explanation = `Küpün farklı açılarda görünen yüzlerinden biri "${answer}"dir.`;
  } else if (category === 'shadow_reflection') {
    const choices = ['doğru yansıma', 'dikey ters', 'yatay ters', '90° dönmüş'];
    answer = choices[index % 2];
    promptText = 'Şekil yatay eksene göre yansıtılıyor. Hangi görünüm doğru olabilir?';
    explanation = `Yatay yansımada üst-alt yön değişir; doğru seçenek "${answer}".`;
  } else if (category === 'number_sequence') {
    const start = grade <= 2 ? 2 : 5;
    const step = [1, 2, 3, 4, 5][index % 5];
    const sequence = Array.from({ length: 5 }, (_, i) => start + i * step);
    answer = start + 5 * step;
    promptText = `Sayı dizisindeki kuralı bul: ${sequence.join(', ')}, ?`;
    explanation = `Dizi her adımda ${step} artıyor; sıradaki sayı ${answer}.`;
  } else if (category === 'verbal_antonym') {
    const pairs = [
      ['sıcak', 'soğuk'], ['büyük', 'küçük'], ['hızlı', 'yavaş'],
      ['gündüz', 'gece'], ['açık', 'kapalı'], ['kolay', 'zor'],
    ];
    const [word, expected] = pairs[index % pairs.length];
    answer = expected;
    promptText = `"${word}" kelimesinin zıt anlamlısı hangisi?`;
    explanation = `"${word}" kelimesinin zıt anlamlısı "${expected}".`;
  } else {
    const pairs = [
      ['kuş', 'uçmak', 'balık', ' yüzmek'],
      ['kalem', 'yazmak', 'beyzbol sopası', 'vurmak'],
      ['güneş', 'aydınlık', 'lamba', 'ışık'],
    ];
    const [left, relation, right, relationAnswer] = pairs[index % pairs.length];
    answer = relationAnswer.trim();
    promptText = `${left} --> ${relation}. ${right} --> ?`;
    explanation = `${relationAnswer.trim()} ilişkili sonucu tamamlar.`;
  }

  if (category === 'number_sequence') {
    const wrong = shuffle([
      answer - step,
      answer + step,
      answer - 2 * step,
      answer + 2 * step,
    ]).slice(0, optionCount - 1);
    options = shuffle([answer, ...wrong]);
  } else if (category === 'memory') {
    const pool = ['kırmızı yıldız', 'mavi daire', 'yeşil kare', 'turuncu üçgen'];
    options = shuffle([answer, ...shuffle(pool.filter((item) => item !== answer)).slice(0, optionCount - 1)]);
  } else if (category === 'spatial') {
    const pool = ['ön yüz', 'arka yüz', 'sol yüz', 'sağ yüz', 'üst yüz'];
    options = shuffle([answer, ...shuffle(pool.filter((item) => item !== answer)).slice(0, optionCount - 1)]);
  } else if (category === 'shadow_reflection') {
    const pool = ['doğru yansıma', 'dikey ters', 'yatay ters', '90° dönmüş'];
    options = shuffle([answer, ...shuffle(pool.filter((item) => item !== answer)).slice(0, optionCount - 1)]);
  } else if (category === 'verbal_antonym') {
    const pool = ['yüksek', 'sert', 'uzak', 'sessiz', 'parlak', 'geniş', 'yakın', 'boş'];
    options = shuffle([answer, ...shuffle(pool.filter((item) => item !== answer)).slice(0, optionCount - 1)]);
  } else {
    const pool = ['koşmak', 'yüzmek', 'vurmak', 'ışık', 'dinlemek', 'çizmek'];
    options = shuffle([answer, ...shuffle(pool.filter((item) => item !== answer)).slice(0, optionCount - 1)]);
  }

  const letters = ['A', 'B', 'C', 'D', 'E'];
  let correctOptionId = 'A';
  const formattedOptions = options.map((value, i) => {
    const id = letters[i];
    if (value === answer) correctOptionId = id;
    return { id, value };
  });

  return {
    id: `logic_${category}_${grade}_${index}_${Date.now()}`,
    category,
    grade,
    level: 1,
    promptText,
    voiceText: promptText,
    explanation,
    options: formattedOptions,
    correctOptionId,
  };
}

export function LogicGame({ profile, category, onBack, onProfileUpdated }) {
  const [questions] = useState(() =>
    Array.from({ length: 10 }, (_, i) => makeQuestion(category, profile.grade, i))
  );
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const startRef = useRef(Date.now());
  const [summary, setSummary] = useState(null);
  const meta = MODULES[category];

  useEffect(() => () => voiceService.stop(), []);

  const current = questions[index];

  const handleAnswer = (optionId) => {
    if (!current || selectedId) return;
    setSelectedId(optionId);
    const isCorrect = optionId === current.correctOptionId;
    if (isCorrect) setCorrectCount((count) => count + 1);
    storageService.recordAnswer(profile.id, {
      category,
      isCorrect,
      responseTimeMs: Date.now() - startRef.current,
      question: current,
    });
    onProfileUpdated();
    if (profile.voiceEnabled) {
      if (isCorrect) soundService.playCorrect();
      else soundService.playWrong();
      voiceService.speak(isCorrect ? 'Doğru cevap!' : current.explanation);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((value) => value + 1);
      setSelectedId(null);
      startRef.current = Date.now();
    } else {
      const result = storageService.recordTourCompletion(profile.id, {
        category,
        level: 1,
        correct: correctCount,
        total: questions.length,
      });
      onProfileUpdated();
      setSummary({ ...result, correct: correctCount, total: questions.length });
      if (profile.voiceEnabled) soundService.playFanfare();
    }
  };

  if (summary) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4">
          <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
          <h1 className="text-2xl font-black text-slate-900">Tur Tamamlandı</h1>
          <p className="text-slate-600">{summary.correct}/{summary.total} doğru</p>
          <button onClick={onBack} className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-bold">
            Menüye Dön
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 font-bold text-slate-600">
            <ArrowLeft size={18} /> Testler
          </button>
          <div className="font-black text-slate-900">{meta.title}</div>
          <button
            onClick={() => profile.voiceEnabled && voiceService.speak(current.voiceText)}
            className="p-2 rounded-xl bg-indigo-50 text-indigo-700"
          >
            <Volume2 size={18} />
          </button>
        </div>

        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center">
          <p className="text-xl font-extrabold text-slate-900">{current.promptText}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {current.options.map((option) => (
            <button
              key={option.id}
              disabled={selectedId !== null}
              onClick={() => handleAnswer(option.id)}
              className={`min-h-20 rounded-2xl border-2 text-lg font-black ${
                selectedId && option.id === current.correctOptionId
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : selectedId === option.id
                  ? 'bg-rose-50 border-rose-500 text-rose-800'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <span className="mr-2 text-xs text-slate-400">{option.id}</span>
              {option.value}
            </button>
          ))}
        </div>

        {selectedId && (
          <button onClick={handleNext} className="w-full py-3.5 rounded-2xl bg-indigo-600 text-white font-bold flex justify-center gap-2">
            {index + 1 < questions.length ? 'Sonraki Soru' : 'Özeti Gör'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
