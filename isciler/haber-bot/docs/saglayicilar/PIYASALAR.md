# Piyasalar (piyasa.rovandcloud.com)

> Koddan çıkarıldı: `src/saglayici/piyasa/piyasalar.ts`, `piyasa/dongu.ts`,
> `piyasa/tipler.ts`; sitedeki eski istemci `kuzeybati-web/src/lib/piyasa/client.ts`
> (uçlar ve ayrıştırma birebir aynı tutuldu).

Sitenin bugün kullandığı piyasa sağlayıcısı: TCMB tabanlı döviz, kıymetli madenler,
kripto, altın türleri ve döviz serileri. 29b'den itibaren bu uçları **haber botu**
çağırır, sonuç `piyasa_anlik` tablosuna yazılır; site oradan okur.

## Bağlantı

* Taban: `https://piyasa.rovandcloud.com` (panelden değiştirilebilir).
* Kimlik: `x-api-key: <anahtar>` başlığı. Yönlendirme izlenmez (`redirect: error`).
* İstekler arası en az 300 ms (`piyasa:piyasalar` kısıcısı); 15 sn zaman aşımı;
  429 / 5xx'te bir kez yeniden denenir (`Retry-After`'a uyulur); 401 / 403 kalıcı.

| Uç | Veri | `piyasa_anlik.tur` | Yenileme |
|---|---|---|---|
| `GET /v1/rates` | döviz kurları | `kurlar` | 30 dk |
| `GET /v1/metals` | kıymetli madenler | `madenler` | 30 dk |
| `GET /v1/crypto` | kripto (USD + TL) | `kripto` | 60 sn |
| `GET /v1/gold` | altın türleri (çeyrek, cumhuriyet…) | `altinlar` | 30 dk |
| `GET /v1/series?codes=TP.DK.<KOD>.S.YTL&start=<YYYY-MM-DD>&frequency=1` | günlük döviz serisi (TCMB EVDS) | `seri:<KOD>` | 24 saat |

Yenileme süreleri sitenin eski önbellek süreleriyle aynı: kota kullanımı artmadı, aksine
artık okur trafiğinden bağımsız sabit sayıda istek gidiyor.

## Yanıt biçimleri (okunan alanlar; sayılar örnek)

```jsonc
// /v1/rates
{ "date": "2026-11-27", "data": [ { "code": "USD", "name": "ABD DOLARI", "unit": 1,
    "forexBuying": 42.30, "forexSelling": 42.38, "banknoteBuying": …, "banknoteSelling": …,
    "oneUnitTry": 42.38, "crossRateUsd": null, "change": { "diff": 0.06, "pct": 0.14 } } ] }
// /v1/metals
{ "data": [ { "id": "altin", "name": "Altın", "date": "…",
    "spot": { "tryPerGram": 5651.02, "tryPerKg": …, "usdPerOunce": 4150, "changePct": … },
    "noData": false } ] }
// /v1/crypto
{ "usdTry": 42.38, "usdTryDate": "…", "data": [ { "symbol": "BTC", "name": "Bitcoin",
    "usd": 96500, "try": 4089727.7, "changePct24h": -1.4, "lastUpdated": "…" } ] }
// /v1/gold   → dizi, { data: [...] } ya da { data: { ad: {...} } }; olduğu gibi saklanır
// /v1/series → { "data": [ { "Tarih": "27-11-2026", "TP_DK_USD_S_YTL": "42.38" }, … ] }
```

Seri satırında tarih alanı adında `tarih` geçen ya da `date` olan alandır
(`GG-AA-YYYY` ve `YYYY-AA-GG` okunur); değer alanı kodun noktalı ya da alt çizgili
hâli. Sıfır ve boş değerler atlanır. Seriler 14 döviz için çekilir (USD, EUR, GBP, CHF,
JPY, SAR, AUD, CAD, CNY, RUB, AZN, KWD, QAR, AED), 400 günlük.

## Panel

| Alan | Not |
|---|---|
| API adresi | boş: öntanımlı adres. Başka alana geçerse anahtar silinir. |
| API anahtarı (x-api-key) | gizli |
| Öncelik | aynı veri türünü başka bir sağlayıcı da veriyorsa küçük olan önce |

**Bağlantıyı sına:** `/v1/rates` çağrılır; kur sayısı ve tarih görünür.

## Sitedeki karşılığı

Site her türü `piyasa_anlik`'ten okur; görüntü şu yaştan eskiyse kullanılmaz:
döviz ve madenler 6 saat, kripto 30 dk, altın türleri 24 saat, seriler 72 saat.
O zaman (ve tablo hiç dolmamışsa) site, ortamında `PIYASA_API_KEY` varsa eski yoldan
doğrudan çeker; yoksa piyasa bölümü gizlenir. Görüntüler düzenli akmaya başladıktan
sonra sitedeki `PIYASA_API_KEY` kaldırılabilir.
