# ENORPA Servis-Saha Kılavuzu
## Ayrıntılı proje dokümanı · Sürüm 1.3 · 13 Aralık 2026

> Kazan, kondenser, baca ve kontrol panosu için etkileşimli, internetsiz de çalışan mobil saha kılavuzu (PWA). Fotoğraftaki parçaya dokunursun; parçanın ne işe yaradığını, datasheet'ini, elektrik projesindeki yerini ve ilgili arızaları görürsün.

| Alan | Bilgi |
|---|---|
| Proje adı | ENORPA Servis-Saha Kılavuzu |
| Ana ekran kısa adı | ENORPA Saha |
| Sürüm | 1.3 (service worker önbellek sürümü `v1.3.0`) |
| Durum | Çalışan prototip. GitHub'a taşınmayı, GitHub Pages'te yayınlanmayı ve sahada doğrulanmayı bekliyor. |
| Proje sahibi | Ferhat Hacıosmanoğlu, Mekatronik Mühendisi, ENORPA Enerji (Isparta) |
| Kullanıcılar | Şimdilik proje sahibi, sonraki aşamada ENORPA servis ekibinin tamamı |
| Platform | PWA: saf HTML, CSS ve JavaScript. Derleme adımı yok. |
| Yayın hedefi | GitHub Pages, önerilen repo `ferhathaciosmanoglu/enorpa-servis-saha` (henüz açılmadı) |
| Bu doküman | `docs/PROJE_DOKUMANI.md`. Claude Code için kısa özet ayrıca `CLAUDE.md` dosyasında. |

---

## İçindekiler

1. Özet
2. Arka plan, amaç ve kapsam
3. Kullanıcılar ve kullanım senaryoları
4. Projenin gelişimi ve sürüm geçmişi
5. Özellikler
6. Ekranlar ve kullanıcı akışları
7. Adres (URL) düzeni
8. Teknik mimari
9. Veri modeli
10. Depolama
11. Çevrimdışı çalışma ve güncelleme
12. Görüntüleyici ve etkileşim ayrıntıları
13. QR sistemi
14. Proje paylaşım dosyası (.enorpa.json)
15. Editör ayrıntıları
16. Tasarım sistemi
17. Yerleşik içerik: AQUA 6000 kW kondenserli
18. Kazan kataloğu
19. Datasheet'ler ve kaynak belgeler
20. Sistem şeması üretim hattı
21. Kurulum, geliştirme ve yayın
22. Test
23. Güvenlik, gizlilik ve iş güvenliği
24. Kısıtlar, bilinen sorunlar ve açık sorular
25. Yol haritası
26. Claude Code için hazır görevler
27. Sözlük
28. Ekler

---

## 1. Özet

ENORPA Servis-Saha Kılavuzu, servis ve saha ekibinin bir kazanın başında ihtiyaç duyduğu bilgiyi tek ekranda toplar. Bu bilgiler bugün şu kaynaklara dağılmış durumda:

- elektrik projesi PDF'i,
- üretici kılavuzları,
- datasheet'ler,
- pano üstündeki etiketler,
- tecrübe.

Uygulamada kazanın, kondenserin ve panonun fotoğrafları ya da şemaları açılır. Fotoğraftaki her parça tıklanabilir bir alandır. Parçaya dokununca alttan buzlu cam görünümlü bir kart açılır. Kartta şunlar bulunur:

- parçanın yakınlaştırılmış görüntüsü,
- görevi, marka ve modeli,
- varsa uyarılar,
- datasheet bağlantısı,
- elektrik projesindeki yeri (proje sayfası açılır, parça turuncu bir kutuyla yanıp söner),
- ilgili arıza senaryoları.

Uygulama bir PWA'dır. Telefona ana ekran uygulaması olarak kurulur ve internet yokken de çalışır. Kazanlar yakıt tipine göre bir katalogda toplanır. Panodaki QR etiketi okutulunca ilgili proje açılır. Kullanıcı kendi projelerini telefonda oluşturabilir:

- fotoğraf yükler,
- parmağıyla kutu çizerek parça ekler,
- PDF projeyi sayfalara böldürür,
- arıza rehberi yazar,
- projeyi tek bir dosya olarak ekibe gönderir.

**Bugünkü içerik**

| Ölçü | Değer |
|---|---|
| Yerleşik proje | 1 (AQUA 6000 kW kondenserli) |
| Görünüm (fotoğraf/şema) | 3: Sistem, Pano içi, Kapak |
| Tıklanabilir parça | 46 (Sistem 19, Pano içi 15, Kapak 12) |
| Elektrik projesi sayfası | 5 |
| Arıza senaryosu | 9 |
| Kazan kataloğu | 2 yakıt grubu, 14 model, 17 kategori (Akuamarin kondenserli/kondensersiz ayrı; Obsidyen ve Turmalin iki grupta da var) |
| Datasheet bağlantısı | 6 farklı belge |
| Kod büyüklüğü | `app.js` 779 satır, `app.css` 283 satır, `data.js` 166 satır |
| Paket boyutu | Yaklaşık 2 MB (görseller ve kütüphaneler dahil) |

---

## 2. Arka plan, amaç ve kapsam

### 2.1 Problem

- Sahada şu soruların cevabını bulmak zaman alıyor:
  - Kazan üstündeki sensörün kablosu nereye gidiyor?
  - Panodaki bu röle ne işe yarıyor?
  - Bu lamba neden yanıyor?
  - Brülör neden start almıyor?
- Bilgi farklı yerlerde duruyor: elektrik projesi (PDF), kondenser kullanma kılavuzu, üretici datasheet'leri, pano etiketleri ve kişisel tecrübe.
- Kazan dairelerinde internet çoğu zaman yok ya da zayıf.
- Ekip büyüdükçe aynı bilginin herkese aynı şekilde ulaşması gerekiyor.

### 2.2 Amaç

1. Bir kazanın sistemini (kazan → ara kanal → kondenser → baca), kontrol panosunu ve sensör/kablo bağlantılarını **görsel ve etkileşimli** bir kılavuza dönüştürmek.
2. Parçadan **datasheet'e**, **elektrik projesine** ve **arıza rehberine** tek dokunuşla geçilmesini sağlamak.
3. **İnternetsiz** çalışmak.
4. Yeni kazan ve pano projelerinin sahada, **telefondan** eklenebilmesini sağlamak.
5. Projelerin **ekiple paylaşılmasını** ve panodaki **QR etiketiyle** açılmasını sağlamak.

### 2.3 Kapsam

**Kapsam içinde (v1.3'te var):**
- Kazan kataloğu (sıvı/gaz ve katı yakıtlı, model ve kategori bazında)
- Etkileşimli görünümler (sistem şeması, pano içi, pano kapağı) ve parça kartı
- Elektrik projesi sayfa görüntüleyicisi (parça işaretleme)
- Parça listesi, arama, arıza rehberi
- QR okuma ve QR etiketi üretme
- Kazan kılavuzu bağlama (kazana dokununca kılavuz açılır)
- Proje oluşturma ve düzenleme (fotoğraf, PDF, parça, arıza)
- Dışa/içe aktarma ve yerleşik projeyi kopyalama
- Çevrimdışı önbellek, açık/koyu tema

**Şimdilik kapsam dışında:**
- Merkezi sunucu, kullanıcı hesapları ve otomatik senkronizasyon (yol haritasında)
- Çok dillilik (TR/EN/RU) (yol haritasında)
- Canlı veri (PLC, sensör okuma), uzaktan izleme
- Müşteriye açık kullanım
- Bakım kaydı ve saha raporu (ayrı uygulamalarla entegrasyon yol haritasında)

---

## 3. Kullanıcılar ve kullanım senaryoları

### 3.1 Kullanıcı tipleri

| Kullanıcı | İhtiyaç | Bugün | İleride |
|---|---|---|---|
| Proje sahibi (mekatronik mühendisi) | Kılavuzu hazırlamak, içerik eklemek, doğrulamak | Ana kullanıcı. Tüm düzenleme ve paylaşım ondan çıkıyor. | Yönetici rolü (içerik yayınlama) |
| Servis teknisyeni | Sahada hızlı bilgi, arıza bulma, kablo takibi | Proje sahibinin gönderdiği `.enorpa.json` dosyalarıyla kullanabilir | Hesapla giriş, içeriğin otomatik güncellenmesi |
| Devreye alma ekibi | Sensör ve kablo bağlantılarının doğru yapılması | Sistem şeması ve X1 klemens bilgisi | Devreye alma kontrol listesi entegrasyonu |

### 3.2 Senaryolar

**S1 – Lamba yanıyor (arıza)**
1. Panoda **H3 (Kazan sıcaklığı yüksek)** yanıyor.
2. Uygulamada **Arıza** sekmesine geçilir. Tek proje olduğu için doğrudan AQUA projesinin arıza listesi açılır.
3. "KAZAN SICAKLIĞI YÜKSEK (H3) yanıyor" açılır. Adımlar okunur: sirkülasyon, termostat ayarı, X1 19-20-21 klemensleri.
4. Adımdaki **1 · TERMOSTAT** etiketine dokunulur. Sistem görünümü açılır, termostat vurgulanır ve kartı çıkar.
5. Karttaki **Datasheet'i aç** ile IMIT TC2 belgesi açılır. **Projede · Sayfa 2** ile elektrik projesinde termostat devresi gösterilir.

**S2 – Kablo nereye gidiyor?**
1. Sistem görünümünde kazan üstündeki **3 · PT100**'e dokunulur.
2. Kartta "Kablosu panoya değil, doğrudan brülöre gider (sarı hat)" yazar. Şemada sarı hat brülöre kadar izlenir.

**S3 – Panodaki parçayı tanımak**
1. **Pano içi** sekmesinde **-Q1** kutusuna dokunulur.
2. ABB MS116 motor koruma kartı açılır. Görevi, ayar aralığı (6–10 A) ve H8 lambasıyla ilişkisi okunur. Datasheet açılır.

**S4 – QR ile açma**
1. Pano kapağındaki QR etiketi uygulamadaki **QR** sekmesiyle okutulur.
2. İlgili proje doğrudan açılır.

**S5 – Yeni kazan ekleme (sahada)**
1. **Kazanlar** sekmesinde **Katı yakıtlı → Turkuaz → İçerik ekle** yolu izlenir.
2. Proje adı yazılır, örneğin "Turkuaz 1500 kW – Ankara".
3. Pano fotoğrafı çekilir ya da yüklenir. Elektrik projesi PDF'i yüklenir.
4. **Parçalar → Çiz** ile her parçanın etrafına kutu çizilir. Kod, ad, model, görev ve datasheet bilgisi girilir. Parça proje sayfasında işaretlenir.
5. Arıza rehberi yazılır. Projenin QR etiketi üretilip panoya yapıştırılır.

**S6 – Ekiple paylaşma**
1. Proje menüsünden (⋮) **Dışa aktar / paylaş** seçilir. Telefonun paylaş menüsüyle (WhatsApp, e-posta) `.enorpa.json` dosyası gönderilir.
2. Teknisyen **İçe aktar** ile dosyayı açar. Proje kimliği aynı kaldığı için panodaki QR onun telefonunda da çalışır.

**S7 – Kazan kılavuzu**
1. Sistem görünümünde kazanın üstündeki turuncu **"Akuamarin kullanım kılavuzu"** etiketine dokunulur.
2. Kılavuz yeni sekmede açılır. İlk kullanımda kılavuzun adresi ya da PDF'i bağlanır.

**S8 – İnternetsiz kazan dairesi**
- Uygulama daha önce bir kez açılmış ve yüklenmişse tüm yerleşik görseller ve proje sayfaları açılır.
- Kullanıcının eklediği projeler zaten telefonda durur.
- Sadece dış datasheet bağlantıları internet ister. PDF olarak yüklenen datasheet ve kılavuzlar internetsiz açılır.

---

## 4. Projenin gelişimi ve sürüm geçmişi

Bütün çalışma 13 Aralık 2026'da, tek bir oturumda yapıldı.

| Adım | Çıktı | Açıklama |
|---|---|---|
| 1 | `ENORPA_A0600_Kazan_AraKanal_Kondenser.png` | A0600 yan render'ı ile kondenser kılavuzundaki ara kanal + kondenser görseli aynı ölçekte birleştirildi. Kazan üstüne pano eklendi. |
| 2 | `ENORPA_A0600_Kazan_Kondenser_Baca.png` | Bina dışı baca eklendi: terminal, duvar kelepçesi, düz parça, Te, temizleme kapaklı modül, kondens parçası, sifon. |
| 3 | `ENORPA_A0600_Sistem_Pano_Kondenser_Ekipman.png` | Görsel aynalandı (brülör solda), ENORPA logosu düzeltildi. Gerçek pano fotoğrafı kazana yerleştirildi. Kondenser ekipmanları işaretlendi. Pano küçültülüp brülör tarafına taşındı. |
| 4 | `ENORPA_A0600_Kablo_Guzergah_Semasi.png` | Kazan üstü 3 sensör, pompa ve renk kodlu 7 kablo güzergâhı eklendi. Sensör sırası düzeltildi: termostat 1. sırada, kazan çıkış suyuna yakın. |
| 5 | Web sayfası "ENORPA kazan panosu – etkileşimli kılavuz" | Masaüstü/web için tıklanabilir pano içi, pano kapağı, elektrik projesi ve parça listesi. Sonradan sistem şeması sekmesi eklendi. |
| 6 | **v1.0** – mobil PWA | Çevrimdışı çalışma, birden fazla proje, QR, arama, arıza rehberi, editör, dışa/içe aktarma. |
| 7 | **v1.0.1** | Uygulamanın adı "ENORPA Servis-Saha Kılavuzu" oldu (kısa ad "ENORPA Saha"). |
| 8 | **v1.1** | Kazan kataloğu eklendi: sıvı/gaz ve katı yakıtlı gruplar, Akuamarin kondenserli/kondensersiz, boş kategoriler. |
| 9 | **v1.2** | Modern cam arayüz: tam ekran fotoğraf, sağda cam düğme rayı, yüzen menü, çizgi ikonlar. Dribbble'daki "Looma" sosyal medya arayüzünden esinlenildi. |
| 10 | **v1.3** | Kazana dokununca kılavuz açılması (kılavuzu bağlama: adres ya da PDF). |
| 11 | Git deposu | Uygulama, sistem şeması üretim aracı ve kaynak belgeler tek depoda toplandı. `CLAUDE.md` ve bu doküman eklendi. |

---

## 5. Özellikler

### 5.1 Kazan kataloğu
- Ana sayfada iki sekme var: **Sıvı / gaz yakıtlı** ve **Katı yakıtlı**. Seçim cihazda hatırlanır (`localStorage` anahtarı `fuel`).
- Her sekmede kazanlar şu gruplar altında listelenir: *Sıcak su / kızgın su*, *Buhar*, *Sıcak hava*.
- Her model kartında model adı ve kısa teknik özet yer alır. Sağda kaç proje olduğu ya da "Boş" yazar.
- **Akuamarin**, **Kondenserli** ve **Kondensersiz** olarak iki kategoriye ayrılır.
- **Obsidyen** ve **Turmalin** hem katı hem sıvı/gaz yakıtla çalıştığı için iki grupta da ayrı kategori olarak bulunur.
- Kategori sayfasında şunlar var: üst bilgi kartı (yakıt · grup, model, teknik özet), projeler, "Henüz içerik yok" durumu, **＋ İçerik ekle** ve **enorpa.com'da gör** düğmeleri.
- Hiçbir kategoriye bağlı olmayan projeler ana sayfada "Kategorisiz projeler" başlığı altında görünür.

### 5.2 Etkileşimli görünümler (sürükleyici görüntüleyici)
- Her proje bir ya da daha çok görünüme sahiptir: sistem şeması, pano içi, kapak gibi.
- Görünüm tam ekran açılır. Üst bar ve sekmeler fotoğrafın üstünde yarı saydam durur.
- Yakınlaştırma yolları:
  - iki parmakla sıkıştırma,
  - çift dokunma (1× ↔ 2,6×),
  - sağdaki **Yakın / Uzak / Sığdır** düğmeleri,
  - masaüstünde Ctrl + tekerlek.
- Tıklanabilir parçalar turuncu/beyaz çerçeveyle yavaşça yanıp söner. **Çerçeve** düğmesi bu çerçeveleri gizler ya da gösterir.
- Sağ raydaki liste düğmesi parça sayısını gösterir ve **Liste** sekmesine götürür.
- Sistem şeması yataydır. Bu yüzden telefonda 2,6× yakınlaştırılmış açılır ve kazan bölgesine kaydırılır.

### 5.3 Parça kartı (alt kart)
- Parçaya dokununca parça seçili hâle gelir (turuncu halka animasyonu). Görüntüleyici parçayı ekranın üst üçte birine kaydırır.
- Kart alttan kayarak gelir. Masaüstünde (≥ 900 px) sağdan çekmece olarak açılır.
- Kartın içeriği:
  - Yakınlaştırılmış kırpma: aynı görselden parça bölgesi, yakınlaşma animasyonuyla gösterilir.
  - Kod rozeti (ör. `-KM1`), parça adı, marka/model, görev açıklaması.
  - Varsa turuncu kenarlı uyarı kutusu (ör. projeyle sahadaki parça uyuşmazlığı).
  - Düğmeler:
    - **Datasheet'i aç ↗** (dış bağlantı), **Datasheet (cihazda) ↗** (yüklenmiş PDF) ya da "Datasheet yok" bilgisi.
    - Sekme geçişleri (ör. kontrol panosu kartında **Pano içini aç**, **Pano kapağını aç**).
    - **Projede · Sayfa N** (birden fazla olabilir).
    - Kılavuzlu parçalarda kılavuz düğmesi.
  - **İlgili arızalar** listesi.
  - Ek görsel (ör. kondenser ekipman çizimi, baca çizimi).
- Destekleyen telefonlarda dokunuşta kısa bir titreşim olur.

### 5.4 Elektrik projesi görüntüleyici
- Sayfa düğmeleri (1–5) ve sayfa başlığı gösterilir.
- Parça kartından gelindiyse parça turuncu kutuyla işaretlenir. Kutu 4 kez yanıp söner, görüntü kutuya yakınlaşır ve odaklanır.
- **Bu sayfadaki parçalar**: o sayfada işaretli parçalar çip olarak listelenir. Dokununca o parça işaretlenir.

### 5.5 Parça listesi
- Görünümlere göre gruplu liste: kod rozeti, ad, model.
- Bir parçaya dokununca ilgili görünüm açılır ve parçanın kartı gelir.

### 5.6 Arıza rehberi
- En üstte bir iş güvenliği uyarısı durur.
- Arızalar açılır kapanır kartlar hâlinde listelenir. Başlığın solunda lamba göstergesi var:
  - kırmızı yanan,
  - sarı sönük,
  - lamba yok.
- Her arızada belirti ve numaralı kontrol adımları bulunur. Her adımda bağlantılı parça çipleri vardır; dokununca parça kendi görünümünde açılır.
- Altta "İlgili parçalar" listesi yer alır.
- Arızaya doğrudan bağlantıyla gidilebilir: `#p-<proje>--ariza--<arızaId>`.

### 5.7 Arama
- Tüm projelerde aynı anda arar. Kapsamı:
  - kazan kategorileri (model, varyant, grup, yakıt),
  - parçalar (kod, ad, model, görev),
  - arızalar (başlık, belirti, adımlar).
- Türkçe karakterlere duyarsızdır: "sicaklik" yazınca "sıcaklık" bulunur, "ı" ile "i" eşleşir.
- Birden fazla kelime girilirse sonuçta hepsi geçmelidir.
- Sorgu adres çubuğunda tutulur (`#ara--sorgu`), geri tuşuyla korunur.

### 5.8 QR okuma
- Arka kamerayla okur. Tarayıcı **BarcodeDetector** destekliyorsa onu, desteklemiyorsa **jsQR** kütüphanesini kullanır.
- Kamera açılmazsa **Fotoğraftan oku** seçeneği var.
- Okunan QR bir projeye aitse (`#p-...` ya da `#e-...`) o proje açılır. Başka bir içerikse metin ve varsa bağlantı gösterilir; bağlantı otomatik açılmaz.

### 5.9 QR etiketi
- Proje menüsü → **QR etiketi**: içinde ENORPA başlığı, QR, proje adı ve adres olan beyaz bir etiket.
- **PNG indir** ve **Yazdır** düğmeleri var.
- Önizleme ya da yerel adreste uyarı gösterir: kalıcı QR'ı GitHub Pages adresinden üret.
- Kullanıcı projelerinde ek bir not çıkar: QR'ı okutan telefonda da projenin içe aktarılmış olması gerekir.

### 5.10 Kazan kılavuzu (dokununca açılan kılavuz)
- `manual` alanı olan parçalarda (şu an AQUA projesindeki kazan, `S_KAZAN`) görselin üstünde turuncu **"Akuamarin kullanım kılavuzu"** etiketi durur.
- Dokununca bağlı kılavuz yeni sekmede açılır. Alttaki bildirimde **Kazan kartı** düğmesi parçanın normal kartını açar.
- Kılavuz bağlı değilse **Kılavuz bağla** kartı açılır. Kılavuz iki şekilde bağlanır:
  - yayınlanmış sayfanın adresi (`https://…`),
  - PDF dosyası (cihazda saklanır, internetsiz açılır).
- Proje menüsünden değiştirilir ya da kaldırılır.
- Kullanıcı projelerinde de parça formundaki "Dokununca kılavuz açılsın mı?" alanına kılavuzun adı yazılarak her parçaya bu özellik verilebilir.

### 5.11 Proje oluşturma ve düzenleme
- **Yeni proje**: ad, kısa açıklama, kazan kategorisi.
- **Görünüm ekleme**: fotoğraf seçilir. Uzun kenarı en fazla 2400 px, JPEG kalitesi 0,84 olacak şekilde sıkıştırılır. Yatay görsellerde telefonda 2,4× başlangıç yakınlaştırması kullanılır.
- **Proje sayfaları**: PDF yüklenince her sayfa 2000 px'e oluşturulup JPEG (0,8) olarak saklanır. Sayfalar resim olarak da eklenebilir (2400 px, 0,82).
- **Parça ekleme**: **Çiz** modunda parmakla kutu çizilir, ardından parça formu açılır.
- **Parça düzenleme**: mevcut kutuya dokunulur, form açılır.
- **Arıza ekleme ve düzenleme**: başlık, belirti, lamba türü, adımlar (her satır bir adım, "Neden: ne yapılır" biçiminde), ilgili parçalar.
- **Kategori değiştirme, görünüm adını değiştirme, görünüm ve sayfa silme**.

### 5.12 Paylaşım (dışa ve içe aktarma)
- **Dışa aktar**: proje ve tüm görselleri tek bir `.enorpa.json` dosyasına konur. Telefon destekliyorsa paylaş menüsü açılır (WhatsApp, e-posta…), desteklemiyorsa dosya indirilir.
- **İçe aktar**: dosya doğrulanır ve görseller cihaza yazılır. Aynı kimlikli bir proje varsa üzerine yazmak için onay istenir.

### 5.13 Kopyala ve düzenle
- Yerleşik projeler doğrudan düzenlenemez. Menüden **Kopyala ve düzenle** seçilince tüm görseller cihaza kopyalanır ve "(kopya)" adlı, düzenlenebilir yeni bir proje oluşur.

### 5.14 Çevrimdışı çalışma ve kurulum
- Service worker uygulama dosyalarını ve yerleşik projenin tüm görsellerini önbelleğe alır.
- Android/Chrome'da ana sayfada **Yükle** önerisi çıkar. iPhone'da "Paylaş → Ana Ekrana Ekle" ipucu gösterilir.
- Çevrimiçi ya da çevrimdışı olma durumu değişince bildirim çıkar.

### 5.15 Açık ve koyu tema
- Telefonun temasını izler. Tüm renkler `light-dark()` ile iki tema için tanımlıdır.

---

## 6. Ekranlar ve kullanıcı akışları

### 6.1 Ekran haritası

```mermaid
flowchart TD
  HOME["Kazanlar (ana sayfa)"] --> CAT["Kategori sayfası"]
  HOME --> FEAT["Öne çıkan proje"] --> PROJ
  CAT --> PROJ["Proje"]
  CAT --> NEW["Yeni proje"]
  HOME --> NEW
  HOME --> IMP["İçe aktar"]
  PROJ --> VIEW["Görünüm: Sistem / Pano içi / Kapak"]
  PROJ --> PAGES["Proje sayfaları"]
  PROJ --> LIST["Parça listesi"]
  PROJ --> FAULT["Arıza rehberi"]
  VIEW --> SHEET["Parça kartı"]
  SHEET --> PAGES
  SHEET --> FAULT
  SHEET --> DS["Datasheet (dış bağlantı / PDF)"]
  VIEW --> MAN["Kazan kılavuzu"]
  PROJ --> MENU["Proje menüsü"]
  MENU --> QRL["QR etiketi"]
  MENU --> EDIT["Düzenle"]
  MENU --> EXP["Dışa aktar / paylaş"]
  MENU --> CLONE["Kopyala ve düzenle"]
  EDIT --> PEDIT["Parça editörü"]
  NAV["Alt menü"] --> HOME
  NAV --> SEARCH["Ara"]
  NAV --> FHOME["Arıza"] --> FAULT
  NAV --> QR["QR okut"] --> PROJ
```

### 6.2 Ekranlar

| Ekran | Adres | Öğeler | Eylemler |
|---|---|---|---|
| Kazanlar (ana sayfa) | `#home` | ENORPA rozeti, büyük başlık, hap şeklinde arama, öne çıkan proje kartı, 4 hızlı düğme (QR okut, Yeni proje, İçe aktar, Arıza), yakıt sekmesi, model kartları | Arama, kategoriye git, projeye git, yükle |
| Kategori | `#c-<leaf>` | Koyu üst kart (yakıt · grup, model, varyant, teknik özet), proje kartları ya da boş durum | İçerik ekle, enorpa.com'da gör |
| Proje – görünüm | `#p-<id>--<view>` | Tam ekran görsel, cam sekmeler, sağ cam ray (Çerçeve, Liste, Yakın, Uzak, Sığdır), ipucu, parça çerçeveleri | Parçaya dokun, yakınlaştır, sekme değiştir, menü |
| Parça kartı | (alt kart) | Kırpma, kod, ad, model, görev, uyarı, düğmeler, ilgili arızalar, ek görsel | Datasheet, projede göster, arızaya git |
| Proje sayfaları | `#p-<id>--proje` | Sayfa düğmeleri, başlık, görüntüleyici, "Bu sayfadaki parçalar" | Sayfa değiştir, parçayı işaretle |
| Liste | `#p-<id>--liste` | Görünüm gruplu parça listesi, proje notu | Parçaya git |
| Arıza | `#p-<id>--ariza[--<fault>]` | Güvenlik uyarısı, açılır arıza kartları, adımlar, parça çipleri | Parçaya git |
| Arama | `#ara[--q]` | Arama kutusu, sonuçlar: Kazanlar, arızalar, parçalar | Sonuca git |
| Arıza (genel) | `#ariza` | Arıza rehberi olan projeler (tek proje varsa doğrudan o proje) | Projeyi aç |
| QR okut | `#qr` | Kamera görüntüsü, çerçeve, durum metni, "Fotoğraftan oku" | Okut |
| Yeni proje | `#yeni[--<leaf>]` | Ad, kısa açıklama, kategori | Oluştur |
| Düzenle | `#e-<id>` | Ad, açıklama, kategori, görünümler, proje sayfaları, arızalar, paylaşım | Görünüm/sayfa/arıza ekle-sil, dışa aktar, QR |
| Parça editörü | `#e-<id>--<view>` | Tam ekran görsel, kesik çerçeveli parçalar, Çiz düğmesi | Kutu çiz, parçayı düzenle |
| Proje bulunamadı | (QR/adres) | "Bu proje bu cihazda yok" açıklaması | İçe aktar |

### 6.3 Tel kafes (wireframe) taslakları

**Ana sayfa**
```
┌───────────────────────────────┐
│ [ENORPA]                      │
│ Servis-Saha                   │
│ Kılavuzu                      │
│ ( 🔍 Kazan, parça, lamba… (→)) │
│ ┌───────────────────────────┐ │
│ │ [Akuamarin · Kondenserli] │ │
│ │     (sistem görseli)      │ │
│ │ ┌───────────────────┐ (→)│ │
│ │ │AQUA 6000 kW …     │    │ │
│ │ │[46 parça][9 arıza]│    │ │
│ └───────────────────────────┘ │
│  (QR)  (＋)  (⤓)  (⚠)          │
│ Kazanlar                      │
│ [ Sıvı/gaz yakıtlı | Katı ]   │
│ Sıcak su / kızgın su          │
│ ┌ Akuamarin ───────────────┐ │
│ │ Kondenserli        (1) › │ │
│ │ Kondensersiz     (Boş) › │ │
│ └──────────────────────────┘ │
│ ╭─────────────────────────╮   │
│ │ (⌂ Kazanlar)  🔍  ⚠  ▣  │   │
│ ╰─────────────────────────╯   │
└───────────────────────────────┘
```

**Görünüm + parça kartı**
```
┌───────────────────────────────┐
│ (‹) AQUA 6000 kW …        (⋮) │  ← yarı saydam üst bar
│ (Sistem)(Pano içi)(Kapak)(…)  │  ← cam sekmeler
│                          (👁) │
│   tam ekran görsel       (≡)  │  ← sağ cam ray
│   [turuncu çerçeveler]   (＋) │
│                          (－) │
│ ╭───────────────────────────╮ │
│ │ [ yakınlaştırılmış kırpma ]│ │  ← cam alt kart
│ │ (PANO)                     │ │
│ │ Kontrol panosu             │ │
│ │ Kazan yan yüzeyi …         │ │
│ │ [Pano içini aç][Kapağı aç] │ │
│ ╰───────────────────────────╯ │
└───────────────────────────────┘
```

### 6.4 Temel akış: parçadan projeye

```mermaid
sequenceDiagram
  participant K as Kullanıcı
  participant V as Görüntüleyici
  participant S as Parça kartı
  participant P as Proje sayfası
  K->>V: Parçaya dokunur
  V->>V: Çerçeve seçili, görünüm parçaya kayar
  V->>S: Kart açılır (kırpma animasyonu)
  K->>S: "Projede · Sayfa 2"
  S->>P: state.mark = {sayfa, kutu}, #p-id--proje
  P->>P: Sayfa açılır, 2,6× yakınlaşır, kutu yanıp söner
```

---

## 7. Adres (URL) düzeni

Uygulama **hash** tabanlı yönlendirme kullanır. GitHub Pages'te sunucu tarafı yönlendirme gerekmez ve QR'lar düz bir adres içerir. Segmentler `--` ile ayrılır.

| Adres | Ekran | Not |
|---|---|---|
| `#home` (ya da boş) | Kazanlar | |
| `#c-<leafId>` | Kategori | ör. `#c-sg-akuamarin-kondenserli` |
| `#p-<projeId>` | Projenin ilk görünümü | QR'lar bu biçimi kullanır |
| `#p-<projeId>--<viewKey>` | Belirli görünüm | `sistem`, `ic`, `kapak` ya da kullanıcı görünümü `v…` |
| `#p-<projeId>--<viewKey>--<partId>` | Görünüm + parça kartı | ör. `#p-aqua-6000--ic--KM1` |
| `#p-<projeId>--proje` | Proje sayfaları | Son açılan sayfa hatırlanır (oturum içi) |
| `#p-<projeId>--liste` | Parça listesi | |
| `#p-<projeId>--ariza[--<faultId>]` | Arıza rehberi | ör. `#p-aqua-6000--ariza--f-h3` |
| `#e-<projeId>` | Düzenleme | Yalnız kullanıcı projeleri |
| `#e-<projeId>--<viewKey>` | Parça editörü | |
| `#yeni[--<leafId>]` | Yeni proje | Kategori önceden seçili gelir |
| `#ara[--<sorgu>]` | Arama | Sorgu URL kodlamalıdır |
| `#ariza` | Arıza (genel) | |
| `#qr` | QR okut | |

**Kimlik kuralı:** Proje, görünüm, parça ve arıza kimliklerinde `--` kullanılmaz. Kimlikler harf, rakam, `-` ve `_` içerir. Yeni kimlikler `uid(önek)` ile üretilir: önek + zaman (36 tabanında) + 4 rastgele karakter. Önekler: proje `u`, görünüm `v`, parça `t`, arıza `f`, görsel `b`.

---

## 8. Teknik mimari

### 8.1 Teknoloji

| Katman | Seçim | Neden |
|---|---|---|
| Arayüz | Saf HTML + CSS + JavaScript (ES2020) | Derleme yok. Herkes düzenleyebilir, GitHub Pages'te doğrudan çalışır. |
| Yönlendirme | Hash router (`hashchange`) | Statik sunucuda çalışır, QR dostu |
| Kalıcı veri | IndexedDB (`projects`, `blobs`) | Büyük görselleri ve PDF'leri cihazda saklamak için |
| Küçük tercih | `localStorage` (`fuel`) | Yakıt sekmesi seçimi |
| Çevrimdışı | Service worker, önce önbellek (cache-first) | Kazan dairesinde internet yok |
| QR okuma | BarcodeDetector → `vendor/jsQR.js` (1.4.0) | Yerel kopya, çevrimdışı çalışır |
| QR üretme | `vendor/qrcode.js` (qrcode-generator 1.4.4) | Yerel kopya |
| PDF | `vendor/pdf.min.js` + worker (pdf.js 3.11.174) | PDF projeyi sayfa görsellerine çevirir; yalnız gerektiğinde yüklenir |
| Yayın | GitHub Pages (HTTPS) | Ücretsiz. Kamera için HTTPS şart. |

### 8.2 Dosya yapısı

```
enorpa-servis-saha/
├─ index.html              Kabuk (38 satır): #top, #app, #nav, #scrim, #sheet, #modal, #toast
├─ app.css                 Stiller (283 satır). Sondaki "v1.2 cam arayüz" bloğu önceki stilleri ezer
├─ app.js                  Uygulamanın tamamı (779 satır, tek IIFE)
├─ data.js                 Yerleşik veri: DS, window.BUILTIN, window.CATALOG
├─ sw.js                   Service worker (VERSION v1.3.0)
├─ manifest.webmanifest    PWA manifesti
├─ README.md               Kısa tanıtım ve yayın adımları
├─ CLAUDE.md               Claude Code için kısa bağlam
├─ docs/
│  └─ PROJE_DOKUMANI.md    Bu doküman
├─ icons/                  icon-192, icon-512, maskable-512, apple-180
├─ vendor/                 jsQR.js, qrcode.js, pdf.min.js, pdf.worker.min.js
├─ projects/aqua-6000/     sistem.jpg, pano-ic.jpg, pano-kapak.jpg, proj-1..5.jpg,
│                          kondenser-ekipman.jpg, baca-cizim.jpg
└─ tools/sistem-semasi/    build_sistem.py, helpers.txt, baca.txt, README.md, girdiler/
```

### 8.3 Başlatma sırası

1. `index.html` önce `data.js` (BUILTIN, CATALOG), sonra `app.js` dosyasını yükler.
2. `app.js` service worker'ı kaydeder (yalnız `http(s)` adreslerinde).
3. `loadProjects()` yerleşik projelerle IndexedDB'deki kullanıcı projelerini birleştirip `PROJECTS` dizisine koyar. Kullanıcı projeleri son güncellenen önde olacak şekilde sıralanır.
4. `route()` adrese göre ekranı çizer.
5. Proje ekranlarında önce `preload(p)` çalışır (IndexedDB görsellerini objectURL'e çevirir), ardından `loadManuals(p)` (bağlı kılavuzlar).

### 8.4 `app.js` modül haritası

| Bölüm | Fonksiyonlar | Görev |
|---|---|---|
| Yardımcılar | `$`, `$$`, `esc`, `norm`, `clamp`, `uid`, `narrow` | DOM seçimi, HTML kaçırma, Türkçe normalizasyon, kimlik üretimi, dar ekran (< 760 px) kontrolü |
| İkonlar | `I` nesnesi | Satır içi SVG ikonlar (plus, minus, fit, eye, pen, list, qr, search, arrow) |
| IndexedDB | `DB.get/put/del/all` | Promise tabanlı küçük sarmalayıcı |
| Görsel adresleri | `resolve`, `src`, `refsOf`, `preload` | `idb:` referanslarını objectURL'e çevirir |
| Projeler | `loadProjects`, `getP`, `saveProject` | Birleştirme, bulma, kaydetme (`updated` damgası) |
| Katalog | `LEAVES`, `leafOf`, `leafName`, `inCat`, `catOptions` | CATALOG'u düz kategori listesine çevirir, kategori seçim kutusu üretir |
| Arayüz parçaları | `toast`, `showModal`, `closeModal`, `ask`, `openSheet`, `closeSheet`, `setTop`, `loadScript` | Bildirim, modal, onay, alt kart, üst bar, ihtiyaç anında script yükleme |
| Görüntüleyici | `makeViewer`, `zoomControls`, `enableDraw` | Yakınlaştırma, hareketler, odaklama, kutu çizme |
| Yönlendirme | `route`, `notFound` | Ekran seçimi, temizlik (`cleanups`), sınıf sıfırlama |
| Ana sayfa | `renderHome`, `renderCat` | Katalog, öne çıkan proje, kategori sayfası |
| Proje | `projectTabs`, `renderProject`, `renderView`, `openPart`, `renderPages`, `renderList`, `renderFaults`, `partLink`, `faultsFor`, `projectMenu` | Proje ekranları |
| Kılavuz | `manuals`, `mkey`, `loadManuals`, `manualForm`, `tapPart` | Dokununca açılan kılavuz |
| Arama ve arıza | `renderSearch`, `renderFaultHome` | |
| QR | `handleQR`, `decodeImageQR`, `renderQR`, `qrLabel` | Okuma, çözme, etiket |
| Editör | `compress`, `putBlob`, `renderNew`, `renderEditor`, `faultForm`, `renderPartEditor`, `partForm` | Oluşturma ve düzenleme |
| Paylaşım | `blobToData`, `slug`, `exportProject`, `importFlow`, `cloneBuiltin` | Dosya biçimi ve kopyalama |
| Başlatma | `hashchange`, `online/offline`, SW kaydı, `loadProjects().then(route)` | |

### 8.5 Durum (state)

| Değişken | İçerik | Ömrü |
|---|---|---|
| `PROJECTS` | Yerleşik ve kullanıcı projeleri | Sayfa ömrü (her kayıtta yeniden yüklenir) |
| `state.page[projeId]` | Proje sekmesinde son açılan sayfa | Oturum |
| `state.mark` | Proje sayfasında işaretlenecek kutu `{pid, page, box, code}` | Bir sonraki sayfa çizimine kadar |
| `state.hideHs` | Parça çerçeveleri gizli mi | Oturum |
| `urls` | `idb:` referansı → objectURL önbelleği | Sayfa ömrü |
| `manuals` | `man:<proje>:<parça>` → `{url, title, kind}` | Sayfa ömrü (proje açılışında yenilenir) |
| `cleanups` | Ekran değişince çalışacak temizlik fonksiyonları (ör. kamerayı kapatma) | Ekran ömrü |
| `installEvt` | `beforeinstallprompt` olayı | Sayfa ömrü |

### 8.6 Çizim yaklaşımı
- Her ekran `app.innerHTML` ile şablon metinlerinden yeniden çizilir. Olaylar çizimden sonra bağlanır.
- Dışarıdan gelen ya da kullanıcının girdiği tüm metinler `esc()` ile kaçırılır.
- Gövde sınıfları: `body.home` (ana sayfa, saydam üst bar) ve `body.immersive` (tam ekran görünüm, editör). `route()` her geçişte bu sınıfları temizler.

### 8.7 Tasarım kararları

| Karar | Seçenekler | Gerekçe |
|---|---|---|
| PWA | Yerel Android/iOS uygulaması, Capacitor APK | Kullanıcı PWA'yı seçti. Mağaza gerekmez, GitHub Pages yeterli, mevcut ENORPA uygulamalarıyla aynı yöntem. |
| Derleme yok | React/Vite | Her yerden düzenlenebilir. Claude Code ve el ile bakım kolay. |
| Hash router | History API | Statik sunucuda 404 sorunu yok. QR adresi sade. |
| Koordinatlar orijinal piksel | Yüzde | Görsel küçültülse bile veri değişmez. Editör ve üretim betiği aynı sistemi kullanır. |
| Yerleşik ve kullanıcı verisi ayrı | Tek veri | Yerleşik veri her güncellemeyle gelir. Kullanıcı verisi cihazda kalır. Çakışma olmaz. |
| İçe aktarmada kimlik korunur | Her zaman yeni kimlik | Panodaki QR ekipteki her telefonda aynı projeyi açar. |
| Kütüphaneler yerel | CDN | Çevrimdışı çalışma şartı |
| Cam (glass) arayüz | Klasik koyu bant | Kullanıcının verdiği Dribbble örneğine göre modern görünüm |

---

## 9. Veri modeli

### 9.1 Genel bakış

```mermaid
classDiagram
  class Project {
    +id
    +name
    +sub
    +cat
    +base
    +views
    +pages
    +parts
    +faults
    +note
  }
  class View {
    +key
    +title
    +img
    +w
    +h
    +zoom
  }
  class Page {
    +img
    +title
    +w
    +h
  }
  class Part {
    +id
    +v
    +box_veya_c
    +code
    +name
    +model
    +fn
    +warn
    +ds
    +dsFile
    +pj
    +go
    +img
    +manual
  }
  class Fault {
    +id
    +lamp
    +title
    +sym
    +causes
    +parts
  }
  class Leaf {
    +id
    +fuel
    +type
    +model
    +variant
    +spec
    +url
  }
  Project "1" --> "*" View : views
  Project "1" --> "*" Page : pages
  Project "1" --> "*" Part : parts
  Project "1" --> "*" Fault : faults
  Part --> View : v = key
  Fault --> Part : parts / causes
  Project --> Leaf : cat
```

### 9.2 Project (proje)

| Alan | Tür | Zorunlu | Açıklama |
|---|---|---|---|
| `id` | metin | Evet | Benzersiz kimlik. Yerleşikte okunur ad (`aqua-6000`), kullanıcıda `u…`. QR'lar buna bağlıdır, değiştirilmemeli. |
| `name` | metin | Evet | Proje adı (ör. "AQUA 6000 kW – kondenserli") |
| `sub` | metin | Hayır | Kısa açıklama (ör. "Kazan · kondenser · baca · Pano PR25-0783") |
| `cat` | metin | Hayır | Kategori (leaf) kimliği. Boşsa "Kategorisiz". |
| `base` | metin | Yerleşikte | Görsel klasörü (ör. `projects/aqua-6000/`). Kullanıcı projesinde `""`. |
| `views` | View[] | Evet | Görünümler. İlki varsayılan sekme olur. |
| `pages` | Page[] | Hayır | Elektrik projesi sayfaları |
| `pw`, `ph` | sayı | Hayır | Sayfalara ayrı boyut verilmemişse sayfa görsellerinin orijinal boyutu (AQUA: 1819×1287) |
| `parts` | Part[] | Evet | Tıklanabilir parçalar |
| `faults` | Fault[] | Hayır | Arıza rehberi |
| `note` | metin | Hayır | Liste ve arıza sekmesinde gösterilen kaynak notu |
| `builtin` | bool | – | Yalnız yerleşik projelerde `true`. Kaydederken ve içe aktarırken silinir. |
| `created`, `updated` | sayı (ms) | – | Oluşturma ve güncelleme zamanı |

### 9.3 View (görünüm)

| Alan | Tür | Açıklama |
|---|---|---|
| `key` | metin | Sekme anahtarı. Yerleşikte `sistem`, `ic`, `kapak`; kullanıcıda `v…`. |
| `title` | metin | Sekme adı |
| `img` | metin | Görsel referansı: dosya adı (yerleşik) ya da `idb:<anahtar>` |
| `w`, `h` | sayı | Koordinat sisteminin genişliği ve yüksekliği (orijinal piksel) |
| `zoom` | sayı | Dar ekranda başlangıç yakınlaştırması (yatay görsellerde 2,4–2,6; 0 ya da yoksa 1×) |

### 9.4 Page (proje sayfası)

| Alan | Tür | Açıklama |
|---|---|---|
| `img` | metin | Görsel referansı |
| `title` | metin | Sayfa başlığı (ör. "Güç devresi") |
| `w`, `h` | sayı | Kullanıcı sayfalarında gerçek boyut. Yerleşikte proje düzeyindeki `pw/ph` kullanılır. |

### 9.5 Part (parça)

| Alan | Tür | Zorunlu | Açıklama |
|---|---|---|---|
| `id` | metin | Evet | Proje içinde benzersiz (ör. `KM1`, `S_PT`, `t…`) |
| `v` | metin | Evet | Bulunduğu görünümün `key` değeri |
| `box` | [x0,y0,x1,y1] | `box` ya da `c` | Dikdörtgen alan (orijinal piksel) |
| `c` | [x,y,r] | `box` ya da `c` | Daire alan (lamba ve butonlar için) |
| `code` | metin | Evet | Rozette görünen kod (ör. `-Q1`, `H3`, `X1 19–24`, `1 · TERMOSTAT`) |
| `name` | metin | Evet | Parça adı |
| `model` | metin | Hayır | Marka/model ya da konum bilgisi |
| `fn` | metin | Hayır | Görevi ve bağlantı bilgisi |
| `warn` | metin | Hayır | Turuncu uyarı kutusu |
| `ds` | URL | Hayır | Dış datasheet bağlantısı |
| `dsl` | metin | Hayır | Datasheet açıklaması (kartta küçük not) |
| `dsFile` | `idb:` | Hayır | Cihaza yüklenmiş datasheet PDF'i |
| `nods` | metin | Hayır | Datasheet yokken gösterilecek metin (ör. "Model bilinmiyor") |
| `pj` | [[sayfa, kutu\|null], …] | Hayır | Elektrik projesindeki yerleri. Kutu `null` ise sayfa açılır ama işaret konmaz. |
| `go` | [[sekme, etiket], …] | Hayır | Kartta sekme geçiş düğmeleri (ör. `[["ic","Pano içini aç"]]`) |
| `img` | metin | Hayır | Kartın altında gösterilen ek görsel |
| `manual` | `{title, url?, file?}` | Hayır | Dokununca açılan kılavuz. `url`/`file` boşsa kullanıcı cihazda bağlar. |

### 9.6 Fault (arıza)

| Alan | Tür | Açıklama |
|---|---|---|
| `id` | metin | Kimlik (ör. `f-h3`) |
| `lamp` | `red` \| `yellow-off` \| `none` | Başlıktaki lamba göstergesi |
| `title` | metin | Başlık (ör. "KAZAN SICAKLIĞI YÜKSEK (H3) yanıyor") |
| `sym` | metin | Belirti |
| `causes` | [[başlık, açıklama, [parçaId…]], …] | Numaralı kontrol adımları. Her adıma parça bağlanabilir. |
| `parts` | [parçaId…] | Arızanın genel ilgili parçaları. Parça kartındaki "İlgili arızalar" bu alandan ve adım bağlantılarından hesaplanır. |

### 9.7 Katalog (CATALOG ve Leaf)

```js
window.CATALOG = [
  { fuel: "sg", title: "Sıvı / gaz yakıtlı", groups: [
    { type: "Sıcak su / kızgın su kazanları", models: [
      { name: "Akuamarin", spec: "…", url: "https://enorpa.com/…",
        leaves: [ { id: "sg-akuamarin-kondenserli", name: "Kondenserli" },
                  { id: "sg-akuamarin-kondensersiz", name: "Kondensersiz" } ] }
    ]}
  ]},
  { fuel: "ky", title: "Katı yakıtlı", groups: [ … ] }
];
```

- Tek varyantlı modellerde `leaves: [{ id }]` yazılır, `name` verilmez.
- Uygulama bu ağacı düz bir `LEAVES` listesine çevirir: `{id, fuel, fuelTitle, type, model, variant, spec, url}`.
- Kategori kimliği önekleri: `sg-` sıvı/gaz, `ky-` katı yakıt.

### 9.8 Koordinat sistemi
- Tüm kutular, görünümün `w × h` boyutundaki **orijinal piksel** sistemindedir. Ekranda yüzdeye çevrilir.
- AQUA projesinde:
  - Sistem: 5026 × 2597 (görsel 3000 px genişliğe küçültüldü, koordinatlar değişmedi)
  - Pano içi: 1659 × 2212
  - Kapak: 1200 × 1600
  - Proje sayfaları: 1819 × 1287
- Editörde çizilen kutular da görselin kendi piksel sistemine kaydedilir (`toImg()`).

### 9.9 Örnek parça

```js
{ id: "KM1", v: "ic", box: [592, 1000, 778, 1285], code: "-KM1",
  name: "Kondenser pompası kontaktörü", model: "ABB AX09-30-01, 9 A",
  fn: "Pompa aktif anahtarı (B3) açıkken ve brülör çalıştı sinyali gelince bobini enerjilenir…",
  ds: DS.ax, dsl: "ABB AX kontaktör kataloğu",
  pj: [[1, [805, 505, 945, 585]], [3, [1060, 870, 1160, 940]]] }
```

---

## 10. Depolama

### 10.1 IndexedDB

| Veritabanı | Depo | Anahtar | İçerik |
|---|---|---|---|
| `enorpa-pano` (v1) | `projects` | `id` (keyPath) | Kullanıcı projeleri (JSON) |
| | `blobs` | `b<zaman><rastgele>` | Görsel ve PDF Blob'ları (görünüm, sayfa, parça görseli, datasheet PDF) |
| | `blobs` | `man:<projeId>:<parçaId>` | Bağlı kılavuz: `{url}` nesnesi ya da PDF Blob |

Veritabanı adı tarihsel olarak `enorpa-pano` kaldı. Değiştirilirse kullanıcıların kayıtlı projeleri görünmez olur; değiştirme.

### 10.2 Diğer depolar

| Yer | Anahtar | Değer |
|---|---|---|
| `localStorage` | `fuel` | `sg` ya da `ky` (son seçilen yakıt sekmesi) |
| Cache Storage | `enorpa-servis-saha-v1.3.0` | Uygulama dosyaları ve yerleşik görseller |

### 10.3 Yaşam döngüsü kuralları
- **Görünüm silme:** görünümün blob'u ve o görünümdeki parçalar silinir.
- **Sayfa silme:** sayfanın blob'u silinir. Parçaların `pj` sayfa numaraları kaydırılır, silinen sayfadaki işaretler kaldırılır.
- **Parça silme:** parça, arızaların `parts` listesinden çıkarılır.
- **Proje silme:** `refsOf()` ile bulunan tüm blob'lar ve proje kaydı silinir. Not: `man:` kılavuz kayıtları silinmez (bkz. bölüm 24).
- **Kaydetme:** `saveProject()` `updated` damgasını basar, projeyi JSON kopyası olarak yazar ve `PROJECTS` dizisini yeniden yükler.

---

## 11. Çevrimdışı çalışma ve güncelleme

### 11.1 Service worker (`sw.js`)
- **Önbellek adı:** `enorpa-servis-saha-` + `VERSION` (şu an `v1.3.0`).
- **Kurulum:** `CORE` listesindeki 24 dosya önbelleğe alınır. Liste: kabuk, stil, kod, veri, manifest, ikonlar, kütüphaneler, AQUA görselleri. Ardından `skipWaiting()` çalışır.
- **Etkinleşme:** eski sürüm önbellekleri silinir, `clients.claim()` çalışır.
- **İstekler:** Yalnız aynı kaynaktan gelen `GET` istekleri yakalanır.
  1. Önce önbelleğe bakılır (sorgu dizesi yok sayılır).
  2. Önbellekte yoksa ağdan alınır ve başarılı yanıt önbelleğe eklenir.
  3. Ağ da yoksa `index.html` döner.
- **Dış bağlantılar** (datasheet'ler, enorpa.com) yakalanmaz, internet ister.

### 11.2 Güncelleme akışı
1. `sw.js` dosyasında `VERSION` artırılır ve dosyalar yayınlanır.
2. Tarayıcı yeni service worker'ı bulur ve kurar. Kurulumda `skipWaiting()` çağrıldığı için yeni sürüm hemen devreye girer.
3. Sayfa `controllerchange` olayında **kendiliğinden yenilenir**. "Yeni sürüm hazır – Yenile" bildirimi kısa süre görünebilir ama yenileme beklemeden olur (bkz. bölüm 24, bilinen sorun 1).

### 11.3 Sürümleme kuralı
- Her yayında `sw.js` içindeki `VERSION` ve ana sayfadaki "Sürüm x.y" yazısı birlikte artırılır.
- Yeni bir statik dosya eklenirse `CORE` listesine de eklenir. Eklenmezse dosya yalnız ilk istekte önbelleğe girer.

---

## 12. Görüntüleyici ve etkileşim ayrıntıları

### 12.1 Yapı
- `.viewer`: kaydırılabilir kap (`overflow:auto`, `touch-action: pan-x pan-y`).
- İçinde `.canvas` (görsel + parça düğmeleri + işaretler) bulunur.
- Yakınlaştırma `.canvas` genişliğinin yüzde olarak değiştirilmesiyle yapılır (`z × 100%`). Görsel `width:100%` ile ölçeklenir. Parçalar yüzde konumda olduğu için birlikte büyür.
- Sürükleyici modda `.canvas`'ın üst/alt kenar boşluğu vardır (üst bar + sekmeler, alt menü). Bu yüzden `setZoom` ve `focus` hesapları `cv.offsetLeft/offsetTop` değerlerini katar.

### 12.2 Hareketler

| Hareket | Davranış |
|---|---|
| Tek parmak kaydırma | Tarayıcının doğal kaydırması |
| İki parmak sıkıştırma | `touchmove` ile yakalanır (`passive:false`). Yakınlaştırma parmakların orta noktasına göre yapılır. |
| Çift dokunma | 320 ms içinde iki dokunuş: yakınlık 1,4×'ten büyükse 1×, değilse 2,6× (dokunulan noktaya göre) |
| Ctrl + tekerlek | Masaüstünde yakınlaştırma (adım 1,15 / 0,87) |
| Yakın / Uzak / Sığdır | 1,5 kat büyütme/küçültme, 1×'e dönme |

### 12.3 Parametreler

| Parametre | Değer |
|---|---|
| Yakınlaştırma aralığı | 1×–10× (proje sayfalarında en çok 8×) |
| Dar ekran sınırı | 760 px |
| Sistem görünümü başlangıcı (dar ekran) | 2,6× ve yatayda %30, dikeyde %60 kaydırma |
| Derin bağlantıyla parça açma (yatay görsel, dar ekran) | Gerekirse 2,6× |
| Parça odaklama | Parça merkezi yatayda ortalanır, dikeyde ekranın %28'ine getirilir |
| Proje sayfası başlangıcı (dar ekran) | 1,8× |
| Proje işaretine odaklanma | 2,6× ve ekranın %45'i |
| Kart kırpma yakınlığı | `w / kutu genişliği × (yatayda 0,45, dikeyde 0,7)`, 1,6–16 aralığında |
| Kutu çizme en küçük boyut | Görsel genişliği ve yüksekliğinin %0,6'sı |

### 12.4 Parça düğmeleri (sıcak noktalar)
- `<button class="hs">` öğeleridir. `aria-label` parça adıdır (kılavuzlu parçada kılavuz adı).
- Daire parçalar `.round` sınıfı alır.
- Seçili parça `.sel` sınıfı alır: turuncu dolgu ve büyüyüp kaybolan halka (1,1 s).
- Editörde `.edit` sınıfı kesik çizgi ve kod etiketi gösterir.
- Kılavuzlu parça `.man` sınıfı alır ve ortasında turuncu kitap ikonlu etiket olur.

---

## 13. QR sistemi

- **QR adresi:** `location.origin + location.pathname + '#p-' + projeId`. GitHub Pages'te örneğin `https://ferhathaciosmanoglu.github.io/enorpa-servis-saha/#p-aqua-6000`.
- **QR üretimi:** qrcode-generator, hata düzeltme seviyesi **M**, modül boyutu 10 px, kenar boşluğu 20 px. Çıktı PNG data URL.
- **Okuma döngüsü:**
  1. Kamera `facingMode: environment` ile açılır.
  2. Her 220 ms'de bir kare çözülür: önce BarcodeDetector denenir, yoksa jsQR (kare en çok 900 px'e küçültülür).
  3. İlk başarılı okumada kamera kapanır ve `handleQR()` çalışır.
- **`handleQR()` kuralları:**
  - Adresin hash'i `#p-` ya da `#e-` ile başlıyorsa uygulama içinde açılır.
  - Metin `p-…` ile başlıyorsa yine o proje açılır.
  - Diğer durumlarda metin ve varsa bağlantı modalda gösterilir. Bağlantı otomatik açılmaz.
- **Kısıtlar:**
  - Kamera yalnız HTTPS ya da `localhost` üzerinde çalışır.
  - Önizleme (claude.ai) ve yerel adresten üretilen QR'lar kalıcı değildir.
  - Kullanıcı projelerinin QR'ı, projeyi içe aktarmamış telefonlarda "Bu proje bu cihazda yok" ekranını açar.

---

## 14. Proje paylaşım dosyası (.enorpa.json)

### 14.1 Biçim

```json
{
  "format": "enorpa-pano",
  "version": 1,
  "exported": "2026-12-13T12:07:00.000Z",
  "project": {
    "id": "umxlsubhdy6gb",
    "name": "Turkuaz 1500 kW – Ankara",
    "sub": "Pano PR26-0102",
    "cat": "ky-turkuaz",
    "base": "",
    "views": [{ "key": "v…", "title": "Pano içi", "img": "idb:b…", "w": 1659, "h": 2212, "zoom": 0 }],
    "pages": [{ "img": "idb:b…", "title": "Proje s.1", "w": 2000, "h": 1414 }],
    "parts": [{ "id": "t…", "v": "v…", "box": [10, 20, 110, 140], "code": "-Q1", "name": "Motor koruma", "pj": [[1, [700, 300, 900, 420]]] }],
    "faults": [],
    "created": 1797163000000,
    "updated": 1797163500000
  },
  "blobs": {
    "b…": "data:image/jpeg;base64,/9j/4AAQ…"
  }
}
```

### 14.2 Kurallar
- **Dışa aktarma:** `refsOf(p)` ile bulunan tüm `idb:` referansları (görünüm, sayfa, parça görseli, datasheet PDF) data URL olarak `blobs` alanına konur. Dosya adı proje adından üretilir (`turkuaz-1500-kw-ankara.enorpa.json`).
- **İçe aktarma:**
  - `format` alanı `enorpa-pano` değilse ya da `project.id` yoksa dosya reddedilir.
  - `builtin` alanı silinir, `base` alanı boşaltılır.
  - Kimlik yerleşik bir projeyle çakışıyorsa yeni kimlik verilir. Kullanıcı projesiyle çakışıyorsa üzerine yazmak için onay istenir.
  - Blob'lar **aynı anahtarlarla** yazılır, böylece referanslar bozulmaz.
- **Boyut:** Görseller base64 olduğu için dosya, görsellerin toplamından yaklaşık %33 büyüktür.
- **Eksik:** Bağlı kılavuzlar (`man:` kayıtları) dosyaya dahil edilmez (bkz. bölüm 24).

---

## 15. Editör ayrıntıları

### 15.1 Yeni proje
- Alanlar: ad (zorunlu), kısa açıklama, kategori (kategori sayfasından gelindiyse önceden seçili).
- Kaydedince düzenleme ekranına (`#e-<id>`) gidilir.

### 15.2 Düzenleme ekranı
- **Görünümler:** küçük resim, ad kutusu (değişince kaydedilir), **Parçalar (n)** ve **Sil** düğmeleri. **＋ Fotoğraf ekle** ile yeni görünüm eklenir.
- **Elektrik projesi sayfaları:** küçük resimler ve **Sil**. Yükleme seçenekleri: **＋ PDF yükle** (ilerleme çubuklu) ve **＋ Sayfa resmi** (çoklu seçim).
- **Arıza rehberi:** liste ve **＋ Arıza ekle** / **Düzenle**.
- **Paylaşım:** **Dışa aktar / paylaş**, **QR etiketi**, **Bitti – projeyi aç**.

### 15.3 Parça editörü
- Görünüm tam ekran açılır. Mevcut parçalar kesik çerçeve ve kod etiketiyle gösterilir.
- Sağ raydaki **Çiz** düğmesi çizim modunu açar. Bu modda kaydırma kapanır (`touch-action:none`).
- Parmakla sürükleyerek kutu çizilir. Kutu çok küçükse uyarı çıkar. Çizim bitince parça formu açılır ve çizim modu kapanır.

### 15.4 Parça formu

| Alan | Not |
|---|---|
| Kod / etiket, Parça adı | Biri zorunlu. Boş olan diğerinden doldurulur. |
| Marka / model | |
| Görevi / açıklama | Çok satırlı |
| Uyarı | Kartta turuncu kutu |
| Dokununca kılavuz açılsın mı? | Kılavuz adı yazılırsa parça kılavuz açan parça olur |
| Datasheet bağlantısı | Yalnız `http(s)://` ile başlayan adres kabul edilir |
| Datasheet dosyası | PDF cihaza kaydedilir |
| Elektrik projesinde işaretle | Sayfa seçilir. **Sayfada kutu çiz** ile modalda o sayfanın üzerine kutu çizilir. Kutu çizilmezse sayfa işaretsiz bağlanır. |

Editörde bir parça yalnız **bir** proje sayfasına bağlanabilir. Yerleşik veride birden fazla sayfa bağlıdır.

### 15.5 Arıza formu
- Başlık (zorunlu), belirti, lamba türü.
- Adımlar: her satır bir adımdır. "Neden: ne yapılır" biçiminde yazılırsa iki nokta üst üsteden önceki kısım kalın başlık olur.
- İlgili parçalar: onay kutularıyla seçilir.
- Editörde adım bazında parça bağlanamaz (yalnız arıza geneli).

---

## 16. Tasarım sistemi

### 16.1 İlham
Kullanıcının örnek verdiği Dribbble çalışması: "Social Media App UI Design" (Looma), Shasanko Creations. Bu çalışmadan alınan fikirler:
- tam ekran görsel,
- sağda alt alta dizili, etiketli, yuvarlak cam düğmeler,
- cam sekmeler,
- yüzen hap şeklinde menü,
- yuvarlak köşeli büyük kartlar,
- vurgu renginde yuvarlak eylem düğmesi.

Örnekteki pembe/kırmızı vurgunun yerine ENORPA turuncusu kullanıldı.

### 16.2 Renkler (CSS değişkenleri)

| Değişken | Açık tema | Koyu tema | Kullanım |
|---|---|---|---|
| `--acc` | `#e8501e` | `#e8501e` | ENORPA turuncusu: vurgular, seçili sekme, rozet |
| `--acc2` | `#fff0e8` | `#2c1a11` | Açık turuncu zemin (çip, kod kutusu) |
| `--bg` | `#eef0f3` | `#0e1013` | Sayfa zemini |
| `--card` | `#ffffff` | `#181b1f` | Kartlar |
| `--ink` | `#16181b` | `#eceef0` | Metin |
| `--mute` | `#5e656d` | `#9aa2ab` | İkincil metin |
| `--line` | `#e1e4e8` | `#2b3036` | Çizgiler |
| `--band` | `#1f2226` | `#1f2226` | Koyu üst kart |
| `--glass` | `rgba(255,255,255,.72)` | `rgba(30,33,38,.66)` | Cam yüzeyler |
| `--glass-b` | `rgba(255,255,255,.9)` | `rgba(255,255,255,.08)` | Cam kenarlığı |

Lamba renkleri: kırmızı `#e53935` (parlamalı), sarı sönük (`#5a5a3a` zemin + `#e0b400` kenar). Kablo renkleri bölüm 17.6'da.

### 16.3 Cam (glass) tarifi
- **Açık cam:** `background: var(--glass)`, `backdrop-filter: blur(22–26px) saturate(1.5–1.6)`, 1 px `--glass-b` kenarlık.
- **Fotoğraf üstü cam:**
  - düğmeler: `rgba(255,255,255,.18)` zemin, `rgba(255,255,255,.28)` kenarlık, `blur(16px)`, beyaz ikon;
  - üst bar: `rgba(18,20,24,.38)`.
- **Gölge:** kartlarda `0 10px 30px rgba(20,24,30,.08)`, yüzen menüde `0 12px 34px rgba(0,0,0,.18)`, turuncu düğmelerde `0 6px 16px rgba(232,80,30,.35–.45)`.

### 16.4 Yazı
- Yazı tipi: `Inter, system-ui, -apple-system, "Segoe UI", Roboto`. Inter ayrıca yüklenmiyor; cihazda yoksa sistem fontu (iOS'ta SF Pro, Android'de Roboto) kullanılır.
- Ana başlık 38 px, satır aralığı 1,02, harf aralığı −0,03em. Bölüm başlıkları 22 px, parça adı 23 px, gövde 16 px, notlar 13–13,5 px.

### 16.5 Biçim ve ölçüler

| Öğe | Değer |
|---|---|
| Kart köşesi | 24 px (`--r`). Öne çıkan kart 30 px, alt kart 30 px, liste satırı 20 px. |
| Düğmeler, çipler, sekmeler | Tam yuvarlak (999 px) |
| Üst bar yüksekliği | 56 px + güvenli alan |
| Alt menü | 64 px yükseklik, kenarlardan 14 px içeride, en geniş 560 px, alttan 10 px + güvenli alan |
| Ray düğmesi | 48 px daire, altında 10,5 px etiket |
| Hızlı düğme ikonu | 44 px daire |
| Öne çıkan kart | 260 px yükseklik |
| En küçük dokunma hedefi | 44 px |

### 16.6 İkonlar
Satır içi SVG kullanılır: 24 px görünüm kutusu, 1,9 çizgi kalınlığı, yuvarlak uçlar, `currentColor`.
- Menü ikonları: ev, büyüteç, uyarı üçgeni, QR.
- Diğer ikonlar: geri oku, üç nokta, artı, eksi, sığdır, göz (çerçeve), kalem (çiz), liste, ok, indirme, kitap (kılavuz).

### 16.7 Bileşenler
- **Hap arama:** beyaz zemin, solda büyüteç, sağda turuncu yuvarlak ok düğmesi.
- **Öne çıkan proje kartı:** görsel zemin, alt kararma gradyanı, üstte cam kategori çipi, altta cam bilgi şeridi, sağ altta turuncu ok.
- **Hızlı düğmeler:** 4 sütun, kart üstünde yuvarlak ikon ve etiket. İlki (QR) turuncu dolu.
- **Yakıt sekmesi:** hap şeklinde iki seçenek, seçili olan turuncu.
- **Model kartı ve varyant satırı:** başlık, gri teknik özet, sayı rozeti (turuncu ya da gri "Boş"), `›`.
- **Alt kart:** cam, kenarlardan 10 px içeride, en fazla ekranın %76'sı. Masaüstünde sağdan 420 px çekmece.
- **Bildirim (toast):** koyu hap, isteğe bağlı eylem düğmesi.

### 16.8 Hareket

| Animasyon | Süre | Nerede |
|---|---|---|
| `hint` (çerçeve nabzı) | 2,6 s, sonsuz | Parça çerçeveleri |
| `ping` (seçim halkası) | 1,1 s, sonsuz | Seçili parça |
| `blink` (proje işareti) | 1,2 s × 4 | Proje sayfasındaki kutu |
| `zin` (kırpma yakınlaşması) | 0,7 s | Kart görseli |
| Alt kart girişi | 0,42 s `cubic-bezier(.2,.9,.3,1)` | Alt kart ve çekmece |
| Bildirim | 0,3 s | Toast |

`prefers-reduced-motion: reduce` açıksa tüm animasyon ve geçişler kapanır.

### 16.9 Erişilebilirlik
- Tüm ikon düğmelerinde `aria-label` var. Alt kart `aria-live="polite"`, sekmeler `role="tablist"`.
- Klavye odağında 3 px turuncu çerçeve (`:focus-visible`) çıkar.
- Lamba durumları yalnız renkle değil, metinle de verilir (başlıkta "yanıyor", "sönük").
- Metin alanları 16 px'tir; iOS'ta otomatik yakınlaşma olmaz.

### 16.10 Ekran kırılımları

| Genişlik | Davranış |
|---|---|
| < 560 px | Fotoğraf üstü sekmeler sola yaslanır ve kaydırılır |
| < 760 px | "Dar ekran" başlangıç yakınlaştırmaları |
| ≥ 900 px | Alt kart sağ çekmeceye dönüşür |

---

## 17. Yerleşik içerik: AQUA 6000 kW kondenserli

### 17.1 Genel
- **Proje kimliği:** `aqua-6000`
- **Kategori:** Sıvı / gaz yakıtlı → Sıcak su / kızgın su → Akuamarin → Kondenserli (`sg-akuamarin-kondenserli`). AQUA'nın Akuamarin serisi olduğu varsayıldı, doğrulanmalı.
- **Elektrik projesi:** "AQUA 6000KW KONDENSERLİ 2026 EMNİYETLİ"
  - Hazırlayan: VOLTRAL
  - Tarih: 22-10-2026
  - Proje no: 153322102026
  - 5 sayfa
- **Pano kapağı:** "ELEKTRİK PROJESİ" QR etiketi ve PR25-0783 numarası.
- **Sistem şeması:** ENORPA A0600 render'ları üzerine çizildi. Pano içi ve kapak fotoğrafları gerçek panodan alındı.

### 17.2 Görünümler

| Anahtar | Ad | Görsel | Koordinat boyutu | Kaynak |
|---|---|---|---|---|
| `sistem` | Sistem | `sistem.jpg` (3000 px) | 5026 × 2597 | `tools/sistem-semasi` ile üretildi |
| `ic` | Pano içi | `pano-ic.jpg` (1400 px) | 1659 × 2212 | Pano iç fotoğrafı |
| `kapak` | Kapak | `pano-kapak.jpg` | 1200 × 1600 | Pano kapak fotoğrafı |

![Sistem şeması](../projects/aqua-6000/sistem.jpg)

### 17.3 Elektrik projesi sayfaları

| Sayfa | Başlık | İçerik |
|---|---|---|
| 1 | Güç devresi | Ana güç girişi X1 1–5, F1 ve F2 (3×63A), brülör besleme X1 6–9 (18,5 kW), Q1 + KM1 + pompa M1 (3 kW 400 V, X1 11–14), gerilim koruma rölesi GK (Tense DGK-04F) |
| 2 | Emniyet ve sinyal devresi | B1 acil stop, H1, su seviye rölesi (Tense VSR-05) + elektrot (X1 25-26), kazan termostatı (X1 19–21), kondenser termostatı (X1 22–24), R1/R2/R3 bobinleri, H2/H3/H4, Q1 yardımcı kontağı → H8 |
| 3 | Brülör ve pompa kumandası | T1 → B2 → R1 → R2 → R3 → T2 start zinciri, brülör arıza (X1 17) → H5, brülör çalıştı (X1 18) → H6 ve B3 → Q1 → KM1 → H7 |
| 4 | X1 klemensleri | 26 klemensin listesi ve kablo tipleri |
| 5 | Pano yerleşimi | İç yerleşim ve ölçülü kapak düzeni |

### 17.4 Parça envanteri

#### Sistem görünümü (19 parça)

| # | Kimlik | Kod | Parça | Marka / model | Datasheet | Proje sayfası |
|---|---|---|---|---|---|---|
| 1 | `S_KAZAN` | KAZAN | Akuamarin kazan | Brülör tarafı solda, duman çıkışı sağda (ara kanala) | Kılavuz (bağlanacak) | — |
| 2 | `S_PANO` | PANO | Kontrol panosu | Kazan yan yüzeyi, brülör tarafı | — | 4 (kutusuz) |
| 3 | `S_PT` | 3 · PT100 | PT100 sıcaklık sensörü | Tecon TR11 (etikete göre) | Yok | — |
| 4 | `S_EL` | 2 · ELEKTROT | Sıvı seviye elektrodu | Kazan üstü, tek çubuk + şase | Var | 2, 4 |
| 5 | `S_KT` | 1 · TERMOSTAT | Kazan emniyet termostatı | IMIT TC2 1750, 0–90 °C · kazan çıkış suyuna yakın | Var | 2, 4 |
| 6 | `S_BR` | BRÜLÖR | Brülör | 18,5 kW, 400 V | Yok | 4, 3 |
| 7 | `S_AK` | ARA KANAL | Ara kanal | Kazan duman çıkışı → kondenser girişi | Yok | — |
| 8 | `S_KD` | KONDENSER | Baca gazı kondenseri | ENORPA EBK · kılavuz ENR-KLV-011 | Yok | — |
| 9 | `S_HV` | HAVALIK | Havalık | Kondenser üst ortası | Yok | — |
| 10 | `S_EV` | EMNİYET V. | Emniyet ventili | Kondenser sol üst | Yok | — |
| 11 | `S_M1` | MANOMETRE | Manometre (üst) | Kondenser sağ üst | Yok | — |
| 12 | `S_M2` | MANOMETRE | Manometre (alt) | Kondenser sol alt | Yok | — |
| 13 | `S_TM` | TERMOSTAT | Kondenser emniyet termostatı | IMIT TC2 1750, 0–90 °C | Var | 2, 4 |
| 14 | `S_FG` | GİRİŞ FL. | Pompa giriş flanşı | Kondenser su girişi (üst) | Yok | — |
| 15 | `S_FC` | ÇIKIŞ FL. | Pompa çıkış flanşı | Kondenser su çıkışı (alt) | Yok | — |
| 16 | `S_PM` | POMPA | Kondenser pompası | 3 kW, 400 V · giriş hattı üzerinde | Yok | 1, 4 |
| 17 | `S_KTH` | TAHLİYE | Kondensat tahliyesi | Asidik kondensat (pH 3–5) | Yok | — |
| 18 | `S_BB` | BAĞLANTI | Baca bağlantı borusu | Kondenser çıkışı → Te (90°) | Yok | — |
| 19 | `S_BC` | BACA | Bina dışında baca | H 10 m · Ø1100 · iç cidar 1 mm AISI 316L · 30 mm taşyünü | Yok | — |

#### Pano içi görünümü (15 parça)

| # | Kimlik | Kod | Parça | Marka / model | Datasheet | Proje sayfası |
|---|---|---|---|---|---|---|
| 1 | `F1` | -F1 | Ana sigorta | Makel 3MK B50, 3 kutuplu otomatik sigorta | Yok | 1, 5 (kutusuz) |
| 2 | `Q1` | -Q1 | Kondenser pompası motor koruma | ABB MS116 + HKF1-11 yardımcı kontak, ayar 6–10 A | Var | 1, 2, 3 |
| 3 | `GK` | GK | Gerilim koruma rölesi | Tense DGK-04F, dijital 3 faz | Var | 1 |
| 4 | `SV` | SV | Su seviye rölesi | Fotoğrafta: ER-NA SSR-10 · Projede: Tense VSR-05 | Var | 2 |
| 5 | `F2` | -F2 | Brülör sigortası | Makel 3MK B50, 3 kutuplu otomatik sigorta | Yok | 1, 4 |
| 6 | `KM1` | -KM1 | Kondenser pompası kontaktörü | ABB AX09-30-01, 9 A | Var | 1, 3 |
| 7 | `R1` | R1 | Su seviye ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Var | 2, 3 |
| 8 | `R2` | R2 | Kazan sıcaklık ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Var | 2, 3 |
| 9 | `R3` | R3 | Kondenser sıcaklık ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Var | 2, 3 |
| 10 | `X1a` | X1 1–5 | Ana güç girişi klemensleri | L1 · L2 · L3 · N · PE | Yok | 4, 1 |
| 11 | `X1b` | X1 6–9 | Brülör besleme klemensleri | 5×6 TTR kablo ile brülöre | Yok | 4, 1 |
| 12 | `X1c` | X1 10–14 | Kondenser pompası besleme klemensleri | 4×1,5 TTR kablo ile pompaya | Yok | 4, 1 |
| 13 | `X1d` | X1 15–18 | Brülör sinyal klemensleri | 4×0,75 TTR: T1 · T2 · Arıza · Çalıştı | Yok | 4, 3 |
| 14 | `X1e` | X1 19–24 | Emniyet termostatı klemensleri | 2 × 3×0,75 TTR | Var | 4, 2 |
| 15 | `X1f` | X1 25–26 | Sıvı seviye elektrodu klemensleri | 2×0,75 TTR | Yok | 4, 2 |

#### Kapak görünümü (12 parça)

| # | Kimlik | Kod | Parça | Marka / model | Datasheet | Proje sayfası |
|---|---|---|---|---|---|---|
| 1 | `H1` | -H1 | Gerilim normal / acil stop basılı değil | Sarı sinyal lambası | Yok | 2 |
| 2 | `B1` | B1 | Acil stop | Kırmızı mantar buton, çevirerek açılır | Yok | 2 |
| 3 | `H2` | -H2 | Kazan su seviyesi düşük | Kırmızı sinyal lambası | Yok | 2 |
| 4 | `H3` | -H3 | Kazan sıcaklığı yüksek | Kırmızı sinyal lambası | Yok | 2 |
| 5 | `H4` | -H4 | Kondenser sıcaklığı yüksek | Kırmızı sinyal lambası | Yok | 2 |
| 6 | `H5` | -H5 | Brülör arıza | Kırmızı sinyal lambası | Yok | 3 |
| 7 | `H8` | -H8 | Kondenser pompası arıza | Kırmızı sinyal lambası | Yok | 2 |
| 8 | `H6` | -H6 | Brülör çalıştı | Yeşil sinyal lambası | Yok | 3 |
| 9 | `H7` | -H7 | Kondenser pompası çalıştı | Yeşil sinyal lambası | Yok | 3 |
| 10 | `B2` | B2 | Brülör start | Seçici anahtar | Yok | 3 |
| 11 | `B3` | B3 | Kondenser pompası aktif | Seçici anahtar | Yok | 3 |
| 12 | `QR` | QR | Elektrik projesi QR etiketi | PR25-0783 | Yok | 1 (kutusuz) |

"Datasheet" sütununda "—" yazan parçalarda datasheet yerine sekme geçiş düğmeleri gösterilir. "(kutusuz)" yazan sayfalar işaret konmadan açılır.

### 17.5 Kazan üstü sensörler ve kablo güzergâhları

**Sensör sırası** (kazan üstündeki sensör yuvası, brülör tarafından duman çıkışına doğru): 3 PT100 → 2 elektrot → 1 termostat. Numaralar kullanıcının verdiği sıradır; mekanik termostat kazan çıkış suyuna en yakın noktada olduğu için 1 numaradır.

| No | Sensör | Model | Kablonun gittiği yer | Pano klemensi | Kablo |
|---|---|---|---|---|---|
| 1 | Kazan emniyet termostatı (mekanik) | IMIT TC2 1750, 0–90 °C | Elektrik panosu | X1 19 (C), 20 (yüksek), 21 (normal) | 3×0,75 TTR |
| 2 | Sıvı seviye elektrodu | Tek çubuk + şase | Elektrik panosu (su seviye rölesi) | X1 25 (uç 1), 26 (uç 2 – şase) | 2×0,75 TTR |
| 3 | PT100 | Tecon TR11 (etikete göre) | **Doğrudan brülöre** (panoya girmez) | – | Gri spiral boru içinde |

Saha fotoğrafında kablolar gri spiral boru (koruge) içinde ve kablo kelepçesiyle taşınıyor. Videoda PT100'ün kırmızı uçları bir ara kablonun damarlarına eklenip bantlanıyor. Videonun sesi yazıya dökülemedi, anlatılan çalışma mantığı dokümana eklenmedi.

**Şemadaki kablo renkleri**

| Renk | Güzergâh | Not |
|---|---|---|
| Sarı | PT100 → brülör (doğrudan) | Brülör kendi modülasyonunu bu ölçümle yapar |
| Mavi | Sıvı seviye elektrodu → pano | X1 25-26 |
| Yeşil | Kazan mekanik termostatı → pano | X1 19–21 |
| Kırmızı | Pano → brülör besleme | X1 6–9, 5×6 TTR |
| Camgöbeği | Pano → brülör T1–T2 | X1 15-16 (sinyal kablosu 4×0,75 TTR: 15–18) |
| Mor | Pano → kondenser pompası (4 kablo) | X1 11–14, 4×1,5 TTR |
| Pembe | Kondenser mekanik termostatı → pano | X1 22–24 |

Şemadaki kablo yolları **şematiktir**, sahadaki gerçek kanal güzergâhını göstermez.

### 17.6 X1 klemens tablosu (proje sayfa 4 ve pano etiketleri)

| Klemens | Pano etiketi | Proje açıklaması | Kablo | Karşı uç |
|---|---|---|---|---|
| 1, 2, 3 | Ana güç girişi | L1, L2, L3 | – | Şebeke |
| 4 | Ana güç girişi | N | – | Şebeke |
| 5 | Ana güç girişi | PE / GND | – | Şebeke |
| 6, 7, 8 | Brülör besleme | L1, L2, L3 (F2 sonrası) | 5×6 TTR | Brülör 18,5 kW 400 V |
| 9 | Brülör besleme | N | 5×6 TTR | Brülör |
| 10 | – | Projede kesikli çizgiyle gösterilmiş | (5×6 TTR'nin 5. damarı olabilir) | Muhtemelen brülör PE, **sahada doğrula** |
| 11, 12, 13 | Kondenser pompası besleme | U1, V1, W1 (KM1 sonrası) | 4×1,5 TTR | Pompa 3 kW |
| 14 | Kondenser pompası besleme | PE | 4×1,5 TTR | Pompa |
| 15 | Brülör T1 | Brülör kontrol fazı T1 | 4×0,75 TTR | Brülör |
| 16 | Brülör T2 start | Brülör start çıkışı T2 | 4×0,75 TTR | Brülör |
| 17 | Brülör arıza | Brülörden gelen arıza sinyali | 4×0,75 TTR | Brülör |
| 18 | Brülör çalıştı | Brülörden gelen çalıştı sinyali | 4×0,75 TTR | Brülör |
| 19 | Kazan EMN | Kazan emniyet termostatı ortak uç (C) | 3×0,75 TTR | IMIT kazan termostatı |
| 20 | Kazan S. yüksek | Kazan emniyet yüksek sıcaklık uyarısı (2) | 3×0,75 TTR | IMIT kazan termostatı |
| 21 | Kazan S. normal | Kazan termostatı sıcaklık normal (1) | 3×0,75 TTR | IMIT kazan termostatı |
| 22 | Kondens. EMN | Kondenser emniyet termostatı ortak uç (C) | 3×0,75 TTR | IMIT kondenser termostatı |
| 23 | Kond. S. yüksek | Kondenser yüksek sıcaklık uyarısı (2) | 3×0,75 TTR | IMIT kondenser termostatı |
| 24 | Kond. S. normal | Kondenser termostatı sıcaklık normal (1) | 3×0,75 TTR | IMIT kondenser termostatı |
| 25 | Su elektrot ucu | Sıvı seviye elektrodu uç 1 | 2×0,75 TTR | Elektrot |
| 26 | Su elektrot ucu | Sıvı seviye elektrodu uç 2 (şase) | 2×0,75 TTR | Kazan gövdesi |

### 17.7 Elektriksel çalışma mantığı (elektrik projesine göre)

**Kumanda enerjisi**
```mermaid
flowchart LR
  L1["L1 faz"] --> GK["GK DGK-04F<br/>çıkış kontağı 2-3<br/>(gerilim normal)"] --> B1["B1 acil stop<br/>11-12 (NC)"] --> BUS["Kumanda barası"]
  BUS --> H1["H1 Gerilim normal /<br/>acil stop basılı değil"]
```

**Emniyetler (sayfa 2)**
```mermaid
flowchart LR
  BUS["Kumanda barası"] --> SV["Su seviye rölesi 15"]
  SV -->|"su var: 15-18"| R1["R1 bobini"]
  SV -->|"su yok: 15-16"| H2["H2 Su seviye düşük"]
  BUS --> KT["Kazan termostatı C (X1-19)"]
  KT -->|"normal: 1 (X1-21)"| R2["R2 bobini"]
  KT -->|"yüksek: 2 (X1-20)"| H3["H3 Kazan yüksek sıcaklık"]
  BUS --> KD["Kondenser termostatı C (X1-22)"]
  KD -->|"normal: 1 (X1-24)"| R3["R3 bobini"]
  KD -->|"yüksek: 2 (X1-23)"| H4["H4 Kondenser yüksek sıcaklık"]
  BUS --> Q1A["Q1 yardımcı 11-12"] -->|"Q1 attı"| H8["H8 Pompa arıza"]
```

**Brülör start zinciri (sayfa 3)**
```mermaid
flowchart LR
  T1["X1-15<br/>Brülör kontrol fazı T1"] --> B2["B2 Brülör start"] --> R1["R1 13-14<br/>su seviyesi normal"] --> R2["R2 13-14<br/>kazan sıcaklığı normal"] --> R3["R3 13-14<br/>kondenser sıcaklığı normal"] --> T2["X1-16<br/>Brülör start T2"]
```
Emniyetlerden biri açılırsa (su düşük, kazan ya da kondenser aşırı sıcak) ilgili röle düşer, T1–T2 hattı açılır ve brülör durur. Brülörün kendi sıcaklık kontrolü PT100 ile brülör tarafında yapılır.

**Brülör sinyalleri ve kondenser pompası (sayfa 3)**
```mermaid
flowchart LR
  BA["X1-17 Brülör arıza"] --> H5["H5 Brülör arıza"]
  BC["X1-18 Brülör çalıştı"] --> H6["H6 Brülör çalıştı"]
  BC --> B3["B3 Pompa aktif 13-14"] --> Q1["Q1 13-14<br/>(motor koruma kapalı)"] --> KM1["KM1 bobini"] --> M1["Pompa çalışır"]
  KM1 -.->|"KM1 13-14"| H7["H7 Pompa çalıştı"]
```

Pano kapağındaki üç not:
- "Brülör çalıştı bilgisi mutlaka bağlanmalıdır." Bu bilgi gelmezse pompa otomatik devreye girmez.
- "Kondenser pompası aktif iken brülör çalıştığında otomatik devreye girer."
- "Kondenser pompası aktif değilken kondenser klapesini bypass konumuna alınız."

### 17.8 Pano kapağı (lamba ve anahtarlar)

| Kod | Ad | Tür | Ne zaman | Bağlantı (projeye göre) |
|---|---|---|---|---|
| H1 | Gerilim normal / acil stop basılı değil | Sarı lamba | GK gerilimi uygun bulunca ve B1 basılı değilken | Kumanda barası |
| B1 | Acil stop | Kırmızı mantar buton (çevirerek açılır) | Basılınca tüm kumandayı keser | 11-12 (NC) |
| H2 | Kazan su seviyesi düşük | Kırmızı lamba | Elektrot suyu görmeyince | Su seviye rölesi 16 |
| H3 | Kazan sıcaklığı yüksek | Kırmızı lamba | Kazan termostatı yüksek konumda | X1-20 |
| H4 | Kondenser sıcaklığı yüksek | Kırmızı lamba | Kondenser termostatı yüksek konumda | X1-23 |
| H5 | Brülör arıza | Kırmızı lamba | Brülör arıza sinyali | X1-17 |
| H8 | Kondenser pompası arıza | Kırmızı lamba | Q1 attığında | Q1 11-12 |
| H6 | Brülör çalıştı | Yeşil lamba | Brülör çalıştı sinyali | X1-18 |
| H7 | Kondenser pompası çalıştı | Yeşil lamba | KM1 çektiğinde | KM1 13-14 |
| B2 | Brülör start | Seçici anahtar | Start zincirinin başı | 13-14 |
| B3 | Kondenser pompası aktif | Seçici anahtar | Pompanın otomatik çalışmasına izin verir | 13-14 |
| QR | Elektrik projesi QR etiketi | Etiket | PR25-0783 | – |

### 17.9 Arıza rehberi

Arıza rehberi elektrik projesine ve kondenser kılavuzuna (ENR-KLV-011, arıza tablosu) dayanır. **Sahada doğrulanmalıdır.**

| # | Kimlik | Lamba | Arıza | Belirti | Kontrol adımları | İlgili parçalar |
|---|---|---|---|---|---|---|
| 1 | `f-h1` | Sarı sönük | GERİLİM NORMAL (H1) lambası yanmıyor | Panoda hiçbir şey çalışmıyor, H1 sönük. | 1) Acil stop (B1) basılı<br>2) Gerilim koruma rölesi (GK) hata veriyor<br>3) Ana sigorta (F1) kapalı / atmış | -H1, B1, GK, -F1 |
| 2 | `f-h2` | Kırmızı yanıyor | KAZAN SU SEVİYESİ DÜŞÜK (H2) yanıyor | H2 yanıyor, brülör start almıyor. | 1) Kazanda su gerçekten az / tesisat basıncı düşük<br>2) Elektrot kirli ya da kablosu kopuk<br>3) Su seviye rölesinin hassasiyet ayarı yanlış<br>4) R1 ara rölesi çekmiyor | -H2, 2 · ELEKTROT, SV, R1, X1 25–26 |
| 3 | `f-h3` | Kırmızı yanıyor | KAZAN SICAKLIĞI YÜKSEK (H3) yanıyor | H3 yanıyor, brülör durdu. | 1) Kazan suyu gerçekten aşırı ısındı<br>2) Termostat ayarı düşük<br>3) Termostat kablosu / klemens hatası | -H3, 1 · TERMOSTAT, R2, X1 19–24 |
| 4 | `f-h4` | Kırmızı yanıyor | KONDENSER SICAKLIĞI YÜKSEK (H4) yanıyor | H4 yanıyor, brülör durdu. | 1) Kondenserde su dolaşmıyor<br>2) Su giriş sıcaklığı çok yüksek<br>3) Termostat ayarı / kablosu | -H4, TERMOSTAT, R3, POMPA |
| 5 | `f-h5` | Kırmızı yanıyor | BRÜLÖR ARIZA (H5) yanıyor | Brülör kendi kontrol ünitesinde kilitlendi. | 1) Brülör kilitlemesi (alev yok, hava presostatı, gaz basıncı vb.)<br>2) Arıza sinyal hattı | -H5, BRÜLÖR, X1 15–18 |
| 6 | `f-h8` | Kırmızı yanıyor | KONDENSER POMPASI ARIZA (H8) yanıyor | Pompa motor koruma şalteri (Q1) attı. | 1) Motor aşırı akım çekti / pompa sıkıştı<br>2) Faz kaybı<br>3) Tekrar devreye alma | -H8, -Q1, POMPA, X1 10–14 |
| 7 | `f-brl` | Lamba yok | Brülör çalışmıyor ama arıza lambası yok | B2 açık, H5 sönük, brülör start almıyor. | 1) Brülör start anahtarı (B2) kapalı<br>2) Emniyet zinciri açık<br>3) T1–T2 hattı<br>4) Brülör kendi set değerine ulaştı | B2, R1, R2, R3, X1 15–18, 3 · PT100 |
| 8 | `f-pmp` | Lamba yok | Kondenser pompası çalışmıyor (H7 sönük) | Brülör çalışıyor ama pompa devreye girmiyor. | 1) Pompa aktif anahtarı (B3) kapalı<br>2) Brülör çalıştı sinyali gelmiyor<br>3) Q1 kapalı / KM1 çekmiyor | B3, -H6, -H7, -Q1, -KM1 |
| 9 | `f-kon` | Lamba yok | Kondensat gelmiyor / tahliye sorunu | Yoğuşma az ya da tahliyeden su akmıyor. | 1) Sifon tıkalı<br>2) Hat eğimi yetersiz<br>3) Su giriş sıcaklığı çok yüksek<br>4) Baca gazı debisi düşük | TAHLİYE, GİRİŞ FL., KONDENSER |

### 17.10 Kondenser ve baca referans bilgileri

**Baca gazı kondenseri (Kılavuz ENR-KLV-011, Rev. 02, 16.11.2025)**
- Ürün: Baca Gazı Kondenseri, model **EBK**. Baca gazındaki su buharını yoğuşturarak gizli ısıyı geri kazanır.
- Kondensat asidik olabilir (**pH 3–5**). KKD kullanılmalı. Kanalizasyona vermeden önce nötralize edilmeli.
- Ekipman: havalık (üst orta), emniyet ventili (sol üst), 2 manometre (sağ üst, sol alt), mekanik termostat (sağ alt), pompa giriş flanşı (üst), pompa çıkış flanşı (alt), temizleme kapağı, drenaj.
- Devreye alma: hava tahliyesi, kademeli basınç, çıkış sıcaklığının çiğlenme noktasının altında olduğunun doğrulanması, ilk **120 dakika** yakın izleme.
- Kapatma: su tarafı akışı sistem **≤ 40 °C** olana kadar sürdürülür. Donma riskinde sistem tamamen boşaltılır.
- Garanti: teslimden itibaren 2 yıl. Teknik servis: +90 501 156 77 26, servis@enorpa.com.

| Periyot | İşlem | Sorumlu |
|---|---|---|
| Günlük | Parametre kontrolü, pH ölçümü ve kayıt | Operatör |
| Haftalık | Görsel kontrol, kondensat hattı kontrolü | Operatör |
| Aylık | Flanş sıkılığı, kondensat sifon kontrolü | Bakım teknisyeni |
| 3 aylık | Nötralizasyon granülü kontrolü/değişimi | Bakım teknisyeni |
| 3 aylık | Baca gazı tarafı kurum ve tortu temizliği | Bakım teknisyeni |
| 6 aylık | Su tarafı kireç ve tortu temizliği | Yetkili servis |
| 6 aylık | Kondensat hattı tam temizliği | Yetkili servis |
| Yıllık | Kapsamlı iç muayene ve basınç testi | Yetkili servis |
| Yıllık | Korozyon muayenesi (görsel) | Yetkili servis |
| 2 yıllık | Conta değişimi | Yetkili servis |

**Bina dışında baca (çizime göre)**
- H: 10 m, baca çapı Ø1100, iç cidar 1 mm AISI 316L, yalıtım 30 mm taşyünü, dış cidar paslanmaz, Te 90°.
- Parçalar (aşağıdan yukarı): sifon, kondens parçası, temizleme kapaklı modül, Te (90°), düz parçalar, duvar kelepçeleri, terminal.
- Kondenser çıkışından Te'ye 90° dirsekli bağlantı borusu gelir. Şemada baca boyu ölçeksizdir (kırık işaretiyle kısaltıldı).

---

## 18. Kazan kataloğu

Model listesi ve teknik özetler enorpa.com ürün sayfalarından alındı (sıcak su/kızgın su, buhar, sıcak hava). Tüm kategoriler AQUA dışında **boş**; kullanıcı zamanla dolduracak.

**Sıvı / gaz yakıtlı** (`sg`)

| Grup | Model | Kategori kimliği (leaf) | Teknik özet | Ürün sayfası |
|---|---|---|---|---|
| Sıcak su / kızgın su kazanları | Akuamarin · Kondenserli | `sg-akuamarin-kondenserli` | Tam silindirik, skoç tipi, 3 geçişli, alev duman borulu · 510–20.000 kW | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/akuamarin/ |
| Sıcak su / kızgın su kazanları | Akuamarin · Kondensersiz | `sg-akuamarin-kondensersiz` | Tam silindirik, skoç tipi, 3 geçişli, alev duman borulu · 510–20.000 kW | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/akuamarin/ |
| Sıcak su / kızgın su kazanları | Obsidyen | `sg-obsidyen` | Yarım silindirik, 4 geçişli · sıvı/gaz: 1.500–10.000 kW | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/obsidyen/ |
| Buhar kazanları ve jeneratörleri | Kuvars NG | `sg-kuvars-ng` | Tam silindirik, skoç tipi, 3 geçişli · 500–20.000 kg/h | enorpa.com/urunler/buhar-kazanlari/kuvars-ng/ |
| Buhar kazanları ve jeneratörleri | Turmalin | `sg-turmalin` | Yarım silindirik, 4 geçişli · sıvı/gaz: 2.000–9.000 kg/h | enorpa.com/urunler/buhar-kazanlari/turmalin/ |
| Buhar kazanları ve jeneratörleri | Jasper | `sg-jasper` | Spiral sarım, su borulu buhar jeneratörü · 500–3.000 kg/h | enorpa.com/urunler/buhar-kazanlari/jasper/ |
| Sıcak hava kazanları | HAS NG | `sg-has-ng` | Susuz, 3 geçişli · 200.000–1.000.000 kcal/h | enorpa.com/urunler/sicak-hava-kazanlari/has-ng/ |

**Katı yakıtlı** (`ky`)

| Grup | Model | Kategori kimliği (leaf) | Teknik özet | Ürün sayfası |
|---|---|---|---|---|
| Sıcak su / kızgın su kazanları | Ametist | `ky-ametist` | Yarım silindirik, 3 geçişli, tam otomatik · 2.000.000–5.000.000 kcal/h | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/ametist/ |
| Sıcak su / kızgın su kazanları | Obsidyen | `ky-obsidyen` | Yarım silindirik, 4 geçişli · katı: 750.000–5.000.000 kcal/h | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/obsidyen/ |
| Sıcak su / kızgın su kazanları | Turkuaz | `ky-turkuaz` | Tam silindirik, skoç tipi, 3 geçişli · 200.000–1.750.000 kcal/h | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/turkuaz/ |
| Sıcak su / kızgın su kazanları | Kalsedon | `ky-kalsedon` | Tam silindirik, skoç tipi, 3 geçişli · 1.500.000–3.500.000 kcal/h | enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/kalsedon/ |
| Buhar kazanları | Ametrin | `ky-ametrin` | Yarım silindirik, 3 geçişli · 2.000–5.000 kg/h | enorpa.com/urunler/buhar-kazanlari/ametrin/ |
| Buhar kazanları | Turmalin | `ky-turmalin` | Yarım silindirik, 4 geçişli · katı: 2.000–5.000 kg/h | enorpa.com/urunler/buhar-kazanlari/turmalin/ |
| Buhar kazanları | Kuvars Tek Külhanlı | `ky-kuvars-tek` | Tam silindirik, skoç tipi, 3 geçişli · 300–3.000 kg/h | enorpa.com/urunler/buhar-kazanlari/kuvars-tek-kulhanli/ |
| Buhar kazanları | Kuvars Çift Külhanlı | `ky-kuvars-cift` | Tam silindirik, skoç tipi, 3 geçişli · 3.000–6.000 kg/h | enorpa.com/urunler/buhar-kazanlari/kuvars-cift-kulhanli/ |
| Sıcak hava kazanları | HAS Turbo | `ky-has-turbo` | Susuz, 3 geçişli, çift ızgaralı · 300.000–600.000 kcal/h | enorpa.com/urunler/sicak-hava-kazanlari/has-turbo/ |
| Sıcak hava kazanları | HAS | `ky-has` | Susuz, 3 geçişli, tek ızgaralı · 75.000–200.000 kcal/h | enorpa.com/urunler/sicak-hava-kazanlari/has/ |

---

## 19. Datasheet'ler ve kaynak belgeler

### 19.1 Datasheet bağlantıları (`data.js` → `DS`)

| Anahtar | Belge | Kullanan parçalar | Adres |
|---|---|---|---|
| `ms116` | ABB MS116 manual motor starter data sheet | Q1 | https://library.e.abb.com/public/1d36a8c35ad4c6d5c125761d004e3435/2CDC131025D0201.pdf |
| `ax` | ABB AX kontaktör kataloğu | KM1 | https://library.e.abb.com/public/c213b3f7257541ca9942a47c154cde27/9AKK108468A1159_Catalog_AX_Brasil.pdf |
| `dgk` | Tense DGK-03/04/04F/04PF kılavuzu | GK | https://www.ple.vn/images/virtuemart/datasheet/7883-dgk-03-04-04f-04pf-en.pdf |
| `pt` | TE Schrack Miniature Relay PT datasheet | R1, R2, R3 | https://www.farnell.com/datasheets/573461.pdf |
| `vsr` | Tense SSR-05 / VSR-05 kılavuzu | SV, S_EL | https://ple.vn/images/virtuemart/datasheet/7857-vsr-05.pdf |
| `imit` | IMIT TC mekanik termostat datasheet | S_KT, S_TM, X1e | https://www.altecnic.co.uk/wp/wp-content/uploads/downloads/IM-TC%20Mechanical%20Thermostat%20Data%20Sheet.pdf |

Bu adresler üçüncü taraf sitelerde. Zamanla kırılabilir, yılda bir kontrol edilmeli. Kalıcı çözüm, PDF'leri parça formundan "Datasheet dosyası" olarak cihaza yüklemek ya da depoya `datasheets/` klasörü olarak eklemektir (lisans durumuna dikkat).

**Datasheet'i bulunamayanlar:** Makel 3MK B50 sigortalar (F1, F2), ER-NA SSR-10 su seviye rölesi, Tecon TR11 PT100, kondenser pompası, brülör, manometreler, emniyet ventili, havalık.

### 19.2 Kaynak belgeler (`tools/sistem-semasi/girdiler/`)

| Belge | Açıklama |
|---|---|
| `AQUA_6000KW_elektrik_projesi.pdf` | 5 sayfalık elektrik projesi (VOLTRAL, 22-10-2026) |
| `Kondenser_Kullanma_Kilavuzu_ENR-KLV-011.pdf` | Baca gazı kondenseri kullanma ve bakım kılavuzu (15 sayfa) |
| `kazan-A0600-yan.jpg` | A0600 kazan yan render'ı |
| `kimg-006.png`, `kimg-020.png` | Kondenser kılavuzundaki sistem ve ekipman görselleri |
| `bacaH-1.png` | Bina dışı baca çizimi |
| `panel_flat.png` | Pano kapak fotoğrafının perspektifi düzeltilmiş hâli |
| `sensor-yuvasi.jpg` | Kazan üstü sensör yuvası saha fotoğrafı |

Kullanıcının elinde olup depoya eklenmeyenler: pano kapağı ve pano içi fotoğraflarının asılları, A0600 BLI/FRI render'ları, saha videosu (IMG_8675, PT100 kablo ekleme).

---

## 20. Sistem şeması üretim hattı

`tools/sistem-semasi/build_sistem.py` sistem şeması görselini adım adım üretir:

1. **Tuval:** 5026 × 2597 px, zemin `#494949`.
2. **Kazan:** A0600 yan render'ı yerleştirilir.
3. **Kondenser ve ara kanal:** Kılavuz görselinden (kimg-006) kırpılır. Beyaz zemin saydamlaştırılır, kırmızı yazılar ve kılavuz çizgileri temizlenir. Görsel 2,46 kat büyütülüp aynalanır. Kazanın duman çıkışına hizalanır; ölçek kazan yüksekliğiyle eşlenir.
4. **Gölgeler** eklenir.
5. **Aynalama:** Tüm görsel yatay aynalanır (brülör solda, baca sağda).
6. **Logo düzeltme:** Aynada ters çıkan ENORPA logosunun yeri dikey enterpolasyonla doldurulur. Orijinal logo, renk farkından hesaplanan maskeyle doğru yönde geri basılır.
7. **Pano:** Kapak fotoğrafı (perspektifi düzeltilmiş) 205 px genişlikte, brülör tarafına, braketleriyle yerleştirilir.
8. **Baca:** Cairo ile vektörel çizilir: paslanmaz gradyan, dirsek, flanşlar, Te, kelepçeler, kırık işareti, temizleme modülü, sifon. Baca orijinal koordinatlarda çizilip aynalanır.
9. **Kondenser ekipmanları:** manometre, emniyet ventili, termostat ve havalık simgeleri çizilir.
10. **Kazan üstü sensörler, pompa hattı ve pompa** çizilir.
11. **Kablolar:** 7 renkte, koyu kenarlı, yuvarlak köşeli çizgiler.
12. **Etiketler:** Turuncu nokta, kılavuz çizgi ve beyaz başlık. Ayrıca lejant, saha fotoğrafı eki ve baca bilgi kutusu.
13. **Çıktı:** PNG. Uygulama için 3000 px genişliğe küçültülüp `projects/aqua-6000/sistem.jpg` olarak kaydedilir.

**Önemli:**
- Yerleşim değişirse `data.js` dosyasındaki `S_*` parçalarının kutuları da güncellenmelidir. Koordinatlar çıktı tuvaline göredir.
- Gerekenler: Python 3, Pillow, NumPy, OpenCV, cairocffi.

---

## 21. Kurulum, geliştirme ve yayın

### 21.1 Yerel çalıştırma
```bash
git clone https://github.com/ferhathaciosmanoglu/enorpa-servis-saha.git
cd enorpa-servis-saha
python3 -m http.server 8770
# Tarayıcı: http://localhost:8770  (service worker localhost'ta da çalışır)
```
Kod değiştikten sonra eski önbellek görünürse:
- tarayıcının geliştirici araçlarında **Application → Service Workers → Update/Unregister** kullan,
- ya da `sw.js` içindeki `VERSION` değerini artır.

### 21.2 GitHub Pages
1. Repo: `ferhathaciosmanoglu/enorpa-servis-saha`. Ücretsiz planda Pages için **Public** olmalı (bkz. bölüm 23.2).
2. **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
3. Adres: `https://ferhathaciosmanoglu.github.io/enorpa-servis-saha/`.
4. Telefonda bu adres açılıp uygulama yüklenir. QR etiketleri **bu adresten** üretilir.

### 21.3 Yeni sürüm yayınlama kontrol listesi
- [ ] `sw.js` → `VERSION` artırıldı (ör. `v1.4.0`)
- [ ] `app.js` → ana sayfadaki "Sürüm 1.4" yazısı güncellendi
- [ ] Yeni statik dosya varsa `CORE` listesine eklendi
- [ ] `README.md`, `CLAUDE.md` ve bu dokümanın sürüm geçmişi güncellendi
- [ ] Bölüm 22'deki hızlı testler geçti
- [ ] Commit ve push yapıldı, Pages yayını tamamlandı, telefonda yenileme doğrulandı

### 21.4 Yeni yerleşik proje ekleme (herkese dağıtmak için)
1. Projeyi uygulamada oluştur ve **Dışa aktar**.
2. `.enorpa.json` dosyasından görselleri `projects/<id>/` klasörüne dosya olarak çıkar (`idb:` referanslarını dosya adlarıyla değiştir).
3. Projeyi `data.js` dosyasındaki `window.BUILTIN` dizisine ekle: `base: "projects/<id>/"`, `builtin: true`, `cat: "<leaf>"`.
4. Görselleri `sw.js` içindeki `CORE` listesine ekle ve sürümü artır.
5. Bu adımlar için bölüm 26'daki **G5** görevini kullan.

---

## 22. Test

### 22.1 Otomatik testler (geliştirme sırasında yapılanlar)
Playwright + Chromium ile Pixel 7 ve iPhone 14 emülasyonunda çalıştırıldı. Hepsi konsol hatası olmadan geçti.

| No | Senaryo | Beklenen |
|---|---|---|
| T-01 | Ana sayfa açılır | Katalog, öne çıkan kart, alt menü görünür |
| T-02 | Sistem görünümünde `S_KT`'ye dokun | Kart açılır, kırpma ve düğmeler doğru |
| T-03 | `#p-aqua-6000--ic--KM1` adresi → "Projede · Sayfa 3" | Sayfa 3 açılır, KM1 kutusu yanıp söner |
| T-04 | `#p-aqua-6000--ariza--f-h3` adresi | H3 arızası açık ve görünür |
| T-05 | Arama: "termostat", "akuamarin" | Parça, arıza ve kategori sonuçları |
| T-06 | Yeni proje → fotoğraf → 5 sayfalık PDF → kutu çiz → parça formu → sayfada işaretle → kaydet | Parça kartı ve proje işareti çalışır |
| T-07 | Proje menüsü → QR etiketi | QR, ad, adres, önizleme uyarısı |
| T-08 | Service worker etkin → çevrimdışı → `#p-aqua-6000--proje` | Tüm görseller yüklenir |
| T-09 | Dışa aktar → başka tarayıcı profilinde içe aktar | Proje ve görsel açılır, kimlik aynı |
| T-10 | Yerleşik projeyi kopyala ve düzenle | 8 küçük resim, kopyada B2 kartı çalışır |
| T-11 | Açık ve koyu tema | Okunabilirlik tamam |
| T-12 | Kazana dokun → kılavuz bağla → tekrar dokun | Kılavuz yeni sekmede açılır, bildirimde "Kazan kartı" |

### 22.2 Elle test listesi (gerçek cihazlarda yapılacak)

| No | Cihaz | Adım | Beklenen |
|---|---|---|---|
| M-01 | Android Chrome | GitHub Pages adresini aç → Yükle | Ana ekranda "ENORPA Saha" ikonu, tam ekran açılış |
| M-02 | iPhone Safari | Paylaş → Ana Ekrana Ekle | İkon ve tam ekran açılış |
| M-03 | Her ikisi | Uçak modu → uygulamayı aç | Yerleşik proje tamamen çalışır |
| M-04 | Her ikisi | QR okut (kamera izni) | Panodaki etiket projeyi açar |
| M-05 | Her ikisi | QR'ı fotoğraftan oku | Proje açılır |
| M-06 | Her ikisi | Sahada pano fotoğrafı çek → parça çiz | Kutu doğru yere oturur, kart açılır |
| M-07 | Her ikisi | Telefonda PDF proje yükle | Sayfalar oluşur, ilerleme çubuğu görünür |
| M-08 | Her ikisi | Paylaş → WhatsApp | `.enorpa.json` gider. Karşı telefonda içe aktarılır. |
| M-09 | Her ikisi | İki parmakla yakınlaştır, çift dokun | Akıcı, sayfa kendiliğinden yakınlaşmaz |
| M-10 | Her ikisi | Kazan kılavuzu PDF bağla → uçak modu → kazana dokun | PDF açılır |
| M-11 | Her ikisi | Yeni sürüm yayınla → uygulamayı aç | Yeni sürüm yüklenir (bkz. bilinen sorun 1) |

---

## 23. Güvenlik, gizlilik ve iş güvenliği

### 23.1 Uygulama güvenliği
- Kullanıcı girdileri, içe aktarılan dosyalar ve veri metinleri HTML'e eklenmeden önce kaçırılır (`esc()`).
- Dış bağlantılar `target="_blank" rel="noopener"` ile açılır. Kılavuz penceresinde `opener` temizlenir.
- QR içeriği yalnız uygulama içi adreslere (`#p-`, `#e-`) otomatik gider. Dış bağlantılar sadece gösterilir.
- Sunucu, hesap ve gizli anahtar yoktur. Veri cihazda kalır.
- İçe aktarılan dosyadaki datasheet bağlantıları dosyayı hazırlayan kişiye güvenmeyi gerektirir. Ekip içi kullanımda sorun değil; dışarıdan gelen dosyaları açma.

### 23.2 Gizlilik ve repo görünürlüğü
- `tools/sistem-semasi/girdiler/` klasöründe şirkete ait **elektrik projesi** ve **kondenser kılavuzu** var.
- Ücretsiz GitHub Pages için repo **Public** olmalı; bu durumda bu belgeler herkese açılır.
- Seçenekler:
  - `tools/` klasörünü ayrı bir **Private** repoya taşımak (önerilen),
  - GitHub Pro ile Private repodan Pages yayınlamak,
  - belgeleri depodan çıkarmak.
- Uygulamanın kendisi de elektrik projesi sayfalarını (`projects/aqua-6000/proj-*.jpg`) içerir. Yayın adresini bilen herkes bunları görebilir. Gerekirse yerleşik projeyi depodan çıkarıp ekibe yalnız `.enorpa.json` olarak dağıt.

### 23.3 İş güvenliği
- Arıza sekmesinde her zaman şu uyarı görünür: *"Pano içinde ve kazan üzerinde çalışmadan önce enerjiyi kes, kilitle ve etiketle. Kazan ve kondenser basınç altında olabilir; kondensat asidiktir (eldiven, gözlük)."*
- Arıza adımları bir **kontrol rehberidir**. Yetkili personel tarafından, elektrik projesi ve üretici talimatlarıyla birlikte uygulanmalıdır.

---

## 24. Kısıtlar, bilinen sorunlar ve açık sorular

### 24.1 Bilinen sorunlar

| No | Önem | Sorun | Öneri |
|---|---|---|---|
| 1 | Orta | `sw.js` kurulumda `skipWaiting()` çağırıyor. Yeni sürüm hemen devreye girip sayfayı **kendiliğinden yeniliyor**. "Yeni sürüm hazır – Yenile" bildirimi işlevsiz kalıyor; açık bir formdaki kaydedilmemiş veri kaybolabilir. | `skipWaiting()` yalnız `message: 'skip'` gelince çağrılsın. Kurulumdaki çağrı kaldırılsın (G3). |
| 2 | Orta | Bağlı kılavuzlar (`man:` kayıtları) **dışa aktarılmıyor**. Proje silinince de silinmiyor. | Kılavuzu proje verisine (`part.manual.url/file`) taşı. `refsOf()` ile export, silme ve kopyalamaya dahil et (G2). |
| 3 | Orta | Tarayıcı depolama sıkışınca IndexedDB'yi silebilir (`navigator.storage.persist()` istenmiyor). | Kalıcı depolama izni iste, ayarlarda kullanılan alanı göster (G4). |
| 4 | Düşük | objectURL'ler hiç serbest bırakılmıyor. Çok uzun oturumlarda bellek artar. | Proje değişiminde `URL.revokeObjectURL` çağır. |
| 5 | Düşük | Editörde parça kutusu taşınamıyor ya da yeniden boyutlandırılamıyor (silip yeniden çizmek gerekiyor). | Tutamaklı düzenleme (G6) |
| 6 | Düşük | Editörde parça başına tek proje sayfası, arızada adım bazında parça bağlanamıyor. | Form geliştirmesi |
| 7 | Düşük | Sistem şemasındaki yazılar ve kablolar görsele gömülü. Kablolar tek tek açılıp kapanamıyor, çeviri yapılamıyor. | Kabloları SVG katmanı yap (G8) |
| 8 | Düşük | Kategori sayaçları yalnız o cihazdaki projeleri sayıyor. | Merkezi senkronizasyonla çözülür |
| 9 | Bilgi | claude.ai önizlemesinde service worker, QR okuma/üretme ve PDF yükleme çalışmaz (kütüphaneler yüklenmedi). | Gerçek yayın GitHub Pages |
| 10 | Bilgi | Inter yazı tipi yüklenmiyor, sistem yazı tipi kullanılıyor. | İstenirse `vendor/` klasörüne woff2 eklenir |

### 24.2 Sahada doğrulanacaklar (açık sorular)

| No | Konu | Durum |
|---|---|---|
| D-1 | R1/R2/R3 rölelerinin panodaki sırası | Soldan sağa R1, R2, R3 varsayıldı |
| D-2 | F1/F2: projede 3×63A (K60N C), panoda Makel B50 | Uyuşmazlık, kartta uyarı var |
| D-3 | Su seviye rölesi: projede Tense VSR-05, panoda ER-NA SSR-10 | Uyuşmazlık, kartta uyarı var |
| D-4 | X1-10'un görevi (projede kesikli çizgi) | Brülör PE olabilir |
| D-5 | AQUA serisi = Akuamarin mi? | Varsayıldı, Akuamarin › Kondenserli altında |
| D-6 | Kondenser pompasının tipi ve giriş hattındaki yeri | Şemada temsili |
| D-7 | Kondenserdeki manometre, emniyet ventili, havalık, termostat yerleri | Kılavuz çizimine göre |
| D-8 | Brülör marka/model | Bilinmiyor, datasheet yok |
| D-9 | PT100 Tecon TR11 datasheet | Bulunamadı |
| D-10 | Akuamarin kullanım kılavuzu yayın adresi | Bekleniyor (kazana gömülecek) |
| D-11 | Sistem şeması A0600 render'ı, proje AQUA 6000 kW | Görsel temsili, ölçek doğru değil |

---

## 25. Yol haritası

Önceliklendirme öneridir. Proje sahibiyle netleştirilmelidir.

### Faz 0 – Hemen (yayına hazırlık)
- [ ] GitHub reposunu aç ve depoyu gönder. `tools/` klasörü için gizlilik kararını ver.
- [ ] GitHub Pages yayını. Gerçek telefonlarda M-01 ... M-11 testleri.
- [ ] Akuamarin kılavuz adresini `S_KAZAN.manual.url` alanına göm (G1).
- [ ] Bilinen sorun 1 (güncelleme akışı) ve 2 (kılavuz export) düzeltmeleri (G2, G3).
- [ ] Kalıcı depolama izni (G4).
- [ ] Bölüm 24.2'deki sahada doğrulamalar ve veri düzeltmeleri.

### Faz 1 – İçerik
- [ ] Boş kategorileri doldurma. Akuamarin kondensersiz ile başlanabilir; Turkuaz ve Kalsedon için QR kılavuz sayfaları zaten hazırlanıyor, kazanlarına bağlanabilir.
- [ ] Eksik datasheet'lerin tamamlanması. Gerekirse PDF olarak `datasheets/` klasörüne eklenmesi.
- [ ] Yerleşik projelerin `data.js` yerine `projects/<id>/project.json` dosyalarına taşınması (G5).

### Faz 2 – Ekip
- [ ] Merkezi depolama ve senkronizasyon (G7): Firebase Authentication + Firestore + Storage. İnternetsiz önbellek korunur.
- [ ] Roller: **yönetici** (içerik ekler, yayınlar) ve **teknisyen** (okur, not ekler).
- [ ] İçerik yayın akışı: taslak → yayınla. Sürüm notları.
- [ ] Değişiklik bildirimi ("AQUA projesi güncellendi").

### Faz 3 – Saha iş akışı
- [ ] Kazan kaydı: seri no, müşteri, adres, devreye alma tarihi. QR'ın projeye değil kazana bağlanması.
- [ ] Kondenser bakım takvimi (bölüm 17.10) ve hatırlatıcılar.
- [ ] Devreye alma kontrol listesi ve dijital saha raporuyla bağlantı (mevcut ENORPA saha raporu uygulaması).
- [ ] Arıza kaydı: hangi arıza, ne yapıldı, fotoğraf.
- [ ] Çok dillilik: TR / EN / RU (Akuamarin kılavuz sayfası da üç dilli).

### Faz 4 – Gelişmiş
- [ ] Kablo güzergâhlarının SVG katmanı olması ve tek tek açılıp kapanması (G8).
- [ ] Parça kutusu taşıma/yeniden boyutlandırma (G6), çokgen alan desteği.
- [ ] Görüntü işleme ile kameradan pano/parça tanıma.
- [ ] Datasheet'lerin çevrimdışı önbelleğe alınması (lisans izin verirse).

---

## 26. Claude Code için hazır görevler

Her görev doğrudan Claude Code'a yapıştırılabilir. Bağlam için `CLAUDE.md` ve bu doküman okunmalı.

### G1 – Akuamarin kılavuzunu göm
> `data.js` içinde `S_KAZAN` parçasının `manual.url` alanına `<ADRES>` yaz. Kullanıcı cihazda kendi bağlantısını kaydetmişse o öncelikli kalsın. `sw.js` sürümünü ve ana sayfadaki sürüm yazısını artır.
**Kabul:** Temiz bir tarayıcıda kazana dokununca kılavuz yeni sekmede açılır. Bağlama kartı çıkmaz.

### G2 – Kılavuzları proje verisine taşı
> `man:<proje>:<parça>` kayıtlarını kaldır. Kullanıcı projelerinde kılavuz `part.manual.url` ya da `part.manual.file` (`idb:`) olarak proje içinde saklansın. Yerleşik projelerde cihaz bağlantısı için mevcut `man:` mantığı kalabilir. `refsOf()` kılavuz dosyalarını içersin. Dışa aktarma, kopyalama ve silme kılavuzları da kapsasın. Eski `man:` kayıtlarını ilk açılışta taşıyan bir geçiş kodu yaz.
**Kabul:** Kılavuz bağlı bir kullanıcı projesi dışa aktarılıp başka cihazda içe aktarılınca kılavuz açılır. Proje silinince kılavuz blob'u da silinir.

### G3 – Güncelleme akışını düzelt
> `sw.js` kurulumundaki `skipWaiting()` çağrısını kaldır. Yalnız `postMessage('skip')` ile çağrılsın. Uygulamada "Yeni sürüm hazır – Yenile" bildirimi kullanıcı basınca yenilesin. Açık bir form varsa önce uyarı göstersin.
**Kabul:** Yeni sürüm yayınlanınca sayfa kendiliğinden yenilenmez. Bildirim çıkar, basınca yenilenir.

### G4 – Kalıcı depolama ve alan göstergesi
> Uygulama ilk proje kaydında `navigator.storage.persist()` istesin. Ana sayfanın altında `navigator.storage.estimate()` ile kullanılan/boş alanı göstersin. Desteklenmiyorsa sessiz geçsin.
**Kabul:** Chrome'da `persisted() === true` olur, alan bilgisi görünür.

### G5 – Yerleşik projeleri JSON dosyalarına taşı
> `window.BUILTIN` verisini `projects/<id>/project.json` dosyalarına taşı. `projects/index.json` dosyası proje kimliklerini listelesin. `loadProjects()` bunları `fetch` ile yüklesin. Service worker bu JSON dosyalarını önbelleğe alsın. Ayrıca `.enorpa.json` dosyasını yerleşik projeye çeviren bir `tools/import-builtin.py` betiği yaz (görselleri dosyaya çıkarır, referansları değiştirir).
**Kabul:** Uygulama aynı şekilde çalışır. Yeni yerleşik proje eklemek için yalnız bir klasör ve index kaydı gerekir.

### G6 – Parça kutusunu taşıma ve yeniden boyutlandırma
> Parça editöründe seçili parçanın kutusunu sürükleyerek taşı. Köşe tutamaklarıyla yeniden boyutlandır. Dokunmatik ve fare desteklensin. Değişiklik "Kaydet" ile kalıcı olsun, "Geri al" ile geri alınabilsin.
**Kabul:** Telefonda bir parça kutusu taşınıp boyutlandırılır, önizlemede doğru yerde açılır.

### G7 – Firebase ile ekip senkronizasyonu (tasarım + uygulama)
> Firebase Authentication (e-posta), Firestore (projeler, parçalar, arızalar) ve Storage (görseller, PDF'ler) ile senkronizasyon ekle. Çevrimdışı önbellek ve IndexedDB korunsun. Roller: `admin` yazar, `teknisyen` okur. Yerleşik projeler isteğe bağlı olarak buluta taşınabilsin. Önce bir tasarım dokümanı (`docs/SENKRON_TASARIM.md`) yaz, onaydan sonra uygula.
**Kabul:** Yöneticinin eklediği parça, teknisyenin telefonunda bir sonraki açılışta görünür. İnternetsiz okuma çalışır.

### G8 – Kablo güzergâhlarını SVG katmanı yap
> Sistem görünümüne kabloları ayrı bir SVG katmanı olarak ekle (görünüm koordinatlarında `polyline`). Her kablo için ad, renk, başlangıç ve bitiş parçası tanımlansın. Sağ raya bir "Kablolar" düğmesi koy; kablolar tek tek ya da hep birlikte açılıp kapansın. Bir kabloya dokununca kablo kartı açılsın (kesit, klemensler). Mevcut görseldeki gömülü kabloların yerine `build_sistem.py` kablosuz bir sürüm de üretsin.
**Kabul:** "PT100 → brülör" kablosu tek başına gösterilip vurgulanabilir.

### G9 – Çok dillilik (TR/EN/RU)
> Arayüz metinlerini `i18n/tr.json`, `en.json`, `ru.json` dosyalarına taşı. Sağ üstte dil seçici olsun. İçerik alanları (ad, görev, arıza) için `name_en` gibi isteğe bağlı çeviri alanları desteklensin; çeviri yoksa Türkçe gösterilsin.
**Kabul:** Dil değişince arayüz ve çevirisi olan içerik anında değişir. Seçim hatırlanır.

---

## 27. Sözlük

| Terim | Anlamı |
|---|---|
| PWA | Web teknolojileriyle yapılan, telefona kurulabilen ve internetsiz çalışabilen uygulama |
| Service worker | Arka planda çalışan, dosyaları önbelleğe alan betik |
| IndexedDB | Tarayıcının cihaz içi veritabanı. Kullanıcı projeleri ve görseller burada. |
| Görünüm (view) | Bir projedeki tıklanabilir fotoğraf ya da şema (Sistem, Pano içi, Kapak) |
| Parça (part) / sıcak nokta | Görünüm üzerindeki tıklanabilir alan |
| Kategori (leaf) | Katalogdaki en alt düzey (ör. Akuamarin · Kondenserli) |
| `pj` | Parçanın elektrik projesindeki yerleri (sayfa + kutu) |
| Sürükleyici mod | Fotoğrafın tam ekran açıldığı, kontrollerin üstte yüzdüğü görünüm |
| Alt kart (bottom sheet) | Parçaya dokununca alttan açılan bilgi kartı |
| Cam (glass) efekti | Arkasını bulanık gösteren yarı saydam yüzey |
| T1 / T2 | Brülör kontrol fazı / brülör start dönüşü. Emniyet zinciri bu hattı açıp kapatır. |
| PT100 | Platin dirençli sıcaklık sensörü (0 °C'de 100 Ω) |
| Sıvı seviye elektrodu | Kazanda su olup olmadığını iletkenlikle algılayan çubuk |
| Emniyet (mekanik) termostatı | Ayarlanan sıcaklıkta kontağı değişen kılcal borulu termostat (IMIT TC2) |
| Motor koruma şalteri | Motoru aşırı akım, kısa devre ve faz kaybına karşı koruyan şalter (ABB MS116) |
| Kontaktör | Bobini enerjilenince güç kontaklarını kapatan anahtar (ABB AX09) |
| Ara röle | Kumanda sinyalini çoğaltan ya da ayıran röle (Schrack PT, R1–R3) |
| Klemens (X1) | Panodan sahaya giden kabloların bağlandığı uç dizisi |
| TTR | Çok damarlı, esnek PVC kablo tipi (ör. 4×0,75 TTR) |
| Ara kanal | Kazan duman çıkışını kondenser girişine bağlayan kanal |
| Kondenser | Baca gazındaki su buharını yoğuşturup ısı geri kazanan eşanjör |
| Bypass klapesi | Pompa çalışmıyorken baca gazını kondenserden geçirmeyen klape |
| Te (90°) | Bacada yatay bağlantının girdiği parça |
| Sifon | Baca dibindeki kondens suyunu tutup tahliye eden parça |
| Havalık | Su tarafındaki havayı atan otomatik purjör |

---

## 28. Ekler

### Ek A – Dosya envanteri

| Dosya | Boyut |
|---|---|
| `app.js` | 779 satır |
| `app.css` | 283 satır |
| `data.js` | 166 satır |
| `index.html` | 38 satır |
| `sw.js` | 29 satır |
| `vendor/jsQR.js` | 251 KB |
| `vendor/pdf.min.js` | 313 KB |
| `vendor/pdf.worker.min.js` | 1062 KB |
| `vendor/qrcode.js` | 56 KB |
| `projects/aqua-6000/sistem.jpg` | 340 KB |
| `projects/aqua-6000/pano-ic.jpg` | 383 KB |
| `projects/aqua-6000/pano-kapak.jpg` | 140 KB |
| `projects/aqua-6000/proj-1..5.jpg` | 144–285 KB (toplam yaklaşık 1,1 MB) |
| `projects/aqua-6000/kondenser-ekipman.jpg` | 84 KB |
| `projects/aqua-6000/baca-cizim.jpg` | 97 KB |
| `icons/*` | 5–22 KB |

### Ek B – Üçüncü taraf kütüphaneler

| Kütüphane | Sürüm | Lisans | Kullanım |
|---|---|---|---|
| jsQR | 1.4.0 | Apache-2.0 | QR çözme (BarcodeDetector yoksa) |
| qrcode-generator | 1.4.4 | MIT | QR etiketi üretme |
| pdf.js (pdfjs-dist) | 3.11.174 | Apache-2.0 | PDF sayfalarını görsele çevirme |

Lisans dosyaları ilgili npm paketlerinde bulunur. Depo herkese açılacaksa `vendor/LICENSES.md` eklenmesi önerilir.

### Ek C – Parça açıklamaları (tam metin)

| Kod | Ad | Model | Ne yapar | Ayrıntı |
|---|---|---|---|---|
| -F1 | Ana sigorta | Makel 3MK B50, 3 kutuplu otomatik sigorta | Panonun ana güç girişini (X1 1–5) aşırı akım ve kısa devreye karşı korur. Gerilim koruma rölesi, pompa ve kumanda devreleri bu sigortadan beslenir. | ⚠ Projede bu sigorta 3×63A (K60N, C eğrisi) yazıyor, fotoğraftaki cihaz B50. Sahada hangisinin doğru olduğunu kontrol et. |
| -Q1 | Kondenser pompası motor koruma | ABB MS116 + HKF1-11 yardımcı kontak, ayar 6–10 A | 3 kW kondenser pompasını aşırı yük, kısa devre ve faz kaybına karşı korur. Yardımcı kontağı (11-12) atınca panodaki POMPA ARIZA lambasını (H8) yakar; 13-14 kontağı pompa kumandasındadır. |  |
| GK | Gerilim koruma rölesi | Tense DGK-04F, dijital 3 faz | Şebekede yüksek/düşük gerilim, faz kaybı ve faz sırası hatasını izler. Gerilim normalse kumanda devresine enerji verir ve GERİLİM NORMAL lambası (H1) yanar. |  |
| SV | Su seviye rölesi | Fotoğrafta: ER-NA SSR-10 · Projede: Tense VSR-05 | Kazan gövdesindeki sıvı seviye elektrodunu (X1 25-26) izler. Su yeterliyse R1 rölesini çektirir; su düşerse SU SEVİYE DÜŞÜK lambası (H2) yanar ve brülör start zinciri açılır. | ⚠ Panoda takılı röle ER-NA SSR-10, projede ise Tense VSR-05 çizilmiş. Datasheet bağlantısı projedeki VSR-05'e aittir; SSR-10 için üretici dokümanı bulunamadı. |
| -F2 | Brülör sigortası | Makel 3MK B50, 3 kutuplu otomatik sigorta | Brülörün 18,5 kW, 400 V beslemesini (X1 6–9, 5×6 TTR kablo) korur. | ⚠ Projede bu sigorta 3×63A yazıyor, fotoğraftaki cihaz B50. Kontrol et. |
| -KM1 | Kondenser pompası kontaktörü | ABB AX09-30-01, 9 A | Pompa aktif anahtarı (B3) açıkken ve brülör çalıştı sinyali gelince bobini enerjilenir, pompayı çalıştırır. Yardımcı kontağı POMPA ÇALIŞTI lambasını (H7) yakar. |  |
| R1 | Su seviye ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Su seviye rölesinin çıkışıyla çeker. 13-14 kontağı brülör start zincirinde (T1→T2) seridir: su düşükse brülör çalışmaz. | ⚠ Rölelerin sırası (soldan R1, R2, R3) fotoğraftan varsayıldı; röle üzerindeki etiketle doğrula. |
| R2 | Kazan sıcaklık ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Kazan gövdesindeki IMIT termostat (X1 19-21) sıcaklık normalken röleyi çektirir. Aşırı sıcaklıkta düşer, brülör start zincirini açar ve KAZAN YÜKSEK SICAKLIK lambası (H3) yanar. |  |
| R3 | Kondenser sıcaklık ara rölesi | TE Schrack PT570730, 4 C/O, 230 V AC | Kondenser üzerindeki IMIT termostat (X1 22-24) normalken çeker. Kondenser aşırı ısınırsa düşer, brülör start zincirini açar ve KONDENSER YÜKSEK SICAKLIK lambası (H4) yanar. |  |
| X1 1–5 | Ana güç girişi klemensleri | L1 · L2 · L3 · N · PE | Şebekeden gelen 3 faz + nötr + toprak bu klemenslere bağlanır. |  |
| X1 6–9 | Brülör besleme klemensleri | 5×6 TTR kablo ile brülöre | F2 sigortasından sonra brülörün 18,5 kW 400 V beslemesi buradan çıkar. |  |
| X1 10–14 | Kondenser pompası besleme klemensleri | 4×1,5 TTR kablo ile pompaya | KM1 kontaktöründen sonra 3 kW pompanın U1-V1-W1 ve PE bağlantısı. |  |
| X1 15–18 | Brülör sinyal klemensleri | 4×0,75 TTR: T1 · T2 · Arıza · Çalıştı | 15 brülör kontrol fazı T1, 16 brülör start çıkışı T2, 17 brülör arıza ve 18 brülör çalıştı sinyali. |  |
| X1 19–24 | Emniyet termostatı klemensleri | 2 × 3×0,75 TTR | 19-21 kazan gövdesindeki IMIT termostat (ortak uç, yüksek sıcaklık, normal). 22-24 kondenser termostatı (aynı sıra). |  |
| X1 25–26 | Sıvı seviye elektrodu klemensleri | 2×0,75 TTR | 25 elektrot ucu 1, 26 elektrot ucu 2 (şase). Kazan üstündeki seviye elektroduna gider. |  |
| KAZAN | Akuamarin kazan | Brülör tarafı solda, duman çıkışı sağda (ara kanala) | Üstündeki sensör yuvasında mekanik termostat, sıvı seviye elektrodu ve PT100 var. Yan yüzeyinde, brülör tarafında kontrol panosu monteli. |  |
| PANO | Kontrol panosu | Kazan yan yüzeyi, brülör tarafı | Sensörlerin (elektrot, kazan termostatı, kondenser termostatı) kabloları alt rakorlardan girer. Brülöre besleme ve T1–T2, kondenser pompasına 4 kablo buradan çıkar. |  |
| 3 · PT100 | PT100 sıcaklık sensörü | Tecon TR11 (etikete göre) | Kazan suyu sıcaklığını ölçer. Kablosu panoya değil, doğrudan brülöre gider (sarı hat); brülör modülasyonu bu ölçümle yapılır. |  |
| 2 · ELEKTROT | Sıvı seviye elektrodu | Kazan üstü, tek çubuk + şase | Kazanda su olduğunu algılar. Kablosu panoda X1 25-26'ya, oradan su seviye rölesine gider (mavi hat). Su düşerse H2 yanar, brülör start zinciri açılır. |  |
| 1 · TERMOSTAT | Kazan emniyet termostatı | IMIT TC2 1750, 0–90 °C · kazan çıkış suyuna yakın | Kazan suyu ayarlanan sıcaklığı aşarsa kontağı değişir. Kablosu panoda X1 19-20-21'e gider (yeşil hat), R2 rölesi düşer ve H3 yanar. |  |
| BRÜLÖR | Brülör | 18,5 kW, 400 V | Panodan güç (X1 6–9, kırmızı hat) ve T1–T2 start sinyali (camgöbeği hat) alır. PT100 kablosu doğrudan brülöre bağlıdır. Arıza ve çalıştı sinyallerini panoya geri verir (X1 17-18). |  |
| ARA KANAL | Ara kanal | Kazan duman çıkışı → kondenser girişi | Kazandan çıkan baca gazını kondenserin giriş flanşına taşır. |  |
| KONDENSER | Baca gazı kondenseri | ENORPA EBK · kılavuz ENR-KLV-011 | Baca gazındaki su buharını yoğuşturup gizli ısıyı geri kazanır. Üzerinde havalık, emniyet ventili, iki manometre ve mekanik termostat var. |  |
| HAVALIK | Havalık | Kondenser üst ortası | Kondenserin su tarafındaki havayı atar. Devreye almada hava tahliyesi buradan yapılır. |  |
| EMNİYET V. | Emniyet ventili | Kondenser sol üst | Su tarafında basınç ayar değerini aşarsa açarak tahliye eder. |  |
| MANOMETRE | Manometre (üst) | Kondenser sağ üst | Su tarafı basıncını gösterir. |  |
| MANOMETRE | Manometre (alt) | Kondenser sol alt | Su tarafı basıncını gösterir. |  |
| TERMOSTAT | Kondenser emniyet termostatı | IMIT TC2 1750, 0–90 °C | Kondenser aşırı ısınırsa kontağı değişir. Kablosu panoda X1 22-23-24'e gider (pembe hat), R3 düşer, H4 yanar ve brülör start zinciri açılır. |  |
| GİRİŞ FL. | Pompa giriş flanşı | Kondenser su girişi (üst) | Kondenser pompasının bastığı su buradan kondensere girer. |  |
| ÇIKIŞ FL. | Pompa çıkış flanşı | Kondenser su çıkışı (alt) | Isınan su buradan tesisata döner. |  |
| POMPA | Kondenser pompası | 3 kW, 400 V · giriş hattı üzerinde | Panodan 4 kablo (4×1,5 TTR, X1 10–14, mor hat) ile beslenir. Q1 ile korunur, KM1 ile çalışır; pompa aktifken brülör çalışınca otomatik devreye girer. |  |
| TAHLİYE | Kondensat tahliyesi | Asidik kondensat (pH 3–5) | Yoğuşan su buradan alınır. Kanala vermeden önce nötralize edilmelidir. |  |
| BAĞLANTI | Baca bağlantı borusu | Kondenser çıkışı → Te (90°) | Kondenserden çıkan soğumuş baca gazını bacadaki Te parçasına taşır. |  |
| BACA | Bina dışında baca | H 10 m · Ø1100 · iç cidar 1 mm AISI 316L · 30 mm taşyünü | Parçaları aşağıdan yukarı: sifon, kondens parçası, temizleme kapaklı modül, Te (90°), düz parçalar, duvar kelepçeleri, terminal. |  |
| -H1 | Gerilim normal / acil stop basılı değil | Sarı sinyal lambası | Gerilim koruma rölesi şebekeyi uygun bulduğunda ve acil stop basılı değilken yanar. |  |
| B1 | Acil stop | Kırmızı mantar buton, çevirerek açılır | Basılınca 11-12 kontağı açar ve tüm kumanda devresinin enerjisini keser. |  |
| -H2 | Kazan su seviyesi düşük | Kırmızı sinyal lambası | Sıvı seviye elektrodu suyu görmediğinde yanar. |  |
| -H3 | Kazan sıcaklığı yüksek | Kırmızı sinyal lambası | Kazan gövdesindeki emniyet termostatı açtığında yanar. |  |
| -H4 | Kondenser sıcaklığı yüksek | Kırmızı sinyal lambası | Kondenser üzerindeki emniyet termostatı açtığında yanar. |  |
| -H5 | Brülör arıza | Kırmızı sinyal lambası | Brülörden gelen arıza sinyaliyle (X1 17) yanar. |  |
| -H8 | Kondenser pompası arıza | Kırmızı sinyal lambası | Pompa motor koruma şalteri (Q1) attığında yanar. |  |
| -H6 | Brülör çalıştı | Yeşil sinyal lambası | Brülörden gelen çalıştı sinyaliyle (X1 18) yanar. Bu sinyal pompanın otomatik devreye girmesi için şarttır. |  |
| -H7 | Kondenser pompası çalıştı | Yeşil sinyal lambası | KM1 kontaktörü çektiğinde yanar. |  |
| B2 | Brülör start | Seçici anahtar | Brülör start zincirinin başıdır: B2 → R1 → R2 → R3 → T2. Emniyetlerden biri açıksa brülör çalışmaz. |  |
| B3 | Kondenser pompası aktif | Seçici anahtar | Açıkken pompa, brülör çalışınca otomatik devreye girer. Kapalıyken kondenser klapesi bypass konumuna alınmalıdır. |  |
| QR | Elektrik projesi QR etiketi | PR25-0783 | Kapaktaki QR kod bu panonun elektrik projesine yönlendirir. Projeyi bu sayfanın Elektrik projesi sekmesinde de açabilirsin. |  |

### Ek D – Önizleme ve diğer çıktılar
- Mobil uygulama önizlemesi (claude.ai): "ENORPA Servis-Saha Kılavuzu – önizleme". Yalnız sahibi açabilir.
- Masaüstü/web etkileşimli sayfa: "ENORPA kazan panosu – etkileşimli kılavuz".
- Görseller:
  - `ENORPA_A0600_Kazan_AraKanal_Kondenser.png`
  - `ENORPA_A0600_Kazan_Kondenser_Baca.png`
  - `ENORPA_A0600_Sistem_Pano_Kondenser_Ekipman.png`
  - `ENORPA_A0600_Kablo_Guzergah_Semasi.png`

---

*Bu doküman v1.3 kod tabanından (13.12.2026) hazırlanmıştır. Kod değiştikçe ilgili bölümler (özellikle 7, 9, 11, 12, 17 ve 24) güncellenmelidir.*
