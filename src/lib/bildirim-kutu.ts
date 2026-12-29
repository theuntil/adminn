/* ══════════════════════════════════════════════════════════════
   KİŞİSEL BİLDİRİM KUTUSU — panel (yama 313)

   Site, uygulama ve panel AYNI uçları kullanıyor: bildirimlerim,
   bildirim_okunmamis_sayi, bildirim_okundu, bildirim_sil,
   bildirim_tercihlerim, bildirim_tercih_kaydet. Metin veritabanında
   üretiliyor (bildirim_metni); burada yalnız adres eşlemesi, zaman
   biçimi ve tür süzgeci var. Saf işlevler: sınavı tsx ile koşuyor.
   ══════════════════════════════════════════════════════════════ */

import { rotaBul, type Rota } from "../prototip/rota";
import { sayfaIzinli, type Izinler } from "./yetki";
import { servisHedefi } from "./servis-tanim";

export interface KutuSatiri {
  id: string;
  tur: string;
  tur_ad: string | null;
  panel_turu: boolean;
  aktor_sayisi: number;
  okundu: boolean;
  zaman: string;
  yol: string;
  panel_yol: string | null;
  article_id: string | null;
  metin: { baslik: string; metin: string };
  aktor: { ad: string | null; username: string | null; avatar: string | null } | null;
  haber: { id: string; title: string; slug: string } | null;
  comment_id: string | null;
}

export interface KutuListesi {
  satirlar: KutuSatiri[];
  okunmamis: number;
  sonraki: string | null;
}

export interface TurTercihi {
  ad: string;
  aciklama: string | null;
  sira: number;
  panel: boolean;
  kapatilamaz: boolean;
  uygulama: boolean;
  push: boolean;
  push_mumkun: boolean;
  eposta: boolean;
  eposta_mumkun: boolean;
}

export interface Tercihler {
  turler: Record<string, TurTercihi>;
  sessiz_bas: number | null;
  sessiz_bit: number | null;
  push_acik: boolean;
}

/**
 * Bu izinlerle sayfa açılabilir mi — yama 315: kabuktaki izinliRota ile AYNI kural
 * (lib/yetki.ts SAYFA_IZNI). Eskiden burada rol başına elle yazılmış ikinci bir liste vardı.
 */
export function sayfaAcilabilir(izinler: Izinler, sayfa: string): boolean {
  return sayfaIzinli(izinler, sayfa);
}

export type KutuHedefi = { tur: "panel"; rota: Rota } | { tur: "site"; adres: string } | { tur: "yok" };

const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SITE_YOLU = /^\/haber\/[a-z0-9][a-z0-9-]{0,200}(#[a-z0-9-]{1,80})?$/i;

/**
 * Bildirim satırı → gidilecek yer.
 *  1) Veritabanı panel yolu yazdıysa (ekip türleri) o; izin açmıyorsa kutuda kalır.
 *  2) Yazar türleri haberin panel sayfasına.
 *  3) Okur türleri sitedeki habere (yeni sekme); site adresi bilinmiyorsa kutu.
 * ⚠ Yalnız bilinen biçimler: dış adres ya da "//" açık yönlendirme olmasın.
 */
export function kutuHedefi(s: Pick<KutuSatiri, "tur" | "panel_yol" | "article_id" | "yol">, izinler: Izinler, siteKoku?: string | null): KutuHedefi {
  const py = (s.panel_yol ?? "").trim();
  if (py.startsWith("/") && !py.startsWith("//") && py.length <= 200 && !/[\s<>"'\\]/.test(py)) {
    let r = rotaBul(py);
    /* 37: sağlayıcı uyarısı `/servisler/<sağlayıcı>` yazar; servis kartına (ya da yönetildiği sayfaya) çevrilir */
    if (r.page === "serviceDetail" || (r.page === "services" && r.id)) r = servisHedefi(r.id) as Rota;
    return sayfaAcilabilir(izinler, r.page) ? { tur: "panel", rota: r } : { tur: "yok" };
  }
  /* 32 (M-02): kaynağı değişen haber doğrudan haberin kendisini açar */
  if (["haber_yorum", "haber_begeni", "haber_karar", "haber_inceleme"].includes(s.tur) && s.article_id && KIMLIK.test(s.article_id)) {
    return sayfaAcilabilir(izinler, "newsDetail") ? { tur: "panel", rota: { page: "newsDetail", id: s.article_id } } : { tur: "yok" };
  }
  if (s.tur === "guvenlik") return { tur: "panel", rota: { page: "profile", id: null } };
  const kok = (siteKoku ?? "").trim().replace(/\/+$/, "");
  const y = (s.yol ?? "").trim();
  if (/^https:\/\/[^\s/"'<>]+$/i.test(kok) && SITE_YOLU.test(y)) return { tur: "site", adres: kok + y };
  return { tur: "yok" };
}

/** "az önce", "5 dk", "3 sa", "dün", "12 Ara" — panel Türkçe */
export function goreliZaman(iso: string, simdi: number = Date.now()): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const fark = Math.max(0, simdi - t);
  const dk = Math.floor(fark / 60_000);
  if (dk < 1) return "az önce";
  if (dk < 60) return `${dk} dk`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa`;
  const gun = Math.floor(sa / 24);
  if (gun === 1) return "dün";
  if (gun < 7) return `${gun} gün`;
  const d = new Date(t);
  const yil = new Date(simdi).getFullYear() === d.getFullYear();
  return d.toLocaleDateString("tr-TR", yil ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
}

/** Rozet metni: 0 → "", 1..99 → sayı, fazlası "99+" */
export function rozet(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "";
  return n > 99 ? "99+" : String(Math.floor(n));
}

/** Tür süzgeci düğmeleri: kişinin alabildiği türler, sırayla (kutuda tek tür varsa süzgeç gereksiz) */
export function turSuzgecleri(t: Tercihler | null): Array<{ kod: string; ad: string }> {
  if (!t) return [];
  return Object.entries(t.turler)
    .sort(([ka, a], [kb, b]) => a.sira - b.sira || ka.localeCompare(kb))
    .map(([kod, v]) => ({ kod, ad: v.ad }));
}

/** RPC yanıtını güvenli biçime çevirir (eksik alan → varsayılan) */
export function listeyiOku(x: unknown): KutuListesi {
  const o = (x && typeof x === "object" ? x : {}) as Partial<KutuListesi>;
  const satirlar = Array.isArray(o.satirlar) ? (o.satirlar as KutuSatiri[]).filter((s) => s && typeof s.id === "string") : [];
  return { satirlar, okunmamis: Number(o.okunmamis ?? 0) || 0, sonraki: typeof o.sonraki === "string" ? o.sonraki : null };
}

export function tercihleriOku(x: unknown): Tercihler | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Partial<Tercihler>;
  if (!o.turler || typeof o.turler !== "object") return null;
  return {
    turler: o.turler as Record<string, TurTercihi>,
    sessiz_bas: typeof o.sessiz_bas === "number" ? o.sessiz_bas : null,
    sessiz_bit: typeof o.sessiz_bit === "number" ? o.sessiz_bit : null,
    push_acik: o.push_acik !== false,
  };
}

/** Tür simgesi (SVG yol verisi) — bilinmeyen tür genel zil */
export function turSimgesi(tur: string): string {
  switch (tur) {
    case "yorum_yaniti": case "haber_yorum": case "yorum_karar":
      return "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z";
    case "yorum_begeni": case "haber_begeni":
      return "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";
    case "yeni_takipci": case "davet_kabul":
      return "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 8v6M22 11h-6";
    case "takip_haber": case "haber_onay_bekliyor": case "haber_karar":
      return "M4 5h12v14H6a2 2 0 0 1-2-2zM16 9h4v8a2 2 0 0 1-2 2M8 9h4M8 13h4";
    case "sikayet_yeni":
      return "M5 21V4M5 4h11l-2 4 2 4H5";
    case "saglayici_hata": case "haber_inceleme":
      return "M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z";
    case "reklam_durum":
      return "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6";
    case "guvenlik":
      return "M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z";
    case "olay_anahtari_red":
      return "M15 7a3 3 0 1 1-2.6 4.5L5 19H3v-2l1-1h2v-2h2l1.5-1.5A3 3 0 0 1 15 7z";
    case "posta_yeni":
      return "M3 6h18v12H3zM3 7l9 6 9-6";
    default:
      return "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0";
  }
}

/* ── 61: anlık bildirim kartları ── */

const zamanMs = (iso: string): number => { const t = Date.parse(iso); return Number.isFinite(t) ? t : 0; };

/** Listedeki en yeni bildirim zamanı (sunucu saati; ms) — taban, öncekinden geri gitmez */
export function enYeniZaman(satirlar: readonly Pick<KutuSatiri, "zaman">[], onceki: number): number {
  return satirlar.reduce((m, s) => Math.max(m, zamanMs(s.zaman)), onceki);
}

/**
 * Tabandan (son bakılan en yeni zaman) yeni ve okunmamış bildirimler, en yeni önce, en çok `enCok`.
 * Gruplanan bildirim (ör. "3 yeni e-posta") güncellenince zamanı ilerler: yeniden kart olur.
 * Karşılaştırma yalnız sunucu saatleriyle (tarayıcı saati kayık olsa da kaçmaz, yinelenmez).
 */
export function yeniBildirimler<T extends Pick<KutuSatiri, "zaman" | "okundu">>(satirlar: readonly T[], taban: number, enCok = 3): T[] {
  return satirlar.filter((s) => !s.okundu && zamanMs(s.zaman) > taban)
    .sort((a, b) => zamanMs(b.zaman) - zamanMs(a.zaman)).slice(0, Math.max(0, enCok));
}

/** Yeni e-posta bildiriminin kutusu ve iletisi (panel yolu: /mail/kutu:<adres>:<ileti>); biçim dışıysa null */
export function postaBildirimHedefi(panelYol: string | null | undefined): { adres: string; ileti: string } | null {
  const m = /^\/mail\/kutu:([^\s/:@]{1,64}@[^\s/:@]{1,190}):([A-Za-z0-9_-]{1,64})$/.exec((panelYol ?? "").trim());
  return m ? { adres: m[1]!.toLowerCase(), ileti: m[2]! } : null;
}

/** Tür rengi: ekip uyarıları sarı/kırmızı, güvenlik koyu, diğerleri panelin rengi (61: kişinin panel rengi; CSS değişkeni) */
export function turRengi(tur: string): { bg: string; fg: string } {
  if (tur === "saglayici_hata" || tur === "olay_anahtari_red") return { bg: "#FBE6E7", fg: "#CB272F" };
  if (tur === "guvenlik") return { bg: "var(--kb-ana, #163300)", fg: "var(--kb-vurgu-yazi, #9FE870)" };
  if (tur === "sikayet_yeni" || tur === "haber_onay_bekliyor" || tur === "haber_inceleme") return { bg: "#FFF1D1", fg: "#7A5300" };
  return { bg: "var(--kb-yumusak, #E2F6D5)", fg: "var(--kb-ana, #163300)" };
}
