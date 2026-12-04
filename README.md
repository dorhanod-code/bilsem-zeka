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

`npm run denetle` 1–4. sınıf düzeylerinde matris, şifreleme, simetri, atölye, parça–bütün ve mantık/bellek soru üretimini kontrol eder.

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

Veri yolu `bilsem_data/{anonymousUserId}` biçimindedir. Yerel veriler çevrim içi olduğunda yalnızca kullanılan anonim kullanıcıya yazılır.

Veli Paneli'nden JSON yedeği indirip başka cihazdaki uygulamaya yükleyebilirsiniz. İçe aktarma mevcut profillerin yerine geçer; önce mevcut veriyi yedekleyin. Anonim oturum cihazlar arasında otomatik kimlik kurtarma sağlamaz.

Windows'ta paylaşım arşivi oluşturmak için `npm run export:zip` komutunu kullanın. Arşiv `.git`, `node_modules`, `dist`, geçici Firebase dosyaları, `.env` ve servis hesabı anahtarlarını dışarıda bırakır. Arşivi paylaşmadan önce içeriğini yine de kontrol edin.

## Uyarlanabilir Macera

Yanıtlar kategori bazında kaydedilir. Üç doğru yanıt zorluğu bir kademe artırır, arka arkaya iki yanlış yanıt bir kademe düşürür (1–5 aralığı). Macera, her sonraki soruyu güncel beceri düzeyine göre mevcut yerel soru motorlarıyla üretir. Bu özellik dış yapay zekâ servisi kullanmaz; sabit seviyeli konu testleri ve denemeler aynı şekilde çalışır.
