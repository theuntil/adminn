/**
 * MAĞAZA VERİLERİ (yama 331 · 50) — Mobil uygulama › Platform dağılımı
 *
 * ┌─ NE YAPIYOR ───────────────────────────────────────────────────────┐
 * │ App Store: Apple'ın herkese açık arama hizmeti (lookup) — anahtar    │
 * │ yok; sürüm, genel puan, puan sayısı, ad, mağaza adresi.              │
 * │ Google Play: Developer API, servis hesabıyla (yalnız okuma):         │
 * │ üretim kanalındaki yayımlanmış sürüm ve son yorumların ortalaması    │
 * │ (genel puan API'de yok). Yorum izni yoksa sürüm yine okunur.         │
 * │ Sonuç sağlayıcı satırının durumuna (durum.magaza) yazılır; panel     │
 * │ admin_magaza_durumu ile okur. Art arda hata merkezi bildirim üretir  │
 * │ (kb_saglayici_durum_yaz → tg_bildirim_saglayici).                    │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ┌─ NE ZAMAN ─────────────────────────────────────────────────────────┐
 * │ Beş dakikada bir bakılır; okuma ancak şu durumda yapılır: ayar ya   │
 * │ da anahtar değişti (iz), altı saat geçti ya da son deneme başarısız │
 * │ ve otuz dakika geçti. Panelde "Bağlan ve sına" anında okur ve        │
 * │ sonucu hemen yazar (sayfa altı saat beklemez).                       │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ┌─ 51 · İNDİRME SAYILARI ────────────────────────────────────────────┐
 * │ App Store: App Store Connect API anahtarıyla (Issuer ID, anahtar     │
 * │ kimliği, .p8 özel anahtar, satıcı numarası) Satış ve Eğilimler       │
 * │ günlük özeti (gzip'li TSV): ilk indirme ve güncelleme birimleri,     │
 * │ yalnız bu uygulamanın satırları. Günler önbellekte (durum.magaza_    │
 * │ gunler): her turda yalnız eksik günler istenir.                       │
 * │ Google Play: Play Console'un Cloud Storage rapor kovası (bu ay ve     │
 * │ geçen ay): günlük kurulum, toplam ve etkin kurulum; puan raporundan   │
 * │ mağazanın genel puanı. Aynı servis hesabı, salt okuma kapsamıyla.     │
 * │ İndirme okunamazsa sürüm ve puan yine yazılır; neden indirme.hata.    │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ┌─ 57 · TOPLAM İNDİRME (panelde yalnız toplam, puan ve değerlendirme) ┐
 * │ App Store: ömür boyu ilk indirmeler — geçmiş yıllar YILLIK, bu yılın │
 * │ geçmiş ayları AYLIK, bu ay GÜNLÜK satış özetinden. Kapanmış dönemler │
 * │ önbellekte (durum.magaza_donemler): bir kez okunur. Dönemin raporu   │
 * │ henüz hazır değilse bir alt düzeye inilir (yıl → aylar → günler).    │
 * │ Eksik dönem kalırsa toplam yazılmaz (yarım sayı yok), sonraki tur    │
 * │ yarım saat sonra tamamlar. Sonuç indirme.tum.                         │
 * │ Google Play: kovadaki bütün ayların günlük kullanıcı kurulumları     │
 * │ toplanır (kapanmış aylar önbellekte: durum.magaza_play_aylar). 76:   │
 * │ "Total User Installs" Google'ın 2018'de kaldırdığı ölçü; raporda 0   │
 * │ yazıyor — panel "0 indirme" gösteriyordu. Yalnız sıfırdan büyükse    │
 * │ (eski uygulama) ve ayların toplamından büyükse o kullanılır.          │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ⚠ Servis hesabı anahtarı, .p8 özel anahtar ve erişim jetonları hiçbir iletiye, günlüğe ya da duruma
 *   yazılmaz; Google'ın hata gövdesi (anahtar parçası içerebilir) okunmaz, yalnız durum kodu kullanılır.
 *   Adresler sabit (Apple, Google); yoldaki kimlik, paket ve kova adı katı biçim denetiminden geçer.
 */
import { createHash, createPrivateKey, sign as imzala } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { googleJwt, servisHesabiCoz } from "../altyapi/anahtarlar.js";
import { log } from "../lib/logger.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { HataKodu } from "../saglayici/hata-kodu.js";
import { metinOku, zamanliFetch } from "../saglayici/http.js";
import type { SaglayiciKaydi, SinamaSonucu } from "../saglayici/tipler.js";
import {
  anahtarKimligi, appStoreKimligi, csvCoz, gunEkle, issuerKimligi, itunesCoz, magazaUlkesi, ortalama, p8Govdesi, pencere,
  playAyToplami, playGenelPuan, playKurulumlari, playPaketi, playSurumu, playYildizlari, raporKovasi, raporMetni, saticiNumarasi,
  satisRaporuCoz, type IndirmeOzeti, type MagazaVerisi,
} from "./ayristir.js";

const logger = log.child({ modul: "magaza" });

export const MAGAZA_KIMLIKLERI = ["appstore", "googleplay"] as const;
type MagazaKimligi = (typeof MAGAZA_KIMLIKLERI)[number];

const KAPSAM = "https://www.googleapis.com/auth/androidpublisher";
/** 51: Play rapor kovası (salt okuma) */
const DEPO_KAPSAMI = "https://www.googleapis.com/auth/devstorage.read_only";
/** 51: indirme penceresi (gün) ve App Store'da bir turda en çok istenen gün */
export const INDIRME_PENCERESI = 30;
const EN_COK_GUN = 35;
const RAPOR_EN_FAZLA_BAYT = 20 * 1024 * 1024;
const ASC_BUTCE_MS = 45_000;
/** 57: ömür boyu toplamın bir turdaki payı — indirme penceresiyle (45 sn) birlikte sınamanın 75 sn'sini aşmaz; kalan sonraki tura */
const ASC_TOPLAM_BUTCE_MS = 25_000;
const ASC_ESZAMANLI = 4;
const BASARI_ARALIGI_MS = 6 * 60 * 60 * 1000;
const HATA_ARALIGI_MS = 30 * 60 * 1000;
const ZAMAN_ASIMI_MS = 15_000;
const EN_FAZLA_BAYT = 2 * 1024 * 1024;
/** reviews.list: sayfa başına en çok 100; son haftanın yorumları için birkaç sayfa yeter */
const YORUM_SAYFASI = 5;

export interface MagazaSecenek {
  fetchFn?: typeof fetch;
  simdi?: () => Date;
  itunesKok?: string;
  tokenUrl?: string;
  playKok?: string;
  /** 51 */
  ascKok?: string;
  depoKok?: string;
}

export class MagazaHatasi extends Error {
  constructor(ileti: string, readonly kod: HataKodu) {
    super(ileti);
    this.name = "MagazaHatasi";
  }
}

function iz(...parca: string[]): string {
  return createHash("sha256").update(parca.join("\u0000")).digest("hex").slice(0, 16);
}

/** Ayar ve sır değişince değişen iz (sır kendisi değil, özeti) */
export function magazaIzi(k: Pick<SaglayiciKaydi, "tip" | "ayar" | "sirlar">): string {
  const a = k.ayar ?? {};
  return k.tip === "appstore"
    ? iz("appstore", String(appStoreKimligi(a.uygulama) ?? ""), String(magazaUlkesi(a.ulke) ?? ""),
      String(issuerKimligi(a.issuer) ?? ""), String(anahtarKimligi(a.anahtar_kimligi) ?? ""), String(saticiNumarasi(a.satici) ?? ""),
      iz(k.sirlar.ozel_anahtar ?? ""))
    : iz("googleplay", String(playPaketi(a.paket) ?? ""), iz(k.sirlar.servis_hesabi ?? ""), String(raporKovasi(a.rapor_kovasi) ?? ""));
}

/** İndirme okunamadı (sürüm ve puan yine geçerli): ayar ya da izin sorunuysa sınama başarısız sayılır */
export class IndirmeHatasi extends Error {
  constructor(ileti: string, readonly kod: HataKodu, readonly ayar: boolean) {
    super(ileti);
    this.name = "IndirmeHatasi";
  }
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

/**
 * App Store Connect API jetonu (ES256, en çok 20 dk; 15 dk verilir). Özel anahtar .p8 (PKCS#8, P-256).
 * İmza IEEE P1363 (r||s) — JWT'nin beklediği biçim.
 */
export function appStoreJwt(issuer: string, anahtar: string, p8: string, simdiSn: number): string {
  const ust = b64url(JSON.stringify({ alg: "ES256", kid: anahtar, typ: "JWT" }));
  const govde = b64url(JSON.stringify({ iss: issuer, iat: simdiSn, exp: simdiSn + 15 * 60, aud: "appstoreconnect-v1" }));
  const der = p8Govdesi(p8);
  if (!der) throw new Error("p8 değil");
  const k = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  if (k.asymmetricKeyType !== "ec" || k.asymmetricKeyDetails?.namedCurve !== "prime256v1") throw new Error("P-256 değil");
  const imza = imzala("sha256", Buffer.from(`${ust}.${govde}`), { key: k, dsaEncoding: "ieee-p1363" });
  return `${ust}.${govde}.${b64url(imza)}`;
}

/** Apple'ın günü (raporlar Pasifik saatine göre): bugünün tarihi YYYY-MM-DD */
export function pasifikBugun(simdi: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(simdi);
  const al = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${al("year")}-${al("month")}-${al("day")}`;
}

async function baytOku(r: Response, enFazla: number): Promise<Buffer> {
  const beyan = Number(r.headers.get("content-length") ?? 0);
  if (beyan > enFazla) { await r.body?.cancel().catch(() => {}); throw new Error("rapor çok büyük"); }
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > enFazla) throw new Error("rapor çok büyük");
  return b;
}

/** App Store indirme ayarı: üçü ve özel anahtar birlikte; hiçbiri yoksa null (yalnız sürüm ve puan) */
function ascAyari(k: SaglayiciKaydi): { issuer: string; anahtar: string; satici: string; p8: string } | null {
  const a = k.ayar ?? {};
  const ham = [a.issuer, a.anahtar_kimligi, a.satici].map((v) => (typeof v === "string" ? v.trim() : ""));
  /* ayarlar boşsa indirme kapalı (panel ayarlar boşaltılınca kalan anahtarı da siler) */
  if (!ham.some(Boolean)) return null;
  const issuer = issuerKimligi(a.issuer), anahtar = anahtarKimligi(a.anahtar_kimligi), satici = saticiNumarasi(a.satici);
  if (!issuer || !anahtar || !satici) {
    throw new IndirmeHatasi("İndirme sayıları için Issuer ID, anahtar kimliği ve satıcı numarasının üçü de gerekli", "EKSIK_BILGI", true);
  }
  const p8 = k.sirlar.ozel_anahtar;
  if (!p8) {
    throw k.cozulemeyen.includes("ozel_anahtar")
      ? new IndirmeHatasi("App Store Connect özel anahtarı çözülemedi: yeniden girin", "SIR_COZULEMEDI", true)
      : new IndirmeHatasi("App Store Connect özel anahtarı (.p8) girilmemiş", "EKSIK_BILGI", true);
  }
  return { issuer, anahtar, satici, p8 };
}

type GunOnbellegi = Record<string, [number, number]>;

/** Önbellek uygulamaya ve satıcıya bağlı: biri değişince eski günler kullanılmaz */
function onbellekOku(v: unknown, beklenen: string): GunOnbellegi {
  const o: GunOnbellegi = {};
  if (!v || typeof v !== "object") return o;
  const kap = v as { iz?: unknown; gunler?: unknown };
  if (kap.iz !== beklenen || !kap.gunler || typeof kap.gunler !== "object") return o;
  for (const [g, x] of Object.entries(kap.gunler as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(g) && Array.isArray(x) && x.length === 2 && x.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) {
      o[g] = [x[0] as number, x[1] as number];
    }
  }
  return o;
}

/** App Store Connect satış raporu isteğinin bağlamı (jeton ve kimlikler; sır değil, jeton kısa ömürlü) */
interface AscBaglam { kok: string; jwt: string; satici: string; uygulama: string; s: MagazaSecenek; signal?: AbortSignal }

/**
 * Bir satış özeti (DAILY · MONTHLY · YEARLY): bu uygulamanın ilk indirme ve güncelleme birimleri.
 *   veri  — rapor okundu
 *   sifir — "o dönemde satış yok" (eski günün açıklamasız 404'ü de: eskiGun)
 *   bekle — rapor henüz hazır değil (sonra yeniden denenir; ay/yıl için bir alt düzeye inilir)
 *   dur   — istek sınırı ya da sunucu sorunu: bu tur biter
 * Kimlik, izin ve istek hataları IndirmeHatasi (ayar sorunu) olarak fırlar.
 */
type AscSonuc = { tur: "veri"; indirme: number; guncelleme: number } | { tur: "sifir" } | { tur: "bekle" } | { tur: "dur" };

async function ascRaporu(b: AscBaglam, frekans: "DAILY" | "MONTHLY" | "YEARLY", tarih: string, eskiGun: boolean): Promise<AscSonuc> {
  const q = new URLSearchParams({
    "filter[frequency]": frekans, "filter[reportType]": "SALES", "filter[reportSubType]": "SUMMARY",
    "filter[vendorNumber]": b.satici, "filter[reportDate]": tarih, "filter[version]": "1_0",
  });
  let r: Response;
  try {
    r = await zamanliFetch(`${b.kok}/v1/salesReports?${q.toString()}`, { headers: { authorization: `Bearer ${b.jwt}`, accept: "application/a-gzip, application/json" } },
      ZAMAN_ASIMI_MS, b.signal, "feed_fetch", b.s.fetchFn ?? globalThis.fetch);
  } catch {
    throw new IndirmeHatasi("App Store Connect yanıt vermedi (zaman aşımı)", "AG_ZAMAN_ASIMI", false);
  }
  if (r.status === 401) { await r.body?.cancel().catch(() => {}); throw new IndirmeHatasi("App Store Connect anahtarı kabul etmedi (401): Issuer ID, anahtar kimliği ve .p8 dosyası aynı anahtarın olmalı", "KIMLIK_REDDEDILDI", true); }
  if (r.status === 403) { await r.body?.cancel().catch(() => {}); throw new IndirmeHatasi("Anahtarın satış raporlarına erişimi yok (403): ekip anahtarı olmalı, erişimi Finans, Satış ve Raporlar ya da Yönetici", "KIMLIK_REDDEDILDI", true); }
  if (r.status === 429) { await r.body?.cancel().catch(() => {}); return { tur: "dur" }; }
  if (r.status === 404) {
    /* "rapor henüz hazır değil" sonra yeniden denenir; "o dönemde satış yok" sıfırdır (dün için yalnız açıkça yazıyorsa) */
    let ayrinti = "";
    try { ayrinti = (await metinOku(r, 64 * 1024)).slice(0, 4000); } catch { ayrinti = ""; }
    if (/not available yet/i.test(ayrinti)) return { tur: "bekle" };
    if (eskiGun || /no sales/i.test(ayrinti)) return { tur: "sifir" };
    return { tur: "bekle" };
  }
  if (r.status === 400) {
    await r.body?.cancel().catch(() => {});
    throw new IndirmeHatasi("Satış raporu isteği reddedildi (400): satıcı numarasını denetleyin (Ödemeler ve Mali Raporlar sayfasının sol üstü)", "ADRES_HATALI", true);
  }
  if (!r.ok) { await r.body?.cancel().catch(() => {}); return { tur: "dur" }; }
  let tsv: string;
  try {
    const bb = await baytOku(r, RAPOR_EN_FAZLA_BAYT);
    tsv = (bb.length >= 2 && bb[0] === 0x1f && bb[1] === 0x8b ? gunzipSync(bb, { maxOutputLength: 64 * 1024 * 1024 }) : bb).toString("utf8");
  } catch {
    throw new IndirmeHatasi("Satış raporu açılamadı (beklenmeyen biçim)", "BICIM_UYUMSUZ", false);
  }
  const c = satisRaporuCoz(tsv, b.uygulama);
  return { tur: "veri", indirme: c.indirme, guncelleme: c.guncelleme };
}

/** 57: kapanmış dönemlerin ilk indirmeleri — "Y2025" (yıl), "M2026-03" (ay), "D2026-02-27" (ayın raporu gecikince gün) */
type DonemOnbellegi = Record<string, number>;
const DONEM_ANAHTARI = /^(Y\d{4}|M\d{4}-\d{2}|D\d{4}-\d{2}-\d{2})$/;

function donemOku(v: unknown, beklenen: string): DonemOnbellegi {
  const o: DonemOnbellegi = {};
  if (!v || typeof v !== "object") return o;
  const kap = v as { iz?: unknown; donemler?: unknown };
  if (kap.iz !== beklenen || !kap.donemler || typeof kap.donemler !== "object") return o;
  for (const [k, n] of Object.entries(kap.donemler as Record<string, unknown>)) {
    if (DONEM_ANAHTARI.test(k) && typeof n === "number" && Number.isFinite(n) && n >= 0) o[k] = Math.round(n);
  }
  return o;
}

const ikiHane = (n: number) => String(n).padStart(2, "0");
/** "YYYY-MM" ayının günleri ("YYYY-MM-DD"), en çok `son` gününe kadar */
function ayinGunleri(yil: number, ay: number, son?: string): string[] {
  const out: string[] = [];
  const gunSayisi = new Date(Date.UTC(yil, ay, 0)).getUTCDate();
  for (let g = 1; g <= gunSayisi; g++) {
    const t = `${yil}-${ikiHane(ay)}-${ikiHane(g)}`;
    if (son && t > son) break;
    out.push(t);
  }
  return out;
}

/** Görevleri en çok dörder dörder, süre bütçesi içinde çalıştır; bütçe ya da durdurma sinyalinde kalanlar sonraki tura */
async function sirayla(isler: Array<() => Promise<boolean | void>>, bitis: number, signal?: AbortSignal): Promise<boolean> {
  let dur = false;
  const kuyruk = [...isler];
  const isci = async (): Promise<void> => {
    for (;;) {
      if (dur || signal?.aborted || Date.now() > bitis) return;
      const is = kuyruk.shift();
      if (!is) return;
      if ((await is()) === false) dur = true;
    }
  };
  await Promise.all(Array.from({ length: Math.min(ASC_ESZAMANLI, kuyruk.length) }, isci));
  return !dur && kuyruk.length === 0;
}

/**
 * 57 · App Store'un ömür boyu ilk indirmeleri. Uygulamanın yayın yılından geçen yıla YILLIK, bu yılın geçmiş aylarında
 * AYLIK, bu ay GÜNLÜK özet. Dönemin raporu hazır değilse bir alt düzey (yıl → aylar → günler). `gunler` günlük
 * önbellektir (indirme penceresiyle ortak; bu ayın eksik günleri buraya eklenir). Bu ayın son günü (dün) henüz
 * hazır değilse toplam bir önceki güne kadar sayılır; başka eksik varsa toplam null (yarım sayı yazılmaz).
 */
export async function appStoreToplami(k: SaglayiciKaydi, gunler: GunOnbellegi, eski: unknown, yayin: string | null, s: MagazaSecenek = {}, signal?: AbortSignal):
  Promise<{ toplam: number | null; son_gun: string | null; onbellek: { iz: string; donemler: DonemOnbellegi }; eksik: boolean } | null> {
  const ayar = ascAyari(k);
  if (!ayar) return null;
  const uygulama = appStoreKimligi(k.ayar.uygulama);
  if (!uygulama) return null;
  const simdi = (s.simdi ?? (() => new Date()))();
  let jwt: string;
  try {
    jwt = appStoreJwt(ayar.issuer, ayar.anahtar, ayar.p8, Math.floor(simdi.getTime() / 1000));
  } catch {
    throw new IndirmeHatasi("Özel anahtar okunamadı: AuthKey_….p8 dosyasının tamamını yapıştırın", "BICIM_UYUMSUZ", true);
  }
  const b: AscBaglam = { kok: (s.ascKok ?? "https://api.appstoreconnect.apple.com").replace(/\/+$/, ""), jwt, satici: ayar.satici, uygulama, s, signal };
  const dun = gunEkle(pasifikBugun(simdi), -1);
  const izi = iz(uygulama, ayar.satici);
  const d = donemOku(eski, izi);
  const yil = Number(dun.slice(0, 4)), ay = Number(dun.slice(5, 7));
  const yayinYili = Number(String(yayin ?? "").slice(0, 4));
  /* yayın yılı bilinmiyorsa son on yıl (satış olmayan yıl "satış yok" ile sıfır kaydedilir) */
  const ilkYil = Number.isInteger(yayinYili) && yayinYili >= 2008 && yayinYili <= yil ? yayinYili : Math.max(2008, yil - 10);
  const ayAdi = (y: number, m: number) => `${y}-${ikiHane(m)}`;
  const bitis = Date.now() + ASC_TOPLAM_BUTCE_MS;
  const bekleyenYil: number[] = [];
  const bekleyenAy: Array<[number, number]> = [];
  const donem = (anahtar: string, frekans: "MONTHLY" | "YEARLY", tarih: string, bekle: () => void) => async (): Promise<boolean> => {
    const r = await ascRaporu(b, frekans, tarih, false);
    if (r.tur === "veri") d[anahtar] = r.indirme;
    else if (r.tur === "sifir") d[anahtar] = 0;
    else if (r.tur === "bekle") bekle();
    return r.tur !== "dur";
  };
  const gunIsi = (gun: string, yaz: (n: number, g: number) => void) => async (): Promise<boolean> => {
    const r = await ascRaporu(b, "DAILY", gun, gun < dun);
    if (r.tur === "veri") yaz(r.indirme, r.guncelleme);
    else if (r.tur === "sifir") yaz(0, 0);
    return r.tur !== "dur";
  };
  let tamam = true;
  /* 1) geçmiş yıllar ve bu yılın geçmiş ayları (önbellekte yoksa) */
  const isler1: Array<() => Promise<boolean>> = [];
  for (let y = ilkYil; y < yil; y++) if (d[`Y${y}`] === undefined) isler1.push(donem(`Y${y}`, "YEARLY", String(y), () => bekleyenYil.push(y)));
  for (let m = 1; m < ay; m++) if (d[`M${ayAdi(yil, m)}`] === undefined) isler1.push(donem(`M${ayAdi(yil, m)}`, "MONTHLY", ayAdi(yil, m), () => bekleyenAy.push([yil, m])));
  tamam = (await sirayla(isler1, bitis, signal)) && tamam;
  /* 2) yıllığı hazır olmayan yılın ayları */
  const isler2: Array<() => Promise<boolean>> = [];
  for (const y of bekleyenYil) {
    for (let m = 1; m <= 12; m++) if (d[`M${ayAdi(y, m)}`] === undefined) isler2.push(donem(`M${ayAdi(y, m)}`, "MONTHLY", ayAdi(y, m), () => bekleyenAy.push([y, m])));
  }
  tamam = (await sirayla(isler2, bitis, signal)) && tamam;
  /* 3) aylığı hazır olmayan ayın günleri ve bu ayın eksik günleri (dün dahil) */
  const isler3: Array<() => Promise<boolean>> = [];
  for (const [y, m] of bekleyenAy) {
    for (const g of ayinGunleri(y, m)) {
      if (gunler[g] === undefined && d[`D${g}`] === undefined) isler3.push(gunIsi(g, (n) => { d[`D${g}`] = n; }));
    }
  }
  for (const g of ayinGunleri(yil, ay, dun)) if (gunler[g] === undefined) isler3.push(gunIsi(g, (n, u) => { gunler[g] = [n, u]; }));
  tamam = (await sirayla(isler3, bitis, signal)) && tamam;

  /* toplam: her dönem en iri hazır raporundan */
  let toplam = 0, eksik = !tamam;
  const gunDegeri = (g: string): number | undefined => gunler[g]?.[0] ?? d[`D${g}`];
  const ayToplami = (y: number, m: number): void => {
    const a = d[`M${ayAdi(y, m)}`];
    if (a !== undefined) { toplam += a; return; }
    for (const g of ayinGunleri(y, m)) {
      const n = gunDegeri(g);
      if (n === undefined) eksik = true; else toplam += n;
    }
  };
  for (let y = ilkYil; y < yil; y++) {
    const t = d[`Y${y}`];
    if (t !== undefined) toplam += t; else for (let m = 1; m <= 12; m++) ayToplami(y, m);
  }
  for (let m = 1; m < ay; m++) ayToplami(yil, m);
  let son: string | null = null;
  for (const g of ayinGunleri(yil, ay, dun)) {
    const n = gunDegeri(g);
    if (n === undefined) {
      /* yalnız dünün raporu gecikebilir: toplam bir önceki güne kadar */
      if (g !== dun) eksik = true;
      continue;
    }
    toplam += n;
    son = g;
  }
  /* bu ayın hiçbir günü henüz yoksa toplam geçen ayın sonuna kadar */
  if (!son) son = gunEkle(`${ayAdi(yil, ay)}-01`, -1);
  /* önbellek: yılı okunmuş ayların ve ayı okunmuş günlerin ayrıntısı atılır */
  for (const k2 of Object.keys(d)) {
    if (k2.startsWith("M") && d[`Y${k2.slice(1, 5)}`] !== undefined) delete d[k2];
    if (k2.startsWith("D") && (d[`M${k2.slice(1, 8)}`] !== undefined || d[`Y${k2.slice(1, 5)}`] !== undefined)) delete d[k2];
  }
  return { toplam: eksik ? null : toplam, son_gun: eksik ? null : son, onbellek: { iz: izi, donemler: d }, eksik };
}

/**
 * App Store günlük indirmeleri: eksik günler (en çok 35) Satış ve Eğilimler'den. Dün raporu henüz yoksa
 * sonra yeniden denenir; daha eski günde "satış yok" 404'ü sıfır sayılır. Pencere son 30 gün.
 */
export async function appStoreIndirmeleri(k: SaglayiciKaydi, eski: unknown, s: MagazaSecenek = {}, signal?: AbortSignal):
  Promise<{ ozet: IndirmeOzeti; onbellek: { iz: string; gunler: GunOnbellegi }; eksik: boolean } | null> {
  const ayar = ascAyari(k);
  if (!ayar) return null;
  const uygulama = appStoreKimligi(k.ayar.uygulama);
  if (!uygulama) throw new IndirmeHatasi("App Store kimliği eksik", "EKSIK_BILGI", true);
  const simdi = (s.simdi ?? (() => new Date()))();
  let jwt: string;
  try {
    jwt = appStoreJwt(ayar.issuer, ayar.anahtar, ayar.p8, Math.floor(simdi.getTime() / 1000));
  } catch {
    throw new IndirmeHatasi("Özel anahtar okunamadı: AuthKey_….p8 dosyasının tamamını yapıştırın", "BICIM_UYUMSUZ", true);
  }
  const kok = (s.ascKok ?? "https://api.appstoreconnect.apple.com").replace(/\/+$/, "");
  const dun = gunEkle(pasifikBugun(simdi), -1);
  const onbellekIzi = iz(uygulama, ayar.satici);
  const onbellek = onbellekOku(eski, onbellekIzi);
  const eksikler: string[] = [];
  for (let i = 0; i < INDIRME_PENCERESI && eksikler.length < EN_COK_GUN; i++) {
    const gun = gunEkle(dun, -i);
    if (!onbellek[gun]) eksikler.push(gun);
  }
  /* bir turda en çok 45 sn (sınama 75 sn bekliyor); dört istek birlikte; kalan günler sonraki tura */
  const bitis = Date.now() + ASC_BUTCE_MS;
  let dur = false;
  const b: AscBaglam = { kok, jwt, satici: ayar.satici, uygulama, s, signal };
  const birGun = async (gun: string): Promise<void> => {
    const r = await ascRaporu(b, "DAILY", gun, gun < dun);
    if (r.tur === "veri") onbellek[gun] = [r.indirme, r.guncelleme];
    else if (r.tur === "sifir") onbellek[gun] = [0, 0];
    else if (r.tur === "dur") dur = true;
  };
  const kuyruk = [...eksikler];
  const isci = async (): Promise<void> => {
    for (;;) {
      if (dur || signal?.aborted || Date.now() > bitis) return;
      const gun = kuyruk.shift();
      if (!gun) return;
      await birGun(gun);
    }
  };
  await Promise.all(Array.from({ length: Math.min(ASC_ESZAMANLI, kuyruk.length) }, isci));
  /* önbellek: son 40 gün */
  const sinir = gunEkle(dun, -40);
  for (const g of Object.keys(onbellek)) if (g < sinir) delete onbellek[g];
  const indirmeler = Object.fromEntries(Object.entries(onbellek).map(([g, x]) => [g, x[0]]));
  const guncellemeler = Object.fromEntries(Object.entries(onbellek).map(([g, x]) => [g, x[1]]));
  const p = pencere(indirmeler, INDIRME_PENCERESI, dun);
  const pg = pencere(guncellemeler, INDIRME_PENCERESI, dun);
  const sonVeri = Object.keys(onbellek).sort().pop() ?? null;
  /* penceredeki eksik gün (henüz hazır olmayan dün dahil): sonraki tur yarım saat sonra */
  const eksik = Array.from({ length: INDIRME_PENCERESI }, (_, i) => gunEkle(dun, -i)).some((g) => !onbellek[g]);
  return {
    ozet: { gun: INDIRME_PENCERESI, toplam: p.toplam, guncelleme: pg.toplam, son_gun: sonVeri, seri: p.seri, hata: null },
    onbellek: { iz: onbellekIzi, gunler: onbellek },
    eksik,
  };
}

/** Bir önceki indirme özeti + yeni hata (geçici sorunda eski sayılar görünmeye devam eder) */
export function indirmeHatali(onceki: unknown, hata: string): IndirmeOzeti {
  const o = onceki && typeof onceki === "object" && !Array.isArray(onceki) ? (onceki as Partial<IndirmeOzeti>) : {};
  return {
    gun: typeof o.gun === "number" ? o.gun : INDIRME_PENCERESI,
    toplam: typeof o.toplam === "number" ? o.toplam : null,
    ...(typeof o.guncelleme === "number" ? { guncelleme: o.guncelleme } : {}),
    ...(typeof o.tum === "number" ? { tum: o.tum } : {}),
    ...(typeof o.aktif === "number" ? { aktif: o.aktif } : {}),
    son_gun: typeof o.son_gun === "string" ? o.son_gun : null,
    seri: Array.isArray(o.seri) ? o.seri : [],
    hata,
  };
}

async function jsonOku(r: Response): Promise<unknown> {
  const t = await metinOku(r, EN_FAZLA_BAYT);
  try {
    return JSON.parse(t) as unknown;
  } catch {
    throw new MagazaHatasi("Mağazanın yanıtı okunamadı (beklenmeyen biçim)", "BICIM_UYUMSUZ");
  }
}

function agHatasi(e: unknown, kim: string): MagazaHatasi {
  if (e instanceof MagazaHatasi) return e;
  const ad = e instanceof Error ? `${e.name} ${e.message}` : "";
  return /timeout|abort|zaman/i.test(ad)
    ? new MagazaHatasi(`${kim} yanıt vermedi (zaman aşımı)`, "AG_ZAMAN_ASIMI")
    : new MagazaHatasi(`${kim} ulaşılamadı`, "AG_ZAMAN_ASIMI");
}

/* ── App Store ─────────────────────────────────────────────────── */

export async function appStoreOku(k: SaglayiciKaydi, s: MagazaSecenek = {}, signal?: AbortSignal): Promise<MagazaVerisi> {
  const kimlik = appStoreKimligi(k.ayar.uygulama);
  if (!kimlik) throw new MagazaHatasi("App Store kimliği eksik ya da geçersiz: mağaza sayfasının bağlantısını girin", "EKSIK_BILGI");
  const ulke = magazaUlkesi(k.ayar.ulke);
  if (!ulke) throw new MagazaHatasi("Mağaza ülkesi iki harfli kod olmalı (ör. tr)", "ADRES_HATALI");
  const kok = (s.itunesKok ?? "https://itunes.apple.com").replace(/\/+$/, "");
  let r: Response;
  try {
    r = await zamanliFetch(`${kok}/lookup?id=${kimlik}&country=${ulke}&entity=software`,
      { headers: { accept: "application/json" } }, ZAMAN_ASIMI_MS, signal, "feed_fetch", s.fetchFn ?? globalThis.fetch);
  } catch (e) {
    throw agHatasi(e, "App Store");
  }
  if (r.status === 429) throw new MagazaHatasi("App Store istek sınırı aşıldı (429); daha sonra yeniden denenir", "KOTA_ASILDI");
  if (r.status >= 500) throw new MagazaHatasi(`App Store yanıt veremedi (HTTP ${r.status})`, "SUNUCU_HATASI");
  if (!r.ok) throw new MagazaHatasi(`App Store isteği reddedildi (HTTP ${r.status})`, "BILINMEYEN");
  const veri = itunesCoz(await jsonOku(r), (s.simdi ?? (() => new Date()))());
  if (!veri) {
    throw new MagazaHatasi(`Uygulama bulunamadı: kimlik yanlış ya da uygulama "${ulke}" mağazasında yayında değil`, "BULUNAMADI");
  }
  return veri;
}

/* ── Google Play ───────────────────────────────────────────────── */

interface Jeton { deger: string; bitis: number; izi: string }

export class GooglePlayOkuyucu {
  private jeton: Jeton | null = null;

  constructor(private readonly s: MagazaSecenek = {}) {}

  private async erisimJetonu(k: SaglayiciKaydi, signal?: AbortSignal): Promise<string> {
    /* 51: rapor kovası verildiyse aynı jeton Cloud Storage'ı da (salt okuma) okur */
    const kapsam = raporKovasi(k.ayar.rapor_kovasi) ? `${KAPSAM} ${DEPO_KAPSAMI}` : KAPSAM;
    const ham = k.sirlar.servis_hesabi;
    if (!ham) {
      throw k.cozulemeyen.includes("servis_hesabi")
        ? new MagazaHatasi("Servis hesabı anahtarı çözülemedi: panelden yeniden girin", "SIR_COZULEMEDI")
        : new MagazaHatasi("Servis hesabı anahtarı girilmemiş", "EKSIK_BILGI");
    }
    const h = servisHesabiCoz(ham);
    if (!h || !h.clientEmail) {
      throw new MagazaHatasi("Servis hesabı JSON dosyasının tamamını yapıştırın (client_email ve private_key gerekli)", "EKSIK_BILGI");
    }
    try {
      if (createPrivateKey(h.privateKey).asymmetricKeyType !== "rsa") throw new Error("rsa değil");
    } catch {
      throw new MagazaHatasi("Servis hesabının özel anahtarı okunamadı (JSON bozuk ya da eksik)", "BICIM_UYUMSUZ");
    }
    const tokenUrl = this.s.tokenUrl ?? "https://oauth2.googleapis.com/token";
    const izi = iz(h.clientEmail, h.privateKey, tokenUrl, kapsam);
    const simdi = (this.s.simdi ?? (() => new Date()))().getTime();
    if (this.jeton && this.jeton.izi === izi && this.jeton.bitis > simdi) return this.jeton.deger;
    let r: Response;
    try {
      r = await zamanliFetch(tokenUrl, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion: googleJwt({ clientEmail: h.clientEmail, privateKey: h.privateKey, tokenUrl }, kapsam, Math.floor(simdi / 1000)),
        }).toString(),
      }, ZAMAN_ASIMI_MS, signal, "feed_fetch", this.s.fetchFn ?? globalThis.fetch);
    } catch (e) {
      throw agHatasi(e, "Google");
    }
    /* ⚠ Google'ın hata metni anahtar parçası içerebilir: yalnız kod (error alanı) okunur */
    let g: Record<string, unknown> | null = null;
    try { g = (await jsonOku(r)) as Record<string, unknown>; } catch { g = null; }
    if (!r.ok || typeof g?.access_token !== "string") {
      const kod = typeof g?.error === "string" && /^[a-z_]{1,40}$/.test(g.error) ? g.error : `HTTP ${r.status}`;
      throw kod === "invalid_grant"
        ? new MagazaHatasi("Google anahtarı kabul etmedi (anahtar silinmiş ya da hesap yanlış)", "KIMLIK_REDDEDILDI")
        : new MagazaHatasi(`Google erişim jetonu alınamadı (${kod})`, r.status >= 500 ? "SUNUCU_HATASI" : "KIMLIK_REDDEDILDI");
    }
    const sure = typeof g.expires_in === "number" && g.expires_in > 120 ? g.expires_in : 3600;
    this.jeton = { deger: g.access_token, bitis: simdi + (sure - 300) * 1000, izi };
    return g.access_token;
  }

  private async getir(url: string, jeton: string, signal?: AbortSignal): Promise<Response> {
    try {
      return await zamanliFetch(url, { headers: { authorization: `Bearer ${jeton}`, accept: "application/json" } },
        ZAMAN_ASIMI_MS, signal, "feed_fetch", this.s.fetchFn ?? globalThis.fetch);
    } catch (e) {
      throw agHatasi(e, "Google Play");
    }
  }

  /** 51: rapor kovası (kurulumlar, genel puan) — kova yoksa null; jeton önbellekten */
  async raporlar(k: SaglayiciKaydi, signal?: AbortSignal): Promise<PlayRaporu | null> {
    if (typeof k.ayar.rapor_kovasi !== "string" || !k.ayar.rapor_kovasi.trim()) return null;
    const paket = playPaketi(k.ayar.paket);
    if (!paket) return null;
    let jeton: string;
    try {
      jeton = await this.erisimJetonu(k, signal);
    } catch (e) {
      throw new IndirmeHatasi(e instanceof Error ? e.message : "Google erişim jetonu alınamadı", e instanceof MagazaHatasi ? e.kod : "BILINMEYEN", false);
    }
    return playRaporlari(k, paket, jeton, this.s, signal);
  }

  /** 57: toplam kurulum yedek yolu (rapordaki toplam boşsa) — jeton önbellekten */
  async toplam(k: SaglayiciKaydi, eski: unknown, signal?: AbortSignal): Promise<Awaited<ReturnType<typeof playToplami>>> {
    if (!raporKovasi(typeof k.ayar.rapor_kovasi === "string" ? k.ayar.rapor_kovasi.trim() : "")) return null;
    const paket = playPaketi(k.ayar.paket);
    if (!paket) return null;
    let jeton: string;
    try {
      jeton = await this.erisimJetonu(k, signal);
    } catch (e) {
      throw new IndirmeHatasi(e instanceof Error ? e.message : "Google erişim jetonu alınamadı", e instanceof MagazaHatasi ? e.kod : "BILINMEYEN", false);
    }
    return playToplami(k, paket, jeton, eski, this.s, signal);
  }

  async oku(k: SaglayiciKaydi, signal?: AbortSignal): Promise<MagazaVerisi> {
    const paket = playPaketi(k.ayar.paket);
    if (!paket) throw new MagazaHatasi("Paket adı eksik ya da geçersiz (ör. com.ornek.haber)", "EKSIK_BILGI");
    const jeton = await this.erisimJetonu(k, signal);
    const kok = `${(this.s.playKok ?? "https://androidpublisher.googleapis.com").replace(/\/+$/, "")}/androidpublisher/v3/applications/${encodeURIComponent(paket)}`;

    /* 1) üretim kanalındaki yayımlanmış sürüm (düzenleme açmadan; salt okuma izni yeter) */
    const r = await this.getir(`${kok}/tracks/production/releases`, jeton, signal);
    if (r.status === 401) throw new MagazaHatasi("Google erişimi reddetti (401): anahtarı yeniden girin", "KIMLIK_REDDEDILDI");
    if (r.status === 403) {
      throw new MagazaHatasi("Bu uygulamaya erişim izni yok (403): servis hesabını Play Console › Kullanıcılar ve izinler'den davet edin", "KIMLIK_REDDEDILDI");
    }
    if (r.status === 404) throw new MagazaHatasi("Uygulama bulunamadı (404): paket adı bu geliştirici hesabında değil", "BULUNAMADI");
    if (r.status === 429) throw new MagazaHatasi("Google Play istek sınırı aşıldı (429); daha sonra yeniden denenir", "KOTA_ASILDI");
    if (r.status >= 500) throw new MagazaHatasi(`Google Play yanıt veremedi (HTTP ${r.status})`, "SUNUCU_HATASI");
    if (!r.ok) throw new MagazaHatasi(`Google Play isteği reddedildi (HTTP ${r.status})`, "BILINMEYEN");
    const surum = playSurumu(await jsonOku(r));

    /* 2) son yorumların ortalaması — "Yorumları yanıtla" izni ister; yoksa puan yok, sürüm yine geçerli */
    const yildizlar: number[] = [];
    let puanIzni = true;
    let sayfa: string | null = null;
    for (let i = 0; i < YORUM_SAYFASI; i++) {
      const y = await this.getir(`${kok}/reviews?maxResults=100${sayfa ? `&token=${encodeURIComponent(sayfa)}` : ""}`, jeton, signal);
      if (y.status === 403 || y.status === 401) { puanIzni = false; await y.body?.cancel().catch(() => {}); break; }
      if (!y.ok) { await y.body?.cancel().catch(() => {}); break; }
      const p = playYildizlari(await jsonOku(y));
      yildizlar.push(...p.yildizlar);
      if (!p.sonraki) break;
      sayfa = p.sonraki;
    }
    return {
      surum,
      puan: ortalama(yildizlar),
      puan_sayisi: puanIzni ? yildizlar.length : null,
      puan_kapsami: "son",
      puan_izni: puanIzni,
      ad: null,
      adres: `https://play.google.com/store/apps/details?id=${encodeURIComponent(paket)}`,
      okundu: (this.s.simdi ?? (() => new Date()))().toISOString(),
    };
  }
}

/** "YYYYMM" (UTC) — ay farkıyla */
function ayKodu(simdi: Date, fark: number): string {
  const d = new Date(Date.UTC(simdi.getUTCFullYear(), simdi.getUTCMonth() + fark, 1));
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export interface PlayRaporu { ozet: IndirmeOzeti; puan: number | null }

/**
 * 51: Play Console raporları (Cloud Storage, aylık CSV, UTF-16): bu ay ve geçen ay (pencere daha
 * eskiye uzanıyorsa bir ay daha) kurulumlar; puan raporundan mağazanın genel puanı. Kova verilmediyse null.
 */
/** Play rapor kovasından bir nesne (CSV metni); yoksa null. Erişim sorunları IndirmeHatasi. */
async function depoNesnesi(kok: string, kova: string, nesne: string, jeton: string, s: MagazaSecenek, signal?: AbortSignal): Promise<string | null> {
  let r: Response;
  try {
    r = await zamanliFetch(`${kok}/storage/v1/b/${encodeURIComponent(kova)}/o/${encodeURIComponent(nesne)}?alt=media`,
      { headers: { authorization: `Bearer ${jeton}` } }, ZAMAN_ASIMI_MS, signal, "feed_fetch", s.fetchFn ?? globalThis.fetch);
  } catch {
    throw new IndirmeHatasi("Rapor kovası yanıt vermedi (zaman aşımı)", "AG_ZAMAN_ASIMI", false);
  }
  if (r.status === 404) { await r.body?.cancel().catch(() => {}); return null; }
  depoHatasi(r);
  try {
    return raporMetni(await baytOku(r, RAPOR_EN_FAZLA_BAYT));
  } catch {
    throw new IndirmeHatasi("Rapor dosyası okunamadı (çok büyük ya da bozuk)", "BICIM_UYUMSUZ", false);
  }
}

/** Kovanın hata yanıtları (404 dışında): izin ve sunucu sorunları IndirmeHatasi; başarılıysa döner */
function depoHatasi(r: Response): void {
  if (r.status === 401 || r.status === 403) {
    void r.body?.cancel().catch(() => {});
    throw new IndirmeHatasi("Rapor kovasına erişim yok (403): hizmet hesabına Play Console › Kullanıcılar ve izinler › Hesap izinleri'nde "
      + "\"Uygulama bilgilerini görüntüleme ve toplu raporları indirme\" iznini verin", "KIMLIK_REDDEDILDI", true);
  }
  if (r.status === 429 || r.status >= 500) {
    void r.body?.cancel().catch(() => {});
    throw new IndirmeHatasi(`Rapor kovası şu an yanıt veremedi (HTTP ${r.status})`, r.status === 429 ? "KOTA_ASILDI" : "SUNUCU_HATASI", false);
  }
  if (!r.ok) { void r.body?.cancel().catch(() => {}); throw new IndirmeHatasi(`Rapor okunamadı (HTTP ${r.status})`, "BILINMEYEN", false); }
}

export async function playRaporlari(k: SaglayiciKaydi, paket: string, jeton: string, s: MagazaSecenek = {}, signal?: AbortSignal): Promise<PlayRaporu | null> {
  const ham = typeof k.ayar.rapor_kovasi === "string" ? k.ayar.rapor_kovasi.trim() : "";
  if (!ham) return null;
  const kova = raporKovasi(ham);
  if (!kova) throw new IndirmeHatasi("Rapor kovası gs://pubsite_prod_… biçiminde olmalı (Play Console › Raporları indir)", "ADRES_HATALI", true);
  const kok = (s.depoKok ?? "https://storage.googleapis.com").replace(/\/+$/, "");
  const oku = (nesne: string): Promise<string | null> => depoNesnesi(kok, kova, nesne, jeton, s, signal);
  const simdi = (s.simdi ?? (() => new Date()))();
  const okunan = new Set<string>();
  const gunler: Record<string, number> = {};
  let tum: number | null = null, aktif: number | null = null, son: string | null = null, bulundu = false;
  const kurulumAyi = async (ay: string) => {
    okunan.add(ay);
    const m = await oku(`stats/installs/installs_${paket}_${ay}_overview.csv`);
    if (m === null) return;
    bulundu = true;
    const k2 = playKurulumlari(csvCoz(m));
    Object.assign(gunler, k2.gunler);
    if (k2.son && (!son || k2.son > son)) { son = k2.son; tum = k2.tum; aktif = k2.aktif; }
  };
  await kurulumAyi(ayKodu(simdi, 0));
  await kurulumAyi(ayKodu(simdi, -1));
  if (son) {
    const basAy = gunEkle(son, -(INDIRME_PENCERESI - 1)).slice(0, 7).replace("-", "");
    if (!okunan.has(basAy)) await kurulumAyi(basAy);
  }
  let puan: number | null = null;
  for (const ay of [ayKodu(simdi, 0), ayKodu(simdi, -1)]) {
    const m = await oku(`stats/ratings/ratings_${paket}_${ay}_overview.csv`);
    if (m === null) continue;
    puan = playGenelPuan(csvCoz(m));
    if (puan !== null) break;
  }
  if (!bulundu) {
    return {
      ozet: { gun: INDIRME_PENCERESI, toplam: null, tum: null, aktif: null, son_gun: null, seri: [],
        hata: "Kurulum raporu bulunamadı: kova ve paket adını denetleyin; yeni bağlanan hesapta raporlar birkaç gün içinde oluşur" },
      puan,
    };
  }
  const p = pencere(gunler, INDIRME_PENCERESI, son);
  return { ozet: { gun: INDIRME_PENCERESI, toplam: p.toplam, tum, aktif, son_gun: son, seri: p.seri, hata: null }, puan };
}

/**
 * 57 · Google Play toplamı: kovadaki bütün ayların (stats/installs/installs_<paket>_YYYYMM_overview.csv) günlük kullanıcı
 * kurulumları toplanır (76: her turda; rapordaki "Total User Installs" kaldırılmış ölçü, 0 yazıyor). Kapanmış aylar
 * (geçen aydan eski) önbellekte; bu ay ve geçen ay her turda yeniden okunur. Okunamayan ay varsa toplam null.
 */
export async function playToplami(k: SaglayiciKaydi, paket: string, jeton: string, eski: unknown, s: MagazaSecenek = {}, signal?: AbortSignal):
  Promise<{ toplam: number | null; onbellek: { iz: string; aylar: Record<string, number> }; eksik: boolean } | null> {
  const kova = raporKovasi(typeof k.ayar.rapor_kovasi === "string" ? k.ayar.rapor_kovasi.trim() : "");
  if (!kova) return null;
  const kok = (s.depoKok ?? "https://storage.googleapis.com").replace(/\/+$/, "");
  const onek = `stats/installs/installs_${paket}_`;
  const desen = new RegExp(`^${onek.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\d{6})_overview\\.csv$`);
  const aylar = new Set<string>();
  let sayfa: string | null = null;
  for (let i = 0; i < 20; i++) {
    const q = new URLSearchParams({ prefix: onek, fields: "items(name),nextPageToken", ...(sayfa ? { pageToken: sayfa } : {}) });
    let r: Response;
    try {
      r = await zamanliFetch(`${kok}/storage/v1/b/${encodeURIComponent(kova)}/o?${q.toString()}`, { headers: { authorization: `Bearer ${jeton}`, accept: "application/json" } },
        ZAMAN_ASIMI_MS, signal, "feed_fetch", s.fetchFn ?? globalThis.fetch);
    } catch {
      throw new IndirmeHatasi("Rapor kovası yanıt vermedi (zaman aşımı)", "AG_ZAMAN_ASIMI", false);
    }
    depoHatasi(r);
    let j: unknown;
    try { j = await jsonOku(r); } catch { j = null; }
    const o = j && typeof j === "object" ? (j as { items?: unknown; nextPageToken?: unknown }) : {};
    for (const x of Array.isArray(o.items) ? o.items : []) {
      const m = desen.exec(String((x as { name?: unknown })?.name ?? ""));
      if (m?.[1]) aylar.add(m[1]);
    }
    sayfa = typeof o.nextPageToken === "string" && o.nextPageToken ? o.nextPageToken : null;
    if (!sayfa) break;
  }
  /* 76: ay toplamının kuralı değişti (0 yazan kaldırılmış sütun atlanıyor); eski önbellekteki sıfırlar yeniden okunur */
  const izi = iz(paket, kova, "76");
  const ham = eski && typeof eski === "object" && (eski as { iz?: unknown }).iz === izi ? (eski as { aylar?: unknown }).aylar : null;
  const c: Record<string, number> = {};
  if (ham && typeof ham === "object") {
    for (const [a, n] of Object.entries(ham as Record<string, unknown>)) if (/^\d{6}$/.test(a) && typeof n === "number" && Number.isFinite(n) && n >= 0) c[a] = Math.round(n);
  }
  const simdi = (s.simdi ?? (() => new Date()))();
  const gecenAy = ayKodu(simdi, -1);
  let toplam = 0, eksik = false;
  for (const ay of [...aylar].sort()) {
    if (ay < gecenAy && c[ay] !== undefined) { toplam += c[ay]!; continue; }
    const m = await depoNesnesi(kok, kova, `${onek}${ay}_overview.csv`, jeton, s, signal);
    if (m === null) { eksik = true; continue; }
    const n = playAyToplami(csvCoz(m));
    if (ay < gecenAy) c[ay] = n;
    toplam += n;
  }
  return { toplam: aylar.size && !eksik ? toplam : null, onbellek: { iz: izi, aylar: c }, eksik };
}

/* ── eşitleyici (beş dakikada bir) + "Bağlan ve sına" ─────────────── */

function zaman(v: unknown): number {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? t : 0;
}

export class MagazaEsitleyici {
  private readonly play: GooglePlayOkuyucu;
  private suruyor = false;

  constructor(private readonly depo: Pick<SaglayiciDeposu, "kayit" | "yenile" | "durumYaz" | "veritabaniEski">,
    private readonly s: MagazaSecenek = {}) {
    this.play = new GooglePlayOkuyucu(s);
  }

  private simdi(): Date { return (this.s.simdi ?? (() => new Date()))(); }

  async oku(k: SaglayiciKaydi, signal?: AbortSignal): Promise<MagazaVerisi> {
    return k.tip === "appstore" ? appStoreOku(k, this.s, signal) : this.play.oku(k, signal);
  }

  /** Okuma zamanı geldi mi (iz değişti, başarıdan sonra altı saat ya da hatadan sonra otuz dakika geçti) */
  zamaniGeldi(k: SaglayiciKaydi): boolean {
    const d = k.durum ?? {};
    if (d.magaza_izi !== magazaIzi(k)) return true;
    const gecen = this.simdi().getTime() - zaman(d.magaza_denendi);
    /* 51: indirmelerde eksik gün (dünün raporu henüz hazır değil, istek sınırı) varsa yarım saat sonra */
    return gecen >= (d.magaza_sonuc === "ok" && d.magaza_eksik !== true ? BASARI_ARALIGI_MS : HATA_ARALIGI_MS);
  }

  /** Bir mağazayı oku ve durumu yaz. Sonuç sınama biçiminde (sır içermez). */
  async esitle(k: SaglayiciKaydi, signal?: AbortSignal): Promise<SinamaSonucu> {
    const izi = magazaIzi(k);
    const denendi = this.simdi().toISOString();
    const ad = k.tip === "appstore" ? "App Store" : "Google Play";
    let veri: MagazaVerisi;
    try {
      veri = await this.oku(k, signal);
    } catch (e) {
      const h = e instanceof MagazaHatasi ? e : agHatasi(e, ad);
      await this.depo.durumYaz(k.id, false, h.message, { magaza_izi: izi, magaza_denendi: denendi, magaza_sonuc: "hata" }, h.kod);
      return { ok: false, ileti: h.message, kod: h.kod };
    }
    /* 51: indirme sayıları — okunamazsa sürüm ve puan yine yazılır; ayar/izin sorunuysa sınama başarısız */
    const ek: Record<string, unknown> = {};
    let eksik = false;
    let ih: IndirmeHatasi | null = null;
    try {
      if (k.tip === "appstore") {
        const r = await appStoreIndirmeleri(k, (k.durum ?? {}).magaza_gunler, this.s, signal);
        if (r) {
          veri.indirme = r.ozet; ek.magaza_gunler = r.onbellek; eksik = r.eksik;
          /* 57: ömür boyu toplam (bu ayın eksik günleri günlük önbelleğe eklenir) */
          const t = await appStoreToplami(k, r.onbellek.gunler, (k.durum ?? {}).magaza_donemler, veri.yayin_tarihi ?? null, this.s, signal);
          if (t) { veri.indirme.tum = t.toplam; ek.magaza_donemler = t.onbellek; eksik = eksik || t.eksik; }
        } else { ek.magaza_gunler = null; ek.magaza_donemler = null; }
      } else {
        const r = await this.play.raporlar(k, signal);
        if (r) {
          veri.indirme = r.ozet;
          /* 76: ömür boyu toplam her zaman bütün ayların kurulumlarından (rapordaki "Total User Installs" kaldırılmış
             ölçü, 0 yazıyor); rapordaki değer sıfırdan büyük ve daha büyükse (2018 öncesi uygulama) o. Ay okunamazsa
             rapordaki değer ya da hiçbiri (panel "hesaplanıyor" der, uydurma sayı yok). */
          if (!r.ozet.hata) {
            const rapor = r.ozet.tum ?? null;
            const t = await this.play.toplam(k, (k.durum ?? {}).magaza_play_aylar, signal);
            if (t) {
              veri.indirme.tum = t.toplam === null ? rapor : Math.max(t.toplam, rapor ?? 0);
              ek.magaza_play_aylar = t.onbellek; eksik = eksik || t.eksik;
            }
          }
          /* raporun genel puanı son yorumların ortalamasından iyi: mağazada görünen puan */
          if (r.puan !== null) { veri.puan = r.puan; veri.puan_kapsami = "genel"; veri.puan_sayisi = null; }
        }
      }
    } catch (e) {
      ih = e instanceof IndirmeHatasi ? e : new IndirmeHatasi("İndirme sayıları okunamadı", "BILINMEYEN", false);
      const onceki = ((k.durum ?? {}).magaza as { indirme?: unknown } | undefined)?.indirme;
      veri.indirme = indirmeHatali(onceki, ih.message);
      eksik = !ih.ayar;
    }
    if (ih?.ayar) {
      await this.depo.durumYaz(k.id, false, ih.message, { magaza: veri, magaza_izi: izi, magaza_denendi: denendi, magaza_sonuc: "hata", ...ek }, ih.kod);
      return { ok: false, ileti: ih.message, kod: ih.kod };
    }
    await this.depo.durumYaz(k.id, true, null, { magaza: veri, magaza_izi: izi, magaza_denendi: denendi, magaza_sonuc: "ok", magaza_eksik: eksik, ...ek });
    const parca = [veri.surum ? `sürüm ${veri.surum}` : "yayında sürüm yok",
      veri.puan !== null ? `puan ${veri.puan.toFixed(1).replace(".", ",")}` : veri.puan_izni === false ? "puan için yorum izni yok" : "puan yok"];
    if (veri.indirme) {
      const x = veri.indirme;
      parca.push(x.hata ? `${k.tip === "appstore" ? "indirmeler" : "kurulumlar"} okunamadı (${x.hata.replace(/[.:]\s*$/, "")})`
        : typeof x.tum === "number" ? `toplam ${x.tum.toLocaleString("tr-TR")} indirme`
          : x.toplam !== null ? `30 günde ${x.toplam.toLocaleString("tr-TR")} ${k.tip === "appstore" ? "indirme" : "kurulum"} (toplam hesaplanıyor)`
          : k.tip === "appstore" ? "indirme raporu henüz yok" : "kurulum raporu henüz yok");
    }
    return {
      ok: true,
      ileti: `${ad} okundu: ${parca.join(" · ")}`,
      ayrinti: { surum: veri.surum, puan: veri.puan, puan_sayisi: veri.puan_sayisi, indirme: veri.indirme?.toplam ?? null, toplam: veri.indirme?.tum ?? null },
    };
  }

  /** Zamanı gelen açık mağazaları oku (eşzamanlı ikinci tur başlamaz) */
  async tur(signal?: AbortSignal): Promise<number> {
    if (this.suruyor || this.depo.veritabaniEski) return 0;
    this.suruyor = true;
    let n = 0;
    try {
      await this.depo.yenile();
      for (const id of MAGAZA_KIMLIKLERI) {
        const k = this.depo.kayit(id);
        if (!k || !k.etkin || k.tip !== id || !this.zamaniGeldi(k)) continue;
        const r = await this.esitle(k, signal);
        n += 1;
        if (!r.ok) logger.warn("Mağaza verisi okunamadı", { saglayici: id, kod: r.kod ?? null });
      }
    } finally {
      this.suruyor = false;
    }
    return n;
  }

  /** SinamaIscisi bulucusu: "Bağlan ve sına" anında okur ve sonucu hemen yazar */
  sinanacak(id: string): { sina(signal?: AbortSignal): Promise<SinamaSonucu> } | null {
    if (!(MAGAZA_KIMLIKLERI as readonly string[]).includes(id)) return null;
    const k = this.depo.kayit(id);
    if (!k || k.tur !== "altyapi" || k.tip !== (id as MagazaKimligi)) return null;
    return { sina: (sig) => this.esitle(k, sig) };
  }
}
