# Ekip senkronizasyonu – tasarım dokümanı (G7)

**Durum:** Taslak, onay bekliyor. Bu doküman onaylanmadan uygulama koduna dokunulmaz.
**Hedef:** Yöneticinin eklediği ya da değiştirdiği proje, teknisyenin telefonunda bir sonraki açılışta görünsün. İnternet yokken okuma eskisi gibi çalışsın.

## 1. Kararlar (özet)

| Konu | Öneri | Neden |
|---|---|---|
| Altyapı | Firebase Authentication + Firestore + Storage (Spark/Blaze) | Statik GitHub Pages ile çalışır, sunucu yazmak gerekmez, çevrimdışı önbelleği hazır. |
| Kütüphane | Firebase JS SDK'nın modüler sürümü, `vendor/firebase/` altına yerel kopya | Kural: CDN yok, uygulama çevrimdışı açılmalı. |
| Giriş | E-posta + şifre. Hesapları yönetici açar, kayıt ekranı yok. | Ekip küçük ve belli. Kimse kendi kendine hesap açamaz. |
| Roller | `admin` (yazar, yayınlar), `teknisyen` (okur) | Bölüm 25, Faz 2. |
| Senkron yönü | Bulut → cihaz (tek yön) teknisyende. Admin cihazı → bulut "Yayınla" ile. | Çakışma riskini en aza indirir. |
| Yerel depo | IndexedDB (`enorpa-pano`) aynen kalır. Bulut projeleri ayrı bir kaynak olarak eklenir. | Mevcut çevrimdışı akış ve kullanıcı projeleri bozulmaz. |
| Yerleşik projeler | `projects/<id>/project.json` olarak kalır. İsteğe bağlı "Buluta taşı" komutu. | G5 ile dosya düzeni hazır. |

## 2. Veri modeli

### Firestore
```
users/{uid}                 { email, name, role: 'admin'|'teknisyen', active: true }
projects/{projectId}        { ...Project (parts, faults, cables dahil), rev, updatedAt, updatedBy, published: true|false }
projects/{projectId}/history/{rev}   { rev, at, by, note }   (isteğe bağlı sürüm notu)
meta/index                  { projects: { [id]: rev }, updatedAt }
```
- Proje belgesi bugünkü `project.json` / `.enorpa.json` içeriğinin aynısıdır. Görsel ve PDF referansları `idb:` yerine `cloud:<storageYolu>` olur.
- Belge boyutu sınırı 1 MiB. AQUA projesi ~35 KB olduğundan sorun yok. Parça sayısı çok artarsa `parts` alt koleksiyona alınır.
- `meta/index`, istemcinin tek okumayla neyin değiştiğini anlaması içindir (okuma maliyetini düşürür).

### Storage
```
projects/{projectId}/{sha256}.jpg|.pdf
```
- Dosya adı içeriğin özeti (hash). Aynı görsel iki kez yüklenmez, değişmeyen dosya yeniden indirilmez.

## 3. Akışlar

### 3.1 Açılış (her cihaz)
1. Uygulama her zamanki gibi yerel veriden açılır (bekleme yok).
2. Giriş yapılmışsa ve internet varsa arka planda `meta/index` okunur.
3. Yerel `rev` değerinden büyük olan projeler indirilir. Eksik görseller Storage'dan çekilip IndexedDB `blobs` deposuna `cloud:<yol>` anahtarıyla yazılır.
4. Bitince "AQUA projesi güncellendi" bildirimi gösterilir. Açık bir ekran varsa yalnız ana sayfa sayaçları yenilenir, kullanıcı ekranı kendisi yeniler.

### 3.2 Yayınlama (admin)
1. Admin projeyi bugünkü editörle cihazda düzenler.
2. Proje menüsünde **Buluta yayınla** seçilir.
3. Yeni ya da değişmiş blob'lar Storage'a yüklenir, referanslar `cloud:` olarak değiştirilir.
4. Firestore'da proje belgesi `rev + 1` ile yazılır, `meta/index` aynı işlemde (transaction) güncellenir.
5. Başka bir admin arada yayınlamışsa (`rev` uyuşmazlığı) yayın durur ve "Önce güncel sürümü al" uyarısı çıkar. Otomatik birleştirme yok.

### 3.3 Çevrimdışı
- Okuma: IndexedDB'den, bugünkü gibi. Firestore'un kendi çevrimdışı önbelleği **kullanılmaz** (çift önbellek ve büyüyen depolama olmasın).
- Yazma: Teknisyen yazamaz. Admin çevrimdışıyken yayınlayamaz; düzenleme cihazda kalır, internet gelince yayınlar.

### 3.4 Kullanıcı projeleri ve .enorpa.json
- Cihazda oluşturulan projeler bugünkü gibi yerel kalır. Admin isterse yayınlar.
- `.enorpa.json` paylaşımı yedek yol olarak kalır (internet yokken, ekip dışına gönderirken).
- QR etiketleri değişmez: `#p-<projeId>`. Bulut projesi aynı kimliği korur.

## 4. Güvenlik kuralları (taslak)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function role() { return get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role; }
    function active() { return get(/databases/$(db)/documents/users/$(request.auth.uid)).data.active == true; }
    match /users/{uid} { allow read: if signedIn() && (request.auth.uid == uid || role() == 'admin'); allow write: if false; }
    match /projects/{id} {
      allow read: if signedIn() && active() && (resource.data.published == true || role() == 'admin');
      allow write: if signedIn() && active() && role() == 'admin';
      match /history/{rev} { allow read, write: if signedIn() && active() && role() == 'admin'; }
    }
    match /meta/{doc} { allow read: if signedIn() && active(); allow write: if signedIn() && active() && role() == 'admin'; }
  }
}
```
- Storage: okuma `active()` kullanıcılara, yazma yalnız admin'e. Dosya boyutu sınırı 15 MB, tür `image/*` ve `application/pdf`.
- Roller `users` belgesinde tutulur ve istemciden yazılamaz. Rol ataması Firebase konsolundan (ya da ileride küçük bir yönetici sayfasından) yapılır.
- Firebase web yapılandırması (`apiKey` vb.) gizli değildir ama repoya girmeden önce proje kısıtlamaları (yetkili alan adı: `*.github.io`) açılmalıdır.

## 5. Uygulamadaki değişiklikler
| Dosya | Değişiklik |
|---|---|
| `vendor/firebase/` | firebase-app, auth, firestore-lite, storage modülleri (yerel kopya) |
| `sync.js` (yeni) | Giriş, `meta/index` kontrolü, indirme, yayınlama. `app.js`'e yalnız küçük kancalar. |
| `app.js` | `resolve()` `cloud:` referanslarını tanır. Proje menüsüne **Buluta yayınla**, ana sayfaya **Giriş / hesap** satırı. |
| `sw.js` | `sync.js` ve `vendor/firebase/*` CORE listesine. Firestore/Storage istekleri yakalanmaz (başka kaynak). |
| `i18n/*.json` | Yeni metinler. |

- Firestore için `firestore-lite` (gerçek zamanlı dinleme yok, ~3 kat küçük) yeterli. Değişiklikler açılışta ve "Yenile" ile alınır.

## 6. Maliyet tahmini
- 10 kullanıcı × günde 5 açılış × 1 `meta/index` okuması = günde ~50 okuma. Değişiklik olduğunda proje başına +1 okuma.
- Görseller yalnız değişince indirilir. AQUA projesi ~6 MB.
- Ücretsiz Spark kotası (günde 50.000 okuma, 1 GB Storage, günde 10 GB indirme) bu kullanım için fazlasıyla yeterli. Not: Yeni Firebase projelerinde Storage için Blaze planı (kart tanımlı, kota içinde ücretsiz) gerekebilir; sahada doğrulayın.

## 7. Aşamalar
1. **Hazırlık (proje sahibi):** Firebase projesini aç, Authentication (e-posta), Firestore ve Storage'ı etkinleştir, web uygulaması ekleyip yapılandırmayı ilet, ilk admin hesabını oluştur.
2. **Okuma senkronu:** giriş ekranı, `meta/index` kontrolü, indirme. Kabul: konsoldan elle yazılan proje teknisyende görünür.
3. **Yayınlama:** admin "Buluta yayınla", Storage yükleme, `rev` kontrolü.
4. **Yerleşik projeyi buluta taşı:** AQUA'yı yayınla, `projects/index.json` listesinden isteğe bağlı çıkar.
5. **Test:** iki tarayıcı profili (admin / teknisyen), çevrimdışı okuma, kural testleri (Firebase emulator).

## 8. Açık sorular (proje sahibine)
1. Teknisyenler not ya da fotoğraf ekleyebilsin mi (Faz 2'de "teknisyen okur, not ekler" yazıyor)? Eklenirse ayrı `notes` koleksiyonu ve sınırlı yazma kuralı gerekir.
2. Taslak/yayın ayrımı gerekli mi, yoksa her yayın doğrudan herkese mi gitsin?
3. Firebase projesi kimin hesabında açılacak (şirket hesabı önerilir)?
4. Giriş zorunlu mu? Zorunlu olmazsa yerleşik projeler girişsiz, bulut projeleri girişli görünebilir.
