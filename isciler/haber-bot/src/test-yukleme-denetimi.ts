/**
 * Yükleme sonrası içerik denetimi (32 · G-10): imza, çözülebilirlik, üst veri temizliği ve sıra akışı.
 *   npx tsx src/test-yukleme-denetimi.ts
 */
import sharp from "sharp";
import type { DenetimBagi } from "./bakim-yukleme-denetimi.js";

/* modül zinciri ortam okur (veritabanı istemcisi): sahte değerler — hiçbir ağ çağrısı yapılmaz */
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.LOG_LEVEL = "error";
const { BuyukDosyaHatasi, icerikDenetle, imzaTuru, temizAnahtar, yuklemeDenetimi, DENETIM_SINIRI } = await import("./bakim-yukleme-denetimi.js");

let gecti = 0;
let kaldi = 0;
function dogru(ad: string, kosul: boolean, ek = "") {
  if (kosul) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad}${ek ? ` — ${ek}` : ""}`); }
}

const U = "0f8fad5b-d9cb-469f-a165-70867728950e";
const tuval = () => sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 30, g: 120, b: 200 } } });

async function main() {
  const jpeg = await tuval().jpeg().toBuffer();
  const png = await tuval().png().toBuffer();
  const webp = await tuval().webp().toBuffer();
  const gif = await tuval().gif().toBuffer();
  const exifli = await tuval().jpeg().withMetadata({ orientation: 6, exif: { IFD0: { Copyright: "konum-sinav", Make: "Telefon" } } }).toBuffer();

  dogru("imzalar", imzaTuru(jpeg) === "jpeg" && imzaTuru(png) === "png" && imzaTuru(webp) === "webp" && imzaTuru(gif) === "gif");
  dogru("HTML görsel değil", imzaTuru(Buffer.from("<html><script>alert(1)</script></html>")) === null);
  dogru("boş ve kısa gövde", imzaTuru(Buffer.alloc(0)) === null && imzaTuru(Buffer.from([0xff, 0xd8])) === null);

  const k1 = await icerikDenetle(jpeg);
  dogru("temiz JPEG geçer", k1.karar === "gecti" && k1.tur === "jpeg");
  const k2 = await icerikDenetle(Buffer.from("GIF89a sahte"));
  dogru("imzası tutan ama çözülemeyen dosya silinir", k2.karar === "sil");
  const kesik = jpeg.subarray(0, Math.floor(jpeg.length / 2));
  const k3 = await icerikDenetle(Buffer.from(kesik));
  dogru("kesik JPEG silinir", k3.karar === "sil", JSON.stringify(k3).slice(0, 80));
  const k4 = await icerikDenetle(Buffer.concat([Buffer.from("PK\x03\x04"), png]));
  dogru("imzasız (zip başlıklı) dosya silinir", k4.karar === "sil");

  const k5 = await icerikDenetle(exifli);
  const m5 = k5.karar === "temizle" ? await sharp(k5.govde).metadata() : null;
  dogru("EXIF'li JPEG temizlenir: üst veri yok, yön uygulandı", k5.karar === "temizle" && k5.uzanti === "jpg"
    && !!m5 && !m5.exif && m5.width === 48 && m5.height === 64, JSON.stringify(m5 && { w: m5.width, h: m5.height, exif: !!m5.exif }));
  dogru("PNG ve WebP kendi biçiminde kalır", (await icerikDenetle(png)).karar === "gecti" && (await icerikDenetle(webp)).karar === "gecti");

  dogru("temiz anahtar aynı klasörde", temizAnahtar(`avatar/${U}/1abc-profil.jpg`, "jpg") === `avatar/${U}/1abc-profil-t.jpg`
    && temizAnahtar(`avatar/${U}/x.png`, "png") === `avatar/${U}/x-t.png`);

  /* sıra akışı — sahte veritabanı ve depo */
  const depo = new Map<string, Buffer>([
    [`avatar/${U}/iyi.jpg`, jpeg], [`avatar/${U}/kotu.jpg`, Buffer.from("<svg onload=alert(1)>")],
    [`avatar/${U}/exif.jpg`, exifli], [`avatar/${U}/buyuk.jpg`, Buffer.alloc(8)],
  ]);
  const sonuclar: Array<Record<string, unknown>> = [];
  const silinen: string[] = [];
  const yazilan: string[] = [];
  const bag: DenetimBagi = {
    rpc: async (ad, arg) => {
      if (ad === "bot_yukleme_denetim_al") {
        return { data: [...depo.keys(), "../kacak", `avatar/${U}/yok.jpg`].map((anahtar) => ({ anahtar, tur: "avatar" })), error: null };
      }
      sonuclar.push(arg);
      return { data: { ok: true, profil: true }, error: null };
    },
    oku: async (a) => {
      if (a.endsWith("buyuk.jpg")) throw new BuyukDosyaHatasi();
      const g = depo.get(a);
      if (!g) throw Object.assign(new Error("yok"), { name: "NoSuchKey" });
      return g;
    },
    yaz: async (a) => { yazilan.push(a); },
    sil: async (a) => { silinen.push(a); },
  };
  const sayi = await yuklemeDenetimi(bag);
  const durum = (a: string) => sonuclar.find((x) => x.p_anahtar === a)?.p_durum;
  dogru("akış sayıları", sayi.gecti === 1 && sayi.silindi === 2 && sayi.temizlendi === 1, JSON.stringify(sayi));
  dogru("görsel olmayan silindi ve profilden kaldırıldı", durum(`avatar/${U}/kotu.jpg`) === "silindi" && silinen.includes(`avatar/${U}/kotu.jpg`));
  dogru("üst verili dosya: kopya yazıldı, profil geçti, eskisi silindi", durum(`avatar/${U}/exif.jpg`) === "temizlendi"
    && yazilan.includes(`avatar/${U}/exif-t.jpg`) && silinen.includes(`avatar/${U}/exif.jpg`)
    && sonuclar.find((x) => x.p_anahtar === `avatar/${U}/exif.jpg`)?.p_yeni === `avatar/${U}/exif-t.jpg`);
  dogru("sınırdan büyük dosya silindi", durum(`avatar/${U}/buyuk.jpg`) === "silindi" && silinen.includes(`avatar/${U}/buyuk.jpg`));
  dogru("geçersiz anahtar işlenmez; olmayan dosya geçti sayılır", !sonuclar.some((x) => x.p_anahtar === "../kacak")
    && durum(`avatar/${U}/yok.jpg`) === "gecti");
  dogru("temiz dosyaya dokunulmaz", durum(`avatar/${U}/iyi.jpg`) === "gecti" && !silinen.includes(`avatar/${U}/iyi.jpg`));

  /* depo yanıt vermezse sıra bekler; veritabanı eskiyse sessizce geçer */
  const bekleyen = await yuklemeDenetimi({ ...bag, oku: async () => { throw new Error("ağ"); } });
  dogru("depo erişilemezse bekler", bekleyen.bekliyor === 5 && bekleyen.silindi === 0, JSON.stringify(bekleyen));
  const eski = await yuklemeDenetimi({ ...bag, rpc: async () => ({ data: null, error: { code: "PGRST202", message: "yok" } }) });
  dogru("eski veritabanında sessiz", eski.gecti === 0 && eski.silindi === 0);
  dogru("sınır 10 MB", DENETIM_SINIRI === 10 * 1024 * 1024);

  console.log(`\nGEÇTİ: ${gecti}  KALDI: ${kaldi}`);
  if (kaldi) process.exit(1);
}

void main();
