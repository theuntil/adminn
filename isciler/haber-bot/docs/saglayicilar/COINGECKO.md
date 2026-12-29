# CoinGecko

> Kaynak: `src/saglayici/piyasa/coingecko.ts`; uç ve başlık CoinGecko belgesinden doğrulandı.

Yalnız **kripto** (TL ve dolar). Anahtarsız da çalışır; anahtarla hız sınırı yükselir.

```
GET https://api.coingecko.com/api/v3/simple/price
    ?ids=bitcoin,ethereum,…&vs_currencies=usd,try
    &include_24hr_change=true&include_last_updated_at=true
x-cg-demo-api-key: <anahtar>        (isteğe bağlı)

{ "bitcoin": { "usd": 76975, "usd_24h_change": -1.40, "try": …,
               "try_24h_change": …, "last_updated_at": 1779092258 } }
```

* **Pro plan** (panelde *Plan: Pro*): `pro-api.coingecko.com` ve `x-cg-pro-api-key`.
  Plan değişince alan adı değiştiği için anahtar silinir, yeniden girilir.
* 14 varlık izlenir (BTC, ETH, XRP, SOL … ve USDT). Dolar/TL kuru USDT'nin TL ve dolar
  fiyatından hesaplanır.
* Aralık: anahtarla 60 sn, anahtarsız 120 sn; istekler arası en az 2 sn.

**Panel:** Plan (demo / pro), API anahtarı (isteğe bağlı, gizli), öncelik (öntanım 40).
**Bağlantıyı sına:** fiyatları bir kez çeker; varlık sayısı görünür.
