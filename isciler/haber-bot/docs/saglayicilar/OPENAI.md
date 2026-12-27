# OpenAI

> Kaynak: `src/ai/llm/openai.ts` (yama 279). Eski `kuzeybat-ai` istemcisinin kuralları
> (akıl yürütme modelleri, JSON kurtarma, hata ayrımı) aynen taşındı; SDK yerine `fetch`.

## Bağlantı

* `POST https://api.openai.com/v1/chat/completions` · `Authorization: Bearer <anahtar>`
  (isteğe bağlı `OpenAI-Organization`). Adres sabit: sır `api.openai.com`'a bağlı.
* JSON modu: `response_format: {"type": "json_object"}`; model yine kod bloğu sararsa
  kurtarma katmanı ilk `{` … son `}` arasını alır.
* **Akıl yürütme modelleri** (`gpt-5…`, `o1…o9`): `temperature` gönderilmez,
  `max_completion_tokens = min(max(çıktı, 4000) × 2, model tavanı)`. Diğer modellerde
  sıcaklık + `max_completion_tokens`.
* Yönlendirme izlenmez; adres DNS ile denetlenir (özel ağa istek yok); zaman aşımı panelde
  (Yapay zekâ › Ayarlar › Performans).

## Hata ayrımı

| Yanıt | Sınıf | Sonuç |
|---|---|---|
| 401 / 403 | servis sorunu | iş yanmaz; sağlayıcı 10 dk kapalı, sıradakine geçilir |
| 429 + `insufficient_quota` / faturalama | servis sorunu (kota) | aynı |
| 429 hız sınırı, 5xx, ağ | geçici | sıradakine geçilir; üst üste 3'te 2 dk kapalı |
| 404 / `model_not_found` | servis sorunu | panelde model düzeltilmeli |
| 400 içerik politikası, `finish_reason: content_filter` | işin hatası | kalıcı (blocked) |
| `finish_reason: length` | işin hatası | "token bütçesi" iletisi; çıktı sınırını artırın |
| bozuk / boş JSON | işin hatası | iş kendi deneme hakkıyla döner |

## Panel (Sağlayıcılar › Yapay zekâ › OpenAI)

| Alan | Not |
|---|---|
| Analiz modeli / Çeviri modeli | katalogdan öneri (Yapay zekâ › Genel ve ayarlar › Model); çeviri boşsa analiz modeli |
| Organizasyon | isteğe bağlı `org-…` |
| API anahtarı | `sk-…`, tarayıcıda şifrelenir |

**Bağlantıyı sına:** `GET /v1/models`; seçili modeller hesapta yoksa söyler.

**Eski anahtar:** 29c öncesi anahtar `ai_gizli`'de düz metin duruyordu. haber-bot kasa
hazır olunca onu şifreleyip buraya yazar, çözerek doğrular, sonra düz metni siler.
Kasa yokken eski anahtarla çalışmaya devam eder (panelde "Çalışıyor · eski anahtarla").
