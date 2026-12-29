/* 34: tarayıcıdan R2'ye yükleme — geçici hatada yeniden deneme, imza yenileme, kalıcı hatada hemen durma.
   XHR ve fetch taklit (Node); gerçek bekleme süreleriyle (≈10 sn). */
import { r2Yukle, yuklemeYenidenDenenir, imzaYenidenDenenir, YUKLEME_BEKLEME, IMZA_TAZE_MS, taniIletisi, imzaBasliklari, type YuklemeTanisi } from "./upload";

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* ── taklitler ── */
let putSirasi: Array<number | "ag"> = [];
let putSayisi = 0;
let putAdresleri: string[] = [];
let putBasliklari: Array<Record<string, string>> = [];
class SahteXhr {
  status = 0; responseText = ""; timeout = 0;
  upload: { onprogress: ((e: { lengthComputable: boolean; loaded: number; total: number }) => void) | null } = { onprogress: null };
  onload: (() => void) | null = null; onerror: (() => void) | null = null; ontimeout: (() => void) | null = null;
  private adres = "";
  private basliklar: Record<string, string> = {};
  open(_y: string, adres: string) { this.adres = adres; }
  setRequestHeader(ad: string, deger: string) { this.basliklar[ad] = deger; }
  send() {
    putSayisi++; putAdresleri.push(this.adres); putBasliklari.push(this.basliklar);
    const s = putSirasi.shift() ?? 200;
    setTimeout(() => {
      if (s === "ag") { this.onerror?.(); return; }
      this.status = s;
      this.responseText = s === 403 ? "<Error><Code>AccessDenied</Code><Message>Access Denied</Message></Error>" : "";
      this.onload?.();
    }, 5);
  }
}
(globalThis as unknown as { XMLHttpRequest: unknown }).XMLHttpRequest = SahteXhr;

let imzaSirasi: Array<number | "ag"> = [];
let imzaSayisi = 0;
let tani: YuklemeTanisi | "ag" = { durum: "bilinmiyor" };
let taniSayisi = 0;
let imzaEk: Record<string, unknown> = {};
globalThis.fetch = (async (adres: unknown) => {
  if (String(adres).includes("/api/depo/cors/tani")) {
    taniSayisi++;
    if (tani === "ag") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(tani), { status: 200, headers: { "content-type": "application/json" } });
  }
  imzaSayisi++;
  const s = imzaSirasi.shift() ?? 200;
  if (s === "ag") throw new TypeError("Failed to fetch");
  const govde = s === 200 ? { url: `https://r2.ornek/imza-${imzaSayisi}`, key: `varlik/${imzaSayisi}.png`, publicUrl: `https://medya.ornek/varlik/${imzaSayisi}.png`, ...imzaEk }
    : { error: s === 503 ? "Bot yanıt vermedi" : "Depolama ayarlanmadı" };
  return new Response(JSON.stringify(govde), { status: s, headers: { "content-type": "application/json" } });
}) as typeof fetch;

const sifirla = (put: Array<number | "ag">, imza: Array<number | "ag"> = [], t: YuklemeTanisi | "ag" = { durum: "bilinmiyor" }) => {
  putSirasi = put; imzaSirasi = imza; putSayisi = 0; imzaSayisi = 0; putAdresleri = []; putBasliklari = []; tani = t; taniSayisi = 0;
};
const dosya = new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" });
const dene = async (): Promise<{ ok: boolean; key?: string; hata?: string }> => {
  try { const r = await r2Yukle(dosya, "varlik", "a.png"); return { ok: true, key: r.key }; }
  catch (e) { return { ok: false, hata: e instanceof Error ? e.message : String(e) }; }
};

async function main() {
  /* 1) kararlar */
  es("geçici: ağ/CORS, 408, 429, 5xx", [0, 408, 429, 500, 503, 504].map(yuklemeYenidenDenenir), [true, true, true, true, true, true]);
  es("kalıcı: 400, 403, 404, 413", [400, 403, 404, 413].map(yuklemeYenidenDenenir), [false, false, false, false]);
  es("imza: yalnız ağ ve 502/503/504", [0, 502, 503, 504, 400, 401, 403, 500].map(imzaYenidenDenenir), [true, true, true, true, false, false, false, false]);
  es("iki yeniden deneme, artan bekleme", [YUKLEME_BEKLEME.length, YUKLEME_BEKLEME[0]! < YUKLEME_BEKLEME[1]!], [2, true]);
  es("imza 300 sn geçerli; 240 sn'de yenilenir", IMZA_TAZE_MS, 240_000);

  /* 2) R2 anlık 503 → bir yeniden deneme, aynı imza */
  sifirla([503, 200]);
  es("503 sonra başarı", [await dene(), putSayisi, imzaSayisi, putAdresleri[0] === putAdresleri[1]], [{ ok: true, key: "varlik/1.png" }, 2, 1, true]);

  /* 3) kalıcı hata (yetki) → hemen durur */
  sifirla([403]);
  const r3 = await dene();
  es("403 yeniden denenmez", [r3.ok, putSayisi, /yazma yetkisi/.test(r3.hata ?? "")], [false, 1, true]);

  /* 4) ağ hatası (CORS) üç kez → neden sorulur; sorulamazsa genel ileti (CORS ya da bağlantı) */
  sifirla(["ag", "ag", "ag"], [], "ag");
  const r4 = await dene();
  es("ağ hatası 3 deneme, tanı sorulamadı", [r4.ok, putSayisi, taniSayisi, /CORS/.test(r4.hata ?? "") && /bağlantı koptu/.test(r4.hata ?? "")], [false, 3, 1, true]);

  /* 35) tanı: kural yok + anahtar yazamıyor → elle kurulum; kural yok + yetkisiz kullanıcı → yönetici; izin var → ağ */
  sifirla(["ag", "ag", "ag"], [], { durum: "izin_yok", onarim: "yetki_yok" });
  const t1 = await dene();
  es("35: CORS kuralı yok, anahtar yazamıyor → Cloudflare'e yapıştır", [t1.ok, /CORS Policy'ye yapıştır/.test(t1.hata ?? ""), /Kuralı kopyala/.test(t1.hata ?? "")], [false, true, true]);
  sifirla(["ag", "ag", "ag"], [], { durum: "izin_yok", onarim: "denenmedi" });
  es("35: CORS kuralı yok, ayar yetkisi yok → yöneticin kurmalı", /yöneticin kurmalı/.test((await dene()).hata ?? ""), true);
  sifirla(["ag", "ag", "ag"], [], { durum: "izinli" });
  const t3 = await dene();
  es("35: kova izin veriyor → ağ iletisi (CORS denmez)", [/bağlantı koptu/.test(t3.hata ?? ""), /CORS/.test(t3.hata ?? "")], [true, false]);
  /* onarıldı → yeni imzayla bir kez daha, başarı */
  sifirla(["ag", "ag", "ag", 200], [], { durum: "onarildi" });
  const t4 = await dene();
  es("35: izin onarıldı → yeni imzayla yeniden yüklendi", [t4.ok, putSayisi, imzaSayisi, taniSayisi], [true, 4, 2, 1]);
  sifirla(["ag", "ag", "ag", "ag"], [], { durum: "onarildi" });
  const t5 = await dene();
  es("35: onarımdan sonra da olmazsa tek tanı, açık ileti", [t5.ok, taniSayisi, /yeniden kuruldu/.test(t5.hata ?? "")], [false, 1, true]);
  es("35: iletiler", [taniIletisi({ durum: "bilinmiyor" }).includes("Tarayıcıdan yükleme"), taniIletisi({ durum: "izin_yok" }).includes("Settings › CORS Policy")], [true, true]);

  /* 5) imza ucu 503 (bot yeniden başlıyor) → bir kez yeniden */
  sifirla([200], [503, 200]);
  es("imza 503 sonra başarı", [await dene(), imzaSayisi], [{ ok: true, key: "varlik/2.png" }, 2]);
  sifirla([200], [400]);
  const r5 = await dene();
  es("imza 400 yeniden denenmez", [r5.ok, imzaSayisi, r5.hata], [false, 1, "Depolama ayarlanmadı"]);

  /* 6) imza eskidiyse yeniden denemeden önce yenisi */
  const gercek = Date.now;
  let kayma = 0;
  Date.now = () => gercek() + kayma;
  sifirla([500, 200]);
  const p = dene();
  setTimeout(() => { kayma = IMZA_TAZE_MS + 1000; }, 50);
  const r6 = await p;
  Date.now = gercek;
  es("eski imza yenilenir", [r6, imzaSayisi, putAdresleri[0] !== putAdresleri[1]], [{ ok: true, key: "varlik/2.png" }, 2, true]);

  /* 73: belgelerde imzaya giren Content-Disposition PUT'ta aynen gider (yoksa R2 SignatureDoesNotMatch); görselde gitmez */
  sifirla([200]);
  imzaEk = { basliklar: { "Content-Disposition": "attachment" } };
  const belge = await r2Yukle(new Blob([new Uint8Array([37, 80, 68, 70])], { type: "application/pdf" }), "mail", "a.pdf").then(() => true, () => false);
  es("belge: PUT'ta Content-Type ve Content-Disposition: attachment", [belge, putBasliklari[0]],
    [true, { "Content-Type": "application/pdf", "Content-Disposition": "attachment" }]);
  sifirla([200]);
  imzaEk = {};
  await dene();
  es("görsel: yalnız Content-Type", putBasliklari[0], { "Content-Type": "image/png" });
  es("imza başlıkları: yalnız bilinen ad ve değer", [imzaBasliklari({ "Content-Disposition": "inline" }), imzaBasliklari({ "X-Amz-Acl": "public-read" }),
    imzaBasliklari(null), imzaBasliklari({ "Content-Disposition": "attachment", Host: "x" })],
    [{}, {}, {}, { "Content-Disposition": "attachment" }]);

  console.log(`\nyükleme: ${ok} ok, ${hata} hata\n`);
  if (hata > 0) process.exit(1);
}

void main();
export {};
