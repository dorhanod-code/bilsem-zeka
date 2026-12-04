export const STARTER_AVATARS = [
  { emoji: '🐱', name: 'Bilsem Kedisi' },
  { emoji: '🦊', name: 'Tilki' },
  { emoji: '🦉', name: 'Baykuş' },
  { emoji: '🦁', name: 'Aslan' },
  { emoji: '🐼', name: 'Panda' },
  { emoji: '🚀', name: 'Roket' },
  { emoji: '🦄', name: 'Tekboynuz' },
];

export const SECRET_AVATARS = [
  {
    id: 'dragon',
    emoji: '🐉',
    name: 'Zeka Ejderhası',
    source: '5. Durak Sürpriz Yumurtası',
    step: 5,
  },
  {
    id: 'robot',
    emoji: '🤖',
    name: 'Mantık Robotu',
    source: '10. Durak Hazine Sandığı',
    step: 10,
  },
  {
    id: 'dino',
    emoji: '🦖',
    name: 'Keşif Dinozoru',
    source: '14. Durak Altın Yumurtası',
    step: 14,
  },
  {
    id: 'astronaut',
    emoji: '🧑‍🚀',
    name: 'Yıldız Kaptanı',
    source: '16. Durak Büyük Final',
    step: 16,
  },
  {
    id: 'tiger',
    emoji: '🐯',
    name: 'Şampiyon Kaplan',
    source: 'Günlük 3/3 Macera Hediyesi',
    dailyBonus: true,
  },
];

export const DAILY_GIFT_AVATAR = SECRET_AVATARS.find((a) => a.dailyBonus);

export const COUPON_EMOJIS = ['🎬', '🍦', '🎮', '🍕', '🚲', '🎁'];

export const DEFAULT_COUPON_TEMPLATES = {
  10: {
    step: 10,
    emoji: '🎬',
    title: 'Akşam Film / Çizgi Film Seçimi',
    desc: '10. Durak Hazine Sandığı ödülü! Bu akşam ne izleneceğine sen karar veriyorsun.',
  },
  16: {
    step: 16,
    emoji: '🍦',
    title: 'Büyük Final Sürpriz Ödülü',
    desc: '16. Durak Büyük Final şampiyonu! Birlikte özel tatlı veya favori etkinlik hakkı.',
  },
};

export function getCouponTemplate(profile, step) {
  const base = DEFAULT_COUPON_TEMPLATES[step];
  if (!base) return null;
  const custom = profile?.customCoupons?.[step];
  return {
    ...base,
    emoji: custom?.emoji || base.emoji,
    title: custom?.title?.trim() || base.title,
    desc: custom?.desc?.trim() || base.desc,
  };
}

export function getRewardForStep(profile, step) {
  const avatar = SECRET_AVATARS.find((a) => a.step === step) || null;
  const coupon = getCouponTemplate(profile, step);

  if (step === 5) {
    return {
      step: 5,
      boxType: 'egg',
      boxTitle: 'Sürpriz Yumurta',
      stars: 40,
      avatar,
      coupon: null,
    };
  }
  if (step === 10) {
    return {
      step: 10,
      boxType: 'chest',
      boxTitle: 'Hazine Sandığı',
      stars: 50,
      avatar,
      coupon,
    };
  }
  if (step === 14) {
    return {
      step: 14,
      boxType: 'egg',
      boxTitle: 'Altın Yumurta',
      stars: 60,
      avatar,
      coupon: null,
    };
  }
  if (step === 16) {
    return {
      step: 16,
      boxType: 'chest',
      boxTitle: 'Büyük Final Sandığı',
      stars: 100,
      avatar,
      coupon,
    };
  }

  return {
    step,
    boxType: 'chest',
    boxTitle: 'Sürpriz Sandık',
    stars: 30,
    avatar: null,
    coupon: null,
  };
}