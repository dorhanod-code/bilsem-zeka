// Tüm başlangıç ve gizli maskot avatarları için tek doğruluk kaynağı.
// Emoji anahtarları (ör. '🐱', '🦊') kayıtlı profiller ve Firestore ile %100 geriye uyumludur.

export const STARTER_AVATARS = [
  {
    emoji: '🐱',
    name: 'BİLSEM Kedisi',
    label: 'BİLSEM Kedisi',
    category: 'animal',
    accentBg: 'from-amber-100 via-orange-50 to-indigo-100',
    ring: 'border-amber-200',
    tagline: 'Örüntülerin en hızlı avcısı!',
    greeting:
      'Miyav! Ben BİLSEM Kedisi. Şekillerin ve örüntülerin gizli kurallarını birlikte keşfetmeye hazır mısın?',
  },
  {
    emoji: '🦊',
    name: 'Bilge Tilki',
    label: 'Bilge Tilki',
    category: 'animal',
    accentBg: 'from-orange-100 via-amber-50 to-rose-100',
    ring: 'border-orange-200',
    tagline: 'Gizli şifrelerin akıllı çözücüsü!',
    greeting:
      'Merhaba kâşif! Ben Bilge Tilki. Semboller, şifreler ve mantık bulmacaları benim işim!',
  },
  {
    emoji: '🦉',
    name: 'Kâşif Baykuş',
    label: 'Kâşif Baykuş',
    category: 'animal',
    accentBg: 'from-indigo-100 via-sky-50 to-violet-100',
    ring: 'border-indigo-200',
    tagline: 'Dikkat ve hafıza ustası!',
    greeting:
      'Hoş geldin! Ben Kâşif Baykuş. Keskin gözlerin ve güçlü hafızanla tüm görevleri başaracağız.',
  },
  {
    emoji: '🦁',
    name: 'Cesur Aslan',
    label: 'Cesur Aslan',
    category: 'animal',
    accentBg: 'from-yellow-100 via-amber-50 to-orange-100',
    ring: 'border-yellow-200',
    tagline: 'Zor sorulara cesurca yürür!',
    greeting:
      'Selam şampiyon! Ben Cesur Aslan. Her yeni seviye bizi daha da güçlendirecek, hadi başlayalım!',
  },
  {
    emoji: '🐼',
    name: 'Meraklı Panda',
    label: 'Meraklı Panda',
    category: 'animal',
    accentBg: 'from-emerald-100 via-teal-50 to-sky-100',
    ring: 'border-emerald-200',
    tagline: 'Sakin, sabırlı ve çok dikkatli!',
    greeting:
      'Merhaba arkadaşım! Ben Meraklı Panda. Sakin sakin düşünüp en doğru cevabı birlikte bulacağız.',
  },
  {
    emoji: '🐶',
    name: 'Sadık Köpek',
    label: 'Sadık Köpek',
    category: 'animal',
    accentBg: 'from-amber-100 via-yellow-50 to-teal-100',
    ring: 'border-amber-200',
    tagline: 'İpuçlarının izini süren neşeli dost!',
    greeting:
      'Hav hav! Ben Sadık Köpek. Her sorudaki gizli ipuçlarını koku alır gibi hemen bulacağız!',
  },
  {
    emoji: '🐰',
    name: 'Hızlı Tavşan',
    label: 'Hızlı Tavşan',
    category: 'animal',
    accentBg: 'from-pink-100 via-rose-50 to-amber-100',
    ring: 'border-pink-200',
    tagline: 'Zamanlı sınavların çevik yıldızı!',
    greeting:
      'Merhaba! Ben Hızlı Tavşan. Hem dikkatli hem çevik olarak bütün görevleri zıplaya zıplaya geçeceğiz!',
  },
  {
    emoji: '🐨',
    name: 'Sakin Koala',
    label: 'Sakin Koala',
    category: 'animal',
    accentBg: 'from-slate-100 via-emerald-50 to-sky-100',
    ring: 'border-emerald-200',
    tagline: 'Odaklanma ve sabır şampiyonu!',
    greeting:
      'Selam dostum! Ben Sakin Koala. Acele etmeden, derin nefes alarak her soruyu kolayca çözeceğiz.',
  },
  {
    emoji: '🐧',
    name: 'Zeki Penguen',
    label: 'Zeki Penguen',
    category: 'animal',
    accentBg: 'from-sky-100 via-blue-50 to-indigo-100',
    ring: 'border-sky-200',
    tagline: 'Sayı dizileri ve denge uzmanı!',
    greeting:
      'Merhaba kâşif! Ben Zeki Penguen. Buz gibi serin kafayla örüntüleri ve sayı dizilerini çözelim!',
  },
  {
    emoji: '🦕',
    name: 'Bilge Dinozor',
    label: 'Bilge Dinozor',
    category: 'animal',
    accentBg: 'from-lime-100 via-emerald-50 to-amber-100',
    ring: 'border-lime-200',
    tagline: 'Büyük düşünen parça-bütün kâşifi!',
    greeting:
      'Harika bir gün! Ben Bilge Dinozor. Parçaları birleştirip büyük resmi görmeye hazır mısın?',
  },
  {
    emoji: '🦄',
    name: 'Gökkuşağı',
    label: 'Gökkuşağı',
    category: 'fantasy',
    accentBg: 'from-fuchsia-100 via-pink-50 to-violet-100',
    ring: 'border-fuchsia-200',
    tagline: 'Renk, simetri ve müzik sihirbazı!',
    greeting:
      'Merhaba! Ben Gökkuşağı. Simetri aynası, melodiler ve renkli bulmacalarla çok eğleneceğiz!',
  },
  {
    emoji: '🚀',
    name: 'Yıldız Roketi',
    label: 'Yıldız Roketi',
    category: 'fantasy',
    accentBg: 'from-sky-100 via-indigo-50 to-cyan-100',
    ring: 'border-sky-200',
    tagline: '3B uzay ve küp görevlerinin kaptanı!',
    greeting:
      '3, 2, 1, kalkış! Ben Yıldız Roketi. Macera yolunda yıldızları toplamaya hazır mısın?',
  },
];

export const SECRET_AVATAR_META = {
  '🐉': {
    emoji: '🐉',
    name: 'Zeka Ejderhası',
    label: 'Zeka Ejderhası',
    accentBg: 'from-emerald-100 via-teal-50 to-amber-100',
    ring: 'border-emerald-300',
    tagline: 'Sandıktan çıkan efsanevi strateji ustası!',
    greeting: 'Merhaba kahraman! Ben Zeka Ejderhası. En zor bulmacaları bile birlikte aşacağız!',
  },
  '🤖': {
    emoji: '🤖',
    name: 'Mantık Robotu',
    label: 'Mantık Robotu',
    accentBg: 'from-cyan-100 via-sky-50 to-indigo-100',
    ring: 'border-cyan-300',
    tagline: 'Şifre ve algoritma ustası!',
    greeting: 'Bip bop! Ben Mantık Robotu. Tüm desenleri ve kuralları saniyeler içinde çözelim!',
  },
  '🦖': {
    emoji: '🦖',
    name: 'Keşif Dinozoru',
    label: 'Keşif Dinozoru',
    accentBg: 'from-orange-100 via-amber-50 to-lime-100',
    ring: 'border-orange-300',
    tagline: 'Cesur adımlarla yeni diyarlar keşfeder!',
    greeting: 'Roar! Ben Keşif Dinozoru. Macera haritasındaki tüm hazineleri bulmaya hazır mısın?',
  },
  '🧑‍🚀': {
    emoji: '🧑‍🚀',
    name: 'Yıldız Kaptanı',
    label: 'Yıldız Kaptanı',
    accentBg: 'from-indigo-100 via-violet-50 to-sky-100',
    ring: 'border-indigo-300',
    tagline: 'Galaksinin en parlak BİLSEM kaşifi!',
    greeting: 'Uzay üssünden selamlar! Ben Yıldız Kaptanı. Hedefimiz zirve ve yeni yıldızlar!',
  },
  '🐯': {
    emoji: '🐯',
    name: 'Şampiyon Kaplan',
    label: 'Şampiyon Kaplan',
    accentBg: 'from-amber-100 via-orange-50 to-yellow-100',
    ring: 'border-amber-300',
    tagline: 'Günlük hedeflerin yenilmez şampiyonu!',
    greeting: 'Selam şampiyon! Ben Şampiyon Kaplan. Bugün de harika bir seri yapmaya ne dersin?',
  },
};

export function getAvatarMeta(emoji) {
  return (
    STARTER_AVATARS.find((item) => item.emoji === emoji) ||
    SECRET_AVATAR_META[emoji] ||
    STARTER_AVATARS[0]
  );
}
