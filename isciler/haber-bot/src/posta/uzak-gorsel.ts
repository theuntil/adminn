/**
 * WEB POSTASI · UZAK GÖRSELLER (39)
 *
 * ┌─ NEDEN BOT ÜZERİNDEN ⚠️ ─────────────────────────────────────────┐
 * │ İleti panelde betiksiz bir çerçevede (srcdoc) gösteriliyor; çerçeve │
 * │ panelin içerik güvenlik politikasını miras alıyor: uzak görseller  │
 * │ tarayıcıdan YÜKLENEMİYORDU ("Görselleri göster" bir şey yapmıyordu).│
 * │ Politikayı her adrese açmak paneli zayıflatırdı; görseli tarayıcı   │
 * │ alsa gönderen de okuyanın IP'sini ve açılış zamanını görürdü       │
 * │ (izleme pikseli). Görseller bot üzerinden alınır (Gmail'in görsel   │
 * │ vekili gibi) ve panele data: adresi olarak döner.                   │
 * └──────────────────────────────────────────────────────────────────┘
 * Kurallar: yalnız genel ağdaki adresler (DNS çözülüp bakılır; özel/yerel ağ yok), yönlendirme elle izlenir ve her
 * adımda yeniden denetlenir (en çok 3), yalnız görsel türleri, görsel başına 2 MB, istekte toplam 8 MB, görsel başına
 * 8 sn, aynı anda 4. Çerez ve yönlendiren bilgisi gönderilmez. Adresler günlüğe yazılmaz.
 */
import { guvenliAdres } from "../saglayici/guvenli-adres.js";
import { guvenliIstek } from "../saglayici/guvenli-baglanti.js";

export const GORSEL_SINIRI = 2 * 1024 * 1024;
export const TOPLAM_SINIR = 8 * 1024 * 1024;
export const EN_COK_ADRES = 40;
const SURE_MS = 8_000;
const YONLENDIRME = 3;
const ES_ZAMAN = 4;
const TURLER = new Map<string, string>([
  ["image/png", "image/png"], ["image/jpeg", "image/jpeg"], ["image/jpg", "image/jpeg"], ["image/pjpeg", "image/jpeg"],
  ["image/gif", "image/gif"], ["image/webp", "image/webp"], ["image/avif", "image/avif"], ["image/bmp", "image/bmp"],
  ["image/x-icon", "image/x-icon"], ["image/vnd.microsoft.icon", "image/x-icon"], ["image/svg+xml", "image/svg+xml"],
]);

export interface UzakGorselSecenek {
  fetch?: typeof fetch;
  /** yalnız sınav: yerel sahte sunucuya izin */
  ozelAgaIzin?: boolean;
  simdi?: () => number;
  /** bütün isteğin süresi (öntanım 25 sn): sonra yeni görsel başlatılmaz */
  toplamMs?: number;
}

/** Temizlenmiş HTML'deki uzak görsel adresleri (htmlTemizle: src → data-kb-src); öznitelik kaçışı çözülür */
export function uzakGorselAdresleri(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/ data-kb-src="([^"]{1,2048})"/g)) {
    const u = m[1]!.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    if (/^https?:\/\//i.test(u) && !out.includes(u)) out.push(u);
    if (out.length >= EN_COK_ADRES) break;
  }
  return out;
}

async function sinirliOku(r: Response, sinir: number): Promise<Buffer | null> {
  if (!r.body) return Buffer.alloc(0);
  const okuyucu = r.body.getReader();
  const parcalar: Buffer[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    n += value.byteLength;
    if (n > sinir) { await okuyucu.cancel().catch(() => undefined); return null; }
    parcalar.push(Buffer.from(value));
  }
  return Buffer.concat(parcalar, n);
}

/** Tek görsel: data: adresi ya da null (adres, tür, boyut ya da ağ uygun değil) */
async function tekGorsel(adres: string, s: UzakGorselSecenek): Promise<{ tur: string; veri: Buffer } | null> {
  const getir = s.fetch ?? globalThis.fetch;
  let url = adres;
  for (let adim = 0; adim <= YONLENDIRME; adim++) {
    let u: URL;
    try {
      u = s.ozelAgaIzin ? new URL(url) : await guvenliAdres(url);
      if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    } catch {
      return null;
    }
    let r: Response;
    try {
      const secenek: RequestInit = {
        method: "GET", redirect: "manual", credentials: "omit", referrerPolicy: "no-referrer",
        headers: { accept: "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8", "user-agent": "Mozilla/5.0 (compatible; KuzeybatiPosta/1.0)" },
        signal: AbortSignal.timeout(SURE_MS),
      };
      /* 63: ad bağlantı anında da denetlenir (DNS yeniden bağlama); sınavın yerel sunucusunda değil */
      r = await getir(u.toString(), s.ozelAgaIzin ? secenek : guvenliIstek(secenek));
    } catch {
      return null;
    }
    if (r.status >= 300 && r.status < 400) {
      const yer = r.headers.get("location");
      await r.body?.cancel().catch(() => undefined);
      if (!yer) return null;
      try { url = new URL(yer, u).toString(); } catch { return null; }
      continue;
    }
    if (r.status !== 200) { await r.body?.cancel().catch(() => undefined); return null; }
    const tur = TURLER.get((r.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase());
    const beyan = Number(r.headers.get("content-length") ?? 0);
    if (!tur || beyan > GORSEL_SINIRI) { await r.body?.cancel().catch(() => undefined); return null; }
    let veri: Buffer | null;
    try { veri = await sinirliOku(r, GORSEL_SINIRI); } catch { return null; }
    return veri && veri.length ? { tur, veri } : null;
  }
  return null;
}

/**
 * Görselleri getir: adres → data: adresi. Gelmeyen görsel sonuçta yok (panel boş bırakır). Toplam sınır aşılınca
 * kalanlar getirilmez.
 */
export async function uzakGorselleriGetir(adresler: readonly string[], s: UzakGorselSecenek = {}): Promise<Record<string, string>> {
  const liste = [...new Set(adresler.filter((x) => typeof x === "string" && x.length <= 2048 && /^https?:\/\//i.test(x)))].slice(0, EN_COK_ADRES);
  const sonuc: Record<string, string> = {};
  let toplam = 0;
  let sira = 0;
  const simdi = s.simdi ?? Date.now;
  const bitis = simdi() + (s.toplamMs ?? 25_000);
  const isci = async () => {
    for (;;) {
      const i = sira++;
      if (i >= liste.length || toplam >= TOPLAM_SINIR || simdi() >= bitis) return;
      const g = await tekGorsel(liste[i]!, s);
      if (!g || toplam + g.veri.length > TOPLAM_SINIR) continue;
      toplam += g.veri.length;
      sonuc[liste[i]!] = `data:${g.tur};base64,${g.veri.toString("base64")}`;
    }
  };
  await Promise.all(Array.from({ length: Math.min(ES_ZAMAN, liste.length) }, () => isci()));
  return sonuc;
}
