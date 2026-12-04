import { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Check,
  Star,
  Play,
  Gift,
  Sparkles,
  Trophy,
  X,
  RotateCcw,
  ArrowRight,
  Target,
} from 'lucide-react';
import { DAILY_GIFT_AVATAR, getRewardForStep } from '../config/rewards';
import { ChestRevealModal } from './ChestRevealModal';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';

export const ADVENTURE_NODES = [
  { step: 1, x: 190, y: 175, type: 'mission', zone: 'Roket Vadisi', title: 'İlk Keşif', level: 1, questionCount: 5, minCorrect: 4, bonusStars: 20 },
  { step: 2, x: 142, y: 285, type: 'mission', zone: 'Roket Vadisi', title: 'Renk İzleri', level: 1, questionCount: 5, minCorrect: 4, bonusStars: 20 },
  { step: 3, x: 118, y: 395, type: 'mission', zone: 'Roket Vadisi', title: 'Şekil Avcısı', level: 1, questionCount: 5, minCorrect: 4, bonusStars: 25 },
  { step: 4, x: 170, y: 505, type: 'mission', zone: 'Roket Vadisi', title: 'Vadi Çıkışı', level: 2, questionCount: 5, minCorrect: 4, bonusStars: 25 },
  { step: 5, x: 242, y: 615, type: 'egg', zone: 'Yel Değirmeni', title: 'Sürpriz Yumurta', bonusStars: 40, tag: '🐉 Avatar' },
  { step: 6, x: 262, y: 725, type: 'mission', zone: 'Yel Değirmeni', title: 'Rüzgar Kuralı', level: 2, questionCount: 5, minCorrect: 4, bonusStars: 25 },
  { step: 7, x: 212, y: 835, type: 'mission', zone: 'Yel Değirmeni', title: 'Değirmen Çarkı', level: 2, questionCount: 5, minCorrect: 4, bonusStars: 30 },
  { step: 8, x: 140, y: 945, type: 'mission', zone: 'Ayçiçeği Bahçesi', title: 'Çiçek Örüntüsü', level: 3, questionCount: 5, minCorrect: 4, bonusStars: 30 },
  { step: 9, x: 120, y: 1055, type: 'mission', zone: 'Ayçiçeği Bahçesi', title: 'Bahçe Geçidi', level: 3, questionCount: 5, minCorrect: 4, bonusStars: 30 },
  { step: 10, x: 186, y: 1165, type: 'chest', zone: 'Ayçiçeği Bahçesi', title: 'Hazine Sandığı', bonusStars: 50, tag: '🎟️ Kupon + 🤖' },
  { step: 11, x: 252, y: 1275, type: 'mission', zone: 'Çam Ormanı', title: 'Orman Mantığı', level: 3, questionCount: 5, minCorrect: 4, bonusStars: 35 },
  { step: 12, x: 256, y: 1385, type: 'mission', zone: 'Çam Ormanı', title: 'Gizli Rota', level: 4, questionCount: 5, minCorrect: 4, bonusStars: 35 },
  { step: 13, x: 196, y: 1495, type: 'mission', zone: 'Çam Ormanı', title: 'Döndürme Testi', level: 4, questionCount: 5, minCorrect: 4, bonusStars: 40 },
  { step: 14, x: 130, y: 1605, type: 'egg', zone: 'Yıldız Zirvesi', title: 'Altın Yumurta', bonusStars: 60, tag: '🦖 Avatar' },
  { step: 15, x: 160, y: 1715, type: 'mission', zone: 'Yıldız Zirvesi', title: 'Usta Sınavı', level: 5, questionCount: 5, minCorrect: 4, bonusStars: 45 },
  { step: 16, x: 190, y: 1830, type: 'mission', zone: 'Yıldız Zirvesi', title: 'Büyük Final', level: 5, questionCount: 5, minCorrect: 4, bonusStars: 100, isFinal: true, tag: '🎟️ Büyük Ödül' },
];

const MAP_ZONES = [
  { id: 'vadi', label: 'Vadi', emoji: '🚀', scrollY: 0 },
  { id: 'degirmen', label: 'Değirmen', emoji: '🌾', scrollY: 530 },
  { id: 'bahce', label: 'Bahçe', emoji: '🌻', scrollY: 960 },
  { id: 'zirve', label: 'Zirve', emoji: '✨', scrollY: 1410 },
];

const MAP_WIDTH = 380;
const MAP_HEIGHT = 1950;

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildSmoothPath(nodes) {
  if (!nodes.length) return '';
  let d = `M ${nodes[0].x} ${nodes[0].y - 36} L ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const p1 = nodes[i];
    const p2 = nodes[i + 1];
    const midY = (p1.y + p2.y) / 2;
    d += ` C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function RocketCraterSvg() {
  return (
    <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-md">
      <ellipse cx="100" cy="84" rx="56" ry="22" fill="#d97706" />
      <ellipse cx="100" cy="82" rx="48" ry="16" fill="#92400e" />
      <ellipse cx="100" cy="84" rx="38" ry="11" fill="#78350f" />
      <circle cx="48" cy="34" r="14" fill="#f8fafc" opacity="0.92" />
      <circle cx="62" cy="44" r="12" fill="#f1f5f9" opacity="0.95" />
      <circle cx="36" cy="24" r="9" fill="#ffffff" opacity="0.85" />
      <g transform="translate(96, 62) rotate(36)">
        <path d="M -26 14 L -38 26 L -14 22 Z" fill="#ef4444" />
        <path d="M 26 14 L 38 26 L 14 22 Z" fill="#ef4444" />
        <ellipse cx="0" cy="0" rx="22" ry="38" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        <path d="M -18 -20 Q 0 -46 18 -20 Z" fill="#ef4444" />
        <rect x="-21" y="12" width="42" height="8" rx="3" fill="#ef4444" />
        <circle cx="0" cy="-2" r="11" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
        <circle cx="-3" cy="-5" r="3.5" fill="#bae6fd" />
      </g>
    </svg>
  );
}

function WindmillSvg() {
  return (
    <svg viewBox="0 0 130 150" className="w-32 h-36 drop-shadow-md">
      <ellipse cx="65" cy="136" rx="44" ry="10" fill="#4d7c0f" opacity="0.35" />
      <path d="M 42 134 L 50 56 L 80 56 L 88 134 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
      <path d="M 46 56 Q 65 28 84 56 Z" fill="#ef4444" />
      <path d="M 56 134 L 56 112 Q 65 104 74 112 L 74 134 Z" fill="#92400e" />
      <circle cx="65" cy="84" r="7" fill="#38bdf8" stroke="#b45309" strokeWidth="2" />
      <g transform="translate(65, 56) rotate(24)">
        <rect x="-4" y="-44" width="8" height="88" rx="3" fill="#b45309" />
        <rect x="-44" y="-4" width="88" height="8" rx="3" fill="#b45309" />
        <rect x="4" y="-42" width="12" height="32" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
        <rect x="-16" y="10" width="12" height="32" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
        <rect x="10" y="4" width="32" height="12" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
        <rect x="-42" y="-16" width="32" height="12" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
        <circle cx="0" cy="0" r="7" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
      </g>
    </svg>
  );
}

function TreeSvg({ hasApples = false }) {
  return (
    <svg viewBox="0 0 90 100" className="w-20 h-22 drop-shadow-sm">
      <ellipse cx="45" cy="90" rx="22" ry="6" fill="#3f6212" opacity="0.3" />
      <rect x="38" y="58" width="14" height="32" rx="5" fill="#92400e" />
      <circle cx="45" cy="36" r="24" fill="#16a34a" />
      <circle cx="29" cy="46" r="18" fill="#22c55e" />
      <circle cx="61" cy="46" r="18" fill="#15803d" />
      <circle cx="45" cy="42" r="18" fill="#22c55e" />
      {hasApples && (
        <>
          <circle cx="34" cy="34" r="4.5" fill="#ef4444" />
          <circle cx="56" cy="40" r="4.5" fill="#ef4444" />
          <circle cx="44" cy="52" r="4.5" fill="#ef4444" />
        </>
      )}
    </svg>
  );
}

function PineTreeSvg() {
  return (
    <svg viewBox="0 0 80 105" className="w-18 h-24 drop-shadow-sm">
      <ellipse cx="40" cy="96" rx="22" ry="6" fill="#3f6212" opacity="0.3" />
      <rect x="34" y="76" width="12" height="20" rx="3" fill="#78350f" />
      <polygon points="40,12 14,50 66,50" fill="#15803d" />
      <polygon points="40,30 10,68 70,68" fill="#16a34a" />
      <polygon points="40,48 8,82 72,82" fill="#15803d" />
    </svg>
  );
}

function FenceSunflowersSvg() {
  return (
    <svg viewBox="0 0 130 85" className="w-30 h-20 drop-shadow-sm">
      {[24, 52, 80, 106].map((cx) => (
        <g key={cx}>
          <rect x={cx - 2} y="30" width="4" height="36" fill="#15803d" />
          <circle cx={cx} cy="24" r="11" fill="#facc15" />
          <circle cx={cx} cy="24" r="6" fill="#78350f" />
        </g>
      ))}
      <rect x="8" y="48" width="114" height="7" rx="3" fill="#b45309" />
      <rect x="8" y="64" width="114" height="7" rx="3" fill="#b45309" />
      {[16, 40, 64, 88, 112].map((x) => (
        <path
          key={x}
          d={`M ${x - 6} 78 L ${x - 6} 44 L ${x} 38 L ${x + 6} 44 L ${x + 6} 78 Z`}
          fill="#d97706"
          stroke="#92400e"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export function AdventureMap({
  profile,
  onStartNode,
  onClaimEgg,
  onClaimDailyGift,
  onEquipAvatar,
  onStartMistakeReview,
}) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeReveal, setActiveReveal] = useState(null);
  const mapScrollRef = useRef(null);
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, Boolean(selectedNode));
  useEscapeKey(() => setSelectedNode(null), Boolean(selectedNode));

  const currentStep = profile.adventureStep || 1;
  const completedSteps = Math.min(ADVENTURE_NODES.length, Math.max(0, currentStep - 1));
  const stepStars = profile.adventureStars || {};
  const claimedSteps = Array.isArray(profile.adventureClaimedSteps)
    ? profile.adventureClaimedSteps
    : [];
  const mistakesCount = profile.mistakes?.length || 0;

  const isAllFinished = currentStep > ADVENTURE_NODES.length;
  const activeStepNumber = Math.min(currentStep, ADVENTURE_NODES.length);
  const activeNode =
    ADVENTURE_NODES.find((n) => n.step === activeStepNumber) || ADVENTURE_NODES[0];
  const activeIsReward = activeNode.type === 'egg' || activeNode.type === 'chest';

  // Geriye dönük açılmamış sandık varsa yakala
  const unclaimedPastReward = ADVENTURE_NODES.find(
    (n) =>
      (n.type === 'egg' || n.type === 'chest') &&
      n.step < currentStep &&
      !claimedSteps.includes(n.step)
  );

  // Sonraki sandığa kaç durak kaldığını hesapla
  const nextChestNode = ADVENTURE_NODES.find(
    (n) =>
      (n.type === 'egg' || n.type === 'chest' || n.isFinal) &&
      n.step >= currentStep &&
      !claimedSteps.includes(n.step)
  );
  const stepsToNextChest = nextChestNode ? nextChestNode.step - currentStep : null;

  const today = getTodayKey();
  const dailyState =
    profile.adventureDaily?.date === today
      ? profile.adventureDaily
      : { date: today, count: 0, giftClaimed: false };
  const dailyDone = Math.min(3, dailyState.count || 0);
  const canClaimDailyGift = dailyDone >= 3 && !dailyState.giftClaimed;

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weeklyHistory = (profile.adventureHistory || []).filter((attempt) =>
    attempt.date && new Date(attempt.date) >= weekStart
  );
  const weeklyGoal = 3;
  const weeklyProgress = Math.min(weeklyGoal, weeklyHistory.length);

  const pathData = buildSmoothPath(ADVENTURE_NODES);

  const scrollToStep = (stepNum, behavior = 'smooth') => {
    const container = mapScrollRef.current;
    if (!container) return;
    const node = ADVENTURE_NODES.find((n) => n.step === stepNum) || ADVENTURE_NODES[0];
    const targetTop = Math.max(0, node.y - container.clientHeight / 2);
    container.scrollTo({ top: targetTop, behavior });
  };

  const scrollToY = (yPos) => {
    const container = mapScrollRef.current;
    if (!container) return;
    container.scrollTo({ top: yPos, behavior: 'smooth' });
  };

  // Harita açıldığında veya durak ilerlediğinde aktif durağa otomatik odaklan
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToStep(activeStepNumber, 'auto');
    }, 60);
    return () => clearTimeout(timer);
  }, [activeStepNumber]);

  const handleNodeTap = (node) => {
    const isUnlocked = node.step <= currentStep;
    if (!isUnlocked) return;

    if (node.type === 'egg' || node.type === 'chest') {
      const reward = getRewardForStep(profile, node.step);
      const alreadyOpened = claimedSteps.includes(node.step);
      setActiveReveal({
        kind: 'node',
        node,
        reward,
        alreadyOpened,
      });
      return;
    }

    setSelectedNode(node);
  };

  const handlePrimaryContinue = () => {
    if (activeIsReward) {
      handleNodeTap(activeNode);
    } else {
      onStartNode(activeNode);
    }
  };

  const handleDailyGiftClick = () => {
    if (!canClaimDailyGift) return;
    const hasDailyAvatar = (profile.unlockedAvatars || []).includes(DAILY_GIFT_AVATAR.emoji);
    setActiveReveal({
      kind: 'daily',
      alreadyOpened: false,
      reward: {
        boxType: 'gift',
        boxTitle: 'Günlük Hediye Kutusu',
        stars: 50,
        avatar: hasDailyAvatar ? null : DAILY_GIFT_AVATAR,
        coupon: null,
      },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* ================================================= */}
      {/* SOL SÜTUN: KOKPİT KONTROL PANELİ                  */}
      {/* ================================================= */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="bg-white rounded-3xl p-4 border-2 border-violet-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center text-xl">
            📅
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-slate-900">Haftalık Macera</h3>
              <span className="text-xs font-black text-violet-700">
                {weeklyProgress}/{weeklyGoal} görev
              </span>
            </div>
            <div className="h-2.5 mt-2 bg-violet-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-600 rounded-full"
                style={{ width: `${Math.round((weeklyProgress / weeklyGoal) * 100)}%` }}
              />
            </div>
          </div>
        </div>
        {/* 1. SIRADAKİ GÖREV / TEK TIKLA DEVAM ET KARTI */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border-2 border-lime-300 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800 text-xs font-extrabold">
                {isAllFinished
                  ? '🏆 Tüm Duraklar Tamamlandı'
                  : `🚀 ${activeNode.zone} • Durak ${activeNode.step}`}
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                {isAllFinished ? 'Macera Şampiyonu!' : activeNode.title}
              </h2>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-black shrink-0">
              {completedSteps} / {ADVENTURE_NODES.length}
            </div>
          </div>

          {!isAllFinished ? (
            <>
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex items-center justify-between text-xs sm:text-sm text-slate-700">
                {activeIsReward ? (
                  <>
                    <span className="font-bold text-amber-800">
                      🎁 Bu durakta sürpriz ödül seni bekliyor!
                    </span>
                    <strong className="text-amber-600 shrink-0">{activeNode.tag}</strong>
                  </>
                ) : (
                  <>
                    <span>
                      <strong>Karma görev • Sv.{activeNode.level}</strong> • {activeNode.questionCount} soru
                    </span>
                    <strong className="text-amber-600 shrink-0">
                      {activeNode.isFinal ? '🎁 Final Sandığı' : `+${activeNode.bonusStars} ⭐`}
                    </strong>
                  </>
                )}
              </div>

              <button
                onClick={handlePrimaryContinue}
                className={`w-full py-3.5 rounded-2xl text-white font-black text-base shadow-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                  activeIsReward
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                    : 'bg-lime-600 hover:bg-lime-700'
                }`}
              >
                {activeIsReward ? (
                  <>
                    <Gift size={19} /> Durak {activeNode.step} Sandığını Aç!
                  </>
                ) : (
                  <>
                    <Play size={18} className="fill-white" /> Durak {activeNode.step}&apos;e Devam Et
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              onClick={() => onStartNode(ADVENTURE_NODES[ADVENTURE_NODES.length - 1])}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trophy size={18} /> Büyük Finali Tekrar Oyna
            </button>
          )}

          {/* Sonraki Sandık Sayacı */}
          {stepsToNextChest !== null && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              <span>
                {stepsToNextChest === 0
                  ? `✨ ${nextChestNode.title} hemen şimdi açılabilir!`
                  : stepsToNextChest === 1
                  ? `🎁 Bir sonraki durakta ${nextChestNode.title} var!`
                  : `🎁 ${nextChestNode.title} için ${stepsToNextChest} durak kaldı`}
              </span>
              <span className="shrink-0 font-black text-amber-700">
                {claimedSteps.length}/4
              </span>
            </div>
          )}

          {/* Geriye dönük açılmamış sandık uyarısı */}
          {unclaimedPastReward && (
            <button
              onClick={() => handleNodeTap(unclaimedPastReward)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-orange-100 hover:bg-orange-200/80 border border-orange-300 text-orange-900 font-extrabold text-xs flex items-center justify-between cursor-pointer"
            >
              <span>🎁 Durak {unclaimedPastReward.step} sandığını henüz açmadın!</span>
              <span className="underline">Hemen Aç →</span>
            </button>
          )}
        </div>

        {/* 2. GÜNLÜK MACERA HEDEFİ (0/3) */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-2xl flex items-center justify-center shrink-0">
              🧑‍🚀
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1">
                  <Sparkles size={15} className="text-amber-500" /> Günlük Hedef
                </span>
                <span className="text-xs font-black text-lime-700 bg-lime-100 px-2 py-0.5 rounded-full">
                  {dailyDone} / 3
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      slot <= dailyDone ? 'bg-lime-500' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>

              <p className="text-[11px] text-slate-500 font-medium mt-1">
                {dailyState.giftClaimed
                  ? '🎉 Bugünkü sürpriz hediyeni aldın!'
                  : canClaimDailyGift
                  ? '🎁 Hediye kutusuna dokun!'
                  : `${3 - dailyDone} etkinlik daha bitir, hediyeni aç.`}
              </p>
            </div>
          </div>

          <button
            onClick={handleDailyGiftClick}
            disabled={!canClaimDailyGift}
            className={`w-13 h-13 rounded-2xl flex flex-col items-center justify-center shrink-0 border-2 transition ${
              canClaimDailyGift
                ? 'bg-amber-400 border-amber-500 text-white shadow-md animate-bounce cursor-pointer'
                : dailyState.giftClaimed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                : 'bg-amber-50 border-amber-200 text-amber-500 opacity-80'
            }`}
            title="Günlük Hediye"
          >
            <Gift size={20} />
            <span className="text-[10px] font-black mt-0.5">
              {dailyState.giftClaimed ? 'Alındı' : 'Hediye'}
            </span>
          </button>
        </div>

        {/* 3. HATA KUTUSU MİNİ KARTI (VARSA GÖSTERİLİR) */}
        {mistakesCount > 0 && onStartMistakeReview && (
          <button
            onClick={onStartMistakeReview}
            className="w-full bg-rose-50 hover:bg-rose-100/80 border-2 border-rose-200 rounded-3xl p-3.5 px-4 flex items-center justify-between gap-3 transition text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                <RotateCcw size={18} />
              </div>
              <div>
                <div className="font-extrabold text-rose-950 text-sm">
                  Hata Kutusu ({mistakesCount} Soru)
                </div>
                <div className="text-xs text-rose-700">
                  Yanlışlarını düzeltip +10 ⭐ kazan!
                </div>
              </div>
            </div>
            <ArrowRight size={18} className="text-rose-600 shrink-0" />
          </button>
        )}
      </div>

      {/* ================================================= */}
      {/* SAĞ SÜTUN: BÖLGE ŞERİDİ + KAYDIRILABİLİR HARİTA   */}
      {/* ================================================= */}
      <div className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Bölge Hızlı Geçiş Şeridi */}
        <div className="px-3 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            {MAP_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => scrollToY(z.scrollY)}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-lime-50 border border-slate-200 hover:border-lime-300 text-slate-700 font-extrabold text-xs flex items-center gap-1 transition cursor-pointer"
              >
                <span>{z.emoji}</span>
                <span>{z.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToStep(activeStepNumber, 'smooth')}
            className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center gap-1 transition cursor-pointer shrink-0"
            title="Aktif durağa odaklan"
          >
            <Target size={13} /> Durak {activeStepNumber}
          </button>
        </div>

        {/* Kendi İçinde Kaydırılabilir Harita Penceresi */}
        <div
          ref={mapScrollRef}
          className="relative h-[450px] sm:h-[500px] xl:h-[560px] overflow-y-auto bg-gradient-to-b from-lime-400 via-[#84d936] to-emerald-500 shadow-inner"
        >
          <div
            className="relative w-full max-w-[380px] mx-auto select-none"
            style={{ height: `${MAP_HEIGHT}px` }}
          >
            {/* Bölge Etiketleri */}
            <div className="absolute left-3 top-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-lime-800 font-black text-xs shadow-xs">
              🚀 1. Bölge: Roket Vadisi
            </div>
            <div className="absolute right-3 top-[555px] px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-amber-800 font-black text-xs shadow-xs">
              🌾 2. Bölge: Yel Değirmeni
            </div>
            <div className="absolute left-3 top-[995px] px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-orange-800 font-black text-xs shadow-xs">
              🌻 3. Bölge: Ayçiçeği Bahçesi
            </div>
            <div className="absolute right-3 top-[1430px] px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-emerald-900 font-black text-xs shadow-xs">
              ✨ 4. Bölge: Yıldız Zirvesi
            </div>

            {/* Dekorlar */}
            <div className="absolute left-1/2 top-[48px] -translate-x-1/2 pointer-events-none">
              <RocketCraterSvg />
            </div>
            <div className="absolute left-2 top-[160px] pointer-events-none">
              <TreeSvg />
            </div>
            <div className="absolute right-2 top-[290px] pointer-events-none">
              <TreeSvg hasApples />
            </div>
            <div className="absolute right-5 top-[435px] text-3xl pointer-events-none">🍄</div>
            <div className="absolute left-4 top-[470px] text-2xl pointer-events-none">🌼</div>
            <div className="absolute left-1 top-[615px] pointer-events-none">
              <WindmillSvg />
            </div>
            <div className="absolute right-4 top-[820px] pointer-events-none">
              <TreeSvg />
            </div>
            <div className="absolute right-2 top-[945px] pointer-events-none">
              <FenceSunflowersSvg />
            </div>
            <div className="absolute left-3 top-[1170px] pointer-events-none">
              <PineTreeSvg />
            </div>
            <div className="absolute left-4 top-[1335px] text-3xl pointer-events-none">🍄</div>
            <div className="absolute right-3 top-[1545px] pointer-events-none">
              <TreeSvg hasApples />
            </div>
            <div className="absolute left-4 top-[1740px] pointer-events-none">
              <PineTreeSvg />
            </div>
            <div className="absolute right-5 top-[1770px] text-4xl pointer-events-none">🏆</div>

            {/* Kıvrımlı SVG Yol */}
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <path
                d={pathData}
                fill="none"
                stroke="#65a30d"
                strokeWidth="36"
                strokeLinecap="round"
                opacity="0.35"
                transform="translate(0, 5)"
              />
              <path
                d={pathData}
                fill="none"
                stroke="#fef3c7"
                strokeWidth="28"
                strokeLinecap="round"
              />
              <path
                d={pathData}
                fill="none"
                stroke="#fde68a"
                strokeWidth="6"
                strokeDasharray="10 12"
                strokeLinecap="round"
              />
            </svg>

            {/* 16 Durak Düğmesi */}
            {ADVENTURE_NODES.map((node) => {
              const isCompleted = node.step < currentStep;
              const isCurrent = node.step === currentStep;
              const isLocked = node.step > currentStep;
              const isReward = node.type === 'egg' || node.type === 'chest';
              const isUnclaimedReward =
                isReward && !isLocked && !claimedSteps.includes(node.step);
              const earnedStars = stepStars[node.step] || 0;

              return (
                <div
                  key={node.step}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{
                    left: `${(node.x / MAP_WIDTH) * 100}%`,
                    top: `${node.y}px`,
                  }}
                >
                  {(isCurrent || isUnclaimedReward) && (
                    <div className="mb-1 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-black shadow-md animate-bounce whitespace-nowrap">
                      {isReward ? 'Sandığı Aç!' : 'Buradasın!'}
                    </div>
                  )}

                  <button
                    onClick={() => handleNodeTap(node)}
                    disabled={isLocked}
                    className={`relative flex items-center justify-center transition-transform ${
                      isReward ? 'w-16 h-18 rounded-[45%]' : 'w-15 h-15 rounded-full'
                    } ${
                      isCurrent || isUnclaimedReward
                        ? 'bg-white border-4 border-amber-500 text-indigo-700 shadow-lg scale-110 cursor-pointer ring-8 ring-amber-400/35'
                        : isCompleted
                        ? 'bg-emerald-500 border-4 border-white text-white shadow-md hover:scale-105 cursor-pointer'
                        : 'bg-slate-200/95 border-4 border-slate-300 text-slate-500 shadow-sm cursor-not-allowed'
                    }`}
                  >
                    {isReward ? (
                      <div className="flex flex-col items-center">
                        <span className={`text-2xl ${isLocked ? 'grayscale opacity-70' : ''}`}>
                          {node.type === 'egg'
                            ? claimedSteps.includes(node.step)
                              ? '🐣'
                              : '🥚'
                            : claimedSteps.includes(node.step)
                            ? '🏆'
                            : '🎁'}
                        </span>
                        {isLocked && <Lock size={12} className="text-slate-600 -mt-1" />}
                      </div>
                    ) : isLocked ? (
                      <Lock size={20} />
                    ) : isCompleted ? (
                      <div className="flex flex-col items-center leading-none">
                        <Check size={20} strokeWidth={3} />
                        <span className="text-[11px] font-black">{node.step}</span>
                      </div>
                    ) : node.isFinal ? (
                      <Trophy size={24} className="text-amber-500" />
                    ) : (
                      <span className="text-xl font-black">{node.step}</span>
                    )}
                  </button>

                  {/* Durak Etiketi (Başlık veya Sandık İçeriği) */}
                  <div
                    className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap shadow-xs ${
                      node.tag
                        ? 'bg-amber-900/85 text-amber-100'
                        : isCurrent
                        ? 'bg-indigo-700 text-white'
                        : 'bg-white/90 text-slate-700'
                    }`}
                  >
                    {node.tag ? node.tag : `${node.title} • Sv.${node.level}`}
                  </div>

                  {!isReward && isCompleted && (
                    <div className="mt-0.5 flex items-center gap-0.5 bg-white/90 px-1.5 py-0.5 rounded-full shadow-xs">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={10}
                          className={
                            s <= earnedStars
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Durak Görev Onay Penceresi */}
      {selectedNode && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="adventure-node-title" className="bg-white w-full max-w-sm rounded-3xl shadow-xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800 text-xs font-extrabold mb-1">
                  {selectedNode.zone} • Durak {selectedNode.step}
                </span>
                <h3 id="adventure-node-title" className="text-xl font-extrabold text-slate-900">{selectedNode.title}</h3>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                aria-label="Durak penceresini kapat"
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 space-y-1.5 text-sm text-slate-700 border border-slate-200">
              <div className="flex justify-between">
                <span>Görev Türü:</span>
                <strong>Karma Test (Seviye {selectedNode.level})</strong>
              </div>
              <div className="flex justify-between">
                <span>Soru Sayısı:</span>
                <strong>{selectedNode.questionCount} soru</strong>
              </div>
              <div className="flex justify-between">
                <span>Geçme Hedefi:</span>
                <strong>En az {selectedNode.minCorrect} doğru</strong>
              </div>
              <div className="flex justify-between">
                <span>Tamamlama Ödülü:</span>
                <strong className="text-amber-600">
                  {selectedNode.isFinal ? '🎁 Büyük Final Sandığı!' : `+${selectedNode.bonusStars} ⭐`}
                </strong>
              </div>
            </div>

            <button
              onClick={() => {
                const target = selectedNode;
                setSelectedNode(null);
                onStartNode(target);
              }}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play size={18} className="fill-white" /> Görevi Başlat
            </button>
          </div>
        </div>
      )}

      {/* Animasyonlu Sandık / Yumurta Açılış Penceresi */}
      {activeReveal && (
        <ChestRevealModal
          reward={activeReveal.reward}
          currentAvatar={profile.avatar}
          alreadyOpened={activeReveal.alreadyOpened}
          onReveal={() => {
            if (activeReveal.kind === 'node') {
              onClaimEgg(activeReveal.node);
            } else if (activeReveal.kind === 'daily') {
              onClaimDailyGift();
            }
          }}
          onEquipAvatar={onEquipAvatar}
          onClose={() => setActiveReveal(null)}
          soundEnabled={profile.voiceEnabled !== false}
        />
      )}
    </div>
  );
}