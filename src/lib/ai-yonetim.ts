/**
 * Servisler › Yapay zekâ (66) — panelin okuduğu yanıtların tipleri ve biçimleri.
 *
 * Kaynaklar: admin_ai_istatistik (günlük kullanım, kuyruk sayıları), admin_ai_isler (iş listesi), admin_ai_son_sonuclar,
 * admin_ai_kurallar, admin_ai_gorev_istatistik, ai_settings (admin_update_ai ile yazılır). Sunucu her alanı yeniden
 * denetler; burada yalnız güvenli okuma ve gösterim biçimleri.
 */
export type IsDurumu = "pending" | "running" | "done" | "failed" | "skipped" | "blocked";
export type IsTuru = "analiz" | "ceviri";

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const metin = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayiOku = (x: unknown): number => {
  const n = typeof x === "number" ? x : typeof x === "string" && x.trim() ? Number(x) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const sayiYaDaNull = (x: unknown): number | null => (x === null || x === undefined || x === "" ? null : Number.isFinite(Number(x)) ? Number(x) : null);
const metinler = (x: unknown): string[] => dizi(x).filter((e): e is string => typeof e === "string" && e.trim().length > 0);

/* ── kullanım istatistiği (admin_ai_istatistik) ─────────────────────────────── */
export interface GunlukKullanim { gun: string; cagri: number; hata: number; maliyet: number; tokensIn: number; tokensOut: number }
export interface ModelKullanimi { saglayici: string; model: string; cagri: number; basarili: number; hata: number; maliyet: number; ortMs: number | null }
export interface KuyrukSayilari { bekleyen: number; calisan: number; basarisiz: number; beklemede: number }
export interface Son24 { biten: number; hata: number; atlanan: number; ortMs: number | null; maliyet: number }
export interface Kullanim { gun: number; gunluk: GunlukKullanim[]; modeller: ModelKullanimi[]; kuyruk: KuyrukSayilari; son24: Son24 }

export function kullanimOku(x: unknown): Kullanim {
  const o = nesne(x);
  const k = nesne(o.kuyruk);
  const s = nesne(o.son_24s);
  return {
    gun: sayiOku(o.gun) || 0,
    gunluk: dizi(o.gunluk).flatMap((g) => {
      const r = nesne(g);
      const gun = metin(r.gun);
      return gun ? [{ gun, cagri: sayiOku(r.cagri), hata: sayiOku(r.hata), maliyet: sayiOku(r.maliyet), tokensIn: sayiOku(r.tokens_in), tokensOut: sayiOku(r.tokens_out) }] : [];
    }),
    modeller: dizi(o.saglayici).map((g) => {
      const r = nesne(g);
      return { saglayici: metin(r.saglayici) ?? "—", model: metin(r.model) ?? "—", cagri: sayiOku(r.cagri), basarili: sayiOku(r.basarili), hata: sayiOku(r.hata),
        maliyet: sayiOku(r.maliyet), ortMs: sayiYaDaNull(r.ort_ms) };
    }),
    kuyruk: { bekleyen: sayiOku(k.bekleyen), calisan: sayiOku(k.calisan), basarisiz: sayiOku(k.basarisiz), beklemede: sayiOku(k.beklemede) },
    son24: { biten: sayiOku(s.biten), hata: sayiOku(s.hata), atlanan: sayiOku(s.atlanan), ortMs: sayiYaDaNull(s.ort_ms), maliyet: sayiOku(s.maliyet) },
  };
}

/** Dönem toplamı */
export function kullanimToplami(g: readonly GunlukKullanim[]): { cagri: number; hata: number; maliyet: number; tokensIn: number; tokensOut: number } {
  return g.reduce((t, x) => ({ cagri: t.cagri + x.cagri, hata: t.hata + x.hata, maliyet: t.maliyet + x.maliyet, tokensIn: t.tokensIn + x.tokensIn, tokensOut: t.tokensOut + x.tokensOut }),
    { cagri: 0, hata: 0, maliyet: 0, tokensIn: 0, tokensOut: 0 });
}

/* ── iş listesi (admin_ai_isler) ──────────────────────────────────────────── */
const DURUMLAR: readonly IsDurumu[] = ["pending", "running", "done", "failed", "skipped", "blocked"];
export interface Is {
  id: number; haber: string | null; baslik: string | null; tur: IsTuru; durum: IsDurumu; dil: string | null; gorevler: string[];
  deneme: number; enCok: number; oncelik: number; model: string | null; maliyet: number | null; sureMs: number | null;
  hataKodu: string | null; hata: string | null; olustu: string | null; basladi: string | null; bitti: string | null; sonraki: string | null; istek: boolean;
}
export interface IsListesi { toplam: number; sayfa: number; boyut: number; isler: Is[] }

export function isOku(x: unknown): Is | null {
  const r = nesne(x);
  const id = Number(r.id);
  const durum = r.status as IsDurumu;
  if (!Number.isInteger(id) || id <= 0 || !DURUMLAR.includes(durum)) return null;
  return {
    id, haber: metin(r.article_id), baslik: metin(r.baslik), tur: r.kind === "ceviri" ? "ceviri" : "analiz", durum, dil: metin(r.locale), gorevler: metinler(r.gorevler),
    deneme: sayiOku(r.attempts), enCok: sayiOku(r.max_attempts), oncelik: sayiOku(r.priority), model: metin(r.model), maliyet: sayiYaDaNull(r.cost_usd),
    sureMs: sayiYaDaNull(r.duration_ms), hataKodu: metin(r.error_code), hata: metin(r.error_message), olustu: metin(r.created_at), basladi: metin(r.claimed_at),
    bitti: metin(r.finished_at), sonraki: metin(r.next_try_at), istek: r.istek_uzerine === true,
  };
}

export function isListesiOku(x: unknown): IsListesi {
  const o = nesne(x);
  return { toplam: sayiOku(o.toplam), sayfa: sayiOku(o.sayfa) || 1, boyut: sayiOku(o.boyut) || 50, isler: dizi(o.isler).map(isOku).filter((i): i is Is => !!i) };
}

/** "Şu an" sırası: çalışanlar önce, sonra kuyruktakiler alınma sırasıyla (öncelik, sonra en eski) */
export function anlikSira(l: readonly Is[]): Is[] {
  const puan = (d: IsDurumu) => (d === "running" ? 0 : d === "pending" ? 1 : 2);
  return [...l].sort((a, b) => puan(a.durum) - puan(b.durum) || (a.durum === "pending" ? a.oncelik - b.oncelik || a.id - b.id : b.id - a.id));
}

export type KuyrukSuzgeci = "simdi" | "sirada" | "hatali" | "bekletilen" | "biten" | "hepsi";
export const KUYRUK_SUZGECLERI: ReadonlyArray<{ k: KuyrukSuzgeci; ad: string; durum: IsDurumu[] | null }> = [
  { k: "simdi", ad: "İşleniyor", durum: ["running"] },
  { k: "sirada", ad: "Sırada", durum: ["pending"] },
  { k: "hatali", ad: "Hatalı", durum: ["failed"] },
  { k: "bekletilen", ad: "Bekletilen", durum: ["blocked"] },
  { k: "biten", ad: "Biten", durum: ["done", "skipped"] },
  { k: "hepsi", ad: "Tümü", durum: null },
];
export function suzgecSayisi(k: KuyrukSuzgeci, s: KuyrukSayilari): number | null {
  return k === "simdi" ? s.calisan : k === "sirada" ? s.bekleyen : k === "hatali" ? s.basarisiz : k === "bekletilen" ? s.beklemede : null;
}

export const DURUM_ADI: Record<IsDurumu, string> = {
  pending: "Sırada", running: "İşleniyor", done: "Bitti", failed: "Hatalı", skipped: "Atlandı", blocked: "Bekletiliyor",
};

/** İşin yapılabilecek işlemleri (sunucu da aynı kuralı uygular: admin_ai_is_islem) */
export type IsIslemi = "yeniden" | "iptal" | "beklet" | "devam" | "calistir";
export function isIslemleri(d: IsDurumu): IsIslemi[] {
  switch (d) {
    case "pending": return ["beklet", "iptal"];
    case "blocked": return ["devam", "iptal"];
    case "failed": return ["yeniden", "iptal"];
    case "skipped": return ["yeniden"];
    case "done": return ["calistir"];
    default: return [];
  }
}
export const ISLEM_ADI: Record<IsIslemi, string> = { yeniden: "Yeniden dene", iptal: "İptal", beklet: "Beklet", devam: "Devam", calistir: "Yeniden çalıştır" };

/* ── son sonuçlar (admin_ai_son_sonuclar) ─────────────────────────────────── */
export interface SonSonuc { haber: string; baslik: string | null; onem: number | null; elle: boolean; cocuk: boolean | null; ozet: boolean; sosyal: boolean; zaman: string | null }
export function sonSonuclarOku(x: unknown): SonSonuc[] {
  return dizi(x).flatMap((g) => {
    const r = nesne(g);
    const haber = metin(r.article_id);
    if (!haber) return [];
    const yuzde = sayiYaDaNull(r.onem_yuzde);
    const puan = sayiYaDaNull(r.onem_puani);
    return [{ haber, baslik: metin(r.baslik), onem: yuzde ?? (puan === null ? null : Math.min(100, puan * 10)), elle: r.onem_elle === true,
      cocuk: typeof r.cocuk_guvenli === "boolean" ? r.cocuk_guvenli : null, ozet: !!metin(r.ozet), sosyal: !!metin(r.instagram), zaman: metin(r.generated_at) }];
  });
}

/* ── önem (0–100) ─────────────────────────────────────────────────────────── */
export type OnemBandi = "yerel" | "il" | "ulusal" | "gundem" | "olaganustu";
export function onemBandi(y: number): OnemBandi {
  return y >= 90 ? "olaganustu" : y >= 80 ? "gundem" : y >= 60 ? "ulusal" : y >= 30 ? "il" : "yerel";
}
export const BANT_ADI: Record<OnemBandi, string> = { yerel: "Yerel", il: "İl geneli", ulusal: "Türkiye geneli", gundem: "Gündem", olaganustu: "Olağanüstü" };

/* ── kurallar (admin_ai_kurallar) ─────────────────────────────────────────── */
export type KuralTetigi = "onem" | "okunma";
export type KuralEylemi = "ceviri" | "gorev";
export interface Kural {
  id: string; ad: string; aktif: boolean; tetik: KuralTetigi; esik: number; eylem: KuralEylemi; diller: string[]; gorevler: string[];
  uygulanan: number; sonUygulama: string | null;
}
export interface KuralSecenegi { kod: string; ad: string }
export interface KuralListesi { kurallar: Kural[]; diller: KuralSecenegi[]; gorevler: Array<KuralSecenegi & { aktif: boolean }>; acik: boolean; aiAcik: boolean }

export function kuralListesiOku(x: unknown): KuralListesi {
  const o = nesne(x);
  return {
    kurallar: dizi(o.kurallar).flatMap((g) => {
      const r = nesne(g);
      const id = metin(r.id);
      if (!id || (r.tetik !== "onem" && r.tetik !== "okunma") || (r.eylem !== "ceviri" && r.eylem !== "gorev")) return [];
      return [{ id, ad: metin(r.ad) ?? "Kural", aktif: r.aktif !== false, tetik: r.tetik, esik: sayiOku(r.esik), eylem: r.eylem,
        diller: metinler(r.diller), gorevler: metinler(r.gorevler), uygulanan: sayiOku(r.uygulanan), sonUygulama: metin(r.son_uygulama) }];
    }),
    diller: dizi(o.diller).flatMap((g) => { const r = nesne(g); const kod = metin(r.kod); return kod ? [{ kod, ad: metin(r.ad) ?? kod }] : []; }),
    gorevler: dizi(o.gorevler).flatMap((g) => { const r = nesne(g); const kod = metin(r.id); return kod ? [{ kod, ad: metin(r.ad) ?? kod, aktif: r.aktif !== false }] : []; }),
    acik: o.acik !== false,
    aiAcik: o.ai_acik === true,
  };
}

/** Kuralın tek satırlık anlatımı: "Önem 90 ve üstü" / "1.000 okunma" */
export function tetikMetni(k: Pick<Kural, "tetik" | "esik">): string {
  return k.tetik === "onem" ? `Önem ${k.esik} ve üstü` : `${binlik(k.esik)} okunma`;
}
export function eylemMetni(k: Pick<Kural, "eylem" | "diller" | "gorevler">, diller: readonly KuralSecenegi[], gorevler: readonly KuralSecenegi[]): string {
  const ad = (l: readonly KuralSecenegi[], kod: string) => l.find((x) => x.kod === kod)?.ad ?? kod;
  return k.eylem === "ceviri" ? `Çevir: ${k.diller.map((d) => ad(diller, d)).join(", ")}` : k.gorevler.map((g) => ad(gorevler, g)).join(", ");
}

/** Kural taslağının denetimi (sunucu da denetler); hata yoksa null */
export function kuralHatasi(t: { tetik: KuralTetigi; esik: number | ""; eylem: KuralEylemi; diller: readonly string[]; gorevler: readonly string[] }): string | null {
  if (t.esik === "" || !Number.isInteger(t.esik)) return "Eşik bir tam sayı olmalı";
  if (t.tetik === "onem" && (t.esik < 0 || t.esik > 100)) return "Önem eşiği 0–100 olmalı";
  if (t.tetik === "okunma" && (t.esik < 1 || t.esik > 100_000_000)) return "Okunma eşiği en az 1 olmalı";
  if (t.eylem === "ceviri" && !t.diller.length) return "En az bir dil seç";
  if (t.eylem === "gorev" && !t.gorevler.length) return "En az bir görev seç";
  return null;
}

/* ── görev istatistiği (admin_ai_gorev_istatistik) ────────────────────────── */
export interface GorevSayimi { gorev: string; ad: string; toplam: number; tamam: number; hata: number; bekleyen: number; elle: number; kural: number }
export interface GorevIstatistigi {
  gun: number; gorevler: GorevSayimi[];
  onem: { bantlar: Array<{ bant: OnemBandi; ad: string; sayi: number }>; ortalama: number | null; toplam: number };
  cocuk: { uygun: number; uygunDegil: number; bekleyen: number };
  kurallar: Array<{ id: string; ad: string; aktif: boolean; uygulama: number; is: number }>;
}
export function gorevIstatistigiOku(x: unknown): GorevIstatistigi {
  const o = nesne(x);
  const on = nesne(o.onem);
  const c = nesne(o.cocuk);
  const bantlar: Array<{ bant: OnemBandi; ad: string; sayi: number }> = [
    { bant: "yerel", ad: "0–29", sayi: sayiOku(on.a0_29) }, { bant: "il", ad: "30–59", sayi: sayiOku(on.a30_59) },
    { bant: "ulusal", ad: "60–79", sayi: sayiOku(on.a60_79) }, { bant: "gundem", ad: "80–89", sayi: sayiOku(on.a80_89) },
    { bant: "olaganustu", ad: "90–100", sayi: sayiOku(on.a90_100) },
  ];
  return {
    gun: sayiOku(o.gun),
    gorevler: dizi(o.gorevler).flatMap((g) => {
      const r = nesne(g);
      const gorev = metin(r.gorev);
      return gorev ? [{ gorev, ad: metin(r.ad) ?? gorev, toplam: sayiOku(r.toplam), tamam: sayiOku(r.tamam), hata: sayiOku(r.hata), bekleyen: sayiOku(r.bekleyen), elle: sayiOku(r.elle), kural: sayiOku(r.kural) }] : [];
    }),
    onem: { bantlar, ortalama: sayiYaDaNull(on.ortalama), toplam: bantlar.reduce((t, b) => t + b.sayi, 0) },
    cocuk: { uygun: sayiOku(c.uygun), uygunDegil: sayiOku(c.uygun_degil), bekleyen: sayiOku(c.bekleyen) },
    kurallar: dizi(o.kurallar).flatMap((g) => {
      const r = nesne(g);
      const id = metin(r.id);
      return id ? [{ id, ad: metin(r.ad) ?? "Kural", aktif: r.aktif !== false, uygulama: sayiOku(r.uygulama), is: sayiOku(r.is) }] : [];
    }),
  };
}

/* ── ayarlar (ai_settings; yazım admin_update_ai) ─────────────────────────── */
export type HataDavranisi = "basarisiz" | "beklet" | "atla";
export interface AiAyarlari {
  ceviri_enabled: boolean; ceviri_govde: boolean; baslik_ceviri_enabled: boolean; baslik_dilleri: string[];
  cocuk_konular: string[]; cocuk_kelimeler: string[];
  gunluk_butce_usd: number; gunluk_max_haber: number; butceyi_yay: boolean;
  temperature: number; max_output_tokens: number; request_timeout_sec: number; yedege_gec: boolean;
  concurrency: number; parti_boyutu: number; poll_bos_sn: number; poll_dolu_sn: number; max_attempts: number; retry_backoff_sec: number;
  takilan_is_dakika: number; geriye_donuk_gun: number; analiz_hata: HataDavranisi; ceviri_hata: HataDavranisi;
  watchdog_enabled: boolean; watchdog_stale_dk: number;
}
export type AyarAdi = keyof AiAyarlari;
export const AYAR_ALANLARI: readonly AyarAdi[] = [
  "ceviri_enabled", "ceviri_govde", "baslik_ceviri_enabled", "baslik_dilleri", "cocuk_konular", "cocuk_kelimeler",
  "gunluk_butce_usd", "gunluk_max_haber", "butceyi_yay", "temperature", "max_output_tokens", "request_timeout_sec", "yedege_gec",
  "concurrency", "parti_boyutu", "poll_bos_sn", "poll_dolu_sn", "max_attempts", "retry_backoff_sec", "takilan_is_dakika", "geriye_donuk_gun",
  "analiz_hata", "ceviri_hata", "watchdog_enabled", "watchdog_stale_dk",
];

/** Sayı alanlarının sınırları (veritabanı kısıtlarıyla aynı; kısıtı olmayanlarda makul aralık) */
export const SINIRLAR: Partial<Record<AyarAdi, { alt: number; ust: number; adim?: number }>> = {
  gunluk_butce_usd: { alt: 0.1, ust: 1000, adim: 0.1 }, gunluk_max_haber: { alt: 1, ust: 100_000 },
  temperature: { alt: 0, ust: 2, adim: 0.1 }, max_output_tokens: { alt: 500, ust: 32_000 }, request_timeout_sec: { alt: 10, ust: 600 },
  concurrency: { alt: 1, ust: 20 }, parti_boyutu: { alt: 1, ust: 50 }, poll_bos_sn: { alt: 5, ust: 600 }, poll_dolu_sn: { alt: 0.2, ust: 60, adim: 0.1 },
  max_attempts: { alt: 1, ust: 10 }, retry_backoff_sec: { alt: 5, ust: 3600 }, takilan_is_dakika: { alt: 1, ust: 1440 }, geriye_donuk_gun: { alt: 1, ust: 3650 },
  watchdog_stale_dk: { alt: 5, ust: 1440 },
};

const HATALAR: readonly HataDavranisi[] = ["basarisiz", "beklet", "atla"];
export function aiAyarlariOku(x: unknown): AiAyarlari {
  const r = nesne(x);
  const b = (k: string, v: boolean) => (typeof r[k] === "boolean" ? (r[k] as boolean) : v);
  const n = (k: string, v: number) => (r[k] === null || r[k] === undefined || !Number.isFinite(Number(r[k])) ? v : Number(r[k]));
  const h = (k: string): HataDavranisi => (HATALAR.includes(r[k] as HataDavranisi) ? (r[k] as HataDavranisi) : "basarisiz");
  return {
    ceviri_enabled: b("ceviri_enabled", true), ceviri_govde: b("ceviri_govde", true), baslik_ceviri_enabled: b("baslik_ceviri_enabled", true),
    baslik_dilleri: metinler(r.baslik_dilleri), cocuk_konular: metinler(r.cocuk_konular), cocuk_kelimeler: metinler(r.cocuk_kelimeler),
    gunluk_butce_usd: n("gunluk_butce_usd", 3), gunluk_max_haber: n("gunluk_max_haber", 1000), butceyi_yay: b("butceyi_yay", true),
    temperature: n("temperature", 0.3), max_output_tokens: n("max_output_tokens", 4000), request_timeout_sec: n("request_timeout_sec", 120), yedege_gec: b("yedege_gec", true),
    concurrency: n("concurrency", 3), parti_boyutu: n("parti_boyutu", 6), poll_bos_sn: n("poll_bos_sn", 20), poll_dolu_sn: n("poll_dolu_sn", 1.5),
    max_attempts: n("max_attempts", 3), retry_backoff_sec: n("retry_backoff_sec", 120), takilan_is_dakika: n("takilan_is_dakika", 10),
    geriye_donuk_gun: n("geriye_donuk_gun", 7), analiz_hata: h("analiz_hata"), ceviri_hata: h("ceviri_hata"),
    watchdog_enabled: b("watchdog_enabled", true), watchdog_stale_dk: n("watchdog_stale_dk", 60),
  };
}

/** Taslakta değişen alanlar (diziler sırasıyla karşılaştırılır) */
export function degisenAyarlar(kayitli: AiAyarlari, taslak: Partial<AiAyarlari>): Partial<AiAyarlari> {
  const out: Partial<Record<AyarAdi, unknown>> = {};
  for (const k of AYAR_ALANLARI) {
    if (!(k in taslak)) continue;
    const a = kayitli[k], b = taslak[k];
    const ayni = Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => x === b[i]) : a === b;
    if (!ayni) out[k] = b;
  }
  return out as Partial<AiAyarlari>;
}

/** Sayı alanlarının denetimi: hatalı alan → ileti */
export function ayarHatalari(t: Partial<AiAyarlari>): Partial<Record<AyarAdi, string>> {
  const out: Partial<Record<AyarAdi, string>> = {};
  for (const [k, s] of Object.entries(SINIRLAR) as Array<[AyarAdi, { alt: number; ust: number; adim?: number }]>) {
    if (!(k in t)) continue;
    const v = t[k] as unknown;
    if (typeof v !== "number" || !Number.isFinite(v)) { out[k] = "Bir sayı gir"; continue; }
    if (v < s.alt || v > s.ust) { out[k] = `${binlik(s.alt)}–${binlik(s.ust)} arası`; continue; }
    if (!s.adim && !Number.isInteger(v)) out[k] = "Tam sayı gir";
  }
  for (const k of ["cocuk_konular", "cocuk_kelimeler"] as const) {
    const l = t[k];
    if (!l) continue;
    if (l.length > 40) out[k] = "En çok 40 öğe";
    else if (l.some((x) => x.trim().length < 2 || x.trim().length > 120)) out[k] = "Her öğe 2–120 karakter";
  }
  return out;
}

/* ── biçimler ─────────────────────────────────────────────────────────────── */
export function binlik(n: number): string {
  return Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}
/** Para: $ ve iki ondalık; çok küçük tutar dört ondalık */
export function para(n: number | null | undefined): string {
  const v = Number(n || 0);
  const ond = v > 0 && v < 0.01 ? 4 : 2;
  return `$${v.toLocaleString("tr-TR", { minimumFractionDigits: ond, maximumFractionDigits: ond })}`;
}
/** Kısa sayı: 1,2 B / 3,4 M */
export function kisaSayi(n: number): string {
  const v = Number(n || 0);
  if (v >= 1e6) return `${(v / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} M`;
  if (v >= 1e4) return `${(v / 1e3).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} B`;
  return binlik(v);
}
/** Süre: 850 ms / 4,2 sn / 2 dk 5 sn */
export function sure(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sn = ms / 1000;
  if (sn < 60) return `${sn.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} sn`;
  const dk = Math.floor(sn / 60);
  return `${dk} dk ${Math.round(sn - dk * 60)} sn`;
}
/** Göreli zaman: az önce / 5 dk önce / 3 sa önce / 2 gün önce; ileri zaman: 4 dk sonra */
export function goreli(iso: string | null | undefined, simdi = Date.now()): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const fark = Math.round((simdi - t) / 1000);
  const mutlak = Math.abs(fark);
  const ek = fark < 0 ? "sonra" : "önce";
  if (mutlak < 45) return fark < 0 ? "birazdan" : "az önce";
  if (mutlak < 3600) return `${Math.max(1, Math.round(mutlak / 60))} dk ${ek}`;
  if (mutlak < 86_400) return `${Math.round(mutlak / 3600)} sa ${ek}`;
  return `${Math.round(mutlak / 86_400)} gün ${ek}`;
}
