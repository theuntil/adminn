/* ══════════════════════════════════════════════════════════════
   KÜNYE VE İMTİYAZ SAHİBİ (55) — panelin okuduğu biçimler ve yardımcılar.

   • Künye listesi (kunye_satirlari): sıralı satırlar; satır ya elle yazılmış ad + görev ya da seçilmiş hesap +
     görev. Hesap satırında ad ve fotoğraf hesaptan canlı gelir; hesap silinirse seçildiği andaki ad kalır.
   • İmtiyaz sahibi (site_settings.yonetici_*): sitede kendi sayfası (/<adres>) ve künyedeki adı.
   Sunucu her alanı yeniden denetler (admin_kunye_satir_kaydet, admin_imtiyaz_kaydet); buradaki denetim yalnız
   kullanıcıya anında, Türkçe geri bildirim için.
   ══════════════════════════════════════════════════════════════ */

const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x.trim() : null);
const kimlik = (x: unknown): string | null =>
  typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x) ? x : null;

export interface KunyeHesabi {
  ad: string | null;
  gorsel: string | null;
  unvan: string | null;
  kullaniciAdi: string | null;
  etkin: boolean;
  /** sitede açılan yazar sayfasının kullanıcı adı (yoksa null) */
  yazar: string | null;
}

export interface KunyeSatiri {
  id: string;
  /** elle yazılan ad ya da hesabın seçildiği andaki adı */
  ad: string;
  gorev: string;
  kullaniciId: string | null;
  hesap: KunyeHesabi | null;
}

function hesapOku(x: unknown): KunyeHesabi | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  return {
    ad: metin(o.ad), gorsel: metin(o.gorsel), unvan: metin(o.unvan), kullaniciAdi: metin(o.kullanici_adi),
    etkin: o.etkin === true, yazar: metin(o.yazar),
  };
}

/** admin_kunye_satirlari yanıtı; bozuk satır atlanır */
export function kunyeOku(x: unknown): KunyeSatiri[] {
  if (!Array.isArray(x)) return [];
  const out: KunyeSatiri[] = [];
  for (const s of x) {
    if (!s || typeof s !== "object") continue;
    const o = s as Record<string, unknown>;
    const id = kimlik(o.id);
    const ad = metin(o.ad);
    const gorev = metin(o.gorev);
    if (!id || !ad || !gorev) continue;
    const kullaniciId = kimlik(o.kullanici_id);
    out.push({ id, ad, gorev, kullaniciId, hesap: kullaniciId ? hesapOku(o.hesap) : null });
  }
  return out;
}

/** Satırın ekranda görünen adı: etkin hesapta hesabın güncel adı, değilse kayıttaki ad */
export function gorunenAd(s: KunyeSatiri): string {
  return s.hesap && s.hesap.etkin && s.hesap.ad ? s.hesap.ad : s.ad;
}

export interface HesapAdayi {
  id: string;
  ad: string;
  kullaniciAdi: string | null;
  gorsel: string | null;
  unvan: string | null;
  rol: string | null;
  /** künyede zaten var */
  secili: boolean;
}

/** admin_kunye_hesaplari yanıtı */
export function hesapAdaylariOku(x: unknown): HesapAdayi[] {
  if (!Array.isArray(x)) return [];
  const out: HesapAdayi[] = [];
  for (const s of x) {
    if (!s || typeof s !== "object") continue;
    const o = s as Record<string, unknown>;
    const id = kimlik(o.id);
    const ad = metin(o.ad);
    if (!id || !ad) continue;
    out.push({ id, ad, kullaniciAdi: metin(o.kullanici_adi), gorsel: metin(o.gorsel), unvan: metin(o.unvan), rol: metin(o.rol), secili: o.secili === true });
  }
  return out;
}

/** Görev önerileri (künyede en sık kullanılanlar; serbest yazılabilir) */
export const GOREV_ONERILERI: readonly string[] = [
  "Genel Yayın Yönetmeni", "Sorumlu Yazı İşleri Müdürü", "Yazı İşleri Müdürü", "Haber Müdürü", "Editör",
  "Muhabir", "Foto Muhabiri", "Hukuk Danışmanı", "Yazılım Altyapısı", "Barındırma",
];

export function gorevSorunu(g: string): string | null {
  const t = g.trim();
  if (!t) return "Görev yaz";
  if (t.length > 80) return "Görev en çok 80 karakter";
  return null;
}

export function adSorunu(a: string): string | null {
  const t = a.trim();
  if (t.length < 2) return "Ad soyad yaz";
  if (t.length > 120) return "Ad en çok 120 karakter";
  return null;
}

/** Sürükle-bırak: `kaynak` sıradaki öğeyi `hedef` sıraya taşır (yeni dizi) */
export function siraTasi<T>(liste: readonly T[], kaynak: number, hedef: number): T[] {
  const n = liste.length;
  if (kaynak < 0 || kaynak >= n || hedef < 0 || hedef >= n || kaynak === hedef) return [...liste];
  const out = [...liste];
  const [x] = out.splice(kaynak, 1);
  out.splice(hedef, 0, x as T);
  return out;
}

/* ── İMTİYAZ SAHİBİ ─────────────────────────────────────────────── */

export const IMTIYAZ_ALANLARI = [
  "ad", "unvan", "slug", "foto_key", "kapak_key", "ozet", "biyografi", "dogum_tarihi", "dogum_yeri", "email",
  "x", "instagram", "facebook", "linkedin", "youtube", "tiktok", "web",
] as const;
export type ImtiyazMetinAlani = (typeof IMTIYAZ_ALANLARI)[number];

export type Imtiyaz = Record<ImtiyazMetinAlani, string> & { sayfa_acik: boolean; kart_acik: boolean };

export const BOS_IMTIYAZ: Imtiyaz = {
  ad: "", unvan: "", slug: "", foto_key: "", kapak_key: "", ozet: "", biyografi: "", dogum_tarihi: "", dogum_yeri: "", email: "",
  x: "", instagram: "", facebook: "", linkedin: "", youtube: "", tiktok: "", web: "", sayfa_acik: false, kart_acik: false,
};

/** admin_imtiyaz yanıtı (eksik alan boş metin) */
export function imtiyazOku(x: unknown): Imtiyaz {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const v: Imtiyaz = { ...BOS_IMTIYAZ };
  for (const k of IMTIYAZ_ALANLARI) v[k] = typeof o[k] === "string" ? (o[k] as string) : "";
  v.sayfa_acik = o.sayfa_acik === true;
  v.kart_acik = o.kart_acik === true;
  return v;
}

/** Kaydedilecek yama: yalnız değişen alanlar (metin kırpılmış) */
export function imtiyazYamasi(once: Imtiyaz, sonra: Imtiyaz): Record<string, string | boolean> {
  const y: Record<string, string | boolean> = {};
  for (const k of IMTIYAZ_ALANLARI) {
    const a = once[k].trim();
    const b = sonra[k].trim();
    if (a !== b) y[k] = b;
  }
  if (once.sayfa_acik !== sonra.sayfa_acik) y.sayfa_acik = sonra.sayfa_acik;
  if (once.kart_acik !== sonra.kart_acik) y.kart_acik = sonra.kart_acik;
  return y;
}

/** Türkçe başlıktan adres önerisi (sunucudaki slugify ile aynı kural; kesme işareti ayırmaz) */
export function adresOner(t: string): string {
  return t
    .replace(/['’‘`´]/g, "")
    .replace(/[ğĞ]/g, "g").replace(/[üÜ]/g, "u").replace(/[şŞ]/g, "s").replace(/[ıİ]/g, "i")
    .replace(/[öÖ]/g, "o").replace(/[çÇ]/g, "c").replace(/[âÂ]/g, "a").replace(/[îÎ]/g, "i").replace(/[ûÛ]/g, "u")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** İmtiyaz sahibi adresinin biçimi (çakışmayı sunucu söyler) */
export function kokAdresBicimSorunu(s: string): string | null {
  const v = s.trim();
  if (!v) return null;
  if (v.length < 3) return "Adres en az 3 karakter olmalı";
  if (v.length > 60) return "Adres en çok 60 karakter olabilir";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) return "Yalnız küçük harf, rakam ve tire kullanılabilir (ör. ayse-yilmaz)";
  if (/^[0-9-]+$/.test(v)) return "Adres yalnız rakamdan oluşamaz";
  return null;
}

/** Haber adresi biçimi (admin_slug_kontrol ile aynı kural) */
export function haberAdresiBicimSorunu(s: string): string | null {
  const v = s.trim();
  if (!v) return "Adres boş olamaz";
  if (v.length < 3) return "En az 3 karakter olmalı";
  if (v.length > 160) return "En fazla 160 karakter";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) return "Yalnızca küçük harf, rakam ve tire kullanılabilir";
  if (/^taslak-[0-9a-f]{8}-[0-9a-f]{3}$/.test(v)) return "Bu biçim geçici taslak adresi; başka bir adres yaz";
  return null;
}

/** Haberin geçici (taslak) adresi mi — panel bunu adres alanında göstermez, başlıktan öneri yapar */
export function geciciAdres(s: string | null | undefined): boolean {
  return typeof s === "string" && /^taslak-[0-9a-f]{8}-[0-9a-f]{3}$/.test(s);
}

/** Başlıktan haber adresi önerisi (en çok 100 karakter, kelime sınırında) */
export function haberAdresiOner(baslik: string): string {
  let v = adresOner(baslik);
  if (v.length > 100) {
    v = v.slice(0, 100);
    if (v.includes("-")) v = v.replace(/-[^-]*$/, "");
  }
  return v.replace(/^-+|-+$/g, "");
}

/** Doğum tarihi alanı: boş ya da 1900–bugün arası YYYY-AA-GG */
export function dogumTarihiSorunu(s: string, bugun: Date = new Date()): string | null {
  const v = s.trim();
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "Doğum tarihi geçersiz";
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return "Doğum tarihi geçersiz";
  const son = new Date(Date.UTC(bugun.getUTCFullYear(), bugun.getUTCMonth(), bugun.getUTCDate()));
  if (d.getTime() < Date.UTC(1900, 0, 1) || d.getTime() > son.getTime()) return "Doğum tarihi 1900 ile bugün arasında olmalı";
  return null;
}
