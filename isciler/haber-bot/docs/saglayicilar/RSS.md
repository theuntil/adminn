# RSS / Atom akışları

> Kaynak: `src/saglayici/haber/rss.ts`, `src/saglayici/guvenli-adres.ts`.

Panelde **Sağlayıcılar › Haber › RSS akışı ekle** ile istediğiniz kadar (en çok 50) akış
eklenir. ⚠ **Yalnız yayın hakkınız olan akışları ekleyin.**

## Davranış

* RSS 2.0, RSS 1.0 (RDF) ve Atom okunur.
* **Koşullu istek** (ETag / Last-Modified): akış değişmediyse sunucu 304 döner, hiç
  ayrıştırma yapılmaz.
* Haber kodu `<sağlayıcı kimliği>:<guid'in sha1 özetinin ilk 16 hanesi>`. guid yoksa
  `id`, o da yoksa bağlantı. Aynı haber ikinci kez girmez, başka akışla çakışmaz.
* **Öntanım: onay kuyruğu** (*Doğrudan yayınla* kapalı). Üçüncü taraf içerik editör
  görmeden yayına girmesin.
* Atıf: eklerken seçilen kaynak (Haber kaynakları sayfasındaki `sources`).
* Görseller: `enclosure`, `media:content`, `media:thumbnail` ve metindeki ilk `<img>`.
  Yalnız akışın kendi alan adından (kök alan: `www.ornek.com.tr` → `ornek.com.tr`) ve
  *Ek görsel alanları*'nda yazılanlardan alınır.

## Güvenlik

* Adres `https://` olmalı; içinde kullanıcı adı/parola, ters bölü, boşluk olamaz.
* Her istekten önce alan adı çözülür; özel ağa (10.x, 192.168.x, 127.x, ::1 …) çıkan
  adrese istek yapılmaz. `localhost`, `.local`, `.internal` reddedilir; port yalnız
  80, 443, 8080, 8443.
* Yönlendirmeler elle izlenir; başka sunucuya giderken `Authorization` başlığı düşer.
* Gizli bilgi girildiyse yalnız o akışın alan adına gider (kasa, bkz. [README](README.md)).

## Panel

| Alan | Öntanım | Not |
|---|---|---|
| Kaynak (atıf) | — | sitede haberin altında görünen ad |
| Akış adresi | — | zorunlu |
| Yoklama aralığı (sn) | 300 | 60–86400 |
| Turda en fazla haber | 30 | 1–100 |
| Sabit kategori | boş | boşsa akıştaki kategori (Kategori eşleştirme sayfasından eşlenir) |
| Sabit şehir | boş | yerel akışlar için (ör. Kırklareli) |
| Ek görsel alanları | boş | görseller başka alandaysa (CDN), virgülle: `img.ornekcdn.com` |
| Doğrudan yayınla | kapalı | |
| Kullanıcı adı, Parola | — | isteğe bağlı (Basic Auth isteyen akışlar), gizli |

**Bağlantıyı sına:** akışı bir kez çeker; haber sayısı ve hatalı öğe sayısı görünür.
**Sil:** akış ve gizli bilgileri silinir; daha önce alınmış haberler sitede kalır.
