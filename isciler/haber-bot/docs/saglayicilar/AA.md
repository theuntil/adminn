# AA — Anadolu Ajansı Abone Haber API

> Kaynak: AA'nın abone API belgesi (sizin ilettiğiniz) ve `src/saglayici/haber/aa.ts`,
> `aa-newsml.ts`.

## Bağlantı

* Taban: `https://api.aa.com.tr/abone` (sabit; panelden değiştirilemez).
* Her istekte **Basic Auth** (API kullanıcı adı + parola). Ayrı giriş ucu yok.
* Uçlar: `GET /subscription` (abonelik kapsamı; sınama), `POST /search` (form
  alanlarıyla arama), `GET /document/{id}/{biçim}` (haber NewsML 2.9, fotoğraf, video).

## Kurallar ve botun karşılığı

| AA kuralı | Botta |
|---|---|
| İki istek arası **en az 500 ms**, paralel istek yok | tek, paylaşılan kısıcı `aa:api` = 550 ms; medya indirmeleri de aynı kısıcıdan geçer |
| Belge bağlantıları **IP'ye bağlı** | arama da indirme de bottan; AA bağlantısı okura hiç verilmez, dosya kendi depomuza (R2) indirilir |
| Hız ihlalinde 200 + kısa metin (`…sn sonra tekrar deneyiniz`) | geçici hata; tur sonra yeniden dener |
| 403 = abonelik kapsamı dışı biçim | o belge atlanır, tur sürer |
| Tarihler UTC | `YYYY-MM-DDTHH:MM:SSZ` |

## Yoklama

* Pencere: son başarılı bitiş − 3 dk → şimdi (ilk turda *İlk turda geriye bakış*);
  en çok 24 saat.
* Veritabanında olan kimlikler indirilmez; turda en çok 60 belge.
* Geçici hata olan ya da sayfa sınırına takılan turda pencere **ilerlemez** (kaçan
  haber olmasın); kalıcı hatalı belge atlanır.
* Haber kodu AA'nın belge kimliği (ör. `aa:text:20261129:12345678`); atıf
  `sources.slug = 'aa'` (Anadolu Ajansı).

## Panel

| Alan | Öntanım | Not |
|---|---|---|
| Dil | `1` | 1 Türkçe · 2 İngilizce · 3 Arapça · 5 Rusça |
| Kategoriler | boş = hepsi | 1 Genel · 2 Spor · 3 Ekonomi · 4 Sağlık · 5 Bilim-Teknoloji · 6 Politika · 7 Kültür-Sanat |
| Öncelikler | boş = hepsi | 1 Flaş … 4 Rutin |
| Paketler | boş = hepsi | aboneliğinizdeki paket kodları |
| Son dakika sayılan öncelikler | `1` | bu önceliklerdeki haber son dakika olur, bildirim gider |
| Yoklama aralığı (sn) | 60 | 30–3600 |
| İlk turda geriye bakış (dk) | 60 | 5–1440 |
| Fotoğrafları al | açık | indirmeler AA kotasından düşer |
| Fotoğraf boyutu | otomatik | otomatik / print / web (abonelikte print varsa print) |
| Videoları al | kapalı | |
| Doğrudan yayınla | açık | kapalıysa onay kuyruğuna düşer |
| API kullanıcı adı, API parolası | — | gizli (kasa) |

**Bağlantıyı sına:** `/subscription` çağrılır; abonelikteki içerik türleri (haber, fotoğraf,
video…), indirme kotaları, arşiv günü, izinli ve seçilen fotoğraf boyutu görünür.
401 → bilgiler yanlış; boş sonuç → abonelikte içerik yok (AA'ya sorun).
