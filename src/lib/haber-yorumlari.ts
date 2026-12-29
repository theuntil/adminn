/**
 * Haber ayrıntısındaki yorumlar (64) — `panel_haber_yorumlari(p_id)` yanıtı → ağaç.
 *
 * Sitede yorumlar iki düzey çiziliyor (yorum ve altında yanıtlar). Yanıtın yanıtı veritabanında yanıtlanan
 * yorumun altında durur (bildirim doğru kişiye gitsin diye); panelde ve sitede kök yorumun altında, kime
 * yanıt verildiği yazılarak gösterilir.
 *
 * Bu dosya SAF: veritabanına gitmez, `test-haber-yorumlari.ts` sınar.
 */

export type YorumDurumu = "pending" | "approved" | "rejected" | "spam";
export type EkipRolu = "admin" | "editor" | "author";

export interface PanelYorumu {
  id: string;
  ust: string | null;
  body: string;
  durum: YorumDurumu;
  zaman: string;
  yazar: string;
  kullanici: string | null;
  avatar: string | null;
  misafir: boolean;
  rol: EkipRolu | null;
  ben: boolean;
  sikayet: number;
}

export interface HaberYorumVerisi {
  /** yorum yönetimi tam: her yorumu onaylar, siler, yanıtlar */
  yonet: boolean;
  /** yazarın kendi haberi (yorum izni "kendi"): bekleyeni onaylar, yanıtlar */
  kendi: boolean;
  /** şu an yanıt yazılabilir (izin + haber yayında + yorumlara açık) */
  yanit: boolean;
  acik: boolean;
  yayinda: boolean;
  yorumlar: PanelYorumu[];
}

export interface AgacYaniti extends PanelYorumu {
  /** kök yorumun değil, bir yanıtın yanıtıysa yanıtlanan kişinin adı */
  kime: string | null;
}

export interface AgacKoku extends PanelYorumu {
  yanitlar: AgacYaniti[];
}

const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DURUMLAR: readonly YorumDurumu[] = ["pending", "approved", "rejected", "spam"];
const ROLLER: readonly EkipRolu[] = ["admin", "editor", "author"];

const metin = (v: unknown): string => (typeof v === "string" ? v : "");
const bayrak = (v: unknown): boolean => v === true;

/** Tek satır: bozuk ya da silinmiş satır null */
export function yorumOku(x: unknown): PanelYorumu | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const id = metin(o.id);
  if (!KIMLIK.test(id)) return null;
  const durum = metin(o.durum) as YorumDurumu;
  if (!DURUMLAR.includes(durum)) return null;
  const ust = metin(o.ust);
  const rol = metin(o.rol) as EkipRolu;
  const sikayet = typeof o.sikayet === "number" && Number.isFinite(o.sikayet) ? Math.max(0, Math.floor(o.sikayet)) : 0;
  return {
    id, ust: KIMLIK.test(ust) && ust !== id ? ust : null, body: metin(o.body), durum, zaman: metin(o.zaman),
    yazar: metin(o.yazar).trim() || "Okur", kullanici: metin(o.kullanici) || null, avatar: metin(o.avatar) || null,
    misafir: bayrak(o.misafir), rol: ROLLER.includes(rol) ? rol : null, ben: bayrak(o.ben), sikayet,
  };
}

export function haberYorumlariOku(x: unknown): HaberYorumVerisi | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const gorulen = new Set<string>();
  const yorumlar: PanelYorumu[] = [];
  for (const s of Array.isArray(o.yorumlar) ? o.yorumlar : []) {
    const y = yorumOku(s);
    if (!y || gorulen.has(y.id)) continue;
    gorulen.add(y.id);
    yorumlar.push(y);
  }
  return { yonet: bayrak(o.yonet), kendi: bayrak(o.kendi), yanit: bayrak(o.yanit), acik: bayrak(o.acik), yayinda: bayrak(o.yayinda), yorumlar };
}

const zamanSirasi = (a: PanelYorumu, b: PanelYorumu) => (Date.parse(a.zaman) || 0) - (Date.parse(b.zaman) || 0) || a.id.localeCompare(b.id);

/**
 * Ağaç: kökler yeniden eskiye, her kökün altındaki BÜTÜN yanıtlar (yanıtın yanıtı dahil) eskiden yeniye.
 * Üstü listede olmayan yanıt (üstü silinmiş ya da 500 sınırının dışında) kendi başına kök sayılır — kaybolmaz.
 * Döngüye karşı korumalı (bozuk veri sonsuz döngüye sokmaz).
 */
export function agacKur(yorumlar: readonly PanelYorumu[]): AgacKoku[] {
  const harita = new Map(yorumlar.map((y) => [y.id, y]));
  const kokunu = (y: PanelYorumu): PanelYorumu => {
    let k = y;
    const yol = new Set<string>([k.id]);
    while (k.ust && harita.has(k.ust)) {
      /* döngü (bozuk veri): yorum kendi başına kök sayılır, kaybolmaz */
      if (yol.has(k.ust)) return y;
      k = harita.get(k.ust)!;
      yol.add(k.id);
    }
    return k;
  };
  const kokler = new Map<string, AgacKoku>();
  const yanitlar: Array<{ kok: string; y: PanelYorumu }> = [];
  for (const y of yorumlar) {
    const k = kokunu(y);
    if (k.id === y.id) kokler.set(y.id, { ...y, yanitlar: [] });
    else yanitlar.push({ kok: k.id, y });
  }
  for (const { kok, y } of yanitlar) {
    const ust = y.ust ? harita.get(y.ust) : undefined;
    kokler.get(kok)?.yanitlar.push({ ...y, kime: ust && y.ust !== kok ? ust.yazar : null });
  }
  const liste = [...kokler.values()];
  for (const k of liste) k.yanitlar.sort(zamanSirasi);
  return liste.sort((a, b) => zamanSirasi(b, a));
}

/** Süzgeç (haberin yorumlar sayfası): kök ya da yanıtlarından biri durumdaysa kök görünür */
export function agacSuz(agac: readonly AgacKoku[], durum: YorumDurumu | null): AgacKoku[] {
  if (!durum) return [...agac];
  return agac.filter((k) => k.durum === durum || k.yanitlar.some((y) => y.durum === durum));
}

export function durumSayilari(yorumlar: readonly PanelYorumu[]): Record<YorumDurumu | "hepsi", number> {
  const s = { hepsi: yorumlar.length, pending: 0, approved: 0, rejected: 0, spam: 0 };
  for (const y of yorumlar) s[y.durum]++;
  return s;
}

/** Yanıt kutusunun yerel denetimi (sunucu yeniden denetler) */
export function yanitHatasi(m: string, enAz = 2, enCok = 2000): string | null {
  const t = m.trim();
  if (t.length < enAz) return "Yanıt çok kısa";
  if (t.length > enCok) return `Yanıt en çok ${enCok.toLocaleString("tr-TR")} karakter olabilir`;
  return null;
}

/** Rol etiketi (ekip yanıtının rozeti) */
export function rolEtiketi(r: EkipRolu | null): string | null {
  return r === "admin" ? "Yönetici" : r === "editor" ? "Editör" : r === "author" ? "Yazar" : null;
}
