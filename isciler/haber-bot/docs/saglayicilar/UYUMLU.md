# OpenAI uyumlu servisler

> Kaynak: `src/ai/llm/openai.ts` (`tip: uyumlu`, yama 279).

OpenAI'nin sohbet API'siyle (`POST {taban}/chat/completions`, `Bearer` anahtar) konuşan her
servis panelden eklenebilir (en çok 20). Hazır ayarlar (taban adres + örnek model):

| Servis | Taban adres |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` |
| xAI | `https://api.x.ai/v1` |
| Together | `https://api.together.xyz/v1` |

## Kurallar

* Adres yalnız `https`, içinde kullanıcı adı/parola olmaz; istekten önce DNS çözülür ve
  **özel ağ adresi reddedilir** (yerel model sunucuları doğrudan kullanılamaz).
  Yönlendirme izlenmez. Sır adresin alan adına bağlı: adres başka alana geçerse silinir.
* İstek: sıcaklık + `max_tokens` (uyumlu servislerin çoğu bunu bekler).
* **JSON modu** öntanımlı açık. Servis `response_format`'ı tanımazsa (400) işçi bir kez
  onsuz dener; kurtarma katmanı kod bloğunu ve açıklamayı ayıklar. Panelde kapatılabilir.
* **Fiyat:** katalogda fiyatı olmayan modelin harcaması sıfır sayılır ve günlük bütçe onu
  sınırlayamaz. Eklerken fiyatı da girin (Yapay zekâ › Genel ve ayarlar › Model).

**Bağlantıyı sına:** `GET {taban}/models`; uç yoksa (404/405) seçili modelle küçük bir
çağrı (`{"ok": true}`).
