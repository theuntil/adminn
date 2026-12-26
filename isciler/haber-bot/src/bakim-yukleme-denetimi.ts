import { GetObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import type { Metadata } from "sharp";
import { createServiceClient } from "./db/client.js";
import { kova, nesneSil, putBuffer, s3 } from "./media/storage.js";
import { log } from "./lib/logger.js";

/**
 * YÜKLEME SONRASI İÇERİK DENETİMİ (32 · denetim raporu G-10)
 *
 * Okurun profil ve kapak fotoğrafı imzalı adresle doğrudan depoya gidiyor; site baytları hiç görmüyor. İmza türü
 * ve boyutu bağlıyor ama içeriği değil: "image/jpeg" diye herhangi bir bayt yüklenebilir. Fotoğraf profile
 * bağlanınca (set_avatar / set_cover) veritabanı onu `yukleme_denetimi` sırasına koyar; bu iş iki dakikada bir:
 *   • dosyayı indirir (en çok 10 MB — sitenin sınırı 5/8 MB),
 *   • görsel imzasını (JPEG, PNG, WebP, GIF, AVIF) ve çözülebilirliğini sınar,
 *   • görsel değilse dosyayı siler, profilden kaldırır  → "silindi"
 *   • içinde üst veri (EXIF: konum, cihaz; XMP; IPTC) varsa yön düzeltilip yeniden kodlanır, üst verisiz kopya
 *     aynı klasöre yazılır, profil ona geçer, eskisi silinir  → "temizlendi"
 *   • temizse dokunmaz  → "gecti"
 * Depo kapalıysa ya da dosya okunamazsa sıra bekler (5 denemeden sonra "hata"). Veritabanı eskiyse sessizce geçer.
 */
export const DENETIM_SINIRI = 10 * 1024 * 1024;

export type GorselTuru = "jpeg" | "png" | "gif" | "webp" | "avif";

const ascii = (b: Uint8Array, bas: number, son: number): string =>
  b.length >= son ? String.fromCharCode(...b.subarray(bas, son)) : "";

/** Dosyanın ilk baytlarındaki imza (uzantıya ya da beyan edilen türe bakılmaz) */
export function imzaTuru(b: Uint8Array): GorselTuru | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (ascii(b, 0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  const gif = ascii(b, 0, 6);
  if (gif === "GIF87a" || gif === "GIF89a") return "gif";
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP") return "webp";
  if (ascii(b, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(b, 8, 12))) return "avif";
  return null;
}

export type DenetimKarari =
  | { karar: "gecti"; tur: GorselTuru }
  | { karar: "temizle"; tur: GorselTuru; govde: Buffer; uzanti: "jpg" | "png" | "webp" }
  | { karar: "sil"; neden: string };

/** sharp'ın biçim adı → imza türü (AVIF, HEIF ailesinden gelir) */
const BICIM: Record<string, GorselTuru> = { jpeg: "jpeg", png: "png", gif: "gif", webp: "webp", heif: "avif" };

export async function icerikDenetle(govde: Buffer): Promise<DenetimKarari> {
  const imza = imzaTuru(govde);
  if (!imza) return { karar: "sil", neden: "Görsel imzası yok" };
  let m: Metadata;
  try {
    m = await sharp(govde, { failOn: "error", limitInputPixels: 60_000_000 }).metadata();
  } catch {
    return { karar: "sil", neden: "Görsel çözülemedi" };
  }
  if (!m.format || !m.width || !m.height || BICIM[m.format] !== imza) {
    return { karar: "sil", neden: `Görsel çözülemedi (${m.format ?? "biçim yok"})` };
  }
  try {
    /* yalnız çözülebilen ilk kare değil, bütün dosya: kesik ya da bozuk gövde de reddedilir */
    await sharp(govde, { failOn: "error", limitInputPixels: 60_000_000, animated: imza === "gif" || imza === "webp" }).raw().toBuffer();
  } catch {
    return { karar: "sil", neden: "Görsel bozuk" };
  }
  if (!m.exif && !m.xmp && !m.iptc) return { karar: "gecti", tur: imza };
  /* üst veri var: yön uygulanır, üst veri atılır (sharp öntanımda üst veri yazmaz) */
  const s = sharp(govde, { failOn: "error", limitInputPixels: 60_000_000 }).rotate();
  if (imza === "png") return { karar: "temizle", tur: imza, govde: await s.png().toBuffer(), uzanti: "png" };
  if (imza === "webp") return { karar: "temizle", tur: imza, govde: await s.webp({ quality: 88 }).toBuffer(), uzanti: "webp" };
  return { karar: "temizle", tur: imza, govde: await s.jpeg({ quality: 88, mozjpeg: true }).toBuffer(), uzanti: "jpg" };
}

/** Temiz kopyanın anahtarı: aynı klasör, adın sonuna "-t" (veritabanı yalnız aynı klasörü kabul eder) */
export function temizAnahtar(anahtar: string, uzanti: string): string {
  const bolu = anahtar.lastIndexOf("/");
  const klasor = anahtar.slice(0, bolu + 1);
  const ad = anahtar.slice(bolu + 1).replace(/\.[A-Za-z0-9]{1,5}$/, "").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80) || "gorsel";
  return `${klasor}${ad}-t.${uzanti}`;
}

export interface DenetimBagi {
  rpc: (ad: string, arg: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message: string } | null }>;
  oku: (anahtar: string) => Promise<Buffer>;
  yaz: (anahtar: string, govde: Buffer, uzanti: string) => Promise<void>;
  sil: (anahtar: string) => Promise<void>;
}

/** Dosya denetim sınırını aşıyor (okuyucu fırlatır; denetim dosyayı siler) */
export class BuyukDosyaHatasi extends Error {}

async function r2Oku(anahtar: string): Promise<Buffer> {
  const r = await s3().send(new GetObjectCommand({ Bucket: kova(), Key: anahtar }));
  if (Number(r.ContentLength ?? 0) > DENETIM_SINIRI) throw new BuyukDosyaHatasi();
  const parcalar: Buffer[] = [];
  let boyut = 0;
  for await (const p of r.Body as AsyncIterable<Uint8Array>) {
    boyut += p.byteLength;
    if (boyut > DENETIM_SINIRI) throw new BuyukDosyaHatasi();
    parcalar.push(Buffer.from(p));
  }
  return Buffer.concat(parcalar);
}

function gercekBag(): DenetimBagi {
  const sb = createServiceClient();
  return {
    rpc: async (ad, arg) => {
      const { data, error } = await sb.rpc(ad, arg);
      return { data, error: error ? { code: error.code, message: error.message } : null };
    },
    oku: r2Oku,
    yaz: async (anahtar, govde, uzanti) => { await putBuffer(anahtar, govde, uzanti); },
    sil: nesneSil,
  };
}

const bulunamadi = (e: unknown): boolean => {
  const o = e as { name?: string; $metadata?: { httpStatusCode?: number } } | null;
  return o?.name === "NoSuchKey" || o?.name === "NotFound" || o?.$metadata?.httpStatusCode === 404;
};

/** Sıradaki dosyaları denetler; dönen sayılar günlüğe yazılır */
export async function yuklemeDenetimi(bag: DenetimBagi = gercekBag(), adet = 20):
  Promise<{ gecti: number; temizlendi: number; silindi: number; bekliyor: number }> {
  const sayi = { gecti: 0, temizlendi: 0, silindi: 0, bekliyor: 0 };
  const al = await bag.rpc("bot_yukleme_denetim_al", { p_adet: adet });
  if (al.error) {
    if (al.error.code !== "PGRST202" && al.error.code !== "42883") log.warn("Yükleme denetimi sırası alınamadı", { hata: al.error.message });
    return sayi;
  }
  const satirlar = (Array.isArray(al.data) ? al.data : []) as Array<{ anahtar?: unknown; tur?: unknown }>;
  for (const s of satirlar) {
    const anahtar = typeof s.anahtar === "string" ? s.anahtar : "";
    if (!/^avatar\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{3,}$/.test(anahtar)) continue;
    try {
      await birDosya(bag, anahtar, sayi);
    } catch (e) {
      /* depo ya da veritabanı o an yanıt vermedi: sıra 10 dk sonra yeniden dener (5 denemede "hata") */
      sayi.bekliyor++;
      log.warn("Yükleme denetimi bir dosyada yarım kaldı", { anahtar, hata: e instanceof Error ? e.message : String(e) });
    }
  }
  if (sayi.silindi || sayi.temizlendi) log.info("Yükleme denetimi", sayi);
  return sayi;
}

async function birDosya(bag: DenetimBagi, anahtar: string,
  sayi: { gecti: number; temizlendi: number; silindi: number; bekliyor: number }): Promise<void> {
  const sonuc = async (durum: string, neden: string | null, yeni: string | null = null) =>
    bag.rpc("bot_yukleme_denetim_sonuc", { p_anahtar: anahtar, p_durum: durum, p_sonuc: neden, p_yeni: yeni });
  let govde: Buffer;
  try {
    govde = await bag.oku(anahtar);
  } catch (e) {
    if (e instanceof BuyukDosyaHatasi) {
      await bag.sil(anahtar).catch(() => undefined);
      await sonuc("silindi", "Dosya sınırdan büyük");
      sayi.silindi++;
      log.warn("Yüklenen dosya silindi", { anahtar, neden: "Dosya sınırdan büyük" });
    } else if (bulunamadi(e)) {
      await sonuc("gecti", "Dosya yok (kullanıcı değiştirmiş)");
    } else {
      sayi.bekliyor++;    // depo erişilemedi: sıra 10 dk sonra yeniden dener
    }
    return;
  }
  const k = await icerikDenetle(govde);
  if (k.karar === "gecti") {
    await sonuc("gecti", null);
    sayi.gecti++;
  } else if (k.karar === "sil") {
    await bag.sil(anahtar);
    await sonuc("silindi", k.neden);
    sayi.silindi++;
    log.warn("Yüklenen dosya silindi", { anahtar, neden: k.neden });
  } else {
    const yeni = temizAnahtar(anahtar, k.uzanti);
    await bag.yaz(yeni, k.govde, k.uzanti);
    const r = await sonuc("temizlendi", "Üst veri atıldı", yeni);
    if (r.error) {
      await bag.sil(yeni).catch(() => undefined);
      sayi.bekliyor++;
      return;
    }
    /* profil yeni kopyaya geçtiyse eski dosya silinir; geçmediyse (kullanıcı bu arada değiştirdi) yeni kopya silinir */
    const profil = (r.data as { profil?: unknown } | null)?.profil === true;
    await bag.sil(profil ? anahtar : yeni).catch(() => undefined);
    sayi.temizlendi++;
  }
}
