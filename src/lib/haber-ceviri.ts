/**
 * Haber çevirileri (45) — panel formu ↔ `admin_haber_detay.ceviriler` ↔ kayıt yükü.
 *
 * Form çevirileri DİL KODUYLA tutar (`{ en: {title, spot, body} }`). Önceden dil
 * ADIYLA (English, Deutsch…) ve koda gömülü altı dillik bir tabloyla tutuluyordu;
 * sitenin dilleri `diller` tablosuna taşınınca (yama 314) panel hiçbir dili
 * göremedi, "Diller" bölümü boş kaldı. Diller artık `public_diller()`dan gelir.
 *
 * Silme: "Temizle" denen çeviri kayıtta BOŞ gönderilir ve sunucu satırı siler
 * (yama 328). Yalnız formun açılışta gördüğü (ya da son kayıtta yazdığı)
 * diller silinebilir: başka birinin (ör. yapay zekânın) sonradan eklediği
 * çeviriye dokunulmaz.
 */

export type Ceviri = { title: string; spot: string; body: string; ai?: boolean };
export type CeviriSatiri = { locale: string; baslik: string; ozet: string; icerik: string };

/** Sitenin dil kodu (diller.kod: 2–3 küçük harf); Türkçe haberin asıl dili, çeviri değil */
export function ceviriDiliMi(kod: unknown): kod is string {
  return typeof kod === "string" && /^[a-z]{2,3}$/.test(kod) && kod !== "tr";
}

const metin = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

/** `admin_haber_detay › ceviriler` → form (başlığı olmayan satır formda açılmaz) */
export function cevirileriOku(liste: unknown): Record<string, Ceviri> {
  const tr: Record<string, Ceviri> = {};
  if (!Array.isArray(liste)) return tr;
  for (const c of liste) {
    if (!c || typeof c !== "object") continue;
    const o = c as Record<string, unknown>;
    if (!ceviriDiliMi(o.locale) || !metin(o.baslik).trim()) continue;
    tr[o.locale] = { title: metin(o.baslik), spot: metin(o.ozet), body: metin(o.icerik) };
  }
  return tr;
}

/** Formda dolu sayılan çeviri: başlık ya da spot yazılmış (kayıt öncesiyle aynı kural) */
export function doluDiller(tr: unknown): string[] {
  if (!tr || typeof tr !== "object") return [];
  return Object.entries(tr as Record<string, unknown>)
    .filter(([kod, c]) => ceviriDiliMi(kod) && !!c && typeof c === "object"
      && (metin((c as Record<string, unknown>).title).trim() !== "" || metin((c as Record<string, unknown>).spot).trim() !== ""))
    .map(([kod]) => kod)
    .sort();
}

/**
 * Kayıt yükü: dolu çeviriler + formun bildiği ama artık boş olanlar (boş satır = sil).
 * `ilk`: açılışta (ya da son başarılı kayıtta) dolu olan diller.
 */
export function ceviriYuku(tr: unknown, ilk: unknown): CeviriSatiri[] {
  const t = (tr && typeof tr === "object" ? tr : {}) as Record<string, Record<string, unknown>>;
  const dolu = doluDiller(t);
  const yuk: CeviriSatiri[] = dolu.map((kod) => ({
    locale: kod,
    baslik: metin(t[kod]?.title).trim(),
    ozet: metin(t[kod]?.spot).trim(),
    icerik: metin(t[kod]?.body).trim(),
  }));
  const eski = Array.isArray(ilk) ? ilk.filter(ceviriDiliMi) : [];
  for (const kod of [...new Set(eski)].sort()) {
    if (!dolu.includes(kod)) yuk.push({ locale: kod, baslik: "", ozet: "", icerik: "" });
  }
  return yuk;
}

export type SiteDili = { kod: string; ad: string; yon: "ltr" | "rtl"; bayrak: string };

/** `public_diller()` → çeviri yazılabilecek diller (yayındaki, Türkçe dışı; sıra korunur) */
export function siteDilleriOku(x: unknown): SiteDili[] {
  if (!Array.isArray(x)) return [];
  const l: SiteDili[] = [];
  for (const d of x) {
    if (!d || typeof d !== "object") continue;
    const o = d as Record<string, unknown>;
    if (!ceviriDiliMi(o.kod) || l.some((y) => y.kod === o.kod)) continue;
    const ad = metin(o.ad).trim() || o.kod.toUpperCase();
    l.push({
      kod: o.kod, ad,
      yon: o.yon === "rtl" ? "rtl" : "ltr",
      bayrak: typeof o.bayrak === "string" && /^[a-z]{2}$/.test(o.bayrak) ? o.bayrak : "",
    });
  }
  return l;
}
