/**
 * 68 · Haberler sayfasının ayrıntılı süzgeci — panel tarafı: süzgeç nesnesi, sunucu yükü (admin_panel_haberler ek
 * alanları), etkin süzgeç sayısı ve çipleri. Tarih hazırları tarayıcının saatine göre gün başından hesaplanır; "Özel"
 * aralıkta bitiş günü dahil. Sınaması: test-haber-suzgec.ts.
 */

export type KaynakTuru = "" | "panel" | "ajans";
export type TarihAlani = "yayin" | "olusturma" | "duzenleme";
export type TarihHazir = "" | "bugun" | "dun" | "7g" | "30g" | "buay" | "ozel";
export type Siralama = "yeni" | "eski" | "duzenleme" | "okunma" | "baslik";
export type Ozellik = "son_dakika" | "video" | "gorselsiz" | "vitrin" | "degisiklik" | "yorum_kapali" | "ceviri";

export interface HaberSuzgeci {
  kategoriler: string[];
  yazarlar: string[];
  kaynaklar: string[];
  kaynakTuru: KaynakTuru;
  tarihAlani: TarihAlani;
  tarihHazir: TarihHazir;
  /** "Özel" aralık: yyyy-aa-gg (yerel gün) */
  tarihBas: string;
  tarihSon: string;
  kelime: string;
  slug: string;
  etiket: string;
  ozellikler: Ozellik[];
  siralama: Siralama;
}

export const OZELLIK_ADI: Readonly<Record<Ozellik, string>> = {
  son_dakika: "Son dakika", video: "Videolu", gorselsiz: "Görselsiz", vitrin: "Vitrinde", degisiklik: "Değişiklik bekleyen",
  yorum_kapali: "Yorumlar kapalı", ceviri: "Çevirisi var",
};
export const TARIH_HAZIR_ADI: Readonly<Record<Exclude<TarihHazir, "">, string>> = {
  bugun: "Bugün", dun: "Dün", "7g": "Son 7 gün", "30g": "Son 30 gün", buay: "Bu ay", ozel: "Özel aralık",
};
export const TARIH_ALANI_ADI: Readonly<Record<TarihAlani, string>> = { yayin: "Yayın", olusturma: "Oluşturma", duzenleme: "Düzenleme" };
export const SIRALAMA_ADI: Readonly<Record<Siralama, string>> = {
  yeni: "En yeni", eski: "En eski", duzenleme: "Son düzenlenen", okunma: "En çok okunan", baslik: "Başlığa göre",
};

export function bosSuzgec(): HaberSuzgeci {
  return {
    kategoriler: [], yazarlar: [], kaynaklar: [], kaynakTuru: "", tarihAlani: "yayin", tarihHazir: "", tarihBas: "", tarihSon: "",
    kelime: "", slug: "", etiket: "", ozellikler: [], siralama: "yeni",
  };
}

const GUN = /^\d{4}-\d{2}-\d{2}$/;
const gunBasi = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
function yerelGun(s: string): Date | null {
  if (!GUN.test(s)) return null;
  const [y, a, g] = s.split("-").map(Number);
  const d = new Date(y!, a! - 1, g!);
  return d.getFullYear() === y && d.getMonth() === a! - 1 && d.getDate() === g ? d : null;
}

/** Tarih aralığı (ISO); hazır yoksa ya da özel aralık eksikse null uçlar */
export function tarihAraligi(s: Pick<HaberSuzgeci, "tarihHazir" | "tarihBas" | "tarihSon">, simdi: Date = new Date()): { bas: string | null; son: string | null } {
  const bugun = gunBasi(simdi);
  switch (s.tarihHazir) {
    case "bugun": return { bas: bugun.toISOString(), son: null };
    case "dun": {
      const dun = new Date(bugun); dun.setDate(dun.getDate() - 1);
      return { bas: dun.toISOString(), son: new Date(bugun.getTime() - 1).toISOString() };
    }
    case "7g": return { bas: new Date(simdi.getTime() - 7 * 86_400_000).toISOString(), son: null };
    case "30g": return { bas: new Date(simdi.getTime() - 30 * 86_400_000).toISOString(), son: null };
    case "buay": return { bas: new Date(simdi.getFullYear(), simdi.getMonth(), 1).toISOString(), son: null };
    case "ozel": {
      const b = yerelGun(s.tarihBas), e = yerelGun(s.tarihSon);
      const son = e ? new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1).getTime() - 1 : null;
      return { bas: b ? b.toISOString() : null, son: son !== null ? new Date(son).toISOString() : null };
    }
    default: return { bas: null, son: null };
  }
}

/** Özel aralıkta sorun (bitiş başlangıçtan önce ya da bozuk gün) */
export function tarihSorunu(s: Pick<HaberSuzgeci, "tarihHazir" | "tarihBas" | "tarihSon">): string | null {
  if (s.tarihHazir !== "ozel") return null;
  if ((s.tarihBas && !yerelGun(s.tarihBas)) || (s.tarihSon && !yerelGun(s.tarihSon))) return "Tarih geçersiz";
  if (!s.tarihBas && !s.tarihSon) return "Başlangıç ya da bitiş seç";
  if (s.tarihBas && s.tarihSon && s.tarihSon < s.tarihBas) return "Bitiş başlangıçtan önce olamaz";
  return null;
}

/** admin_panel_haberler ek alanları (boş alan gitmez) */
export function suzgecYuku(s: HaberSuzgeci, simdi: Date = new Date()): Record<string, unknown> {
  const y: Record<string, unknown> = {};
  if (s.kategoriler.length) y.kategoriler = s.kategoriler.slice(0, 50);
  if (s.yazarlar.length) y.yazarlar = s.yazarlar.slice(0, 50);
  if (s.kaynaklar.length) y.kaynaklar = s.kaynaklar.slice(0, 50);
  if (s.kaynakTuru) y.kaynak_turu = s.kaynakTuru;
  const t = tarihSorunu(s) ? { bas: null, son: null } : tarihAraligi(s, simdi);
  if (t.bas || t.son) {
    y.tarih_alani = s.tarihAlani;
    if (t.bas) y.tarih_bas = t.bas;
    if (t.son) y.tarih_son = t.son;
  }
  const kelime = s.kelime.trim(), slug = s.slug.trim(), etiket = s.etiket.trim().replace(/^#/, "");
  if (kelime) y.kelime = kelime.slice(0, 200);
  if (slug) y.slug = slug.slice(0, 200);
  if (etiket) y.etiket = etiket.slice(0, 100);
  if (s.ozellikler.length) y.ozellikler = [...s.ozellikler];
  if (s.siralama !== "yeni") y.siralama = s.siralama;
  return y;
}

/** Etkin süzgeç sayısı (sıralama sayılmaz) */
export function etkinSayisi(s: HaberSuzgeci): number {
  return s.kategoriler.length + s.yazarlar.length + s.kaynaklar.length + (s.kaynakTuru ? 1 : 0)
    + (s.tarihHazir && !tarihSorunu(s) ? 1 : 0) + (s.kelime.trim() ? 1 : 0) + (s.slug.trim() ? 1 : 0) + (s.etiket.trim() ? 1 : 0)
    + s.ozellikler.length;
}

export interface SuzgecCipi { anahtar: string; metin: string; kaldir: (s: HaberSuzgeci) => HaberSuzgeci }

/** Uygulanan süzgecin çipleri (her biri kendi alanını kaldırır) */
export function suzgecCipleri(s: HaberSuzgeci, adlar: { kategori?: ReadonlyMap<string, string>; yazar?: ReadonlyMap<string, string>; kaynak?: ReadonlyMap<string, string> } = {}): SuzgecCipi[] {
  const l: SuzgecCipi[] = [];
  for (const id of s.kategoriler) l.push({ anahtar: `k:${id}`, metin: adlar.kategori?.get(id) ?? "Kategori", kaldir: (x) => ({ ...x, kategoriler: x.kategoriler.filter((y) => y !== id) }) });
  for (const id of s.yazarlar) l.push({ anahtar: `y:${id}`, metin: adlar.yazar?.get(id) ?? "Yazar", kaldir: (x) => ({ ...x, yazarlar: x.yazarlar.filter((y) => y !== id) }) });
  for (const id of s.kaynaklar) l.push({ anahtar: `s:${id}`, metin: adlar.kaynak?.get(id) ?? "Kaynak", kaldir: (x) => ({ ...x, kaynaklar: x.kaynaklar.filter((y) => y !== id) }) });
  if (s.kaynakTuru) l.push({ anahtar: "tur", metin: s.kaynakTuru === "ajans" ? "Ajanstan gelen" : "Panelde yazılan", kaldir: (x) => ({ ...x, kaynakTuru: "" }) });
  if (s.tarihHazir && !tarihSorunu(s)) {
    const aralik = s.tarihHazir === "ozel"
      ? [s.tarihBas, s.tarihSon].map((g) => (g ? yerelGun(g)!.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "…")).join(" – ")
      : TARIH_HAZIR_ADI[s.tarihHazir];
    l.push({ anahtar: "tarih", metin: `${TARIH_ALANI_ADI[s.tarihAlani]}: ${aralik}`, kaldir: (x) => ({ ...x, tarihHazir: "", tarihBas: "", tarihSon: "" }) });
  }
  if (s.kelime.trim()) l.push({ anahtar: "kelime", metin: `“${s.kelime.trim()}”`, kaldir: (x) => ({ ...x, kelime: "" }) });
  if (s.slug.trim()) l.push({ anahtar: "slug", metin: `Adres: ${s.slug.trim()}`, kaldir: (x) => ({ ...x, slug: "" }) });
  if (s.etiket.trim()) l.push({ anahtar: "etiket", metin: `#${s.etiket.trim().replace(/^#/, "")}`, kaldir: (x) => ({ ...x, etiket: "" }) });
  for (const o of s.ozellikler) l.push({ anahtar: `o:${o}`, metin: OZELLIK_ADI[o], kaldir: (x) => ({ ...x, ozellikler: x.ozellikler.filter((y) => y !== o) }) });
  if (s.siralama !== "yeni") l.push({ anahtar: "sira", metin: SIRALAMA_ADI[s.siralama], kaldir: (x) => ({ ...x, siralama: "yeni" }) });
  return l;
}

/** Süzgeçlerin eşitliği (sorgunun yeniden gerekip gerekmediği) */
export function suzgecAnahtari(s: HaberSuzgeci): string {
  return JSON.stringify(suzgecYuku(s, new Date(2000, 0, 1))) + `|${s.tarihHazir}|${s.tarihBas}|${s.tarihSon}`;
}
