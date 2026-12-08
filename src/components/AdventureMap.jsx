import { useEffect, useRef, useState } from 'react';
import {
  Star,
  Lock,
  Play,
  Gift,
  Sparkles,
  Check,
  Compass,
  Crown,
  Wrench,
  Trophy,
  Rocket,
} from 'lucide-react';
import {
  ADVENTURE_ZONES,
  ADVENTURE_NODES,
  ENDLESS_GALAXY_NODE,
  WEEKLY_CHEST_REWARD,
  computeAdventureMastery,
  getWeeklyChestState,
  getZoneForNode,
} from '../config/adventureConfig';
import { DAILY_GIFT_AVATAR, getRewardForStep } from '../config/rewards';
import { ChestRevealModal } from './ChestRevealModal';
import { AnimatedAvatar } from './AnimatedAvatar';

export { ADVENTURE_NODES };

const MAP_HEIGHT = 2120;
const MAP_WIDTH = 800;

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildSmoothPath(points) {
  if (!points || points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
  }
  return d;
}

const GALAXY_STARS = [
  { x: 64, y: 1735, r: 2.6, delay: '0s' },
  { x: 158, y: 1715, r: 2.0, delay: '0.6s' },
  { x: 292, y: 1738, r: 2.8, delay: '1.1s' },
  { x: 545, y: 1720, r: 2.2, delay: '0.3s' },
  { x: 718, y: 1742, r: 2.8, delay: '1.4s' },
  { x: 92, y: 1850, r: 2.3, delay: '0.9s' },
  { x: 218, y: 1825, r: 1.9, delay: '1.8s' },
  { x: 642, y: 1855, r: 2.6, delay: '0.5s' },
  { x: 745, y: 1925, r: 2.1, delay: '1.2s' },
  { x: 124, y: 1995, r: 2.7, delay: '0.4s' },
  { x: 248, y: 2045, r: 2.2, delay: '1.6s' },
  { x: 612, y: 2025, r: 2.5, delay: '0.8s' },
  { x: 706, y: 2065, r: 2.0, delay: '1.3s' },
];

export function AdventureMap({
  profile,
  onStartNode,
  onClaimEgg,
  onClaimDailyGift,
  onClaimWeeklyGift,
  onEquipAvatar,
  onStartMistakeReview,
}) {
  const scrollRef = useRef(null);
  const [activeChestModal, setActiveChestModal] = useState(null);
  const [manualZone, setManualZone] = useState(null);
  const [lockedNotice, setLockedNotice] = useState(null);

  const unlockedStep = profile.adventureStep || 1;
  const starsMap = profile.adventureStars || {};
  const claimedSteps = Array.isArray(profile.adventureClaimedSteps)
    ? profile.adventureClaimedSteps
    : [];

  const mastery = computeAdventureMastery(profile);
  const weeklyState = getWeeklyChestState(profile);

  const today = getTodayKey();
  const dailyData =
    profile.adventureDaily?.date === today
      ? profile.adventureDaily
      : { date: today, count: 0, giftClaimed: false };
  const dailyProgress = Math.min(3, dailyData.count || 0);
  const canClaimDaily = dailyProgress >= 3 && !dailyData.giftClaimed;

  const activeNode =
    ADVENTURE_NODES.find((n) => n.step === Math.min(unlockedStep, 16)) || ADVENTURE_NODES[0];
  const activeZone = getZoneForNode(activeNode);

  const completedCount = Math.min(unlockedStep - 1, 16);
  const pct = Math.round((completedCount / 16) * 100);
  const mistakesCount = Array.isArray(profile.mistakes) ? profile.mistakes.length : 0;

  const activeZoneId =
    manualZone?.step === activeNode.step ? manualZone.id : activeZone.id;

  // İlk açılışta haritayı öğrencinin bulunduğu durağa yumuşakça kaydır
  useEffect(() => {
    if (!scrollRef.current) return;
    const targetScroll = Math.max(0, activeNode.y - 210);
    scrollRef.current.scrollTo({ top: targetScroll, behavior: 'smooth' });
  }, [activeNode.step, activeNode.y]);

  // Tüm yol + tamamlanan yol segmenti
  const allPoints = ADVENTURE_NODES.map((n) => ({
    x: (n.x / 100) * MAP_WIDTH,
    y: n.y,
  }));
  const fullPathD = buildSmoothPath(allPoints);
  const completedIdx = Math.min(ADVENTURE_NODES.length, Math.max(1, unlockedStep));
  const completedPathD = buildSmoothPath(allPoints.slice(0, completedIdx));

  const scrollToZone = (zone) => {
    setManualZone({ step: activeNode.step, id: zone.id });
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({ top: zone.scrollY, behavior: 'smooth' });
  };

  const handleMapScroll = () => {
    if (!scrollRef.current) return;
    const midY = scrollRef.current.scrollTop + 210;
    const found = ADVENTURE_ZONES.find((z) => midY >= z.yStart && midY < z.yEnd);
    if (found && found.id !== activeZoneId) {
      setManualZone({ step: activeNode.step, id: found.id });
    }
  };

  const handleNodeClick = (node) => {
    const isUnlocked = node.step <= unlockedStep;
    if (!isUnlocked) {
      setLockedNotice(node);
      return;
    }
    setLockedNotice(null);

    if (node.type === 'egg' || node.type === 'chest') {
      const alreadyClaimed = claimedSteps.includes(node.step);
      const reward = getRewardForStep(profile, node.step);
      setActiveChestModal({
        kind: 'step',
        node,
        reward,
        alreadyOpened: alreadyClaimed,
      });
      return;
    }

    onStartNode(node);
  };

  const handleOpenDailyGift = () => {
    if (!canClaimDaily) return;
    setActiveChestModal({
      kind: 'daily',
      alreadyOpened: false,
      reward: {
        step: 'daily',
        boxType: 'gift',
        title: 'Günlük Sürpriz Hediye',
        subtitle: 'Bugün 3 macera görevini tamamladığın için hediyen hazır!',
        stars: 50,
        avatar: DAILY_GIFT_AVATAR,
        coupon: null,
      },
    });
  };

  const handleOpenWeeklyGift = () => {
    if (!weeklyState.canClaimWeeklyChest) return;
    setActiveChestModal({
      kind: 'weekly',
      alreadyOpened: false,
      reward: WEEKLY_CHEST_REWARD,
    });
  };

  const handlePrimaryCta = () => {
    if (mastery.isSeasonComplete) {
      if (mastery.nextImprovableNode) {
        onStartNode(mastery.nextImprovableNode);
      } else {
        onStartNode(ENDLESS_GALAXY_NODE);
      }
      return;
    }
    handleNodeClick(activeNode);
  };

  return (
    <div className="space-y-4">
      {/* 1. ÜST KAHRAMAN ŞERİDİ: AKTİF DURAK + MASKOT + 3 YILDIZ USTALIĞI */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-100 to-emerald-100 border border-lime-200 flex items-center justify-center shrink-0">
              <AnimatedAvatar emoji={profile.avatar} size="sm" mood="idle" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="text-emerald-700">
                  {mastery.isSeasonComplete
                    ? '✨ Galaksi Ustası · 16 / 16 Durak'
                    : `${activeZone.emoji} ${activeZone.name} · Durak ${activeNode.step} / 16`}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-amber-600 tabular-nums">
                  ⭐ {mastery.earnedStars} / {mastery.maxStars} Ustalık Yıldızı
                </span>
              </div>
              <h2 className="font-black text-slate-900 text-lg sm:text-xl leading-tight truncate mt-0.5">
                {mastery.isSeasonComplete
                  ? mastery.isAllPerfect
                    ? 'Tüm Duraklar 3 Yıldız! Sonsuz Galaksi Açık'
                    : 'Harita Tamamlandı! Altın Yıldız Turu'
                  : activeNode.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-1 mt-0.5">
                {mastery.isSeasonComplete
                  ? mastery.nextImprovableNode
                    ? `Sıradaki 3 yıldız hedefi: Durak ${mastery.nextImprovableNode.step} · ${mastery.nextImprovableNode.title}`
                    : 'Sınırsız karma görevlerle yıldız koleksiyonunu büyüt!'
                  : activeNode.storyLine}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className={`flex-1 sm:flex-none px-5 py-3 rounded-2xl font-black text-sm text-white shadow-sm transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer ${
                mastery.isSeasonComplete
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700'
                  : activeNode.type === 'egg' || activeNode.type === 'chest'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                  : activeNode.type === 'workshop'
                  ? 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700'
                  : 'bg-gradient-to-r from-lime-600 to-emerald-600 hover:from-lime-700 hover:to-emerald-700'
              }`}
            >
              {mastery.isSeasonComplete ? (
                mastery.nextImprovableNode ? (
                  <>
                    <Trophy size={16} /> Durak {mastery.nextImprovableNode.step} · 3⭐ Yap
                  </>
                ) : (
                  <>
                    <Rocket size={16} /> Sonsuz Galaksi (+40 ⭐)
                  </>
                )
              ) : activeNode.type === 'egg' || activeNode.type === 'chest' ? (
                <>
                  <Gift size={16} /> Sandığı Aç!
                </>
              ) : (
                <>
                  <Play size={15} className="fill-white" /> Durak {activeNode.step}&apos;e Başla
                </>
              )}
            </button>

            {mastery.isSeasonComplete && mastery.nextImprovableNode && (
              <button
                type="button"
                onClick={() => onStartNode(ENDLESS_GALAXY_NODE)}
                className="px-4 py-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-extrabold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles size={15} /> Sonsuz Galaksi
              </button>
            )}
          </div>
        </div>

        {/* İlerleme + 5 Biyom Hızlı Geçiş Çubuğu */}
        <div className="space-y-2.5 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Compass size={14} className="text-emerald-600" />
              Yolculuk İlerlemesi
            </span>
            <span className="tabular-nums font-extrabold text-slate-700">
              %{pct} · {mastery.perfectStops}/{mastery.totalPlayableStops} Tam Yıldız
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-violet-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>

          <div
            className="grid grid-cols-5 gap-1.5 pt-1"
            role="tablist"
            aria-label="Macera bölgeleri"
          >
            {ADVENTURE_ZONES.map((zone) => {
              const isSelected = activeZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => scrollToZone(zone)}
                  className={`py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition cursor-pointer ${
                    isSelected
                      ? zone.pillActiveClass
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                  }`}
                >
                  <span>{zone.emoji}</span>
                  <span className="truncate">{zone.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. GÜNLÜK & HAFTALIK KÂŞİF ÖDÜLLERİ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Günlük Hediye */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                canClaimDaily
                  ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-300'
                  : dailyData.giftClaimed
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {dailyData.giftClaimed ? <Check size={20} strokeWidth={3} /> : '🎁'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-800">Günlük 3 Görev Hediyesi</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                {dailyData.giftClaimed
                  ? 'Bugünkü +50 ⭐ hediyeni aldın!'
                  : `${dailyProgress} / 3 görev · +50 ⭐ ve maskot`}
              </div>
            </div>
          </div>
          {canClaimDaily ? (
            <button
              type="button"
              onClick={handleOpenDailyGift}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shrink-0 shadow-xs cursor-pointer"
            >
              Hediyeyi Aç!
            </button>
          ) : (
            <div className="flex items-center gap-1 shrink-0">
              {[1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className={`w-2.5 h-2.5 rounded-full ${
                    dot <= dailyProgress ? 'bg-amber-400' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Haftalık Kâşif Sandığı (+75 ⭐) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                weeklyState.canClaimWeeklyChest
                  ? 'bg-violet-100 text-violet-700 ring-2 ring-violet-300'
                  : weeklyState.weeklyClaimed
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-indigo-50 text-indigo-600'
              }`}
            >
              {weeklyState.weeklyClaimed ? <Check size={20} strokeWidth={3} /> : '🧰'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-800">Haftalık Kâşif Sandığı</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                {weeklyState.weeklyClaimed
                  ? 'Bu haftanın +75 ⭐ sandığı açıldı!'
                  : `${Math.min(weeklyState.weeklyProgress, weeklyState.weeklyGoal)} / ${weeklyState.weeklyGoal} görev · +75 ⭐ ödül`}
              </div>
            </div>
          </div>
          {weeklyState.canClaimWeeklyChest ? (
            <button
              type="button"
              onClick={handleOpenWeeklyGift}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs shrink-0 shadow-xs cursor-pointer"
            >
              Sandığı Aç!
            </button>
          ) : (
            <div className="flex items-center gap-1 shrink-0">
              {[1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className={`w-2.5 h-2.5 rounded-full ${
                    dot <= weeklyState.weeklyProgress ? 'bg-violet-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* HATA KUTUSU HIZLI TEKRAR ŞERİDİ */}
      {mistakesCount > 0 && typeof onStartMistakeReview === 'function' && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-amber-950">
            🧠 Hata Kutunda <span className="tabular-nums font-black">{mistakesCount}</span> soru bekliyor. Tekrar edip +15 ⭐ kazanabilirsin!
          </div>
          <button
            type="button"
            onClick={onStartMistakeReview}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shrink-0 cursor-pointer"
          >
            Tekrar Et
          </button>
        </div>
      )}

      {/* KİLİTLİ DURAK BİLGİSİ */}
      {lockedNotice && (
        <div className="bg-slate-900 text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
          <span>
            🔒 <strong>Durak {lockedNotice.step} ({lockedNotice.title})</strong> açılması için önce{' '}
            <strong>Durak {unlockedStep}</strong> görevini tamamla.
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            className="text-slate-300 hover:text-white font-black px-2 cursor-pointer"
          >
            Tamam
          </button>
        </div>
      )}

      {/* 3. YAŞAYAN 5 BİYOMLU HARİTA TUVALİ (TAM GENİŞLİK) */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-slate-200/90 shadow-md bg-sky-100">
        <div
          ref={scrollRef}
          onScroll={handleMapScroll}
          className="relative h-[560px] sm:h-[620px] overflow-y-auto scroll-smooth custom-scrollbar"
        >
          <div
            className="relative w-full"
            style={{ height: `${MAP_HEIGHT}px` }}
          >
            {/* 5 BİYOM ARKA PLAN VE ANİMASYONLU MANZARA SVG */}
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                {/* 5 Biyom Kusursuz Dikey Geçişi */}
                <linearGradient id="biomeWorldGrad" x1="0" y1="0" x2="0" y2="1">
                  {/* Roket Vadisi (0..23%) */}
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="17%" stopColor="#a7f3d0" />
                  {/* Yel Değirmeni (23..42%) */}
                  <stop offset="24%" stopColor="#d9f99d" />
                  <stop offset="39%" stopColor="#fde68a" />
                  {/* Ayçiçeği Bahçesi (42..60%) */}
                  <stop offset="45%" stopColor="#fef08a" />
                  <stop offset="58%" stopColor="#bef264" />
                  {/* Çam Ormanı (60..79%) */}
                  <stop offset="63%" stopColor="#6ee7b7" />
                  <stop offset="76%" stopColor="#115e59" />
                  {/* Yıldız Zirvesi (79..100%) */}
                  <stop offset="81%" stopColor="#2e1065" />
                  <stop offset="100%" stopColor="#0f0a34" />
                </linearGradient>

                <linearGradient id="completedPathGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#facc15" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#biomeWorldGrad)" />

              {/* === BİYOM 1: ROKET VADİSİ (y 0..485) === */}
              <g className="cloud-drift" opacity="0.88">
                <ellipse cx="135" cy="58" rx="46" ry="16" fill="#ffffff" />
                <ellipse cx="164" cy="52" rx="30" ry="13" fill="#ffffff" />
                <ellipse cx="645" cy="74" rx="50" ry="17" fill="#ffffff" />
                <ellipse cx="678" cy="67" rx="32" ry="13" fill="#ffffff" />
              </g>
              <path
                d="M 0 265 Q 190 190 400 250 T 800 235 L 800 485 L 0 485 Z"
                fill="#86efac"
                opacity="0.5"
              />
              {/* Fırlatma rampası & Roket (sağ kenar) */}
              <g transform="translate(690, 145) scale(1.25)">
                <rect x="-16" y="42" width="32" height="6" rx="3" fill="#64748b" />
                <path d="M 0 0 C 12 12 12 30 8 42 L -8 42 C -12 30 -12 12 0 0 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
                <path d="M 0 0 C 6 6 8 12 8 15 L -8 15 C -8 12 -6 6 0 0 Z" fill="#ef4444" />
                <circle cx="0" cy="24" r="5" fill="#38bdf8" stroke="#1e293b" strokeWidth="1.5" />
                <path d="M -9 30 L -17 42 L -7 40 Z" fill="#f97316" />
                <path d="M 9 30 L 17 42 L 7 40 Z" fill="#f97316" />
              </g>
              {/* Sol vadi tepesi ağaççıkları */}
              <g transform="translate(105, 315)" opacity="0.8">
                <rect x="-4" y="14" width="8" height="16" rx="2" fill="#92400e" />
                <circle cx="0" cy="4" r="20" fill="#22c55e" />
              </g>

              {/* === BİYOM 2: YEL DEĞİRMENİ (y 485..885) === */}
              <path
                d="M 0 515 Q 210 470 430 520 T 800 505 L 800 885 L 0 885 Z"
                fill="#fde047"
                opacity="0.22"
              />
              {/* Dönen Yel Değirmeni (sağ kenar) */}
              <g transform="translate(682, 650) scale(1.3)">
                <path d="M -16 48 L -10 -4 L 10 -4 L 16 48 Z" fill="#d97706" stroke="#78350f" strokeWidth="2" />
                <path d="M -13 -4 L 0 -18 L 13 -4 Z" fill="#92400e" />
                <rect x="-5" y="24" width="10" height="24" rx="4" fill="#fef3c7" />
                <g className="windmill-spin">
                  <rect x="-3" y="-36" width="6" height="72" rx="2" fill="#fffbeb" stroke="#b45309" strokeWidth="1.5" />
                  <rect x="-36" y="-3" width="72" height="6" rx="2" fill="#fffbeb" stroke="#b45309" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="5" fill="#78350f" />
                </g>
              </g>
              {/* İkinci küçük değirmen (sol alt) */}
              <g transform="translate(108, 765) scale(0.9)" opacity="0.88">
                <path d="M -14 42 L -9 -4 L 9 -4 L 14 42 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
                <path d="M -11 -4 L 0 -16 L 11 -4 Z" fill="#9a3412" />
                <g className="windmill-spin">
                  <rect x="-2.5" y="-30" width="5" height="60" rx="2" fill="#fffbeb" stroke="#b45309" strokeWidth="1.5" />
                  <rect x="-30" y="-2.5" width="60" height="5" rx="2" fill="#fffbeb" stroke="#b45309" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="4" fill="#7c2d12" />
                </g>
              </g>

              {/* === BİYOM 3: AYÇİÇEĞİ BAHÇESİ (y 885..1275) === */}
              <path
                d="M 0 910 Q 240 875 490 925 T 800 905 L 800 1275 L 0 1275 Z"
                fill="#a3e635"
                opacity="0.24"
              />
              {[
                { x: 95, y: 995, s: 1.25 },
                { x: 155, y: 1085, s: 1.0 },
                { x: 108, y: 1185, s: 1.1 },
                { x: 695, y: 1030, s: 1.25 },
                { x: 642, y: 1175, s: 1.05 },
                { x: 728, y: 1215, s: 0.9 },
              ].map((fl, idx) => (
                <g key={idx} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
                  <rect x="-2" y="6" width="4" height="30" rx="2" fill="#15803d" />
                  <ellipse cx="-8" cy="20" rx="7" ry="3.5" fill="#16a34a" transform="rotate(-24 -8 20)" />
                  <circle cx="0" cy="0" r="14" fill="#facc15" />
                  <circle cx="0" cy="0" r="7.5" fill="#713f12" />
                </g>
              ))}

              {/* === BİYOM 4: ÇAM ORMANI (y 1275..1685) === */}
              <path
                d="M 0 1295 Q 230 1255 470 1305 T 800 1290 L 800 1685 L 0 1685 Z"
                fill="#065f46"
                opacity="0.28"
              />
              {[
                { x: 90, y: 1385, s: 1.2 },
                { x: 145, y: 1480, s: 0.95 },
                { x: 96, y: 1595, s: 1.25 },
                { x: 690, y: 1365, s: 1.25 },
                { x: 736, y: 1470, s: 1.05 },
                { x: 675, y: 1545, s: 1.0 },
                { x: 178, y: 1630, s: 0.9 },
              ].map((tree, idx) => (
                <g key={idx} transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}>
                  <rect x="-4" y="22" width="8" height="15" rx="2" fill="#78350f" />
                  <polygon points="0,-24 -20,6 20,6" fill="#047857" />
                  <polygon points="0,-10 -24,18 24,18" fill="#065f46" />
                  <polygon points="0,2 -22,26 22,26" fill="#064e3b" />
                </g>
              ))}

              {/* === BİYOM 5: YILDIZ ZİRVESİ (y 1685..2120) === */}
              <path
                d="M 0 1705 Q 210 1665 420 1715 T 800 1695 L 800 2120 L 0 2120 Z"
                fill="#1e1b4b"
                opacity="0.54"
              />
              {GALAXY_STARS.map((st, idx) => (
                <circle
                  key={idx}
                  cx={st.x}
                  cy={st.y}
                  r={st.r}
                  fill="#fef08a"
                  className="star-twinkle"
                  style={{ animationDelay: st.delay }}
                />
              ))}
              {/* Galaksi Hilali */}
              <g transform="translate(685, 1795) scale(1.3)">
                <circle cx="0" cy="0" r="18" fill="#fde047" opacity="0.94" />
                <circle cx="7" cy="-4" r="15" fill="#1d1452" />
              </g>
              {/* Zirve Parıltısı */}
              <circle cx="400" cy="2016" r="84" fill="#8b5cf6" opacity="0.24" />

              {/* === MACERA YOLU (TAMAMLANAN PARLAK + SIRADAKİ SİSLİ) === */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(15, 23, 42, 0.2)"
                strokeWidth="24"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(255, 255, 255, 0.58)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="11 11"
              />
              {completedPathD && (
                <path
                  d={completedPathD}
                  fill="none"
                  stroke="url(#completedPathGrad)"
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>

            {/* 5 BİYOM BÖLGE BAŞLIK ETİKETLERİ (ÇAM ORMANI DAHİL!) */}
            {ADVENTURE_ZONES.map((zone) => {
              const labelY = zone.yStart + 18;
              return (
                <div
                  key={zone.id}
                  className="absolute left-4 z-10 pointer-events-none"
                  style={{ top: `${labelY}px` }}
                >
                  <div
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-black shadow-sm backdrop-blur-xs ${zone.badgeClass}`}
                  >
                    <span>{zone.emoji}</span>
                    <span>{zone.name}</span>
                  </div>
                </div>
              );
            })}

            {/* 16 DURAK DÜĞÜMLERİ + AKTİF DURAKTA YÜRÜYEN MASKOT */}
            {ADVENTURE_NODES.map((node) => {
              const isCompleted = node.step < unlockedStep;
              const isCurrent = node.step === unlockedStep;
              const isUnlocked = node.step <= unlockedStep;
              const earnedStars = starsMap[node.step] || 0;
              const isReward = node.type === 'egg' || node.type === 'chest';
              const isWorkshop = node.type === 'workshop';
              const isBoss = Boolean(node.isZoneBoss);
              const isClaimed = claimedSteps.includes(node.step);
              const isDarkZone = node.zoneId === 'star_summit' || node.zoneId === 'pine_forest';

              let nodeStyle =
                'bg-slate-200/90 border-slate-300 text-slate-500 shadow-xs';
              if (isUnlocked) {
                if (isReward) {
                  nodeStyle = isClaimed
                    ? 'bg-emerald-500 border-emerald-200 text-white shadow-md'
                    : 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-100 text-white shadow-lg ring-4 ring-amber-300/60';
                } else if (isBoss) {
                  nodeStyle = isCurrent
                    ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 border-yellow-100 text-white shadow-xl ring-4 ring-yellow-300/80 scale-105'
                    : 'bg-gradient-to-br from-violet-600 to-indigo-700 border-amber-300 text-white shadow-md';
                } else if (isWorkshop) {
                  nodeStyle = isCurrent
                    ? 'bg-gradient-to-br from-teal-400 to-cyan-600 border-white text-white shadow-xl ring-4 ring-cyan-200/80 scale-105'
                    : 'bg-teal-600 border-teal-200 text-white shadow-md';
                } else if (isCurrent) {
                  nodeStyle =
                    'bg-gradient-to-br from-lime-500 to-emerald-600 border-white text-white shadow-xl ring-4 ring-lime-200/90 scale-105';
                } else {
                  nodeStyle = 'bg-emerald-500 border-emerald-200 text-white shadow-md';
                }
              }

              // Maskotu durak kenarında taşmayacak tarafa yerleştir
              const mascotOnLeft = node.x > 55;

              return (
                <div
                  key={node.step}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center"
                  style={{ left: `${node.x}%`, top: `${node.y}px` }}
                >
                  {/* Aktif Durakta Yürüyen Öğrenci Maskotu */}
                  {isCurrent && (
                    <div
                      className={`absolute top-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1 ${
                        mascotOnLeft ? 'right-full mr-2' : 'left-full ml-2'
                      }`}
                    >
                      <div className="mascot-hop flex flex-col items-center">
                        <div className="w-12 h-12 rounded-2xl bg-white/95 border-2 border-amber-300 shadow-lg flex items-center justify-center p-0.5">
                          <AnimatedAvatar emoji={profile.avatar} size="xs" mood="idle" />
                        </div>
                        <span className="mt-0.5 px-2 py-0.5 rounded-full bg-slate-900/90 text-white text-[10px] font-black whitespace-nowrap shadow-xs">
                          Buradasın
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Bölge Finali Taç İkonu */}
                  {isBoss && (
                    <span
                      className={`mb-1 px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 shadow-xs whitespace-nowrap ${
                        isUnlocked
                          ? 'bg-amber-400 text-amber-950'
                          : 'bg-slate-800/75 text-slate-200'
                      }`}
                    >
                      <Crown size={11} /> {node.isFinal ? 'Büyük Final' : 'Bölge Finali'}
                    </span>
                  )}

                  {/* Atölye Mini Görev Rozeti */}
                  {isWorkshop && (
                    <span
                      className={`mb-1 px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 shadow-xs whitespace-nowrap ${
                        isUnlocked
                          ? 'bg-cyan-100 text-cyan-900 border border-cyan-300'
                          : 'bg-slate-800/70 text-slate-200'
                      }`}
                    >
                      <Wrench size={10} /> Atölye
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleNodeClick(node)}
                    aria-label={`Durak ${node.step}: ${node.title}`}
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 flex flex-col items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${nodeStyle}`}
                  >
                    {!isUnlocked ? (
                      <Lock size={20} />
                    ) : isReward ? (
                      <span className="text-2xl leading-none">
                        {isClaimed ? '✅' : node.type === 'egg' ? '🥚' : '🧰'}
                      </span>
                    ) : (
                      <>
                        <span className="text-lg sm:text-xl font-black leading-none tabular-nums">
                          {node.step}
                        </span>
                        {isWorkshop && (
                          <Sparkles size={11} className="mt-0.5 opacity-95" />
                        )}
                      </>
                    )}
                  </button>

                  {/* 3 Yıldız Göstergesi (Oynanabilir Duraklar) */}
                  {!isReward && (
                    <div className="flex items-center gap-0.5 mt-1 bg-slate-950/35 px-1.5 py-0.5 rounded-full backdrop-blur-[1px]">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={
                            s <= earnedStars
                              ? 'fill-amber-300 text-amber-300'
                              : 'text-white/45'
                          }
                        />
                      ))}
                    </div>
                  )}

                  {/* Durak Başlığı */}
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-lg text-[11px] font-extrabold text-center max-w-[130px] leading-tight shadow-xs ${
                      isDarkZone
                        ? 'bg-slate-950/75 text-white border border-white/15'
                        : 'bg-white/92 text-slate-900 border border-slate-200/80'
                    }`}
                  >
                    {node.title}
                  </span>

                  {/* Tamamlanan Ödül Durumu */}
                  {isReward && isUnlocked && !isClaimed && (
                    <span className="mt-0.5 text-[10px] font-black text-amber-950 bg-amber-300 px-2 py-0.5 rounded-full shadow-xs">
                      Aç! +{node.bonusStars} ⭐
                    </span>
                  )}

                  {isCompleted && !isReward && earnedStars === 3 && (
                    <span className="sr-only">Tamamlandı 3 yıldız</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SANDIK / YUMURTA / GÜNLÜK / HAFTALIK ÖDÜL AÇILIM MODALI */}
      {activeChestModal && (
        <ChestRevealModal
          reward={activeChestModal.reward}
          currentAvatar={profile.avatar}
          alreadyOpened={activeChestModal.alreadyOpened}
          soundEnabled={profile.voiceEnabled}
          onReveal={() => {
            if (activeChestModal.kind === 'step' && activeChestModal.node) {
              onClaimEgg(activeChestModal.node);
            } else if (activeChestModal.kind === 'daily') {
              onClaimDailyGift();
            } else if (activeChestModal.kind === 'weekly' && typeof onClaimWeeklyGift === 'function') {
              onClaimWeeklyGift();
            }
          }}
          onEquipAvatar={onEquipAvatar}
          onClose={() => setActiveChestModal(null)}
        />
      )}
    </div>
  );
}