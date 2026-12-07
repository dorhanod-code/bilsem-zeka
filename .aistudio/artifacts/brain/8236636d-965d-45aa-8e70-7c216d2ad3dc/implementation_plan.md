# Giriş Ekranı Bulut Yazılarının Kaldırılması

Giriş ekranındaki sağ üst **"Bulut Kayıt Güvencesi"** (mobilde *"Bulut Kayıt"*) rozeti ile giriş kartının altındaki bulut güvenlik notu tamamen kaldırılarak ekran daha sade ve çocuk dostu hâle getirilecektir. Arka plandaki Firebase kimlik doğrulama ve Firestore bulut kaydetme işlevleri hiçbir değişiklik olmadan çalışmaya devam edecektir.

## User Review & Critical Decisions

> [!IMPORTANT]
> Aşağıdaki tercihler doğrultusunda değişiklikler yalnızca görsel sunum katmanında yapılacaktır; kullanıcı oturumu ve bulut kayıt altyapısı etkilenmeyecektir.

- **Onaylanan Karar 1 (Kaldırılacak Yazılar):** Hem sağ üstteki *"Bulut Kayıt Güvencesi / Bulut Kayıt"* rozeti hem de kartın altındaki *"Puanların, seviyelerin ve Hata Kutun kendi hesabında bulutta saklanır."* güvenlik notu kaldırılacaktır.
- **Varsayılan Karar 2 (Üst Başlık Hizalaması):** Sağ üst rozet kaldırıldıktan sonra üst çubuktaki **BİLSEM Zeka Atölyesi** logosu ve başlığı yatayda ortalanarak dengeli bir görünüm sağlanacaktır.

---

## 1. Overview & Core Concept

- **Ne Yapar:** Uygulama açılışındaki öğrenci giriş/kayıt ekranından teknik *"bulut"* ifadelerini temizler; çocuğun dikkatini doğrudan **Ad**, **Soyad** ve **4 Haneli PIN** giriş alanına odaklar.
- **Hedef Kitle:** İlkokul düzeyindeki BİLSEM öğrencileri ve giriş aşamasında destek olan veliler.
- **Temel Fayda:** Görsel gürültüyü azaltarak özellikle mobil ve tablet ekranlarda daha ferah, dikkat dağıtmayan bir açılış deneyimi sunar.

---

## 2. User Experience & Visual Design

- **Kullanıcı Akışı:**
  1. Oturum açmamış kullanıcı uygulamayı açtığında üstte yalnızca ortalanmış **BİLSEM Zeka Atölyesi** başlığını görür.
  2. Hemen altında maskotlu karşılama şeridi ve **Öğrenci Girişi / Yeni Kayıt** kartı yer alır.
  3. Kartın altında ekstra bir bilgi/bulut notu olmadan temiz arka planla akış tamamlanır.
- **Görsel Kimlik & Tema:**
  - Mevcut sıcak krem-indigo geçişli arka plan, yumuşak geometrik motifler ve beyaz kart tasarımı aynen korunur.
  - Üst başlık çubuğu tek öğeli ortalı hizalamaya (`justify-center`) geçirilerek sağ taraftaki boşluk dengesizliği önlenir.
- **Etkileşimli Geri Bildirim:** Giriş doğrulama, **PIN'imi Unuttum?** penceresi, yükleme durumları ve isteğe bağlı **Google ile Giriş Yap** akışı aynen korunur.

---

## 3. Key Product Decisions & Trade-Offs

- **Karar 1 — Yalnızca Arayüz Metinlerinin Kaldırılması:**
  - *Seçilen Yaklaşım:* Bulut ibareleri yalnızca giriş ekranından çıkarılır; arka planda Firestore eşitlemesi kesintisiz sürer.
  - *Neden:* Öğrenciler için teknik terimler gereksiz görsel yük oluştururken, verilerin bulutta saklanması ürünün temel güvencesi olmaya devam eder.
  - *Değerlendirilen Alternatif:* Metinleri daha kısa bir rozetle değiştirmek; ancak kullanıcı her iki bulut metninin de tamamen kaldırılmasını tercih etti.
- **Karar 2 — Ortalanmış Üst Başlık:**
  - *Seçilen Yaklaşım:* Üst çubuktaki uygulama logosu ve adı ortalanır.
  - *Neden:* Sağ taraftaki rozet kalktığında sola yaslı tek başlık görsel olarak dengesiz durur; ortalı başlık, ortadaki giriş kartıyla simetrik bir hizalama kurar.

---

## 4. Technical Architecture & Data Strategy

### Arayüz Bileşen Düzeni

```text
┌────────────────────────────────────────────────────────┐
│            [ 🧠 BİLSEM Zeka Atölyesi ]  (Ortalı)       │
├────────────────────────────────────────────────────────┤
│                                                        │
│       ┌────────────────────────────────────────┐       │
│       │  🦉 Hoş geldin kâşif!                  │       │
│       └────────────────────────────────────────┘       │
│       ┌────────────────────────────────────────┐       │
│       │  [ Öğrenci Girişi ]  [ Yeni Kayıt ]    │       │
│       │  [ Ad ] [ Soyad ]                      │       │
│       │  [ _ ] [ _ ] [ _ ] [ _ ]  (4 Haneli)   │       │
│       │  [         Giriş Yap         ]         │       │
│       │          PIN'imi Unuttum?              │       │
│       │  ──── Veliler için isteğe bağlı ────   │       │
│       │  [      Google ile Giriş Yap      ]    │       │
│       └────────────────────────────────────────┘       │
│                  (Alt bulut notu yok)                  │
└────────────────────────────────────────────────────────┘
```

- **Durum ve Veri Modeli:** Kimlik doğrulama akışında, PIN normalizasyonunda veya Firestore veri yapısında değişiklik yapılmayacaktır.
- **Kod Temizliği:** Kaldırılan rozet ve alt notla birlikte yalnızca bu iki blokta kullanılan ikon içe aktarımları da temizlenerek sıfır lint uyarısı ve temiz derleme doğrulanacaktır.
