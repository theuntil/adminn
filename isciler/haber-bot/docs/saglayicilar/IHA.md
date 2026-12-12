# İHA — İhlas Haber Ajansı (abone RSS)

> Koddan çıkarıldı: `src/saglayici/haber/iha.ts`, `src/fetch/feed-fetcher.ts`,
> `src/parser/iha-parser.ts`, `src/config/env.ts`. Canlı akıştan doğrulanan yapılar
> kodda işaretli.

## Bağlantı

```
GET https://abonerss.iha.com.tr/xml/standartrss
      ?UserCode=<kullanıcı kodu>&UserName=<kullanıcı adı>&UserPassword=<parola>
Accept-Encoding: gzip, deflate
```

* Kimlik bilgileri **sorgu dizesinde** gidiyor (İHA'nın tasarımı). Bu yüzden adres
  loglarda, uyarılarda ve sınama sonucunda daima maskeli (`redactUrl`: `UserCode`,
  `UserName`, `UserPassword`, `param1`, `token`, `sig` → `***`).
* ⚠ İHA hız sınırı iletisinde bilgileri **geri yazıyor**: bot bu metni loga koymuyor.

## Kurallar

| Kural | Botta |
|---|---|
| İki istek arası en az 30 sn | `IHA_MIN_INTERVAL_MS` (öntanım 33000; 30000'in altı reddedilir). Redis'te **genel** kısıcı: kaç kopya çalışırsa çalışsın aynı. |
| Hız sınırı aşılınca XML yerine düz metin (`…en az 30 saniye…`) | `PROVIDER_RATE_LIMIT`: tur atlanır, sonraki turda denenir. |
| HTML / XML olmayan yanıt | `HTML_RESPONSE` / `NOT_XML`: geçici, yeniden denenir. |
| Akış boyutu | en çok 32 MB (`TOO_LARGE`, kalıcı). |
| Medya sıcak bağlantı koruması | indirmede `Referer: IHA_REFERER` (yalnız İHA adreslerine). |

## Akış yapısı (okunan alanlar)

Standart RSS **değil**; özel düğümler var, bu yüzden `rss-parser` kullanılmıyor.

| Düğüm | Anlamı |
|---|---|
| `HaberKodu` (yoksa `guid`) | benzersiz kimlik; veritabanında `haber_kodu` |
| `title`, `description` | başlık, gövde (HTML temizlenir; özet gövdeden) |
| `Kategori`, `UstKategori` | kategori eşleştirmesi (Haber kaynakları › Kategori eşleştirme) |
| `Sehir` | şehir |
| `SonDakika` | son dakika (bildirim) |
| `pubDate`, `SonHaberGuncellenmeTarihi`, `SonFotografEklenmeTarihi` | yayın / güncelleme / foto ekleme tarihleri (gelecek tarih bugüne çekilir) |
| `images/image` (`ResimKodu`, `filesize`) | fotoğraflar; `filesize=0` → henüz hazır değil, sonra yeniden denenir |
| `Aciklamalar/Aciklama` (`ResimKodu`) | foto altyazısı; sıraya değil `ResimKodu`'na göre eşlenir |
| `videos/video/path_video` (`duration`, `filesize`, `VideoKodu`) | video adresi **alt düğümde** (kendi metninde değil) |
| `enclosure` | yedek: standart RSS eki |

Tek haber bozuksa tur çökmez: o haber hata listesine (dead-letter) düşer, ötekiler işlenir.
Haber `articles.source = 'iha'`, atıf `sources.slug = 'iha'`.

## Panel

| Alan | Tür | Not |
|---|---|---|
| Akış adresi | ayar | boş: öntanımlı adres. Başka alan adına geçerse gizli bilgiler silinir. |
| Kullanıcı kodu, Kullanıcı adı, Parola | gizli | üçü birden gerekli |

**Öncelik:** panelde üçü tamsa panel; değilse ortamdaki `IHA_*` (yalnız `IHA_RSS_URL`
adresine). Panelde kapalıysa İHA hiç çekilmez. Tur aralığı botun genel turu
(Bot ayarları › yoklama aralığı); 33 sn kuralı ayrıca uygulanır.

**Bağlantıyı sına:** akışı bir kez çeker, haber sayısını, hatalı haber sayısını, bayt ve
bilgilerin kaynağını (panel / ortam) gösterir. 33 sn kuralı yüzünden yanıt gecikebilir.
