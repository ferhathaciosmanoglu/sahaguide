# ENORPA Servis-Saha Kılavuzu (PWA)

Kazan, kondenser, baca ve kontrol panosu için mobil saha kılavuzu.
Bir parçaya dokununca alttan kart açılır. Kartta parçanın görevi, datasheet bağlantısı, elektrik projesindeki yeri ve ilgili arızalar görünür.

## Özellikler
- **Kazan kılavuzu (v1.3):** Sistem şemasında kazana dokununca kazanın kullanım kılavuzu açılır. İlk dokunuşta kılavuzu bağlarsın: yayınlanmış sayfanın adresini yapıştırırsın ya da PDF seçersin (PDF cihazda saklanır, internetsiz açılır). Bağlantıyı proje menüsünden (⋮) değiştirebilirsin. Kendi projelerinde de bir parçaya "Dokununca kılavuz açılsın" özelliği verebilirsin.
- **Arayüz (v1.2):** Cam efektli, modern bir arayüz. Fotoğraflar tam ekran açılıyor; sağda yuvarlak cam düğmeler (yakınlaştır, uzaklaştır, sığdır, çerçeve, parça listesi), üstte cam sekme düğmeleri, altta yüzen menü var. Açık ve koyu temaya göre otomatik değişiyor.
- **Kazan kataloğu:** Ana sayfada kazanlar **Sıvı / gaz yakıtlı** ve **Katı yakıtlı** olarak iki gruba ayrılıyor. Her grubun içinde sıcak su / kızgın su, buhar ve sıcak hava başlıkları var. Akuamarin, **Kondenserli** ve **Kondensersiz** olarak ikiye bölündü. Hem katı hem sıvı/gaz yakıtla çalışan Obsidyen ve Turmalin iki grupta da ayrı birer kategori olarak yer alıyor. Kategoriler başlangıçta boş; içerik eklemek için **İçerik ekle** düğmesi kullanılıyor. Katalog `data.js` dosyasında `CATALOG` altında tanımlı.
- **Yerleşik proje:** AQUA 6000 kW (kondenserli). Sistem şeması, pano içi, pano kapağı, 5 sayfalık elektrik projesi, 46 parça ve 9 arıza.
- **Çevrimdışı çalışma:** Service worker uygulamayı ve görselleri önbelleğe alır. Kendi projelerin IndexedDB'de saklanır.
- **Birden fazla proje:** Yeni proje oluşturabilirsin. Fotoğraf yükleyip parmağınla kutu çizerek parça eklersin. PDF projeyi yükleyince sayfaları otomatik çıkarılır. Parçayı proje sayfasında da işaretleyebilirsin. Datasheet için bağlantı ya da PDF dosyası eklenebilir.
- **QR:** Uygulamadaki QR sekmesiyle panodaki QR okutulur. Proje menüsünden her proje için yazdırılabilir QR etiketi üretilir.
- **Arama ve arıza rehberi:** Kod (H3, KM1, X1 19), ad ya da model ile arama yapılır. Arıza rehberi yanan lambaya göre adım adım kontrol listesi verir.
- **Ekiple paylaşım:** Proje menüsünde **Dışa aktar / paylaş** bir `.enorpa.json` dosyası üretir. Bu dosya WhatsApp ya da e-posta ile gönderilir. Karşı taraf uygulamada **İçe aktar** ile açar. Proje kodu aynı kaldığı için QR etiketi onun telefonunda da çalışır.

## GitHub Pages'te yayınlama
1. GitHub'da yeni bir repo aç, örneğin `enorpa-servis-saha`.
2. Bu klasörün **içindeki** tüm dosyaları repo köküne yükle. Kökte `index.html`, `sw.js` ve `manifest.webmanifest` olmalı.
3. Repo'da **Settings → Pages** bölümüne gir. Source olarak **Deploy from a branch**, Branch olarak `main` ve `/ (root)` seç.
4. Birkaç dakika sonra uygulama `https://KULLANICI.github.io/enorpa-servis-saha/` adresinde açılır.
5. Telefonda bu adresi aç:
   - Android/Chrome'da **Yükle** düğmesine dokun.
   - iPhone'da Paylaş → **Ana Ekrana Ekle** yolunu izle.
6. QR etiketlerini **bu adresten** üret. Önizleme ya da yerel adresten üretilen QR'lar kalıcı olmaz.

> Kamera (QR okuma) yalnızca HTTPS adresinde çalışır. GitHub Pages HTTPS olduğu için sorun yok.

## Güncelleme
- Dosyaları değiştirdikten sonra `sw.js` içindeki `VERSION` değerini artır (ör. `v1.0.1`). Telefonlar bir sonraki açılışta "Yeni sürüm hazır – Yenile" uyarısı gösterir.
- Yerleşik projeye parça eklemek için `projects/aqua-6000/project.json` dosyasını düzenle. Görseller aynı klasörde.
- Yeni bir projeyi herkese yerleşik olarak dağıtmak için önce uygulamada oluştur ve dışa aktar. Sonra `python3 tools/import-builtin.py dosya.enorpa.json` çalıştır: görseller `projects/<id>/` klasörüne çıkarılır ve proje `projects/index.json` listesine eklenir.

## Dosya yapısı
```
index.html  app.css  app.js  data.js  sw.js  manifest.webmanifest  i18n/  projects/
icons/      uygulama ikonları
vendor/     jsQR (QR okuma), qrcode-generator (QR üretme), pdf.js (PDF → sayfa)
projects/aqua-6000/   yerleşik proje görselleri
```

## Notlar
- Arıza rehberi elektrik projesine (AQUA 6000KW KONDENSERLİ 2026 EMNİYETLİ) ve kondenser kılavuzuna (ENR-KLV-011) göre hazırlandı. Adımları sahada doğrula.
- Sistem şeması A0600 render'ları üzerine çizildi. Pano içi ve kapak fotoğrafları gerçek panodan alındı.
- Kendi projelerin yalnızca o cihazdaki tarayıcı verisinde durur. Önemli projeleri dışa aktarıp yedekle.
