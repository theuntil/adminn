/**
 * Sağlayıcı hata kodları (Faz 6 · denetim raporu Ek B).
 *
 * Her başarısızlık bir koda bağlanır; kod `saglayicilar.son_hata_kodu`ya (durum yazımında
 * `p_durum.hata_kodu`) ve sınama sonucuna (`sonuc.kod`) yazılır. Panel kodu düz Türkçe açıklar
 * (ne oldu, neden, ne yapmalı). Önce yapısal bilgiye bakılır (BotError kodu, kasa hatası, Node ağ/TLS
 * kodu); yoksa ileti metni sınıflanır. Metin kuralları panelin `lib/saglayici/hata-katalogu.ts`
 * dosyasıyla AYNI (eski kayıtlar orada da sınıflanıyor).
 */
import { BotError } from "../lib/errors.js";
import { KasaHatasi } from "../kasa/kasa.js";

export const HATA_KODLARI = [
  "ISCI_YANIT_YOK", "KASA_HAZIR_DEGIL", "SIR_COZULEMEDI", "KIMLIK_REDDEDILDI", "KOTA_ASILDI",
  "ALAN_ADI_DOGRULANMADI", "AG_ZAMAN_ASIMI", "SERTIFIKA", "ADRES_HATALI", "BICIM_UYUMSUZ", "MODEL_YOK",
  "EKSIK_BILGI", "BULUNAMADI", "SUNUCU_HATASI", "TANIMSIZ_SAGLAYICI", "BILINMEYEN",
] as const;
export type HataKodu = (typeof HATA_KODLARI)[number];

export const hataKoduMu = (k: unknown): k is HataKodu =>
  typeof k === "string" && (HATA_KODLARI as readonly string[]).includes(k);

const KURALLAR: ReadonlyArray<readonly [HataKodu, RegExp]> = [
  ["ISCI_YANIT_YOK", /botu? yanit vermiyor|botu? yanit vermedi|sinama isteğini henüz almadi|hiç nabiz yok|son nabiz/],
  ["TANIMSIZ_SAGLAYICI", /işçide tanimli değil|bilinmeyen sağlayici türü/],
  ["SIR_COZULEMEDI", /çözülemedi|çözülemiyor|şifre çözme|başka bir kasa anahtariyla|decrypt/],
  ["KASA_HAZIR_DEGIL", /kasa anahtari (yok|tanimli değil|henüz)|kasa hazir değil|kasa kurulmami/],
  ["MODEL_YOK", /model[^;]{0,60}(bulunamadi|yok\b|erişimi yok|desteklenmiyor|not found|does not exist|not available|not supported)|model_not_found|no such model|unknown model|invalid model/],
  ["ALAN_ADI_DOGRULANMADI", /alan(i|adi)[^;]{0,60}(doğrulanmami|doğrulanmadi|tanimli değil|bulunamadi|etkin değil|görünmüyor)|bu alan adinda değil|alan adini denetleyin|domain[^;]{0,40}(not found|not verified|unverified)|zone[^;]{0,30}(not found|bulunamadi)/],
  ["KIMLIK_REDDEDILDI", /\b(401|403)\b|reddedildi|reddetti|(anahtari|anahtarini|kimlik bilgilerini|parolayi) kabul etmedi|yetkilendirme|yetkisi yok|yetkin yok|yetkisiz|unauthori[sz]ed|forbidden|invalid (api )?key|incorrect api key|authentication|kimlik doğrulama|giriş başarisiz|\b535\b|invalid credentials|kullanici adi ya da parola|parola yanliş/],
  ["KOTA_ASILDI", /\b429\b|hiz sinir|rate.?limit|too many requests|kota|quota|limit aşildi|credit balance|tavan/],
  ["SERTIFIKA", /sertifika|certificate|cert_|err_tls|self.signed|\bssl\b/],
  ["ADRES_HATALI", /invalid url|err_invalid_url|geçersiz (adres|url)|adres geçerli değil|adres[^;]{0,80}biçiminde|enotfound|https:\/\/ ile başla/],
  ["AG_ZAMAN_ASIMI", /zaman aşimi|timed? ?out|etimedout|econnrefused|econnreset|ehostunreach|enetunreach|eai_again|und_err|bağlanilamadi|ulaşilamadi|erişilemedi|erişilemiyor|fetch failed|socket hang up|network|ağ hatasi|durduruldu/],
  /* 30x: çıplak "gerekli" değil — "Stalwart 1.2 ya da sonrası gerekli", "müdahale gerekli" eksik alan sayılıyordu */
  ["EKSIK_BILGI", /eksik|girilmemiş|girilmedi|seçilmemiş|tanimlanmamiş|missing|sunucusu bağli değil|(anahtar|adres|alan|adi|parola|şifre|kimli[gğ]i|bilgi|kova|kaynak|kullanici)[^;.,]{0,30} gerekli/],
  ["BULUNAMADI", /\b(404|410)\b|bulunamadi|not found|içerik yok/],
  /* yama 317: çıplak "5xx" değil — "smtp://sunucu:587" gibi bağlantı noktası 5xx sayılıyordu */
  ["SUNUCU_HATASI", /(http|durum|status|kod)\s*:?\s*5\d\d\b|\(5\d\d\)|\b5\d\d (internal|bad|service|gateway)|sunucu hatasi|server error|bad gateway|service unavailable|internal server|yanit veremedi/],
  ["BICIM_UYUMSUZ", /json|beklenmeyen yanit|unexpected token|okunamadi|boş (geldi|döndü|yanit)|yaniti boş|biçim|parse|kabul etmedi/],
];

/** Kodsuz bir ileti için sınıflama (sağlayıcıların `{ok:false, ileti}` sonuçları) */
export function iletidenKod(ileti: string | null | undefined): HataKodu {
  const m = String(ileti ?? "").toLocaleLowerCase("tr").replace(/ı/g, "i");
  if (!m.trim()) return "BILINMEYEN";
  for (const [kod, re] of KURALLAR) if (re.test(m)) return kod;
  return "BILINMEYEN";
}

const TLS_KODLARI = /^(CERT_|ERR_TLS|UNABLE_TO_|SELF_SIGNED|DEPTH_ZERO_SELF_SIGNED|ERR_SSL|HOSTNAME_MISMATCH)/;
const AG_KODLARI = new Set([
  "TIMEOUT", "ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EHOSTUNREACH", "ENETUNREACH", "EAI_AGAIN", "EPIPE",
  "ECONNABORTED", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT", "UND_ERR_SOCKET",
]);

function koddan(kod: string | null | undefined): HataKodu | null {
  if (!kod) return null;
  if (hataKoduMu(kod)) return kod;
  if (kod === "AUTH" || kod === "HTTP_401" || kod === "HTTP_403") return "KIMLIK_REDDEDILDI";
  if (kod === "HTTP_429" || kod === "QUOTA" || kod === "insufficient_quota" || kod === "rate_limit_exceeded") return "KOTA_ASILDI";
  if (kod === "HTTP_404" || kod === "HTTP_410") return "BULUNAMADI";
  /* 36: akış okuyucunun kodları (İHA düz metin hata yanıtları dahil) */
  if (kod === "PROVIDER_RATE_LIMIT") return "KOTA_ASILDI";
  if (kod === "NOT_XML" || kod === "HTML_RESPONSE" || kod === "EMPTY" || kod === "NO_ITEMS" || kod === "TOO_LARGE") return "BICIM_UYUMSUZ";
  if (/^HTTP_5\d\d$/.test(kod)) return "SUNUCU_HATASI";
  if (kod === "model_not_found") return "MODEL_YOK";
  if (kod === "ENOTFOUND" || kod === "ERR_INVALID_URL") return "ADRES_HATALI";
  if (AG_KODLARI.has(kod)) return "AG_ZAMAN_ASIMI";
  if (TLS_KODLARI.test(kod)) return "SERTIFIKA";
  return null;
}

/** Hata nesnesinden kod: yapısal bilgi önce (neden zinciri dahil), yoksa ileti metni */
export function hataKodu(err: unknown): HataKodu {
  let e: unknown = err;
  for (let i = 0; i < 4 && e; i++) {
    if (e instanceof KasaHatasi) {
      return e.kod === "ortam" || (e.kod === "anahtar_yok" && /tanımlı değil/.test(e.message))
        ? "KASA_HAZIR_DEGIL" : "SIR_COZULEMEDI";
    }
    if (e instanceof BotError) {
      const k = koddan(e.code);
      if (k) return k;
    }
    const o = e as { name?: unknown; code?: unknown; cause?: unknown };
    if (o && (o.name === "AbortError" || o.name === "TimeoutError")) return "AG_ZAMAN_ASIMI";
    if (o && typeof o.code === "string") {
      const k = koddan(o.code);
      if (k) return k;
    }
    if (e instanceof SyntaxError) return "BICIM_UYUMSUZ";
    e = o?.cause;
  }
  return iletidenKod(err instanceof Error ? err.message : String(err ?? ""));
}
