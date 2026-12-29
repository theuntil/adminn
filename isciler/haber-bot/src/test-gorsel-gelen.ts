/** Bırakılan profil görselleri (77 · yama 355):  npx tsx src/test-gorsel-gelen.ts */
import sharp from "sharp";
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.LOG_LEVEL = "error";
const { gelenGorseller, profilGorseliUret } = await import("./gorsel-gelen.js");

let gecti = 0, kaldi = 0;
const dogru = (ad: string, k: boolean) => { if (k) { gecti++; console.log(`  ok   ${ad}`); } else { kaldi++; console.log(`  FAIL ${ad}`); } };
const U = "0f8fad5b-d9cb-469f-a165-70867728950e";
const jpeg = await sharp({ create: { width: 900, height: 600, channels: 3, background: { r: 90, g: 20, b: 20 } } })
  .withMetadata({ exif: { IFD0: { Make: "Telefon" } } }).jpeg().toBuffer();

const a = await profilGorseliUret(jpeg, "avatar");
const am = a && await sharp(a).metadata();
dogru("fotoğraf 512×512, üst verisiz", !!am && am.width === 512 && am.height === 512 && !am.exif);
const k = await profilGorseliUret(jpeg, "kapak");
dogru("kapak üretilir", !!k && k.length > 0);
dogru("JPEG olmayan reddedilir", await profilGorseliUret(Buffer.from("<svg/>".repeat(50)), "avatar") === null);
dogru("kesik JPEG reddedilir", await profilGorseliUret(jpeg.subarray(0, 400), "avatar") === null);

type Satir = { id: string; user_id: string; tur: string; veri: string };
const satir = (n: number, veri: Buffer, tur = "avatar"): Satir => ({ id: `00000000-0000-4000-8000-00000000000${n}`, user_id: U, tur, veri: veri.toString("base64") });
async function kos(satirlar: Satir[], o: { yazma?: boolean; bitir?: boolean; bitirHata?: boolean; alHata?: string } = {}) {
  const bitirilen: Array<Record<string, unknown>> = [], yazilan: string[] = [], silinen: string[] = [];
  const sonuc = await gelenGorseller({
    rpc: async (ad, arg) => {
      if (ad === "kb_gorsel_gelen_al") return o.alHata ? { data: null, error: { code: o.alHata, message: "x" } } : { data: satirlar, error: null };
      bitirilen.push(arg);
      if (o.bitirHata && arg.p_anahtar) return { data: null, error: { message: "bağlantı" } };
      return { data: { ok: arg.p_anahtar ? o.bitir !== false : true }, error: null };
    },
    yaz: async (x) => { if (o.yazma === false) throw new Error("depo kapalı"); yazilan.push(x); },
    sil: async (x) => { silinen.push(x); },
  });
  return { sonuc, bitirilen, yazilan, silinen };
}
const r1 = await kos([satir(1, jpeg), satir(2, jpeg, "kapak"), satir(3, Buffer.from("bozuk"))]);
dogru("ikisi yazılır ve bağlanır, bozuk olan kalıcı reddedilir", r1.sonuc.tamam === 2 && r1.sonuc.red === 1
  && r1.yazilan.length === 2 && r1.yazilan.every((x) => x.startsWith(`avatar/${U}/`) && x.endsWith(".jpg"))
  && r1.bitirilen[2]!.p_anahtar === null && r1.bitirilen[2]!.p_kalici === true && r1.silinen.length === 0);
const r2 = await kos([satir(1, jpeg)], { yazma: false });
dogru("depo kapalı: geçici hata, yeniden denenecek", r2.sonuc.bekliyor === 1 && r2.bitirilen[0]!.p_kalici === false);
const r3 = await kos([satir(1, jpeg)], { bitir: false });
dogru("profile bağlanamazsa (kapalı hesap) yazılan dosya silinir", r3.silinen[0] === r3.yazilan[0] && r3.sonuc.tamam === 0);
const r4 = await kos([satir(1, jpeg)], { bitirHata: true });
dogru("bağlama hatasında yazılan dosya silinir, sıra yeniden dener", r4.silinen[0] === r4.yazilan[0] && r4.sonuc.bekliyor === 1);
dogru("eski veritabanında sessiz", (await kos([], { alHata: "PGRST202" })).sonuc.tamam === 0);
console.log(`bırakılan görsel: ${gecti} geçti, ${kaldi} kaldı`);
process.exit(kaldi ? 1 : 0);
