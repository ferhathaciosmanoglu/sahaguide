# CLAUDE.md – ENORPA Servis-Saha Kılavuzu

Bu dosya Claude Code'un projeyi hızlıca anlaması içindir. **Tüm arayüz metinleri Türkçe**dir. Yeni metinler de Türkçe yazılmalı, kısa ve sahada okunur olmalı.

## Proje nedir?
ENORPA Enerji'nin (Isparta) servis ve saha ekibi için bir **mobil PWA**. Kazan, kondenser, baca ve kontrol panosu fotoğraflarında parçalar tıklanabilir. Parçaya dokununca alttan cam efektli bir kart açılır. Kartta şunlar bulunur:
- parçanın görevi,
- datasheet bağlantısı,
- elektrik projesindeki yeri (proje sayfası açılır, parça turuncu kutuyla işaretlenir),
- ilgili arızalar.

Uygulama çevrimdışı çalışır, QR ile proje açar, kazan kataloğu, arama ve arıza rehberi içerir. Kullanıcı ayrıca kendi projelerini ekleyebilir: fotoğraf yükler, parmakla kutu çizerek parça ekler, PDF projeyi sayfalara böldürür. Projeler `.enorpa.json` dosyasıyla ekibe paylaşılır.

- Sahibi: Ferhat Hacıosmanoğlu (Mekatronik Mühendisi, ENORPA). Şimdilik tek kullanıcı, ileride tüm servis ekibi kullanacak.
- Yayın: GitHub Pages (statik). Derleme adımı **yok**, saf HTML/CSS/JS.
- Marka rengi: ENORPA turuncusu `#e8501e`. Koyu ton `#1f2226`.

## Dosya yapısı
```
index.html            Kabuk: üst bar (#top), #app, yüzen alt menü (#nav), #sheet (alt kart), #modal, #toast
app.css               Tüm stiller. Dosyanın sonunda "v1.2 – modern cam (glass) arayüz" bölümü önceki stilleri ezer
app.js                Tüm uygulama: tek IIFE, hash router, IndexedDB, görüntüleyici, editör, QR, dışa/içe aktarma
data.js               Yerleşik veri: window.BUILTIN (projeler), window.CATALOG (kazan kataloğu), DS (datasheet URL'leri)
sw.js                 Service worker: önbellek (cache-first). VERSION her sürümde artırılır
manifest.webmanifest  PWA manifesti (ad: "ENORPA Servis-Saha Kılavuzu", kısa ad: "ENORPA Saha")
icons/                Uygulama ikonları
vendor/               jsQR.js (QR okuma), qrcode.js (QR üretme), pdf.min.js + pdf.worker.min.js (pdf.js 3.11.174)
projects/aqua-6000/   Yerleşik AQUA 6000 kW projesinin görselleri (sistem şeması, pano içi/kapak, proje sayfaları)
tools/sistem-semasi/  Sistem şeması görselini (sistem.jpg) üreten Python betiği ve girdileri
```

## Mimari notlar (app.js)
- **Router:** `location.hash` kullanılır. Segmentler `--` ile ayrılır. Proje kimliklerinde `--` kullanma.
  - `#home` – kazan kataloğu (Sıvı/gaz – Katı yakıtlı sekmeleri)
  - `#c-<leafId>` – kategori sayfası (ör. `#c-sg-akuamarin-kondenserli`)
  - `#p-<projeId>[--<sekme>[--<parçaId|arızaId>]]` – sekme bir görünüm anahtarı (`sistem`, `ic`, `kapak`) ya da `proje`, `liste`, `ariza` olur
  - `#e-<projeId>[--<görünüm>]` – düzenleme / parça editörü (yalnızca kullanıcı projeleri)
  - `#yeni[--<leafId>]`, `#ara[--sorgu]`, `#ariza`, `#qr`
- **Veri modeli (proje):**
  - `{id, name, sub, cat, base, views[], pages[], pw, ph, parts[], faults[], note}`
  - `views[]`: `{key, title, img, w, h, zoom?}`
  - `pages[]`: `{img, title, w?, h?}`
- **Parça (`parts[]`):**
  - `{id, v, box:[x0,y0,x1,y1] | c:[x,y,r], code, name, model, fn, warn?, ds?, dsl?, dsFile?, nods?, pj:[[sayfa,[x0,y0,x1,y1]|null]], go?:[[sekme,etiket]], img?, manual?:{title,url?,file?}}`
  - Koordinatlar görselin **orijinal piksel** değeridir. Görsel küçültülse bile `w/h` orijinal kalmalı.
- **Arıza (`faults[]`):** `{id, lamp:'red'|'yellow-off'|'none', title, sym, causes:[[başlık, açıklama, [parçaId...]]], parts:[parçaId...]}`
- **Görsel referansları:**
  - Yerleşik projelerde `base + img` kullanılır.
  - Kullanıcı projelerinde `idb:<anahtar>` kullanılır. Blob'lar IndexedDB'nin `blobs` deposunda durur. `resolve()` ile objectURL'e çevrilir; render'dan önce `preload(p)` çağrılmalı.
- **IndexedDB:** veritabanı `enorpa-pano`, depolar `projects` (keyPath id) ve `blobs`. Kazan kılavuzu bağlantıları `blobs` deposunda `man:<proje>:<parça>` anahtarıyla saklanır (URL nesnesi ya da PDF Blob).
- **Kullanıcı projesi önceliği:** Yerleşik bir proje yalnızca "Kopyala ve düzenle" ile düzenlenebilir (yeni id alır). İçe aktarılan proje aynı id'yi korur, böylece QR etiketleri ekipteki tüm telefonlarda çalışır.
- **Görüntüleyici:** `makeViewer()`. Yakınlaştırma `.canvas` genişliği yüzde olarak değiştirilerek yapılır. İki parmakla yakınlaştırma touch olaylarıyla, çift dokunma ile ve ctrl+tekerlek ile çalışır. `focus()` / `setZoom()` hesapları `cv.offsetLeft/Top` değerlerini hesaba katar, çünkü sürükleyici modda canvas'ın üst/alt kenar boşluğu vardır.
- **Sürükleyici mod:** Görünüm sekmelerinde `body.immersive` sınıfı eklenir. Fotoğraf tam ekran olur, sağda cam düğme rayı (`.zc`) çıkar. Ana sayfada `body.home` sınıfı kullanılır. `route()` her geçişte bu sınıfları temizler.
- **Kılavuz açan parça:** `manual` alanı olan parçaya dokununca `tapPart()` bağlı kılavuzu yeni sekmede açar. Kılavuz bağlı değilse `manualForm()` (adres ya da PDF) gösterilir.

## Kurallar
- Kütüphane ekleme. Gerekirse `vendor/` klasörüne yerel kopya koy, çünkü uygulama çevrimdışı çalışmalı.
- Sayfadan ya da kullanıcıdan gelen tüm metinleri `esc()` ile kaçır.
- `alert/confirm/prompt` kullanma. Bunların yerine `ask()`, `showModal()` ve `toast()` var.
- Dokunma hedefleri en az 44px olmalı. Mobil öncelikli tasarla, en dar ekran 360px.
- Her yayında `sw.js` içindeki `VERSION` değerini ve `app.js` ana sayfasındaki "Sürüm x.y" yazısını artır. Yeni bir statik dosya eklenirse `sw.js` içindeki `CORE` listesine de ekle.
- Arıza rehberi içerikleri elektrik projesine ve üretici kılavuzuna dayanmalı. Tahmin edilen bilgi "sahada doğrulayın" notuyla işaretlenmeli.

## Yerel çalıştırma ve test
```bash
python3 -m http.server 8770   # http://localhost:8770 (service worker localhost'ta da çalışır)
```
- Mobil görünümü test etmek için Playwright `devices['iPhone 14']` / `devices['Pixel 7']` kullanılabilir.
- Sayfa hatalarını `page.on('pageerror')` ile topla.
- Çevrimdışı testi: sayfa önbelleğe alındıktan sonra `context.set_offline(True)`.

## Sistem şemasını yeniden üretmek
`tools/sistem-semasi/README.md` dosyasına bak. Betik `projects/aqua-6000/sistem.jpg` için kaynak PNG üretir (5026×2597). Sistem görünümündeki parça koordinatları (`data.js`, `S_*` parçaları) bu boyuta göredir.

## Bilinen eksikler / yapılacaklar
- [ ] Akuamarin kullanım kılavuzunun yayın adresi gelince `data.js` dosyasında `S_KAZAN.manual.url` alanına yaz. Böylece herkeste kazana dokununca kılavuz kendiliğinden açılır.
- [ ] Pano içinde R1/R2/R3 sırası fotoğraftan varsayıldı. Röle etiketleriyle doğrula.
- [ ] Projede F1/F2 3×63A, panoda Makel B50. Projede su seviye rölesi Tense VSR-05, panoda ER-NA SSR-10. Sahada netleştir.
- [ ] Datasheet'i olmayan parçalar: PT100 (Tecon TR11), Makel sigortalar, ER-NA SSR-10, pompa, brülör, manometre, ventiller.
- [ ] Kazan kataloğundaki kategoriler boş. Kullanıcı zamanla dolduracak (Akuamarin kondenserli/kondensersiz, Obsidyen, Kuvars NG, Turmalin, Jasper, HAS NG; katı yakıtlı: Ametist, Obsidyen, Turkuaz, Kalsedon, Ametrin, Turmalin, Kuvars tek/çift külhanlı, HAS Turbo, HAS).
- [ ] Ekip kullanımı için merkezi senkronizasyon (Firebase Firestore + Storage): projeler herkesin telefonunda otomatik güncellensin.
- [ ] Yerleşik projelerin sayısı arttıkça `data.js` yerine `projects/<id>/project.json` dosyalarına geçilebilir.
