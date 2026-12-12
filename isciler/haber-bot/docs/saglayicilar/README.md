# Sağlayıcılar (yama 278–279 · sürüm 2026-11-29c)

Haber, piyasa ve yapay zekâ servislerinin hepsi **tek sistemden** yönetiliyor:
panelde **Sağlayıcılar** sayfası, veritabanında `saglayicilar` tablosu, işi yapan
haber botu. Ayrı servis yok; yeni sağlayıcı açmak için yeniden dağıtım gerekmez.

| Tür | Sağlayıcı | Belge | Anahtar | Not |
|---|---|---|---|---|
| haber | İHA | [IHA.md](IHA.md) | kullanıcı kodu, adı, parola | yerleşik, öntanımlı açık |
| haber | Anadolu Ajansı | [AA.md](AA.md) | API kullanıcı adı, parola | yerleşik, öntanımlı kapalı |
| haber | RSS / Atom | [RSS.md](RSS.md) | isteğe bağlı (Basic) | panelden eklenir, en fazla 50 |
| piyasa | Piyasalar | [PIYASALAR.md](PIYASALAR.md) | `x-api-key` | sitenin bugünkü sağlayıcısı |
| piyasa | MarketCore | [MARKETCORE.md](MARKETCORE.md) | `Bearer mk_live_…` | kendi sunucunuz |
| piyasa | TCMB | [TCMB.md](TCMB.md) | yok | yalnız döviz, resmî |
| piyasa | CoinGecko | [COINGECKO.md](COINGECKO.md) | isteğe bağlı | yalnız kripto |
| ai | OpenAI | [OPENAI.md](OPENAI.md) | `sk-…` | yerleşik, öntanımlı açık |
| ai | Anthropic Claude | [ANTHROPIC.md](ANTHROPIC.md) | `sk-ant-…` | yerleşik, öntanımlı kapalı |
| ai | OpenAI uyumlu | [UYUMLU.md](UYUMLU.md) | servisin anahtarı | panelden eklenir, en fazla 20 |

## Nasıl çalışıyor

```
Panel (Sağlayıcılar)                 Veritabanı                       haber-bot
────────────────────                 ──────────                       ─────────
aç/kapa, öncelik, ayar  ──RPC──▶  saglayicilar (düz)        ◀──okur── her dakika yeniler
gizli bilgi (tarayıcıda  ──RPC──▶  saglayici_sirlari (kb1…)  ◀──okur── yalnız bot ÇÖZER
  şifrelenmiş)                                                        (KB_KASA_ANAHTARI)
"Bağlantıyı sına"       ──RPC──▶  saglayici_sinamalari      ◀──alır── kendi IP'siyle sınar
                                   piyasa_anlik (herkese açık) ◀─yazar─ piyasa döngüsü
Site ◀────────────── okur ──────── piyasa_anlik
```

* **Haber:** bot her turda açık haber sağlayıcılarını **öncelik sırasıyla** çalıştırır.
  Biri düşerse ötekiler etkilenmez; her sağlayıcının kendi geri çekilmesi (1×, 2×, 4× …
  en fazla 10× tur aralığı; kimlik hatasında hemen 10×) ve kendi uyarısı var.
* **Piyasa:** her veri türü (döviz, madenler, kripto, altın türleri, döviz serileri)
  zamanı gelince o türü veren açık sağlayıcılara öncelik sırasıyla sorulur; ilk dolu
  yanıt `piyasa_anlik`'e yazılır. Üç kez üst üste düşen sağlayıcı 5 dk atlanır.
  Site yalnız bu tabloyu okur — sitede piyasa anahtarı gerekmez.
  Tablo boşken (ilk dağıtım) site eski yoldan, ortamdaki `PIYASA_API_KEY` ile çeker.
* **Yapay zekâ (29c):** analiz ve çeviri işleri açık AI sağlayıcılarını öncelik sırasıyla
  dener; adım başına tercih edilen sağlayıcı ve hata davranışı Yapay zekâ › İş akışı'nda.
  Sağlayıcı düzeyindeki hata (anahtar, kota, model, 429, 5xx) sıradakine geçirir, işin
  deneme hakkını yakmaz; servis sorunu sağlayıcıyı 10 dk, üst üste 3 geçici hata 2 dk kapatır.
  Her deneme `ai_kullanim`'a dökülür (Yapay zekâ › Kullanım).
* **Durum:** son başarı, son hata ve üst üste hata sayısı panelde kartın başında görünür.

## Gizli bilgiler (sır kasası)

* Panelde girilen parola/anahtar **tarayıcıda** botun açık anahtarıyla şifrelenir
  (`kb1`: P-256 ECDH + HKDF-SHA256 + AES-256-GCM). Panel sunucusu ve veritabanı düz
  hâlini hiç görmez; panel bir daha gösteremez, yalnız `••••ab12` gibi bir ipucu.
* Çözen tek yer haber botu: özel anahtar yalnız botun ortamında (`KB_KASA_ANAHTARI`).
* **Sır adrese bağlı.** Şifrenin doğrulama verisinde sağlayıcı, alan ve **alan adı**
  var. Paneli ele geçiren biri adresi kendi sunucusuna çevirse bile bot sırrı çözemez,
  oraya göndermez. Adres başka alana geçince veritabanı sırları siler; panel önceden
  uyarır. Aynı alanda yol değişikliği sırrı etkilemez.
* Ayara parola yazılamaz: adı `parola`, `token`, `api_key`, `anahtar`… olan ayar
  alanları veritabanında reddedilir.
* Kurulum ve anahtar değiştirme: [../../DOKPLOY.md](../../DOKPLOY.md) › *Sır kasası*.

## Bağlantıyı sına

Panel isteği kuyruğa yazar; bot (kiralamayı tutan kopya) 4 sn içinde alır, **kendi
çıkış IP'siyle** dener, sonucu yazar; panel bekler (en fazla 75 sn). Sınama kayıtlı
ayarlarla yapılır: taslak varken düğme kapalı. Aynı sağlayıcıda süren bir sınama varken
yenisi açılmaz (sürenin sonucu beklenir); toplamda dakikada en fazla 20 istek.

## İHA ve ortam değişkenleri

İHA'nın üç bilgisi panelde tamsa panel kullanılır. Değilse ve botun ortamında
`IHA_USER_CODE`, `IHA_USER_NAME`, `IHA_USER_PASSWORD` doluysa onlar, **yalnız**
`IHA_RSS_URL` adresine gönderilerek kullanılır. İHA panelde **kapalıysa** ortam dolu
olsa da İHA çekilmez. Veritabanı 29b değilse bot eskisi gibi yalnız ortamla çalışır.

## Yeni sağlayıcı türü eklemek (geliştirici)

1. `kurulum.sql`: yeni YAMA bloğunda `saglayicilar_tip_tur` kısıtına tipi ekle,
   tohum satırını yaz. Adresi sabitse `kb_saglayici_alan_adi`'na da ekle.
2. `haber-bot/src/kasa/kasa.ts` › `sirAlanAdi`: **SQL ile aynı kural** (sabit alan adı ya da
   öntanımlı adres). Dosyayı panele birebir kopyala (`kuzeybati-admin/src/lib/kasa.ts`).
3. Bot: `src/saglayici/haber/` ya da `piyasa/` altında `HaberSaglayici` /
   `PiyasaSaglayici` uygula (`eksik()`, `sina()`, veri yöntemleri), `kayit.ts` ya da
   `piyasa/dongu.ts` fabrikasına ekle. Ağ yalnız `guvenliAdres` / `jsonGetir` ile.
4. Panel: `kuzeybati-admin/src/lib/saglayici-sema.ts` › `SEMA[tip]` (ayarlar, sırlar).
5. Sınav: botta ağsız sahte `fetch` ile; veritabanında YAMA 276 denetiminin sonuna.
