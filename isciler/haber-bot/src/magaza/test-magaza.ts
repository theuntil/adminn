/* ══════════════════════════════════════════════════════════════
   MAĞAZA VERİLERİ SINAVI (yama 331 · 50)     çalıştır: npm run test:magaza

   Bağlantı/kimlik çözümü, App Store (lookup) ve Google Play (jeton,
   üretim sürümü, son yorumlar) okuması, hata eşlemesi, sır sızmaması,
   eşitleyicinin zamanlaması ve "Bağlan ve sına". 51: App Store Connect
   satış raporları (ES256 jeton, gzip TSV, gün önbelleği) ve Play rapor
   kovası (UTF-16 CSV). Ağ yok: sahte `fetch`.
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

const { generateKeyPairSync, createVerify } = await import("node:crypto");
const Y = await import("./ayristir.js");
const M = await import("./magaza.js");
type Kayit = import("../saglayici/tipler.js").SaglayiciKaydi;

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown): void {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}

function kayit(tip: "appstore" | "googleplay", ek: Partial<Kayit> = {}): Kayit {
  return {
    id: tip, tur: "altyapi", tip, ad: tip, etkin: true, oncelik: 50,
    ayar: {}, kaynakSlug: null, durum: {}, sirlar: {}, cozulemeyen: [], ...ek,
  };
}

const { privateKey: rsaOzel, publicKey: rsaAcik } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = rsaOzel.export({ type: "pkcs8", format: "pem" }).toString();
const SERVIS = JSON.stringify({
  type: "service_account", project_id: "kuzeybati-haber", private_key_id: "abc",
  private_key: PEM, client_email: "play-okur@kuzeybati-haber.iam.gserviceaccount.com",
  token_uri: "https://kotu.example/token",
});
const JETON = "ya29.SAHTE-ERISIM-JETONU-" + "x".repeat(40);
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json" } });

/* ── 1. bağlantı / kimlik çözümü ── */
{
  check("kimlik: rakam", Y.appStoreKimligi("1234567890") === "1234567890");
  check("kimlik: id önekli", Y.appStoreKimligi(" id987654321 ") === "987654321");
  check("kimlik: mağaza bağlantısı", Y.appStoreKimligi("https://apps.apple.com/tr/app/ornek-haber/id1234567890?l=tr") === "1234567890");
  check("kimlik: kısa bağlantı", Y.appStoreKimligi("https://apps.apple.com/app/id1234567") === "1234567");
  check("kimlik: dil yolsuz bağlantı", Y.appStoreKimligi("https://apps.apple.com/id1234567") === "1234567");
  check("kimlik: başka alan reddedilir", Y.appStoreKimligi("https://ornek.com/app/id1234567890") === null);
  check("kimlik: kısa sayı reddedilir", Y.appStoreKimligi("1234") === null && Y.appStoreKimligi(12345) === null);
  check("ülke: boş → tr, büyük harf küçülür", Y.magazaUlkesi("") === "tr" && Y.magazaUlkesi(" DE ") === "de");
  check("ülke: üç harf reddedilir", Y.magazaUlkesi("tur") === null);
  check("paket: düz", Y.playPaketi("com.ornek.haber") === "com.ornek.haber");
  check("paket: bağlantıdan", Y.playPaketi("https://play.google.com/store/apps/details?id=com.ornek.haber&hl=tr") === "com.ornek.haber");
  check("paket: id sonra gelen bağlantı", Y.playPaketi("https://play.google.com/store/apps/details?hl=tr&id=tr.com.ornek_2") === "tr.com.ornek_2");
  check("paket: tek parça reddedilir", Y.playPaketi("ornek") === null && Y.playPaketi("com..ornek") === null);
  check("paket: yol enjeksiyonu reddedilir", Y.playPaketi("com.ornek/../../x") === null && Y.playPaketi("com.ornek?x=1") === null);
}

/* ── 2. yanıt ayrıştırma ── */
{
  const an = new Date("2026-12-19T10:00:00Z");
  const v = Y.itunesCoz({ resultCount: 1, results: [{ wrapperType: "software", trackId: 1234567890, trackName: "Örnek Haber",
    version: "3.2.0", averageUserRating: 4.62791, userRatingCount: 1234,
    trackViewUrl: "https://apps.apple.com/tr/app/ornek-haber/id1234567890?uo=4" }] }, an);
  check("itunes: sürüm, puan, sayı, ad", v?.surum === "3.2.0" && v?.puan === 4.63 && v?.puan_sayisi === 1234 && v?.ad === "Örnek Haber" && v?.puan_kapsami === "genel");
  check("itunes: adres sorgusuz", v?.adres === "https://apps.apple.com/tr/app/ornek-haber/id1234567890");
  check("itunes: zaman", v?.okundu === "2026-12-19T10:00:00.000Z");
  check("itunes: sonuç yok → null", Y.itunesCoz({ resultCount: 0, results: [] }, an) === null && Y.itunesCoz(null, an) === null);
  const v2 = Y.itunesCoz({ results: [{ wrapperType: "software", trackId: 1, version: "1.0", userRatingCount: 0, averageUserRating: 0,
    trackViewUrl: "javascript:alert(1)" }] }, an);
  check("itunes: puansız uygulama puan null, kötü adres null", v2?.puan === null && v2?.puan_sayisi === 0 && v2?.adres === null);

  const s = Y.playSurumu({ releases: [
    { track: "production", releaseName: "16 (7.1.0)", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_PUBLISHED", activeArtifacts: [{ versionCode: 16 }] },
    { track: "production", releaseName: "17 (7.2.0)", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_PUBLISHED", activeArtifacts: [{ versionCode: 17 }] },
    { track: "production", releaseName: "18 (7.3.0)", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_IN_REVIEW", activeArtifacts: [{ versionCode: 18 }] },
    { track: "production", releaseName: "19 (7.4.0)", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_APPROVED_NOT_PUBLISHED", activeArtifacts: [{ versionCode: 19 }] },
  ] });
  check("play: en yüksek yayımlanmış sürüm (incelemedeki ve onaylı-yayımlanmamış sayılmaz)", s === "7.2.0", s);
  check("play: elle verilmiş ad", Y.playSurumu({ releases: [{ releaseName: "Kış güncellemesi 7.5", releaseLifecycleState: "PUBLISHED" }] }) === "7.5");
  check("play: yayımlanmış yok → null", Y.playSurumu({ releases: [{ releaseName: "1 (1.0)", releaseLifecycleState: "DRAFT" }] }) === null && Y.playSurumu({}) === null);
  const y = Y.playYildizlari({ reviews: [
    { comments: [{ userComment: { starRating: 5 } }, { developerComment: { text: "Teşekkürler" } }] },
    { comments: [{ userComment: { starRating: 3 } }] },
    { comments: [{ userComment: { starRating: 9 } }] },
  ], tokenPagination: { nextPageToken: "abc-123" } });
  check("play: yıldızlar (geçersiz atlanır) ve sonraki sayfa", y.yildizlar.join(",") === "5,3" && y.sonraki === "abc-123");
  check("play: ortalama", Y.ortalama([5, 4, 4]) === 4.33 && Y.ortalama([]) === null);
}

/* ── 3. App Store okuma ── */
{
  const adresler: string[] = [];
  const f = (async (url: string) => {
    adresler.push(url);
    return json({ resultCount: 1, results: [{ wrapperType: "software", trackId: 1234567890, version: "3.2.0", averageUserRating: 4.5, userRatingCount: 10 }] });
  }) as unknown as typeof fetch;
  const v = await M.appStoreOku(kayit("appstore", { ayar: { uygulama: "https://apps.apple.com/tr/app/x/id1234567890", ulke: "DE" } }), { fetchFn: f });
  check("app store: istek adresi sabit host, kimlik ve ülke", adresler[0] === "https://itunes.apple.com/lookup?id=1234567890&country=de&entity=software", adresler[0]);
  check("app store: veri", v.surum === "3.2.0" && v.puan === 4.5);
  const hata = async (ayar: Record<string, unknown>, yanit: () => Response) => {
    try {
      await M.appStoreOku(kayit("appstore", { ayar }), { fetchFn: (async () => yanit()) as unknown as typeof fetch });
      return null;
    } catch (e) { return e as InstanceType<typeof M.MagazaHatasi>; }
  };
  check("app store: kimliksiz → EKSIK_BILGI", (await hata({}, () => json({})))?.kod === "EKSIK_BILGI");
  check("app store: bulunamadı", (await hata({ uygulama: "1234567890" }, () => json({ resultCount: 0, results: [] })))?.kod === "BULUNAMADI");
  check("app store: 429", (await hata({ uygulama: "1234567890" }, () => json({}, 429)))?.kod === "KOTA_ASILDI");
  check("app store: 503", (await hata({ uygulama: "1234567890" }, () => json({}, 503)))?.kod === "SUNUCU_HATASI");
  check("app store: bozuk gövde", (await hata({ uygulama: "1234567890" }, () => new Response("<html>", { status: 200 })))?.kod === "BICIM_UYUMSUZ");
  const ag = await hata({ uygulama: "1234567890" }, () => { throw new TypeError("fetch failed"); });
  check("app store: ağ hatası", ag?.kod === "AG_ZAMAN_ASIMI");
}

/* ── 4. Google Play okuma ── */
interface Istek { url: string; yetki: string; govde: string }
function playSahte(o: { jeton?: () => Response; surum?: () => Response; yorum?: (n: number) => Response } = {}) {
  const istekler: Istek[] = [];
  let yorumSayfasi = 0;
  const f = (async (url: string, init?: RequestInit) => {
    istekler.push({ url, yetki: String((init?.headers as Record<string, string> | undefined)?.authorization ?? ""), govde: String(init?.body ?? "") });
    if (url === "https://oauth2.googleapis.com/token") return o.jeton ? o.jeton() : json({ access_token: JETON, expires_in: 3600 });
    if (url.endsWith("/tracks/production/releases")) {
      return o.surum ? o.surum() : json({ releases: [{ releaseName: "17 (7.2.0)", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_PUBLISHED", activeArtifacts: [{ versionCode: 17 }] }] });
    }
    if (url.includes("/reviews?")) {
      yorumSayfasi++;
      if (o.yorum) return o.yorum(yorumSayfasi);
      return yorumSayfasi === 1
        ? json({ reviews: [{ comments: [{ userComment: { starRating: 5 } }] }, { comments: [{ userComment: { starRating: 4 } }] }], tokenPagination: { nextPageToken: "s2" } })
        : json({ reviews: [{ comments: [{ userComment: { starRating: 3 } }] }] });
    }
    return json({}, 404);
  }) as unknown as typeof fetch;
  return { f, istekler };
}
const playKayit = (ek: Partial<Kayit> = {}) => kayit("googleplay", { ayar: { paket: "com.ornek.haber" }, sirlar: { servis_hesabi: SERVIS }, ...ek });
{
  const { f, istekler } = playSahte();
  const an = new Date("2026-12-19T10:00:00Z");
  const v = await new M.GooglePlayOkuyucu({ fetchFn: f, simdi: () => an }).oku(playKayit());
  check("play: sürüm ve son yorum ortalaması (iki sayfa)", v.surum === "7.2.0" && v.puan === 4 && v.puan_sayisi === 3 && v.puan_kapsami === "son" && v.puan_izni === true, v);
  check("play: mağaza adresi", v.adres === "https://play.google.com/store/apps/details?id=com.ornek.haber");
  const jetonIstegi = istekler[0]!;
  check("play: jeton adresi SABİT (dosyadaki token_uri kullanılmaz)", jetonIstegi.url === "https://oauth2.googleapis.com/token" && !istekler.some((x) => x.url.includes("kotu.example")));
  const assertion = new URLSearchParams(jetonIstegi.govde).get("assertion") ?? "";
  const [h, b, s] = assertion.split(".");
  const govde = JSON.parse(Buffer.from(b ?? "", "base64url").toString()) as { scope: string; aud: string; iss: string; iat: number };
  check("play: JWT kapsamı androidpublisher, aud sabit, iss hesabın e-postası",
    govde.scope === "https://www.googleapis.com/auth/androidpublisher" && govde.aud === "https://oauth2.googleapis.com/token"
    && govde.iss === "play-okur@kuzeybati-haber.iam.gserviceaccount.com" && govde.iat === 1_797_674_400);
  check("play: JWT imzası doğrulanıyor", createVerify("RSA-SHA256").update(`${h}.${b}`).verify(rsaAcik, Buffer.from(s ?? "", "base64url")));
  check("play: API istekleri taşıyıcı jetonla, ikinci sayfa jetonla",
    istekler.slice(1).every((x) => x.yetki === `Bearer ${JETON}`) && istekler.some((x) => x.url.endsWith("/reviews?maxResults=100&token=s2")));
  check("play: sürüm isteği düzenleme açmıyor (salt okuma)", !istekler.some((x) => x.url.includes("/edits")));
}
{
  /* yorum izni yok: puan yok, sürüm var */
  const { f } = playSahte({ yorum: () => json({ error: { code: 403 } }, 403) });
  const v = await new M.GooglePlayOkuyucu({ fetchFn: f }).oku(playKayit());
  check("play: yorum izni yok → puan null, izin false, sürüm var", v.surum === "7.2.0" && v.puan === null && v.puan_izni === false && v.puan_sayisi === null);
}
{
  const hata = async (o: Parameters<typeof playSahte>[0], ek: Partial<Kayit> = {}) => {
    try {
      await new M.GooglePlayOkuyucu({ fetchFn: playSahte(o).f }).oku(playKayit(ek));
      return null;
    } catch (e) { return e as InstanceType<typeof M.MagazaHatasi>; }
  };
  const anahtarHata = await hata({ jeton: () => json({ error: "invalid_grant", error_description: `Invalid JWT ${PEM.slice(30, 60)}` }, 400) });
  check("play: invalid_grant → KIMLIK_REDDEDILDI, Google'ın açıklaması iletiye girmez",
    anahtarHata?.kod === "KIMLIK_REDDEDILDI" && !anahtarHata.message.includes(PEM.slice(30, 60)) && !anahtarHata.message.includes("Invalid JWT"));
  check("play: 403 → izin yok", (await hata({ surum: () => json({}, 403) }))?.kod === "KIMLIK_REDDEDILDI");
  check("play: 404 → bulunamadı", (await hata({ surum: () => json({}, 404) }))?.kod === "BULUNAMADI");
  check("play: anahtar yok → EKSIK_BILGI", (await hata({}, { sirlar: {} }))?.kod === "EKSIK_BILGI");
  check("play: anahtar çözülemedi → SIR_COZULEMEDI", (await hata({}, { sirlar: {}, cozulemeyen: ["servis_hesabi"] }))?.kod === "SIR_COZULEMEDI");
  check("play: e-postasız PEM → EKSIK_BILGI", (await hata({}, { sirlar: { servis_hesabi: PEM } }))?.kod === "EKSIK_BILGI");
  check("play: paket yok → EKSIK_BILGI", (await hata({}, { ayar: {} }))?.kod === "EKSIK_BILGI");
  /* gövdesi bozuk anahtar (başlık şablonla: sır taraması düz PEM başlığı arar) */
  const tur = "PRIVATE KEY";
  const bozuk = await hata({}, { sirlar: { servis_hesabi: JSON.stringify({ client_email: "a@b.iam.gserviceaccount.com", private_key: `-----BEGIN ${tur}-----\nAAAA\n-----END ${tur}-----` }) } });
  check("play: okunamayan özel anahtar → BICIM_UYUMSUZ", bozuk?.kod === "BICIM_UYUMSUZ");
}
{
  /* jeton önbelleği: ikinci okumada yeniden jeton istenmez */
  const { f, istekler } = playSahte();
  const o = new M.GooglePlayOkuyucu({ fetchFn: f });
  await o.oku(playKayit());
  await o.oku(playKayit());
  check("play: jeton önbellekte (bir kez alınır)", istekler.filter((x) => x.url.endsWith("/token")).length === 1);
  await o.oku(playKayit({ sirlar: { servis_hesabi: SERVIS.replace("play-okur@", "baska@") } }));
  check("play: hesap değişince yeni jeton", istekler.filter((x) => x.url.endsWith("/token")).length === 2);
}

/* ── 5. eşitleyici: zamanlama, durum yazımı, sınama ── */
{
  let an = new Date("2026-12-19T10:00:00Z");
  const yazilan: Array<{ id: string; ok: boolean; ileti: string | null | undefined; durum: Record<string, unknown> | null | undefined; kod: unknown }> = [];
  const kayitlar: Record<string, Kayit> = {
    appstore: kayit("appstore", { ayar: { uygulama: "1234567890" } }),
    googleplay: playKayit({ etkin: false }),
  };
  let itunesSayisi = 0;
  let itunesHata = false;
  const f = (async (url: string, init?: RequestInit) => {
    if (url.startsWith("https://itunes.apple.com/")) {
      itunesSayisi++;
      return itunesHata ? json({}, 503) : json({ results: [{ wrapperType: "software", trackId: 1, version: "3.2.0", averageUserRating: 4.4, userRatingCount: 50 }] });
    }
    return playSahte().f(url, init);
  }) as unknown as typeof fetch;
  const depo = {
    veritabaniEski: false,
    kayit: (id: string) => kayitlar[id],
    yenile: async () => {},
    durumYaz: async (id: string, ok: boolean, ileti?: string | null, durum?: Record<string, unknown> | null, kod?: unknown) => {
      yazilan.push({ id, ok, ileti, durum, kod });
      const k = kayitlar[id];
      if (k && durum) k.durum = { ...k.durum, ...durum };
    },
  };
  const e = new M.MagazaEsitleyici(depo as never, { fetchFn: f, simdi: () => an });
  check("eşitleyici: ilk turda yalnız açık mağaza okunur", (await e.tur()) === 1 && itunesSayisi === 1 && yazilan[0]?.id === "appstore" && yazilan[0]?.ok === true);
  const d = yazilan[0]?.durum as { magaza?: { surum?: string }; magaza_izi?: string } | undefined;
  check("eşitleyici: durum.magaza ve iz yazıldı", d?.magaza?.surum === "3.2.0" && typeof d?.magaza_izi === "string" && d.magaza_izi.length === 16);
  an = new Date("2026-12-19T15:59:00Z");
  check("eşitleyici: altı saat dolmadan okunmaz", (await e.tur()) === 0 && itunesSayisi === 1);
  an = new Date("2026-12-19T16:01:00Z");
  check("eşitleyici: altı saat sonra yeniden okunur", (await e.tur()) === 1 && itunesSayisi === 2);
  kayitlar.appstore!.ayar = { uygulama: "1234567891" };
  check("eşitleyici: kimlik değişince hemen okunur", (await e.tur()) === 1 && itunesSayisi === 3);
  itunesHata = true;
  kayitlar.appstore!.ayar = { uygulama: "1234567892" };
  await e.tur();
  const son = yazilan[yazilan.length - 1]!;
  check("eşitleyici: hata durumu yazılır (kod ve deneme zamanı, eski veri silinmez)",
    son.ok === false && son.kod === "SUNUCU_HATASI" && typeof (son.durum as { magaza_denendi?: unknown })?.magaza_denendi === "string"
    && !("magaza" in (son.durum ?? {})) && (kayitlar.appstore!.durum as { magaza?: { surum?: string } }).magaza?.surum === "3.2.0");
  itunesHata = false;
  an = new Date("2026-12-19T16:20:00Z");
  check("eşitleyici: hatadan sonra otuz dakika dolmadan denenmez", (await e.tur()) === 0);
  an = new Date("2026-12-19T16:32:00Z");
  check("eşitleyici: otuz dakika sonra yeniden denenir", (await e.tur()) === 1 && yazilan[yazilan.length - 1]?.ok === true);

  /* sınama: kapalı satır da sınanır ve sonuç hemen yazılır; başka kimlikte yok */
  check("sınama: başka sağlayıcıyı bulmaz", e.sinanacak("fcm") === null && e.sinanacak("iha") === null);
  const s = await e.sinanacak("googleplay")!.sina();
  check("sınama: Google Play okundu, durum yazıldı", s.ok && /7\.2\.0/.test(s.ileti) && yazilan[yazilan.length - 1]?.id === "googleplay");
  const tum = JSON.stringify(yazilan) + JSON.stringify(s);
  check("sır sızmıyor: anahtar, PEM ve erişim jetonu hiçbir yazımda yok",
    !tum.includes(JETON) && !tum.includes("PRIVATE KEY") && !tum.includes(PEM.slice(40, 80)) && !tum.includes("private_key"));
}

/* ── 6. (51) indirme sayıları: ayrıştırıcılar ── */
{
  check("asc: issuer küçük harfe, biçim dışı null", Y.issuerKimligi(" 57246542-96FE-1A63-E053-0824D011072A ") === "57246542-96fe-1a63-e053-0824d011072a" && Y.issuerKimligi("57246542") === null);
  check("asc: anahtar kimliği büyük harfe, 10 karakter", Y.anahtarKimligi("2x9r4hxf34") === "2X9R4HXF34" && Y.anahtarKimligi("2X9R4HXF3") === null && Y.anahtarKimligi("2X9R4HXF3!") === null);
  check("asc: satıcı numarası rakam", Y.saticiNumarasi(" 85123456 ") === "85123456" && Y.saticiNumarasi(85123456) === "85123456" && Y.saticiNumarasi("85-1") === null);
  check("play: kova adı gs:// ve yol atılır", Y.raporKovasi("gs://pubsite_prod_rev_01234567890987654321/stats/") === "pubsite_prod_rev_01234567890987654321"
    && Y.raporKovasi("pubsite_prod_7012345") === "pubsite_prod_7012345" && Y.raporKovasi("gs://baska-kova") === null && Y.raporKovasi("") === null);
  const B = ["Provider", "Provider Country", "SKU", "Developer", "Title", "Version", "Product Type Identifier", "Units", "Developer Proceeds",
    "Begin Date", "End Date", "Customer Currency", "Country Code", "Currency of Proceeds", "Apple Identifier"];
  const satir = (tur: string, birim: number, kimlik = "1234567890") => ["APPLE", "US", "kb", "Örnek", "Örnek Haber", "7.2.0", tur, String(birim), "0",
    "12/17/2026", "12/17/2026", "TRY", "TR", "TRY", kimlik].join("\t");
  const tsv = [B.join("\t"), satir("1", 10), satir("1F", 2), satir("7", 50), satir("3", 4), satir("1", -1), satir("1", 99, "999999999"), satir("IA1", 7), ""].join("\n");
  const c = Y.satisRaporuCoz(tsv, "1234567890");
  check("satış raporu: ilk indirme (1, 1F; iade düşer), güncelleme (7); yeniden indirme, başka uygulama ve uygulama içi satın alma sayılmaz",
    c.indirme === 11 && c.guncelleme === 50, c);
  check("satış raporu: başlıksız ya da boş", Y.satisRaporuCoz("", "1").indirme === 0 && Y.satisRaporuCoz("a\tb\n1\t2", "1").indirme === 0);
  const csv = "Date,Package Name,Daily Device Installs,Total User Installs,Active Device Installs\n"
    + "2026-12-02,com.ornek.haber,\"1,5\",900,400\n2026-12-01,com.ornek.haber,7,880,390\n,,,\n";
  const u16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(csv, "utf16le")]);
  const satirlar = Y.csvCoz(Y.raporMetni(u16));
  check("play raporu: UTF-16 (BOM) çözülür, tırnaklı alan korunur", satirlar.length === 2 && satirlar[0]?.["Daily Device Installs"] === "1,5" && satirlar[1]?.Date === "2026-12-01", satirlar);
  const k = Y.playKurulumlari(Y.csvCoz("Date,Daily Device Installs,Total User Installs,Active Device Installs\n2026-12-02,12,900,400\n2026-12-01,7,880,390\nbozuk,5,1,1\n"));
  check("play raporu: günlük kurulum, son günün toplam ve etkin kurulumu", JSON.stringify(k.gunler) === JSON.stringify({ "2026-12-02": 12, "2026-12-01": 7 }) && k.tum === 900 && k.aktif === 400 && k.son === "2026-12-02", k);
  check("play puanı: son günün genel puanı, aralık dışı atılır", Y.playGenelPuan(Y.csvCoz("Date,Total Average Rating\n2026-12-02,4.376\n2026-12-03,7\n2026-12-01,4.1\n")) === 4.38);
  const p = Y.pencere({ "2026-12-01": 3, "2026-12-15": 4, "2026-11-01": 9 }, 30, "2026-12-15");
  check("pencere: son 30 gün (eksik gün yok sayılır)", p.toplam === 7 && p.seri.length === 2 && p.son === "2026-12-15");
  check("pencere: boş", Y.pencere({}, 30).toplam === null && Y.gunEkle("2026-03-01", -1) === "2026-02-28");
}

/* ── 7. (51) App Store Connect: jeton, satış raporları, önbellek ── */
const { gzipSync } = await import("node:zlib");
const { privateKey: ecOzel, publicKey: ecAcik } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
/* parola alanına yapıştırılınca satır sonları düşer: anahtar tek satır olarak saklanır */
const P8 = ecOzel.export({ type: "pkcs8", format: "pem" }).toString().replace(/\r?\n/g, "");
const ASC = { uygulama: "1234567890", issuer: "57246542-96fe-1a63-e053-0824d011072a", anahtar_kimligi: "2X9R4HXF34", satici: "85123456" };
const ascKayit = (ek: Partial<Kayit> = {}) => kayit("appstore", { ayar: { ...ASC }, sirlar: { ozel_anahtar: P8 }, ...ek });
const ASC_AN = new Date("2026-12-19T10:00:00Z"); /* Pasifik: 19 Aralık 02.00 → en yeni gün 18 Aralık */
function ascSahte(gunler: Record<string, Response | (() => Response)> = {}, varsayilan?: () => Response) {
  const istekler: Array<{ url: string; yetki: string }> = [];
  let anlik = 0, enCok = 0;
  const B = "Provider\tProduct Type Identifier\tUnits\tApple Identifier";
  const f = (async (url: string, init?: RequestInit) => {
    istekler.push({ url, yetki: String((init?.headers as Record<string, string> | undefined)?.authorization ?? "") });
    if (url.startsWith("https://itunes.apple.com/")) return json({ results: [{ wrapperType: "software", trackId: 1, version: "3.2.0", averageUserRating: 4.4, userRatingCount: 50 }] });
    anlik++; enCok = Math.max(enCok, anlik);
    await new Promise((r) => setTimeout(r, 2));
    anlik--;
    const gun = new URL(url).searchParams.get("filter[reportDate]") ?? "";
    const y = gunler[gun];
    if (y) return typeof y === "function" ? y() : y;
    if (varsayilan) return varsayilan();
    return json({ errors: [{ status: "404", detail: "There were no sales for the date specified." }] }, 404);
  }) as unknown as typeof fetch;
  const rapor = (birim: number) => () => new Response(gzipSync(Buffer.from(`${B}\nAPPLE\t1\t${birim}\t1234567890\nAPPLE\t7\t${birim * 3}\t1234567890\n`)),
    { status: 200, headers: { "content-type": "application/a-gzip" } });
  return { f, istekler, rapor, enCok: () => enCok };
}
{
  const t = M.appStoreJwt(ASC.issuer, ASC.anahtar_kimligi, P8, 1_797_674_400);
  const [h, b, sg] = t.split(".");
  const ust = JSON.parse(Buffer.from(h ?? "", "base64url").toString()) as Record<string, unknown>;
  const govde = JSON.parse(Buffer.from(b ?? "", "base64url").toString()) as Record<string, unknown>;
  check("asc jetonu: ES256, kid, iss, aud, 15 dk", ust.alg === "ES256" && ust.kid === "2X9R4HXF34" && ust.typ === "JWT"
    && govde.iss === ASC.issuer && govde.aud === "appstoreconnect-v1" && govde.iat === 1_797_674_400 && govde.exp === 1_797_674_400 + 900, { ust, govde });
  check("asc jetonu: imza P-256 ile doğrulanıyor (IEEE P1363)",
    createVerify("sha256").update(`${h}.${b}`).verify({ key: ecAcik, dsaEncoding: "ieee-p1363" }, Buffer.from(sg ?? "", "base64url")));
  check("asc: Pasifik günü", M.pasifikBugun(ASC_AN) === "2026-12-19" && M.pasifikBugun(new Date("2026-12-19T07:59:00Z")) === "2026-12-18");

  const S = ascSahte();
  const r1 = await M.appStoreIndirmeleri(ascKayit(), undefined, { fetchFn: ascSahte({
    "2026-12-18": json({ errors: [{ status: "404", detail: "Report is not available yet. Daily reports for the Americas are available by 5 am Pacific Time" }] }, 404),
    "2026-12-17": S.rapor(11), "2026-12-10": S.rapor(5),
  }).f, simdi: () => ASC_AN });
  check("asc: 30 günün indirmesi (dün hazır değil → eksik), güncelleme ayrı", r1?.ozet.toplam === 16 && r1.ozet.guncelleme === 48 && r1.eksik === true
    && r1.ozet.son_gun === "2026-12-17" && r1.ozet.seri.length === 29 && Object.keys(r1.onbellek.gunler).length === 29, r1?.ozet);

  const S2 = ascSahte({ "2026-12-18": S.rapor(4) });
  const r2 = await M.appStoreIndirmeleri(ascKayit(), r1!.onbellek, { fetchFn: S2.f, simdi: () => ASC_AN });
  const satis = S2.istekler.filter((x) => x.url.includes("/salesReports"));
  check("asc önbelleği: yalnız eksik gün istenir, pencere tamamlanır", satis.length === 1 && r2?.eksik === false && r2.ozet.toplam === 20 && r2.ozet.son_gun === "2026-12-18");
  const u = new URL(satis[0]!.url);
  check("asc isteği: sabit adres ve süzgeçler", u.origin === "https://api.appstoreconnect.apple.com" && u.pathname === "/v1/salesReports"
    && u.searchParams.get("filter[frequency]") === "DAILY" && u.searchParams.get("filter[reportType]") === "SALES" && u.searchParams.get("filter[reportSubType]") === "SUMMARY"
    && u.searchParams.get("filter[vendorNumber]") === "85123456" && u.searchParams.get("filter[version]") === "1_0" && u.searchParams.get("filter[reportDate]") === "2026-12-18", u.toString());
  check("asc isteği: taşıyıcı jeton", /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(satis[0]!.yetki));

  const S3 = ascSahte();
  await M.appStoreIndirmeleri(ascKayit({ ayar: { ...ASC, uygulama: "1234567899" } }), r2!.onbellek, { fetchFn: S3.f, simdi: () => ASC_AN });
  check("asc önbelleği: uygulama değişince günler yeniden okunur", S3.istekler.filter((x) => x.url.includes("/salesReports")).length === 30);
  check("asc: en çok dört istek birlikte", S3.enCok() <= 4 && S3.enCok() >= 2, S3.enCok());

  const hata = async (ek: Partial<Kayit>, y?: () => Response) => {
    try { await M.appStoreIndirmeleri(ascKayit(ek), undefined, { fetchFn: ascSahte({}, y).f, simdi: () => ASC_AN }); return null; }
    catch (e) { return e as InstanceType<typeof M.IndirmeHatasi>; }
  };
  check("asc: ayar yoksa indirme yok (sır kalmış olsa da)", (await M.appStoreIndirmeleri(ascKayit({ ayar: { uygulama: "1234567890" } }), undefined, { fetchFn: S3.f })) === null);
  const e401 = await hata({}, () => json({ errors: [{ status: "401" }] }, 401));
  check("asc: 401 → anahtar kabul edilmedi (ayar sorunu)", e401?.kod === "KIMLIK_REDDEDILDI" && e401.ayar === true);
  const e403 = await hata({}, () => json({}, 403));
  check("asc: 403 → rapor erişimi yok", e403?.kod === "KIMLIK_REDDEDILDI" && /ekip anahtarı/.test(e403.message));
  check("asc: 400 → satıcı numarası", (await hata({}, () => json({}, 400)))?.kod === "ADRES_HATALI");
  check("asc: eksik ayar → EKSIK_BILGI", (await hata({ ayar: { uygulama: "1234567890", issuer: ASC.issuer } }))?.kod === "EKSIK_BILGI");
  check("asc: özel anahtar yok → EKSIK_BILGI", (await hata({ sirlar: {} }))?.kod === "EKSIK_BILGI");
  check("asc: özel anahtar çözülemedi → SIR_COZULEMEDI", (await hata({ sirlar: {}, cozulemeyen: ["ozel_anahtar"] }))?.kod === "SIR_COZULEMEDI");
  const rsaP8 = PEM.replace(/\r?\n/g, "");
  check("asc: P-256 olmayan anahtar → BICIM_UYUMSUZ", (await hata({ sirlar: { ozel_anahtar: rsaP8 } }))?.kod === "BICIM_UYUMSUZ"
    && (await hata({ sirlar: { ozel_anahtar: "kopyala-yapistir-yarim" } }))?.kod === "BICIM_UYUMSUZ");
  const e5 = await hata({}, () => json({}, 503));
  check("asc: sunucu hatası günleri bırakır (sonra yeniden)", e5 === null);
}

/* ── 8. (51) Google Play raporları (Cloud Storage) ── */
const KOVA = "pubsite_prod_rev_01234567890987654321";
const u16 = (t: string) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(t, "utf16le")]);
function kurulumCsv(bas: string, n: number, gunluk: (i: number) => number): string {
  const satirlar = ["Date,Package Name,Daily Device Installs,Daily Device Uninstalls,Daily Device Upgrades,Total User Installs,Daily User Installs,Daily User Uninstalls,Active Device Installs,Install events,Update events,Uninstall events"];
  for (let i = 0; i < n; i++) satirlar.push(`${Y.gunEkle(bas, i)},com.ornek.haber,${gunluk(i)},1,2,${1000 + i},3,4,${500 + i},5,6,7`);
  return satirlar.join("\n") + "\n";
}
function depoSahte(o: { aralik?: number; nesne?: (yol: string) => Response | null } = {}) {
  const yollar: string[] = [];
  const temel = playSahte();
  const f = (async (url: string, init?: RequestInit) => {
    if (url.startsWith("https://storage.googleapis.com/")) {
      const u = new URL(url);
      /* 76: ömür boyu toplam her turda kovanın ay listesinden */
      if (u.pathname === `/storage/v1/b/${KOVA}/o`) {
        yollar.push("liste:" + (u.searchParams.get("prefix") ?? ""));
        return json({ items: ["202611", "202612"].map((a) => ({ name: `stats/installs/installs_com.ornek.haber_${a}_overview.csv` })) });
      }
      const yol = decodeURIComponent(u.pathname.replace(`/storage/v1/b/${KOVA}/o/`, ""));
      yollar.push(yol);
      const ozel = o.nesne?.(yol);
      if (ozel) return ozel;
      if (yol === "stats/installs/installs_com.ornek.haber_202612_overview.csv") return new Response(u16(kurulumCsv("2026-12-01", 14, () => 10)), { status: 200 });
      if (yol === "stats/installs/installs_com.ornek.haber_202611_overview.csv") return new Response(u16(kurulumCsv("2026-11-01", 30, () => 2)), { status: 200 });
      if (yol === "stats/ratings/ratings_com.ornek.haber_202612_overview.csv") {
        return new Response(u16("Date,Package Name,Daily Average Rating,Total Average Rating\n2026-12-13,com.ornek.haber,4.0,4.31\n2026-12-14,com.ornek.haber,5.0,4.37\n"), { status: 200 });
      }
      return json({ error: { code: 404 } }, 404);
    }
    return temel.f(url, init);
  }) as unknown as typeof fetch;
  return { f, yollar, istekler: temel.istekler };
}
const playRaporKayit = (ek: Partial<Kayit> = {}) => playKayit({ ayar: { paket: "com.ornek.haber", rapor_kovasi: `gs://${KOVA}/` }, ...ek });
{
  const D = depoSahte();
  const o = new M.GooglePlayOkuyucu({ fetchFn: D.f, simdi: () => ASC_AN });
  await o.oku(playRaporKayit());
  const r = await o.raporlar(playRaporKayit());
  check("play raporu: son 30 gün (rapor 14 Aralık'a kadar), toplam ve etkin kurulum", r?.ozet.toplam === 14 * 10 + 16 * 2 && r.ozet.son_gun === "2026-12-14"
    && r.ozet.tum === 1013 && r.ozet.aktif === 513 && r.ozet.seri.length === 30 && r.ozet.seri[0]?.gun === "2026-11-15", r?.ozet);
  check("play raporu: genel puan", r?.puan === 4.37);
  check("play raporu: bu ay ve geçen ay okunur", D.yollar.includes("stats/installs/installs_com.ornek.haber_202611_overview.csv") && !D.yollar.some((y) => y.includes("202610")));
  const jeton = D.istekler.find((x) => x.url.endsWith("/token"));
  const g = JSON.parse(Buffer.from((new URLSearchParams(jeton?.govde ?? "").get("assertion") ?? "").split(".")[1] ?? "", "base64url").toString()) as { scope?: string };
  check("play raporu: jeton kapsamı Cloud Storage salt okumayı da içerir", g.scope === "https://www.googleapis.com/auth/androidpublisher https://www.googleapis.com/auth/devstorage.read_only", g.scope);
  check("play raporu: jeton bir kez alınır (sürüm ve rapor aynı jeton)", D.istekler.filter((x) => x.url.endsWith("/token")).length === 1);
  const yok = await new M.GooglePlayOkuyucu({ fetchFn: D.f }).raporlar(playKayit());
  check("play raporu: kova yoksa okunmaz", yok === null);

  /* ay başı: rapor geçen ayın sonuna kadar → pencere iki ay geriye uzanır */
  const D2 = depoSahte({ nesne: (y) => (y.includes("_202612_") ? json({}, 404)
    : y.includes("installs_com.ornek.haber_202611") ? new Response(u16(kurulumCsv("2026-11-01", 20, () => 2)), { status: 200 })
      : y.includes("installs_com.ornek.haber_202610") ? new Response(u16(kurulumCsv("2026-10-01", 31, () => 1)), { status: 200 }) : null) });
  const r2 = await new M.GooglePlayOkuyucu({ fetchFn: D2.f, simdi: () => new Date("2026-12-02T10:00:00Z") }).raporlar(playRaporKayit());
  check("play raporu: pencere geçen aydan önceye uzanınca bir ay daha okunur", D2.yollar.includes("stats/installs/installs_com.ornek.haber_202610_overview.csv")
    && r2?.ozet.son_gun === "2026-11-20" && r2.ozet.seri.length === 30 && r2.ozet.toplam === 20 * 2 + 10 && r2.ozet.seri[0]?.gun === "2026-10-22", r2?.ozet);
  const D2b = depoSahte({ nesne: (y) => (y.includes("_202612_") ? json({}, 404) : null) });
  await new M.GooglePlayOkuyucu({ fetchFn: D2b.f, simdi: () => new Date("2026-12-02T10:00:00Z") }).raporlar(playRaporKayit());
  check("play raporu: pencere iki ay içindeyse üçüncü ay okunmaz", !D2b.yollar.some((y) => y.includes("202610")));

  const D3 = depoSahte({ nesne: () => json({}, 404) });
  const r3 = await new M.GooglePlayOkuyucu({ fetchFn: D3.f, simdi: () => ASC_AN }).raporlar(playRaporKayit());
  check("play raporu: rapor yok → yumuşak hata (sürüm ve puan etkilenmez)", r3?.ozet.toplam === null && /bulunamadı/.test(r3.ozet.hata ?? "") && r3.puan === null);
  let e403: InstanceType<typeof M.IndirmeHatasi> | null = null;
  try { await new M.GooglePlayOkuyucu({ fetchFn: depoSahte({ nesne: () => json({ error: { message: "x" } }, 403) }).f, simdi: () => ASC_AN }).raporlar(playRaporKayit()); }
  catch (e) { e403 = e as InstanceType<typeof M.IndirmeHatasi>; }
  check("play raporu: 403 → hesap izni (ayar sorunu)", e403?.kod === "KIMLIK_REDDEDILDI" && e403.ayar === true && /Hesap izinleri/.test(e403.message));
  let eKova: InstanceType<typeof M.IndirmeHatasi> | null = null;
  try { await new M.GooglePlayOkuyucu({ fetchFn: D.f }).raporlar(playKayit({ ayar: { paket: "com.ornek.haber", rapor_kovasi: "gs://baska" } })); }
  catch (e) { eKova = e as InstanceType<typeof M.IndirmeHatasi>; }
  check("play raporu: kova biçimi yanlış → ADRES_HATALI", eKova?.kod === "ADRES_HATALI" && eKova.ayar === true);
}

/* ── 9. (51) eşitleyici: indirmeler durumda, ayar hatası sınamayı düşürür, sır sızmaz ── */
{
  let an = ASC_AN;
  const yazilan: Array<{ id: string; ok: boolean; ileti: string | null | undefined; durum: Record<string, unknown> | null | undefined; kod: unknown }> = [];
  const kayitlar: Record<string, Kayit> = { appstore: ascKayit(), googleplay: playRaporKayit() };
  let ascYanit: (() => Response) | null = null;
  const S = ascSahte();
  const sahte = ascSahte({ "2026-12-17": S.rapor(11) }, () => (ascYanit ? ascYanit() : json({ errors: [{ detail: "There were no sales for the date specified." }] }, 404)));
  const D = depoSahte();
  const f = (async (url: string, init?: RequestInit) => (url.startsWith("https://storage.googleapis.com/") || url.includes("googleapis.com") ? D.f(url, init) : sahte.f(url, init))) as unknown as typeof fetch;
  const depo = {
    veritabaniEski: false,
    kayit: (id: string) => kayitlar[id],
    yenile: async () => {},
    durumYaz: async (id: string, okm: boolean, ileti?: string | null, durum?: Record<string, unknown> | null, kod?: unknown) => {
      yazilan.push({ id, ok: okm, ileti, durum, kod });
      const k = kayitlar[id];
      if (k && durum) k.durum = { ...k.durum, ...durum };
    },
  };
  const e = new M.MagazaEsitleyici(depo as never, { fetchFn: f, simdi: () => an });
  const s1 = await e.sinanacak("appstore")!.sina();
  const d1 = kayitlar.appstore!.durum as { magaza?: { surum?: string; indirme?: { toplam?: number; tum?: number } }; magaza_gunler?: { iz?: string };
    magaza_donemler?: { iz?: string }; magaza_eksik?: boolean };
  /* 57: yayın günü bilinmiyor (lookup'ta yok) → son on yıl "satış yok" ile sıfır; toplam bu ayın günlerinden 11 */
  check("eşitleyici: App Store indirmeleri ve ömür boyu toplam durumda (önbellekler uygulamaya bağlı)", s1.ok && d1.magaza?.surum === "3.2.0"
    && d1.magaza?.indirme?.toplam === 11 && d1.magaza?.indirme?.tum === 11 && typeof d1.magaza_gunler?.iz === "string" && typeof d1.magaza_donemler?.iz === "string"
    && d1.magaza_eksik === false && /toplam 11 indirme/.test(s1.ileti), { s1, d1 });
  an = new Date(ASC_AN.getTime() + 31 * 60_000);
  check("eşitleyici: pencere tamsa altı saat beklenir", !e.zamaniGeldi(kayitlar.appstore!));

  ascYanit = () => json({ errors: [{ status: "401" }] }, 401);
  kayitlar.appstore!.ayar = { ...ASC, satici: "85123457" };
  const s2 = await e.sinanacak("appstore")!.sina();
  const son = yazilan[yazilan.length - 1]!;
  check("eşitleyici: anahtar hatası sınamayı düşürür ama sürüm ve puan yazılır, eski sayı görünür",
    !s2.ok && s2.kod === "KIMLIK_REDDEDILDI" && son.ok === false && (son.durum as { magaza?: { surum?: string; indirme?: { hata?: string; toplam?: number } } }).magaza?.surum === "3.2.0"
    && /401/.test((son.durum as { magaza?: { indirme?: { hata?: string } } }).magaza?.indirme?.hata ?? "")
    && (son.durum as { magaza?: { indirme?: { toplam?: number } } }).magaza?.indirme?.toplam === 11, { s2, son });

  ascYanit = null;
  kayitlar.appstore!.ayar = { uygulama: ASC.uygulama };
  const s3 = await e.sinanacak("appstore")!.sina();
  check("eşitleyici: indirme kapatılınca önbellek temizlenir, indirme alanı yok",
    s3.ok && (kayitlar.appstore!.durum as { magaza_gunler?: unknown }).magaza_gunler === null && (kayitlar.appstore!.durum as { magaza_donemler?: unknown }).magaza_donemler === null
    && !("indirme" in ((kayitlar.appstore!.durum as { magaza?: object }).magaza ?? {})));

  const s4 = await e.sinanacak("googleplay")!.sina();
  const dp = kayitlar.googleplay!.durum as { magaza?: { puan?: number; puan_kapsami?: string; puan_sayisi?: number | null; indirme?: { toplam?: number; tum?: number } } };
  check("eşitleyici: Google Play kurulumları, toplam ve raporun genel puanı", s4.ok && dp.magaza?.indirme?.toplam === 172 && dp.magaza?.indirme?.tum === 1013
    && dp.magaza?.puan === 4.37 && dp.magaza?.puan_kapsami === "genel" && dp.magaza?.puan_sayisi === null && /toplam 1\.013 indirme/.test(s4.ileti), { s4, dp });

  /* 76: raporda "Total User Installs" 0 (Google'ın kaldırdığı ölçü) → toplam ayların günlük kullanıcı kurulumlarından */
  {
    const sifirCsv = (bas: string, n: number) => ["Date,Package Name,Daily Device Installs,Total User Installs,Daily User Installs,Active Device Installs"]
      .concat(Array.from({ length: n }, (_, i) => `${Y.gunEkle(bas, i)},com.ornek.haber,6,0,5,${300 + i}`)).join("\n") + "\n";
    const D0 = depoSahte({ nesne: (yol) => yol === "stats/installs/installs_com.ornek.haber_202612_overview.csv" ? new Response(u16(sifirCsv("2026-12-01", 14)), { status: 200 })
      : yol === "stats/installs/installs_com.ornek.haber_202611_overview.csv" ? new Response(u16(sifirCsv("2026-11-01", 30)), { status: 200 }) : null });
    const f0 = (async (url: string, init?: RequestInit) => (url.includes("googleapis.com") ? D0.f(url, init) : sahte.f(url, init))) as unknown as typeof fetch;
    const k0: Record<string, Kayit> = { googleplay: playRaporKayit() };
    const e0 = new M.MagazaEsitleyici({ ...depo, kayit: (id: string) => k0[id], durumYaz: async (id: string, _o: boolean, _i?: string | null, d?: Record<string, unknown> | null) => {
      const k = k0[id]; if (k && d) k.durum = { ...(k.durum ?? {}), ...d }; } } as never, { fetchFn: f0, simdi: () => an });
    const s0 = await e0.sinanacak("googleplay")!.sina();
    const d0 = k0.googleplay!.durum as { magaza?: { indirme?: { tum?: number | null; aktif?: number } } };
    check("eşitleyici (76): rapordaki toplam 0 → ayların kullanıcı kurulumları (44 gün × 5 = 220), panel 0 göstermez",
      s0.ok && d0.magaza?.indirme?.tum === 220 && d0.magaza?.indirme?.aktif === 313 && /toplam 220 indirme/.test(s0.ileti), { s0, d0 });
  }

  const tum = JSON.stringify(yazilan) + JSON.stringify([s1, s2, s3, s4]);
  const govde = P8.replace(/-----[A-Z ]+-----/g, "");
  check("sır sızmıyor: .p8 gövdesi, servis hesabı anahtarı ve jetonlar hiçbir yazımda yok",
    !tum.includes(govde.slice(20, 60)) && !tum.includes("PRIVATE KEY") && !tum.includes(JETON) && !tum.includes(PEM.slice(40, 80)) && !/Bearer /.test(tum));
}

/* ── 10. (57) ömür boyu toplam: App Store yıllık/aylık/günlük, gecikmeli rapor, önbellek; Google Play yedek yolu ── */
{
  const S = ascSahte();
  const yok = () => json({ errors: [{ status: "404", detail: "Report is not available yet. Monthly reports are available later." }] }, 404);
  /* yayın 2025; 2025 yıllığı 100; 2026'nın Ocak–Ekim aylıkları 10'ar; Kasım aylığı henüz yok → Kasım günleri (1'er, 30 gün);
     Aralık: günlük önbellekte 1–16 (2'şer), 17 ve 18 eksik → 17 = 5, 18 (dün) henüz hazır değil */
  const yanit: Record<string, Response | (() => Response)> = { "2025": S.rapor(100), "2026-11": yok, "2026-12-17": S.rapor(5),
    "2026-12-18": () => json({ errors: [{ status: "404", detail: "Report is not available yet. Daily reports for the Americas are available by 5 am Pacific Time" }] }, 404) };
  for (let m = 1; m <= 10; m++) yanit[`2026-${String(m).padStart(2, "0")}`] = S.rapor(10);
  for (let g = 1; g <= 30; g++) yanit[`2026-11-${String(g).padStart(2, "0")}`] = S.rapor(1);
  const A = ascSahte(yanit);
  const gunler: Record<string, [number, number]> = {};
  for (let g = 1; g <= 16; g++) gunler[`2026-12-${String(g).padStart(2, "0")}`] = [2, 0];
  const t1 = await M.appStoreToplami(ascKayit(), gunler, undefined, "2025-03-10", { fetchFn: A.f, simdi: () => ASC_AN });
  const istek1 = A.istekler.filter((x) => x.url.includes("/salesReports")).map((x) => new URL(x.url).searchParams);
  check("toplam (App Store): yıl + aylar + gecikmeli ayın günleri + bu ayın günleri; dün hazır değilse önceki güne kadar",
    t1?.toplam === 100 + 100 + 30 + 32 + 5 && t1.son_gun === "2026-12-17" && t1.eksik === false, t1);
  check("toplam (App Store): YILLIK 2025, AYLIK 2026 ayları, Kasım için GÜNLÜK; 2024 ve öncesi istenmez",
    istek1.some((q) => q.get("filter[frequency]") === "YEARLY" && q.get("filter[reportDate]") === "2025")
    && istek1.filter((q) => q.get("filter[frequency]") === "MONTHLY").length === 11
    && istek1.filter((q) => q.get("filter[frequency]") === "DAILY" && (q.get("filter[reportDate]") ?? "").startsWith("2026-11")).length === 30
    && !istek1.some((q) => (q.get("filter[reportDate]") ?? "").startsWith("2024")), istek1.map((q) => `${q.get("filter[frequency]")}:${q.get("filter[reportDate]")}`).join(" "));
  check("toplam (App Store): bu ayın eksik günü günlük önbelleğe yazıldı", gunler["2026-12-17"]?.[0] === 5 && gunler["2026-12-18"] === undefined);
  /* ikinci tur: kapanmış dönemler önbellekte; yalnız gecikmeli Kasım aylığı ve dün yeniden istenir */
  const A2 = ascSahte({ ...yanit, "2026-11": S.rapor(31), "2026-12-18": S.rapor(4) });
  const t2 = await M.appStoreToplami(ascKayit(), gunler, t1!.onbellek, "2025-03-10", { fetchFn: A2.f, simdi: () => ASC_AN });
  const istek2 = A2.istekler.filter((x) => x.url.includes("/salesReports")).map((x) => `${new URL(x.url).searchParams.get("filter[frequency]")}:${new URL(x.url).searchParams.get("filter[reportDate]")}`);
  check("toplam (App Store) önbellek: yalnız Kasım aylığı ve dün istenir; aylık gelince günleri atılır",
    istek2.length === 2 && istek2.includes("MONTHLY:2026-11") && istek2.includes("DAILY:2026-12-18")
    && t2?.toplam === 100 + 100 + 31 + 32 + 5 + 4 && t2.son_gun === "2026-12-18" && !Object.keys(t2.onbellek.donemler).some((k) => k.startsWith("D")), { istek2, t2 });
  /* başka uygulama: önbellek kullanılmaz */
  const A3 = ascSahte(yanit);
  await M.appStoreToplami(ascKayit({ ayar: { ...ASC, uygulama: "1234567899" } }), {}, t2!.onbellek, "2025-03-10", { fetchFn: A3.f, simdi: () => ASC_AN });
  check("toplam (App Store) önbelleği uygulamaya bağlı", A3.istekler.some((x) => x.url.includes("filter%5Bfrequency%5D=YEARLY") || x.url.includes("filter[frequency]=YEARLY")));
  /* yıllık henüz yok → o yılın ayları */
  const A4 = ascSahte({ "2025": yok, "2025-01": S.rapor(7) });
  const t4 = await M.appStoreToplami(ascKayit(), Object.fromEntries(Array.from({ length: 18 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, "0")}`, [0, 0] as [number, number]])),
    undefined, "2025-01-05", { fetchFn: A4.f, simdi: () => ASC_AN });
  const istek4 = A4.istekler.filter((x) => x.url.includes("/salesReports")).map((x) => `${new URL(x.url).searchParams.get("filter[frequency]")}:${new URL(x.url).searchParams.get("filter[reportDate]")}`);
  check("toplam (App Store): yıllık hazır değilse o yılın on iki aylığı", istek4.filter((x) => x.startsWith("MONTHLY:2025-")).length === 12 && t4?.toplam === 7, { t4, n: istek4.length });
  /* istek sınırı: yarım sayı yazılmaz */
  const A5 = ascSahte({}, () => json({ errors: [{ status: "429" }] }, 429));
  const t5 = await M.appStoreToplami(ascKayit(), {}, undefined, "2025-03-10", { fetchFn: A5.f, simdi: () => ASC_AN });
  check("toplam (App Store): istek sınırında toplam yok (yarım sayı yazılmaz), sonra tamamlanır", t5?.toplam === null && t5.eksik === true);
  check("toplam (App Store): ayar yoksa null", (await M.appStoreToplami(ascKayit({ ayar: { uygulama: "1234567890" } }), {}, undefined, null, { fetchFn: A5.f })) === null);
  let e401: InstanceType<typeof M.IndirmeHatasi> | null = null;
  try { await M.appStoreToplami(ascKayit(), {}, undefined, "2025-03-10", { fetchFn: ascSahte({}, () => json({ errors: [{ status: "401" }] }, 401)).f, simdi: () => ASC_AN }); }
  catch (e) { e401 = e as InstanceType<typeof M.IndirmeHatasi>; }
  check("toplam (App Store): anahtar reddi ayar hatası (sınama düşer)", e401?.kod === "KIMLIK_REDDEDILDI" && e401.ayar === true);
  check("lookup: ilk yayın günü", Y.itunesCoz({ results: [{ wrapperType: "software", trackId: 1, releaseDate: "2025-03-10T07:00:00Z" }] }, new Date())?.yayin_tarihi === "2025-03-10");

  /* Google Play yedek yolu: rapordaki toplam boş → kovadaki ayların günlük kullanıcı kurulumları */
  const ayCsv = (ay: string, gun: number, n: number) => "Date,Package Name,Daily User Installs,Daily Device Installs\n"
    + Array.from({ length: gun }, (_, i) => `${ay}-${String(i + 1).padStart(2, "0")},com.ornek.haber,${n},${n + 1}`).join("\n") + "\n";
  const u16 = (t: string) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(t, "utf16le")]);
  const okunan: string[] = [];
  const liste = { items: ["202610", "202611", "202612"].map((a) => ({ name: `stats/installs/installs_com.ornek.haber_${a}_overview.csv` }))
    .concat([{ name: "stats/installs/installs_com.ornek.haber_202612_country.csv" }, { name: "stats/installs/installs_com.baska.uygulama_202612_overview.csv" }]) };
  const fp = (async (url: string) => {
    const u = new URL(url);
    if (u.pathname.endsWith("/o")) return json(liste);
    const nesne = decodeURIComponent(u.pathname.split("/o/")[1] ?? "");
    okunan.push(nesne);
    const ay = /_(\d{4})(\d{2})_overview/.exec(nesne);
    return ay ? new Response(u16(ayCsv(`${ay[1]}-${ay[2]}`, 3, 2)), { status: 200 }) : json({}, 404);
  }) as unknown as typeof fetch;
  const kp = playRaporKayit();
  const p1 = await M.playToplami(kp, "com.ornek.haber", "jeton-x", undefined, { fetchFn: fp, simdi: () => new Date("2026-12-19T10:00:00Z") });
  check("toplam (Google Play yedek): yalnız bu paketin aylık özetleri; günlük kullanıcı kurulumu", p1?.toplam === 18 && okunan.length === 3
    && p1.onbellek.aylar["202610"] === 6 && p1.onbellek.aylar["202611"] === undefined, { p1, okunan });
  okunan.length = 0;
  const p2 = await M.playToplami(kp, "com.ornek.haber", "jeton-x", p1!.onbellek, { fetchFn: fp, simdi: () => new Date("2026-12-19T10:00:00Z") });
  check("toplam (Google Play yedek) önbellek: kapanmış ay yeniden okunmaz", p2?.toplam === 18 && okunan.length === 2 && !okunan.some((x) => x.includes("202610")), okunan);
  check("Play ay toplamı: kullanıcı kurulumu yoksa cihaz kurulumu", Y.playAyToplami(Y.csvCoz("Date,Daily Device Installs\n2026-12-01,4\n2026-12-02,3\nbozuk,9\n")) === 7);
  /* 76: Google kaldırdığı ölçüleri raporda 0 yazıyor — "Total User Installs" (2018: Cumulative installs by user) toplam sayılmaz */
  const kaldirilmis = Y.playKurulumlari(Y.csvCoz("Date,Daily Device Installs,Total User Installs,Daily User Installs,Active Device Installs\n"
    + "2026-12-01,5,0,4,40\n2026-12-02,6,0,3,44\n"));
  check("Play raporu (76): 0 yazan Total User Installs toplam sayılmaz; günlük ve etkin kurulum okunur",
    kaldirilmis.tum === null && kaldirilmis.aktif === 44 && kaldirilmis.gunler["2026-12-02"] === 6, kaldirilmis);
  check("Play ay toplamı (76): kullanıcı kurulumu sütunu var ama hep 0 → cihaz kurulumu",
    Y.playAyToplami(Y.csvCoz("Date,Daily User Installs,Daily Device Installs\n2026-12-01,0,4\n2026-12-02,0,3\n")) === 7);
  check("Play ay toplamı (76): gerçekten sıfır kurulum 0", Y.playAyToplami(Y.csvCoz("Date,Daily User Installs,Daily Device Installs\n2026-12-01,0,0\n")) === 0);
  check("Play günlük kurulum (76): cihaz kurulumu hep 0 ise kurulum olayı",
    Y.playKurulumlari(Y.csvCoz("Date,Daily Device Installs,Install events\n2026-12-01,0,9\n")).gunler["2026-12-01"] === 9);
}

console.log(`\n  MAĞAZA SINAVI: ${ok}/${top}`);
if (ok !== top) process.exit(1);

export {};
