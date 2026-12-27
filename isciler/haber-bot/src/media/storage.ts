import { randomUUID } from "node:crypto";
import { createReadStream, statSync } from "node:fs";
import { S3Client, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand,
         GetObjectCommand, ListObjectsV2Command, GetBucketCorsCommand, PutBucketCorsCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload } from "@aws-sdk/lib-storage";
import { log } from "../lib/logger.js";
import { BotError } from "../lib/errors.js";
import { mapLimit } from "../lib/rate-limit.js";
import { cdnKok, r2Coz, type R2Bilgi } from "../altyapi/anahtarlar.js";
import { hataKodu, type HataKodu } from "../saglayici/hata-kodu.js";

/**
 * Cloudflare R2 — S3 uyumlu.
 *
 * R2 NOTLARI:
 *  - region "auto" olmalı; "eeur" yazarsan SDK imza hatası verir
 *  - ContentType AÇIKÇA verilmeli; R2 tahmin etmez, boş bırakılırsa
 *    tarayıcı görseli indirmeye çalışır
 *  - checksum davranışı S3'ten biraz farklı → SDK v3.700+ gerekli
 *
 * ┌─ 30m: BİLGİ PANELDEN, ÇALIŞIRKEN DEĞİŞEBİLİR ⚠️ ────────────┐
 * │ Hesap, kova, CDN ve anahtarlar Servisler › Altyapı ›         │
 * │ Depolama'da (kasa). İstemci, bilginin izi değişince yeniden   │
 * │ kuruluyor: panelde anahtar değiştirmek için yeniden dağıtım   │
 * │ gerekmiyor. Depolama ayarlanmamışsa işler yeniden denenecek   │
 * │ hatayla bekliyor (bot düşmüyor).                              │
 * └──────────────────────────────────────────────────────────────┘
 */
let client: { iz: string; c: S3Client } | null = null;

/**
 * ┌─ İMZALI ADRES BOŞ DOSYANIN SAĞLAMASINI TAŞIYORDU ⚠️ ─────────────┐
 * │ AWS SDK v3 (3.729+) her isteğe öntanımlı CRC32 sağlaması ekliyor; │
 * │ imzalı yükleme adresinde gövde olmadığı için sağlama BOŞ dosyanın  │
 * │ değeriydi (x-amz-checksum-crc32=AAAAAA==). Tarayıcı gerçek dosyayı │
 * │ gönderince R2 sağlama tutmadığı için yüklemeyi reddeder. Sağlama   │
 * │ yalnız işlem gerektirdiğinde hesaplanıyor (R2'nin önerdiği ayar).  │
 * └──────────────────────────────────────────────────────────────────┘
 */
export function istemciKur(b: R2Bilgi, requestTimeout = 120_000): S3Client {
  return new S3Client({
    region: b.region || "auto",
    endpoint: b.endpoint,
    credentials: { accessKeyId: b.accessKeyId, secretAccessKey: b.secretAccessKey },
    forcePathStyle: true,
    maxAttempts: 3,
    /* 34: bağlantı kurma 10 sn'de kesilir (öntanım yok: ağ koparsa istek dakikalarca asılı kalıyordu) */
    requestHandler: { requestTimeout, connectionTimeout: 10_000 },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

/** Geçerli depolama bilgisi; yoksa yeniden denenecek hata */
function bilgi(): { b: R2Bilgi; iz: string } {
  const c = r2Coz();
  if (!c.deger) {
    throw new BotError(
      c.sorun ? `Depolama kullanılamıyor: ${c.sorun}` : "Depolama ayarlanmadı (Servisler › Altyapı › Depolama)",
      { kind: "media_upload", retryable: true, context: { kaynak: c.kaynak } },
    );
  }
  return { b: c.deger, iz: c.izi };
}

export function s3(): S3Client {
  const { b, iz } = bilgi();
  if (client?.iz === iz) return client.c;
  client?.c.destroy();
  client = { iz, c: istemciKur(b) };
  return client.c;
}

/** Geçerli kova (panel ya da eski ortam) */
export function kova(): string {
  return bilgi().b.bucket;
}

/** Depolama kullanılabilir mi (sır yok) */
export function depoDurumu(): { hazir: boolean; kaynak: string; sorun: string | null; cdnBase: string; kova: string | null } {
  const c = r2Coz();
  return { hazir: c.deger !== null, kaynak: c.kaynak, sorun: c.sorun, cdnBase: cdnKok(), kova: c.deger?.bucket ?? null };
}

const CONTENT_TYPES: Record<string, string> = {
  avif: "image/avif", webp: "image/webp", jpeg: "image/jpeg", jpg: "image/jpeg",
  png: "image/png", mp4: "video/mp4", m4a: "audio/mp4", json: "application/json",
};

export function contentTypeFor(ext: string): string {
  return CONTENT_TYPES[ext.replace(/^\./, "").toLowerCase()] ?? "application/octet-stream";
}

/**
 * Depolama yolu şeması:
 *   media/{yyyy}/{mm}/{dd}/{haberKodu}/{externalKey}/{variant}.{ext}
 *
 * Tarih bazlı klasörleme: ileride "2025'i sil" gibi toplu işlem kolay olsun.
 * İçerik asla değişmediği için CDN'de 1 yıl cache güvenli.
 */
export function buildStorageKey(opts: {
  haberKodu: string;
  externalKey: string;
  publishedAt: Date | null;
}): string {
  const d = opts.publishedAt ?? new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const safe = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64);
  return `media/${yyyy}/${mm}/${dd}/${safe(opts.haberKodu)}/${safe(opts.externalKey)}`;
}

/** DB'de tam URL saklanmaz; okuma anında burada birleşir */
export function publicUrl(storageKey: string, variant: string, ext: string): string {
  return `${cdnKok()}/${storageKey}/${variant}.${ext}`;
}

export interface UploadResult { key: string; bytes: number; etag: string | null }

/** Küçük dosyalar (görsel varyantları) — bellekten tek atışta */
export async function putBuffer(
  key: string, body: Buffer, ext: string,
  meta?: Record<string, string>,
): Promise<UploadResult> {
  try {
    const res = await s3().send(new PutObjectCommand({
      Bucket: kova(),
      Key: key,
      Body: body,
      ContentType: contentTypeFor(ext),
      // Path'te içerik hiç değişmiyor → uzun cache güvenli
      CacheControl: "public, max-age=31536000, immutable",
      Metadata: meta,
    }));
    return { key, bytes: body.byteLength, etag: res.ETag ?? null };
  } catch (err) {
    throw new BotError(`R2 yükleme hatası: ${key}`, {
      kind: "media_upload", retryable: true, cause: err, context: { key },
    });
  }
}

/**
 * Büyük dosyalar (video) — DİSKTEN AKIŞ.
 *
 * KRİTİK: 82 MB'lik videoyu readFileSync ile belleğe alma. Üç video
 * paralel gelirse container OOM-kill olur. Bu botların en sık
 * öldüğü yer. Upload sınıfı 8 MB'lik parçalar halinde gönderir.
 */
export async function putFileStream(
  key: string, filePath: string, ext: string,
  meta?: Record<string, string>,
): Promise<UploadResult> {
  const size = statSync(filePath).size;
  try {
    const upload = new Upload({
      client: s3(),
      params: {
        Bucket: kova(),
        Key: key,
        Body: createReadStream(filePath),
        ContentType: contentTypeFor(ext),
        CacheControl: "public, max-age=31536000, immutable",
        Metadata: meta,
      },
      partSize: 8 * 1024 * 1024,
      queueSize: 2,       // paylaşımlı sunucu: bant genişliğini tekelleştirme
      leavePartsOnError: false,
    });

    upload.on("httpUploadProgress", (p) => {
      if (p.loaded && size > 20_000_000) {
        log.debug("Yükleme ilerleme", {
          key, percent: Math.round((p.loaded / size) * 100),
        });
      }
    });

    const res = await upload.done();
    return { key, bytes: size, etag: (res as { ETag?: string }).ETag ?? null };
  } catch (err) {
    throw new BotError(`R2 akış yükleme hatası: ${key}`, {
      kind: "media_upload", retryable: true, cause: err, context: { key, size },
    });
  }
}

export async function objectExists(key: string): Promise<boolean> {
  try {
    await s3().send(new HeadObjectCommand({ Bucket: kova(), Key: key }));
    return true;
  } catch {
    return false;
  }
}

/** Yeniden işleme öncesi eski varyantları temizle (53: tek tek silme, bkz. `nesneleriSil`) */
export async function deletePrefix(keys: string[]): Promise<number> {
  if (keys.length === 0) return 0;
  try {
    return await nesneleriSil(keys);
  } catch (err) {
    log.warn("R2 silme başarısız", { err, count: keys.length });
    return 0;
  }
}

/** Açılış kontrolü — yanlış anahtarı ilk medyada değil şimdi öğren */
export async function verifyStorage(): Promise<boolean> {
  const d = depoDurumu();
  if (!d.hazir) {
    log.warn(d.sorun
      ? `Depolama kullanılamıyor: ${d.sorun} (Servisler › Altyapı › Depolama)`
      : "Depolama henüz ayarlanmadı: medya işleri Servisler › Altyapı › Depolama girilene dek bekler");
    return false;
  }
  const probe = `_health/${Date.now()}.json`;
  try {
    await putBuffer(probe, Buffer.from(JSON.stringify({ ok: true })), "json");
    await deletePrefix([probe]);
    log.info("R2 bağlantısı doğrulandı", { bucket: d.kova, kaynak: d.kaynak });
    return true;
  } catch (err) {
    log.error("R2 doğrulaması başarısız", { err, bucket: d.kova });
    return false;
  }
}

/**
 * Verilen bilgiyle sınama (panelde "Bağlantıyı sına"; kayıt kapalıyken de):
 * küçük bir dosya yazılıp silinir. İleti sır içermez.
 */
/** R2 S3 adresinin AB (EU) karşılığı; adres varsayılan R2 adresi değilse null */
export function r2AbAdresi(endpoint: string): string | null {
  const m = /^https:\/\/([0-9a-f]{32})\.r2\.cloudflarestorage\.com\/?$/i.exec(endpoint.trim());
  return m ? `https://${m[1]!.toLowerCase()}.eu.r2.cloudflarestorage.com` : null;
}

/** R2 hatası → kısa Türkçe ipucu (sır ve uç adres içermez) */
export function depoHatasiIpucu(e: unknown): string {
  const ad = (e as { name?: string })?.name ?? "";
  const kod = (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
  return ad === "NoSuchBucket" ? "Kova bulunamadı (adı doğru mu?)"
    : ad === "InvalidAccessKeyId" || kod === 401 ? "Erişim anahtarı tanınmadı"
    : ad === "SignatureDoesNotMatch" ? "Gizli anahtar yanlış"
    : ad === "AccessDenied" || kod === 403 ? "Anahtarın bu kovaya yazma izni yok (Object Read & Write)"
    : ad === "TimeoutError" || ad === "AbortError" || ad === "RequestTimeout" ? "Depolama yanıt vermedi"
    : /ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(String((e as Error)?.message ?? "")) ? "Uç adres çözülemedi (hesap kimliği doğru mu?)"
    : /ECONNREFUSED|ECONNRESET|ETIMEDOUT|socket hang up/i.test(String((e as Error)?.message ?? "")) ? "Depolamaya bağlanılamadı (ağ)"
    : `Depolamaya yazılamadı${kod ? ` (HTTP ${kod})` : ""}`;
}

/**
 * 34: DEPOLAMA NABZI. R2 yalnız açılışta sınanıyordu; çalışırken kesilirse (anahtar ya da kova silindi, yetki
 * değişti, Cloudflare kesintisi) panel bunu ancak bir yükleme düşünce görüyordu. Bot düzenli aralıkla küçük bir
 * dosya yazıp siliyor; sonuç sağlayıcı satırına yazılıyor (son başarı/hata, ardışık hata → panel rozeti ve
 * bildirim). Depolama ayarlı değilse null (yazılacak durum yok; sihirbaz zorunlu kılıyor).
 */
export async function depoNabzi(): Promise<{ ok: boolean; ms: number; ileti: string | null; kaynak: string } | null> {
  const d = depoDurumu();
  if (!d.hazir) return null;
  const t0 = Date.now();
  const probe = `_health/nabiz-${t0.toString(36)}.txt`;
  try {
    const c = s3(), k = kova();
    await c.send(new PutObjectCommand({ Bucket: k, Key: probe, Body: "ok", ContentType: "text/plain", CacheControl: "no-store" }));
    await c.send(new DeleteObjectCommand({ Bucket: k, Key: probe }));
    return { ok: true, ms: Date.now() - t0, ileti: null, kaynak: d.kaynak };
  } catch (e) {
    return { ok: false, ms: Date.now() - t0, ileti: depoHatasiIpucu(e), kaynak: d.kaynak };
  }
}

/**
 * 75 — GENEL ADRES SINAMASI. Kovaya yazılan sınama dosyası okurun gördüğü adresten (genel adres / CDN) okunur.
 * Kova yazılabilir ama genel adres başka bir kovayı ya da hiçbir yeri göstermiyorsa yüklemeler başarılı görünür,
 * panelde ve sitede her görsel 404 verir — eskiden sınama yalnız kovaya yazıp siliyordu, bu yanlış ayar ancak
 * görseller açılmayınca anlaşılıyordu. Dosyanın içeriği rastgele: başka bir sayfanın 200 yanıtı da yakalanır.
 *   Kesin (hata):   404/410 · 200 ama başka içerik · 401/403 (Cloudflare güvenlik denetimi değilse) · 5xx ·
 *                   alan adı çözülmüyor · sertifika
 *   Belirsiz (uyarı, sınama geçer): Cloudflare'in sunucu isteğine güvenlik denetimi çıkarması (okurun tarayıcısında
 *                   açılır), zaman aşımı ya da bağlantı kopması (geçici olabilir)
 */
export type GenelAdresSonucu = { ok: true; uyari?: string } | { ok: false; ipucu: string; kod: HataKodu };

export async function genelAdresiSina(kok: string, key: string, beklenen: string, f: typeof fetch = fetch): Promise<GenelAdresSonucu> {
  const taban = kok.replace(/\/+$/, "");
  let host = taban;
  try { host = new URL(taban).host; } catch { /* adres biçimi r2Panelden'de denetlendi */ }
  let r: Response;
  try {
    r = await f(`${taban}/${key}`, {
      /* Node'un fetch'i önbelleğe almaz; ara önbellek (CDN) için no-cache */
      method: "GET", headers: { "cache-control": "no-cache" }, redirect: "follow", signal: AbortSignal.timeout(10_000),
    });
  } catch (e) {
    const kod = hataKodu(e);
    if (kod === "ADRES_HATALI") {
      return { ok: false, kod, ipucu: `Genel adres (${host}) çözülemedi: bu alan adı bulunamadı. Alan adını Cloudflare › R2 › kova › Settings › Public access'te kovaya bağlayın ya da Genel adres alanını düzeltin.` };
    }
    if (kod === "SERTIFIKA") {
      return { ok: false, kod, ipucu: `Genel adresin (${host}) sertifikası geçersiz ya da henüz hazır değil. Alan adı kovaya yeni bağlandıysa birkaç dakika sonra yeniden sınayın.` };
    }
    return { ok: true, uyari: `Genel adrese (${host}) sunucudan ulaşılamadı (zaman aşımı ya da bağlantı koptu); görsellerin açıldığını tarayıcıda denetleyin.` };
  }
  const tur = (r.headers.get("content-type") ?? "").toLowerCase();
  const govde = (await r.text().catch(() => "")).slice(0, 4000);
  const denetim = r.headers.get("cf-mitigated") === "challenge"
    || ((r.status === 403 || r.status === 503) && tur.includes("text/html") && /challenge-platform|cf-chl|just a moment/i.test(govde));
  if (denetim) {
    return { ok: true, uyari: `Cloudflare güvenlik denetimi (${host}) sunucunun isteğini durdurdu; dosya okunamadı. Görsellerin tarayıcıda açıldığını denetleyin.` };
  }
  if (r.status === 404 || r.status === 410) {
    return { ok: false, kod: "BULUNAMADI", ipucu: `Genel adres (${host}) bu kovadaki dosyayı göstermiyor (404). Cloudflare › R2 › kova › Settings › Public access'te bu alan adının bu kovaya bağlı olduğunu denetleyin; yoksa yüklenen her görsel 404 verir.` };
  }
  if (r.status === 401 || r.status === 403) {
    return { ok: false, kod: "BULUNAMADI", ipucu: `Genel adres (${host}) dosyayı göstermedi (HTTP ${r.status}): kovanın genel erişimi kapalı. Cloudflare › R2 › kova › Settings › Public access'ten özel alan adını ya da r2.dev adresini açın.` };
  }
  if (r.status >= 500) {
    return { ok: false, kod: "SUNUCU_HATASI", ipucu: `Genel adres (${host}) yanıt veremedi (HTTP ${r.status}).` };
  }
  if (!r.ok) {
    return { ok: false, kod: "BICIM_UYUMSUZ", ipucu: `Genel adres (${host}) beklenmeyen yanıt verdi (HTTP ${r.status}).` };
  }
  if (govde.trim() !== beklenen) {
    return { ok: false, kod: "BULUNAMADI", ipucu: `Genel adres (${host}) bu kovayı göstermiyor: dosya yerine başka bir içerik döndü. Genel adres alanına kovanın bağlı olduğu alan adını yazın.` };
  }
  return { ok: true };
}

export async function depoBilgiyleSina(b: R2Bilgi, abDene = true, f: typeof fetch = fetch):
  Promise<{ ok: boolean; ms: number; ipucu?: string; oneriBolge?: "eu"; kod?: HataKodu; genel?: boolean; uyari?: string }> {
  const c = istemciKur(b, 15_000);
  const t0 = Date.now();
  const probe = `_health/sinama-${Date.now().toString(36)}.txt`;
  const icerik = `kuzeybati-sinama-${randomUUID()}`;
  try {
    /* önbelleğe girmesin: genel adres (CDN) dosyayı hemen okuyor, sonra siliniyor */
    await c.send(new PutObjectCommand({ Bucket: b.bucket, Key: probe, Body: icerik, ContentType: "text/plain", CacheControl: "no-store" }));
    let genel: GenelAdresSonucu | null = null;
    try {
      if (b.cdnBase) genel = await genelAdresiSina(b.cdnBase, probe, icerik, f);
    } finally {
      await c.send(new DeleteObjectCommand({ Bucket: b.bucket, Key: probe }));
    }
    if (genel && !genel.ok) return { ok: false, ms: Date.now() - t0, ipucu: genel.ipucu, kod: genel.kod };
    return { ok: true, ms: Date.now() - t0, genel: genel !== null && !genel.uyari, ...(genel?.uyari ? { uyari: genel.uyari } : {}) };
  } catch (e) {
    const ad = (e as { name?: string })?.name ?? "";
    const kod = (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
    /*
     * 31: AB (EU) bölgesindeki kova varsayılan adreste "NoSuchBucket" verir (ad doğru olsa da). Aynı
     * anahtarla AB adresinde de denenir; orada yazılabiliyorsa panel bölgeyi "Avrupa Birliği" yapar.
     */
    const ab = ad === "NoSuchBucket" && abDene ? r2AbAdresi(b.endpoint) : null;
    if (ab) {
      const r = await depoBilgiyleSina({ ...b, endpoint: ab }, false, f);
      if (r.ok) return { ok: false, ms: Date.now() - t0, ipucu: "Kova Avrupa Birliği (EU) bölgesinde: bölgeyi Avrupa Birliği seçip yeniden bağlan", oneriBolge: "eu" };
    }
    return { ok: false, ms: Date.now() - t0, ipucu: depoHatasiIpucu(e) };
  } finally {
    c.destroy();
  }
}

/**
 * İmzalı yükleme adresi (panel ve site tarayıcıdan doğrudan R2'ye yükler).
 * Anahtar ve tür denetimi çağıranda (panelin yetki kuralları) ve köprüde.
 */
export async function imzaliYukleme(p: {
  key: string; contentType: string; bytes: number; disposition?: "attachment" | null; expiresIn?: number;
}): Promise<{ url: string; publicUrl: string; expiresIn: number }> {
  const { b } = bilgi();
  const expiresIn = Math.max(60, Math.min(900, p.expiresIn ?? 300));
  const url = await getSignedUrl(s3(), new PutObjectCommand({
    Bucket: b.bucket,
    Key: p.key,
    ContentType: p.contentType,
    /* ContentLength imzaya dahil: beyan edilenden büyük dosya yüklenemez */
    ContentLength: p.bytes,
    CacheControl: "public, max-age=31536000, immutable",
    ContentDisposition: p.disposition === "attachment" ? "attachment" : undefined,
  }), { expiresIn });
  const kok = cdnKok();
  return { url, publicUrl: kok ? `${kok}/${p.key}` : p.key, expiresIn };
}

/**
 * Tarayıcıdan doğrudan yükleme için kova CORS kuralı (panel ve site adresleri).
 * Kural kovanın ayarıdır: anahtarın "Admin Read & Write" yetkisi gerekir; yoksa
 * panel kuralı kopyalanacak biçimde gösterir.
 */
export interface CorsDurumu { ok: boolean; kaynaklar: string[]; ipucu?: string }

function corsHatasi(e: unknown): string {
  const ad = (e as { name?: string })?.name ?? "";
  const kod = (e as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
  if (ad === "AccessDenied" || kod === 403) return "Anahtarın kova ayarını değiştirme yetkisi yok (Admin Read & Write gerekir)";
  if (ad === "NoSuchBucket") return "Kova bulunamadı";
  if (ad === "TimeoutError" || ad === "AbortError") return "Depolama yanıt vermedi";
  return `Kova ayarı okunamadı${kod ? ` (HTTP ${kod})` : ""}`;
}

/**
 * 35: TARAYICI YÜKLEME İZNİ SINAMASI — anahtar yetkisi GEREKMEZ.
 * Tarayıcının PUT'tan önce yaptığı ön isteğin (OPTIONS · Origin · PUT · content-type, content-disposition) aynısını kovanın uç adresine
 * gönderir; R2 kovanın CORS kuralına göre yanıtlar. Kural silinmişse ya da adres listede yoksa izin başlığı dönmez —
 * panel "ağ hatası" yerine nedeni söyleyebilir. Önerilen "Object Read & Write" anahtar kova ayarını okuyamıyor
 * (GetBucketCors "Admin" ister); bu sınama ondan bağımsız: kuralı Cloudflare'e elle yapıştıran da doğrulayabilir.
 */
export interface CorsSinamasi { ok: boolean; sonuclar: Array<{ kaynak: string; izinli: boolean }>; ipucu?: string }

/**
 * Tarayıcının PUT'unda giden başlıklar: content-type her yüklemede; 73'ten beri belgelerde content-disposition
 * (imzaya giriyor — imzaliYukleme). Ön istek ikisini birden sorar; kural yalnız content-type'a izin veriyorsa
 * görseller yüklenir ama PDF/TXT yüklenemez — sınama bunu da yakalar.
 */
const PUT_BASLIKLARI = ["content-type", "content-disposition"] as const;

/** Ön isteğin yanıtı tarayıcının PUT'una (content-type ve content-disposition başlıklarıyla) izin veriyor mu */
export function corsYanitiIzinli(durum: number, h: { get(ad: string): string | null }, kaynak: string): boolean {
  if (durum < 200 || durum >= 300) return false;
  const izin = (h.get("access-control-allow-origin") ?? "").trim();
  if (izin !== kaynak && izin !== "*") return false;
  const yontem = (h.get("access-control-allow-methods") ?? "").toUpperCase();
  if (yontem && yontem.trim() !== "*" && !yontem.split(",").map((x) => x.trim()).includes("PUT")) return false;
  const baslik = (h.get("access-control-allow-headers") ?? "").toLowerCase();
  const izinli = baslik.split(",").map((x) => x.trim());
  if (baslik && baslik.trim() !== "*" && !PUT_BASLIKLARI.every((b) => izinli.includes(b))) return false;
  return true;
}

export async function corsSina(kaynaklar: string[], zaman = 10_000): Promise<CorsSinamasi> {
  const { b } = bilgi();
  return corsSinaAdres(`${b.endpoint.replace(/\/+$/, "")}/${encodeURIComponent(b.bucket)}/_health/cors-sinama`, kaynaklar, zaman);
}

/** Ön istekleri verilen nesne adresine gönderir (kovanın uç adresi + kova + yol; sınamada yerel sunucu) */
export async function corsSinaAdres(hedef: string, kaynaklar: string[], zaman = 10_000): Promise<CorsSinamasi> {
  const sonuclar: Array<{ kaynak: string; izinli: boolean }> = [];
  for (const kaynak of kaynaklar) {
    try {
      const r = await fetch(hedef, {
        method: "OPTIONS", redirect: "manual", signal: AbortSignal.timeout(zaman),
        headers: { Origin: kaynak, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": PUT_BASLIKLARI.join(",") },
      });
      await r.arrayBuffer().catch(() => undefined);
      sonuclar.push({ kaynak, izinli: corsYanitiIzinli(r.status, r.headers, kaynak) });
    } catch (e) {
      return { ok: false, sonuclar, ipucu: depoHatasiIpucu(e) };
    }
  }
  return { ok: true, sonuclar };
}

/**
 * 35: nabzın yükleme izni turu (saf akış; işlemler dışarıdan — sınanır). İzlenen adreslerden izni olmayan varsa ve
 * onarım serbestse kovadaki kural (okunabiliyorsa mevcut adresler korunarak) yeniden yazılır ve yeniden sınanır.
 *   eksik: null → sınanamadı (depo yanıt vermedi; hata sayılmaz)
 */
export async function corsNabzi(
  beklenen: string[],
  is: { sina(k: string[]): Promise<CorsSinamasi>; oku(): Promise<CorsDurumu>; yaz(k: string[]): Promise<CorsDurumu> },
  onarimSerbest: boolean,
): Promise<{ eksik: string[] | null; onarimDenendi: boolean; onarildi: boolean; yazilan: string[] | null }> {
  const eksikler = (s: CorsSinamasi) => (s.ok ? s.sonuclar.filter((x) => !x.izinli).map((x) => x.kaynak) : null);
  let eksik = eksikler(await is.sina(beklenen));
  if (!eksik?.length || !onarimSerbest) return { eksik, onarimDenendi: false, onarildi: false, yazilan: null };
  const m = await is.oku();
  const yazilan = [...new Set([...beklenen, ...(m.ok ? m.kaynaklar : [])])].slice(0, 20);
  const y = await is.yaz(yazilan);
  if (!y.ok) return { eksik, onarimDenendi: true, onarildi: false, yazilan: null };
  eksik = eksikler(await is.sina(beklenen)) ?? eksik;
  return { eksik, onarimDenendi: true, onarildi: !eksik.length, yazilan };
}

/**
 * 35: on dakikalık nabzın sonucu → sağlayıcı satırı (index.ts). Yazma/silme başarılıysa ve izlenecek adres varsa
 * tarayıcı yükleme izni de denetlenir; eksik adres R2 satırını hataya düşürür (EKSIK_BILGI: art arda üçte bildirim).
 * Ön istek atılamadıysa (ağ) izin hakkında karar verilmez, eski cors_eksik olduğu gibi kalır.
 */
export async function nabizDegerlendir(
  n: { ok: boolean; ms: number; ileti: string | null },
  beklenen: string[],
  is: { sina(k: string[]): Promise<CorsSinamasi>; oku(): Promise<CorsDurumu>; yaz(k: string[]): Promise<CorsDurumu> },
  onarimSerbest: boolean,
  simdi: Date = new Date(),
): Promise<{ ok: boolean; ileti: string | null; durum: Record<string, unknown>; kod: "EKSIK_BILGI" | null; onarildi: boolean; yazilan: string[] | null; yazamadi: boolean }> {
  let ok = n.ok;
  let ileti = n.ileti;
  const durum: Record<string, unknown> = { nabiz_ms: n.ms, nabiz_at: simdi.toISOString() };
  let onarildi = false;
  let yazilan: string[] | null = null;
  let yazamadi = false;
  if (n.ok && beklenen.length) {
    const c = await corsNabzi(beklenen, is, onarimSerbest);
    onarildi = c.onarildi;
    yazilan = c.yazilan;
    yazamadi = c.onarimDenendi && !c.yazilan;
    durum.cors_kaynaklar = beklenen;
    durum.cors_at = simdi.toISOString();
    if (c.eksik) durum.cors_eksik = c.eksik;
    if (c.eksik?.length) {
      ok = false;
      ileti = `Tarayıcıdan yükleme izni (CORS) eksik: ${c.eksik.join(", ")} — Ayarlar › Depolama › Ayarları düzenle › Tarayıcıdan yükleme`;
    }
  }
  return { ok, ileti, durum, kod: ok ? null : n.ok ? "EKSIK_BILGI" : null, onarildi, yazilan, yazamadi };
}

export async function corsOku(): Promise<CorsDurumu> {
  const { b } = bilgi();
  const c = istemciKur(b, 15_000);
  try {
    const r = await c.send(new GetBucketCorsCommand({ Bucket: b.bucket }));
    const kaynaklar = [...new Set((r.CORSRules ?? [])
      .filter((k) => (k.AllowedMethods ?? []).includes("PUT"))
      .flatMap((k) => k.AllowedOrigins ?? []))];
    return { ok: true, kaynaklar };
  } catch (e) {
    if ((e as { name?: string })?.name === "NoSuchCORSConfiguration") return { ok: true, kaynaklar: [] };
    return { ok: false, kaynaklar: [], ipucu: corsHatasi(e) };
  } finally {
    c.destroy();
  }
}

export async function corsYaz(kaynaklar: string[]): Promise<CorsDurumu> {
  const { b } = bilgi();
  const c = istemciKur(b, 15_000);
  try {
    await c.send(new PutBucketCorsCommand({
      Bucket: b.bucket,
      CORSConfiguration: {
        CORSRules: [{
          AllowedOrigins: kaynaklar,
          AllowedMethods: ["PUT", "GET", "HEAD"],
          AllowedHeaders: ["*"],
          ExposeHeaders: ["ETag"],
          MaxAgeSeconds: 3600,
        }],
      },
    }));
    return { ok: true, kaynaklar };
  } catch (e) {
    return { ok: false, kaynaklar, ipucu: corsHatasi(e) };
  } finally {
    c.destroy();
  }
}

/** Kısa ömürlü okuma adresi (kimlik API'si eski kipte posta eki indirirken) */
export async function imzaliOkuma(key: string, expiresIn = 120): Promise<string> {
  const { b } = bilgi();
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: b.bucket, Key: key }), { expiresIn });
}

/** Tek nesne sil (panelin yarıda kalan yüklemesi, kullanıcı silme) */
export async function nesneSil(key: string): Promise<void> {
  await s3().send(new DeleteObjectCommand({ Bucket: kova(), Key: key }));
}

/*
 * ┌─ 53 · ÇOKLU SİLME (DeleteObjects) KALKTI — DOSYALAR SİLİNMİYORDU ⚠️ ─┐
 * │ SDK çoklu silmede sağlamayı "zorunlu" sayıyor ve                    │
 * │ `requestChecksumCalculation: WHEN_REQUIRED` iken de                  │
 * │ `x-amz-sdk-checksum-algorithm: CRC32` + `x-amz-checksum-crc32`       │
 * │ gönderiyor (Content-MD5 yok; ölçüldü, test-silme.ts). R2 ve birçok   │
 * │ S3 uyumlu depo bu başlıkları reddedebiliyor: kuyruktaki her iş        │
 * │ hataya düşüyor, haber/logo/reklam dosyaları depoda kalıyordu.        │
 * │ Tek nesne silme (DeleteObject) sağlama başlığı taşımıyor; açılış     │
 * │ sınaması da zaten onu kullanıyordu. Artık her anahtar ayrı silinir   │
 * │ (8 paralel) ve SONUÇ DOĞRULANIR: nesne hâlâ duruyorsa iş başarılı    │
 * │ sayılmaz, kuyrukta yeniden denenir.                                   │
 * └──────────────────────────────────────────────────────────────────────┘
 */
const SILME_PARALEL = 8;

/** Nesne gerçekten var mı: 404 → yok, 200 → var; başka hata fırlatılır (doğrulama "yok" sanmasın) */
export async function nesneVarMi(key: string): Promise<boolean> {
  try {
    await s3().send(new HeadObjectCommand({ Bucket: kova(), Key: key }));
    return true;
  } catch (e) {
    const x = e as { name?: string; $metadata?: { httpStatusCode?: number } };
    if (x?.$metadata?.httpStatusCode === 404 || x?.name === "NotFound" || x?.name === "NoSuchKey") return false;
    throw e;
  }
}

/** Anahtarları tek tek siler; silinenleri `silinenler`e ekler. Biri silinemezse hata (yeniden denenir). */
export async function nesneleriSil(keys: readonly string[], silinenler?: string[]): Promise<number> {
  const tekil = [...new Set(keys.filter((k) => typeof k === "string" && k.length > 0))];
  if (!tekil.length) return 0;
  const sonuc = await mapLimit(tekil, SILME_PARALEL, async (Key) => {
    await s3().send(new DeleteObjectCommand({ Bucket: kova(), Key }));
    return Key;
  });
  let n = 0;
  let ilkHata: unknown = null;
  let hataSayisi = 0;
  for (const r of sonuc) {
    if (r.ok) { n++; silinenler?.push(r.value); }
    else { hataSayisi++; ilkHata ??= r.error; }
  }
  if (hataSayisi) {
    throw new BotError(`${hataSayisi}/${tekil.length} nesne silinemedi`, {
      kind: "media_upload", retryable: true, cause: ilkHata, context: { ornek: tekil[0] },
    });
  }
  return n;
}


/**
 * Bir önek altındaki TÜM nesneleri listele.
 *
 * Varyant isimlerini tahmin etmek yerine gerçekten listeliyoruz:
 * ayarlar değiştiyse eski varyantlar da (örn. 1600px "full" veya
 * kapatılmış webp fallback) yakalanır. Tahmin etseydik yetim
 * dosya kalırdı.
 */
/**
 * Anahtarları son değişiklik zamanıyla listeler.
 * Yetim taramasında yeni yüklenmiş (henüz kaydedilmemiş olabilecek)
 * dosyaları ayırmak için gerekiyor.
 */
export async function listNesneler(
  prefix: string, max = 1000,
): Promise<{ key: string; degisti: Date | null }[]> {
  const out: { key: string; degisti: Date | null }[] = [];
  let token: string | undefined;
  do {
    const res = await s3().send(new ListObjectsV2Command({
      Bucket: kova(),
      Prefix: prefix,
      ContinuationToken: token,
      MaxKeys: Math.min(1000, max - out.length),
    }));
    for (const o of res.Contents ?? []) {
      if (o.Key) out.push({ key: o.Key, degisti: o.LastModified ?? null });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token && out.length < max);
  return out;
}

/**
 * Kaldığı yerden listeleme: `sonraki` anahtarından SONRAKİ nesneler.
 *
 * ⚠ YETİM TARAMASI İÇİN. Eski tarama her gün `media/` önekini baştan
 *   50 bin nesne listeliyordu; büyük depoda hep aynı ilk 50 bine
 *   bakıp yeni klasörlere hiç ulaşamıyordu. İmleç veritabanında
 *   (`depo_tarama`) tutuluyor; her çalışma kaldığı yerden sürüyor.
 * ⚠ `bitti`: önekin sonuna gelindi (tur tamam, imleç başa döner).
 */
export async function listNesnelerSayfa(
  prefix: string, sonraki: string | undefined, max = 20_000,
): Promise<{ nesneler: { key: string; degisti: Date | null }[]; sonAnahtar: string | null; bitti: boolean }> {
  const nesneler: { key: string; degisti: Date | null }[] = [];
  let token: string | undefined;
  let bitti = false;
  do {
    const res = await s3().send(new ListObjectsV2Command({
      Bucket: kova(),
      Prefix: prefix,
      ContinuationToken: token,
      StartAfter: token ? undefined : (sonraki || undefined),
      MaxKeys: Math.min(1000, max - nesneler.length),
    }));
    for (const o of res.Contents ?? []) {
      if (o.Key) nesneler.push({ key: o.Key, degisti: o.LastModified ?? null });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
    if (!res.IsTruncated) bitti = true;
  } while (token && nesneler.length < max);
  return { nesneler, sonAnahtar: nesneler.at(-1)?.key ?? null, bitti };
}

export async function listKeys(prefix: string, max = 1000): Promise<string[]> {
  const keys: string[] = [];
  let token: string | undefined;

  do {
    const res = await s3().send(new ListObjectsV2Command({
      Bucket: kova(),
      Prefix: prefix,
      ContinuationToken: token,
      MaxKeys: Math.min(1000, max - keys.length),
    }));
    for (const o of res.Contents ?? []) if (o.Key) keys.push(o.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token && keys.length < max);

  return keys;
}

/**
 * Bir anahtarı ya da önek altındaki her şeyi sil.
 *
 * ┌─ AVATAR VE EDİTÖR DOSYALARI HİÇ SİLİNMİYORDU ⚠️ ──────────┐
 * │ Bu fonksiyon yalnızca `media/` altını kabul ediyordu; her │
 * │ şeyi bir KLASÖR sayıp altını listeliyordu.                 │
 * │                                                              │
 * │ Ama iki farklı düzen var:                                   │
 * │   media/…/KOD/ANAHTAR/  → klasör (bot çıktısı, varyantlar) │
 * │   avatar/uid/a.jpg      → TEK DOSYA                        │
 * │   editor/uid/k.jpg      → TEK DOSYA                        │
 * │                                                              │
 * │ Silme kuyruğuna giren avatar ve editör anahtarları         │
 * │ "Sadece media/ altı silinebilir" hatasıyla reddediliyor,   │
 * │ dosyalar R2'de sonsuza kadar kalıyordu.                     │
 * │                                                              │
 * │ ⚠ GÜVENLİK KORUNUYOR. Yalnızca bilinen dört önek kabul     │
 * │ ediliyor ve en az üç seviye derinlik şartı duruyor —       │
 * │ hatalı bir çağrı bucket'ın tamamını silemez.                │
 * └──────────────────────────────────────────────────────────────┘
 */
/*
 * ┌─ ÜÇ ÖNEK KUYRUĞA GİRİYOR AMA HİÇ SİLİNEMİYORDU ⚠️ ─────────┐
 * │ Liste eskiden şuydu:                                        │
 * │   ["media/", "avatar/", "editor/", "library/"]               │
 * │                                                              │
 * │ Oysa `enqueue_storage_deletion` (SQL) şu önekleri de         │
 * │ kuyruğa alıyor: `mail/`, `kapak/` — ve yama 171'den sonra   │
 * │ `reklam/`. Üçü de burada reddediliyordu, yani:               │
 * │                                                              │
 * │   · satırlar `storage_deletions` içinde başarısız birikiyor │
 * │   · `retry_failed_deletions` boşuna yeniden deniyor         │
 * │   · dosyalar R2'de sonsuza kadar kalıyor                     │
 * │                                                              │
 * │ Ölçülerek bulundu: her anahtar biçimi hem SQL kuyruğuna     │
 * │ verildi hem buradaki kurallardan geçirildi.                  │
 * └──────────────────────────────────────────────────────────────┘
 */
const SILINEBILIR_ONEK = [
  "media/", "avatar/", "editor/", "library/", "mail/", "kapak/", "reklam/",
  /* 46: reklam görselinin nötr klasörü (bakim-reklam-anahtar.ts) */
  "kg/",
  /*
   * ⚠ `news/` UNUTULMUŞTU.
   * Panelden yüklenen haber medyası `admin_medya_yolu`
   * (kurulum.sql) tarafından `news/YYYY/AA/GG/<haber-id>/...`
   * altına yazılıyor. Bu önek listede olmadığı için
   * `deleteByPrefix` her seferinde `UNSAFE_PREFIX` fırlatıyor,
   * temizlik işçisi o dosyaları HİÇ silemiyordu: haber silinse
   * bile görseller CDN'de `immutable` önbellekle kalıyor,
   * `storage_deletions` kuyruğu da kalıcı hatayla şişiyordu.
   */
  "news/",
  /*
   * ⚠ `konu/` — KONU DOSYALARI (kurulum.sql yama 242).
   *   Konu arşivi, kişi portresi ve konu kapağı bu önekte
   *   duruyor. Liste dışında kaldığı sürece `deleteByPrefix`
   *   UNSAFE_PREFIX fırlatır ve konu silinse bile görseller
   *   R2'de öksüz kalırdı — `news/` ile aynı tuzak.
   */
  "konu/",
  /*
   * ⚠ `varlik/` — ALAN GÖRSELLERİ (kurulum.sql yama 276, bölüm 11).
   *   Logo, site simgesi, uygulama görselleri, kaynak logoları, kişi
   *   fotoğrafları panelden bu öneke yükleniyor. Alan değişince ya da
   *   kayıt silinince eski dosya kuyruğa düşüyor; önek listede
   *   olmasaydı her biri UNSAFE_PREFIX ile kalıcı hataya düşerdi.
   */
  "varlik/",
];

/** Klasör düzeni yalnızca bot çıktısında var */
const KLASOR_ONEK = "media/";

/*
 * Tek dosya anahtarının son bölümü uzantılı olmalı.
 * `reklam/banner.jpg` geçer, `reklam/` ya da `reklam/altklasor`
 * geçmez — çıplak bir önekle klasörün tamamı silinemesin.
 */
const DOSYA_ADI = /\.[A-Za-z0-9]{2,5}$/;

/**
 * ⚠ `silinenler` VERİLİRSE SİLİNEN ANAHTARLAR İÇİNE EKLENİYOR:
 *   temizleyici onları CDN önbelleğinden de siliyor (bkz. cdn.ts).
 */
export async function deleteByPrefix(prefix: string, silinenler?: string[]): Promise<number> {
  const clean = prefix.replace(/^\/+|\/+$/g, "");
  const bolumler = clean.split("/");
  const sonBolum = bolumler[bolumler.length - 1] ?? "";

  /* ⚠ `.`/`..` bölümü ve ters eğik çizgi yok: depolama ucu anahtarı normalize ederse üst klasöre çıkılmasın */
  if (clean.length < 8 || bolumler.some((b) => b === "." || b === "..") || clean.includes("\\")) {
    throw new BotError(`Tehlikeli silme öneki reddedildi: "${prefix}"`, {
      kind: "media_upload", retryable: false, code: "UNSAFE_PREFIX",
    });
  }
  if (!SILINEBILIR_ONEK.some((o) => clean.startsWith(o))) {
    throw new BotError(
      `Bu önek silinemez: "${prefix}" (izinli: ${SILINEBILIR_ONEK.join(", ")})`,
      { kind: "media_upload", retryable: false, code: "UNSAFE_PREFIX" },
    );
  }

  /*
   * ⚠ DERİNLİK ŞARTI ARTIK TÜRE GÖRE.
   *
   * Eskiden koşulsuz "en az 3 bölüm" isteniyordu. O kural
   * `media/YYYY/AA/GG/{id}/` klasörleri için doğru ama
   * `library/abc-logo.png`, `kapak/abc.jpg`, `reklam/abc.jpg`
   * gibi İKİ bölümlü tek dosya anahtarlarını da reddediyordu —
   * dosyalar bu yüzden hiç silinmiyordu.
   *
   * Koruma zayıflamıyor, yalnızca doğru yere taşınıyor:
   *   · klasör silme (`media/`) → en az 5 bölüm (aşağıya bakın)
   *   · tek dosya             → en az 2 bölüm VE uzantılı ad
   *
   * Böylece `media/` ya da `reklam/` gibi çıplak bir önek yine
   * reddediliyor ve hatalı bir çağrı klasörü boşaltamıyor.
   */
  /*
   * ┌─ HABER KLASÖRÜ DE KLASÖR SAYILIYOR ⚠️ ─────────────────────┐
   * │ Haber silinince artık tek tek dosya değil, KLASÖRÜN        │
   * │ kendisi kuyruğa giriyor (kurulum.sql YAMA 271):             │
   * │     news/2026/11/18/<haber-id>/                              │
   * │ Sebebi: varyantlar kardeş dosya                              │
   * │ (`a1b2.avif` yanında `a1b2-card.webp`), yani dosya          │
   * │ anahtarını önek olarak kullanmak türevleri YAKALAMIYORDU —  │
   * │ haber silinse bile görseller R2'de kalıyordu.                │
   * │                                                               │
   * │ Buraya girmeden önce bu yol `DOSYA_ADI` sınavına takılıp    │
   * │ UNSAFE_PREFIX fırlatıyordu: son bölüm bir haber kimliği,    │
   * │ uzantısı yok.                                                 │
   * │                                                               │
   * │ ⚠ DERİNLİK ŞARTI SERT: `news/` ya da `news/2026/` gibi bir │
   * │   önek hâlâ reddediliyor. En az beş bölüm demek             │
   * │   "yıl/ay/gün/haber" demek — tek bir haberin klasörü.       │
   * └───────────────────────────────────────────────────────────────┘
   */
  const klasorSilme =
    clean.startsWith(KLASOR_ONEK) ||
    (/^(news|konu)\//.test(clean) && prefix.trimEnd().endsWith("/"));

  /*
   * ⚠ BOT KLASÖRÜ EN AZ 5 BÖLÜM (genel kontrol). Bugünkü düzen
   *   `media/YYYY/MM/DD/KOD/ANAHTAR` (6), eskisi `media/YYYY/MM/DD/<id>`
   *   (5). Eşik 3 iken kuyruğa bozuk bir `media/2026/01` anahtarı
   *   girse o ayın BÜTÜN medyası silinirdi; 5 ile en çok tek bir
   *   haberin klasörü.
   */
  if (klasorSilme) {
    const enAz = 5;
    if (bolumler.length < enAz) {
      throw new BotError(
        `Klasör silme en az ${enAz} bölüm ister: "${prefix}"`,
        { kind: "media_upload", retryable: false, code: "UNSAFE_PREFIX" },
      );
    }
  } else if (bolumler.length < 2 || !DOSYA_ADI.test(sonBolum)) {
    throw new BotError(
      `Tek dosya anahtarı uzantılı olmalı: "${prefix}"`,
      { kind: "media_upload", retryable: false, code: "UNSAFE_PREFIX" },
    );
  }

  /*
   * ⚠ TEK DOSYA MI, KLASÖR MÜ?
   *
   * `media/` altı klasör: bir haberin thumb/card/full varyantları
   * aynı klasörde. `avatar/`, `editor/` ve `library/` ise tek
   * dosya; altını listelemek boş dönerdi ve dosya hiç silinmezdi.
   *
   * ⚠ KARAR YUKARIDAKİ `klasorSilme` İLE AYNI OLMAK ZORUNDA.
   *   Burada yeniden `startsWith(KLASOR_ONEK)` yazılıydı: haber
   *   klasörü yukarıda klasör sayılıp doğrulamayı geçiyor, sonra
   *   burada TEK DOSYA sanılıp `news/.../<id>` adında var olmayan
   *   bir nesne siliniyordu — hiçbir şey silinmeden "1 dosya
   *   silindi" raporlanırdı.
   */
  /*
   * 53 · TEK DOSYA: dosyanın kendisi + altındaki varyant klasörü (bot panel yüklemesini işlediyse
   *   `<anahtar>/<thumb|card|full>.<biçim>`). Sonra DOĞRULAMA: dosya ya da varyant hâlâ duruyorsa
   *   iş başarılı sayılmaz (yeniden denenir). Eskiden çoklu silmenin yanıtındaki hatalar okunmadan
   *   "1 dosya silindi" yazılıyordu.
   */
  if (!klasorSilme) {
    const varyantlar = await listKeys(`${clean}/`, 10_000);
    const deleted = await nesneleriSil([clean, ...varyantlar], silinenler);
    if (await nesneVarMi(clean) || (await listKeys(`${clean}/`, 10)).length > 0) {
      throw new BotError(`Silindi denildi ama dosya duruyor: "${clean}"`, {
        kind: "media_upload", retryable: true, code: "SILME_DOGRULANAMADI",
      });
    }
    return deleted;
  }

  /* Klasör: listele → tek tek sil → yeniden listele (geç gelen/kalan varsa bir tur daha) → boş değilse hata */
  let deleted = 0;
  for (let tur = 0; tur < 3; tur++) {
    const keys = await listKeys(`${clean}/`, 10_000);
    if (keys.length === 0) {
      log.debug("Depolama öneki silindi", { prefix: clean, dosya: deleted });
      return deleted;
    }
    deleted += await nesneleriSil(keys, silinenler);
  }
  if ((await listKeys(`${clean}/`, 10)).length > 0) {
    throw new BotError(`Klasör boşaltılamadı: "${clean}"`, {
      kind: "media_upload", retryable: true, code: "SILME_DOGRULANAMADI",
    });
  }
  log.debug("Depolama öneki silindi", { prefix: clean, dosya: deleted });
  return deleted;
}
