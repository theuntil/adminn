/**
 * MAĞAZA VERİLERİ — saf ayrıştırıcılar (yama 331 · 50)
 *
 * Panelde yapıştırılan bağlantı ya da kimlik → mağazanın beklediği tek biçim; mağaza yanıtı →
 * panelin gösterdiği özet (sürüm, puan, puan sayısı). Ağ yok, saat dışarıdan: sınanabilir.
 * Veritabanı da aynı kuralla normalleştiriyor (tg_saglayici_altyapi_ayar); bot eski ya da elle
 * yazılmış değeri de kabul etsin diye burada yeniden çözülüyor.
 */

export interface MagazaVerisi {
  /** Mağazadaki (yayındaki) sürüm adı; bilinmiyorsa null */
  surum: string | null;
  /** 0–5; yoksa null */
  puan: number | null;
  puan_sayisi: number | null;
  /** "genel": mağazanın gösterdiği puan (App Store); "son": son yorumların ortalaması (Google Play API'si) */
  puan_kapsami: "genel" | "son";
  /** Google Play: yorum okuma izni yoksa false (puan yok, sürüm var) */
  puan_izni?: boolean;
  ad: string | null;
  /** Mağaza sayfası (https://apps.apple.com/… ya da https://play.google.com/…) */
  adres: string | null;
  /** ISO zaman (okunduğu an) */
  okundu: string;
  /** 51: indirme sayıları (App Store Connect anahtarı ya da Play rapor kovası verildiyse) */
  indirme?: IndirmeOzeti;
  /** 57: App Store'da ilk yayın günü (YYYY-MM-DD; ömür boyu toplamın başladığı yıl) */
  yayin_tarihi?: string | null;
}

const KIMLIK = /^(?:id)?(\d{5,12})$/i;
const APPLE_ADRES = /^https?:\/\/(?:apps|itunes)\.apple\.com\/(?:\S*?\/)?id(\d{5,12})(?:[/?#]|$)/i;
const PAKET = /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/;
const PLAY_ADRES = /^https?:\/\/play\.google\.com\/store\/apps\/details\?(?:\S*&)?id=([A-Za-z][A-Za-z0-9_.]*)/i;

/** App Store: bağlantı ya da kimlik → rakamlar (5–12); çözülemezse null */
export function appStoreKimligi(girdi: unknown): string | null {
  if (typeof girdi !== "string") return null;
  const t = girdi.trim();
  const k = KIMLIK.exec(t) ?? APPLE_ADRES.exec(t);
  return k ? k[1]! : null;
}

/** Mağaza ülkesi: iki harf (küçük); boş → "tr"; geçersiz → null */
export function magazaUlkesi(girdi: unknown): string | null {
  const t = typeof girdi === "string" ? girdi.trim().toLowerCase() : "";
  if (!t) return "tr";
  return /^[a-z]{2}$/.test(t) ? t : null;
}

/** Google Play: bağlantı ya da paket adı → paket adı; çözülemezse null */
export function playPaketi(girdi: unknown): string | null {
  if (typeof girdi !== "string") return null;
  const t = girdi.trim();
  const m = PLAY_ADRES.exec(t);
  const p = m ? m[1]! : t;
  return p.length <= 150 && PAKET.test(p) ? p : null;
}

function metin(v: unknown, en: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return t ? t.slice(0, en) : null;
}

function puanSayisi(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5 ? Math.round(v * 100) / 100 : null;
}

/** Yalnız https://apps.apple.com/… ya da https://play.google.com/… (sorgu kalkar) */
function magazaAdresi(v: unknown): string | null {
  if (typeof v !== "string") return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    if (u.hostname !== "apps.apple.com" && u.hostname !== "play.google.com") return null;
    const temiz = u.hostname === "play.google.com" ? u.toString() : `${u.origin}${u.pathname}`;
    return temiz.length <= 300 ? temiz : null;
  } catch {
    return null;
  }
}

/**
 * iTunes arama hizmetinin `lookup` yanıtı → özet. Sonuç yoksa null (kimlik yanlış ya da uygulama
 * o ülkenin mağazasında yok). Puan mağazanın gösterdiği genel puan (averageUserRating).
 */
export function itunesCoz(j: unknown, simdi: Date): MagazaVerisi | null {
  if (!j || typeof j !== "object") return null;
  const sonuclar = (j as { results?: unknown }).results;
  if (!Array.isArray(sonuclar)) return null;
  const r = sonuclar.find((x) => x && typeof x === "object"
    && ((x as { wrapperType?: unknown }).wrapperType === "software" || (x as { kind?: unknown }).kind === "software"
      || typeof (x as { trackId?: unknown }).trackId === "number")) as Record<string, unknown> | undefined;
  if (!r) return null;
  const sayi = typeof r.userRatingCount === "number" && Number.isFinite(r.userRatingCount) && r.userRatingCount >= 0
    ? Math.trunc(r.userRatingCount) : null;
  return {
    surum: metin(r.version, 40),
    puan: sayi ? puanSayisi(r.averageUserRating) : null,
    puan_sayisi: sayi,
    puan_kapsami: "genel",
    ad: metin(r.trackName, 120),
    adres: magazaAdresi(r.trackViewUrl),
    okundu: simdi.toISOString(),
    yayin_tarihi: typeof r.releaseDate === "string" && /^\d{4}-\d{2}-\d{2}/.test(r.releaseDate) ? r.releaseDate.slice(0, 10) : null,
  };
}

/**
 * Google Play sürüm adı: üretim kanalındaki yayımlanmış sürümlerin (tracks.releases.list) en yüksek
 * sürüm kodlusu. Play Console'un önerdiği ad "17 (7.2.0)" biçiminde: parantezdeki sürüm adı alınır;
 * elle verilmiş ad sürüm gibiyse (7.2.0) o, değilse adın kendisi. Yayımlanmış sürüm yoksa null.
 */
export function playSurumu(j: unknown): string | null {
  if (!j || typeof j !== "object") return null;
  const surumler = (j as { releases?: unknown }).releases;
  if (!Array.isArray(surumler)) return null;
  let en: { kod: number; ad: string } | null = null;
  for (const x of surumler) {
    if (!x || typeof x !== "object") continue;
    const r = x as { releaseLifecycleState?: unknown; releaseName?: unknown; activeArtifacts?: unknown };
    const durum = typeof r.releaseLifecycleState === "string" ? r.releaseLifecycleState.toUpperCase() : "";
    if (!/(^|_)PUBLISHED$/.test(durum) || /NOT_PUBLISHED$/.test(durum)) continue;
    const ad = metin(r.releaseName, 80);
    if (!ad) continue;
    const kodlar = Array.isArray(r.activeArtifacts)
      ? r.activeArtifacts.map((a) => Number((a as { versionCode?: unknown })?.versionCode)).filter((n) => Number.isFinite(n))
      : [];
    const kod = kodlar.length ? Math.max(...kodlar) : 0;
    if (!en || kod > en.kod) en = { kod, ad };
  }
  if (!en) return null;
  const parantez = /^\s*\d+\s*\(([^()]{1,40})\)\s*$/.exec(en.ad);
  if (parantez) return parantez[1]!.trim();
  const surum = /\b(\d+(?:\.\d+){1,3})\b/.exec(en.ad);
  return (surum ? surum[1]! : en.ad).slice(0, 40);
}

/**
 * Google Play yorumları (reviews.list, bir sayfa) → yıldızlar. API yalnız son haftanın YORUMLU
 * değerlendirmelerini veriyor; genel puan Developer API'de yok.
 */
export function playYildizlari(j: unknown): { yildizlar: number[]; sonraki: string | null } {
  const yildizlar: number[] = [];
  if (!j || typeof j !== "object") return { yildizlar, sonraki: null };
  const yorumlar = (j as { reviews?: unknown }).reviews;
  if (Array.isArray(yorumlar)) {
    for (const y of yorumlar) {
      const yorumlari = (y as { comments?: unknown })?.comments;
      if (!Array.isArray(yorumlari)) continue;
      const k = yorumlari.find((c) => c && typeof c === "object" && (c as { userComment?: unknown }).userComment);
      const yildiz = (k as { userComment?: { starRating?: unknown } } | undefined)?.userComment?.starRating;
      if (typeof yildiz === "number" && Number.isInteger(yildiz) && yildiz >= 1 && yildiz <= 5) yildizlar.push(yildiz);
    }
  }
  const t = (j as { tokenPagination?: { nextPageToken?: unknown } }).tokenPagination?.nextPageToken;
  return { yildizlar, sonraki: typeof t === "string" && /^[A-Za-z0-9_\-=.]{1,500}$/.test(t) ? t : null };
}

export function ortalama(yildizlar: number[]): number | null {
  if (!yildizlar.length) return null;
  return Math.round((yildizlar.reduce((a, b) => a + b, 0) / yildizlar.length) * 100) / 100;
}

/* ══════════════════════════════════════════════════════════════════
   51 · İNDİRME SAYILARI
   App Store: App Store Connect API › Satış ve Eğilimler (SALES · SUMMARY · DAILY · 1_0) — gzip'li TSV.
   Google Play: Play Console'un Cloud Storage'a bıraktığı aylık CSV raporları (UTF-16) — kurulum ve puan.
   ══════════════════════════════════════════════════════════════════ */

export interface IndirmeOzeti {
  /** pencere (gün) */
  gun: number;
  /** penceredeki ilk indirmeler (App Store: 1·1F·1T·F1… · Google Play: günlük cihaz kurulumu) */
  toplam: number | null;
  /** App Store: penceredeki güncellemeler (7·7F·7T·F7) */
  guncelleme?: number | null;
  /** Google Play: toplam kullanıcı kurulumu (raporun son günü) · 57: App Store: ömür boyu ilk indirme */
  tum?: number | null;
  /** Google Play: etkin cihaz kurulumu (raporun son günü) */
  aktif?: number | null;
  /** verisi olan son gün (YYYY-MM-DD) */
  son_gun: string | null;
  seri: Array<{ gun: string; n: number }>;
  /** indirmeler okunamadıysa nedeni (sürüm ve puan yine geçerli) */
  hata?: string | null;
}

const ILK_INDIRME = new Set(["1", "1F", "1T", "F1", "1E", "1EP", "1EU"]);
const GUNCELLEME = new Set(["7", "7F", "7T", "F7"]);

/** App Store Connect: Issuer ID (UUID, küçük harf) */
export function issuerKimligi(v: unknown): string | null {
  const t = typeof v === "string" ? v.trim().toLowerCase() : "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(t) ? t : null;
}
/** App Store Connect: anahtar kimliği (on büyük harf ya da rakam) */
export function anahtarKimligi(v: unknown): string | null {
  const t = typeof v === "string" ? v.trim().toUpperCase() : "";
  return /^[A-Z0-9]{10}$/.test(t) ? t : null;
}
/** Satıcı numarası (Payments and Financial Reports › sol üst) */
export function saticiNumarasi(v: unknown): string | null {
  const t = typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
  return /^[0-9]{5,12}$/.test(t) ? t : null;
}
/**
 * App Store Connect özel anahtarı (.p8, PKCS#8): parola alanına yapıştırılınca satır sonları düşer; başlık ve
 * bitiş satırı olsa da olmasa da gövde base64'ten DER'e çevrilir. Biçim dışıysa null.
 */
export function p8Govdesi(ham: unknown): Buffer | null {
  if (typeof ham !== "string") return null;
  const t = ham.replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "").replace(/\s+/g, "");
  if (t.length < 100 || t.length > 4000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return null;
  return Buffer.from(t, "base64");
}

/** Google Play rapor kovası: gs://pubsite_prod_…/ yapıştırılsa da yalnız kova adı */
export function raporKovasi(v: unknown): string | null {
  let t = typeof v === "string" ? v.trim().toLowerCase() : "";
  t = t.replace(/^gs:\/\//, "").replace(/^https:\/\/console\.cloud\.google\.com\/storage\/browser\//, "").split("/")[0] ?? "";
  return /^pubsite_prod_[a-z0-9_-]{4,50}$/.test(t) ? t : null;
}

function sayiCoz(v: string | undefined): number | null {
  if (v === undefined) return null;
  const t = v.trim().replace(/^"|"$/g, "");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/**
 * Satış özeti (TSV, başlık satırı adla okunur): yalnız bu uygulamanın (Apple Identifier) satırları.
 * İlk indirme ve güncelleme birimleri ayrı; iadeler eksi birimle gelir ve düşer.
 */
export function satisRaporuCoz(tsv: string, uygulama: string): { indirme: number; guncelleme: number } {
  const satirlar = tsv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((s) => s.trim() !== "");
  const sonuc = { indirme: 0, guncelleme: 0 };
  if (!satirlar.length) return sonuc;
  const baslik = satirlar[0]!.split("\t").map((s) => s.trim().toLowerCase());
  const sira = (ad: string) => baslik.indexOf(ad);
  const iTur = sira("product type identifier"), iBirim = sira("units"), iKimlik = sira("apple identifier");
  if (iTur < 0 || iBirim < 0 || iKimlik < 0) return sonuc;
  for (const s of satirlar.slice(1)) {
    const h = s.split("\t");
    if ((h[iKimlik] ?? "").trim() !== uygulama) continue;
    const tur = (h[iTur] ?? "").trim().toUpperCase();
    const birim = sayiCoz(h[iBirim]) ?? 0;
    if (ILK_INDIRME.has(tur)) sonuc.indirme += birim;
    else if (GUNCELLEME.has(tur)) sonuc.guncelleme += birim;
  }
  sonuc.indirme = Math.max(0, Math.round(sonuc.indirme));
  sonuc.guncelleme = Math.max(0, Math.round(sonuc.guncelleme));
  return sonuc;
}

/** Play raporu UTF-16 (BOM'lu) gelir; BOM yoksa UTF-8 */
export function raporMetni(b: Uint8Array): string {
  if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b.subarray(2));
  if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b.subarray(2));
  return new TextDecoder("utf-8").decode(b).replace(/^\uFEFF/, "");
}

/** Basit CSV (virgül, çift tırnaklı alan, tırnak içinde "") → başlık adıyla satırlar */
export function csvCoz(metin: string): Array<Record<string, string>> {
  const satirlar: string[][] = [];
  let alan = "", satir: string[] = [], tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i]!;
    if (tirnak) {
      if (c === '"') { if (metin[i + 1] === '"') { alan += '"'; i++; } else tirnak = false; }
      else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ",") { satir.push(alan); alan = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && metin[i + 1] === "\n") i++;
      satir.push(alan); alan = "";
      if (satir.some((x) => x.trim() !== "")) satirlar.push(satir);
      satir = [];
    } else alan += c;
  }
  if (alan !== "" || satir.length) { satir.push(alan); if (satir.some((x) => x.trim() !== "")) satirlar.push(satir); }
  if (satirlar.length < 2) return [];
  const baslik = satirlar[0]!.map((s) => s.trim());
  return satirlar.slice(1).map((h) => Object.fromEntries(baslik.map((b, j) => [b, (h[j] ?? "").trim()])));
}

const TARIH = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 76 · Raporun hangi sütunu sayılır: verilen sırayla, dosyada en az bir günü SIFIRDAN BÜYÜK olan ilk sütun.
 * Google kaldırdığı ölçüleri raporda silmiyor, 0 yazıyor (ör. "Total User Installs" = 2018'de kaldırılan
 * "Cumulative installs by user"); `??` ile ilk sütunu almak 0'ı gerçek sayı sanıyordu. Hiçbiri dolu değilse
 * sütun var olan ilk ad (gerçekten sıfır kurulum), sütun hiç yoksa null.
 */
function doluSutun(satirlar: Array<Record<string, string>>, adlar: readonly string[]): string | null {
  const gunluk = satirlar.filter((r) => TARIH.test((r["Date"] ?? "").trim()));
  for (const ad of adlar) if (gunluk.some((r) => (sayiCoz(r[ad]) ?? 0) > 0)) return ad;
  return adlar.find((ad) => gunluk.some((r) => sayiCoz(r[ad]) !== null)) ?? null;
}

/** Play kurulum raporu (stats/installs/…_overview.csv) → günlük kurulum, son günün etkin kurulumu ve (varsa) toplamı */
export function playKurulumlari(satirlar: Array<Record<string, string>>): {
  gunler: Record<string, number>; tum: number | null; aktif: number | null; son: string | null;
} {
  const gunler: Record<string, number> = {};
  let tum: number | null = null, aktif: number | null = null, son: string | null = null;
  const gunlukSutun = doluSutun(satirlar, ["Daily Device Installs", "Install events", "Daily User Installs"]);
  for (const r of satirlar) {
    const gun = (r["Date"] ?? "").trim();
    if (!TARIH.test(gun)) continue;
    const n = gunlukSutun ? sayiCoz(r[gunlukSutun]) : null;
    if (n !== null) gunler[gun] = Math.max(0, Math.round(n));
    if (!son || gun >= son) {
      son = gun;
      /* 76: "Total User Installs" kaldırılmış ölçü — 0 ise yok sayılır (toplam bütün ayların kurulumlarından) */
      const t = sayiCoz(r["Total User Installs"]);
      const a = sayiCoz(r["Active Device Installs"]);
      tum = t !== null && t > 0 ? Math.round(t) : null;
      if (a !== null) aktif = Math.max(0, Math.round(a));
    }
  }
  return { gunler, tum, aktif, son };
}

/** 57: Play kurulum raporunun bir aylık toplamı (günlük kullanıcı kurulumu; o sütun boş/sıfırsa cihaz kurulumu ya da kurulum olayı) */
export function playAyToplami(satirlar: Array<Record<string, string>>): number {
  const sutun = doluSutun(satirlar, ["Daily User Installs", "Daily Device Installs", "Install events"]);
  if (!sutun) return 0;
  let n = 0;
  for (const r of satirlar) {
    if (!TARIH.test((r["Date"] ?? "").trim())) continue;
    const x = sayiCoz(r[sutun]);
    if (x !== null && x > 0) n += Math.round(x);
  }
  return n;
}

/** Play puan raporu (stats/ratings/…_overview.csv) → son günün genel puanı (Total Average Rating) */
export function playGenelPuan(satirlar: Array<Record<string, string>>): number | null {
  let son = "", puan: number | null = null;
  for (const r of satirlar) {
    const gun = (r["Date"] ?? "").trim();
    const p = sayiCoz(r["Total Average Rating"]);
    if (!TARIH.test(gun) || p === null || p <= 0 || p > 5) continue;
    if (gun >= son) { son = gun; puan = Math.round(p * 100) / 100; }
  }
  return puan;
}

/** "YYYY-MM-DD" + gün */
export function gunEkle(gun: string, n: number): string {
  const d = new Date(`${gun}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Günlük sayılardan son `gun` günlük pencere: seri (eksik gün yok sayılır), toplam ve son gün */
export function pencere(gunler: Record<string, number>, gun: number, bitis?: string | null): { seri: Array<{ gun: string; n: number }>; toplam: number | null; son: string | null } {
  const anahtarlar = Object.keys(gunler).filter((g) => TARIH.test(g)).sort();
  const son = bitis && TARIH.test(bitis) ? bitis : anahtarlar[anahtarlar.length - 1] ?? null;
  if (!son) return { seri: [], toplam: null, son: null };
  const bas = gunEkle(son, -(gun - 1));
  const seri = anahtarlar.filter((g) => g >= bas && g <= son).map((g) => ({ gun: g, n: gunler[g]! }));
  return { seri, toplam: seri.length ? seri.reduce((t, x) => t + x.n, 0) : null, son };
}
