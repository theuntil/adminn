/**
 * Haber botunun genel ayarları (bot_settings) — 31: panelde ilk kez düzenlenebilir.
 *
 * Sınırlar veritabanındaki CHECK kurallarıyla aynı (chk_poll, chk_iq, chk_vh …); kuralı olmayan sütunlarda
 * panel makul bir aralık uygular. Kayıt admin_update_bot(p_patch) ile (yalnız ayar.yonet; her değişiklik
 * yönetim kaydına düşer). Haber kaynağının kendi ayarı ("0 / Genel ayar" dışındaki değerler) bunun üstüne yazar.
 */

export interface BotAyari {
  is_enabled: boolean;
  paused_until: string | null;
  pause_reason: string | null;
  poll_interval_sec: number;
  request_timeout_sec: number;
  feed_max_retries: number;
  feed_retry_backoff_ms: number;
  feed_user_agent: string;
  ingest_enabled: boolean;
  max_items_per_run: number;
  backfill_lookback_min: number;
  media_enabled: boolean;
  media_concurrency: number;
  media_max_attempts: number;
  media_rate_per_sec: number;
  media_download_timeout_sec: number;
  image_enabled: boolean;
  image_format: string;
  image_quality: number;
  image_fallback_webp: boolean;
  image_variants: Array<{ name: string; w: number }>;
  image_max_bytes: number;
  image_blurhash: boolean;
  video_enabled: boolean;
  video_concurrency: number;
  video_max_height: number;
  video_crf_short: number;
  video_crf_long: number;
  video_preset: string;
  video_audio_kbps: number;
  video_threads: number;
  video_short_max_sec: number;
  video_skip_over_sec: number;
  video_max_bytes: number;
  alerts_enabled: boolean;
  alert_email: string | null;
  alert_min_consecutive: number;
  alert_cooldown_min: number;
  alert_on_recovery: boolean;
  alert_critical_bypass: boolean;
  alert_daily_cap: number;
  watchdog_enabled: boolean;
  watchdog_stale_min: number;
  storage_cleanup_enabled: boolean;
  storage_grace_days: number;
  orphan_sweep_enabled: boolean;
  orphan_sweep_interval_hours: number;
  last_run_at: string | null;
  last_success_at: string | null;
  consecutive_errors: number;
  total_runs: number;
  total_articles: number;
}

/** Panelden yazılabilen alanlar (admin_update_bot izin listesiyle aynı) */
export const YAZILABILIR = [
  "is_enabled", "poll_interval_sec", "request_timeout_sec", "feed_max_retries", "feed_retry_backoff_ms", "feed_user_agent",
  "ingest_enabled", "max_items_per_run", "backfill_lookback_min",
  "media_enabled", "media_concurrency", "media_max_attempts", "media_rate_per_sec", "media_download_timeout_sec",
  "image_enabled", "image_format", "image_quality", "image_fallback_webp", "image_max_bytes", "image_blurhash",
  "video_enabled", "video_concurrency", "video_max_height", "video_crf_short", "video_crf_long", "video_preset", "video_audio_kbps",
  "video_threads", "video_short_max_sec", "video_skip_over_sec", "video_max_bytes",
  "alerts_enabled", "alert_email", "alert_min_consecutive", "alert_cooldown_min", "alert_on_recovery", "alert_critical_bypass", "alert_daily_cap",
  "watchdog_enabled", "watchdog_stale_min",
  "storage_cleanup_enabled", "storage_grace_days", "orphan_sweep_enabled", "orphan_sweep_interval_hours",
] as const satisfies ReadonlyArray<keyof BotAyari>;
export type YazilabilirAlan = (typeof YAZILABILIR)[number];
export type BotTaslagi = Partial<Pick<BotAyari, YazilabilirAlan>>;

/** Sayı alanlarının sınırları [en az, en çok, tam sayı mı] — veritabanı kuralları ve panelin makul aralıkları */
export const SINIR: Partial<Record<YazilabilirAlan, readonly [number, number, boolean]>> = {
  poll_interval_sec: [30, 3600, true],
  request_timeout_sec: [5, 120, true],
  feed_max_retries: [0, 10, true],
  feed_retry_backoff_ms: [100, 60_000, true],
  max_items_per_run: [1, 1000, true],
  backfill_lookback_min: [0, 10_080, true],
  media_concurrency: [1, 16, true],
  media_max_attempts: [1, 20, true],
  media_rate_per_sec: [0.1, 20, false],
  media_download_timeout_sec: [10, 600, true],
  image_quality: [20, 95, true],
  image_max_bytes: [1_048_576, 209_715_200, true],
  video_concurrency: [1, 4, true],
  video_crf_short: [18, 35, true],
  video_crf_long: [18, 35, true],
  video_audio_kbps: [32, 320, true],
  video_threads: [1, 8, true],
  video_short_max_sec: [30, 3600, true],
  video_skip_over_sec: [60, 14_400, true],
  video_max_bytes: [10_485_760, 4_294_967_296, true],
  alert_min_consecutive: [1, 20, true],
  alert_cooldown_min: [1, 1440, true],
  alert_daily_cap: [1, 500, true],
  watchdog_stale_min: [2, 180, true],
  storage_grace_days: [0, 365, true],
  orphan_sweep_interval_hours: [1, 720, true],
};

export const BICIMLER = ["avif", "webp", "jpeg"] as const;
export const COZUNURLUKLER = [360, 480, 720, 1080] as const;
export const KODLAMA_HIZLARI = ["ultrafast", "superfast", "veryfast", "faster", "fast", "medium", "slow"] as const;

/** Görsel kalitesi hazır ayarları (AVIF/WebP için; JPEG'de bir üst basamak önerilir) */
export const GORSEL_KALITE = [
  { deger: 40, ad: "Küçük dosya" }, { deger: 52, ad: "Dengeli" }, { deger: 65, ad: "Yüksek" }, { deger: 80, ad: "En yüksek" },
] as const;
/** Video sıkıştırma (CRF; küçük sayı = yüksek kalite): kısa ve uzun video çifti */
export const VIDEO_KALITE = [
  { ad: "Küçük dosya", kisa: 30, uzun: 32 }, { ad: "Dengeli", kisa: 26, uzun: 28 }, { ad: "Yüksek kalite", kisa: 22, uzun: 24 },
] as const;
export const SES_KALITE = [64, 96, 128, 160] as const;
export const TUR_ARALIGI = [30, 60, 120, 300] as const;

const EPOSTA = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Taslağın denetimi: alan → ileti (boşsa geçerli). `kayitli` verilirse alanlar arası kurallar da denetlenir. */
export function botAyarHatalari(t: BotTaslagi, kayitli?: BotAyari): Partial<Record<YazilabilirAlan, string>> {
  const h: Partial<Record<YazilabilirAlan, string>> = {};
  for (const [k, s] of Object.entries(SINIR) as Array<[YazilabilirAlan, readonly [number, number, boolean]]>) {
    if (!(k in t)) continue;
    const v = (t as Record<string, unknown>)[k];
    if (typeof v !== "number" || !Number.isFinite(v)) { h[k] = "Sayı gir"; continue; }
    if (s[2] && !Number.isInteger(v)) { h[k] = "Tam sayı olmalı"; continue; }
    if (v < s[0] || v > s[1]) h[k] = `${s[0].toLocaleString("tr-TR")} ile ${s[1].toLocaleString("tr-TR")} arasında olmalı`;
  }
  if (t.image_format !== undefined && !(BICIMLER as readonly string[]).includes(t.image_format)) h.image_format = "Geçersiz biçim";
  if (t.video_max_height !== undefined && !(COZUNURLUKLER as readonly number[]).includes(t.video_max_height)) h.video_max_height = "360, 480, 720 ya da 1080";
  if (t.video_preset !== undefined && !(KODLAMA_HIZLARI as readonly string[]).includes(t.video_preset)) h.video_preset = "Geçersiz kodlama hızı";
  if (t.feed_user_agent !== undefined) {
    const u = t.feed_user_agent.trim();
    if (!u) h.feed_user_agent = "Boş olamaz";
    else if (u.length > 200 || !/^[\x20-\x7E]+$/.test(u)) h.feed_user_agent = "En çok 200 karakter; Türkçe harf ve satır sonu olmadan";
  }
  if (t.alert_email !== undefined && t.alert_email !== null && t.alert_email.trim() !== "" && !EPOSTA.test(t.alert_email.trim())) {
    h.alert_email = "Geçerli bir e-posta adresi gir";
  }
  if (kayitli && !h.video_short_max_sec && !h.video_skip_over_sec) {
    const kisa = t.video_short_max_sec ?? kayitli.video_short_max_sec, uzun = t.video_skip_over_sec ?? kayitli.video_skip_over_sec;
    if (kisa >= uzun) h[t.video_short_max_sec !== undefined ? "video_short_max_sec" : "video_skip_over_sec"] = "Kısa video sınırı, dönüştürme sınırından küçük olmalı";
  }
  return h;
}

/** Kayıtlı satırla taslağın farkı (yalnız değişen alanlar; admin_update_bot'a gidecek yama) */
export function botYamasi(kayitli: BotAyari, t: BotTaslagi): BotTaslagi {
  const y: Record<string, unknown> = {};
  for (const k of YAZILABILIR) {
    if (!(k in t)) continue;
    let v = (t as Record<string, unknown>)[k];
    if (k === "feed_user_agent" && typeof v === "string") v = v.trim();
    if (k === "alert_email") v = typeof v === "string" ? v.trim() : "";
    const once = k === "alert_email" ? (kayitli.alert_email ?? "") : (kayitli as unknown as Record<string, unknown>)[k];
    /* boşaltılan sayı alanı (NaN) değişiklik sayılır: denetim "Sayı gir" der, kaydedilmez */
    if (typeof once === "number" && typeof v === "number" ? Number.isNaN(v) || Math.abs(once - v) > 1e-9 : once !== v) y[k] = v;
  }
  return y as BotTaslagi;
}

/** Devre kesici (art arda hatada bot kendini duraklatır) şu an etkin mi */
export function duraklatildiMi(a: Pick<BotAyari, "paused_until">, simdi = Date.now()): boolean {
  const t = a.paused_until ? Date.parse(a.paused_until) : NaN;
  return Number.isFinite(t) && t > simdi;
}

export const MB = 1_048_576;
export const mbYap = (bayt: number) => Math.round(bayt / MB);
export const baytYap = (mb: number) => Math.round(mb * MB);

/*
 * 36: kalite hazırları — panelde piksel, CRF ya da kodlama hızı yok; üç basamak var. Her basamak var olan
 * sütunlara yazılır (bot aynı sütunları okur), kayıtlı değer en yakın basamakta gösterilir.
 */
export type KaliteBasamagi = "orijinal" | "orta" | "dusuk";
export const KALITE_BASAMAKLARI: ReadonlyArray<{ deger: KaliteBasamagi; etiket: string }> = [
  { deger: "orijinal", etiket: "Orijinal" }, { deger: "orta", etiket: "Orta" }, { deger: "dusuk", etiket: "Düşük" },
];
export const GORSEL_HAZIR: Readonly<Record<KaliteBasamagi, Pick<BotAyari, "image_quality">>> = {
  /* orta = kurulumun varsayılanı (52): yeni sitede "Orta" seçili görünür */
  orijinal: { image_quality: 90 }, orta: { image_quality: 52 }, dusuk: { image_quality: 40 },
};
export const VIDEO_HAZIR: Readonly<Record<KaliteBasamagi, Pick<BotAyari, "video_max_height" | "video_crf_short" | "video_crf_long" | "video_audio_kbps">>> = {
  orijinal: { video_max_height: 1080, video_crf_short: 20, video_crf_long: 22, video_audio_kbps: 160 },
  orta: { video_max_height: 720, video_crf_short: 26, video_crf_long: 28, video_audio_kbps: 128 },
  dusuk: { video_max_height: 480, video_crf_short: 30, video_crf_long: 32, video_audio_kbps: 96 },
};
export function gorselBasamagi(kalite: number): KaliteBasamagi {
  return kalite >= 80 ? "orijinal" : kalite >= 50 ? "orta" : "dusuk";
}
export function videoBasamagi(yukseklik: number): KaliteBasamagi {
  return yukseklik >= 1080 ? "orijinal" : yukseklik >= 720 ? "orta" : "dusuk";
}
/** Kontrol sıklığı hazırları (sn) */
export const KONTROL_SIKLIGI = [30, 60, 120, 300, 600] as const;
