# TCMB gösterge kurları

> Kaynak: `src/saglayici/piyasa/tcmb.ts`; biçim TCMB'nin yayımladığı dosyadan doğrulandı.

Anahtarsız, resmî **yedek döviz kaynağı**. Yalnız döviz verir; madenler ve kripto başka
sağlayıcıdan gelir.

* `GET https://www.tcmb.gov.tr/kurlar/today.xml` (sabit adres; yönlendirme izlenmez).
* Günde bir yayımlanır (15.30 civarı); hafta sonu son iş gününün bülteni. Bot 30 dk'da bir
  bakar.
* ⚠ **Değişim yüzdesi yok**: TCMB bir önceki bülteni vermiyor; sitede değişim sütunu boş
  kalır.

```xml
<Tarih_Date Tarih="27.11.2026" Date="11/27/2026" Bulten_No="2026/224">
  <Currency CrossOrder="0" Kod="USD" CurrencyCode="USD">
    <Unit>1</Unit><Isim>ABD DOLARI</Isim><CurrencyName>US DOLLAR</CurrencyName>
    <ForexBuying>…</ForexBuying><ForexSelling>…</ForexSelling>
    <BanknoteBuying>…</BanknoteBuying><BanknoteSelling>…</BanknoteSelling>
    <CrossRateUSD/><CrossRateOther/>
  </Currency> …
```

Okunan: `CurrencyCode` (yoksa `Kod`), `Unit`, `Isim`, döviz/efektif alış-satış,
`CrossRateUSD`. `XDR` (SDR) atlanır. Tarih `Date` özniteliğinden (`AA/GG/YYYY`).

**Panel:** yalnız aç/kapa ve öncelik (öntanım 30: Piyasalar ve MarketCore düşerse devreye
girer). **Bağlantıyı sına:** dosyayı çeker; kur sayısı ve bülten tarihi görünür.
