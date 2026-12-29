/**
 * Hata günlüğü (yama 317) — tostun "Ayrıntı" bölümü buradan dolar.
 *
 * Tost kısa kalır ("Kaydedilemedi · SMTP adresi … biçiminde olmalı"); ayrıntı
 * (hangi istek, HTTP durumu, veritabanı kodu, ipucu, saat) açılır bölümde. Bütün
 * çağrı yerlerini değiştirmemek için başarısız istekler TEK yerde yakalanıyor:
 * Supabase istemcisinin fetch'i ve panelin /api uçları. Tost, son birkaç saniyede
 * düşen kaydı ekliyor.
 *
 * ⚠ İSTEK GÖVDESİ YAZILMAZ: içinde (şifreli de olsa) sır, kişisel veri olabilir.
 *   Yalnız uç adı, durum ve sunucunun hata alanları.
 */

export interface HataKaydi {
  /** hangi istek: "rpc/admin_saglayici_kaydet", "tablo/articles", "api/yukleme", "R2 yükleme" */
  kaynak: string;
  /** HTTP durumu (ağ hatasında 0) */
  durum?: number;
  /** veritabanı (SQLSTATE) ya da sağlayıcı kodu */
  kod?: string;
  ileti?: string;
  ayrinti?: string;
  ipucu?: string;
  /** ISO saat */
  zaman: string;
  /** panelde hangi sayfa */
  sayfa?: string;
}

const SON: HataKaydi[] = [];
const SINIR = 20;

function kirp(x: unknown, n = 400): string | undefined {
  if (x === null || x === undefined) return undefined;
  const t = String(x).replace(/\s+/g, " ").trim();
  return t ? (t.length > n ? `${t.slice(0, n)}…` : t) : undefined;
}

export function hataKaydet(k: Omit<HataKaydi, "zaman" | "sayfa"> & { zaman?: string }): HataKaydi {
  const kayit: HataKaydi = {
    kaynak: kirp(k.kaynak, 120) ?? "?",
    ...(k.durum !== undefined ? { durum: k.durum } : {}),
    ...(kirp(k.kod, 40) ? { kod: kirp(k.kod, 40) } : {}),
    ...(kirp(k.ileti) ? { ileti: kirp(k.ileti) } : {}),
    ...(kirp(k.ayrinti) ? { ayrinti: kirp(k.ayrinti) } : {}),
    ...(kirp(k.ipucu) ? { ipucu: kirp(k.ipucu) } : {}),
    zaman: k.zaman ?? new Date().toISOString(),
    ...(typeof window !== "undefined" ? { sayfa: window.location.pathname } : {}),
  };
  SON.push(kayit);
  if (SON.length > SINIR) SON.shift();
  return kayit;
}

/** Son `ms` içinde düşen kayıt (tost buna bakar); yoksa null */
export function sonHataKaydi(ms = 5000, simdi = Date.now()): HataKaydi | null {
  const k = SON[SON.length - 1];
  if (!k) return null;
  return simdi - Date.parse(k.zaman) <= ms ? k : null;
}

export function sonHataKayitlari(): HataKaydi[] {
  return [...SON];
}

/** İstek adresinden kısa ad: rpc/ad, tablo/ad, auth/…, api/… */
export function kaynakAdi(adres: string): string {
  let yol = adres;
  try { yol = new URL(adres, "http://x").pathname; } catch { /* ham */ }
  const rpc = /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(yol);
  if (rpc) return `rpc/${rpc[1]}`;
  const tablo = /\/rest\/v1\/([A-Za-z0-9_]+)/.exec(yol);
  if (tablo) return `tablo/${tablo[1]}`;
  const auth = /\/auth\/v1\/([A-Za-z0-9_/-]+)/.exec(yol);
  if (auth) return `auth/${auth[1]}`;
  if (yol.startsWith("/api/")) return yol.slice(1, 80);
  return yol.slice(0, 80) || "?";
}

/** Yanıt gövdesinden sunucunun hata alanları (PostgREST: code/message/details/hint; API: error) */
export function govdedenAlanlar(j: unknown): Pick<HataKaydi, "kod" | "ileti" | "ayrinti" | "ipucu"> {
  if (!j || typeof j !== "object") return {};
  const o = j as Record<string, unknown>;
  const ileti = o.message ?? o.error_description ?? o.msg ?? o.error;
  return {
    ...(o.code !== undefined && o.code !== null ? { kod: String(o.code) } : {}),
    ...(typeof ileti === "string" ? { ileti } : {}),
    ...(typeof o.details === "string" ? { ayrinti: o.details } : {}),
    ...(typeof o.hint === "string" ? { ipucu: o.hint } : {}),
  };
}

/**
 * Başarısız yanıtı kaydeder (gövde kopyadan okunur; asıl yanıt el değmeden döner).
 *
 * ┌─ YARIŞ: TOST KAYDI BULAMIYORDU ⚠️ ───────────────────────────────────┐
 * │ Kayıt gövde okunduktan SONRA yazılıyordu. İstemci de gövdeyi aynı anda │
 * │ okuyup hatayı çağırana veriyor; çağıran hemen tost açıyor ve o anda    │
 * │ kayıt çoğu zaman henüz yoktu → hata tostunda "Ayrıntı" çıkmıyordu.     │
 * │ Kayıt artık yanıt gelir gelmez (istek + durum) yazılıyor; gövdedeki    │
 * │ kod/ileti AYNI kayda sonradan ekleniyor (tost aynı nesneyi tutar).     │
 * └───────────────────────────────────────────────────────────────────────┘
 */
function yanitiKaydet(adres: string, r: Response): void {
  const kayit = hataKaydet({ kaynak: kaynakAdi(adres), durum: r.status });
  let kopya: Response | null = null;
  try { kopya = r.clone(); } catch { /* gövde kullanılmış */ }
  if (!kopya) return;
  void kopya.text().then((metin) => {
    let alanlar: ReturnType<typeof govdedenAlanlar>;
    try { alanlar = govdedenAlanlar(JSON.parse(metin)); } catch { alanlar = { ileti: metin.slice(0, 300) }; }
    const kod = kirp(alanlar.kod, 40), ileti = kirp(alanlar.ileti), ayrinti = kirp(alanlar.ayrinti), ipucu = kirp(alanlar.ipucu);
    if (kod) kayit.kod = kod;
    if (ileti) kayit.ileti = ileti;
    if (ayrinti) kayit.ayrinti = ayrinti;
    if (ipucu) kayit.ipucu = ipucu;
  }, () => undefined);
}

function adresi(girdi: RequestInfo | URL): string {
  if (typeof girdi === "string") return girdi;
  if (girdi instanceof URL) return girdi.href;
  return girdi.url;
}

/** Supabase istemcisine verilen fetch: başarısız yanıtları günlüğe yazar */
export function kayitliFetch(asil: typeof fetch = fetch): typeof fetch {
  return async (girdi: RequestInfo | URL, init?: RequestInit) => {
    const adres = adresi(girdi);
    try {
      const r = await asil(girdi, init);
      if (!r.ok) yanitiKaydet(adres, r);
      return r;
    } catch (e) {
      const ad = (e as { name?: string })?.name ?? "";
      if (ad !== "AbortError") hataKaydet({ kaynak: kaynakAdi(adres), durum: 0, ileti: e instanceof Error ? e.message : "Ağ hatası" });
      throw e;
    }
  };
}

let gozcuKuruldu = false;
/** Panelin kendi /api uçlarındaki başarısız istekler (bir kez; yalnız gözlem) */
export function apiGozcusunuKur(): void {
  if (gozcuKuruldu || typeof window === "undefined" || typeof window.fetch !== "function") return;
  gozcuKuruldu = true;
  const asil = window.fetch.bind(window);
  window.fetch = async (girdi: RequestInfo | URL, init?: RequestInit) => {
    const adres = adresi(girdi);
    let api = false;
    try { const u = new URL(adres, window.location.href); api = u.origin === window.location.origin && u.pathname.startsWith("/api/"); } catch { /* */ }
    if (!api) return asil(girdi, init);
    try {
      const r = await asil(girdi, init);
      if (!r.ok) yanitiKaydet(adres, r);
      return r;
    } catch (e) {
      const ad = (e as { name?: string })?.name ?? "";
      if (ad !== "AbortError") hataKaydet({ kaynak: kaynakAdi(adres), durum: 0, ileti: e instanceof Error ? e.message : "Ağ hatası" });
      throw e;
    }
  };
}

/** Günlük satırları (tostun açılır bölümü ve "Kopyala") */
export function kayitSatirlari(k: HataKaydi): Array<[string, string]> {
  const satir: Array<[string, string]> = [["İstek", k.kaynak]];
  if (k.durum !== undefined) satir.push(["Durum", k.durum === 0 ? "ağ (yanıt yok)" : `HTTP ${k.durum}`]);
  if (k.kod) satir.push(["Kod", k.kod]);
  if (k.ileti) satir.push(["İleti", k.ileti]);
  if (k.ayrinti) satir.push(["Ayrıntı", k.ayrinti]);
  if (k.ipucu) satir.push(["İpucu", k.ipucu]);
  if (k.sayfa) satir.push(["Sayfa", k.sayfa]);
  satir.push(["Saat", new Date(k.zaman).toLocaleString("tr-TR")]);
  return satir;
}

export function kayitMetni(k: HataKaydi): string {
  return kayitSatirlari(k).map(([a, b]) => `${a}: ${b}`).join("\n");
}

/** Hata nesnesine iliştirilmiş kayıt (yükleme gibi fetch dışı işlemler) */
export class KayitliHata extends Error {
  constructor(ileti: string, readonly kayit: HataKaydi) { super(ileti); }
}

export function hataninKaydi(e: unknown): HataKaydi | null {
  const k = (e as { kayit?: unknown })?.kayit;
  return k && typeof k === "object" && typeof (k as HataKaydi).kaynak === "string" ? (k as HataKaydi) : null;
}
