/**
 * 33 — PANEL GİRİŞİ: ekrandan bağımsız kurallar (components/admin/giris/GirisEkrani).
 *
 * Hatırlanan hesap kartı (kb_panel_hesap) yalnız ad, e-posta, profil görseli adresi ve "geçiş anahtarı var" bilgisini
 * tutar; şifre ya da oturum anahtarı tutulmaz. "Beni hatırla" kapalı girişte kart silinir.
 */

export const HESAP_ANAHTARI = "kb_panel_hesap";
export const EPOSTA_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export interface HatirlananHesap {
  ad: string;
  eposta: string;
  pk: boolean;
  avatar: string | null;
}

interface Depo {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

/** Eski biçim ({name, email, pk}) de okunur */
export function hesapCoz(ham: string | null): HatirlananHesap | null {
  if (!ham) return null;
  try {
    const h = JSON.parse(ham) as Record<string, unknown> | null;
    if (!h || typeof h !== "object") return null;
    const eposta = String(h.eposta ?? h.email ?? "").trim().toLowerCase();
    if (!EPOSTA_RE.test(eposta) || eposta.length > 254) return null;
    const ad = String(h.ad ?? h.name ?? "").trim().slice(0, 120);
    const av = typeof h.avatar === "string" && /^https:\/\//i.test(h.avatar) ? h.avatar.slice(0, 500) : null;
    return { ad, eposta, pk: h.pk === true, avatar: av };
  } catch {
    return null;
  }
}

export function hesapOku(depo: Depo | null | undefined): HatirlananHesap | null {
  try { return depo ? hesapCoz(depo.getItem(HESAP_ANAHTARI)) : null; } catch { return null; }
}

export function hesapYaz(depo: Depo | null | undefined, h: HatirlananHesap): void {
  try { depo?.setItem(HESAP_ANAHTARI, JSON.stringify({ ad: h.ad, eposta: h.eposta, pk: h.pk, avatar: h.avatar })); } catch { /* gizli kip */ }
}

export function hesapSil(depo: Depo | null | undefined): void {
  try { depo?.removeItem(HESAP_ANAHTARI); } catch { /* gizli kip */ }
}

/** "Ayşe Nur Kaya" → "AK"; boşsa e-postanın ilk harfi */
export function basHarfler(ad: string, eposta = ""): string {
  const p = ad.trim().split(/\s+/).filter(Boolean);
  const h = p.length > 1 ? (p[0]![0] ?? "") + (p[p.length - 1]![0] ?? "") : (p[0] ?? "").slice(0, 2);
  return (h || eposta.slice(0, 1)).toLocaleUpperCase("tr-TR");
}

/** Yedek kod: 10 karakter (2-9, I/O hariç büyük harf); boşluk ve tire yok sayılır. Geçersizse null. */
export function yedekKoduNormal(k: string): string | null {
  const x = String(k ?? "").replace(/[\s-]/g, "").toUpperCase();
  return /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(x) ? x : null;
}

/** Yazarken: "ABCDE-FGHIJ" biçimine getirir (en fazla 10 karakter) */
export function yedekKoduBicim(k: string): string {
  const x = String(k ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 10);
  return x.length > 5 ? `${x.slice(0, 5)}-${x.slice(5)}` : x;
}

export type GirisHatasi =
  | { tur: "kilit_sunucu" }
  | { tur: "ag" }
  | { tur: "kilit_yerel" }
  | { tur: "yanlis"; kalan: number };

/**
 * Şifre girişinin hatası: sunucu kilidi (kimlik kancası 15 dk), ağ, yerel deneme sınırı (30 sn bekletme).
 * @param deneme  bu hatayla birlikte art arda yanlış deneme sayısı
 * @param sinir   paneldeki "hatalı giriş sınırı" (3–10; yoksa 5)
 */
export function girisHatasi(mesaj: string, deneme: number, sinir: number): GirisHatasi {
  if (/çok fazla hatalı deneme|too many/i.test(mesaj)) return { tur: "kilit_sunucu" };
  if (/fetch|network|failed to fetch|load failed/i.test(mesaj)) return { tur: "ag" };
  const lim = sinir >= 3 && sinir <= 10 ? sinir : 5;
  if (deneme >= lim) return { tur: "kilit_yerel" };
  return { tur: "yanlis", kalan: lim - deneme };
}

export const EKIP_DISI = "Bu hesabın panele erişimi yok. Ekipteysen yöneticinden davet bağlantısı iste.";

/** İki adım kurulumunda gizli anahtar: "JBSW Y3DP EHPK 3PXP" (elle yazması kolay olsun diye dörtlü gruplar) */
export const gizliGruplu = (g: string): string => g.replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim();

/** Yedek kodların indirilecek metni */
export function yedekMetni(site: string, eposta: string, kodlar: readonly string[]): string {
  return [`${site || "Panel"} — iki adımlı doğrulama yedek kodları`, eposta, "", ...kodlar, "",
    "Her kod bir kez kullanılır. Telefonuna ulaşamazsan girişte \"Yedek kod kullan\" de."].join("\n");
}
