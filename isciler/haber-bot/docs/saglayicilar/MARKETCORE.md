# MarketCore (kendi sunucunuz)

> Kaynak: MarketCore Belgeleri v1.1 (sizin ilettiğiniz PDF) ve
> `src/saglayici/piyasa/marketcore.ts`.

İkinci piyasa seçeneği. Döviz, madenler, kripto ve döviz serilerini verir; **altın
türleri** (çeyrek, cumhuriyet…) MarketCore'da yok: o tür Piyasalar'dan gelir, ikisi de
yoksa site gram altından hesaplar.

## Bağlantı

* Taban: panelde yazdığınız adres (`https://api.alanadiniz.com`); öntanımı yok.
* Kimlik: `Authorization: Bearer mk_live_…` (ya da `mk_test_…`). Gizli anahtardır:
  yalnız botta kullanılır, hiçbir zaman tarayıcıya gitmez.
* Yanıtlar `{ data, meta }`; zamanlar Unix **milisaniye**. 429'da `Retry-After`'a uyulur.
* İstekler arası en az 150 ms; yönlendirme izlenmez; adres özel ağa çözülüyorsa
  istek yapılmaz (anahtar gitmez).

| Uç | Kullanım | `piyasa_anlik.tur` | Yenileme |
|---|---|---|---|
| `GET /v1/me` | anahtarın projesi, yetkileri, limitleri | (sınama) | — |
| `GET /v1/rates?quote=TRY&assets=USD,EUR,…` | 21 döviz: `rate`, `changePct` | `kurlar` | 2 dk |
| `GET /v1/rates?quote=TRY&assets=GAU,XAG,XPT,XPD` | madenler (GAU zaten TL/gram; ötekiler ons → gram) | `madenler` | 2 dk |
| `GET /v1/rates?quote=TRY\|USD&assets=BTC,…` | 12 kripto, TL ve USD | `kripto` | 60 sn |
| `GET /v1/candles/<KOD>TRY?resolution=1d&from=…&limit=…` | günlük kapanışlar (İstanbul gününe göre) | `seri:<KOD>` | 6 saat |

Döviz listesi: USD, EUR, GBP, CHF, JPY, SAR, AUD, CAD, DKK, SEK, NOK, KWD, RUB, CNY, AZN,
BGN, RON, QAR, AED, IRR, PKR. Kripto: BTC, ETH, XRP, SOL, BNB, ADA, DOGE, AVAX, TRX,
DOT, LTC, LINK.

## Panel

| Alan | Not |
|---|---|
| API adresi | zorunlu. Başka alana geçerse anahtar silinir. |
| Gizli anahtar | `mk_live_…` / `mk_test_…`; anahtarın **quotes** ve **candles** yetkisi olmalı |
| Öncelik | Piyasalar 10, MarketCore 20: MarketCore'u ana yapmak için önceliğini 10'un altına alın |

**Bağlantıyı sına:** `/v1/me` çağrılır; proje adı, yetkiler, limitler ve bugünkü kullanım
görünür. `quotes` ya da `candles` yetkisi eksikse sınama başarısız sayılır.
