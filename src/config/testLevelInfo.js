// Her BİLSEM konu testi için pedagojik 5 aşamalı seviye bilgisi (MEB uyumlu)

export const TEST_LEVEL_INFO = {
  matrix: [
    { level: 1, title: 'Seviye 1 · Temel Örüntü', badge: 'Başlangıç', desc: '2×2 ve 3×3 matrislerde tekli şekil/renk dağılımı ve temel sıralı örüntüler' },
    { level: 2, title: 'Seviye 2 · Adet, Yön & Konum', badge: 'Gelişiyor', desc: '90° saat yönü dönüşü, boyut, adet, dilim ve hücre içi nokta hareketi' },
    { level: 3, title: 'Seviye 3 · Çift Özellik & Birleştirme', badge: 'Orta', desc: 'Satır ve sütunda iki bağımsız özellik, dilim ve çizgi birleştirme (OR)' },
    { level: 4, title: 'Seviye 4 · Raven Süperpozisyon', badge: 'İleri', desc: 'Çizgi kesişimi (AND), fark (XOR), nokta kayması, 45° dönüş ve iç içe şekiller' },
    { level: 5, title: 'Seviye 5 · BİLSEM Ustalık', badge: 'Uzman', desc: 'Raven dokulu dolgu, çift nokta yörüngesi, çift periyotlu örüntü ve üçlü kural' },
  ],
  cipher: [
    { level: 1, title: 'Seviye 1 · Şifre Sözlüğü', badge: 'Temel Eşleme', desc: 'Verilen sembol–sayı tablosuna göre şifreyi çöz veya sembol dizisini bul' },
    { level: 2, title: 'Seviye 2 · Örnek Satır Avcısı', badge: 'İpucu Çözme', desc: 'Sözlük olmadan örnek satırları karşılaştır ve hedef dizinin şifresini çıkar' },
    { level: 3, title: 'Seviye 3 · Karışık Kod Tablosu', badge: 'Klasik BİLSEM', desc: 'Tekrar eden sütunlardan işaretli satırın şifresini yakala' },
    { level: 4, title: 'Seviye 4 · Ters, Yer Değiştirme & Makine', badge: 'Kural Keşfi', desc: 'Tersten yazım, uç yer değiştirme, sayı kaydırma veya çift kuralı keşfet' },
    { level: 5, title: 'Seviye 5 · Usta Kriptograf', badge: 'Çoklu Mantık', desc: 'Karışık ipuçlarından tüm sembolleri çözüp yeni diziyi şifrele veya çift kuralı yakala' },
  ],
  part_whole: [
    { level: 1, title: 'Seviye 1 · Temel Mozaik & Dilim', badge: 'Başlangıç', desc: '2×2 görsel desen tamamlama ve temel parça bütünleme' },
    { level: 2, title: 'Seviye 2 · İki Parça & Mozaik', badge: 'Gelişiyor', desc: 'Yapboz birleştirme, 4 dilimli çark ve 2×2 köşe mozaiği' },
    { level: 3, title: 'Seviye 3 · 3×3 Simetrik Desenler', badge: 'Orta', desc: '3×3 diyagonal ve simetrik mozaik tamamlama, 3 parça' },
    { level: 4, title: 'Seviye 4 · Zihinsel Birleştirme', badge: 'İleri', desc: '3×3 dokulu mozaik dönüşleri ve çok parçalı yapboz' },
    { level: 5, title: 'Seviye 5 · BİLSEM Parça Ustası', badge: 'Uzman', desc: 'İleri 3×3 simetri, çok renkli mozaik ve hızlı eleme' },
  ],
  analogy: [
    { level: 1, title: 'Seviye 1 · Tekli Dönüşüm', badge: 'Başlangıç', desc: 'Boyut, dolgu, adet değişimi ve somut görsel kavram eşleştirme' },
    { level: 2, title: 'Seviye 2 · Yön & Ayna İlişkisi', badge: 'Gelişiyor', desc: '90°/180° döndürme, yatay-dikey ayna yansıması ve dilim ekleme' },
    { level: 3, title: 'Seviye 3 · İç-Dış & Konum Aktarımı', badge: 'Orta', desc: 'İç-dış şekil ve renk değişimi, nokta kayması ve üretim ilişkileri' },
    { level: 4, title: 'Seviye 4 · Çift Kural & Bölme', badge: 'İleri', desc: 'Aynı anda iki dönüşüm, dilim tersleme/döndürme ve kavramsal analoji' },
    { level: 5, title: 'Seviye 5 · BİLSEM Benzeşim Ustası', badge: 'Uzman', desc: 'Dokulu dolgu, çoklu dönüşüm, ayna+dönüş ve yakın çeldiriciler' },
  ],
  visual_classification: [
    { level: 1, title: 'Seviye 1 · Temel Özellik Farkı', badge: 'Başlangıç', desc: 'Şekil, boyut, yüksek kontrastlı dolgu veya somut kavram grubundan ayrılanı bulma' },
    { level: 2, title: 'Seviye 2 · Adet, Yön & Dilim', badge: 'Gelişiyor', desc: 'Adet, döndürme yönü, boyalı dilim sayısı ve günlük kavram ayrımları' },
    { level: 3, title: 'Seviye 3 · Hizalama, Konum & İç Şekil', badge: 'Orta', desc: '3×3 doğrusal hizalama, köşe-kenar konumu, iç şekil ve alt-kategori ayrımları' },
    { level: 4, title: 'Seviye 4 · Simetri, Ayna & İkili Kural', badge: 'İleri', desc: 'Çizgi simetrisi, zihinsel döndürme vs ayna yansıması, bitişik/çapraz dilim ve ikili eşleme' },
    { level: 5, title: 'Seviye 5 · BİLSEM Sınıflandırma Ustası', badge: 'Uzman', desc: 'Çoklu kural eşleme, ayna ve simetri ayrımı, iç renk uyumu ve incelikli kavram grupları' },
  ],
  visual_attention: [
    { level: 1, title: 'Seviye 1 · Hızlı Odak', badge: 'Başlangıç', desc: '3×3 ızgarada hedef şekil sayma ve temel eş bulma' },
    { level: 2, title: 'Seviye 2 · Birebir Eşini Bul', badge: 'Gelişiyor', desc: 'İki özelliği eşleşen kartı çeldiriciler arasından seçme' },
    { level: 3, title: 'Seviye 3 · İnce Fark Avcısı', badge: 'Orta', desc: '3×3 ve 4×4 ızgarada yön/dolgu farkını ayırt etme' },
    { level: 4, title: 'Seviye 4 · Yüksek Seçicilik', badge: 'İleri', desc: '3 farklı özellik taşıyan karmaşık kartlarda birebir eş' },
    { level: 5, title: 'Seviye 5 · Keskin Göz', badge: 'Uzman', desc: 'Çok katmanlı şekil, renk, açı ve doku taraması' },
  ],
  number_sequence: [
    { level: 1, title: 'Seviye 1 · Ritmik Örüntüler', badge: 'Başlangıç', desc: 'Sabit artış/azalışlı temel sayı dizileri' },
    { level: 2, title: 'Seviye 2 · 2×2 Sayı Matrisi', badge: 'Gelişiyor', desc: 'Çift yönlü diziler ve 2×2 tablo sayı ilişkisi' },
    { level: 3, title: 'Seviye 3 · Sembol Denklemleri', badge: 'Orta', desc: 'Şekillerin sayısal değerini bularak işlem çözme' },
    { level: 4, title: 'Seviye 4 · 3×3 Sayı Matrisi', badge: 'İleri', desc: 'Artan farklar ve 3×3 satır-sütun kuralı çözme' },
    { level: 5, title: 'Seviye 5 · Sayısal Mantık Ustası', badge: 'Uzman', desc: 'Çok adımlı sembol denklemleri ve karma diziler' },
  ],
  verbal_antonym: [
    { level: 1, title: 'Seviye 1 · Temel Zıt & Eş', badge: 'Başlangıç', desc: 'Günlük kelimelerde zıt anlam ve eş anlam ilişkisi' },
    { level: 2, title: 'Seviye 2 · Kategori & Sözel İlişki', badge: 'Gelişiyor', desc: 'Kavram gruplama ve temel sözel analoji soruları' },
    { level: 3, title: 'Seviye 3 · Kısa Mantık Çıkarımı', badge: 'Orta', desc: 'Sıralama, kıyaslama ve ipuçlarından sonuç çıkarma' },
    { level: 4, title: 'Seviye 4 · İleri Sözel İlişki', badge: 'İleri', desc: 'Soyut kelimeler, meslek-araç ve parça-bütün analojisi' },
    { level: 5, title: 'Seviye 5 · Sözel Muhakeme Ustası', badge: 'Uzman', desc: 'Çok adımlı sözel mantık ve incelikli anlam soruları' },
  ],
  memory: [
    { level: 1, title: 'Seviye 1 · Temel Konum & Sıra', badge: 'Başlangıç', desc: 'Kısa renkli şekil sırasını ve ızgara desenini aklında tutma' },
    { level: 2, title: 'Seviye 2 · Değişen Kare Avı', badge: 'Gelişiyor', desc: 'İki sahne arasında değişen tek kareyi ve konumları yakalama' },
    { level: 3, title: 'Seviye 3 · Çalışma Belleği', badge: 'Orta', desc: 'Yıldız konumu, grup hatırlama ve çoklu görsel eşleme' },
    { level: 4, title: 'Seviye 4 · Hızlı Görsel Hafıza', badge: 'İleri', desc: 'Kısalan ön izleme süresinde yoğun desen ve sıraları yakalama' },
    { level: 5, title: 'Seviye 5 · Fotoğrafik Hafıza', badge: 'Uzman', desc: 'Kısa sürede yüksek yoğunluklu ızgara, değişim ve sıra takibi' },
  ],
  spatial: [
    { level: 1, title: 'Seviye 1 · Küp Sayma & Tek Katlama', badge: 'Başlangıç', desc: 'Basit blok yapılar ve tek katlı kâğıt delme açılımı' },
    { level: 2, title: 'Seviye 2 · Yön & Aynalama', badge: 'Gelişiyor', desc: 'Izgara rotası, yatay/dikey kâğıt katlama ve dönüş' },
    { level: 3, title: 'Seviye 3 · Çift Katlama & 3B Görünüm', badge: 'Orta', desc: 'Dörde katlanan kâğıtlar ve 3B blok üst/yan görünüm' },
    { level: 4, title: 'Seviye 4 · Çapraz Katlama & Küp Açılımı', badge: 'İleri', desc: 'Köşegen kâğıt katlama, çoklu delik ve küp yüzleri' },
    { level: 5, title: 'Seviye 5 · Uzamsal Zekâ Ustası', badge: 'Uzman', desc: 'İleri 3B zihinsel döndürme ve çok delikli açılımlar' },
  ],
  shadow_reflection: [
    { level: 1, title: 'Seviye 1 · Gölge Eşleştirme', badge: 'Başlangıç', desc: 'Nesnenin ve renkli bloğun tam siyah gölgesini ayırt etme' },
    { level: 2, title: 'Seviye 2 · Dikey Ayna Yansıması', badge: 'Gelişiyor', desc: 'Dikey ayna çizgisinde sağ-sol terslenen görüntüyü bulma' },
    { level: 3, title: 'Seviye 3 · Yatay & Çift Yansıma', badge: 'Orta', desc: 'Üst-alt (su yüzeyi) yansıması ve çift eksenli simetri' },
    { level: 4, title: 'Seviye 4 · 4×4 İnce Silüet & Ayna', badge: 'İleri', desc: '4×4 asimetrik bloklarda gölge ve ayna yansıması eleme' },
    { level: 5, title: 'Seviye 5 · Gölge & Ayna Ustası', badge: 'Uzman', desc: 'Çift yansıma, 4×4 silüet ve yakın çeldiricileri ayırt etme' },
  ],
  story_order: [
    { level: 1, title: 'Seviye 1 · 3 Karelik Olay', badge: 'Başlangıç', desc: 'Önce-şimdi-sonra akışında temel neden-sonuç sırası' },
    { level: 2, title: 'Seviye 2 · Doğa & Günlük Akış', badge: 'Gelişiyor', desc: 'Büyüme, dönüşüm ve üretim aşamalarını sıralama' },
    { level: 3, title: 'Seviye 3 · 4 Karelik Hikâye', badge: 'Orta', desc: 'Dört aşamalı olay dizisinde eksik kareyi bulma' },
    { level: 4, title: 'Seviye 4 · Ara Aşama Tahmini', badge: 'İleri', desc: 'Başlangıç ve sonuca bakarak orta aşamayı keşfetme' },
    { level: 5, title: 'Seviye 5 · Zamansal Mantık Ustası', badge: 'Uzman', desc: 'Yakın aşamalı görseller arasında ince zaman kurgusu' },
  ],
  figure_ground: [
    { level: 1, title: 'Seviye 1 · 2 Nesne Örtüşme', badge: 'Başlangıç', desc: 'Üst üste binen iki şekilden gizli olanı ayırt etme' },
    { level: 2, title: 'Seviye 2 · 3 Nesne Örtüşme', badge: 'Gelişiyor', desc: 'Kesişen üç kontur içinde aranan nesneyi yakalama' },
    { level: 3, title: 'Seviye 3 · Karmaşık Zemin', badge: 'Orta', desc: 'Çizgi yoğunluğu artan zeminde şekli seçme' },
    { level: 4, title: 'Seviye 4 · İnce Kontur Ayrımı', badge: 'İleri', desc: 'Benzer hatlı nesneler arasında gizli figürü bulma' },
    { level: 5, title: 'Seviye 5 · Şekil-Zemin Ustası', badge: 'Uzman', desc: 'Çoklu örtüşme ve yüksek görsel karmaşada odaklanma' },
  ],
};

export function getTestLevelInfo(category) {
  return (
    TEST_LEVEL_INFO[category] || [
      { level: 1, title: 'Seviye 1 · Başlangıç', badge: 'Başlangıç', desc: 'Temel kurallarla ısınma turu' },
      { level: 2, title: 'Seviye 2 · Gelişim', badge: 'Gelişiyor', desc: 'Orta seviye pratik soruları' },
      { level: 3, title: 'Seviye 3 · Orta', badge: 'Orta', desc: 'Çoklu ipucu ve dikkat gerektiren sorular' },
      { level: 4, title: 'Seviye 4 · İleri', badge: 'İleri', desc: 'Zorlayıcı çeldiricilerle hızlanma' },
      { level: 5, title: 'Seviye 5 · BİLSEM Ustalık', badge: 'Uzman', desc: 'Sınav temposunda en yüksek seviye' },
    ]
  );
}
