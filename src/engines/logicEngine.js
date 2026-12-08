import { GRADE_RULES } from '../config/gradeRules';
import { generateAnalogyQuestion } from './analogyEngine';
import { generateVisualMemoryQuestion } from './memoryEngine';
import { generateShadowReflectionQuestion } from './shadowEngine';
import { generateVisualClassificationQuestion } from './visualClassificationEngine';
import { generateVisualAttentionQuestion } from './visualAttentionEngine';
import { generateFigureGroundQuestion, generateStoryOrderQuestion } from './pictorialEngine';

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];
const CUBE_FACES = ['ön yüz', 'arka yüz', 'sol yüz', 'sağ yüz', 'üst yüz', 'alt yüz'];

const FOUNDATION_ANTONYM_PAIRS = [
  ['sıcak', 'soğuk'],
  ['büyük', 'küçük'],
  ['hızlı', 'yavaş'],
  ['gündüz', 'gece'],
  ['açık', 'kapalı'],
  ['kolay', 'zor'],
  ['yüksek', 'alçak'],
  ['uzun', 'kısa'],
  ['yakın', 'uzak'],
  ['ağır', 'hafif'],
  ['dolu', 'boş'],
  ['temiz', 'kirli'],
  ['tatlı', 'acı'],
  ['sert', 'yumuşak'],
  ['kalın', 'ince'],
  ['doğru', 'yanlış'],
  ['ön', 'arka'],
  ['sağ', 'sol'],
  ['genç', 'yaşlı'],
  ['mutlu', 'üzgün'],
  ['güzel', 'çirkin'],
  ['iyi', 'kötü'],
  ['yaz', 'kış'],
  ['sabah', 'akşam'],
];

const STANDARD_ANTONYM_PAIRS = [
  ['ıslak', 'kuru'],
  ['eski', 'yeni'],
  ['erken', 'geç'],
  ['az', 'çok'],
  ['aydınlık', 'karanlık'],
  ['sağlam', 'çürük'],
  ['taze', 'bayat'],
  ['dost', 'düşman'],
  ['içeri', 'dışarı'],
  ['yukarı', 'aşağı'],
  ['sevinç', 'üzüntü'],
  ['ucuz', 'pahalı'],
  ['zengin', 'fakir'],
  ['canlı', 'cansız'],
  ['tok', 'aç'],
  ['korkak', 'cesur'],
  ['dar', 'geniş'],
  ['yavaş', 'çabuk'],
  ['ince', 'kalın'],
  ['tek', 'çift'],
  ['ilk', 'son'],
  ['ileri', 'geri'],
  ['artı', 'eksi'],
  ['yatay', 'dikey'],
];

const ADVANCED_ANTONYM_PAIRS = [
  ['cömert', 'cimri'],
  ['cesur', 'korkak'],
  ['sabırlı', 'sabırsız'],
  ['düzenli', 'dağınık'],
  ['gürültülü', 'sessiz'],
  ['geniş', 'dar'],
  ['derin', 'sığ'],
  ['başlangıç', 'bitiş'],
  ['başarılı', 'başarısız'],
  ['nazik', 'kaba'],
  ['adil', 'haksız'],
  ['barış', 'savaş'],
  ['iyimser', 'kötümser'],
  ['somut', 'soyut'],
  ['aktif', 'pasif'],
  ['yapay', 'doğal'],
  ['özgür', 'tutsak'],
  ['çalışkan', 'tembel'],
  ['dikkatli', 'dalgın'],
  ['gerçek', 'hayal'],
  ['yerli', 'yabancı'],
  ['üretici', 'tüketici'],
  ['kâr', 'zarar'],
  ['galip', 'mağlup'],
];

const FOUNDATION_SYNONYM_PAIRS = [
  ['al', 'kırmızı'],
  ['ak', 'beyaz'],
  ['kara', 'siyah'],
  ['konuk', 'misafir'],
  ['okul', 'mektep'],
  ['öğretmen', 'muallim'],
  ['yıl', 'sene'],
  ['armağan', 'hediye'],
  ['doktor', 'hekim'],
  ['ev', 'konut'],
  ['anne', 'valide'],
  ['baba', 'peder'],
  ['yüz', 'surat'],
  ['baş', 'kafa'],
  ['kalp', 'yürek'],
  ['güz', 'sonbahar'],
];

const STANDARD_SYNONYM_PAIRS = [
  ['tümce', 'cümle'],
  ['sözcük', 'kelime'],
  ['yurt', 'vatan'],
  ['bayrak', 'sancak'],
  ['rüya', 'düş'],
  ['hatıra', 'anı'],
  ['öykü', 'hikâye'],
  ['sınav', 'imtihan'],
  ['yanıt', 'cevap'],
  ['soru', 'sual'],
  ['fayda', 'yarar'],
  ['doğa', 'tabiat'],
  ['rüzgâr', 'yel'],
  ['ırmak', 'nehir'],
  ['güç', 'kuvvet'],
  ['önder', 'lider'],
  ['barış', 'sulh'],
  ['düşünce', 'fikir'],
];

const ADVANCED_SYNONYM_PAIRS = [
  ['biçim', 'şekil'],
  ['kanıt', 'delil'],
  ['yöntem', 'metot'],
  ['amaç', 'hedef'],
  ['sebep', 'neden'],
  ['görev', 'vazife'],
  ['öneri', 'teklif'],
  ['koşul', 'şart'],
  ['etki', 'tesir'],
  ['özgün', 'orijinal'],
  ['evren', 'kâinat'],
  ['bilgin', 'âlim'],
  ['deneyim', 'tecrübe'],
  ['çaba', 'gayret'],
  ['uygarlık', 'medeniyet'],
  ['bellek', 'hafıza'],
  ['kaygı', 'endişe'],
  ['kuram', 'teori'],
];

// BİLSEM kavramsal sınıflandırma (farklı olanı bul) — 15'er grup
const CLASSIFICATION_GROUPS = {
  foundation: [
    { items: ['elma', 'armut', 'muz', 'çilek'], odd: 'havuç', reason: 'Diğerleri meyve, havuç ise sebzedir.' },
    { items: ['kedi', 'köpek', 'tavşan', 'at'], odd: 'kartal', reason: 'Diğerleri karada yürüyen memelilerdir, kartal ise kuştur.' },
    { items: ['kalem', 'silgi', 'defter', 'cetvel'], odd: 'yastık', reason: 'Diğerleri okul gereçleridir, yastık değildir.' },
    { items: ['araba', 'otobüs', 'kamyon', 'bisiklet'], odd: 'gemi', reason: 'Diğerleri kara taşıtı, gemi ise deniz taşıtıdır.' },
    { items: ['kırmızı', 'mavi', 'sarı', 'yeşil'], odd: 'üçgen', reason: 'Diğerleri renk, üçgen ise geometrik şekildir.' },
    { items: ['yaz', 'kış', 'ilkbahar', 'sonbahar'], odd: 'pazartesi', reason: 'Diğerleri mevsim, pazartesi ise gündür.' },
    { items: ['gömlek', 'pantolon', 'kazak', 'etek'], odd: 'çatal', reason: 'Diğerleri giysidir, çatal mutfak eşyasıdır.' },
    { items: ['masa', 'sandalye', 'koltuk', 'dolap'], odd: 'portakal', reason: 'Diğerleri mobilyadır, portakal meyvedir.' },
    { items: ['kaşık', 'çatal', 'bıçak', 'tabak'], odd: 'defter', reason: 'Diğerleri mutfak/yemek gerecidir, defter okul gerecidir.' },
    { items: ['ocak', 'şubat', 'mart', 'nisan'], odd: 'salı', reason: 'Diğerleri ay adı, salı ise gün adıdır.' },
    { items: ['domates', 'salatalık', 'biber', 'ıspanak'], odd: 'ayakkabı', reason: 'Diğerleri sebzedir, ayakkabı giysidir.' },
    { items: ['inek', 'koyun', 'keçi', 'at'], odd: 'aslan', reason: 'Diğerleri dört ayaklı çiftlik hayvanıdır, aslan vahşi doğa hayvanıdır.' },
    { items: ['futbol', 'basketbol', 'voleybol', 'tenis'], odd: 'piyano', reason: 'Diğerleri spor dalıdır, piyano müzik aletidir.' },
    { items: ['güneş', 'ay', 'yıldız', 'bulut'], odd: 'televizyon', reason: 'Diğerleri gökyüzünde görülür, televizyon ev eşyasıdır.' },
  ],
  standard: [
    { items: ['üçgen', 'kare', 'dikdörtgen', 'beşgen'], odd: 'daire', reason: 'Diğerlerinin köşeleri vardır, dairenin köşesi yoktur.' },
    { items: ['keman', 'gitar', 'piyano', 'flüt'], odd: 'fırça', reason: 'Diğerleri müzik aleti, fırça ise resim aracıdır.' },
    { items: ['Mars', 'Venüs', 'Jüpiter', 'Satürn'], odd: 'Güneş', reason: 'Diğerleri gezegen, Güneş ise yıldızdır.' },
    { items: ['göz', 'kulak', 'burun', 'dil'], odd: 'dirsek', reason: 'Diğerleri duyu organıdır, dirsek değildir.' },
    { items: ['hamsi', 'somon', 'alabalık', 'köpekbalığı'], odd: 'penguen', reason: 'Diğerleri balıktır ve suda solungaçla yaşar, penguen ise bir kuştur.' },
    { items: ['doktor', 'hemşire', 'eczacı', 'diş hekimi'], odd: 'mimar', reason: 'Diğerleri sağlık alanı meslekleridir, mimar değildir.' },
    { items: ['metre', 'santimetre', 'kilometre', 'milimetre'], odd: 'kilogram', reason: 'Diğerleri uzunluk ölçüsü, kilogram kütle ölçüsüdür.' },
    { items: ['karınca', 'arı', 'kelebek', 'uğur böceği'], odd: 'kurbağa', reason: 'Diğerleri böcektir, kurbağa amfibidir.' },
    { items: ['kuzey', 'güney', 'doğu', 'batı'], odd: 'yukarı', reason: 'Diğerleri ana coğrafi yönlerdir, yukarı değildir.' },
    { items: ['süt', 'yoğurt', 'peynir', 'ayran'], odd: 'ekmek', reason: 'Diğerleri süt ürünüdür, ekmek tahıl ürünüdür.' },
    { items: ['çınar', 'meşe', 'çam', 'kavak'], odd: 'papatya', reason: 'Diğerleri ağaçtır, papatya çiçektir.' },
    { items: ['tren', 'tramvay', 'metro', 'hızlı tren'], odd: 'helikopter', reason: 'Diğerleri raylı ulaşım aracıdır, helikopter hava aracıdır.' },
    { items: ['saniye', 'dakika', 'saat', 'hafta'], odd: 'litre', reason: 'Diğerleri zaman birimidir, litre sıvı ölçüsüdür.' },
    { items: ['resim', 'müzik', 'heykel', 'tiyatro'], odd: 'matematik', reason: 'Diğerleri sanat dalıdır, matematik bilim dalıdır.' },
  ],
  advanced: [
    { items: ['demir', 'bakır', 'altın', 'gümüş'], odd: 'plastik', reason: 'Diğerleri doğal metaldir, plastik yapay bir maddedir.' },
    { items: ['mikroskop', 'teleskop', 'büyüteç', 'dürbün'], odd: 'terazi', reason: 'Diğerleri görüntü büyüten optik araçlardır, terazi kütle ölçer.' },
    { items: ['roman', 'öykü', 'masal', 'şiir'], odd: 'sözlük', reason: 'Diğerleri edebi metin türüdür, sözlük başvuru kaynağıdır.' },
    { items: ['buz', 'kar', 'dolu', 'kırağı'], odd: 'buhar', reason: 'Diğerleri suyun katı hâlidir, buhar gaz hâlidir.' },
    { items: ['küre', 'küp', 'prizma', 'silindir'], odd: 'çizgi', reason: 'Diğerleri üç boyutlu geometrik cisimlerdir, çizgi tek boyutludur.' },
    { items: ['pusula', 'harita', 'kutup yıldızı', 'GPS'], odd: 'termometre', reason: 'Diğerleri yön bulmaya yarar, termometre sıcaklık ölçer.' },
    { items: ['oksijen', 'azot', 'helyum', 'hidrojen'], odd: 'cıva', reason: 'Diğerleri oda sıcaklığında gazdır, cıva sıvı metaldir.' },
    { items: ['Asya', 'Avrupa', 'Afrika', 'Avustralya'], odd: 'Atlas Okyanusu', reason: 'Diğerleri kıtadır, Atlas Okyanusu okyanustur.' },
    { items: ['kalp', 'akciğer', 'mide', 'karaciğer'], odd: 'iskelet', reason: 'Diğerleri tekil iç organlardır, iskelet kemik sistemidir.' },
    { items: ['güneş enerjisi', 'rüzgâr enerjisi', 'dalga enerjisi', 'jeotermal'], odd: 'kömür', reason: 'Diğerleri yenilenebilir enerjidir, kömür fosil yakıttır.' },
    { items: ['nokta', 'virgül', 'ünlem', 'soru işareti'], odd: 'hece', reason: 'Diğerleri noktalama işaretidir, hece ses birimidir.' },
    { items: ['keman', 'viyola', 'çello', 'kontrbas'], odd: 'trampet', reason: 'Diğerleri yaylı çalgıdır, trampet vurmalı çalgıdır.' },
    { items: ['toplama', 'çıkarma', 'çarpma', 'bölme'], odd: 'üçgen', reason: 'Diğerleri dört matematik işlemidir, üçgen geometrik şekildir.' },
    { items: ['hipotez', 'deney', 'gözlem', 'sonuç'], odd: 'masal', reason: 'Diğerleri bilimsel araştırma basamaklarıdır, masal kurgusal anlatıdır.' },
  ],
};

// BİLSEM sözel analoji (kavram ilişkisi) — 14'er örnek
const VERBAL_ANALOGIES = {
  foundation: [
    { a: 'Kuş', b: 'Yuva', c: 'Arı', answer: 'Kovan', pool: ['Kovan', 'Ağaç', 'Deniz', 'Mağara', 'Tarla'], reason: 'Kuş yuvada, arı kovanda yaşar.' },
    { a: 'Göz', b: 'Görmek', c: 'Kulak', answer: 'Duymak', pool: ['Duymak', 'Koşmak', 'Koklamak', 'Yemek', 'Tutmak'], reason: 'Göz görme, kulak duyma organıdır.' },
    { a: 'Gece', b: 'Ay', c: 'Gündüz', answer: 'Güneş', pool: ['Güneş', 'Bulut', 'Yağmur', 'Kar', 'Rüzgâr'], reason: 'Gece Ay, gündüz Güneş görünür.' },
    { a: 'Balık', b: 'Yüzmek', c: 'Kuş', answer: 'Uçmak', pool: ['Uçmak', 'Kazmak', 'Sürünmek', 'Atlamak', 'Uyumak'], reason: 'Balık yüzerek, kuş uçarak hareket eder.' },
    { a: 'Ekmek', b: 'Fırın', c: 'İlaç', answer: 'Eczane', pool: ['Eczane', 'Manav', 'Okul', 'Park', 'Liman'], reason: 'Ekmek fırından, ilaç eczaneden alınır.' },
    { a: 'El', b: 'Eldiven', c: 'Ayak', answer: 'Çorap', pool: ['Çorap', 'Şapka', 'Gözlük', 'Atkı', 'Kemer'], reason: 'Ele eldiven, ayağa çorap giyilir.' },
    { a: 'İnek', b: 'Süt', c: 'Tavuk', answer: 'Yumurta', pool: ['Yumurta', 'Bal', 'Yün', 'Ekmek', 'Elma'], reason: 'İnekten süt, tavuktan yumurta elde edilir.' },
    { a: 'Kalem', b: 'Yazmak', c: 'Makas', answer: 'Kesmek', pool: ['Kesmek', 'Çizmek', 'Boyamak', 'Silmek', 'Okumak'], reason: 'Kalemle yazılır, makasla kesilir.' },
    { a: 'Kış', b: 'Kar', c: 'Yaz', answer: 'Güneş', pool: ['Güneş', 'Buz', 'Dolu', 'Kırağı', 'Çığ'], reason: 'Kışın kar, yazın sıcak güneş öne çıkar.' },
    { a: 'Doktor', b: 'Hastane', c: 'Öğretmen', answer: 'Okul', pool: ['Okul', 'Market', 'Fırın', 'Garaj', 'Plaj'], reason: 'Doktor hastanede, öğretmen okulda çalışır.' },
    { a: 'Kedi', b: 'Miyav', c: 'Köpek', answer: 'Hav', pool: ['Hav', 'Cik', 'Möö', 'Vak', 'Mee'], reason: 'Kedi miyavlar, köpek havlar.' },
    { a: 'Araba', b: 'Tekerlek', c: 'Kuş', answer: 'Kanat', pool: ['Kanat', 'Yüzgeç', 'Pati', 'Tırnak', 'Boynuz'], reason: 'Araba tekerlekle, kuş kanatla ilerler.' },
    { a: 'Sıcak', b: 'Ateş', c: 'Soğuk', answer: 'Buz', pool: ['Buz', 'Güneş', 'Soba', 'Fırın', 'Çay'], reason: 'Ateş sıcak, buz soğuktur.' },
    { a: 'Yağmur', b: 'Şemsiye', c: 'Soğuk', answer: 'Mont', pool: ['Mont', 'Tişört', 'Şort', 'Sandalet', 'Gözlük'], reason: 'Yağmurda şemsiye, soğukta mont kullanırız.' },
  ],
  standard: [
    { a: 'Ressam', b: 'Fırça', c: 'Yazar', answer: 'Kalem', pool: ['Kalem', 'Çekiç', 'Makas', 'Keman', 'Düdük'], reason: 'Ressam fırça ile, yazar kalem ile eser üretir.' },
    { a: 'Kitap', b: 'Kütüphane', c: 'Tablo', answer: 'Müze', pool: ['Müze', 'Stadyum', 'Hastane', 'İstasyon', 'Mutfak'], reason: 'Kitaplar kütüphanede, tablolar müzede sergilenir.' },
    { a: 'Ağaç', b: 'Orman', c: 'Yıldız', answer: 'Galaksi', pool: ['Galaksi', 'Bulut', 'Okyanus', 'Kıta', 'Dağ'], reason: 'Çok sayıda ağaç ormanı, çok sayıda yıldız galaksiyi oluşturur.' },
    { a: 'Termometre', b: 'Sıcaklık', c: 'Saat', answer: 'Zaman', pool: ['Zaman', 'Ağırlık', 'Uzunluk', 'Renk', 'Ses'], reason: 'Termometre sıcaklığı, saat zamanı ölçer.' },
    { a: 'Kaptan', b: 'Gemi', c: 'Pilot', answer: 'Uçak', pool: ['Uçak', 'Tren', 'Otobüs', 'Bisiklet', 'Taksi'], reason: 'Kaptan gemiyi, pilot uçağı yönetir.' },
    { a: 'Buğday', b: 'Ekmek', c: 'Süt', answer: 'Peynir', pool: ['Peynir', 'Şeker', 'Tuz', 'Zeytin', 'Çay'], reason: 'Buğdaydan ekmek, sütten peynir yapılır.' },
    { a: 'Koyun', b: 'Yün', c: 'Arı', answer: 'Bal', pool: ['Bal', 'Süt', 'Yumurta', 'İpek', 'Pamuk'], reason: 'Koyundan yün, arıdan bal elde edilir.' },
    { a: 'Cetvel', b: 'Uzunluk', c: 'Terazi', answer: 'Kütle', pool: ['Kütle', 'Zaman', 'Sıcaklık', 'Yön', 'Hız'], reason: 'Cetvel uzunluğu, terazi kütleyi ölçer.' },
    { a: 'Sayfa', b: 'Kitap', c: 'Tuğla', answer: 'Duvar', pool: ['Duvar', 'Orman', 'Deniz', 'Bulut', 'Güneş'], reason: 'Sayfalar birleşip kitabı, tuğlalar birleşip duvarı oluşturur.' },
    { a: 'İlkbahar', b: 'Yaz', c: 'Sonbahar', answer: 'Kış', pool: ['Kış', 'Nisan', 'Gündüz', 'Pazar', 'Hafta'], reason: 'İlkbahardan sonra yaz, sonbahardan sonra kış gelir.' },
    { a: 'Makinist', b: 'Tren', c: 'Şoför', answer: 'Otobüs', pool: ['Otobüs', 'Uçak', 'Vapur', 'Roket', 'Balon'], reason: 'Makinist treni, şoför otobüsü kullanır.' },
    { a: 'Üçgen', b: 'Üç', c: 'Beşgen', answer: 'Beş', pool: ['Beş', 'Dört', 'Altı', 'İki', 'Sekiz'], reason: 'Üçgenin 3, beşgenin 5 kenarı vardır.' },
    { a: 'Anahtar', b: 'Kilit', c: 'Düğme', answer: 'İlik', pool: ['İlik', 'Çekiç', 'Tarak', 'Silgi', 'Kapak'], reason: 'Anahtar kilide, düğme iliğe geçer.' },
    { a: 'Aşçı', b: 'Mutfak', c: 'Bilim İnsanı', answer: 'Laboratuvar', pool: ['Laboratuvar', 'Bahçe', 'Durak', 'Sinema', 'Kantin'], reason: 'Aşçı mutfakta, bilim insanı laboratuvarda çalışır.' },
  ],
  advanced: [
    { a: 'Tohum', b: 'Ağaç', c: 'Tırtıl', answer: 'Kelebek', pool: ['Kelebek', 'Karınca', 'Arı', 'Örümcek', 'Yılan'], reason: 'Tohum büyüyüp ağaca, tırtıl başkalaşım geçirip kelebeğe dönüşür.' },
    { a: 'Nota', b: 'Melodi', c: 'Harf', answer: 'Kelime', pool: ['Kelime', 'Sayı', 'Resim', 'Renk', 'Soru'], reason: 'Notalar birleşerek melodiyi, harfler birleşerek kelimeyi oluşturur.' },
    { a: 'Mimar', b: 'Plan', c: 'Yönetmen', answer: 'Senaryo', pool: ['Senaryo', 'Tuğla', 'Boya', 'Sahne', 'Bilet'], reason: 'Mimar plana göre, yönetmen senaryoya göre eserini kurar.' },
    { a: 'Pusula', b: 'Yön', c: 'Takvim', answer: 'Tarih', pool: ['Tarih', 'Hız', 'Kütle', 'Hacim', 'Sıcaklık'], reason: 'Pusula yönü, takvim tarihi gösterir.' },
    { a: 'Kök', b: 'Bitki', c: 'Temel', answer: 'Bina', pool: ['Bina', 'Çatı', 'Pencere', 'Bahçe', 'Yol'], reason: 'Kök bitkiyi, temel binayı ayakta tutar.' },
    { a: 'Mikroskop', b: 'Hücre', c: 'Teleskop', answer: 'Gezegen', pool: ['Gezegen', 'Atom', 'Bakteri', 'Kum', 'Yaprak'], reason: 'Mikroskopla çok küçük hücreler, teleskopla çok uzak gezegenler incelenir.' },
    { a: 'Soru', b: 'Yanıt', c: 'Sorun', answer: 'Çözüm', pool: ['Çözüm', 'Hata', 'Başlangıç', 'Kural', 'Deney'], reason: 'Soruya yanıt, soruna çözüm bulunur.' },
    { a: 'Yazar', b: 'Roman', c: 'Besteci', answer: 'Senfoni', pool: ['Senfoni', 'Heykel', 'Fotoğraf', 'Harita', 'Bina'], reason: 'Yazar roman yazar, besteci senfoni besteler.' },
    { a: 'Kare', b: 'Küp', c: 'Daire', answer: 'Küre', pool: ['Küre', 'Üçgen', 'Prizma', 'Çizgi', 'Beşgen'], reason: 'Karenin üç boyutlusu küp, dairenin üç boyutlusu küredir.' },
    { a: 'Oksijen', b: 'Akciğer', c: 'Kan', answer: 'Kalp', pool: ['Kalp', 'Mide', 'Kulak', 'Deri', 'Diş'], reason: 'Akciğer oksijen alışverişini, kalp kan dolaşımını sağlar.' },
    { a: 'Önsöz', b: 'Kitap', c: 'Uvertür', answer: 'Opera', pool: ['Opera', 'Resim', 'Heykel', 'Harita', 'Deney'], reason: 'Önsöz kitabın, uvertür operanın açılış bölümüdür.' },
    { a: 'Harita', b: 'Coğrafya', c: 'Kronoloji', answer: 'Tarih', pool: ['Tarih', 'Müzik', 'Kimya', 'Resim', 'Spor'], reason: 'Harita coğrafyanın, kronoloji tarihin temel aracıdır.' },
    { a: 'Buz', b: 'Katı', c: 'Buhar', answer: 'Gaz', pool: ['Gaz', 'Sıvı', 'Metal', 'Taş', 'Toz'], reason: 'Buz maddenin katı, buhar gaz hâlidir.' },
    { a: 'Üretici', b: 'Tüketici', c: 'Satıcı', answer: 'Alıcı', pool: ['Alıcı', 'Taşıyıcı', 'Yönetici', 'İzleyici', 'Öğrenci'], reason: 'Üretici-tüketici gibi satıcı-alıcı da karşılıklı rollerdir.' },
  ],
};

// YENİ: MEB SÖZEL MANTIK / TÜMDENGELİM (2-4. SINIF)
const VERBAL_DEDUCTIONS = [
  {
    tier: 'standard',
    prompt: 'Ali, Burak’tan uzun; Can ise Ali’den uzundur. Üçü arasında en uzun kimdir?',
    answer: 'Can',
    pool: ['Can', 'Ali', 'Burak', 'Eşit boydalar', 'Bilinmez'],
    explanation: 'Boy sırası kısa → uzun şeklinde Burak < Ali < Can olur. En uzun Can’dır.',
  },
  {
    tier: 'standard',
    prompt: 'Kırmızı kutu mavinin solunda, yeşil kutu ise mavinin sağındadır. Ortadaki kutu hangisidir?',
    answer: 'Mavi',
    pool: ['Mavi', 'Kırmızı', 'Yeşil', 'Sarı', 'Hiçbiri'],
    explanation: 'Soldan sağa dizilim Kırmızı – Mavi – Yeşil olur; ortadaki kutu mavidir.',
  },
  {
    tier: 'standard',
    prompt: 'Elif yarışta Zeynep’ten önce, Deniz ise Elif’ten önce bitirdi. Yarışı kim birinci bitirdi?',
    answer: 'Deniz',
    pool: ['Deniz', 'Elif', 'Zeynep', 'Berabere', 'Bilinmez'],
    explanation: 'Sıralama 1. Deniz, 2. Elif, 3. Zeynep şeklindedir. Birinci Deniz’dir.',
  },
  {
    tier: 'standard',
    prompt: 'Sepetteki tüm elmalar kırmızıdır. Kerem’in elindeki meyve bu sepetten seçilmiş bir elmadır. Hangisi kesin doğrudur?',
    answer: 'Kerem’in elması kırmızıdır',
    pool: ['Kerem’in elması kırmızıdır', 'Kerem’in elması yeşildir', 'Kerem armut seçmiştir', 'Sepet boş kalmıştır', 'Elma ekşidir'],
    explanation: 'Sepetteki bütün elmalar kırmızı olduğu için seçilen elma kesinlikle kırmızıdır.',
  },
  {
    tier: 'standard',
    prompt: 'Ayşe’nin kalemi Berk’inkinden kısa, Ceren’in kalemi Berk’inkinden uzundur. En kısa kalem kimindir?',
    answer: 'Ayşe',
    pool: ['Ayşe', 'Berk', 'Ceren', 'Üçü de eşit', 'Bilinmez'],
    explanation: 'Uzunluk sırası Ayşe < Berk < Ceren olduğundan en kısa kalem Ayşe’nindir.',
  },
  {
    tier: 'standard',
    prompt: 'Pazartesi gününden 2 gün sonra hangi gündür?',
    answer: 'Çarşamba',
    pool: ['Çarşamba', 'Salı', 'Perşembe', 'Cuma', 'Pazar'],
    explanation: 'Pazartesi + 1 gün = Salı, + 2 gün = Çarşamba olur.',
  },
  {
    tier: 'standard',
    prompt: 'Bir rafta kitap defterin üstünde, kalemlik ise defterin altındadır. En altta ne vardır?',
    answer: 'Kalemlik',
    pool: ['Kalemlik', 'Defter', 'Kitap', 'Silgi', 'Cetvel'],
    explanation: 'Yukarıdan aşağıya sıralama: Kitap → Defter → Kalemlik. En altta kalemlik vardır.',
  },
  {
    tier: 'advanced',
    prompt: 'Dört arkadaş sıraya girdi: Mert en önde, Sude en arkada. Ece, Kaan’ın hemen önündedir. Baştan 2. sırada kim vardır?',
    answer: 'Ece',
    pool: ['Ece', 'Kaan', 'Mert', 'Sude', 'Bilinmez'],
    explanation: 'Sıra: 1. Mert, 2. Ece, 3. Kaan, 4. Sude olur. Baştan ikinci Ece’dir.',
  },
  {
    tier: 'advanced',
    prompt: 'Tüm kuşların kanadı vardır. Penguen bir kuştur. Bu iki bilgiden hangisi kesin olarak çıkarılır?',
    answer: 'Penguenin kanadı vardır',
    pool: ['Penguenin kanadı vardır', 'Penguen yüksekten uçar', 'Kanadı olan her canlı kuştur', 'Penguen ormanda yaşar', 'Hiçbiri'],
    explanation: 'Tüm kuşlar kanatlı olduğuna ve penguen bir kuş olduğuna göre penguenin kanadı vardır.',
  },
  {
    tier: 'advanced',
    prompt: 'Bir apartmanda 3 kat var: Aslı en üst katta oturmuyor. Batu 1. katta oturuyor. Duru ise 2. katta oturmuyor. Aslı kaçıncı kattadır?',
    answer: '2. kat',
    pool: ['2. kat', '1. kat', '3. kat', 'Zemin kat', 'Bilinmez'],
    explanation: 'Batu 1. kattadır. Aslı 3. katta oturmadığına göre 2. kattadır; Duru da 3. kattadır.',
  },
  {
    tier: 'advanced',
    prompt: 'Salı, Çarşamba ve Perşembe günlerinde müzik, resim ve spor dersleri var. Spor Perşembe değil; müzik Salı günüdür. Spor hangi gündür?',
    answer: 'Çarşamba',
    pool: ['Çarşamba', 'Salı', 'Perşembe', 'Cuma', 'Pazartesi'],
    explanation: 'Müzik Salı günüdür. Spor Perşembe olamadığına göre Çarşamba günüdür.',
  },
  {
    tier: 'advanced',
    prompt: 'Elma, muz ve armut kırmızı, sarı ve mavi kutularda: Kırmızı kutuda elma yok; sarı kutuda muz var. Elma hangi kutudadır?',
    answer: 'Mavi kutuda',
    pool: ['Mavi kutuda', 'Sarı kutuda', 'Kırmızı kutuda', 'Hepsinde', 'Hiçbirinde'],
    explanation: 'Sarıda muz var, kırmızıda elma olamadığına göre elma üçüncü olan mavi kutudadır.',
  },
];

const DEDUCTION_NAMES = [
  { name: 'Ece', abl: 'Ece’den', gen: 'Ece’nin' },
  { name: 'Kerem', abl: 'Kerem’den', gen: 'Kerem’in' },
  { name: 'Ada', abl: 'Ada’dan', gen: 'Ada’nın' },
  { name: 'Mert', abl: 'Mert’ten', gen: 'Mert’in' },
  { name: 'Defne', abl: 'Defne’den', gen: 'Defne’nin' },
  { name: 'Emir', abl: 'Emir’den', gen: 'Emir’in' },
  { name: 'Zeynep', abl: 'Zeynep’ten', gen: 'Zeynep’in' },
  { name: 'Arda', abl: 'Arda’dan', gen: 'Arda’nın' },
  { name: 'Deniz', abl: 'Deniz’den', gen: 'Deniz’in' },
  { name: 'Can', abl: 'Can’dan', gen: 'Can’ın' },
  { name: 'Elif', abl: 'Elif’ten', gen: 'Elif’in' },
  { name: 'Tuna', abl: 'Tuna’dan', gen: 'Tuna’nın' },
  { name: 'Selin', abl: 'Selin’den', gen: 'Selin’in' },
  { name: 'Bora', abl: 'Bora’dan', gen: 'Bora’nın' },
  { name: 'Mila', abl: 'Mila’dan', gen: 'Mila’nın' },
  { name: 'Yiğit', abl: 'Yiğit’ten', gen: 'Yiğit’in' },
];

const DEDUCTION_WEEKDAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const DEDUCTION_ACTIVITIES = ['müzik', 'resim', 'spor', 'satranç', 'kodlama', 'yüzme', 'tiyatro', 'robotik'];

const DEDUCTION_BOX_COLORS = [
  { adj: 'kırmızı', cap: 'Kırmızı' },
  { adj: 'sarı', cap: 'Sarı' },
  { adj: 'mavi', cap: 'Mavi' },
  { adj: 'yeşil', cap: 'Yeşil' },
  { adj: 'mor', cap: 'Mor' },
  { adj: 'turuncu', cap: 'Turuncu' },
];

const DEDUCTION_OBJECT_TRIOS = [
  ['elma', 'muz', 'armut'],
  ['kalem', 'silgi', 'defter'],
  ['top', 'araba', 'uçurtma'],
  ['kitap', 'boya', 'cetvel'],
  ['çilek', 'kiraz', 'üzüm'],
  ['saat', 'anahtar', 'gözlük'],
];

const DEDUCTION_COMPARE_TRAITS = [
  { more: 'uzun', less: 'kısa', superMore: 'en uzun', superLess: 'en kısa' },
  { more: 'hızlı', less: 'yavaş', superMore: 'en hızlı', superLess: 'en yavaş' },
  { more: 'büyük', less: 'küçük', superMore: 'en büyük', superLess: 'en küçük' },
  { more: 'ağır', less: 'hafif', superMore: 'en ağır', superLess: 'en hafif' },
];

function capitalizeTr(word) {
  if (!word) return '';
  return word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1);
}

// Parametrik MEB BİLSEM sözel mantık / tümdengelim üreticisi (6 farklı kalıp, binlerce benzersiz soru)
function generateParametricVerbalDeduction(tier, index, random) {
  const isAdvanced = tier === 'advanced';
  const templateIdx = (index + randomInt(6, random)) % 6;

  if (templateIdx === 0) {
    // Kalıp 1: 3'lü veya 4'lü sıralama / karşılaştırma
    if (isAdvanced) {
      const [n0, n1, n2, n3, extra] = shuffle(DEDUCTION_NAMES, random).slice(0, 5);
      const askSecond = randomInt(2, random) === 0;
      const answer = askSecond ? n1.name : n2.name;
      return {
        prompt: `Dört arkadaş yarışı art arda bitirdi: ${n0.name} en önde, ${n3.name} en arkada yer aldı. ${n1.name}, ${n2.gen} hemen önündeydi. Yarışı baştan ${askSecond ? '2.' : '3.'} sırada kim bitirmiştir?`,
        answer,
        pool: [n0.name, n1.name, n2.name, n3.name, extra.name],
        explanation: `Sıralama 1. ${n0.name}, 2. ${n1.name}, 3. ${n2.name}, 4. ${n3.name} şeklindedir. Baştan ${askSecond ? '2.' : '3.'} sıradaki ${answer} olur.`,
        template: 'order_4',
      };
    }
    const [n0, n1, n2, extra] = shuffle(DEDUCTION_NAMES, random).slice(0, 4);
    const trait = DEDUCTION_COMPARE_TRAITS[randomInt(DEDUCTION_COMPARE_TRAITS.length, random)];
    const useLess = randomInt(2, random) === 1;
    const clueText = useLess
      ? `${n2.name}, ${n1.abl} daha ${trait.less}. ${n1.name} ise ${n0.abl} daha ${trait.less}.`
      : `${n1.name}, ${n2.abl} daha ${trait.more}. ${n0.name} ise ${n1.abl} daha ${trait.more}.`;
    const askType = randomInt(3, random);
    const answer = askType === 0 ? n0.name : askType === 1 ? n1.name : n2.name;
    const questionTail = askType === 0
      ? `Üçü arasında ${trait.superMore} kimdir?`
      : askType === 1
        ? 'Sıralamada tam ortada kim yer alır?'
        : `Üçü arasında ${trait.superLess} kimdir?`;
    return {
      prompt: `${clueText} ${questionTail}`,
      answer,
      pool: [n0.name, n1.name, n2.name, extra.name, 'Eşitler'],
      explanation: `Sıralama ${trait.superMore} → ${trait.superLess} şeklinde ${n0.name}, ${n1.name}, ${n2.name} olur. Doğru yanıt ${answer}.`,
      template: 'order_3',
    };
  }

  if (templateIdx === 1) {
    // Kalıp 2: Kuyruk / sıra sayısı muhakemesi
    const person = DEDUCTION_NAMES[randomInt(DEDUCTION_NAMES.length, random)];
    const front = (isAdvanced ? 3 : 2) + randomInt(isAdvanced ? 6 : 4, random);
    const back = (isAdvanced ? 3 : 2) + randomInt(isAdvanced ? 6 : 4, random);
    const total = front + back - 1;
    const answer = `${total} kişi`;
    // Klasik BİLSEM tuzağı (front + back = total + 1) öncelikli çeldiriciler arasında yer alır
    const rawNums = [front + back, total - 1, total + 2, total - 2, total + 3]
      .filter((value, idx, arr) => value >= 2 && value !== total && arr.indexOf(value) === idx);
    const pool = rawNums.map((value) => `${value} kişi`);
    return {
      prompt: `Bir sıra oyununda ${person.name} baştan ${front}. sırada, sondan ise ${back}. sıradadır. Bu sırada toplam kaç kişi vardır?`,
      answer,
      pool,
      explanation: `${person.name} hem baştan hem sondan sayıldığı için toplam kişi sayısı ${front} + ${back} − 1 = ${total} kişi olur.`,
      template: 'queue_count',
    };
  }

  if (templateIdx === 2) {
    // Kalıp 3: 3 katlı apartman eleme
    const [p1, p2, p3] = shuffle(DEDUCTION_NAMES, random).slice(0, 3);
    const clues = shuffle([
      `${p1.name} 1. katta oturuyor.`,
      `${p2.name} en üst katta (3. katta) oturmuyor.`,
      `${p3.name} 2. katta oturmuyor.`,
    ], random);
    const askP2 = randomInt(2, random) === 0;
    const targetPerson = askP2 ? p2 : p3;
    const answer = askP2 ? '2. kat' : '3. kat';
    return {
      prompt: `Üç katlı bir apartmanda her katta bir kişi yaşıyor: ${clues.join(' ')} ${targetPerson.name} kaçıncı kattadır?`,
      answer,
      pool: ['1. kat', '2. kat', '3. kat', '4. kat', 'Zemin kat'],
      explanation: `${p1.name} 1. kattadır. ${p2.name} 3. katta oturmadığına göre 2. kattadır; ${p3.name} ise 3. kattadır.`,
      template: 'apartment_3',
    };
  }

  if (templateIdx === 3) {
    // Kalıp 4: 3 gün – 3 etkinlik eşleştirme
    const startDay = randomInt(5, random);
    const [d0, d1, d2] = DEDUCTION_WEEKDAYS.slice(startDay, startDay + 3);
    const [a0, a1, a2] = shuffle(DEDUCTION_ACTIVITIES, random).slice(0, 3);
    const clues = shuffle([
      `${capitalizeTr(a0)} etkinliği ${d0} günüdür.`,
      `${capitalizeTr(a1)} etkinliği ${d2} günü değildir.`,
    ], random);
    const askA1 = randomInt(2, random) === 0;
    const targetAct = askA1 ? a1 : a2;
    const answer = askA1 ? d1 : d2;
    const extraDays = DEDUCTION_WEEKDAYS.filter((day) => day !== d0 && day !== d1 && day !== d2).slice(0, 2);
    return {
      prompt: `${d0}, ${d1} ve ${d2} günlerinde her gün farklı bir tane olmak üzere ${a0}, ${a1} ve ${a2} etkinlikleri var. ${clues.join(' ')} ${capitalizeTr(targetAct)} etkinliği hangi gündür?`,
      answer,
      pool: [d0, d1, d2, ...extraDays],
      explanation: `${capitalizeTr(a0)} ${d0} günüdür. ${capitalizeTr(a1)} ${d2} günü olamadığına göre ${d1} günüdür; ${a2} ise ${d2} gününe kalır.`,
      template: 'schedule_3',
    };
  }

  if (templateIdx === 4) {
    // Kalıp 5: 3 renkli kutu – 3 nesne eleme
    const [c0, c1, c2, c3, c4] = shuffle(DEDUCTION_BOX_COLORS, random).slice(0, 5);
    const trio = DEDUCTION_OBJECT_TRIOS[randomInt(DEDUCTION_OBJECT_TRIOS.length, random)];
    const [o0, o1, o2] = shuffle(trio, random);
    const clues = shuffle([
      `${c1.cap} kutuda ${o1} vardır.`,
      `${c0.cap} kutuda ${o0} yoktur.`,
    ], random);
    const askO0 = randomInt(2, random) === 0;
    const targetObj = askO0 ? o0 : o2;
    const answer = askO0 ? `${c2.cap} kutuda` : `${c0.cap} kutuda`;
    return {
      prompt: `${capitalizeTr(o0)}, ${o1} ve ${o2} ayrı ayrı ${c0.adj}, ${c1.adj} ve ${c2.adj} kutulara konulmuştur. ${clues.join(' ')} ${capitalizeTr(targetObj)} hangi kutudadır?`,
      answer,
      pool: [c0, c1, c2, c3, c4].map((color) => `${color.cap} kutuda`),
      explanation: `${c1.cap} kutuda ${o1} vardır. ${c0.cap} kutuda ${o0} olamadığına göre ${o0} ${c2.adj} kutuda, ${o2} ise ${c0.adj} kutudadır.`,
      template: 'boxes_3',
    };
  }

  // Kalıp 6: Gün ve zaman akıl yürütme
  if (isAdvanced) {
    const todayIdx = randomInt(7, random);
    const delta = 2 + randomInt(2, random);
    const futureIdx = (todayIdx + delta) % 7;
    const askYesterday = randomInt(2, random) === 0;
    const ansIdx = askYesterday ? (todayIdx + 6) % 7 : (todayIdx + 1) % 7;
    const askWord = askYesterday ? 'dün' : 'yarın';
    return {
      prompt: `Bugünden ${delta} gün sonra ${DEDUCTION_WEEKDAYS[futureIdx]} olduğuna göre ${askWord} hangi gündür?`,
      answer: DEDUCTION_WEEKDAYS[ansIdx],
      pool: DEDUCTION_WEEKDAYS,
      explanation: `Bugünden ${delta} gün sonra ${DEDUCTION_WEEKDAYS[futureIdx]} ise bugün ${DEDUCTION_WEEKDAYS[todayIdx]} günüdür; bu nedenle ${askWord} ${DEDUCTION_WEEKDAYS[ansIdx]} olur.`,
      template: 'calendar_shift',
    };
  }
  const baseIdx = randomInt(7, random);
  const delta = 2 + randomInt(3, random);
  const forward = randomInt(2, random) === 0;
  const ansIdx = forward ? (baseIdx + delta) % 7 : (baseIdx - delta + 7) % 7;
  return {
    prompt: `${DEDUCTION_WEEKDAYS[baseIdx]} gününden ${delta} gün ${forward ? 'sonra' : 'önce'} hangi gündür?`,
    answer: DEDUCTION_WEEKDAYS[ansIdx],
    pool: DEDUCTION_WEEKDAYS,
    explanation: `${DEDUCTION_WEEKDAYS[baseIdx]} gününden ${delta} gün ${forward ? 'ileri' : 'geri'} sayıldığında ${DEDUCTION_WEEKDAYS[ansIdx]} günü bulunur.`,
    template: 'calendar_basic',
  };
}

// Dinamik bağlantılı asimetrik 3x3 küp üstten görünüş üreteci (tüm 6 simetrisi kesinlikle farklı 100+ taban şekli)
let CACHED_ASYMMETRIC_FOOTPRINTS = null;

function isConnectedFootprint(cells, allowDiagonal = false) {
  if (cells.length <= 1) return true;
  const visited = new Set([0]);
  const queue = [0];
  while (queue.length > 0) {
    const current = queue.shift();
    const [r1, c1] = cells[current];
    for (let j = 0; j < cells.length; j += 1) {
      if (visited.has(j)) continue;
      const [r2, c2] = cells[j];
      const dr = Math.abs(r1 - r2);
      const dc = Math.abs(c1 - c2);
      const adjacent = allowDiagonal
        ? dr <= 1 && dc <= 1 && dr + dc > 0
        : dr + dc === 1;
      if (adjacent) {
        visited.add(j);
        queue.push(j);
      }
    }
  }
  return visited.size === cells.length;
}

function getAsymmetricTopViewFootprints() {
  if (CACHED_ASYMMETRIC_FOOTPRINTS) return CACHED_ASYMMETRIC_FOOTPRINTS;
  const footprints = [];
  const symmetryModes = ['rotate_90', 'rotate_180', 'rotate_270', 'reflect_horizontal', 'reflect_vertical'];
  for (let mask = 1; mask < 512; mask += 1) {
    const cells = [];
    for (let bit = 0; bit < 9; bit += 1) {
      if (mask & (1 << bit)) {
        cells.push([Math.floor(bit / 3), bit % 3]);
      }
    }
    if (cells.length < 4 || cells.length > 6) continue;
    const rows = new Set(cells.map(([r]) => r));
    const cols = new Set(cells.map(([, c]) => c));
    if (rows.size < 3 || cols.size < 3) continue;
    const connected = cells.length >= 6
      ? isConnectedFootprint(cells, false)
      : isConnectedFootprint(cells, true);
    if (!connected) continue;

    const symmetryKeys = new Set([cellsKey(cells)]);
    for (const mode of symmetryModes) {
      symmetryKeys.add(cellsKey(transformCells(cells, mode)));
    }
    if (symmetryKeys.size === 6) {
      footprints.push(cells);
    }
  }
  CACHED_ASYMMETRIC_FOOTPRINTS = footprints;
  return footprints;
}

const CUBE_NET_LAYOUTS = [
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'B', row: 1, column: 0 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'B', row: 2, column: 0 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'B', row: 1, column: 0 },
    { id: 'C', row: 1, column: 1 },
    { id: 'E', row: 2, column: 1 },
    { id: 'D', row: 2, column: 2 },
    { id: 'F', row: 3, column: 1 },
  ],
  [
    { id: 'B', row: 0, column: 0 },
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'F', row: 3, column: 1 },
  ],
  [
    { id: 'B', row: 0, column: 0 },
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'E', row: 2, column: 1 },
    { id: 'D', row: 2, column: 2 },
    { id: 'F', row: 3, column: 1 },
  ],
  [
    { id: 'A', row: 0, column: 1 },
    { id: 'C', row: 1, column: 1 },
    { id: 'D', row: 1, column: 2 },
    { id: 'E', row: 2, column: 1 },
    { id: 'B', row: 3, column: 0 },
    { id: 'F', row: 3, column: 1 },
  ],
];

const CUBE_PALETTE = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#9333ea', '#0891b2'];
const CUBE_SYMBOLS = ['●', '▲', '■', '◆', '★', '✚'];
const EQUATION_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];

function randomInt(max, random = Math.random) {
  return Math.floor(random() * max);
}

function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1, random);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTierKey(grade, difficulty) {
  if (grade <= 1 || (grade === 2 && difficulty <= 2)) return 'foundation';
  if (grade === 2 || (grade === 3 && difficulty <= 2)) return 'standard';
  return 'advanced';
}

function getWordPairs(grade, difficulty) {
  const tier = getTierKey(grade, difficulty);
  if (tier === 'foundation') return FOUNDATION_ANTONYM_PAIRS;
  if (tier === 'standard') return STANDARD_ANTONYM_PAIRS;
  return ADVANCED_ANTONYM_PAIRS;
}

function getSynonymPairs(grade, difficulty) {
  const tier = getTierKey(grade, difficulty);
  if (tier === 'foundation') return FOUNDATION_SYNONYM_PAIRS;
  if (tier === 'standard') return STANDARD_SYNONYM_PAIRS;
  return ADVANCED_SYNONYM_PAIRS;
}

function makeOptions(answer, pool, optionCount, random, prioritizedCount = 0) {
  const distinctDistractors = [...new Set(pool.filter((value) => value !== answer))];
  const priority = prioritizedCount > 0 ? distinctDistractors.slice(0, prioritizedCount) : [];
  const rest = shuffle(distinctDistractors.slice(priority.length), random);
  const selected = [
    answer,
    ...[...priority, ...rest].slice(0, optionCount - 1),
  ];
  const options = shuffle(selected, random).map((value, index) => ({
    id: OPTION_IDS[index],
    value,
  }));
  return {
    options,
    correctOptionId: options.find((option) => option.value === answer).id,
  };
}

// ======================================================
// ÇOKLU KÂĞIT KATLAMA (single_v, single_h, double_vh, double_two_holes, diagonal)
// ======================================================
function unfoldCuts(foldType, cuts) {
  const pts = [];
  const add = (r, c) => {
    if (!pts.some(([pr, pc]) => pr === r && pc === c)) {
      pts.push([r, c]);
    }
  };

  cuts.forEach(({ row, column }) => {
    if (foldType === 'single_v') {
      add(row, column);
      add(row, 3 - column);
    } else if (foldType === 'single_h') {
      add(row, column);
      add(3 - row, column);
    } else if (foldType === 'diagonal') {
      add(row, column);
      add(column, row);
    } else {
      // double_vh veya double_two_holes
      add(row, column);
      add(row, 3 - column);
      add(3 - row, column);
      add(3 - row, 3 - column);
    }
  });
  return pts;
}

function getHolePatternKey(holes) {
  return holes.map(([row, column]) => `${row},${column}`).sort().join('|');
}

function makeMultiFoldPaperOptions(foldType, cuts, optionCount, random) {
  const correct = unfoldCuts(foldType, cuts);
  const correctKey = getHolePatternKey(correct);
  const priorityTraps = [];
  const candidatePatterns = [];

  if (foldType === 'single_v') {
    // #1 BİLSEM tuzağı: yanlış eksen (yatay yansıma) + tek delik unutma
    priorityTraps.push(unfoldCuts('single_h', [{ row: cuts[0].row % 2, column: cuts[0].column }]));
    priorityTraps.push([[cuts[0].row, cuts[0].column]]);
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        candidatePatterns.push(unfoldCuts('single_v', [{ row: r, column: c }]));
      }
    }
  } else if (foldType === 'single_h') {
    priorityTraps.push(unfoldCuts('single_v', [{ row: cuts[0].row, column: cuts[0].column % 2 }]));
    priorityTraps.push([[cuts[0].row, cuts[0].column]]);
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        candidatePatterns.push(unfoldCuts('single_h', [{ row: r, column: c }]));
      }
    }
  } else if (foldType === 'diagonal') {
    // #1 BİLSEM tuzağı: yatay veya dikey simetri uygulama (köşegen yerine)
    priorityTraps.push([[cuts[0].row, cuts[0].column], [cuts[0].row, 3 - cuts[0].column]]);
    priorityTraps.push([[cuts[0].row, cuts[0].column], [3 - cuts[0].row, cuts[0].column]]);
    const diagSpots = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
    diagSpots.forEach(([r, c]) => {
      candidatePatterns.push(unfoldCuts('diagonal', [{ row: r, column: c }]));
    });
  } else if (foldType === 'double_two_holes') {
    const quadCells = [[0, 0], [0, 1], [1, 0], [1, 1]];
    for (let i = 0; i < quadCells.length; i += 1) {
      for (let j = i + 1; j < quadCells.length; j += 1) {
        candidatePatterns.push(
          unfoldCuts('double_vh', [
            { row: quadCells[i][0], column: quadCells[i][1] },
            { row: quadCells[j][0], column: quadCells[j][1] },
          ])
        );
      }
    }
  } else {
    // Dörde katlamada sadece 2 delik (tek kat açma) tuzağı
    priorityTraps.push(unfoldCuts('single_v', [cuts[0]]));
    priorityTraps.push(unfoldCuts('single_h', [cuts[0]]));
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        candidatePatterns.push(unfoldCuts('double_vh', [{ row: r, column: c }]));
      }
    }
    candidatePatterns.push([[0, 0], [1, 1], [2, 2], [3, 3]]);
    candidatePatterns.push([[0, 3], [1, 2], [2, 1], [3, 0]]);
  }

  const seen = new Set([correctKey]);
  const uniqueDistractors = [];
  for (const pat of [...priorityTraps, ...shuffle(candidatePatterns, random)]) {
    const key = getHolePatternKey(pat);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueDistractors.push(pat);
    }
    if (uniqueDistractors.length >= optionCount - 1) break;
  }

  const optionVisualData = {};
  const pool = uniqueDistractors.slice(0, optionCount - 1).map((holes) => {
    const key = getHolePatternKey(holes);
    optionVisualData[key] = { kind: 'paper_holes', holes };
    return key;
  });
  optionVisualData[correctKey] = { kind: 'paper_holes', holes: correct };
  return { answer: correctKey, pool, optionVisualData, correct };
}

function makeMonotonicCubeStacks(random, maxHeight = 3, gridSize = 3) {
  const stacks = [];
  for (let row = 0; row < gridSize; row += 1) {
    const heights = [];
    for (let column = 0; column < gridSize; column += 1) {
      const upperBound = Math.min(
        maxHeight,
        row > 0 ? stacks[row - 1][column] : maxHeight,
        column > 0 ? heights[column - 1] : maxHeight
      );
      const minH = gridSize === 2 ? 1 : row === 2 && column === 2 && maxHeight <= 2 ? 0 : 1;
      heights.push(minH + randomInt(Math.max(1, upperBound - minH + 1), random));
    }
    stacks.push(heights);
  }
  return stacks;
}

function makeCubeProjectionOptions(heights, optionCount, random) {
  // İzometrik çizimde sağ yüz (+c, koyu lacivert) yönünden bakıldığında sol tarafta ön sıra (r=2), sağ tarafta arka sıra (r=0) görünür
  const correct = [...heights].reverse().map((row) => Math.max(...row));
  const correctKey = correct.join(',');
  // #1 BİLSEM perspektif tuzağı: ters yönden (soldan) bakış sırası
  const reversed = [...correct].reverse();
  const candidates = [];
  for (let column = 0; column < correct.length; column += 1) {
    for (const height of [1, 2, 3]) {
      if (height === correct[column]) continue;
      const candidate = [...correct];
      candidate[column] = height;
      candidates.push(candidate);
    }
  }
  const unique = new Map();
  if (reversed.join(',') !== correctKey) {
    unique.set(reversed.join(','), reversed);
  }
  for (const candidate of shuffle(candidates, random)) {
    const key = candidate.join(',');
    if (key !== correctKey && !unique.has(key)) {
      unique.set(key, candidate);
    }
  }
  const optionVisualData = {};
  const pool = [...unique.keys()].slice(0, optionCount - 1);
  pool.forEach((value) => {
    optionVisualData[value] = { kind: 'cube_projection', heights: value.split(',').map(Number) };
  });
  optionVisualData[correctKey] = { kind: 'cube_projection', heights: correct };
  return { answer: correctKey, pool, optionVisualData, correct };
}

function transformCells(cells, mode) {
  const maxRow = Math.max(...cells.map(([row]) => row));
  const maxColumn = Math.max(...cells.map(([, column]) => column));
  const transformed = cells.map(([row, column]) => {
    if (mode === 'rotate_90') return [column, maxRow - row];
    if (mode === 'rotate_180') return [maxRow - row, maxColumn - column];
    if (mode === 'rotate_270') return [maxColumn - column, row];
    if (mode === 'reflect_horizontal') return [row, maxColumn - column];
    return [maxRow - row, column];
  });
  const minRow = Math.min(...transformed.map(([row]) => row));
  const minColumn = Math.min(...transformed.map(([, column]) => column));
  return transformed
    .map(([row, column]) => [row - minRow, column - minColumn])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function cellsKey(cells) {
  return cells.map(([row, column]) => `${row},${column}`).join('|');
}

function makeTopViewQuestion(grade, level, index, optionCount, random) {
  const footprints = getAsymmetricTopViewFootprints();
  const footprintIdx = (randomInt(footprints.length, random) + index + level) % footprints.length;
  const sourceCells = footprints[footprintIdx]
    .map(([r, c]) => [r, c])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const stacksFlat = Array(9).fill(0);
  sourceCells.forEach(([row, column], cellIdx) => {
    // Yalnızca arka kenar (row=0 veya col=0) hücrelerde yükseklik 2 verilerek ön blokların gizlenmesi engellenir
    const canElevate = level >= 3 && (row === 0 || column === 0) && (cellIdx + row + index) % 2 === 0;
    stacksFlat[row * 3 + column] = canElevate ? 2 : 1;
  });

  const rotate90Top = grade >= 3 && level >= 4 && index % 2 === 1;
  const targetCells = rotate90Top ? transformCells(sourceCells, 'rotate_90') : sourceCells;

  const candidates = ['rotate_90', 'rotate_180', 'rotate_270', 'reflect_horizontal', 'reflect_vertical']
    .map((mode) => transformCells(sourceCells, mode))
    .concat(rotate90Top ? [sourceCells] : [])
    .filter((cells, candidateIndex, all) =>
      cellsKey(cells) !== cellsKey(targetCells) &&
      all.findIndex((other) => cellsKey(other) === cellsKey(cells)) === candidateIndex
    );
  const candidateKeys = new Set([cellsKey(targetCells), ...candidates.map(cellsKey)]);
  for (let row = 0; row < 3 && candidates.length < optionCount - 1; row += 1) {
    for (let column = 0; column < 3 && candidates.length < optionCount - 1; column += 1) {
      if (targetCells.some(([targetRow, targetColumn]) => targetRow === row && targetColumn === column)) continue;
      const altered = [...targetCells, [row, column]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const key = cellsKey(altered);
      if (!candidateKeys.has(key)) {
        candidateKeys.add(key);
        candidates.push(altered);
      }
    }
  }
  const choices = shuffle([
    { cells: targetCells, correct: true },
    ...shuffle(candidates, random).slice(0, optionCount - 1).map((cells) => ({ cells, correct: false })),
  ], random);
  let correctOptionId = 'A';
  const options = choices.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: { kind: 'top_view', gridSize: 3, cells: choice.cells },
    };
  });
  return {
    id: `logic_spatial_top_${grade}_${level}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'spatial',
    grade,
    level,
    difficulty: level,
    ruleType: 'cube_top_view',
    audioKey: rotate90Top ? 'prompt_cube_top_rotate' : 'prompt_cube_top',
    promptText: rotate90Top
      ? 'Küp yığınının üstten görünüşü saat yönünde 90° döndürülürse hangisi elde edilir?'
      : 'Küp yığınına tam üstten bakınca hangi kareler dolu görünür?',
    voiceText: rotate90Top
      ? 'Küp yığınının üstten görünüşünü zihninde saat yönünde çeyrek tur döndür ve doğru seçeneği bul.'
      : 'Küp yığınına tam üstten bak. Dolu karelerin görünüşünü seç.',
    explanation: rotate90Top
      ? 'Önce dolu karelerin üstten planını çıkar, sonra tabloyu saat yönünde 90 derece (bir çeyrek tur) döndür.'
      : 'Üstten görünüşte küplerin yüksekliği değil, yalnızca hangi karelerin dolu olduğu görünür.',
    visualData: {
      kind: 'cube_stack',
      stacks: [stacksFlat.slice(0, 3), stacksFlat.slice(3, 6), stacksFlat.slice(6, 9)],
    },
    options,
    correctOptionId,
    questionData: {
      mode: 'cube_top_view',
      subMode: rotate90Top ? 'rotated_90_top_view' : 'direct_top_view',
      occupiedCells: targetCells,
    },
  };
}

function makeCubeNetQuestion(grade, level, index, optionCount, random) {
  const maxLayouts = grade === 1 ? 2 : level <= 3 ? 3 : CUBE_NET_LAYOUTS.length;
  const layoutIdx = (randomInt(maxLayouts, random) + index + level) % maxLayouts;
  const shuffledColors = shuffle(CUBE_PALETTE, random);
  const shuffledSymbols = shuffle(CUBE_SYMBOLS, random);
  const faces = CUBE_NET_LAYOUTS[layoutIdx].map((face, faceIdx) => ({
    ...face,
    color: shuffledColors[faceIdx],
    symbol: shuffledSymbols[faceIdx],
  }));
  const byId = Object.fromEntries(faces.map((face) => [face.id, face]));
  // İlk 3 çeldirici de A üstte / C önde koşulunu sağlar; böylece 4 şıkta hiçbir seçenek katlamadan elenemez
  const primaryDistractors = [
    { top: 'A', front: 'C', right: 'B' },
    { top: 'A', front: 'C', right: 'E' },
    { top: 'A', front: 'C', right: 'F' },
  ];
  const extraDistractors = [
    { top: 'A', front: 'D', right: 'C' },
    { top: 'A', front: 'F', right: 'D' },
  ];
  const orderedDistractors = [
    ...shuffle(primaryDistractors, random),
    ...shuffle(extraDistractors, random),
  ];
  const selected = shuffle([
    { top: 'A', front: 'C', right: 'D', correct: true },
    ...orderedDistractors.slice(0, optionCount - 1),
  ], random);
  let correctOptionId = 'A';
  const options = selected.map((choice, choiceIndex) => {
    const id = OPTION_IDS[choiceIndex];
    if (choice.correct) correctOptionId = id;
    return {
      id,
      visualData: {
        kind: 'cube_faces',
        top: byId[choice.top],
        front: byId[choice.front],
        right: byId[choice.right],
      },
    };
  });
  return {
    id: `logic_spatial_net_${grade}_${level}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'spatial',
    grade,
    level,
    difficulty: level,
    ruleType: 'cube_net',
    audioKey: 'prompt_cube_net',
    promptText: `Küp açınımı katlanınca ${byId.A.symbol} üstte, ${byId.C.symbol} önde olursa hangi küp oluşur?`,
    voiceText: 'Küp açınımını zihninde katla. Üst, ön ve sağ yüzleri doğru eşleşen küpü seç.',
    explanation: `Açınım katlandığında ${byId.B.symbol} ile ${byId.D.symbol}, ${byId.A.symbol} ile ${byId.E.symbol}, ${byId.C.symbol} ile ${byId.F.symbol} karşılıklı yüzler olur; sağ yüzde ${byId.D.symbol} görünür.`,
    visualData: { kind: 'cube_net', faces },
    options,
    correctOptionId,
    questionData: { mode: 'cube_net', layoutIdx, topFace: 'A', frontFace: 'C', rightFace: 'D' },
  };
}

// YENİ: MEB SAYI MATRİSİ (2x2 ve 3x3 Tablo İçi Sayı İlişkisi)
function makeNumberMatrixQuestion(grade, difficulty, index, optionCount, random) {
  const is3x3 = grade >= 2 && (difficulty >= 4 || (grade >= 3 && difficulty >= 3));
  let matrix;
  let answer;
  let explanation;
  const nearTraps = [];

  if (!is3x3) {
    const a = 2 + randomInt(grade === 1 ? 5 : 8, random);
    const stepH = 2 + randomInt(grade === 1 ? 3 : 5, random);
    let stepV = 2 + randomInt(grade === 1 ? 4 : 6, random);
    if (stepV === stepH) stepV += 2;
    matrix = [
      [a, a + stepH],
      [a + stepV, null],
    ];
    answer = a + stepV + stepH;
    // Yakın çeldiriciler: yatay artışı iki kez eklemek veya dikey artışı iki kez eklemek
    nearTraps.push(a + stepV + stepV, a + stepH + stepH);
    explanation = `Her satırda sağdaki sayı soldakinden ${stepH} fazladır (yukarıdan aşağı da +${stepV} artar). ${a + stepV} + ${stepH} = ${answer}.`;
  } else {
    const useSumRule = index % 2 === 0;
    if (useSumRule) {
      const r0a = 2 + randomInt(7, random);
      const r0b = 3 + randomInt(7, random);
      const r1a = 4 + randomInt(8, random);
      const r1b = 2 + randomInt(8, random);
      const r2a = 3 + randomInt(9, random);
      const r2b = 4 + randomInt(9, random);
      matrix = [
        [r0a, r0b, r0a + r0b],
        [r1a, r1b, r1a + r1b],
        [r2a, r2b, null],
      ];
      answer = r2a + r2b;
      nearTraps.push(answer + 1, answer - 1, Math.abs(r2a - r2b) + r2b);
      explanation = `Her satırda ilk iki sayının toplamı üçüncü sayıyı verir: ${r2a} + ${r2b} = ${answer}.`;
    } else {
      const start = 2 + randomInt(6, random);
      const stepC = 2 + randomInt(4, random);
      let stepR = 3 + randomInt(5, random);
      if (stepR === stepC) stepR += 2;
      matrix = [
        [start, start + stepC, start + 2 * stepC],
        [start + stepR, start + stepR + stepC, start + stepR + 2 * stepC],
        [start + 2 * stepR, start + 2 * stepR + stepC, null],
      ];
      answer = start + 2 * stepR + 2 * stepC;
      nearTraps.push(start + 2 * stepR + stepC + stepR, answer - 1, answer + 1);
      explanation = `Her satırda sayılar soldan sağa +${stepC}, yukarıdan aşağı +${stepR} artar. Eksik sayı ${answer} olur.`;
    }
  }

  const spread = [-4, -3, -2, -1, 1, 2, 3, 4].map((d) => answer + d);
  const pool = [...nearTraps, ...spread].filter((v) => Number.isFinite(v) && v > 0 && v !== answer);
  const { options, correctOptionId } = makeOptions(answer, pool, optionCount, random, 2);

  return {
    id: `logic_nummatrix_${grade}_${difficulty}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'number_sequence',
    grade,
    level: difficulty,
    difficulty,
    ruleType: 'number_matrix',
    promptText: 'Sayı tablosundaki kuralı bul. Soru işareti (?) yerine hangi sayı gelmelidir?',
    voiceText: 'Sayı tablosundaki satır ve sütun ilişkisine bak. Soru işareti yerine hangi sayı gelmelidir?',
    explanation,
    visualData: { kind: 'number_matrix', matrix },
    options,
    correctOptionId,
    questionData: { mode: 'number_matrix', matrix, answer },
  };
}

// YENİ: MEB ŞEKİL–SAYI EŞİTLİĞİ (Görsel Denklem)
function makeSymbolEquationQuestion(grade, difficulty, index, optionCount, random) {
  const [s1, s2, s3] = shuffle(EQUATION_SHAPES, random).slice(0, 3);
  const [c1, c2, c3] = shuffle(CUBE_PALETTE, random).slice(0, 3);
  const maxRange = grade === 1 ? 4 : difficulty >= 4 ? 8 : 5;
  const aVal = 2 + randomInt(maxRange, random);
  let bVal = 2 + randomInt(maxRange, random);
  if (bVal === aVal) bVal = aVal + 2;
  let cVal = 1 + randomInt(maxRange + 1, random);
  while (cVal === aVal || cVal === bVal) cVal += 1;

  const itemA = { shape: s1, color: c1 };
  const itemB = { shape: s2, color: c2 };
  const itemC = { shape: s3, color: c3 };

  let equations;
  let answer;
  let explanation;
  const nearTraps = [];

  if (grade === 1 || difficulty <= 3) {
    equations = [
      { left: itemA, right: itemA, op: '+', result: aVal + aVal },
      { left: itemA, right: itemB, op: '+', result: aVal + bVal },
      { left: itemB, right: itemB, op: '+', result: '?' },
    ];
    answer = bVal + bVal;
    nearTraps.push(aVal + bVal, bVal, answer + 2);
    explanation = `İlk satırdan ilk şekil ${aVal} bulunur. İkinci satırdan diğer şekil ${aVal + bVal} − ${aVal} = ${bVal} olur. İkisinin toplamı ${bVal} + ${bVal} = ${answer}.`;
  } else {
    equations = [
      { left: itemA, right: itemA, op: '+', result: aVal + aVal },
      { left: itemA, right: itemB, op: '+', result: aVal + bVal },
      { left: itemB, right: itemC, op: '+', result: bVal + cVal },
      { left: itemA, right: itemC, op: '+', result: '?' },
    ];
    answer = aVal + cVal;
    nearTraps.push(bVal + cVal, aVal + bVal, cVal + cVal);
    explanation = `Sırayla şekiller ${aVal}, ${bVal} ve ${cVal} değerindedir. Son satırda ${aVal} + ${cVal} = ${answer} bulunur.`;
  }

  const spread = [-4, -3, -2, -1, 1, 2, 3, 4].map((d) => answer + d);
  const pool = [...nearTraps, ...spread].filter((v) => Number.isFinite(v) && v > 0 && v !== answer);
  const { options, correctOptionId } = makeOptions(answer, pool, optionCount, random, 2);

  return {
    id: `logic_symboleq_${grade}_${difficulty}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    category: 'number_sequence',
    grade,
    level: difficulty,
    difficulty,
    ruleType: 'symbol_equation',
    promptText: 'Her şekil bir sayıyı temsil ediyor. Son satırdaki soru işareti (?) yerine hangi sayı gelmelidir?',
    voiceText: 'Üstteki eşitliklerden her şeklin değerini bul. En alttaki işlemin sonucu kaçtır?',
    explanation,
    visualData: { kind: 'symbol_equation', equations },
    options,
    correctOptionId,
    questionData: { mode: 'symbol_equation', aVal, bVal, cVal, answer },
  };
}

export function validateLogicQuestion(question, expectedOptionCount, config = {}) {
  if (!question || typeof question !== 'object' || !Array.isArray(question.options)) return false;
  if (expectedOptionCount && question.options.length !== expectedOptionCount) return false;
  if (!question.promptText || typeof question.promptText !== 'string') return false;

  const correctOpts = question.options.filter((opt) => opt.id === question.correctOptionId);
  if (correctOpts.length !== 1) return false;

  const optKeys = question.options.map((opt) => {
    if (opt.visualData !== undefined) return `v:${JSON.stringify(opt.visualData)}`;
    if (opt.value !== undefined && opt.value !== null) {
      return `t:${String(opt.value).trim().toLocaleLowerCase('tr-TR')}`;
    }
    return '';
  });
  if (optKeys.some((k) => !k) || new Set(optKeys).size !== optKeys.length) return false;

  if (question.category === 'spatial') {
    const visualOnly = Boolean(config?.visualOnly) || question.grade === 1;
    if (visualOnly) {
      if (!question.visualData) return false;
      if (question.questionData?.mode === 'opposite_faces' || question.questionData?.subMode === 'missing_to_prism') {
        return false;
      }
    }
  }

  return true;
}

function buildCoreLogicQuestion(category, normalizedGrade, index, normalizedDifficulty, optionCount, random, config = {}) {
  let promptText;
  let answer;
  let explanation;
  let pool;
  let questionData = {};
  let visualData = null;
  let optionVisualData = {};
  let audioKey = '';
  let ruleType = '';
  let prioritizedDistractorCount = 0;

  if (category === 'spatial') {
    const visualOnly = Boolean(config?.visualOnly) || normalizedGrade === 1;
    // SINIF-TEMELLİ 5 SEVİYELİ UZAMSAL ZORLUK MERDİVENİ
    // 1. Sınıf: L1-2 somut küp sayma + tek katlama + üstten görünüş; L3 sağdan görünüş eklenir; L4-5 çift katlama ve temel küp açınımı (sözel/ters soru yok)
    // 2. Sınıf: L1-2 tek/çift katlama + sağdan görünüş; L3 temel küp açınımı; L4-5 ileri katlama
    // 3-4. Sınıf: L4-5 döndürülmüş üstten görünüş, 2 delik/köşegen katlama, 6 açınım (+ visualOnly değilse L5 karşılıklı yüzler / büyük küpe tamamlama)
    const modeMapByLevel = normalizedGrade === 1
      ? {
          1: ['cube_count', 'paper_fold', 'top_view'],
          2: ['cube_count', 'paper_fold', 'top_view'],
          3: ['cube_count', 'paper_fold', 'top_view', 'right_view'],
          4: ['cube_count', 'right_view', 'paper_fold', 'top_view', 'cube_net'],
          5: ['cube_net', 'paper_fold', 'top_view', 'right_view', 'cube_count'],
        }
      : {
          1: ['cube_count', 'paper_fold', 'top_view'],
          2: ['cube_count', 'paper_fold', 'top_view', 'right_view'],
          3: ['cube_count', 'right_view', 'paper_fold', 'top_view', 'cube_net'],
          4: ['right_view', 'paper_fold', 'top_view', 'cube_net', 'cube_count'],
          5: visualOnly
            ? ['cube_net', 'paper_fold', 'top_view', 'right_view', 'cube_count']
            : ['cube_net', 'paper_fold', 'top_view', 'right_view', 'cube_count', 'opposite_faces'],
        };
    const allowedModes = modeMapByLevel[normalizedDifficulty] || modeMapByLevel[3];
    const selectedMode = allowedModes[index % allowedModes.length];

    if (selectedMode === 'opposite_faces' && !visualOnly) {
      const faceIndex = (Math.floor(index / 6) + normalizedDifficulty + randomInt(3, random)) % 3;
      const facePairs = [
        ['ön yüz', 'arka yüz'],
        ['sol yüz', 'sağ yüz'],
        ['üst yüz', 'alt yüz'],
      ];
      const flip = (index + normalizedGrade) % 2 === 1;
      const [face, opposite] = flip ? [facePairs[faceIndex][1], facePairs[faceIndex][0]] : facePairs[faceIndex];
      answer = opposite;
      audioKey = 'prompt_cube_opposite';
      ruleType = 'opposite_faces';
      promptText = `Bir küpte “${face}” yüzünün tam karşısında hangi yüz bulunur?`;
      explanation = `Küpün karşılıklı yüz çiftleri: ön-arka, sol-sağ ve üst-alt. Bu nedenle cevap “${opposite}”dır.`;
      pool = CUBE_FACES.filter((f) => f !== face);
      questionData = { mode: 'opposite_faces', face };
    } else if (selectedMode === 'cube_count') {
      const maxH = normalizedDifficulty <= 1 || (normalizedGrade === 1 && normalizedDifficulty <= 2) ? 2 : 3;
      const gSize = normalizedGrade === 1 && normalizedDifficulty <= 2 ? 2 : 3;
      const stacks = makeMonotonicCubeStacks(random, maxH, gSize);
      const total = stacks.flat().reduce((sum, height) => sum + height, 0);
      const askMissing = !visualOnly && normalizedDifficulty >= 5 && gSize === 3 && total < 27 && index % 2 === 0;
      if (askMissing) {
        const targetVolume = 27;
        const missing = targetVolume - total;
        answer = missing;
        audioKey = 'prompt_cube_missing';
        ruleType = 'cube_missing';
        promptText = 'Bu yapıyı 3×3×3 boyutunda eksiksiz büyük bir küpe tamamlamak için en az kaç küp daha gerekir?';
        explanation = `Tam bir 3×3×3 küp 27 birim küpten oluşur. Yapıda ${total} küp olduğu için 27 − ${total} = ${missing} küp daha gerekir.`;
        pool = [-1, 1, -2, 2, -3, 3, 4]
          .map((offset) => missing + offset)
          .filter((value) => value >= 1);
        prioritizedDistractorCount = 2;
        visualData = { kind: 'cube_stack', stacks };
        questionData = { mode: 'cube_stack_count', subMode: 'missing_to_prism', total, missing };
      } else {
        answer = total;
        audioKey = 'prompt_cube_count';
        ruleType = 'cube_count';
        promptText = 'Yığındaki bütün küpleri say. Alttaki, görünmeyen küpleri de unutma.';
        explanation = `Sütunlardaki küp yüksekliklerini topladığında ${total} küp eder.`;
        pool = [-1, 1, -2, 2, 3, 4]
          .map((offset) => total + offset)
          .filter((value) => value >= 1);
        prioritizedDistractorCount = 2;
        visualData = { kind: 'cube_stack', stacks };
        questionData = { mode: 'cube_stack_count', total };
      }
    } else if (selectedMode === 'right_view') {
      const heights = makeMonotonicCubeStacks(random, normalizedGrade === 1 ? 2 : 3, 3);
      const projection = makeCubeProjectionOptions(heights, optionCount, random);
      answer = projection.answer;
      pool = projection.pool;
      optionVisualData = projection.optionVisualData;
      audioKey = 'prompt_cube_right';
      ruleType = 'cube_right_view';
      promptText = 'Küp yığınına sağdan (koyu yüzlerden) bak. Soldan sağa her sıradaki en yüksek kuleyi gösteren görünümü seç.';
      explanation = `Sağdan bakınca soldan sağa (önden arkaya) her sıranın en yüksek kulesi görünür: ${projection.correct.join(', ')}.`;
      visualData = { kind: 'cube_stack', stacks: heights };
      questionData = { mode: 'cube_right_view', projection: projection.correct };
    } else if (selectedMode === 'paper_fold') {
      // Sınıf & seviyeye göre katlama türü: 1. sınıf L1-3 tek kat, L4-5 çift kat; 2-4. sınıf L4-5 köşegen ve 2 delik açılır
      let foldType = 'double_vh';
      let cuts = [];
      let foldPrompt = 'Kare kâğıt ortadan dikey ve yatay katlandı. Katlı kâğıttaki deliği açınca delikler nasıl görünür?';
      let foldExplain = 'Delik iki kat çizgisinde yansır ve açıldığında 4 simetrik konumda görünür.';

      if (normalizedDifficulty === 1 || (normalizedGrade === 1 && normalizedDifficulty <= 3)) {
        foldType = index % 2 === 0 ? 'single_v' : 'single_h';
        cuts = foldType === 'single_v'
          ? [{ row: randomInt(4, random), column: randomInt(2, random) }]
          : [{ row: randomInt(2, random), column: randomInt(4, random) }];
        foldPrompt = foldType === 'single_v'
          ? 'Kare kâğıt ortadan dikey olarak ikiye katlanıp delindi. Kâğıt açılınca delikler nerede görünür?'
          : 'Kare kâğıt ortadan yatay olarak ikiye katlanıp delindi. Kâğıt açılınca delikler nerede görünür?';
        foldExplain = 'Kâğıt tek bir kat çizgisinden katlandığı için açıldığında delik kat çizgisinin tam karşısına yansır (2 delik oluşur).';
      } else if (normalizedDifficulty === 2) {
        foldType = index % 2 === 0 ? 'single_v' : 'double_vh';
        cuts = foldType === 'single_v'
          ? [{ row: randomInt(4, random), column: randomInt(2, random) }]
          : [{ row: randomInt(2, random), column: randomInt(2, random) }];
        if (foldType === 'single_v') {
          foldPrompt = 'Kare kâğıt ortadan dikey olarak ikiye katlanıp delindi. Kâğıt açılınca delikler nasıl görünür?';
          foldExplain = 'Delik dikey kat çizgisinin tam karşısına yansır ve 2 delik oluşur.';
        }
      } else if (normalizedDifficulty === 3 || normalizedGrade === 1) {
        foldType = 'double_vh';
        cuts = [{ row: randomInt(2, random), column: randomInt(2, random) }];
      } else if (normalizedDifficulty === 4) {
        foldType = index % 2 === 0 ? 'diagonal' : 'double_vh';
        if (foldType === 'diagonal') {
          const diagSpots = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
          const [r, c] = diagSpots[randomInt(diagSpots.length, random)];
          cuts = [{ row: r, column: c }];
          foldPrompt = 'Kare kâğıt köşegeni boyunca üçgen şeklinde katlanıp delindi. Kâğıt açılınca delikler nerede görünür?';
          foldExplain = 'Köşegen katlamada delik çapraz kat çizgisinin tam karşısına simetrik olarak yansır.';
        } else {
          cuts = [{ row: randomInt(2, random), column: randomInt(2, random) }];
        }
      } else {
        foldType = index % 2 === 0 ? 'double_two_holes' : 'diagonal';
        if (foldType === 'double_two_holes') {
          const quadCells = shuffle([[0, 0], [0, 1], [1, 0], [1, 1]], random);
          cuts = [
            { row: quadCells[0][0], column: quadCells[0][1] },
            { row: quadCells[1][0], column: quadCells[1][1] },
          ];
          foldPrompt = 'Dörde katlanmış kare kâğıtta iki farklı delik açıldı. Kâğıt tamamen açılınca delikler nasıl görünür?';
          foldExplain = 'Her iki delik de hem dikey hem yatay kat çizgilerinden yansıyarak toplam 8 simetrik delik oluşturur.';
        } else {
          const diagSpots = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
          const [r, c] = diagSpots[randomInt(diagSpots.length, random)];
          cuts = [{ row: r, column: c }];
          foldPrompt = 'Kare kâğıt köşegeni boyunca üçgen şeklinde katlanıp delindi. Kâğıt açılınca delikler nerede görünür?';
          foldExplain = 'Köşegen katlamada delik çapraz çizginin tam karşısına yansır.';
        }
      }

      const paperFold = makeMultiFoldPaperOptions(foldType, cuts, optionCount, random);
      answer = paperFold.answer;
      pool = paperFold.pool;
      optionVisualData = paperFold.optionVisualData;
      audioKey = 'prompt_paper_fold';
      ruleType = 'paper_folding';
      promptText = foldPrompt;
      explanation = foldExplain;
      visualData = { kind: 'paper_fold', fold: foldType, foldType, cut: cuts[0], cuts };
      questionData = { mode: 'paper_folding', fold: foldType, foldType, cut: cuts[0], cuts };
    } else if (selectedMode === 'top_view') {
      return makeTopViewQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    } else {
      return makeCubeNetQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    }
  } else if (category === 'number_sequence') {
    // Seviye 1-5 gerçek BİLSEM sayısal mantık merdiveni:
    const modePlanByLevel = {
      1: ['increasing', 'decreasing'],
      2: ['increasing', 'decreasing', 'alternating', 'number_matrix'],
      3: ['increasing_steps', 'alternating', 'number_matrix', 'symbol_equation'],
      4: normalizedGrade <= 2
        ? ['increasing_steps', 'alternating', 'number_matrix', 'symbol_equation']
        : ['increasing_steps', 'multiplication', 'number_matrix', 'symbol_equation'],
      5: normalizedGrade <= 2
        ? ['increasing_steps', 'alternating', 'multiplication', 'number_matrix', 'symbol_equation']
        : ['multiplication', 'square_numbers', 'triangular_numbers', 'number_matrix', 'symbol_equation'],
    };
    const allowedModes = modePlanByLevel[normalizedDifficulty] || modePlanByLevel[1];
    const selectedSeqMode = allowedModes[index % allowedModes.length];

    if (selectedSeqMode === 'number_matrix') {
      return makeNumberMatrixQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    }
    if (selectedSeqMode === 'symbol_equation') {
      return makeSymbolEquationQuestion(normalizedGrade, normalizedDifficulty, index, optionCount, random);
    }

    let sequence;
    let rule;
    const ruleTraps = [];
    ruleType = `seq_${selectedSeqMode}`;

    if (selectedSeqMode === 'increasing') {
      const step = 2 + ((index + normalizedDifficulty + randomInt(3, random)) % (normalizedGrade === 1 ? 4 : 6));
      const start = 2 + randomInt(normalizedGrade === 1 ? 6 : 9, random);
      sequence = Array.from({ length: 5 }, (_, position) => start + position * step);
      answer = start + sequence.length * step;
      ruleTraps.push(answer - 1, answer + 1, answer + step);
      rule = `Her adımda +${step} artar`;
    } else if (selectedSeqMode === 'decreasing') {
      const step = 2 + ((index + normalizedDifficulty + randomInt(3, random)) % (normalizedGrade === 1 ? 3 : 5));
      const start = step * 6 + 4 + randomInt(normalizedGrade === 1 ? 6 : 10, random);
      sequence = Array.from({ length: 5 }, (_, position) => start - position * step);
      answer = start - sequence.length * step;
      ruleTraps.push(answer - 1, answer + 1, sequence[4] + step);
      rule = `Her adımda -${step} azalır`;
    } else if (selectedSeqMode === 'increasing_steps') {
      const start = 1 + randomInt(6, random);
      const firstJump = 1 + (normalizedDifficulty >= 3 ? randomInt(2, random) : 0);
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + firstJump + position - 1);
      }
      const prevDiff = sequence[4] - sequence[3];
      answer = sequence[4] + firstJump + 4;
      // #1 BİLSEM tuzağı: artışın büyüdüğünü unutup son farkı tekrar eklemek
      ruleTraps.push(sequence[4] + prevDiff, answer + 1, answer - 1);
      rule = `Artış miktarı her adımda 1 büyür (+${firstJump}, +${firstJump + 1}, +${firstJump + 2}, …)`;
    } else if (selectedSeqMode === 'alternating') {
      const stepPairs = [[3, -1], [4, -2], [5, -2], [4, -1], [6, -2]];
      const steps = stepPairs[(index + normalizedDifficulty + randomInt(stepPairs.length, random)) % stepPairs.length];
      const start = 3 + randomInt(6, random);
      sequence = [start];
      for (let position = 1; position < 5; position += 1) {
        sequence.push(sequence[position - 1] + steps[(position - 1) % 2]);
      }
      answer = sequence[4] + steps[0];
      // #1 BİLSEM tuzağı: çift adımlı örüntüde yanlış adımı (steps[1]) uygulamak
      ruleTraps.push(sequence[4] + steps[1], answer - 1, answer + 1);
      rule = `Sırayla +${steps[0]} artar, ${steps[1]} azalır`;
    } else if (selectedSeqMode === 'multiplication') {
      const multiplier = normalizedGrade >= 3 && normalizedDifficulty >= 4 && index % 2 === 1 ? 3 : 2;
      // 3x çarpmada yaşa uygun sayı aralığı (1, 3, 9, 27 -> 81)
      const seqLen = multiplier === 3 ? 4 : 5;
      const start = multiplier === 3 ? 1 : 2 + randomInt(3, random);
      sequence = Array.from({ length: seqLen }, (_, position) => start * (multiplier ** position));
      const last = sequence[sequence.length - 1];
      const prev = sequence[sequence.length - 2];
      answer = last * multiplier;
      // #1 BİLSEM tuzağı: çarpmak yerine son farkı toplamak
      ruleTraps.push(last + (last - prev), last + prev, answer - last / 2);
      rule = `Her sayı ${multiplier} ile çarpılır`;
    } else if (selectedSeqMode === 'square_numbers') {
      const offset = 1 + randomInt(3, random);
      sequence = Array.from({ length: 5 }, (_, position) => (position + offset) ** 2);
      answer = (5 + offset) ** 2;
      const prevDiff = sequence[4] - sequence[3];
      ruleTraps.push(sequence[4] + prevDiff, answer - 1, answer + 2);
      rule = `Sayılar sırasıyla ${offset}’den başlayarak ardışık sayıların kareleridir`;
    } else {
      const offset = 1 + randomInt(3, random);
      sequence = Array.from({ length: 5 }, (_, position) => {
        const n = position + offset;
        return (n * (n + 1)) / 2;
      });
      const nextN = 5 + offset;
      answer = (nextN * (nextN + 1)) / 2;
      const prevDiff = sequence[4] - sequence[3];
      ruleTraps.push(sequence[4] + prevDiff, answer - 1, answer + 1);
      rule = `Üçgensel sayı dizisi: artışlar sırasıyla +${offset + 1}, +${offset + 2}, +${offset + 3}… şeklinde büyür`;
    }
    promptText = `Sayı dizisindeki kuralı bul: ${sequence.join(', ')}, ?`;
    explanation = `${rule}. Sıradaki sayı ${answer}.`;
    const spread = answer > 30 ? [-4, -2, -1, 1, 2, 4, 6] : [-3, -2, -1, 1, 2, 3, 4];
    pool = [...ruleTraps, ...spread.map((delta) => answer + delta)]
      .map((v) => Math.round(v))
      .filter((v) => Number.isFinite(v) && v > 0 && v !== answer);
    prioritizedDistractorCount = 2;
    questionData = {
      mode: selectedSeqMode,
      sequence,
      answer,
    };
  } else if (category === 'verbal_antonym') {
    const tier = getTierKey(normalizedGrade, normalizedDifficulty);
    // 2-4. sınıfta 5 gerçek BİLSEM sözel türü: Zıt, Eş, Sınıflama, Sözel Analoji + Sözel Mantık/Tümdengelim
    const useDeduction = normalizedGrade >= 2 || normalizedDifficulty >= 3;
    const verbalMode = index % (useDeduction ? 5 : 4);

    if (verbalMode === 0) {
      const pairs = getWordPairs(normalizedGrade, normalizedDifficulty);
      const [word, expected] = pairs[(Math.floor(index / 4) + normalizedDifficulty + randomInt(pairs.length, random)) % pairs.length];
      answer = expected;
      ruleType = 'antonym';
      promptText = `“${word}” kelimesinin zıt anlamlısı hangisidir?`;
      explanation = `“${word}” kelimesinin zıt anlamlısı “${expected}” kelimesidir.`;
      pool = pairs.flat().filter((candidate) => candidate !== word && candidate !== expected);
      questionData = { mode: 'antonym', word };
    } else if (verbalMode === 1) {
      const pairs = getSynonymPairs(normalizedGrade, normalizedDifficulty);
      const [word, expected] = pairs[(Math.floor(index / 4) + normalizedDifficulty + randomInt(pairs.length, random)) % pairs.length];
      answer = expected;
      ruleType = 'synonym';
      promptText = `“${word}” kelimesinin eş anlamlısı hangisidir?`;
      explanation = `“${word}” ve “${expected}” aynı anlama gelen eş anlamlı kelimelerdir.`;
      pool = pairs.flat().filter((candidate) => candidate !== word && candidate !== expected);
      questionData = { mode: 'synonym', word };
    } else if (verbalMode === 2) {
      const groups = CLASSIFICATION_GROUPS[tier];
      const group = groups[(Math.floor(index / 4) + normalizedDifficulty + randomInt(groups.length, random)) % groups.length];
      answer = group.odd;
      ruleType = 'verbal_classification';
      promptText = 'Aşağıdaki kavramlardan hangisi diğerlerinden farklı bir gruba aittir?';
      explanation = group.reason;
      pool = group.items;
      questionData = { mode: 'classification', odd: group.odd };
    } else if (verbalMode === 3) {
      const analogies = VERBAL_ANALOGIES[tier];
      const item = analogies[(Math.floor(index / 4) + normalizedDifficulty + randomInt(analogies.length, random)) % analogies.length];
      answer = item.answer;
      ruleType = 'verbal_analogy';
      promptText = `“${item.a} → ${item.b}” ilişkisi gibi, “${item.c} → ?” yerine hangisi gelmelidir?`;
      explanation = item.reason;
      pool = item.pool;
      questionData = { mode: 'verbal_analogy', a: item.a, b: item.b, c: item.c };
    } else {
      const useParametric = random() < 0.78;
      let ded;
      if (useParametric) {
        ded = generateParametricVerbalDeduction(tier, index, random);
      } else {
        const eligible = tier === 'advanced'
          ? VERBAL_DEDUCTIONS
          : VERBAL_DEDUCTIONS.filter((d) => d.tier === 'standard');
        ded = eligible[(index + normalizedDifficulty + randomInt(eligible.length, random)) % eligible.length];
      }
      answer = ded.answer;
      ruleType = 'verbal_deduction';
      promptText = ded.prompt;
      explanation = ded.explanation;
      pool = ded.pool;
      prioritizedDistractorCount = ded.template === 'queue_count' ? 1 : 0;
      questionData = {
        mode: 'verbal_deduction',
        answer: ded.answer,
        ...(ded.template ? { template: ded.template } : {}),
      };
    }
  } else {
    throw new Error(`Bilinmeyen mantık soru kategorisi: ${category}`);
  }

  const { options: generatedOptions, correctOptionId } = makeOptions(
    answer,
    pool,
    optionCount,
    random,
    prioritizedDistractorCount
  );
  const options = generatedOptions.map((option) => ({
    ...option,
    ...(optionVisualData[option.value] ? { visualData: optionVisualData[option.value] } : {}),
  }));
  return {
    id: `logic_${category}_${normalizedGrade}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    category,
    grade: normalizedGrade,
    level: normalizedDifficulty,
    difficulty: normalizedDifficulty,
    ...(ruleType ? { ruleType } : {}),
    ...(audioKey ? { audioKey } : {}),
    promptText,
    voiceText: promptText,
    explanation,
    options,
    correctOptionId,
    ...(visualData ? { visualData } : {}),
    questionData,
  };
}

export function makeLogicQuestion(category, grade = 1, index = 0, difficulty = 1, random = Math.random, config = {}) {
  const normalizedGrade = Math.min(4, Math.max(1, Number(grade) || 1));
  const normalizedDifficulty = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const optionCount = GRADE_RULES[normalizedGrade]?.optionsCount || 4;
  if (category === 'memory') {
    return generateVisualMemoryQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'analogy') {
    return generateAnalogyQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'shadow_reflection') {
    return generateShadowReflectionQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'visual_classification') {
    return generateVisualClassificationQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'visual_attention') {
    return generateVisualAttentionQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'story_order') {
    return generateStoryOrderQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }
  if (category === 'figure_ground') {
    return generateFigureGroundQuestion(normalizedGrade, normalizedDifficulty, index, random);
  }

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = buildCoreLogicQuestion(
      category,
      normalizedGrade,
      attempt === 0 ? index : index + attempt * 5,
      normalizedDifficulty,
      optionCount,
      random,
      config
    );
    if (validateLogicQuestion(candidate, optionCount, config)) {
      return candidate;
    }
  }

  return buildCoreLogicQuestion(category, normalizedGrade, index, 1, optionCount, random, config);
}

function getLogicQuestionSignature(q) {
  const hasVisualBoard = Boolean(q.visualData);
  return JSON.stringify({
    promptText: q.promptText,
    ruleType: q.ruleType || null,
    mode: q.questionData?.mode || null,
    subMode: q.questionData?.subMode || null,
    ruleMode: q.questionData?.ruleMode || null,
    storyId: q.questionData?.storyId || null,
    word: q.questionData?.word || null,
    odd: q.questionData?.odd || null,
    oddItem: q.questionData?.oddItem || null,
    a: q.questionData?.a || null,
    c: q.questionData?.c || null,
    pictogram: q.questionData?.pictogram || null,
    answerItem: q.questionData?.answerItem || null,
    visual: q.visualData || null,
    options: hasVisualBoard
      ? null
      : (q.options || []).map((o) => o.visualData ?? o.value ?? null),
  });
}

function getLogicModeKey(q) {
  return q?.ruleType || q?.questionData?.mode || '';
}

// 10 soruluk akıllı mantık turu: tur içi tekrarsızlık + ardışık mod tekrarı engelleme + Seviye 2+'da %30 sarmal tekrar
export function generateLogicTour(category, grade = 1, count = 10, difficulty = 1, random = Math.random) {
  const lvl = Math.min(5, Math.max(1, Number(difficulty) || 1));
  const reviewCount = lvl === 1 ? 0 : Math.round(count * 0.3);
  const targetCount = count - reviewCount;

  const levelSlots = [];
  for (let i = 0; i < targetCount; i += 1) levelSlots.push(lvl);
  for (let i = 0; i < reviewCount; i += 1) {
    levelSlots.push(1 + randomInt(lvl - 1, random));
  }
  const shuffledLevels = shuffle(levelSlots, random);
  const seenSignatures = new Set();
  const tour = [];
  let lastModeKey = '';

  for (let slotIdx = 0; slotIdx < count; slotIdx += 1) {
    const qLevel = shuffledLevels[slotIdx] || lvl;
    let fallbackCandidate = null;
    let chosen = null;

    for (let attempt = 0; attempt < 22; attempt += 1) {
      const candidate = makeLogicQuestion(category, grade, slotIdx + attempt, qLevel, random);
      const sig = getLogicQuestionSignature(candidate);
      const modeKey = getLogicModeKey(candidate);
      if (seenSignatures.has(sig)) continue;
      if (!fallbackCandidate) fallbackCandidate = candidate;
      if (lastModeKey && modeKey && modeKey === lastModeKey && attempt < 14) {
        continue;
      }
      chosen = candidate;
      break;
    }

    const finalQ = chosen || fallbackCandidate || makeLogicQuestion(category, grade, slotIdx, qLevel, random);
    seenSignatures.add(getLogicQuestionSignature(finalQ));
    lastModeKey = getLogicModeKey(finalQ);
    tour.push(finalQ);
  }

  return tour;
}
