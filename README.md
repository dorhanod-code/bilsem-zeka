# BİLSEM Zeka Atölyesi

1-4. sınıf öğrencileri için matris, şifreleme, simetri, mantık, bellek, uzamsal düşünme ve yansıma egzersizleri içeren React uygulaması.

## Kurulum

```bash
npm install
npm run dev
```

## Kontroller

```bash
npm run lint
npm test
npm run denetle
npm run build
npm run preview
```

`npm run denetle` 1–4. sınıf düzeylerinde matris, şifreleme, simetri, atölye, parça–bütün, mantık/bellek ve tablet simülasyonu soru üretimini kontrol eder.

## Mimari

- `src/components`: profil, ana ekran, oyun ve veli bileşenleri
- `src/engines`: soru üretim motorları
- `src/services`: Firebase, yerel/bulut veri servisi ve uyarlanabilir öğrenme
- `src/config`: sınıf kuralları, modüller ve ödüller
- `scripts`: motor denetimi ve Node testleri

## Firebase

Uygulama Firebase Authentication anonim oturum ve kullanıcıya özel Firestore dokümanları kullanır. Yeni kurulumda Anonymous Authentication etkin olmalıdır. Güvenlik kurallarını dağıtmak için:

```bash
firebase deploy --only firestore:rules
```

Veri yolu `bilsem_data/{anonymousUserId}` biçimindedir ve doküman en fazla 20 profil kabul eder. Firestore kalıcı IndexedDB önbelleği çevrim dışı yazmaları sıraya alır; bağlantı geri geldiğinde anonim oturum yeniden denenir. Senkronizasyonda yerel ilerleme korunur ve bulutta bulunan farklı profiller birleştirilir. Anonim oturum cihazlar arasında otomatik kimlik kurtarma sağlamaz; cihaz değiştirirken JSON yedeği kullanın.

Veli Paneli'nden JSON yedeği indirip başka cihazdaki uygulamaya yükleyebilirsiniz. İçe aktarma mevcut profillerin yerine geçer; önce mevcut veriyi yedekleyin. Anonim oturum cihazlar arasında otomatik kimlik kurtarma sağlamaz.

Veli Paneli ilk açılışta 4 haneli PIN belirletir. PIN düz metin olarak değil, tuzlanmış doğrulama özetiyle profilde saklanır. Bu, uygulama içi bir kilittir; cihaz erişimini veya profil verilerini şifrelemez. JSON yedeği profil verilerini içerdiği için güvenli yerde saklanmalıdır.

İstatistik sıfırlama; deneme geçmişi, hata ve işaretli soru listeleri, sınav ilerlemesi ve macera ilerlemesini de temizler. Öğrenci profili ve veli ayarları korunur.

Windows'ta paylaşım arşivi oluşturmak için `npm run export:zip` komutunu kullanın. Arşiv `.git`, `node_modules`, `dist`, geçici Firebase dosyaları, `.env` ve servis hesabı anahtarlarını dışarıda bırakır. Arşivi paylaşmadan önce içeriğini yine de kontrol edin.

## Tablet Simülasyonu

Denemeler bölümünde 40 veya 49 soruluk tablet simülasyonu bulunur. Soru başına süre sınıfa göre 60/55/50/45 saniyedir; süre bitince sonraki soruya geçilir ve sınav sırasında doğru/yanlış bildirimi gösterilmez. Matris, şifreleme, görsel bellek, parça–bütün, küp/kâğıt katlama, gölge-yansıma ve benzeşim alanları kolaydan zora dağıtılır. Görsel benzeşim; dolgu, dönüş, adet, renk ve iç/dış şekil değişimlerini, ileri seviyelerde birleşik kuralları kullanır. Görsel bellek; şekil-konum, renk-sıra ve değişen kare hatırlama türlerini içerir. Parça–Bütün; dilim birleştirme, eksik desen ve polimino parçalarını; uzamsal modül ise üstten görünüş ve sembollü küp açınımını kapsar. Sayı dizilerine azalan, değişen artışlı, dönüşümlü, çarpma ve üçgensel/kare örüntüler eklenmiştir. Sonuçta gösterilen sınıf bazlı doğru sayısı referansları resmî MEB barajı değil, bilgilendirme amaçlı yaklaşık değerlerdir.

Profil oluşturma ve ana ekranda 1–3. sınıflar “BİLSEM Sınav Düzeyi”, 4. sınıf ise “İleri Zeka & Bireysel Gelişim” olarak etiketlenir; 4. sınıf etiketi sınava girilebilirlik anlamına gelmez.

## Kurulum ve çevrim dışı kullanım

Üretim derlemesi `vite-plugin-pwa` ile web uygulama manifestini ve service worker'ı oluşturur. Workbox uygulama kabuğunu, JavaScript/CSS parçalarını ve ikonları önbelleğe alır; Rolldown React, Firebase ve ikon kitaplıklarını ayrı vendor parçalarına böler. Service worker üretimde kaydedilir ve yeni sürümleri otomatik etkinleştirir.

Android tablette uygulamayı kurmak için `npm run build` ile `dist` klasörünü HTTPS destekli bir web sunucusunda yayımlayın. Android Chrome'da siteyi açıp **⋮ > Uygulamayı yükle** (veya **Ana ekrana ekle**) seçeneğini kullanın. İlk ziyaret ve uygulamanın güncellenmesi için internet gerekir. Bir kez yüklendikten sonra önbelleğe alınmış uygulama ve yerel soru üretimi çevrim dışı açılabilir; Firebase ile bulut eşitlemesi ve ilk veri indirme internet bağlantısı gerektirir. `localhost` dışındaki cihazlarda service worker için HTTPS gerekir.

## Uyarlanabilir Macera

Yanıtlar kategori bazında kaydedilir. Üç doğru yanıt zorluğu bir kademe artırır, arka arkaya iki yanlış yanıt bir kademe düşürür (1–5 aralığı). Macera etkin test modüllerini karıştırır ve başarı oranı %70'in altında olan alanları daha sık seçer. Sorular mevcut yerel motorlarla üretilir; bu özellik dış yapay zekâ servisi kullanmaz.
