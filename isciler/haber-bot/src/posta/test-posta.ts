/**
 * Posta yönetimi sınavı (yama 317i · 30s — tek kaynak Stalwart): JMAP istemcisi (güvenlik, hata
 * iletileri), yönetim (hesap, parola, takma ad, ad değiştirme, kota, dondurma, ortak kutu, liste,
 * tümünü yakala, gönderim sınırı, yönlendirme, otomatik yanıt), bağlantı sınaması ve komut işçisi
 * (kasa şifreli parola, ayna, eşitleme). Sahte sunucu Stalwart 1.2.4 kaynağındaki kurallara uyar.
 */
export {};

process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { SahteStalwart } = await import("./stalwart/test-sahte.js");
const { StalwartIstemcisi, StalwartHatasi, setHatasi } = await import("./stalwart/jmap.js");
const { StalwartYonetim, dondurIzni, cozIzni, dondurmaOku, KISITLAMA_ACIKLAMA, MB } = await import("./stalwart/yonetim.js");
const { PostaIscisi, SIFRE_ALANI } = await import("./isci.js");
const { PostaFonksiyonYok } = await import("./db.js");
const { stalwartSina } = await import("../altyapi/anahtarlar.js");
const { KasaAnahtarligi, baglam, sirAlanAdi, sifrele } = await import("../kasa/kasa.js");
const { VEKTOR } = await import("../kasa/kasa-vektor.js");
type PostaDb = import("./db.js").PostaDb;
type PostaKomutu = import("./db.js").PostaKomutu;
type PostaSonucu = import("./db.js").PostaSonucu;
type Hesap = import("./stalwart/yonetim.js").Hesap;
type SaglayiciKaydi = import("../saglayici/tipler.js").SaglayiciKaydi;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
async function hataAl(f: () => Promise<unknown>): Promise<unknown> {
  try { await f(); return null; } catch (e) { return e; }
}

const ALAN = "kuzeybati.test";
const s = new SahteStalwart();
const taban = await s.baslat();
const { yonetici, anahtar, kullaniciAnahtari, alanId } = s.kur(ALAN);
const sec = { ozelAgaIzin: true } as const;
const c = new StalwartIstemcisi({ taban, anahtar }, sec);
const y = new StalwartYonetim(c, ALAN);

/* ── 1) istemci güvenliği ve hataları ── */
{
  check("adres: https zorunlu (özel ağ izni yokken http reddedilir)",
    (await hataAl(async () => new StalwartIstemcisi({ taban: "http://mail.ornek.com", anahtar: "x".repeat(20) }))) instanceof StalwartHatasi);
  check("adres: yol olmaz", (await hataAl(async () => new StalwartIstemcisi({ taban: "https://mail.ornek.com/jmap", anahtar: "x".repeat(20) }))) instanceof StalwartHatasi);
  const ozel = new StalwartIstemcisi({ taban: "https://mail.ornek.test", anahtar: "x".repeat(20) }, { coz: async () => [{ address: "10.0.0.5" }] });
  const e = await hataAl(() => ozel.oturum());
  check("SSRF: ad özel ağa çıkıyorsa istek atılmaz", e instanceof StalwartHatasi && e.kod === "ulasilamadi" && /özel ağ/.test(e.message));
  const yanlis = new StalwartIstemcisi({ taban, anahtar: "API_yanlis_anahtar_0000" }, sec);
  const e2 = await hataAl(() => yanlis.oturum());
  check("401: anahtar reddi Türkçe ve kodlu, anahtar iletide yok", e2 instanceof StalwartHatasi && e2.kod === "kimlik" && !e2.message.includes("API_yanlis"));
  s.hataSirasi.push(503);
  const e3 = await hataAl(() => c.cagir([["x:Domain/get", { ids: null }, "d"]]));
  check("5xx: sunucu hatası altyapı sayılır", e3 instanceof StalwartHatasi && e3.kod === "sunucu" && e3.altyapi);
  const ku = new StalwartIstemcisi({ taban, anahtar: kullaniciAnahtari }, sec);
  const e4 = await hataAl(() => ku.cagir([["x:Account/get", { ids: null }, "a"]]));
  check("yetki: kullanıcı anahtarı yönetim yapamaz (forbidden → Türkçe)", e4 instanceof StalwartHatasi && e4.kod === "yetki" && /Administrator/.test(e4.message));
  check("SetError: aynı adres primaryKeyViolation → çakışma iletisi", setHatasi({ type: "primaryKeyViolation" }, "Hesap açılamadı").kod === "cakisma");
  check("SetError: zayıf parola invalidProperties[secret] → parola kuralı iletisi",
    /parola kuralına/.test(setHatasi({ type: "invalidProperties", properties: ["secret"] }, "x").message));
  const o = await c.oturum();
  check("oturum: anahtarın hesabı ve yönetim yeteneği", o.hesap === yonetici && o.yetenekler.includes("urn:stalwart:jmap") && o.yonetim);
  /* 30x: Stalwart 1.2.4 yönetim yeteneğini sunucu düzeyinde değil hesap düzeyinde bildirir (canlı sunucunun yanıtı) */
  const ham = await (await fetch(`${taban}/jmap/session`, { headers: { authorization: `Bearer ${anahtar}` } })).json() as {
    capabilities: Record<string, unknown>; primaryAccounts: Record<string, string>; accounts: Record<string, { accountCapabilities?: Record<string, unknown> }> };
  check("oturum: sahte sunucu gerçek biçimde (yönetim yalnız hesap düzeyinde) ve istemci yine tanıyor",
    !("urn:stalwart:jmap" in ham.capabilities) && ham.primaryAccounts["urn:stalwart:jmap"] === yonetici
      && "urn:stalwart:jmap" in (ham.accounts[yonetici]?.accountCapabilities ?? {}) && o.yonetim);
  const iy = await y.sina();
  check("sınama: gerçek biçimdeki sunucuda bağlanıyor (yönetim yeteneği hesap düzeyinde)", iy.ok === true, iy);
  s.yonetimYok = true;
  const eski = await new StalwartYonetim(new StalwartIstemcisi({ taban, anahtar }, sec), ALAN).sina();
  s.yonetimYok = false;
  check("sınama: yönetim API'si olmayan sunucu → yapısal kod (eksik alan DEĞİL), sürüm ve rol yol gösterir",
    eski.ok === false && eski.kod === "BICIM_UYUMSUZ" && /urn:stalwart:jmap/.test(eski.ileti) && /Administrator/.test(eski.ileti), eski);
  check("oturum: sunucunun verdiği apiUrl kullanılmaz (istek tabana gitti)", s.istekler.some((x) => x.yol === "/jmap/session"));
}

/* ── 2) hesaplar ── */
let ayse = "", grup = "";
{
  const { bilgi } = await y.alan(true);
  check("alan: adıyla bulunuyor", bilgi.id === alanId && bilgi.ad === ALAN);
  const e = await hataAl(() => new StalwartYonetim(c, "yok.test").alan(true));
  check("alan: yoksa Türkçe yol gösterir", e instanceof StalwartHatasi && /Directory/.test(e.message));
  ayse = await y.olustur({ tur: "kisi", yerel: "ayse.yilmaz", gorunenAd: "Ayşe Yılmaz", parola: "Guclu-Parola-1", kotaBayt: 2048 * MB });
  const h = s.hesaplar.get(ayse)!;
  check("olustur: User, rol User, Inherit, parola kimliği, belge kotaları (API anahtarı 0)",
    h.tur === "User" && (h.roles as { "@type": string })["@type"] === "User" && h.credentials.length === 1
      && h.quotas.maxDiskQuota === 2048 * MB && h.quotas.maxApiKeys === 0 && h.quotas.maxMailboxes === 100);
  const cak = await hataAl(() => y.olustur({ tur: "kisi", yerel: "ayse.yilmaz", gorunenAd: null, parola: "Guclu-Parola-1", kotaBayt: null }));
  check("olustur: aynı adres → çakışma", cak instanceof StalwartHatasi && cak.kod === "cakisma");
  const zayif = await hataAl(() => y.olustur({ tur: "kisi", yerel: "zayif", gorunenAd: null, parola: "parola", kotaBayt: null }));
  check("olustur: zayıf parola → parola kuralı iletisi", zayif instanceof StalwartHatasi && /parola kuralına/.test(zayif.message));
  const sistem = await y.olustur({ tur: "kisi", yerel: "noreply", gorunenAd: "Sistem", parola: null, kotaBayt: 1024 * MB, sistem: true });
  check("olustur: sistem hesabı rastgele güçlü parolayla, gönderim kaydı sınırı yüksek",
    s.hesaplar.get(sistem)!.quotas.maxEmailSubmissions === 1_000_000 && s.hesaplar.get(sistem)!.credentials.length === 1);
  grup = await y.olustur({ tur: "grup", yerel: "haber", gorunenAd: "Haber ihbar", parola: null, kotaBayt: null });
  check("olustur: ortak kutu Group, parolasız", s.hesaplar.get(grup)!.tur === "Group" && s.hesaplar.get(grup)!.credentials.length === 0);
  const liste = await y.hesaplar(yonetici);
  const ha = liste.find((x) => x.id === ayse)!;
  check("hesaplar: ayna biçimi (adres, görünen ad, kota, rol)", ha.adres === `ayse.yilmaz@${ALAN}` && ha.gorunen_ad === "Ayşe Yılmaz"
    && ha.kota_bayt === 2048 * MB && ha.rol === "kullanici" && ha.tur === "kisi" && ha.dondurma === null);
  check("hesaplar: API anahtarının hesabı yönetici (panel dondurup silemez), ortak kutu grup",
    liste.find((x) => x.id === yonetici)?.rol === "yonetici" && liste.find((x) => x.id === grup)?.tur === "grup");
  check("hesaplar: parola gövdesi aynaya gitmez", !JSON.stringify(liste).includes("Guclu-Parola"));
}
{
  await y.parola(ayse, "Yeni-Parola-22");
  check("parola: var olan Password kimliğinin sırrı (yama yolu credentials/0/secret)", s.hesaplar.get(ayse)!.credentials[0].secret === "Yeni-Parola-22"
    && s.hesaplar.get(ayse)!.credentials.length === 1);
  const zayif = await hataAl(() => y.parola(ayse, "kisa"));
  check("parola: zayıf parola reddi", zayif instanceof StalwartHatasi && zayif.kod === "gecersiz");
  await y.takmaEkle(ayse, "ekonomi");
  await y.takmaEkle(ayse, "ekonomi");
  check("takma ad: eklenir (aynısı ikinci kez eklenmez)", s.hesaplar.get(ayse)!.aliases.length === 1);
  const cak = await hataAl(() => y.takmaEkle(grup, "ekonomi"));
  check("takma ad: başka hesapta varsa çakışma", cak instanceof StalwartHatasi && cak.kod === "cakisma");
  await y.adDegistir(ayse, "ayse", true);
  const h = await y.hesap(ayse, yonetici);
  check("ad değiştir: yeni ad, eski ad takma ad (postalar kaybolmaz)", h.adres === `ayse@${ALAN}` && h.takma.includes(`ayse.yilmaz@${ALAN}`) && h.takma.includes(`ekonomi@${ALAN}`));
  await y.takmaSil(ayse, `ekonomi@${ALAN}`);
  check("takma ad: kaldırılır", !(await y.hesap(ayse, yonetici)).takma.includes(`ekonomi@${ALAN}`));
  await y.kota(ayse, 5120 * MB);
  check("kota: quotas/maxDiskQuota yaması", s.hesaplar.get(ayse)!.quotas.maxDiskQuota === 5120 * MB && s.hesaplar.get(ayse)!.quotas.maxMailboxes === 100);
  await y.kota(ayse, null);
  check("kota: kaldırılır (sınırsız)", s.hesaplar.get(ayse)!.quotas.maxDiskQuota === undefined);
  await y.gorunenAd(ayse, "Ayşe Y.");
  check("görünen ad", (await y.hesap(ayse, yonetici)).gorunen_ad === "Ayşe Y.");
}
{
  /* dondurma: var olan özel izinler korunur; çözünce aynı yere döner */
  s.hesaplar.get(ayse)!.permissions = { "@type": "Merge", enabledPermissions: { sieveScript: true }, disabledPermissions: { deleteMailbox: true } };
  await y.dondur(ayse, "giris");
  const p = s.hesaplar.get(ayse)!.permissions as { "@type": string; enabledPermissions: Record<string, true>; disabledPermissions: Record<string, true> };
  check("dondur (giriş): authenticate + emailSend kapalı, eski izinler kalır",
    p["@type"] === "Merge" && p.disabledPermissions.authenticate && p.disabledPermissions.emailSend && p.disabledPermissions.deleteMailbox
      && !p.disabledPermissions.emailReceive && p.enabledPermissions.sieveScript && (await y.hesap(ayse, yonetici)).dondurma === "giris");
  await y.dondur(ayse, "tam");
  check("dondur (tam): posta alımı da kapalı", (await y.hesap(ayse, yonetici)).dondurma === "tam");
  await y.coz(ayse);
  const p2 = s.hesaplar.get(ayse)!.permissions as { "@type": string; disabledPermissions: Record<string, true> };
  check("çöz: yalnız dondurma izinleri kalkar, özel izin kalır", p2["@type"] === "Merge" && !p2.disabledPermissions.authenticate
    && p2.disabledPermissions.deleteMailbox && (await y.hesap(ayse, yonetici)).dondurma === null);
  check("çöz: başka özel izin yoksa Inherit", (cozIzni(dondurIzni({ "@type": "Inherit" }, "tam")) as { "@type": string })["@type"] === "Inherit"
    && dondurmaOku({ "@type": "Inherit" }) === null && dondurmaOku(dondurIzni(null, "tam")) === "tam");
  const e = await hataAl(() => y.dondur(grup, "giris"));
  check("dondur: ortak kutu dondurulmaz", e instanceof StalwartHatasi);
  await y.grupUye(ayse, grup, true);
  check("ortak kutu: üyelik kişinin memberGroupIds'inde", (await y.hesap(ayse, yonetici)).gruplar.includes(grup));
  await y.grupUye(ayse, grup, false);
  check("ortak kutu: üyelikten çıkar", !(await y.hesap(ayse, yonetici)).gruplar.includes(grup));
}
{
  const l = await y.listeOlustur("editorler", "Editörler", [`ayse@${ALAN}`, "dis@ornek.com"]);
  check("liste: açılır (alıcılar küme)", l.adres === `editorler@${ALAN}` && s.listeler.get(l.id)!.recipients.size === 2);
  const cak = await hataAl(() => y.listeOlustur("ayse", null, []));
  check("liste: hesap adıyla çakışırsa reddedilir", cak instanceof StalwartHatasi && cak.kod === "cakisma");
  await y.listeGuncelle(l.id, { alicilar: ["dis@ornek.com"], aciklama: null });
  check("liste: alıcılar ve açıklama güncellenir", s.listeler.get(l.id)!.recipients.size === 1 && s.listeler.get(l.id)!.description === null);
  check("liste: okunur", (await y.listeler()).some((x) => x.id === l.id && x.alicilar.join() === "dis@ornek.com"));
  await y.listeSil(l.id);
  check("liste: silinir", !s.listeler.has(l.id));
}
{
  await y.yakala(`haber@${ALAN}`);
  check("tümünü yakala: alan adına yazılır", s.alanlar.get(alanId)!.catchAllAddress === `haber@${ALAN}` && (await y.alan(true)).bilgi.yakala === `haber@${ALAN}`);
  await y.yakala(null);
  check("tümünü yakala: kapanır", s.alanlar.get(alanId)!.catchAllAddress === null);
  const id = await y.kisitlama(100, `noreply@${ALAN}`, null);
  const k = s.kisitlar.get(id!)!;
  check("gönderim sınırı: süre milisaniye (sayı), anahtar gönderen, sistem göndereni hariç",
    (k.rate as { period: number; count: number }).period === 3_600_000 && (k.rate as { count: number }).count === 100
      && (k.key as Record<string, boolean>).sender && (k.match as { else: string }).else === `sender != 'noreply@${ALAN}'` && k.description === KISITLAMA_ACIKLAMA);
  const id2 = await y.kisitlama(250, null, null);
  check("gönderim sınırı: açıklamasıyla bulunup güncellenir (ikinci kural açılmaz)", id2 === id && s.kisitlar.size === 1
    && (s.kisitlar.get(id!)!.match as { else: string }).else === "true");
  check("gönderim sınırı: tırnaklı adres ifadeye girmez", (s.kisitlar.get((await y.kisitlama(5, "o'reilly@x.test", id))!)!.match as { else: string }).else === "true");
  check("gönderim sınırı: 0 kapatır (kural silinir)", (await y.kisitlama(0, null, id)) === null && s.kisitlar.size === 0);
}
{
  await y.yonlendirmeEkle(ayse, "kisi@ornek.com", false);
  await y.yonlendirmeEkle(ayse, "ikinci@ornek.com", true);
  let k = await y.kurallar(ayse);
  check("yönlendirme: x:MailRule redirect (koşulsuz), kopya ayarı", k.yonlendirmeler.length === 2
    && k.yonlendirmeler.some((x) => x.hedef === "kisi@ornek.com" && !x.kopya) && k.otomatik_yanit === null);
  await y.yonlendirmeSil(ayse, "kisi@ornek.com");
  k = await y.kurallar(ayse);
  check("yönlendirme: hedef kaldırılınca kural silinir", k.yonlendirmeler.length === 1 && k.yonlendirmeler[0].hedef === "ikinci@ornek.com");
  await y.yanitKaydet(ayse, { konu: "İzindeyim", govde: "Döndüğümde yanıtlayacağım.", baslangic: null, bitis: "2027-01-01T00:00:00Z" });
  k = await y.kurallar(ayse);
  check("otomatik yanıt: VacationResponse açık", k.otomatik_yanit?.konu === "İzindeyim" && k.otomatik_yanit.bitis === "2027-01-01T00:00:00Z");
  await y.yanitSil(ayse);
  check("otomatik yanıt: kapanır", (await y.kurallar(ayse)).otomatik_yanit === null);
}
{
  const r = await y.sina();
  check("sınama: anahtar, alan, hesaplar ve başka kutuya erişim", r.ok && r.ayrinti.kutu_erisimi === true && /hesap/.test(r.ileti));
  const ku = new StalwartYonetim(new StalwartIstemcisi({ taban, anahtar: kullaniciAnahtari }, sec), ALAN);
  const e = await hataAl(() => ku.sina());
  check("sınama: yönetici olmayan anahtar yetki hatası", e instanceof StalwartHatasi && e.kod === "yetki");
  /* 41: posta alan adı sunucuda yoksa (site başka adreste) sunucudaki alan adları seçenek olarak döner */
  const baska = await new StalwartYonetim(new StalwartIstemcisi({ taban, anahtar }, sec), "site.gecici-adres.example").sina();
  const secenek = (baska.ayrinti as { alanlar?: unknown; istenen?: unknown }).alanlar;
  check("sınama: alan sunucuda yok → kod ALAN_ADI_DOGRULANMADI, sunucudaki alanlar seçenek, iletide adları",
    baska.ok === false && baska.kod === "ALAN_ADI_DOGRULANMADI" && Array.isArray(secenek) && secenek.includes(ALAN)
      && baska.ileti.includes(ALAN) && (baska.ayrinti as { istenen?: unknown }).istenen === "site.gecici-adres.example", baska);
  const dogru = await new StalwartYonetim(new StalwartIstemcisi({ taban, anahtar }, sec), String((secenek as string[])[0] ?? "")).sina();
  check("sınama: seçilen alanla yeniden sınama bağlanır", dogru.ok === true, dogru);
  const k = (ayar: Record<string, unknown>, sirlar: Record<string, string>): SaglayiciKaydi =>
    ({ id: "stalwart", tur: "altyapi", tip: "stalwart", ad: "Stalwart", etkin: true, oncelik: 1, ayar, kaynakSlug: null, durum: {}, sirlar, cozulemeyen: [] });
  check("sınama (altyapı): eksik anahtar", !(await stalwartSina(k({ adres: taban, alan_adi: ALAN }, {}))).ok);
  check("sınama (altyapı): tam", (await stalwartSina(k({ adres: taban, alan_adi: ALAN }, { api_anahtari: anahtar }), { stalwart: sec })).ok);
  /* 30x: sınama hatası iletiden tahmin edilmez; Stalwart hatasının kendi kodu gider */
  const red = await stalwartSina(k({ adres: taban, alan_adi: ALAN }, { api_anahtari: "API_yanlis_anahtar_0000" }), { stalwart: sec });
  check("sınama (altyapı): reddedilen anahtar → KIMLIK_REDDEDILDI (iletiden tahmin değil)", !red.ok && red.kod === "KIMLIK_REDDEDILDI", red);
  const kyet = await stalwartSina(k({ adres: taban, alan_adi: ALAN }, { api_anahtari: kullaniciAnahtari }), { stalwart: sec });
  check("sınama (altyapı): yönetici olmayan anahtar → KIMLIK_REDDEDILDI, rolü söyler", !kyet.ok && kyet.kod === "KIMLIK_REDDEDILDI" && /Administrator/.test(kyet.ileti), kyet);
  const yalan = await stalwartSina(k({ adres: taban, alan_adi: "yok.test" }, { api_anahtari: anahtar }), { stalwart: sec });
  check("sınama (altyapı): sunucuda olmayan alan adı → yol gösteren ileti ve kod", !yalan.ok && !!yalan.kod && /Directory|alan/i.test(yalan.ileti), yalan);
}

/* ── 3) komut işçisi ── */
{
  const kasa = await KasaAnahtarligi.yukle([VEKTOR.ozel]);
  const stAyar = { adres: taban, alan_adi: ALAN, gonderen: `noreply@${ALAN}`, kota_yazar_mb: 2048, kota_editor_mb: 5120, gonderim_siniri: 100 };
  const kayitSt: SaglayiciKaydi = { id: "stalwart", tur: "altyapi", tip: "stalwart", ad: "Stalwart", etkin: true, oncelik: 1, ayar: stAyar,
    kaynakSlug: null, durum: {}, sirlar: { api_anahtari: anahtar }, cozulemeyen: [] };
  const durumlar: Array<[boolean, string | null, Record<string, unknown> | null]> = [];
  /* panelde kaydedilmiş ama işçinin önbelleğine henüz gelmemiş ayar: yalnız zorla tazelemede okunur */
  let bekleyenAyar: Record<string, unknown> | null = null;
  const depo = {
    yenile: async (zorla?: boolean) => { if (zorla && bekleyenAyar) { kayitSt.ayar = bekleyenAyar; bekleyenAyar = null; } },
    kayit: (id: string) => (id === "stalwart" ? kayitSt : undefined),
    tekCoz: (k: Pick<SaglayiciKaydi, "id" | "tip" | "ayar">, alan: string, sifreli: string) => kasa.coz(sifreli, baglam(k.id, alan, sirAlanAdi(k.tip, k.ayar))),
    durumYaz: async (_id: string, ok: boolean, ileti?: string | null, d?: Record<string, unknown> | null) => {
      durumlar.push([ok, ileti ?? null, d ?? null]);
      if (d) kayitSt.durum = { ...kayitSt.durum, ...d };
    },
  };
  const kuyruk: PostaKomutu[] = [];
  const biten: Array<{ id: number; ok: boolean; s: PostaSonucu }> = [];
  const ayna: { hesaplar: Hesap[]; tek: Hesap[]; kurallar: Array<[string, unknown]>; yakala: Array<string | null> } = { hesaplar: [], tek: [], kurallar: [], yakala: [] };
  const db: PostaDb = {
    komutAl: async () => kuyruk.shift() ?? null,
    komutBitir: async (id, ok, sonuc) => { biten.push({ id, ok, s: sonuc }); return true; },
    hesaplariYaz: async (h) => { ayna.hesaplar = h; return h.length; },
    hesapYaz: async (h) => { ayna.tek.push(h); },
    kurallariYaz: async (a, k) => { ayna.kurallar.push([a, k]); return 1; },
    yakalaYaz: async (a) => { ayna.yakala.push(a); },
    bakim: async () => undefined,
    taramaListesi: async () => [],
    taramaYaz: async () => ({ kutu: 0, bildirim: 0 }),
  };
  const isci = new PostaIscisi(db, depo, "sinav", { stalwart: sec });
  const parolaKasa = await sifrele(kasa.etkin.acik, "Davet-Parolasi-9", baglam("stalwart", SIFRE_ALANI, sirAlanAdi("stalwart", stAyar)));
  const komut = (p: Partial<PostaKomutu> & Pick<PostaKomutu, "id" | "tur">): PostaKomutu =>
    ({ adres: null, kutu_id: null, sifre_kasa: null, ek: null, kisi: null, alan_adi: ALAN, etkin: true, ...p });

  kuyruk.push(komut({ id: 1, tur: "olustur", adres: `mehmet@${ALAN}`, sifre_kasa: parolaKasa, kisi: { rol: "editor", ad: "Mehmet Kaya" } }));
  await isci.tur();
  const m = biten.at(-1)!;
  const mid = m.s.hesap?.id ?? "";
  check("işçi: olustur — kasa parolası çözülür, editör kotası, kişinin adı, ayna hesabı",
    m.ok && m.s.hesap?.adres === `mehmet@${ALAN}` && s.hesaplar.get(mid)?.credentials[0].secret === "Davet-Parolasi-9"
      && s.hesaplar.get(mid)?.quotas.maxDiskQuota === 5120 * MB && m.s.hesap?.gorunen_ad === "Mehmet Kaya", m);
  check("işçi: sonuçta ve ayna hesabında parola yok", !JSON.stringify(biten).includes("Davet-Parolasi-9"));
  check("işçi: ilk turda tam eşitleme ve gönderim sınırı kuralı kuruldu",
    ayna.hesaplar.length >= 5 && s.kisitlar.size === 1 && (kayitSt.durum.kisitlama as { sinir: number }).sinir === 100);
  kuyruk.push(komut({ id: 2, tur: "olustur", adres: `bozuk@${ALAN}`, sifre_kasa: "kb1.0000000000000000." + "A".repeat(87) + "." + "B".repeat(16) + "." + "C".repeat(22) }));
  await isci.tur();
  check("işçi: çözülemeyen parola Türkçe hata, hesap açılmaz", !biten.at(-1)!.ok && /çözülemedi/.test(biten.at(-1)!.s.ileti) && !s.hesapBul(`bozuk@${ALAN}`));
  kuyruk.push(komut({ id: 3, tur: "dondur", adres: `mehmet@${ALAN}`, kutu_id: mid, ek: { kip: "giris" } }));
  kuyruk.push(komut({ id: 4, tur: "sil", adres: `mehmet@${ALAN}`, kutu_id: mid }));
  await isci.tur(); await isci.tur();
  check("işçi: dondur sonra sil", biten.at(-2)!.ok && biten.at(-2)!.s.hesap?.dondurma === "giris" && biten.at(-1)!.ok && !s.hesaplar.has(mid));
  kuyruk.push(komut({ id: 5, tur: "grup_uye", adres: `haber@${ALAN}`, kutu_id: grup, ek: { uye_id: ayse, ekle: true } }));
  await isci.tur();
  check("işçi: ortak kutu üyesi — üyenin güncel hesabı da sonuçta", biten.at(-1)!.ok && biten.at(-1)!.s.uye?.gruplar.includes(grup) === true);
  kuyruk.push(komut({ id: 6, tur: "yonlendirme_ekle", adres: `ayse@${ALAN}`, kutu_id: ayse, ek: { hedef: "kisisel@ornek.com", kopya: true } }));
  await isci.tur();
  check("işçi: yönlendirme sonrası kurallar aynaya", biten.at(-1)!.ok && ayna.kurallar.some(([a, k]) => a === `ayse@${ALAN}`
    && JSON.stringify(k).includes("kisisel@ornek.com")));
  kuyruk.push(komut({ id: 7, tur: "yakala_ekle", adres: `haber@${ALAN}`, kutu_id: grup }));
  await isci.tur();
  check("işçi: tümünü yakala aynaya", biten.at(-1)!.ok && ayna.yakala.at(-1) === `haber@${ALAN}`);
  kuyruk.push(komut({ id: 8, tur: "liste_olustur", adres: `tum-ekip@${ALAN}`, ek: { aciklama: "Tüm ekip", alicilar: [`ayse@${ALAN}`] } }));
  await isci.tur();
  check("işçi: dağıtım listesi sonucu", biten.at(-1)!.ok && biten.at(-1)!.s.liste?.adres === `tum-ekip@${ALAN}`);
  kayitSt.ayar = { ...stAyar, gonderim_siniri: 0 };
  kuyruk.push(komut({ id: 9, tur: "kisitlama" }));
  await isci.tur();
  check("işçi: gönderim sınırı 0 → kural kalkar", biten.at(-1)!.ok && s.kisitlar.size === 0 && /kapalı/.test(biten.at(-1)!.s.ileti));
  bekleyenAyar = { ...stAyar, gonderim_siniri: 250 };
  kuyruk.push(komut({ id: 91, tur: "kisitlama" }));
  await isci.tur();
  check("işçi (30x): komuttan önce ayar tazelenir — panelde az önce kaydedilen sınır (250) kurala yazılır",
    biten.at(-1)!.ok && /250/.test(biten.at(-1)!.s.ileti) && [...s.kisitlar.values()].some((k) => JSON.stringify(k).includes("250")), biten.at(-1));
  s.hataSirasi.push(500, 500, 500);
  kuyruk.push(komut({ id: 10, tur: "kota", adres: `ayse@${ALAN}`, kutu_id: ayse, ek: { mb: 100 } }));
  await isci.tur();
  check("işçi: sunucu hatası komutu düşürür, sağlayıcı durumuna yazılır", !biten.at(-1)!.ok && durumlar.some(([ok, i]) => !ok && Boolean(i)));
  check("işçi (75): başarısız komutta panelin katalog kodu (5xx → SUNUCU_HATASI)", biten.at(-1)!.s.hata_kodu === "SUNUCU_HATASI", biten.at(-1));
  s.hataSirasi.length = 0;
  kayitSt.etkin = false;
  kuyruk.push(komut({ id: 11, tur: "liste" }));
  await isci.tur();
  check("işçi: posta sunucusu kapalıyken komut Türkçe hata", !biten.at(-1)!.ok && /kapalı/.test(biten.at(-1)!.s.ileti));
  check("işçi (75): bağlantı yokken kod kimlik reddi değil (yapılandırma)", typeof biten.at(-1)!.s.hata_kodu === "string" && biten.at(-1)!.s.hata_kodu !== "KIMLIK_REDDEDILDI", biten.at(-1));
  kayitSt.etkin = true;
  kuyruk.push(komut({ id: 12, tur: "liste" }));
  await isci.tur();
  check("işçi: liste komutu tam eşitler", biten.at(-1)!.ok && /eşitlendi/.test(biten.at(-1)!.s.ileti) && ayna.hesaplar.some((h) => h.adres === `ayse@${ALAN}`));

  /* 75: bir turda birden çok komut (toplu işler beklemez) */
  const once = biten.length;
  kuyruk.push(komut({ id: 21, tur: "gorunen_ad", adres: `ayse@${ALAN}`, kutu_id: ayse, ek: { ad: "Ayşe Bir" } }));
  kuyruk.push(komut({ id: 22, tur: "gorunen_ad", adres: `ayse@${ALAN}`, kutu_id: ayse, ek: { ad: "Ayşe İki" } }));
  kuyruk.push(komut({ id: 23, tur: "liste" }));
  await isci.tur();
  check("işçi (75): kuyruktaki üç komut tek turda işlenir", biten.length - once === 3 && biten.slice(once).every((x) => x.ok), biten.slice(once));

  /* 75: dönemsel eşitleme sürerken gelen komut taramadan ÖNCE işlenir */
  {
    let t = 1_000_000_000;
    const sira: string[] = [];
    const k2: PostaKomutu[] = [];
    let eklendi = false;
    const db2: PostaDb = { ...db,
      komutAl: async () => k2.shift() ?? null,
      komutBitir: async (id, ok) => { sira.push(`komut:${id}:${ok}`); return true; },
      hesaplariYaz: async (h) => { sira.push("esitleme"); if (!eklendi) { eklendi = true; k2.push(komut({ id: 31, tur: "liste" })); } return h.length; },
      taramaListesi: async () => { sira.push("tarama"); return []; },
    };
    const i2 = new PostaIscisi(db2, depo, "sinav-oncelik", { stalwart: sec, simdi: () => t, taramaMs: 0 });
    await i2.tur();
    const kSira = sira.indexOf("komut:31:true"), tSira = sira.indexOf("tarama");
    check("işçi (75): eşitleme sırasında gelen komut taramadan önce", kSira > 0 && tSira > kSira, sira);

    /* 75: veritabanında kuyruk işlevi yoksa 30 sn sonra yeniden bakılır (eskiden 10 dk) */
    let deneme = 0;
    const db3: PostaDb = { ...db, komutAl: async () => { deneme += 1; if (deneme === 1) throw new PostaFonksiyonYok("kb_posta_komut_al"); return null; } };
    const i3 = new PostaIscisi(db3, depo, "sinav-eskidb", { stalwart: sec, simdi: () => t });
    await i3.tur();
    t += 10_000; await i3.tur();
    const onSaniyede = deneme;
    t += 21_000; await i3.tur();
    check("işçi (75): kuyruk işlevi yok → 30 sn bekler, sonra yeniden dener", onSaniyede === 1 && deneme >= 2, { onSaniyede, deneme });
  }

  /* 61: parolasız açılış — yalnız sahip parola verir; diğer yöneticiler ve davetli için sunucuya rastgele parola gider */
  kuyruk.push(komut({ id: 13, tur: "olustur", adres: `parolasiz@${ALAN}`, kisi: { rol: "author", ad: "Parolasız Kişi" } }));
  await isci.tur();
  const pz = biten.at(-1)!;
  const pzSir = String(s.hesaplar.get(pz.s.hesap?.id ?? "")?.credentials[0]?.secret ?? "");
  check("işçi (61): parolasız olustur — hesap açılır, rastgele güçlü parola (40 karakter), sonuçta parola yok",
    pz.ok && pz.s.hesap?.adres === `parolasiz@${ALAN}` && pzSir.length === 40 && !JSON.stringify(biten).includes(pzSir), pz);

  /* 61: gelen kutusu taraması — ilk taramada yeni yok; sonra yalnız Gelen'deki okunmamış, taslak olmayan yeni iletiler */
  const taramaDurum = new Map<string, string | null>([[ayse, null]]);
  const yazilan: import("./tarama.js").TaramaSonucu[][] = [];
  const tdb: PostaDb = { ...db,
    komutAl: async () => null,
    taramaListesi: async () => [...taramaDurum.entries()].map(([kutu_id, durum]) => ({ kutu_id, adres: `x@${ALAN}`, durum })),
    taramaYaz: async (l) => { yazilan.push(l); for (const x of l) taramaDurum.set(x.kutu_id, x.durum ?? taramaDurum.get(x.kutu_id) ?? null); return { kutu: l.length, bildirim: 0 }; },
  };
  const tisci = new PostaIscisi(tdb, depo, "sinav-tarama", { stalwart: sec, taramaMs: 0 });
  s.postaEkle(ayse, "inbox", { subject: "Eski" });
  await tisci.tur();
  const t1 = yazilan.at(-1)?.find((x) => x.kutu_id === ayse);
  check("tarama (61): ilk tarama — durum alınır, yeni yok, okunmamış sayısı gelir",
    !!t1 && t1.durum !== null && t1.yeni.length === 0 && t1.okunmamis >= 1 && t1.toplam >= t1.okunmamis, yazilan.at(-1));
  const yeni1 = s.postaEkle(ayse, "inbox", { subject: "Yeni bir", receivedAt: "2026-12-23T10:00:00Z" });
  const yeni2 = s.postaEkle(ayse, "inbox", { subject: "Yeni iki", receivedAt: "2026-12-23T10:05:00Z" });
  s.postaEkle(ayse, "inbox", { subject: "Okunmuş", keywords: { $seen: true } });
  s.postaEkle(ayse, "sent", { subject: "Gönderilen" });
  s.postaEkle(ayse, "junk", { subject: "Spam" });
  s.postaEkle(ayse, "inbox", { subject: "Taslak", keywords: { $draft: true } });
  await tisci.tur();
  const t2 = yazilan.at(-1)?.find((x) => x.kutu_id === ayse);
  check("tarama (61): yalnız Gelen'deki okunmamış yeni iletiler (eskiden yeniye); okunmuş, gönderilen, spam, taslak yok",
    !!t2 && JSON.stringify(t2.yeni) === JSON.stringify([yeni1, yeni2]) && t2.durum !== t1?.durum, t2);
  await tisci.tur();
  check("tarama (61): değişiklik yoksa yeni yok", yazilan.at(-1)?.find((x) => x.kutu_id === ayse)?.yeni.length === 0);
  taramaDurum.set(ayse, "eskimis-durum");
  taramaDurum.set("yokhesap", null);
  await tisci.tur();
  const t4 = yazilan.at(-1) ?? [];
  check("tarama (61): hesaplanamayan durum yenilenir (bildirim yok); olmayan hesap ötekini düşürmez",
    t4.some((x) => x.kutu_id === ayse && x.yeni.length === 0 && /^\d+$/.test(x.durum ?? "")) && !t4.some((x) => x.kutu_id === "yokhesap"), t4);
  const { yeniIletiler, ENCOK_YENI } = await import("./tarama.js");
  const cok = Array.from({ length: 15 }, (_, i) => ({ id: `e${i}`, mailboxIds: { g: true }, keywords: {}, receivedAt: `2026-12-23T10:${String(i).padStart(2, "0")}:00Z` }));
  check("tarama (61): bir turda en çok 10 (en yeniler), sıralı", ENCOK_YENI === 10
    && JSON.stringify(yeniIletiler(cok.reverse(), "g")) === JSON.stringify(Array.from({ length: 10 }, (_, i) => `e${i + 5}`)));
}

await s.kapat();
console.log(`\nposta yönetimi: ${pass} ok, ${fail} hata`);
if (fail > 0) process.exit(1);
process.exit(0);
