import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { imzaTuru } from "./bakim-yukleme-denetimi.js";
import { createServiceClient } from "./db/client.js";
import { log } from "./lib/logger.js";
import { nesneSil, putBuffer } from "./media/storage.js";

/**
 * BIRAKILAN PROFİL GÖRSELLERİ (77 · yama 355)
 *
 * Uygulama profil fotoğrafını önce siteye gönderir. Site eski sürümdeyse, ulaşılamıyorsa ya da isteği reddederse
 * görsel veritabanına bırakılır (`profil_gorseli_birak`: kimliği veritabanı doğrular). Bu iş üç saniyede bir:
 *   • sıradaki görselleri alır (aynı görseli iki bot almaz),
 *   • JPEG imzasını ve çözülebilirliğini denetler, görseli baştan üretir (yön uygulanır, üst veri — konum, cihaz — atılır),
 *   • `avatar/<uid>/` altına yazar ve profile bağlar; bağlanamazsa yazdığı dosyayı siler.
 * Depo yanıt vermezse beş kez denenir. Bozuk görsel kalıcı olarak reddedilir. Veritabanı eskiyse sessizce geçer.
 */
export interface GelenBagi {
  rpc: (ad: string, arg: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message: string } | null }>;
  yaz: (anahtar: string, govde: Buffer) => Promise<void>;
  sil: (anahtar: string) => Promise<void>;
}

const OLCU = { avatar: [512, 512], kapak: [1600, 533] } as const;
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Görseli baştan üretir; görsel değilse ya da çözülemiyorsa null */
export async function profilGorseliUret(ham: Buffer, tur: "avatar" | "kapak"): Promise<Buffer | null> {
  if (imzaTuru(ham) !== "jpeg") return null;
  const [en, boy] = OLCU[tur];
  try {
    return await sharp(ham, { failOn: "error", limitInputPixels: 40_000_000 }).rotate()
      .resize(en, boy, { fit: "cover", withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  } catch {
    return null;
  }
}

function gercekBag(): GelenBagi {
  const sb = createServiceClient();
  return {
    rpc: async (ad, arg) => {
      const { data, error } = await sb.rpc(ad, arg);
      return { data, error: error ? { code: error.code, message: error.message } : null };
    },
    yaz: async (anahtar, govde) => { await putBuffer(anahtar, govde, "jpg"); },
    sil: nesneSil,
  };
}

let bag: GelenBagi | null = null;

export async function gelenGorseller(b: GelenBagi = (bag ??= gercekBag())): Promise<{ tamam: number; red: number; bekliyor: number }> {
  const sayi = { tamam: 0, red: 0, bekliyor: 0 };
  const al = await b.rpc("kb_gorsel_gelen_al", { p_sinir: 4 });
  if (al.error) {
    if (al.error.code !== "PGRST202" && al.error.code !== "42883") log.warn("Bırakılan görseller okunamadı", { hata: al.error.message });
    return sayi;
  }
  for (const s of (Array.isArray(al.data) ? al.data : []) as Array<Record<string, unknown>>) {
    const id = String(s.id ?? "");
    const uid = String(s.user_id ?? "");
    const tur = s.tur === "kapak" ? "kapak" as const : "avatar" as const;
    if (!KIMLIK.test(id) || !KIMLIK.test(uid)) continue;
    const bitir = async (anahtar: string | null, sebep: string | null, kalici: boolean) => {
      const r = await b.rpc("kb_gorsel_gelen_bitir", { p_id: id, p_anahtar: anahtar, p_sebep: sebep, p_kalici: kalici });
      if (r.error) throw new Error(r.error.message);
      return (r.data as { ok?: boolean } | null)?.ok === true;
    };
    let yazilan: string | null = null;
    try {
      const govde = await profilGorseliUret(Buffer.from(String(s.veri ?? ""), "base64"), tur);
      if (!govde) {
        await bitir(null, "gorsel", true);
        sayi.red++;
        continue;
      }
      const anahtar = `avatar/${uid}/${Date.now().toString(36)}-${randomUUID().slice(0, 8)}-${tur}.jpg`;
      await b.yaz(anahtar, govde);
      yazilan = anahtar;
      if (await bitir(anahtar, null, true)) {
        yazilan = null;
        sayi.tamam++;
      } else {
        sayi.red++;
      }
    } catch (e) {
      sayi.bekliyor++;
      log.warn("Bırakılan görsel işlenemedi; yeniden denenecek", { hata: e instanceof Error ? e.message : String(e) });
      if (!yazilan) await bitir(null, "depo", false).catch(() => undefined);
    }
    /* profile bağlanamayan dosya depoda kalmasın */
    if (yazilan) await b.sil(yazilan).catch(() => undefined);
  }
  if (sayi.tamam || sayi.red) log.info("Bırakılan profil görselleri işlendi", sayi);
  return sayi;
}
