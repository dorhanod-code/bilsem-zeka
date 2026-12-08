// Pedagojik Yardımcı Avatar metin havuzları, ipucu üreteci ve gelişim odaklı kapanış mesajları
// Khan Academy Kids & MentalUP pedagojik standartları: sıcak, kısa, asla kırıcı olmayan, çabayı öven dil.

export const WELCOME_GREETING_DEFAULT =
  'Merhaba küçük kâşif! Bugün hangi maceraya başlayalım?';

export const IDLE_NUDGE_MESSAGE =
  'İstersen soruyu tekrar okuyabilirim ya da küçük bir ipucu verebilirim!';

export const CORRECT_PRAISE_LINES = [
  'Harika yakaladın!',
  'Süper dikkat!',
  'Çok güzel düşündün!',
  'Aferin, kuralı hemen fark ettin!',
  'Şahane bir gözlem!',
  'Çok akıllıca bir hamle!',
];

export const STREAK_PRAISE_LINES = [
  (n) => `Harikasın! Üst üste ${n} soruda çok güzel odaklandın!`,
  (n) => `Süper seri! Tam ${n} soruyu dikkatle çözdün!`,
  (n) => `Çok güzel gidiyorsun! ${n} sorudur harika düşünüyorsun!`,
];

export const ENCOURAGING_WRONG_LINES = [
  'Çok yaklaştın, bir kez daha bakalım!',
  'Harika bir denemeydi, şekillerin yönüne dikkat edelim mi?',
  'Çok güzel çabaladın, birlikte kuralı inceleyelim!',
  'Neredeyse yakalıyordun, bir sonraki soruda çok daha kolay göreceksin!',
  'İyi düşündün, detaylara biraz daha yakından bakalım!',
];

const CATEGORY_WRONG_CUES = {
  matrix: 'Harika bir denemeydi, satır ve sütundaki şekillerin değişimine birlikte bakalım!',
  cipher: 'Çok yaklaştın, aynı konumda tekrar eden sembollerin hangi sayı veya sembolle eşleştiğine bakalım!',
  part_whole: 'Harika bir denemeydi, eksik karenin kenarından gelen çizgi ve renk geçişlerine bakalım!',
  analogy: 'Çok yaklaştın, ilk iki şekil arasındaki değişimi ikinci çifte uygulayalım!',
  visual_classification: 'İyi düşündün, şekillerin ortak özelliğini ve tek farklı olanı tekrar inceleyelim!',
  visual_attention: 'Çok yaklaştın, küçük yön, iç şekil ve köşe noktası detaylarına yakından bakalım!',
  number_sequence: 'Harika bir denemeydi, sayıların kaçar kaçar artıp azaldığına ya da tablodaki toplam ilişkisine bakalım!',
  verbal_antonym: 'Çok yaklaştın, kelimenin anlamını günlük hayattan bir örnekle düşünelim!',
  memory: 'Çok güzel çabaladın, şekillerin renk ve yer sırasını zihninde canlandırmak çok yardımcı olur!',
  spatial: 'Harika bir denemeydi, kat çizgisinin karşısına yansımayı veya küpleri kat kat saymayı deneyelim!',
  shadow_reflection: 'Çok yaklaştın, şekillerin yönüne ve gölgenin duruşuna dikkat edelim mi?',
  symmetry: 'Harika bir denemeydi, ayna çizgisine en yakın karelerden başlayarak karşılaştıralım!',
  story_order: 'Çok yaklaştın, olayın önce, sonra ve en son hangi sırayla olduğunu düşünelim!',
  figure_ground: 'Harika bir denemeydi, çizgilerin dış hatlarını parmağınla tek tek takip edelim!',
  word_riddle: 'Harika bir denemeydi, ipuçlarındaki anahtar kelimeleri birleştirelim!',
  creative_think: 'Çok güzel düşündün, nesneyi bambaşka bir amaçla nasıl kullanabileceğimizi hayal edelim!',
  mental_rotation: 'Çok yaklaştın, şekli zihninde saat yönünde yavaşça çevirdiğini hayal edelim!',
  rhythm_repeat: 'Harika bir denemeydi, uzun ve kısa vuruşları elinle ritim tutarak takip edebilirsin!',
  melody_ear: 'Çok yaklaştın, seslerin yukarı mı çıktığını yoksa aşağı mı indiğini dinleyelim!',
  auditory_memory: 'Çok güzel çabaladın, duyduğun sesleri sırayla içinden tekrarlamak çok işe yarar!',
};

const CATEGORY_GUIDING_HINTS = {
  matrix: 'Önce en üst sıradaki şekillerin soldan sağa nasıl değiştiğine bak, sonra aynı kuralı alt sırada dene.',
  cipher: 'Aynı sırada duran veya tekrar eden sembollere bak; aynı sembol her zaman aynı karşılıkla eşleşir.',
  part_whole: 'Eksik bölgenin kenar çizgilerine ve renk geçişine dikkat ederek döndürülmemiş uyumlu parçayı seç.',
  analogy: 'İlk iki görsel arasında ne değişmiş? Renk, sayı, yön veya anlam ilişkisini ikinci çifte uygula.',
  visual_classification: 'Seçeneklerin neredeyse hepsi ortak bir kurala uyuyor; şekil, yön, dolgu, adet veya iç desenden ayrılan tek kartı bul.',
  visual_attention: 'Acele etmeden önce dış şekle, sonra iç şekil, yön ve köşe detaylarına sırayla bak.',
  number_sequence: 'Yan yana duran iki sayı arasındaki farkı veya satırdaki sayıların birbiriyle ilişkisini kontrol et.',
  verbal_antonym: 'Kelimenin anlamını veya verilen ipuçlarındaki sıralamayı zihninde canlandırıp en uygun seçeneği bul.',
  memory: 'Şekilleri tek tek değil, bir hikâye ya da renk grubu gibi aklında tutmak çok kolaylaştırır.',
  spatial: 'Küp yığınında gizli alt küpleri unutma; kâğıt katlamada ise her deliği kat çizgisinin karşısına yansıt.',
  shadow_reflection: 'Gölge sadece dış çizgiyi gösterir; kolların, kulakların veya uçların hangi yöne baktığına bak.',
  symmetry: 'Ayna çizgisine en yakın kareden başla; sol tarafta ne varsa sağda tam karşısında olmalı.',
  story_order: 'İlk önce ne başlamış olabilir? Başlangıç ve bitiş kartını bulunca ortadaki hemen ortaya çıkar.',
  figure_ground: 'Üst üste çizilmiş nesnelerin renkli dış çizgisini takip et; tanıdık bir şeklin hatları hemen belli olur.',
  word_riddle: 'Bilmecedeki iki ipucunu birlikte düşün; ikisine de uyan tek bir nesne var.',
  creative_think: 'Sıradan kullanımın dışına çık; bu nesnenin şekli veya malzemesi başka ne işe yarayabilir?',
  mental_rotation: 'Şeklin tek bir köşesini veya belirgin ucunu seç, onu zihninde yavaşça döndürerek takip et.',
  rhythm_repeat: 'Ritmi tekrar dinle ve vuruşların uzun mu kısa mı olduğunu parmağınla say.',
  melody_ear: 'Seslerin inceye mi yoksa kalına mı gittiğini elini yukarı aşağı hareket ettirerek takip et.',
  auditory_memory: 'Sesleri duyarken her birini sırayla zihninde bir resim gibi canlandır.',
};

const NEXT_SUGGESTIONS = {
  matrix: 'Şifre ve Kodlama veya Parça-Bütün Atölyesi',
  cipher: 'Matris Macerası veya Görsel Dikkat Avı',
  part_whole: 'Ayna Simetri Atölyesi veya Küp ve 3B Bakış',
  analogy: 'Matris Macerası veya Şifre ve Kodlama',
  visual_classification: 'İlişki ve Benzerlik veya Gölge ve Yansıma',
  visual_attention: 'Kısa Süreli Hafıza veya Gölge ve Yansıma',
  number_sequence: 'Matris Macerası veya Şifre ve Kodlama',
  verbal_antonym: 'Sözcük Bilmecesi veya Hikâye Sıralama',
  memory: 'Sesli Hafıza veya Görsel Dikkat Avı',
  spatial: 'Zihinsel Döndürme veya Parça-Bütün Atölyesi',
  shadow_reflection: 'Ayna Simetri Atölyesi veya Görsel Dikkat Avı',
  symmetry: 'Parça-Bütün Atölyesi veya Zihinsel Döndürme',
  story_order: 'Benzeşim (Analoji) veya Görsel Sınıflandırma',
  figure_ground: 'Gölge ve Yansıma veya Görsel Dikkat Avı',
  exam: 'Hata Kutusu tekrarı veya sevdiğin bir alıştırma atölyesi',
  review: 'Yeni bir Matris Macerası veya Tablet Simülasyonu',
};

let lastCorrectIdx = -1;
let lastWrongIdx = -1;

export function getWelcomeGreeting(studentName = '') {
  const cleanName = String(studentName || '').trim();
  if (!cleanName) return WELCOME_GREETING_DEFAULT;
  return `Merhaba ${cleanName}! Bugün hangi maceraya başlayalım?`;
}

export function pickCorrectPraise(streak = 1) {
  if (streak >= 3 && streak % 2 === 1) {
    const fn = STREAK_PRAISE_LINES[streak % STREAK_PRAISE_LINES.length];
    return fn(streak);
  }
  let idx = Math.floor(Math.random() * CORRECT_PRAISE_LINES.length);
  if (idx === lastCorrectIdx) {
    idx = (idx + 1) % CORRECT_PRAISE_LINES.length;
  }
  lastCorrectIdx = idx;
  return CORRECT_PRAISE_LINES[idx];
}

export function pickEncouragingWrong(category = '') {
  if (category && CATEGORY_WRONG_CUES[category] && Math.random() < 0.55) {
    return CATEGORY_WRONG_CUES[category];
  }
  let idx = Math.floor(Math.random() * ENCOURAGING_WRONG_LINES.length);
  if (idx === lastWrongIdx) {
    idx = (idx + 1) % ENCOURAGING_WRONG_LINES.length;
  }
  lastWrongIdx = idx;
  return ENCOURAGING_WRONG_LINES[idx];
}

export function buildGuidingHint({ question = null, category = '', customHint = '' } = {}) {
  if (customHint && String(customHint).trim()) {
    return String(customHint).trim();
  }
  if (question?.hint && String(question.hint).trim()) {
    return String(question.hint).trim();
  }

  const rt = String(question?.ruleType || question?.questionData?.mode || '').toLowerCase();
  if (rt === 'mosaic_completion') {
    return 'Boş karenin üst, alt ve yan kenarlarındaki çizgilerin kesintisiz devam etmesi gerekir; parçayı döndürmeden eşleştir!';
  }
  if (rt === 'exact_match') {
    return 'Önce dış şekil ve rengine, sonra ortadaki küçük şekle ve köşedeki noktaya tek tek bak!';
  }
  if (rt === 'paper_folding') {
    return 'Deliğin kat çizgisine ne kadar yakın olduğuna bak; açıldığında kat çizgisinin diğer tarafında da aynı uzaklıkta görünür!';
  }
  if (rt === 'number_matrix') {
    return 'Önce satırları soldan sağa, sonra sütunları yukarıdan aşağı incele; toplama ya da sabit artış kuralını yakala!';
  }
  if (rt === 'symbol_equation') {
    return 'İki aynı şeklin toplamını veren ilk satırdan başla; bir şeklin değerini bulunca diğerleri çorap söküğü gibi gelir!';
  }
  if (rt === 'verbal_deduction') {
    return 'İpuçlarını sırayla zihninde ya da parmaklarınla diz; kesin bildiğin yerden başlayınca cevap hemen çıkar!';
  }
  if (rt === 'segment_xor') {
    return 'İlk iki kutudaki çizgileri üst üste koy; aynı yerde çakışan çizgiler silinir, sadece farklı olanlar kalır!';
  }
  if (rt === 'segment_intersection') {
    return 'İlk iki kutudaki şekilleri üst üste düşün; yalnızca her iki kutuda da ortak bulunan çizgiler üçüncü kutuda kalır!';
  }
  if (rt === 'segment_union') {
    return 'İlk iki kutudaki bütün çizgileri birleştirince üçüncü kutudaki şekil oluşur!';
  }
  if (rt === 'dots_move' || rt === 'dots_dual_move') {
    return 'Kutunun içindeki renkli noktanın bir sonraki kutuda hangi yöne ve kaç adım kaydığını takip et!';
  }
  if (rt === 'quad_pattern' || rt === 'quad_union') {
    return 'Dairenin boyalı çeyrek dilimlerinin nasıl döndüğüne veya iki kutuda nasıl birleştiğine bak!';
  }
  if (rt === 'dual_period') {
    return 'Şekil sırasıyla renk-dolgu sırasını ayrı ayrı takip et; biri 3’lü, diğeri 2’li döngüyle ilerliyor!';
  }

  if (category === 'matrix' && rt) {
    if (rt.includes('rot') || rt.includes('dön')) {
      return 'Şekillerin her adımda hangi yöne döndüğüne dikkat et!';
    }
    if (rt.includes('count') || rt.includes('say')) {
      return 'Her kutudaki şekil sayısının nasıl artıp azaldığını say bakalım!';
    }
    if (rt.includes('color') || rt.includes('renk')) {
      return 'Her satırda hangi renklerin birer kez kullanıldığına bak!';
    }
    if (rt.includes('size') || rt.includes('boyut')) {
      return 'Şekillerin boyutu sırayla büyüyor mu yoksa küçülüyor mu?';
    }
    if (rt.includes('latin') || rt.includes('sudoku')) {
      return 'Her satır ve sütunda hangi şeklin eksik kaldığını bulabilirsin!';
    }
    if (rt.includes('nested')) {
      return 'Dışarıdaki büyük şekille ortadaki küçük şeklin kuralını ayrı ayrı incele!';
    }
  }
  if (category && CATEGORY_GUIDING_HINTS[category]) {
    return CATEGORY_GUIDING_HINTS[category];
  }
  return 'Acele etmeden şekiller arasındaki ortak kurala ve küçük ayrıntılara bir kez daha bak!';
}

export function buildSummaryClosing({
  areaTitle = 'bu etkinlikte',
  category = '',
  correct = 0,
  total = 0,
  nextSuggestion = '',
  studentName = '',
} = {}) {
  const ratio = total > 0 ? correct / total : 0;
  const namePrefix = studentName ? `Harika çaba ${studentName}! ` : 'Harika bir çaba gösterdin! ';
  const suggestedNext = nextSuggestion || NEXT_SUGGESTIONS[category] || 'yeni bir keşif atölyesi';

  if (ratio >= 0.8) {
    return `${namePrefix}${areaTitle} alanında dikkatin ve kuralı görme gücün çok parlak! Bir sonraki adımda ${suggestedNext} deneyebilirsin.`;
  }
  if (ratio >= 0.5) {
    return `${namePrefix}${areaTitle} sorularında sonuna kadar sabırla düşündün ve güzel bir ilerleme kaydettin! Sıradaki adımda ${suggestedNext} ile pratik yapabilirsin.`;
  }
  return `${namePrefix}${areaTitle} sorularını sonuna kadar denemen çok değerli! Her denemede zihnin güçleniyor; şimdi ${suggestedNext} ile keyifli bir alıştırma yapabiliriz.`;
}
