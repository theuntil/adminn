# Anthropic Claude

> Kaynak: `src/ai/llm/anthropic.ts` (yama 279); kurallar Anthropic belgesinden
> (Kasım 2026: model sayfaları ve Haiku 5.5 geçiş kılavuzu) doğrulandı.

## Bağlantı

* `POST https://api.anthropic.com/v1/messages` · `x-api-key`, `anthropic-version: 2023-06-01`.
  Adres sabit: sır `api.anthropic.com`'a bağlı.
* Modeller (fiyat USD / 1M token, giriş / çıkış / önbellek): `claude-haiku-5-5`
  0.10 / 0.50 / 0.01 (100K token altı istem; üstünde 5 katı), `claude-sonnet-5-5`
  2 / 10 / 0.10, `claude-opus-5-5` 4 / 20 / 0.20. Katalogda tohumlandı; panelden değişir.

## 5.x kuralları ⚠

* **`temperature`, `top_p`, `top_k` gönderilmez:** varsayılan dışı değer 400 döner.
* **Uyarlamalı düşünme** varsayılan açık; derinlik `output_config.effort`
  (panelde "Düşünme düzeyi": düşük / orta / yüksek; öntanım düşük). Düşünme tokenları
  `max_tokens`'a dahil ve **çıktı olarak ücretlenir**: istek bütçesi
  `min(max(çıktı × 4, 8000), model tavanı)`.
* Yanıtta önce `thinking` blokları gelebilir: yalnız `type: "text"` blokları okunur.
* Asistan ön doldurma (prefill) 400; zorlanmış araç kullanımı Sonnet 5.5'te hata.
  JSON istemle isteniyor ("yalnız tek bir JSON nesnesi"), kurtarma katmanı var.
* `stop_reason: "max_tokens"` ve metin yok → "token bütçesi düşünmeye gitti";
  `stop_reason: "refusal"` → içerik reddi (işin hatası).

## Hata ayrımı

401/403, kredi bitti ("credit balance is too low"), 404 model → servis sorunu (sağlayıcı
10 dk kapalı, sıradakine geçilir, iş yanmaz). 429, 5xx, **529 aşırı yük** → geçici.

## Panel

Analiz / çeviri modeli, düşünme düzeyi, API anahtarı (`sk-ant-…`).
**Bağlantıyı sına:** `GET /v1/models`; seçili modeller listede yoksa söyler.
