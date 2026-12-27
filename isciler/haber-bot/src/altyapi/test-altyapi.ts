/* ══════════════════════════════════════════════════════════════
   ALTYAPI ANAHTARLARI SINAVI (yama 287)     çalıştır: npm run test:altyapi

   Panel (kasa) ↔ ortam önceliği, PEM/JSON çözümü, VAPID çifti,
   CDN temizliğinin dinamik bilgisi ve bağlantı sınamaları.
   Ağ yok: her istek sahte `fetch` ile.
   ══════════════════════════════════════════════════════════════ */
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { generateKeyPairSync, createECDH, createVerify } = await import("node:crypto");
const A = await import("./anahtarlar.js");
const { CdnTemizleyici } = await import("../media/cdn.js");
type Kayit = import("../saglayici/tipler.js").SaglayiciKaydi;

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown): void {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}

function kayit(tip: "cloudflare" | "fcm" | "vapid", ek: Partial<Kayit> = {}): Kayit {
  return {
    id: tip, tur: "altyapi", tip, ad: tip, etkin: true, oncelik: 10,
    ayar: {}, kaynakSlug: null, durum: {}, sirlar: {}, cozulemeyen: [], ...ek,
  };
}

/* ── anahtar malzemesi (her koşuda yeni) ── */
const { privateKey: rsaOzel, publicKey: rsaAcik } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = rsaOzel.export({ type: "pkcs8", format: "pem" }).toString();
const JSON_DOSYA = JSON.stringify({
  type: "service_account",
  project_id: "kuzeybati-haber",
  private_key_id: "abc",
  private_key: PEM,
  client_email: "firebase-adminsdk-x1@kuzeybati-haber.iam.gserviceaccount.com",
  token_uri: "https://saldirgan.ornek/token",
}, null, 2);
/* özel anahtar baştaki sıfır baytı düşürebiliyor: 32 bayta tamamla */
const pad32 = (b: Buffer) => Buffer.concat([Buffer.alloc(Math.max(0, 32 - b.length)), b]);
const ecdh = createECDH("prime256v1");
ecdh.generateKeys();
const V_ACIK = ecdh.getPublicKey().toString("base64url");
const V_OZEL = pad32(ecdh.getPrivateKey()).toString("base64url");
const baska = createECDH("prime256v1");
baska.generateKeys();
const V_OZEL2 = pad32(baska.getPrivateKey()).toString("base64url");
const ZONE = "0123456789abcdef0123456789abcdef";
const BELIRTEC = "cf_" + "T".repeat(40);

/* ── 1. PEM düzeltme ── */
{
  const tekSatir = PEM.replace(/\n/g, "");
  const d = A.pemDuzelt(tekSatir);
  check("pem: tek satır düzeltildi", d !== null && d.split("\n").length > 10);
  check("pem: düzeltilmiş anahtar okunuyor", d !== null && A.servisHesabiCoz(d) !== null);
  const kacisli = PEM.replace(/\n/g, "\\n");
  check("pem: \\n kaçışlı kabul", A.pemDuzelt(kacisli) !== null);
  check("pem: çöp reddedilir", A.pemDuzelt("merhaba dünya") === null);
  /* başlık parçalardan kuruluyor: sır taraması gövdesiz başlığı anahtar sanmasın */
  const tur = ["PRIVATE", "KEY"].join(" ");
  check("pem: gövdesiz reddedilir", A.pemDuzelt(`-----BEGIN ${tur}----------END ${tur}-----`) === null);
}

/* ── 2. servis hesabı (JSON ya da PEM) ── */
{
  const j = A.servisHesabiCoz(JSON_DOSYA);
  check("json: anahtar alındı", j !== null && j.privateKey.includes("BEGIN PRIVATE KEY"));
  check("json: proje ve e-posta", j?.projectId === "kuzeybati-haber" && j.clientEmail?.endsWith(".iam.gserviceaccount.com") === true);
  check("json: token_uri kullanılmıyor", j !== null && !JSON.stringify(j).includes("saldirgan"));
  /* panelin tek satırlık alanı satır sonlarını siliyor: JSON yine geçerli */
  check("json: satır sonları silinmiş yapıştırma", A.servisHesabiCoz(JSON_DOSYA.replace(/\n/g, "")) !== null);
  check("json: bozuk reddedilir", A.servisHesabiCoz("{ bozuk") === null);
  check("json: private_key yoksa reddedilir", A.servisHesabiCoz(JSON.stringify({ project_id: "x" })) === null);
  const p = A.servisHesabiCoz(PEM);
  check("pem: yalnız anahtar kabul", p !== null && p.projectId === null);
}

/* ── 3. FCM panelden ── */
const O_FCM = { tokenUrl: "https://oauth2.googleapis.com/token", baseUrl: "https://fcm.googleapis.com" };
{
  const tam = A.fcmPanelden(kayit("fcm", { sirlar: { servis_hesabi: JSON_DOSYA } }), O_FCM);
  check("fcm: JSON ile hazır", tam.deger?.projectId === "kuzeybati-haber" && tam.kaynak === "panel");
  check("fcm: jeton adresi sabit", tam.deger?.tokenUrl === O_FCM.tokenUrl);
  const yalnizPem = A.fcmPanelden(kayit("fcm", { sirlar: { servis_hesabi: PEM } }), O_FCM);
  check("fcm: yalnız PEM'de proje gerekli", yalnizPem.deger === null && /Proje kimliği/.test(yalnizPem.sorun ?? ""));
  const pemAyarli = A.fcmPanelden(kayit("fcm", {
    sirlar: { servis_hesabi: PEM },
    ayar: { project_id: "kuzeybati-haber", client_email: "a-b@kuzeybati-haber.iam.gserviceaccount.com" },
  }), O_FCM);
  check("fcm: PEM + ayar hazır", pemAyarli.deger !== null);
  const celiski = A.fcmPanelden(kayit("fcm", { sirlar: { servis_hesabi: JSON_DOSYA }, ayar: { project_id: "baska-proje" } }), O_FCM);
  check("fcm: ayar ile JSON çelişirse kapalı", celiski.deger === null && /aynı değil/.test(celiski.sorun ?? ""));
  const yolEnjeksiyonu = A.fcmPanelden(kayit("fcm", {
    sirlar: { servis_hesabi: JSON_DOSYA.replace("kuzeybati-haber\"", "kuzeybati/../x\"") },
  }), O_FCM);
  check("fcm: biçim dışı proje kullanılmaz", yolEnjeksiyonu.deger === null);
  const yok = A.fcmPanelden(kayit("fcm"), O_FCM);
  check("fcm: sır yoksa sebep", yok.deger === null && /girilmemiş/.test(yok.sorun ?? ""));
  const cozulemedi = A.fcmPanelden(kayit("fcm", { cozulemeyen: ["servis_hesabi"] }), O_FCM);
  check("fcm: çözülemeyen sır sebebi", /çözülemedi/.test(cozulemedi.sorun ?? ""));
  const ec = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const ecli = A.fcmPanelden(kayit("fcm", { sirlar: { servis_hesabi: ec }, ayar: { project_id: "kuzeybati-haber", client_email: "a@b.iam.gserviceaccount.com" } }), O_FCM);
  check("fcm: RSA olmayan anahtar reddedilir", ecli.deger === null && /RSA/.test(ecli.sorun ?? ""));
}

/* ── 4. VAPID ── */
{
  check("vapid: çift tutarlı", A.vapidCiftiTutarli(V_ACIK, V_OZEL));
  check("vapid: başka özel anahtar tutmaz", !A.vapidCiftiTutarli(V_ACIK, V_OZEL2));
  check("vapid: biçim dışı reddedilir", !A.vapidCiftiTutarli("Bxyz", V_OZEL));
  const k = kayit("vapid", { ayar: { public_key: V_ACIK, subject: "mailto:destek@ornek.com" }, sirlar: { ozel_anahtar: V_OZEL } });
  check("vapid: panel hazır", A.vapidPanelden(k).deger?.publicKey === V_ACIK);
  const yanlis = kayit("vapid", { ayar: { public_key: V_ACIK, subject: "mailto:destek@ornek.com" }, sirlar: { ozel_anahtar: V_OZEL2 } });
  check("vapid: eş olmayan çift kapalı", A.vapidPanelden(yanlis).deger === null && /eşi değil/.test(A.vapidPanelden(yanlis).sorun ?? ""));
  const konusuz = kayit("vapid", { ayar: { public_key: V_ACIK }, sirlar: { ozel_anahtar: V_OZEL } });
  check("vapid: iletişim adresi gerekli", A.vapidPanelden(konusuz).deger === null);
  check("vapid: sınama tutarlı çifti onaylar", A.vapidSina(k).ok === true);
  check("vapid: sınama ileti sır içermez", !A.vapidSina(k).ileti.includes(V_OZEL) && !JSON.stringify(A.vapidSina(k)).includes(V_OZEL));
}

/* ── 5. öncelik: panel açıksa yalnız panel ── */
{
  const ortam = { publicKey: "B" + "o".repeat(86), privateKey: "p".repeat(43), subject: "mailto:a@b.co" };
  const acikTam = kayit("vapid", { ayar: { public_key: V_ACIK, subject: "mailto:destek@ornek.com" }, sirlar: { ozel_anahtar: V_OZEL } });
  check("öncelik: panel açık + tam → panel", A.vapidSec(acikTam, ortam).kaynak === "panel" && A.vapidSec(acikTam, ortam).deger?.publicKey === V_ACIK);
  const acikEksik = kayit("vapid", { ayar: { public_key: V_ACIK } });
  const c = A.vapidSec(acikEksik, ortam);
  check("öncelik: panel açık + eksik → ortama DÖNMEZ", c.kaynak === "panel" && c.deger === null && c.sorun !== null);
  const kapali = { ...acikTam, etkin: false };
  check("öncelik: panel kapalı → ortam", A.vapidSec(kapali, ortam).kaynak === "ortam");
  check("öncelik: kayıt yok → ortam", A.vapidSec(undefined, ortam).kaynak === "ortam");
  check("öncelik: hiçbiri → yok", A.vapidSec(undefined, { publicKey: "", privateKey: "", subject: "" }).kaynak === "yok");
  const cf = A.cloudflareSec(kayit("cloudflare", { ayar: { zone_id: ZONE }, sirlar: { api_token: BELIRTEC } }), { zoneId: "", apiToken: "" });
  check("cloudflare: panel hazır", cf.deger?.zoneId === ZONE && cf.kaynak === "panel");
  check("cloudflare: zone yoksa kapalı", A.cloudflareSec(kayit("cloudflare", { sirlar: { api_token: BELIRTEC } }), { zoneId: ZONE, apiToken: "x" }).deger === null);
  check("cloudflare: kapalı panel → ortam", A.cloudflareSec(kayit("cloudflare", { etkin: false }), { zoneId: ZONE, apiToken: "x" }).kaynak === "ortam");
  const fcmOrtam = { projectId: "p-12345", clientEmail: "e", privateKey: "k", ...O_FCM };
  check("fcm: kapalı panel → ortam", A.fcmSec(kayit("fcm", { etkin: false }), fcmOrtam).kaynak === "ortam");
  /* iz: bilgi değişince değişiyor (jeton önbelleği buna bakıyor) */
  const i1 = A.cloudflareSec(kayit("cloudflare", { ayar: { zone_id: ZONE }, sirlar: { api_token: BELIRTEC } }), { zoneId: "", apiToken: "" }).izi;
  const i2 = A.cloudflareSec(kayit("cloudflare", { ayar: { zone_id: ZONE }, sirlar: { api_token: BELIRTEC + "x" } }), { zoneId: "", apiToken: "" }).izi;
  check("iz: bilgi değişince değişir", i1 !== i2 && !i1.includes(BELIRTEC));
}

/* ── 6. JWT imzası ── */
{
  const jwt = A.fcmJwt({ clientEmail: "a@b.iam.gserviceaccount.com", privateKey: PEM, tokenUrl: O_FCM.tokenUrl }, 1_700_000_000);
  const [h, b, s] = jwt.split(".");
  const govde = JSON.parse(Buffer.from(b, "base64url").toString()) as { aud: string; iss: string; exp: number };
  check("jwt: aud sabit jeton adresi", govde.aud === O_FCM.tokenUrl && govde.exp === 1_700_003_600);
  const dogru = createVerify("RSA-SHA256").update(`${h}.${b}`).verify(rsaAcik, Buffer.from(s, "base64url"));
  check("jwt: imza doğrulanıyor", dogru);
}

/* ── 7. CDN temizliği: bilgi her seferinde okunuyor ── */
{
  let bilgi: { zoneId: string; apiToken: string; cdnBase: string } | null = null;
  let hazirlandi = 0;
  const istekler: Array<{ url: string; yetki: string; govde: string }> = [];
  const sahte = (async (url: string, init?: RequestInit) => {
    istekler.push({ url, yetki: String((init?.headers as Record<string, string>)?.Authorization ?? ""), govde: String(init?.body ?? "") });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as unknown as typeof fetch;
  /* fetchFn sabit seçenekte veriliyor; işlevli kaynakta küresel fetch: geçici değiştir */
  const asil = globalThis.fetch;
  globalThis.fetch = sahte;
  try {
    const cdn = new CdnTemizleyici(() => bilgi, async () => { hazirlandi++; });
    const r0 = await cdn.temizle(["a.jpg"]);
    check("cdn: bilgi yoksa istek yok", r0.temizlenen === 0 && istekler.length === 0 && hazirlandi === 1);
    bilgi = { zoneId: ZONE, apiToken: BELIRTEC, cdnBase: "https://medya.example.com" };
    const r1 = await cdn.temizle(["a.jpg", "b/c d.jpg"]);
    check("cdn: panel bilgisi anında kullanılıyor", r1.temizlenen === 2 && istekler.length === 1);
    check("cdn: belirteç başlıkta", istekler[0]?.yetki === `Bearer ${BELIRTEC}` && istekler[0].url.includes(ZONE));
    check("cdn: adres kodlandı", istekler[0]?.govde.includes("b/c%20d.jpg") === true);
    const sabit = new CdnTemizleyici({ zoneId: ZONE, apiToken: "t", cdnBase: "https://m.example.com", fetchFn: sahte });
    check("cdn: sabit seçenek eskisi gibi", sabit.acik === true);
    check("cdn: null kapalı", new CdnTemizleyici(null).acik === false);
  } finally {
    globalThis.fetch = asil;
  }
}

/* ── 8. Cloudflare sınaması ── */
{
  const k = kayit("cloudflare", { ayar: { zone_id: ZONE }, sirlar: { api_token: BELIRTEC } });
  const cagri: string[] = [];
  const basarili = (async (url: string) => {
    cagri.push(url);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as unknown as typeof fetch;
  const r = await A.cloudflareSina(k, { fetchFn: basarili, cdnBase: "https://medya.example.com/" });
  check("cf sınama: temizleme izni", r.ok && cagri[0]?.endsWith(`/zones/${ZONE}/purge_cache`) === true);
  const r2 = await A.cloudflareSina(k, { fetchFn: basarili, cdnBase: "", siteBase: "", hesap: "" });
  check("cf sınama: kök yoksa belirteç doğrulaması", r2.ok && cagri[1]?.endsWith("/user/tokens/verify") === true);
  const yasak = (async () => new Response(JSON.stringify({ success: false, errors: [{ code: 10000, message: "Authentication error" }] }), { status: 403 })) as unknown as typeof fetch;
  const r3 = await A.cloudflareSina(k, { fetchFn: yasak, cdnBase: "https://medya.example.com" });
  check("cf sınama: izin yok iletisi", !r3.ok && /Cache Purge/.test(r3.ileti));
  check("cf sınama: ileti sır içermez", !JSON.stringify(r3).includes(BELIRTEC) && !JSON.stringify(r).includes(BELIRTEC));
  const eksik = await A.cloudflareSina(kayit("cloudflare"), { fetchFn: basarili });
  check("cf sınama: eksik bilgi istek atmaz", !eksik.ok && cagri.length === 2);

  /* 31: hesaba ait belirteç (/user/tokens/verify tanımaz) ve r2.dev kökü */
  const HESAP = "0123456789abcdef0123456789abcdef";
  const cagri2: string[] = [];
  const hesapBelirteci = (async (url: string) => {
    cagri2.push(url);
    return url.includes("/user/tokens/verify")
      ? new Response(JSON.stringify({ success: false, errors: [{ code: 1000, message: "Invalid API Token" }] }), { status: 401 })
      : new Response(JSON.stringify({ success: true, result: { status: "active" } }), { status: 200 });
  }) as unknown as typeof fetch;
  const h1 = await A.cloudflareSina(k, { fetchFn: hesapBelirteci, cdnBase: "", siteBase: "", hesap: HESAP });
  check("cf sınama (31): hesaba ait belirteç hesap ucunda doğrulanır", h1.ok && cagri2[1] === `https://api.cloudflare.com/client/v4/accounts/${HESAP}/tokens/verify`, cagri2);
  const h2 = await A.cloudflareSina(k, { fetchFn: hesapBelirteci, cdnBase: "", siteBase: "", hesap: "" });
  check("cf sınama (31): hesap bilinmiyorsa geçersiz der", !h2.ok && /geçersiz/.test(h2.ileti));
  check("cf sınama (31): r2.dev kökü yerine site kökü", A.cfSinamaKoku("https://pub-abc.r2.dev", "https://site.example.com/") === "https://site.example.com"
    && A.cfSinamaKoku("https://medya.example.com/", "https://site.example.com") === "https://medya.example.com"
    && A.cfSinamaKoku("", "") === "" && A.cfSinamaKoku("https://pub-abc.r2.dev/", "") === "");
  check("cf sınama (31): R2 ucundan hesap kimliği (AB dahil)", A.cfHesapKimligi(`https://${HESAP}.r2.cloudflarestorage.com`) === HESAP
    && A.cfHesapKimligi(`https://${HESAP}.eu.r2.cloudflarestorage.com`) === HESAP && A.cfHesapKimligi("https://s3.example.com") === "");
}

/* ── 9. FCM sınaması ── */
{
  const k = kayit("fcm", { etkin: false, sirlar: { servis_hesabi: JSON_DOSYA } });
  const istekler: Array<{ url: string; govde: string }> = [];
  const google = (async (url: string, init?: RequestInit) => {
    istekler.push({ url, govde: String(init?.body ?? "") });
    if (url.endsWith("/token")) return new Response(JSON.stringify({ access_token: "ya29.sahte", expires_in: 3600 }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  const r = await A.fcmSina(k, { fetchFn: google, ...O_FCM });
  check("fcm sınama: kapalı kayıtta da sınanır", r.ok, r);
  check("fcm sınama: jeton sabit adrese", istekler[0]?.url === O_FCM.tokenUrl);
  check("fcm sınama: göndermeden doğrulama", istekler[1]?.url === `${O_FCM.baseUrl}/v1/projects/kuzeybati-haber/messages:send`
    && JSON.parse(istekler[1].govde).validate_only === true);
  const reddet = (async (url: string) => url.endsWith("/token")
    ? new Response(JSON.stringify({ error: "invalid_grant", error_description: "gizli parça" }), { status: 400 })
    : new Response("{}", { status: 200 })) as unknown as typeof fetch;
  const r2 = await A.fcmSina(k, { fetchFn: reddet, ...O_FCM });
  check("fcm sınama: anahtar kabul edilmedi", !r2.ok && /kabul etmedi/.test(r2.ileti) && !r2.ileti.includes("gizli parça"));
  const izinsiz = (async (url: string) => url.endsWith("/token")
    ? new Response(JSON.stringify({ access_token: "ya29.sahte" }), { status: 200 })
    : new Response(JSON.stringify({ error: { status: "PERMISSION_DENIED" } }), { status: 403 })) as unknown as typeof fetch;
  const r3 = await A.fcmSina(k, { fetchFn: izinsiz, ...O_FCM });
  check("fcm sınama: izin yok iletisi", !r3.ok && /izni yok/.test(r3.ileti));
}

/* ── 10. sınayıcı yalnız altyapı satırlarını üstleniyor ── */
{
  const depo = {
    kayit: (id: string) => id === "fcm" ? kayit("fcm") : id === "iha" ? { ...kayit("fcm"), id: "iha", tur: "haber" as const, tip: "iha" as const } : undefined,
    yenile: async () => undefined,
  };
  const s = new A.AltyapiSinayici(depo);
  check("sınayıcı: altyapı satırı", s.sinanacak("fcm") !== null);
  check("sınayıcı: başka hizmet değil", s.sinanacak("iha") === null && s.sinanacak("yok") === null);
}

/* ── 11. bağlanmamış depo: yalnız ortam ── */
{
  A.altyapiBagla(null);
  const d = A.altyapiDurumu();
  check("durum: sır yok, yalnız kaynak", !JSON.stringify(d).includes("BEGIN") && ["ortam", "yok"].includes(d.fcm.kaynak));
}

/* ── 12. (31) R2: AB bölgesindeki kova — sınama önerilen bölgeyi döndürür; varsayılan adres AB karşılığına çevrilir ── */
{
  const r2 = (ayar: Record<string, unknown>) => ({ ...kayit("vapid"), id: "r2", tip: "r2" as never, ayar,
    sirlar: { erisim_anahtari: "a".repeat(32), gizli_anahtar: "b".repeat(64) } });
  const hesap = "0123456789abcdef0123456789abcdef";
  const temel = { hesap, kova: "haber-medya", genel_adres: "https://medya.ornek.com" };
  const oneri = await A.r2Sina(r2(temel), { depoSina: async () => ({ ok: false, ms: 5, ipucu: "Kova Avrupa Birliği (EU) bölgesinde", oneriBolge: "eu" }) });
  check("r2 (31): AB önerisi ayrıntıda", !oneri.ok && (oneri.ayrinti as { oneri_bolge?: string } | undefined)?.oneri_bolge === "eu" && oneri.kod === "BULUNAMADI", oneri);
  const duz = await A.r2Sina(r2(temel), { depoSina: async () => ({ ok: false, ms: 5, ipucu: "Kova bulunamadı (adı doğru mu?)" }) });
  check("r2 (31): öneri yoksa ayrıntı yok", !duz.ok && !duz.ayrinti, duz);
  let goren = "";
  await A.r2Sina(r2({ ...temel, adres: `https://${hesap}.eu.r2.cloudflarestorage.com` }), { depoSina: async (b) => { goren = b.endpoint; return { ok: true, ms: 1 }; } });
  check("r2 (31): AB uç adresiyle bağlanır", goren === `https://${hesap}.eu.r2.cloudflarestorage.com`, goren);
  const { r2AbAdresi, depoHatasiIpucu, depoNabzi } = await import("../media/storage.js");
  check("r2 (31): AB adresi yalnız varsayılan R2 adresinden", r2AbAdresi(`https://${hesap}.r2.cloudflarestorage.com`) === `https://${hesap}.eu.r2.cloudflarestorage.com`
    && r2AbAdresi(`https://${hesap}.eu.r2.cloudflarestorage.com`) === null && r2AbAdresi("https://s3.ornek.com") === null);
  /* 34: depolama nabzı — hata ipuçları (uç adres ve anahtar sızmaz), ayarsız depoda durum yazılmaz */
  const hata = (name: string, kod?: number, message = "") => Object.assign(new Error(message || name), { name, $metadata: { httpStatusCode: kod } });
  const ipuclari = [hata("NoSuchBucket", 404), hata("InvalidAccessKeyId", 403), hata("SignatureDoesNotMatch", 403), hata("AccessDenied", 403),
    hata("TimeoutError"), hata("Error", undefined, `getaddrinfo ENOTFOUND ${hesap}.r2.cloudflarestorage.com`),
    hata("Error", undefined, "connect ECONNREFUSED 1.2.3.4:443"), hata("InternalError", 500)].map(depoHatasiIpucu);
  check("r2 (34): nabız ipuçları", JSON.stringify(ipuclari) === JSON.stringify(["Kova bulunamadı (adı doğru mu?)", "Erişim anahtarı tanınmadı",
    "Gizli anahtar yanlış", "Anahtarın bu kovaya yazma izni yok (Object Read & Write)", "Depolama yanıt vermedi",
    "Uç adres çözülemedi (hesap kimliği doğru mu?)", "Depolamaya bağlanılamadı (ağ)", "Depolamaya yazılamadı (HTTP 500)"]), ipuclari);
  check("r2 (34): ipucunda hesap kimliği yok", ipuclari.every((x) => !x.includes(hesap)), ipuclari);
  A.altyapiBagla({ kayit: () => undefined, yenile: async () => undefined });
  const ayarsiz = await depoNabzi();
  check("r2 (34): ayarlanmamış depoda nabız durum yazmaz", ayarsiz === null || ayarsiz.kaynak === "ortam", ayarsiz);

  /* 35: tarayıcı yükleme izni — ön istek yanıtının yorumu ve gerçek bir ön istek (taklit R2: kural varken / silinince) */
  const { corsYanitiIzinli, corsSinaAdres } = await import("../media/storage.js");
  const B = (o: Record<string, string>) => new Headers(o);
  const P = "https://panel.kuzey.com";
  check("cors (35): izinli (köken birebir, PUT, content-type, content-disposition)", corsYanitiIzinli(200, B({ "access-control-allow-origin": P,
    "access-control-allow-methods": "PUT, GET, HEAD", "access-control-allow-headers": "content-type,content-disposition" }), P));
  check("cors (73): yalnız content-type izni → belge yüklenemez, izin yok sayılır", !corsYanitiIzinli(200, B({ "access-control-allow-origin": P,
    "access-control-allow-methods": "PUT", "access-control-allow-headers": "content-type" }), P));
  check("cors (35): * köken ve * başlık", corsYanitiIzinli(204, B({ "access-control-allow-origin": "*", "access-control-allow-headers": "*" }), P));
  check("cors (35): kural yok (403, başlıksız)", !corsYanitiIzinli(403, B({}), P));
  check("cors (35): başka köken", !corsYanitiIzinli(200, B({ "access-control-allow-origin": "https://baska.com" }), P));
  check("cors (35): PUT yok", !corsYanitiIzinli(200, B({ "access-control-allow-origin": P, "access-control-allow-methods": "GET, HEAD" }), P));
  check("cors (35): content-type izni yok", !corsYanitiIzinli(200, B({ "access-control-allow-origin": P, "access-control-allow-headers": "x-amz-date" }), P));
  const { createServer } = await import("node:http");
  let kural: string[] = [P];
  const istekler: Array<{ yontem: string; yol: string; koken: string }> = [];
  let istenenBaslik = "";
  const sunucu = createServer((q, r) => {
    istekler.push({ yontem: q.method ?? "", yol: q.url ?? "", koken: String(q.headers.origin ?? "") });
    const k = String(q.headers.origin ?? "");
    if (q.method === "OPTIONS" && kural.includes(k)) {
      /* R2 (AllowedHeaders ["*"]) istenen başlıkları yansıtır */
      istenenBaslik = String(q.headers["access-control-request-headers"] ?? "");
      r.writeHead(200, { "access-control-allow-origin": k, "access-control-allow-methods": "PUT, GET, HEAD", "access-control-allow-headers": istenenBaslik });
    } else r.writeHead(403, { "content-type": "application/xml" });
    r.end("<Error><Code>AccessDenied</Code></Error>");
  });
  await new Promise<void>((ok) => sunucu.listen(0, "127.0.0.1", () => ok()));
  const port = (sunucu.address() as { port: number }).port;
  const hedef = `http://127.0.0.1:${port}/kuzey-medya/_health/cors-sinama`;
  const c1 = await corsSinaAdres(hedef, [P, "https://kuzey.com"]);
  check("cors (35): ön istek — panel izinli, site değil; yol kova/_health; Origin gönderildi", c1.ok
    && JSON.stringify(c1.sonuclar) === JSON.stringify([{ kaynak: P, izinli: true }, { kaynak: "https://kuzey.com", izinli: false }])
    && istekler[0]?.yontem === "OPTIONS" && istekler[0]?.yol === "/kuzey-medya/_health/cors-sinama" && istekler[0]?.koken === P, { c1, istekler });
  check("cors (73): ön istek belge başlığını da soruyor (content-type, content-disposition)", istenenBaslik === "content-type,content-disposition", istenenBaslik);
  kural = [];
  const c2 = await corsSinaAdres(hedef, [P]);
  check("cors (35): kural silinince izin yok (anahtar yetkisi gerekmeden görülür)", c2.ok && c2.sonuclar[0]?.izinli === false, c2);
  sunucu.close();
  const c3 = await corsSinaAdres(hedef, [P], 2000);
  check("cors (35): ulaşılamayan depo → ok:false, ipucu", !c3.ok && !!c3.ipucu, c3);

  /* nabız turu: kural silinmiş — yazabilen anahtar geri yazar (mevcut adresler korunur); yazamayan eksik bildirir */
  const { corsNabzi } = await import("../media/storage.js");
  const kova = { kural: ["https://eski.kuzey.com"] as string[], yazilabilir: true, okunabilir: true, yazmalar: 0 };
  const is = {
    sina: async (k: string[]) => ({ ok: true, sonuclar: k.map((kaynak) => ({ kaynak, izinli: kova.kural.includes(kaynak) })) }),
    oku: async () => (kova.okunabilir ? { ok: true, kaynaklar: kova.kural } : { ok: false, kaynaklar: [], ipucu: "yetki yok" }),
    yaz: async (k: string[]) => { kova.yazmalar++; if (!kova.yazilabilir) return { ok: false, kaynaklar: k, ipucu: "yetki yok" }; kova.kural = k; return { ok: true, kaynaklar: k }; },
  };
  const n1 = await corsNabzi([P, "https://kuzey.com"], is, true);
  check("cors nabzı (35): silinen kural geri yazıldı, eski adres korundu", n1.onarildi && n1.eksik?.length === 0
    && JSON.stringify(kova.kural) === JSON.stringify([P, "https://kuzey.com", "https://eski.kuzey.com"]), { n1, kova });
  const n2 = await corsNabzi([P], is, true);
  check("cors nabzı (35): izin tamken yazmaz", !n2.onarimDenendi && n2.eksik?.length === 0 && kova.yazmalar === 1);
  kova.kural = []; kova.yazilabilir = false; kova.okunabilir = false;
  const n3 = await corsNabzi([P], is, true);
  check("cors nabzı (35): Object Read & Write anahtar — eksik bildirilir, onarılamaz", n3.onarimDenendi && !n3.onarildi && n3.yazilan === null
    && JSON.stringify(n3.eksik) === JSON.stringify([P]));
  const n4 = await corsNabzi([P], is, false);
  check("cors nabzı (35): onarım beklemedeyken denenmez", !n4.onarimDenendi && kova.yazmalar === 2 && n4.eksik?.length === 1);
  const n5 = await corsNabzi([P], { ...is, sina: async () => ({ ok: false, sonuclar: [], ipucu: "ağ" }) }, true);
  check("cors nabzı (35): sınanamadıysa hata sayılmaz (eksik null)", n5.eksik === null && !n5.onarimDenendi);

  /* nabız → sağlayıcı satırı (index.ts'nin on dakikalık turu) */
  const { nabizDegerlendir } = await import("../media/storage.js");
  const an = new Date("2026-12-13T12:00:00Z");
  let sinamalar = 0;
  const say = { ...is, sina: async (k: string[]) => { sinamalar++; return is.sina(k); } };
  const d1 = await nabizDegerlendir({ ok: false, ms: 40, ileti: "R2 anahtarı reddedildi" }, [], say, true, an);
  check("nabız (35): R2 yazılamadı — CORS denetlenmez, ileti R2'nin, kod boş", !d1.ok && d1.ileti === "R2 anahtarı reddedildi" && d1.kod === null
    && sinamalar === 0 && JSON.stringify(d1.durum) === JSON.stringify({ nabiz_ms: 40, nabiz_at: an.toISOString() }), d1);
  const d2 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [], say, true, an);
  check("nabız (35): izlenecek adres yoksa yalnız yazma ölçülür", d2.ok && d2.kod === null && sinamalar === 0 && !("cors_eksik" in d2.durum));
  kova.kural = [P]; kova.yazilabilir = false;
  const d3 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [P], say, true, an);
  check("nabız (35): izin tam — satır yeşil, cors_eksik boş liste (eski eksik silinir)", d3.ok && d3.kod === null && sinamalar === 1
    && JSON.stringify(d3.durum.cors_eksik) === "[]" && JSON.stringify(d3.durum.cors_kaynaklar) === JSON.stringify([P]), d3);
  kova.kural = [];
  const d4 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [P, "https://kuzey.com"], say, true, an);
  check("nabız (35): kural silindi, anahtar yazamıyor — satır hataya, EKSIK_BILGI, ne yapılacağı iletide, onarım beklemeye",
    !d4.ok && d4.kod === "EKSIK_BILGI" && d4.yazamadi && !d4.onarildi && !!d4.ileti?.includes(P) && !!d4.ileti?.includes("https://kuzey.com")
    && !!d4.ileti?.includes("Tarayıcıdan yükleme") && JSON.stringify(d4.durum.cors_eksik) === JSON.stringify([P, "https://kuzey.com"]), d4);
  const d5 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [P], say, false, an);
  check("nabız (35): onarım beklemedeyken yine eksik bildirilir, yazılmaz", !d5.ok && d5.kod === "EKSIK_BILGI" && !d5.yazamadi);
  kova.yazilabilir = true; kova.okunabilir = true; kova.kural = ["https://eski.kuzey.com"];
  const d6 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [P], say, true, an);
  check("nabız (35): Admin anahtar — kural geri yazılır, satır yeşil kalır, eski adres korunur", d6.ok && d6.onarildi && d6.kod === null
    && kova.kural.includes(P) && kova.kural.includes("https://eski.kuzey.com") && JSON.stringify(d6.durum.cors_eksik) === "[]", { d6, kova });
  const d7 = await nabizDegerlendir({ ok: true, ms: 30, ileti: null }, [P], { ...is, sina: async () => ({ ok: false, sonuclar: [], ipucu: "ağ" }) }, true, an);
  check("nabız (35): ön istek atılamadı — karar yok, satır yeşil, eski cors_eksik ezilmez", d7.ok && d7.kod === null && !("cors_eksik" in d7.durum));
}

/* ── 75. Genel adres sınaması: yazılan dosya okurun adresinden okunur (404, kapalı erişim, başka içerik, ağ) ── */
{
  const { genelAdresiSina } = await import("../media/storage.js");
  const KOK = "https://medya.ornek.com/";
  const ANAHTAR = "_health/sinama-abc.txt";
  const ICERIK = "kuzeybati-sinama-1234";
  let istenen = "";
  const yanit = (durum: number, govde = "", baslik: Record<string, string> = {}) =>
    (async (u: string | URL | Request) => { istenen = String(u); return new Response(govde, { status: durum, headers: baslik }); }) as typeof fetch;
  const tamam = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(200, ICERIK + "\n"));
  check("genel (75): dosya genel adresten okundu (sondaki / tek)", tamam.ok && istenen === "https://medya.ornek.com/_health/sinama-abc.txt", { tamam, istenen });
  const yok = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(404, "<Error>NoSuchKey</Error>"));
  check("genel (75): 404 → BULUNAMADI, alan adı ve Public access yolu yazılır", !yok.ok && yok.kod === "BULUNAMADI"
    && yok.ipucu.includes("medya.ornek.com") && yok.ipucu.includes("Public access") && yok.ipucu.includes("404"), yok);
  const kapali = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(403));
  check("genel (75): 403 → genel erişim kapalı (anahtar reddi sayılmaz)", !kapali.ok && kapali.kod === "BULUNAMADI" && kapali.ipucu.includes("genel erişimi kapalı"), kapali);
  const baska = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(200, "<!doctype html><title>Site</title>"));
  check("genel (75): 200 ama başka içerik (site sayfası) → bu kovayı göstermiyor", !baska.ok && baska.kod === "BULUNAMADI" && baska.ipucu.includes("başka bir içerik"), baska);
  const sunucu5 = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(502));
  check("genel (75): 5xx → SUNUCU_HATASI", !sunucu5.ok && sunucu5.kod === "SUNUCU_HATASI", sunucu5);
  const ag = await genelAdresiSina(KOK, ANAHTAR, ICERIK, (async () => { throw Object.assign(new Error("getaddrinfo ENOTFOUND medya.ornek.com"), { code: "ENOTFOUND" }); }) as typeof fetch);
  check("genel (75): alan adı çözülmüyor → ADRES_HATALI (kesin)", !ag.ok && ag.kod === "ADRES_HATALI" && ag.ipucu.includes("çözülemedi"), ag);
  const sert = await genelAdresiSina(KOK, ANAHTAR, ICERIK, (async () => { throw Object.assign(new Error("certificate has expired"), { code: "CERT_HAS_EXPIRED" }); }) as typeof fetch);
  check("genel (75): sertifika → SERTIFIKA (kesin)", !sert.ok && sert.kod === "SERTIFIKA", sert);
  const zaman = await genelAdresiSina(KOK, ANAHTAR, ICERIK, (async () => { throw Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" }); }) as typeof fetch);
  check("genel (75): zaman aşımı → sınama geçer, uyarı yazılır (geçici olabilir)", zaman.ok && !!zaman.uyari && zaman.uyari.includes("ulaşılamadı"), zaman);
  const cf = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(403, "<html><title>Just a moment...</title><script src=/cdn-cgi/challenge-platform/x></script></html>", { "content-type": "text/html", "cf-mitigated": "challenge" }));
  check("genel (75): Cloudflare güvenlik denetimi → kapalı erişim sayılmaz, uyarıyla geçer", cf.ok && !!cf.uyari && cf.uyari.includes("güvenlik denetimi"), cf);
  const cf2 = await genelAdresiSina(KOK, ANAHTAR, ICERIK, yanit(503, "<html>cf-chl-bypass</html>", { "content-type": "text/html; charset=utf-8" }));
  check("genel (75): başlıksız denetim sayfası da (503 + cf-chl)", cf2.ok && !!cf2.uyari, cf2);
  /* r2Sina: genel adres sorunu kodla ve nedeniyle; başarıda iletide "genel adresten okundu" */
  const r2k = { ...kayit("vapid"), id: "r2", tip: "r2" as never, ayar: { hesap: "0123456789abcdef0123456789abcdef", kova: "haber-medya", genel_adres: "https://medya.ornek.com" },
    sirlar: { erisim_anahtari: "a".repeat(32), gizli_anahtar: "b".repeat(64) } };
  const r1 = await A.r2Sina(r2k, { depoSina: async () => ({ ok: false, ms: 9, ipucu: yok.ok ? "" : yok.ipucu, kod: "BULUNAMADI" as const }) });
  check("r2 (75): genel adres 404 — kodla ve nedeniyle hata", !r1.ok && r1.kod === "BULUNAMADI" && r1.ileti.includes("bu kovadaki dosyayı göstermiyor"), r1);
  const r2 = await A.r2Sina(r2k, { depoSina: async () => ({ ok: true, ms: 12, genel: true }) });
  check("r2 (75): başarıda genel adres de okundu", r2.ok && r2.ileti === "Kovaya yazıldı, genel adresten okundu ve silindi (12 ms)", r2);
  const r3 = await A.r2Sina(r2k, { depoSina: async () => ({ ok: true, ms: 7, uyari: "Genel adrese sunucudan ulaşılamadı" }) });
  check("r2 (75): belirsiz genel adres — geçer, uyarı iletide ve ayrıntıda", r3.ok && r3.ileti.includes("ulaşılamadı")
    && (r3.ayrinti as { genel_uyari?: string } | undefined)?.genel_uyari === "Genel adrese sunucudan ulaşılamadı", r3);
}

console.log(`\n  ALTYAPI SINAVI: ${ok}/${top}`);
if (ok !== top) process.exit(1);

export {};
