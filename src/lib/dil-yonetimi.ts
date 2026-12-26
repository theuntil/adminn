/**
 * Ayarlar › Dil (yama 314) — saf yardımcılar (ekran: components/admin/dil/DilYonetimi.tsx).
 *
 * Sitenin dilleri veritabanında (`diller`): eklenir, yapay zekâyla çevrilir, incelenir,
 * yayınlanır, varsayılan yapılır, silinir. Türkçe temel dil: metinlerin kaynağı.
 * Buradaki işlevler sunucu yanıtını doğrular ve ekranın hesaplarını yapar; ağ yok.
 */

import { bayrakVar as varsayilanBayrak } from "./bayraklar";

export type DilDurumu = "taslak" | "yayinda";
export type MetinDurumu = "elle" | "makine" | "incelendi";
export type IsDurumu = "bekliyor" | "calisiyor" | "bitti" | "hata" | "iptal";

export interface DilYollari {
  seg?: Record<string, string>;
  hizmet?: Record<string, string>;
  hesap?: Record<string, string>;
}

export interface CeviriIsi {
  id: number;
  durum: IsDurumu;
  kapsam: "eksik" | "hepsi";
  toplam: number;
  yapilan: number;
  atlanan: number;
  hata: string | null;
  /** işin açıldığı an (geçen süre için) */
  olusturuldu: string | null;
}

export interface DilSatiri {
  kod: string;
  ad: string;
  adTr: string | null;
  yon: "ltr" | "rtl";
  etiket: string;
  bayrak: string | null;
  durum: DilDurumu;
  varsayilan: boolean;
  sira: number;
  yollar: Required<DilYollari>;
  /** çevrilecek metin sayısı (yerleşik dilde posta/bildirim kalıpları hariç) */
  kaynak: number;
  /** kodda yerleşik metni olan dil (tr, en, ar, ru): posta ve bildirim kalıpları koddan */
  yerlesik: boolean;
  cevrilen: number;
  makine: number;
  eski: number;
  degisen: number;
  is: CeviriIsi | null;
}

/** Haberlerin yapay zekâ çevirisi (ai_settings): hangi dillere */
export interface HaberCevirisi {
  acik: boolean;
  ceviri: boolean;
  baslik: boolean;
  diller: string[];
  baslikDilleri: string[];
}

export interface DilOzeti {
  temel: string;
  diller: DilSatiri[];
  /** yapay zekâ sağlayıcısı bağlı ve açık */
  yz: boolean;
  son: { zaman: string; kim: string | null } | null;
  temelYollar: Required<DilYollari>;
  yedekYollar: Required<DilYollari>;
  ai: HaberCevirisi | null;
}

export interface MetinSatiri {
  anahtar: string;
  grup: "site" | "posta" | "bildirim" | "sablon";
  temel: string;
  ceviri: string | null;
  durum: MetinDurumu | null;
  /** çeviri yapıldıktan sonra Türkçesi değişti */
  eski: boolean;
}

const sayi = (x: unknown, yedek = 0): number => (typeof x === "number" && Number.isFinite(x) ? x : yedek);
const metin = (x: unknown): string => (typeof x === "string" ? x : "");
const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});

function grupOku(x: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(nesne(x))) if (typeof v === "string") out[k] = v;
  return out;
}

function yollarOku(x: unknown): Required<DilYollari> {
  const o = nesne(x);
  return { seg: grupOku(o.seg), hizmet: grupOku(o.hizmet), hesap: grupOku(o.hesap) };
}

function isOku(x: unknown): CeviriIsi | null {
  const o = nesne(x);
  const durum = metin(o.durum) as IsDurumu;
  if (!["bekliyor", "calisiyor", "bitti", "hata", "iptal"].includes(durum)) return null;
  return {
    id: sayi(o.id),
    durum,
    kapsam: o.kapsam === "hepsi" ? "hepsi" : "eksik",
    toplam: sayi(o.toplam),
    yapilan: sayi(o.yapilan),
    atlanan: sayi(o.atlanan),
    hata: typeof o.hata === "string" && o.hata ? o.hata : null,
    olusturuldu: typeof o.olusturuldu === "string" ? o.olusturuldu : null,
  };
}

/**
 * 36: yapay zekânın çeviriye hazır olup olmadığı — sağlayıcı bağlı VE yapay zekâ açık (ai_settings.is_enabled).
 * Önceden yalnız sağlayıcıya bakılıyordu: düğme açık görünüp işçi "kapalı" diyerek işi bitiriyordu.
 */
export type YzDurumu = "hazir" | "kapali" | "bagli_degil";
export function yzDurumu(o: Pick<DilOzeti, "yz" | "ai">): YzDurumu {
  if (!o.yz) return "bagli_degil";
  return o.ai?.acik ? "hazir" : "kapali";
}

/** Çeviri işinin ekranda anlatımı */
export function isAsamasi(is: CeviriIsi): { yuzde: number; metin: string } {
  const bitti = is.yapilan + is.atlanan;
  const yuzde = is.toplam ? Math.min(100, Math.floor((bitti / is.toplam) * 100)) : 0;
  if (is.durum === "bekliyor") return { yuzde: 0, metin: "Sırada" };
  if (bitti === 0) return { yuzde, metin: `Yapay zekâ ${is.toplam.toLocaleString("tr-TR")} metni çeviriyor` };
  return { yuzde, metin: `Çevriliyor · ${bitti.toLocaleString("tr-TR")} / ${is.toplam.toLocaleString("tr-TR")}` };
}

/** admin_diller() yanıtı */
export function ozetOku(x: unknown): DilOzeti {
  const o = nesne(x);
  const diller = (Array.isArray(o.diller) ? o.diller : [])
    .map((h): DilSatiri | null => {
      const d = nesne(h);
      const kod = metin(d.kod);
      if (!/^[a-z]{2,3}$/.test(kod)) return null;
      return {
        kod,
        ad: metin(d.ad) || kod.toUpperCase(),
        adTr: metin(d.ad_tr) || null,
        yon: d.yon === "rtl" ? "rtl" : "ltr",
        etiket: metin(d.etiket) || kod,
        bayrak: /^[a-z]{2}$/.test(metin(d.bayrak)) ? metin(d.bayrak) : null,
        durum: d.durum === "yayinda" ? "yayinda" : "taslak",
        varsayilan: d.varsayilan === true,
        sira: sayi(d.sira, 100),
        yollar: yollarOku(d.yollar),
        kaynak: sayi(d.kaynak),
        yerlesik: d.yerlesik === true,
        cevrilen: sayi(d.cevrilen),
        makine: sayi(d.makine),
        eski: sayi(d.eski),
        degisen: sayi(d.degisen),
        is: isOku(d.is),
      };
    })
    .filter((d): d is DilSatiri => d !== null);
  const son = nesne(o.son);
  const ai = nesne(o.ai);
  const kodlar = (x: unknown) => (Array.isArray(x) ? x.filter((k): k is string => typeof k === "string" && /^[a-z]{2,3}$/.test(k)) : []);
  return {
    temel: metin(o.temel) || "tr",
    diller,
    yz: o.yz === true,
    son: typeof son.zaman === "string" ? { zaman: son.zaman, kim: typeof son.kim === "string" ? son.kim : null } : null,
    temelYollar: yollarOku(o.temel_yollar),
    yedekYollar: yollarOku(o.yedek_yollar),
    ai: o.ai && typeof o.ai === "object"
      ? { acik: ai.acik === true, ceviri: ai.ceviri === true, baslik: ai.baslik === true, diller: kodlar(ai.diller), baslikDilleri: kodlar(ai.baslik_dilleri) }
      : null,
  };
}

/** Dil listesine ekle/çıkar (sıra korunur, yineleme yok) */
export function listeDegis(liste: string[], kod: string, acik: boolean): string[] {
  const temiz = liste.filter((k) => k !== kod);
  return acik ? [...temiz, kod] : temiz;
}

/** admin_dil_metinleri(dil) yanıtı: [anahtar, grup, temel, çeviri, durum, eski] */
export function metinleriOku(x: unknown): MetinSatiri[] {
  const liste = Array.isArray(nesne(x).metinler) ? (nesne(x).metinler as unknown[]) : [];
  const out: MetinSatiri[] = [];
  for (const h of liste) {
    if (!Array.isArray(h) || typeof h[0] !== "string") continue;
    const grup = ["site", "posta", "bildirim", "sablon"].includes(h[1]) ? (h[1] as MetinSatiri["grup"]) : "site";
    const durum = ["elle", "makine", "incelendi"].includes(h[4]) ? (h[4] as MetinDurumu) : null;
    out.push({ anahtar: h[0], grup, temel: metin(h[2]), ceviri: typeof h[3] === "string" ? h[3] : null, durum, eski: h[5] === true });
  }
  return out;
}

/** Yerleşik dilde posta ve bildirim kalıpları koddan gelir: listede gösterilmez, sayılmaz */
export function gorunenMetinler(satirlar: MetinSatiri[], dil: DilSatiri): MetinSatiri[] {
  return dil.yerlesik && dil.kod !== "tr" ? satirlar.filter((s) => s.grup === "site" || s.grup === "sablon") : satirlar;
}

/** Yüzde (0–100) */
export function tamamlanma(d: Pick<DilSatiri, "cevrilen" | "kaynak" | "kod">, temel = "tr"): number {
  if (d.kod === temel) return 100;
  if (d.kaynak <= 0) return 0;
  return Math.max(0, Math.min(100, Math.floor((d.cevrilen / d.kaynak) * 100)));
}

export const isSuruyor = (is: CeviriIsi | null): boolean => !!is && (is.durum === "bekliyor" || is.durum === "calisiyor");

/* ── yer tutucular: {ad}, {n} … çeviride aynı kalmalı ───────────────────── */

/*
 * Yer tutucular: {ad} (site, bildirim) ve {{ad}} (e-posta şablonu) AYRI sayılır — "{{ad}}"
 * yerine "{ad}" yazan çeviri e-postada doldurulmaz. İşçideki karşılığı: haber-bot
 * src/ai/dil-cevirmen.ts `degiskenler` (aynı desen; yapay zekâ çevirisi de böyle süzülüyor).
 */
const YER_TUTUCU = /\{\{[A-Za-z_][A-Za-z0-9_]*\}\}|\{[A-Za-z_][A-Za-z0-9_]*\}/g;

export function yerTutucular(s: string): string[] {
  return (s.match(YER_TUTUCU) ?? []).slice().sort();
}

export function yerTutucuUyumlu(temel: string, ceviri: string): boolean {
  if (!ceviri.trim()) return true;
  return yerTutucular(temel).join("|") === yerTutucular(ceviri).join("|");
}

/* ── grup adları ──────────────────────────────────────────────────────── */

const BOLUM: Record<string, string> = {
  nav: "Menü", home: "Ana sayfa", article: "Haber", comments: "Yorum", auth: "Üyelik", profile: "Profil",
  bildirim: "Bildirim", bulten: "Bülten", search: "Arama", konu: "Konu", services: "Servisler", srv: "Hizmet sayfaları",
  stats: "İstatistik", footer: "Alt bilgi", common: "Genel", gomu: "Gömülü içerik", sikayet: "Şikâyet",
  admin: "Yönetim", panel: "Panel", editor: "Editör", posta: "E-posta", bildirim_metni: "Bildirim kutusu", sablon: "E-posta şablonu",
};

export function bolumAdi(anahtar: string): string {
  const ilk = anahtar.split(".")[0] ?? "";
  return BOLUM[ilk] ?? (ilk ? ilk.charAt(0).toLocaleUpperCase("tr") + ilk.slice(1) : "Diğer");
}

/* ── yeni dil önerisi (tarayıcının dil bilgisinden; hazır dil listesi yok) ───── */

const SAGDAN_SOLA = new Set(["ar", "fa", "he", "ur", "ps", "ckb", "dv", "yi", "sd", "ug", "syr", "ku"]);

export interface DilOnerisi { kod: string; ad: string; adTr: string; yon: "ltr" | "rtl"; etiket: string; bayrak: string }

/** "fr" → { ad: "français", adTr: "Fransızca", yon: "ltr", etiket: "fr-FR", bayrak: "fr" } */
export function dilOnerisi(hamKod: string): DilOnerisi | null {
  const kod = hamKod.trim().toLowerCase();
  if (!/^[a-z]{2,3}$/.test(kod)) return null;
  let ad = kod, adTr = kod, etiket = kod, bayrak = "";
  try {
    const kendi = new Intl.DisplayNames([kod], { type: "language" }).of(kod);
    if (kendi && kendi.toLowerCase() !== kod) ad = kendi.charAt(0).toLocaleUpperCase(kod) + kendi.slice(1);
  } catch { /* tanınmayan kod: kod kalır */ }
  try {
    const tr = new Intl.DisplayNames(["tr"], { type: "language" }).of(kod);
    if (tr && tr.toLowerCase() !== kod) adTr = tr.charAt(0).toLocaleUpperCase("tr") + tr.slice(1);
  } catch { /* yok */ }
  try {
    const tam = new Intl.Locale(kod).maximize();
    if (tam.region && /^[A-Z]{2}$/.test(tam.region)) {
      etiket = `${kod}-${tam.region}`;
      bayrak = tam.region.toLowerCase();
    }
  } catch { /* yok */ }
  return { kod, ad, adTr, yon: SAGDAN_SOLA.has(kod) ? "rtl" : "ltr", etiket, bayrak };
}

/* ── 33: dil ekleme penceresinin listesi (ulke_dilleri + tarayıcının dil adları) ───────────── */

/** Haber sitelerinde en çok eklenenler: arama boşken başta */
export const SIK_DILLER: readonly string[] = ["en", "de", "fr", "ar", "ru", "es", "it", "fa", "az", "ku", "el", "bg", "nl", "uk", "ka", "ro", "zh", "ja"];

export interface KatalogDili extends DilOnerisi { sik: boolean; ulkeler: string[] }

/**
 * @param satirlar ulke_dilleri satırları (dil, ulke, sira)
 * @param mevcut   eklenmiş dil kodları (listede yer almaz)
 * @param bayrakVar  ülkenin bayrak dosyası var mı (öntanım: /assets/flags listesi)
 * Adı tarayıcıca bilinmeyen (kodla aynı dönen) diller atlanır. Bayrak: dilin olağan bölgesi (o dili konuşan ülkelerdense
 * ve bayrağı varsa), değilse bayrağı olan ilk ülke; hiçbirinin bayrağı yoksa olağan bölge (panel kodu yazar).
 */
export function dilKatalogu(satirlar: readonly { dil: string; ulke: string; sira?: number | null }[], mevcut: readonly string[],
  bayrakVar: (ulke: string) => boolean = varsayilanBayrak): KatalogDili[] {
  const ulkeler = new Map<string, { ulke: string; sira: number }[]>();
  for (const r of satirlar) {
    const dil = String(r.dil ?? "").toLowerCase(), ulke = String(r.ulke ?? "").toUpperCase();
    if (!/^[a-z]{2,3}$/.test(dil) || !/^[A-Z]{2}$/.test(ulke)) continue;
    const l = ulkeler.get(dil) ?? [];
    l.push({ ulke, sira: Number(r.sira ?? 0) || 0 });
    ulkeler.set(dil, l);
  }
  const var_ = new Set(mevcut.map((k) => k.toLowerCase()));
  const out: KatalogDili[] = [];
  for (const [kod, l] of ulkeler) {
    if (var_.has(kod)) continue;
    const o = dilOnerisi(kod);
    if (!o || o.adTr === kod) continue;
    const sirali = [...l].sort((a, b) => a.sira - b.sira || a.ulke.localeCompare(b.ulke)).map((x) => x.ulke);
    const olagan = o.bayrak.toUpperCase();
    const bayrakli = sirali.filter((u) => bayrakVar(u));
    const bayrak = (sirali.includes(olagan) && bayrakVar(olagan) ? olagan : bayrakli[0] ?? (sirali.includes(olagan) ? olagan : sirali[0] ?? olagan)).toLowerCase();
    out.push({ ...o, bayrak, etiket: `${kod}-${bayrak.toUpperCase()}`, sik: SIK_DILLER.includes(kod), ulkeler: sirali });
  }
  return out.sort((a, b) => (a.sik === b.sik
    ? (a.sik ? SIK_DILLER.indexOf(a.kod) - SIK_DILLER.indexOf(b.kod) : a.adTr.localeCompare(b.adTr, "tr"))
    : a.sik ? -1 : 1));
}

const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/** Türkçe adında, kendi dilindeki adında ya da kodunda arar (aksan ve büyük/küçük harf yok sayılır) */
export function dilAra(liste: readonly KatalogDili[], q: string): KatalogDili[] {
  const a = sade(q.trim());
  if (!a) return [...liste];
  const bas: KatalogDili[] = [], ic: KatalogDili[] = [];
  for (const d of liste) {
    const adlar = [sade(d.adTr), sade(d.ad), d.kod];
    if (d.kod === a || adlar.some((x) => x.startsWith(a))) bas.push(d);
    else if (adlar.some((x) => x.includes(a))) ic.push(d);
  }
  return [...bas, ...ic];
}

/* ── çeviri dosyası (çevirmene gönder / geri yükle) ──────────────────────── */

export function disaAktar(dil: string, ad: string, satirlar: MetinSatiri[], temelMi: boolean): Record<string, string | Record<string, string>> {
  const out: Record<string, string | Record<string, string>> = {
    _meta: {
      language: dil, name: ad, source: "tr", exported: new Date().toISOString().slice(0, 10),
      note: "Yalnız değerleri çevir. Anahtarları ve {süslü parantezli} değişkenleri değiştirme.",
    },
  };
  for (const s of satirlar) out[s.anahtar] = temelMi ? (s.ceviri ?? s.temel) : (s.ceviri ?? "");
  return out;
}

export interface IceAktarim {
  dil: string | null;
  metinler: Record<string, string>;
  bilinmeyen: string[];
  uyumsuz: string[];
  bos: number;
}

function duzlestir(o: unknown, onek: string, out: Record<string, unknown>): void {
  for (const [k, v] of Object.entries(nesne(o))) {
    if (k === "_meta" && !onek) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) duzlestir(v, `${onek}${k}.`, out);
    else out[`${onek}${k}`] = v;
  }
}

/** JSON metnini çöz: düz ya da iç içe; yalnız sitenin bildiği anahtarlar; değişken uyumu denetlenir */
export function iceAktarimCoz(text: string, satirlar: MetinSatiri[]): IceAktarim | { hata: string } {
  let veri: unknown;
  try { veri = JSON.parse(text); } catch { return { hata: "Dosya geçerli bir JSON değil" }; }
  if (!veri || typeof veri !== "object" || Array.isArray(veri)) return { hata: "Anahtar–değer çiftlerinden oluşan bir JSON bekleniyor" };
  const meta = nesne((veri as Record<string, unknown>)._meta);
  const dil = /^[a-z]{2,3}$/.test(metin(meta.language)) ? metin(meta.language) : null;
  const duz: Record<string, unknown> = {};
  duzlestir(veri, "", duz);
  const kaynak = new Map(satirlar.map((s) => [s.anahtar, s]));
  const out: IceAktarim = { dil, metinler: {}, bilinmeyen: [], uyumsuz: [], bos: 0 };
  for (const [k, v] of Object.entries(duz)) {
    const s = kaynak.get(k);
    if (!s) { out.bilinmeyen.push(k); continue; }
    if (typeof v !== "string" || !v.trim()) { out.bos++; continue; }
    if (!yerTutucuUyumlu(s.temel, v)) out.uyumsuz.push(k);
    out.metinler[k] = v.slice(0, 8000);
  }
  return out;
}

/* ── adres parçaları ─────────────────────────────────────────────────────── */

export const YOL_GRUPLARI: { grup: keyof DilYollari; ad: string; aciklama: string }[] = [
  { grup: "seg", ad: "Sayfalar", aciklama: "Arama, hesap, giriş gibi sayfaların adresi" },
  { grup: "hizmet", ad: "Hizmetler", aciklama: "Hava durumu, piyasalar, namaz vakitleri…" },
  { grup: "hesap", ad: "Hesap alt sayfaları", aciklama: "Yazarın yeni haber, düzenleme ve istatistik sayfaları" },
];

export const PARCA = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Ekrandaki değerlerden sunucuya gidecek değişiklik nesnesi (öntanımla aynı ya da boş olan gitmez) */
export function yolDegisikligi(
  girilen: Record<string, Record<string, string>>, ontanim: Required<DilYollari>,
): { yollar: DilYollari; hatali: string[] } {
  const yollar: DilYollari = {};
  const hatali: string[] = [];
  for (const { grup } of YOL_GRUPLARI) {
    const g = girilen[grup] ?? {};
    const o = ontanim[grup] ?? {};
    for (const [ad, ham] of Object.entries(g)) {
      const v = ham.trim().toLowerCase();
      if (!v || v === o[ad]) continue;
      if (!PARCA.test(v) || v.length > 40) { hatali.push(`${grup}.${ad}`); continue; }
      (yollar[grup] ??= {})[ad] = v;
    }
  }
  return { yollar, hatali };
}
