/**
 * Panelden yazılan postanın ekleri (yama 281: kuzeybati-mail'den taşındı).
 *
 * Ekler panelden R2'ye `mail/` altına yükleniyor; burada aynı bucket'tan
 * (botun medya bucket'ı, haber-medya) okunup postaya iliştiriliyor.
 * ⚠ Anahtar yalnız `mail/` altında olabilir: iş yükünü değiştiren biri
 *   bucket'taki başka bir dosyayı postaya ekletemesin.
 */
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { kova, s3 } from "../media/storage.js";
import type { Ek } from "./ileti.js";

interface EkTanim {
  key?: unknown;
  name?: unknown;
  type?: unknown;
}

/** Sağlayıcıların çoğu 25 MB'ı reddediyor; güvenli tavan */
export const EK_TOPLAM_LIMIT = 24 * 1024 * 1024;

export class EkHatasi extends Error {
  constructor(m: string) { super(m); this.name = "EkHatasi"; }
}

async function govdeyiOku(body: unknown, kalan: number): Promise<Buffer> {
  const parcalar: Buffer[] = [];
  let boyut = 0;
  for await (const p of body as AsyncIterable<Uint8Array>) {
    boyut += p.byteLength;
    if (boyut > kalan) {
      (body as { destroy?: () => void }).destroy?.();
      throw new EkHatasi(`Ek toplamı sınırı aştı — en çok ${Math.round(EK_TOPLAM_LIMIT / 1048576)} MB`);
    }
    parcalar.push(Buffer.from(p));
  }
  return Buffer.concat(parcalar);
}

export function ekAnahtariGecerli(anahtar: string): boolean {
  return /^mail\/[A-Za-z0-9._/-]{3,200}$/.test(anahtar) && !anahtar.includes("..");
}

export type EkOkuyucu = (anahtar: string) => Promise<{ govde: unknown; boyut: number; tur?: string }>;

const r2Okuyucu: EkOkuyucu = async (anahtar) => {
  const res = await s3().send(new GetObjectCommand({ Bucket: kova(), Key: anahtar }));
  return { govde: res.Body, boyut: Number(res.ContentLength ?? 0), tur: res.ContentType };
};

export async function ekleriIndir(ham: unknown, oku: EkOkuyucu = r2Okuyucu): Promise<Ek[]> {
  if (!Array.isArray(ham) || ham.length === 0) return [];
  if (ham.length > 20) throw new EkHatasi("En çok 20 ek");
  const cikti: Ek[] = [];
  let toplam = 0;
  for (const e of ham as EkTanim[]) {
    const anahtar = String(e?.key ?? "");
    if (!ekAnahtariGecerli(anahtar)) throw new EkHatasi(`Geçersiz ek anahtarı: ${anahtar.slice(0, 60)}`);
    const r = await oku(anahtar);
    if (r.boyut > 0 && toplam + r.boyut > EK_TOPLAM_LIMIT) {
      throw new EkHatasi(`Ek toplamı ${Math.round((toplam + r.boyut) / 1048576)} MB — sağlayıcı sınırı aşıldı`);
    }
    const icerik = await govdeyiOku(r.govde, EK_TOPLAM_LIMIT - toplam);
    toplam += icerik.length;
    const ad = typeof e.name === "string" && e.name.trim() ? e.name.trim().slice(0, 200) : anahtar.split("/").pop() ?? "dosya";
    cikti.push({
      dosyaAdi: ad.replace(/[\r\n"]/g, ""),
      icerik,
      tur: typeof e.type === "string" && /^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : r.tur ?? "application/octet-stream",
    });
  }
  return cikti;
}
