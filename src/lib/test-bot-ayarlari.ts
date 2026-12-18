/* 31: haber botunun genel ayarları — sınırlar (veritabanı kurallarıyla aynı), yama ve devre kesici */
import { botAyarHatalari, botYamasi, duraklatildiMi, baytYap, mbYap, YAZILABILIR, SINIR, GORSEL_HAZIR, VIDEO_HAZIR, KALITE_BASAMAKLARI, gorselBasamagi, videoBasamagi, type BotAyari } from "./bot-ayarlari";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

const K: BotAyari = {
  is_enabled: true, paused_until: null, pause_reason: null, poll_interval_sec: 60, request_timeout_sec: 25, feed_max_retries: 3,
  feed_retry_backoff_ms: 2000, feed_user_agent: "HaberBot/1.0", ingest_enabled: true, max_items_per_run: 200, backfill_lookback_min: 180,
  media_enabled: true, media_concurrency: 4, media_max_attempts: 7, media_rate_per_sec: 2, media_download_timeout_sec: 60,
  image_enabled: true, image_format: "avif", image_quality: 52, image_fallback_webp: true, image_variants: [{ name: "thumb", w: 400 }],
  image_max_bytes: 26_214_400, image_blurhash: true, video_enabled: true, video_concurrency: 1, video_max_height: 720, video_crf_short: 26,
  video_crf_long: 28, video_preset: "veryfast", video_audio_kbps: 96, video_threads: 4, video_short_max_sec: 300, video_skip_over_sec: 1200,
  video_max_bytes: 524_288_000, alerts_enabled: true, alert_email: null, alert_min_consecutive: 3, alert_cooldown_min: 30, alert_on_recovery: true,
  alert_critical_bypass: true, alert_daily_cap: 50, watchdog_enabled: true, watchdog_stale_min: 10, storage_cleanup_enabled: true,
  storage_grace_days: 0, orphan_sweep_enabled: true, orphan_sweep_interval_hours: 24, last_run_at: null, last_success_at: null,
  consecutive_errors: 0, total_runs: 0, total_articles: 0,
};

/* 1) veritabanı kurallarıyla aynı sınırlar */
es("tur aralığı alt (chk_poll)", botAyarHatalari({ poll_interval_sec: 29 }).poll_interval_sec !== undefined, true);
es("tur aralığı 30 geçerli", botAyarHatalari({ poll_interval_sec: 30 }), {});
es("kalite 20–95 (chk_iq)", [botAyarHatalari({ image_quality: 19 }).image_quality !== undefined, botAyarHatalari({ image_quality: 95 }).image_quality], [true, undefined]);
es("çözünürlük kümesi (chk_vh)", [botAyarHatalari({ video_max_height: 600 }).video_max_height !== undefined, botAyarHatalari({ video_max_height: 1080 })], [true, {}]);
es("CRF 18–35", botAyarHatalari({ video_crf_short: 36, video_crf_long: 17 }), { video_crf_short: "18 ile 35 arasında olmalı", video_crf_long: "18 ile 35 arasında olmalı" });
es("biçim", botAyarHatalari({ image_format: "png" }).image_format, "Geçersiz biçim");
es("kodlama hızı", [botAyarHatalari({ video_preset: "placebo" }).video_preset !== undefined, botAyarHatalari({ video_preset: "medium" })], [true, {}]);
es("hız ondalık olabilir", botAyarHatalari({ media_rate_per_sec: 0.5 }), {});
es("tam sayı gereken alan", botAyarHatalari({ max_items_per_run: 10.5 }).max_items_per_run, "Tam sayı olmalı");
es("sayı olmayan", botAyarHatalari({ max_items_per_run: Number.NaN }).max_items_per_run, "Sayı gir");
es("bekleme günü 0–365 (chk_grace)", [botAyarHatalari({ storage_grace_days: 366 }).storage_grace_days !== undefined, botAyarHatalari({ storage_grace_days: 0 })], [true, {}]);
es("tarama aralığı 1–720 (chk_sweep)", botAyarHatalari({ orphan_sweep_interval_hours: 0 }).orphan_sweep_interval_hours !== undefined, true);
es("uyarı e-postası", [botAyarHatalari({ alert_email: "kotu" }).alert_email !== undefined, botAyarHatalari({ alert_email: "" }), botAyarHatalari({ alert_email: "a@b.co" })], [true, {}, {}]);
es("tanıtıcı ASCII", [botAyarHatalari({ feed_user_agent: "Bot/1.0 (+https://x.com)" }), botAyarHatalari({ feed_user_agent: "Haber Botu ğ" }).feed_user_agent !== undefined, botAyarHatalari({ feed_user_agent: "  " }).feed_user_agent], [{}, true, "Boş olamaz"]);
es("kısa video < dönüştürme sınırı", botAyarHatalari({ video_short_max_sec: 1200 }, K).video_short_max_sec !== undefined, true);
es("kısa video sınırı geçerli", botAyarHatalari({ video_short_max_sec: 600 }, K), {});
es("her sınırlı alan yazılabilir", Object.keys(SINIR).every((k) => (YAZILABILIR as readonly string[]).includes(k)), true);
es("canlı durum alanları yazılamaz", ["last_run_at", "total_runs", "paused_until", "image_variants"].some((k) => (YAZILABILIR as readonly string[]).includes(k)), false);

/* 2) yama: yalnız değişenler; e-posta boşsa "" (sunucu null yazar), metin kırpılır */
es("değişmeyen gitmez", botYamasi(K, { poll_interval_sec: 60, image_format: "avif" }), {});
es("değişen gider", botYamasi(K, { poll_interval_sec: 120, image_quality: 65, video_enabled: false }), { poll_interval_sec: 120, image_quality: 65, video_enabled: false });
es("e-posta null ↔ boş aynı", botYamasi(K, { alert_email: "" }), {});
es("e-posta kırpılır", botYamasi(K, { alert_email: "  a@b.co " }), { alert_email: "a@b.co" });
es("tanıtıcı kırpılır", botYamasi(K, { feed_user_agent: " HaberBot/1.0 " }), {});
es("ondalık hız", botYamasi(K, { media_rate_per_sec: 2.0 }), {});
es("boşaltılan sayı değişiklik sayılır ve denetime takılır", botAyarHatalari(botYamasi(K, { max_items_per_run: Number.NaN })).max_items_per_run, "Sayı gir");

/* 3) devre kesici ve birimler */
es("duraklatıldı (gelecek)", duraklatildiMi({ paused_until: new Date(Date.now() + 60_000).toISOString() }), true);
es("duraklatma geçmişte", duraklatildiMi({ paused_until: new Date(Date.now() - 60_000).toISOString() }), false);
es("duraklatma yok", duraklatildiMi({ paused_until: null }), false);
es("MB ↔ bayt", [mbYap(524_288_000), baytYap(25)], [500, 26_214_400]);
/* 36: kalite basamakları (px seçimi yok) — kurulumun varsayılanı "Orta"; her hazır değer kendi basamağına döner ve sınır içinde */
es("varsayılan (52 · 720p) Orta", [gorselBasamagi(52), videoBasamagi(720)], ["orta", "orta"]);
es("eski hazırlar: 40 Düşük, 65 Orta, 80 Orijinal", [gorselBasamagi(40), gorselBasamagi(65), gorselBasamagi(80)], ["dusuk", "orta", "orijinal"]);
es("hazır → basamak", KALITE_BASAMAKLARI.map((b) => [gorselBasamagi(GORSEL_HAZIR[b.deger].image_quality), videoBasamagi(VIDEO_HAZIR[b.deger].video_max_height)]),
  KALITE_BASAMAKLARI.map((b) => [b.deger, b.deger]));
es("hazırlar sınır içinde", KALITE_BASAMAKLARI.map((b) => Object.keys(botAyarHatalari({ ...GORSEL_HAZIR[b.deger], ...VIDEO_HAZIR[b.deger] })).length), [0, 0, 0]);

console.log(`bot ayarları: ${ok} ok, ${hata} hata`);
if (hata) process.exit(1);
