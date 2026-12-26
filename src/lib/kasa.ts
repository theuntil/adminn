/*
 * ┌─ SIR KASASI · kb1 (yama 278) ─────────────────────────────────┐
 * │ Sağlayıcı sırları (API anahtarı, parola…) panelde, TARAYICIDA │
 * │ şifreleniyor; veritabanına yalnız şifreli hâli gidiyor. Çözme │
 * │ anahtarı yalnız işçinin (haber-bot) ortamında duruyor          │
 * │ (KB_KASA_ANAHTARI). Panel, site ve veritabanı sırrı geri       │
 * │ okuyamıyor.                                                    │
 * │                                                                │
 * │ ⚠ BU DOSYANIN İKİ KOPYASI VAR, BİREBİR AYNI KALMALI:           │
 * │     haber-bot/src/kasa/kasa.ts                                 │
 * │     kuzeybati-admin/src/lib/kasa.ts                            │
 * │   İkisinin sınavı da aynı bilinen-yanıt vektörünü çözüyor;      │
 * │   biri değişirse sınavı kırılır.                               │
 * │                                                                │
 * │ Yapı (ECIES; HPKE'nin DHKEM-P256 + HKDF-SHA256 + AES-256-GCM    │
 * │ temel kipiyle aynı yapı taşları):                              │
 * │   1. Her şifrelemede tek kullanımlık P-256 anahtar çifti.      │
 * │   2. ECDH(geçici özel, alıcı açık) → 32 bayt ortak sır.         │
 * │   3. HKDF-SHA256(ortak, tuz = epk ‖ alıcı açık,                 │
 * │      bilgi = "kb-kasa/v1") → AES-256 anahtarı.                  │
 * │   4. AES-256-GCM, 12 bayt rastgele IV, 128 bit etiket.         │
 * │      AAD = "kb1|<kimlik>|<bağlam>"; bağlam "saglayici/alan".   │
 * │      Şifreli değer başka bir sağlayıcıya ya da alana            │
 * │      taşınırsa çözülmüyor.                                     │
 * │                                                                │
 * │ Biçim: kb1.<kimlik>.<epk>.<iv>.<şifreli+etiket>                 │
 * │   kimlik: alıcı açık anahtarının SHA-256 özetinin ilk 16       │
 * │   hanesi (hex); anahtar değişince eski kayıt hangi anahtarla    │
 * │   çözüleceğini söylüyor. Diğerleri base64url, dolgusuz.        │
 * │                                                                │
 * │ Yalnız WebCrypto kullanıyor: tarayıcıda ve Node 22'de aynı kod. │
 * └────────────────────────────────────────────────────────────────┘
 */

const SURUM = "kb1";
const OZEL_ONEK = "kbk1.";
const BILGI = new TextEncoder().encode("kb-kasa/v1");
const EC = { name: "ECDH", namedCurve: "P-256" } as const;

type Anahtar = Awaited<ReturnType<typeof globalThis.crypto.subtle.importKey>>;

function sc() {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new KasaHatasi("ortam", "Bu ortamda WebCrypto yok (HTTPS gerekir)");
  return s;
}

export type KasaHataKodu = "bicim" | "anahtar_yok" | "cozulemedi" | "ortam";

export class KasaHatasi extends Error {
  constructor(public readonly kod: KasaHataKodu, ileti?: string) {
    super(ileti ?? kod);
    this.name = "KasaHatasi";
  }
}

/* ── base64url (dolgusuz) ─────────────────────────────────────── */

export function b64u(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function b64uCoz(s: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) {
    throw new KasaHatasi("bicim", "base64url değil");
  }
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const ikili = atob(t + "===".slice((t.length + 3) % 4));
  const out = new Uint8Array(new ArrayBuffer(ikili.length));
  for (let i = 0; i < ikili.length; i++) out[i] = ikili.charCodeAt(i);
  return out;
}

function birlestir(a: Uint8Array, b: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(a.length + b.length));
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function kopya(a: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(a.length));
  out.set(a);
  return out;
}

/* ── kimlik ───────────────────────────────────────────────────── */

export async function kimlikHesapla(acikHam: Uint8Array): Promise<string> {
  const ozet = new Uint8Array(await sc().digest("SHA-256", kopya(acikHam)));
  let hex = "";
  for (let i = 0; i < 8; i++) hex += ozet[i].toString(16).padStart(2, "0");
  return hex;
}

function acikDenetle(ham: Uint8Array): void {
  if (ham.length !== 65 || ham[0] !== 0x04) {
    throw new KasaHatasi("bicim", "Açık anahtar 65 baytlık sıkıştırılmamış P-256 noktası olmalı");
  }
}

/* ── anahtar türetme ──────────────────────────────────────────── */

async function aesTuret(
  ortak: Uint8Array, epk: Uint8Array, aliciHam: Uint8Array, kullanim: "encrypt" | "decrypt",
): Promise<Anahtar> {
  const ikm = await sc().importKey("raw", kopya(ortak), "HKDF", false, ["deriveKey"]);
  return sc().deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: birlestir(epk, aliciHam), info: BILGI },
    ikm,
    { name: "AES-GCM", length: 256 },
    false,
    [kullanim],
  );
}

function aad(kimlik: string, baglam: string): Uint8Array<ArrayBuffer> {
  return kopya(new TextEncoder().encode(`${SURUM}|${kimlik}|${baglam}`));
}

/**
 * Bağlam: "saglayici/alan@alan-adı".
 *
 * ⚠ SIR ADRESE BAĞLI. Alan adı AAD'nin parçası: paneli ele geçiren
 *   biri sağlayıcının adresini kendi sunucusuna çevirse bile bot o
 *   sırrı ÇÖZEMEZ, dolayısıyla oraya göndermez. Adres değişince sır
 *   yeniden girilir (veritabanı da eski sırrı siliyor).
 */
export function baglam(saglayici: string, alan: string, alanAdi: string): string {
  if (!/^[a-z0-9][a-z0-9-]{1,47}$/.test(saglayici) || !/^[a-z][a-z0-9_]{0,39}$/.test(alan)
      || !/^[a-z0-9.-]{1,253}$/.test(alanAdi)) {
    throw new KasaHatasi("bicim", "Bağlam geçersiz");
  }
  return `${saglayici}/${alan}@${alanAdi}`;
}

/* Adresi sabit olan ya da öntanımlı adresi olan türler */
const SABIT_ALAN: Record<string, string> = {
  aa: "api.aa.com.tr",
  tcmb: "www.tcmb.gov.tr",
  /* yama 279: yapay zekâ */
  openai: "api.openai.com",
  anthropic: "api.anthropic.com",
  /* yama 281: e-posta API'leri */
  resend: "api.resend.com",
  postmark: "api.postmarkapp.com",
  sendgrid: "api.sendgrid.com",
  brevo: "api.brevo.com",
  /* yama 287: altyapı (vapid istek göndermiyor; bağlam adı sabit) */
  cloudflare: "api.cloudflare.com",
  fcm: "oauth2.googleapis.com",
  vapid: "webpush",
  /* yama 331 (50): mağaza verileri (veritabanıyla AYNI) — 51: App Store Connect özel anahtarı (.p8, isteğe bağlı)
     da bu bağlamla şifrelenir; Google Play servis hesabı */
  appstore: "itunes.apple.com",
  googleplay: "androidpublisher.googleapis.com",
  /* yama 294: Hostinger ana API'si — emekli (yama 317i); eski kayıtların sırrı panelden kaldırılana dek
     aynı bağlamla çözülebilsin diye veritabanı ve panelle birlikte duruyor */
  hostinger: "developers.hostinger.com",
};
const ONTANIM_ADRES: Record<string, string> = {
  iha: "https://abonerss.iha.com.tr/xml/standartrss",
  piyasalar: "https://piyasa.rovandcloud.com",
  /* yama 311: sitenin içerik servisleri */
  skor: "https://skor.rovand.cloud",
  eczane: "https://api.nobetecza.com",
};

/**
 * yama 281: SMTP/IMAP adresi — smtp(s)://sunucu:port, imap(s)://sunucu:port.
 * Kullanıcı adı, parola ya da yol yok. Veritabanındaki kb_posta_sunucu ile AYNI.
 */
export function postaSunucu(adres: unknown, sema: "smtp" | "imap"): string | null {
  if (typeof adres !== "string") return null;
  /* ⚠ yalnız boşluk kırpılıyor (PostgreSQL btrim gibi); sekme/satır sonu geçersiz kalır */
  const m = new RegExp(`^${sema}s?://([A-Za-z0-9.-]{1,253})(:[0-9]{1,5})?/?$`).exec(adres.replace(/^ +| +$/g, ""));
  return m ? m[1].toLowerCase() : null;
}

/**
 * yama 317: posta sunucusu adresini kurallı yazar (kaydetmeden ve şifrelemeden ÖNCE).
 *
 * ┌─ "smtp.hostinger.com" YAZAN KİŞİ HESAP EKLEYEMİYORDU ⚠️ ───────────┐
 * │ Alanın yer tutucusu çıplak sunucu adıydı; veritabanı ise           │
 * │ smtps://sunucu:465 biçimini istiyordu → 400, üstelik ":587" yüzünden│
 * │ "sağlayıcının sunucusu hata verdi" diye gösteriliyordu.             │
 * └─────────────────────────────────────────────────────────────────────┘
 *   şemasız, portsuz      → güvenli şema + öntanımlı port (smtps:465, imaps:993)
 *   şemasız, portlu       → 465/993 güvenli şema; öteki portlar düz şema (STARTTLS)
 *   şemalı, portsuz       → şemanın öntanımlı portu (smtp 587, imap 143)
 * Tanınmayan biçim olduğu gibi döner; doğrulama kullanıcıya hatayı söyler.
 * ⚠ Sır, adresin SUNUCU ADINA bağlı şifrelenir: düzeltme şifrelemeden önce yapılmalı.
 */
export function postaAdresiDuzelt(adres: unknown, sema: "smtp" | "imap"): string {
  if (typeof adres !== "string") return "";
  const ham = adres.trim();
  const m = /^(?:([a-z]+):\/\/)?([A-Za-z0-9.-]{1,253})(?::(\d{1,5}))?\/?$/i.exec(ham);
  if (!m) return ham;
  const guvenli = `${sema}s`;
  const port = { smtp: [465, 587], imap: [993, 143] }[sema];
  let sch = m[1]?.toLowerCase() ?? "";
  if (sch && sch !== sema && sch !== guvenli) return ham;
  let p = m[3] ? Number(m[3]) : null;
  if (!sch) {
    if (p === null) { sch = guvenli; p = port[0]; }
    else sch = p === port[0] ? guvenli : sema;
  } else if (p === null) {
    p = sch === guvenli ? port[0] : port[1];
  }
  return `${sch}://${m[2].toLowerCase()}:${p}`;
}

/** Sırrın bağlı olduğu alan adı (panel ve bot AYNI kuralla hesaplar) */
export function sirAlanAdi(tip: string, ayar: Record<string, unknown>): string {
  if (SABIT_ALAN[tip]) return SABIT_ALAN[tip];
  if (tip === "coingecko") return ayar.plan === "pro" ? "pro-api.coingecko.com" : "api.coingecko.com";
  /* yama 311: depolama — uç adres doluysa onun alanı, değilse <hesap>.r2.cloudflarestorage.com */
  if (tip === "r2") {
    const adres = typeof ayar.adres === "string" ? ayar.adres.trim() : "";
    if (adres) {
      const m = /^https?:\/\/([A-Za-z0-9.-]+)/.exec(adres);
      return m ? m[1].toLowerCase() : "-";
    }
    const hesap = typeof ayar.hesap === "string" ? ayar.hesap : "";
    return /^[0-9a-f]{32}$/.test(hesap) ? `${hesap}.r2.cloudflarestorage.com` : "-";
  }
  if (tip === "mailgun") return ayar.bolge === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
  if (tip === "smtp") return postaSunucu(ayar.adres, "smtp") ?? "-";
  if (tip === "kutu") {
    /* posta kutusu iki sunucuya birden bağlı: biri değişirse parola gönderilmez */
    const smtp = postaSunucu(ayar.adres, "smtp");
    if (!smtp) return "-";
    const ham = ayar.imap_adres;
    if (ham === undefined || ham === null) return smtp;
    if (typeof ham !== "string") return "-";
    if (!ham.replace(/^ +| +$/g, "")) return smtp;
    const imap = postaSunucu(ham, "imap");
    return imap ? `${smtp}+${imap}` : "-";
  }
  const ham = typeof ayar.adres === "string" && ayar.adres.trim() ? ayar.adres.trim() : (ONTANIM_ADRES[tip] ?? "");
  try {
    const h = new URL(ham).hostname.toLowerCase();
    return /^[a-z0-9.-]{1,253}$/.test(h) ? h : "-";
  } catch {
    return "-";
  }
}

/** Türün öntanımlı adresi (ayar boşken) */
export function ontanimAdres(tip: string): string | null {
  return ONTANIM_ADRES[tip] ?? null;
}

/* ── şifreleme (panel: tarayıcı) ─────────────────────────────── */

export async function sifrele(acikB64u: string, metin: string, bag: string): Promise<string> {
  const aliciHam = b64uCoz(acikB64u);
  acikDenetle(aliciHam);
  const kimlik = await kimlikHesapla(aliciHam);
  const alici = await sc().importKey("raw", aliciHam, EC, false, []);
  const gecici = await sc().generateKey(EC, true, ["deriveBits"]);
  const epk = new Uint8Array(await sc().exportKey("raw", gecici.publicKey));
  const ortak = new Uint8Array(
    await sc().deriveBits({ name: "ECDH", public: alici }, gecici.privateKey, 256),
  );
  const aes = await aesTuret(ortak, epk, aliciHam, "encrypt");
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(12)));
  const sifreli = new Uint8Array(await sc().encrypt(
    { name: "AES-GCM", iv, additionalData: aad(kimlik, bag), tagLength: 128 },
    aes,
    kopya(new TextEncoder().encode(metin)),
  ));
  return [SURUM, kimlik, b64u(epk), b64u(iv), b64u(sifreli)].join(".");
}

/** Şifreli değerin hangi anahtarla yazıldığı (biçim bozuksa null) */
export function sifreliKimlik(sifreli: string): string | null {
  const p = sifreli.split(".");
  return p.length === 5 && p[0] === SURUM && /^[0-9a-f]{16}$/.test(p[1]) ? p[1] : null;
}

/**
 * Maskeli ipucu. Kısa sırrın hiçbir hanesi gösterilmiyor:
 * 20+ karakter → son 4, 12–19 → son 2, daha kısa → yok.
 */
export function ipucu(metin: string): string {
  const t = metin.trim();
  const n = t.length >= 20 ? 4 : t.length >= 12 ? 2 : 0;
  const son = n ? t.slice(-n) : "";
  return "••••" + (/\s/.test(son) ? "" : son);
}

/* ── anahtar çifti (işçi) ─────────────────────────────────────── */

export interface AnahtarCifti {
  /** Ortam değişkenine yazılan biçim: kbk1.<pkcs8 base64url> */
  ozel: string;
  /** 65 bayt sıkıştırılmamış nokta, base64url */
  acik: string;
  kimlik: string;
}

export async function anahtarCiftiUret(): Promise<AnahtarCifti> {
  const kp = await sc().generateKey(EC, true, ["deriveBits"]);
  const pkcs8 = new Uint8Array(await sc().exportKey("pkcs8", kp.privateKey));
  const ham = new Uint8Array(await sc().exportKey("raw", kp.publicKey));
  return { ozel: OZEL_ONEK + b64u(pkcs8), acik: b64u(ham), kimlik: await kimlikHesapla(ham) };
}

interface YukluAnahtar {
  ozel: Anahtar;
  acikHam: Uint8Array<ArrayBuffer>;
  acik: string;
  kimlik: string;
}

async function ozelYukle(metin: string): Promise<YukluAnahtar> {
  const t = metin.trim();
  if (!t.startsWith(OZEL_ONEK)) {
    throw new KasaHatasi("bicim", `Kasa anahtarı "${OZEL_ONEK}" ile başlamalı`);
  }
  const pkcs8 = b64uCoz(t.slice(OZEL_ONEK.length));
  let ozel: Anahtar;
  try {
    ozel = await sc().importKey("pkcs8", pkcs8, EC, true, ["deriveBits"]);
  } catch {
    throw new KasaHatasi("bicim", "Kasa anahtarı okunamadı (P-256 PKCS#8 değil)");
  }
  /* Açık anahtar özel anahtardan: JWK'daki x ve y */
  const jwk = await sc().exportKey("jwk", ozel);
  if (!jwk.x || !jwk.y) throw new KasaHatasi("bicim", "Kasa anahtarında açık bileşen yok");
  const acikHam = birlestir(birlestir(new Uint8Array([4]), b64uCoz(jwk.x)), b64uCoz(jwk.y));
  acikDenetle(acikHam);
  /* Dışarı aktarılamaz kopya: bundan sonra bellekteki anahtar sızdırılamasın */
  const kilitli = await sc().importKey("pkcs8", pkcs8, EC, false, ["deriveBits"]);
  return { ozel: kilitli, acikHam, acik: b64u(acikHam), kimlik: await kimlikHesapla(acikHam) };
}

/* ── anahtarlık ve çözme (işçi) ──────────────────────────────── */

export class KasaAnahtarligi {
  private constructor(
    private readonly anahtarlar: Map<string, YukluAnahtar>,
    public readonly etkin: { kimlik: string; acik: string },
  ) {}

  /** İlki etkin anahtar; sonrakiler yalnız eski kayıtları çözmek için */
  static async yukle(metinler: string[]): Promise<KasaAnahtarligi> {
    const dolu = metinler.map((m) => m.trim()).filter(Boolean);
    if (dolu.length === 0) throw new KasaHatasi("anahtar_yok", "Kasa anahtarı tanımlı değil");
    const harita = new Map<string, YukluAnahtar>();
    let etkin: YukluAnahtar | null = null;
    for (const m of dolu) {
      const a = await ozelYukle(m);
      if (!etkin) etkin = a;
      harita.set(a.kimlik, a);
    }
    return new KasaAnahtarligi(harita, { kimlik: etkin!.kimlik, acik: etkin!.acik });
  }

  get kimlikler(): string[] {
    return [...this.anahtarlar.keys()];
  }

  async coz(sifreli: string, bag: string): Promise<string> {
    const p = sifreli.split(".");
    if (p.length !== 5 || p[0] !== SURUM || !/^[0-9a-f]{16}$/.test(p[1])) {
      throw new KasaHatasi("bicim", "Şifreli değer kb1 biçiminde değil");
    }
    const [, kimlik, epkS, ivS, ctS] = p;
    const a = this.anahtarlar.get(kimlik);
    if (!a) throw new KasaHatasi("anahtar_yok", `Bu değer başka bir kasa anahtarıyla yazılmış (${kimlik})`);
    const epk = b64uCoz(epkS);
    const iv = b64uCoz(ivS);
    const ct = b64uCoz(ctS);
    if (iv.length !== 12 || ct.length < 16) throw new KasaHatasi("bicim", "IV ya da etiket boyu yanlış");
    try {
      acikDenetle(epk);
      const geciciAcik = await sc().importKey("raw", epk, EC, false, []);
      const ortak = new Uint8Array(
        await sc().deriveBits({ name: "ECDH", public: geciciAcik }, a.ozel, 256),
      );
      const aes = await aesTuret(ortak, epk, a.acikHam, "decrypt");
      const acik = await sc().decrypt(
        { name: "AES-GCM", iv, additionalData: aad(kimlik, bag), tagLength: 128 },
        aes,
        ct,
      );
      return new TextDecoder("utf-8", { fatal: true }).decode(acik);
    } catch (e) {
      if (e instanceof KasaHatasi && e.kod === "bicim") throw e;
      throw new KasaHatasi("cozulemedi", "Şifreli değer çözülemedi (bozuk ya da başka alana ait)");
    }
  }
}
