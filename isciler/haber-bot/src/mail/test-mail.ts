/**
 * E-posta işçisi sınavı (yama 281 · 317i · 317l): alan adı kuralı, Stalwart göndericisi (sahte Stalwart'a,
 * JMAP), geri dönen/şikâyet raporları, TEK SAĞLAYICI gönderim (yalnız Stalwart; alıcı hatası, dinlenme,
 * dinlenmede iş alınmaması, tavan; başka tür kayıt kullanılmaz), çizim, ekler, iş akışı.
 */
export {};

process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SITE_URL = "https://kuzeybatihaber.com.tr";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const { sirAlanAdi, postaSunucu } = await import("../kasa/kasa.js");
const { SahteStalwart } = await import("../posta/stalwart/test-sahte.js");
const { StalwartIstemcisi } = await import("../posta/stalwart/jmap.js");
const { StalwartYonetim } = await import("../posta/stalwart/yonetim.js");
const { StalwartGonderici } = await import("./stalwart-gonderici.js");
const { geriDonenTara, dsnCoz, arfCoz, ISLENDI } = await import("./geri-donen.js");
const { GonderimHatasi } = await import("./ileti.js");
const { MailZinciri, ZincirHatasi } = await import("./zincir.js");
const { ciz, BILINEN_SABLONLAR } = await import("./sablon/cizim.js");
const { ekleriIndir, EkHatasi } = await import("./ekler.js");
const { MailIscisi } = await import("./isci.js");
type Kayit = import("../saglayici/tipler.js").SaglayiciKaydi;
type Ayar = import("./db.js").CalismaAyari;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}
async function hataAl(f: () => Promise<unknown>): Promise<unknown> {
  try { await f(); return null; } catch (e) { return e; }
}

/* ── 1) alan adı kuralı (veritabanındaki kb_saglayici_alan_adi ile aynı) ── */
check("smtp: sunucu küçük harf", sirAlanAdi("smtp", { adres: "smtps://Mail.S108.invalid:465" }) === "mail.s108.invalid");
check("smtp: https adres geçersiz", sirAlanAdi("smtp", { adres: "https://mail.s108.invalid" }) === "-");
check("smtp: kullanıcı:parola gömülü geçersiz", sirAlanAdi("smtp", { adres: "smtp://k:p@mail.s108.invalid" }) === "-");
check("kutu: iki sunucu", sirAlanAdi("kutu", { adres: "smtp://a.s108.invalid:587", imap_adres: "imaps://b.s108.invalid:993" })
  === "a.s108.invalid+b.s108.invalid");
check("kutu: IMAP yoksa yalnız SMTP", sirAlanAdi("kutu", { adres: "smtp://a.s108.invalid:587" }) === "a.s108.invalid");
check("kutu: bozuk IMAP geçersiz", sirAlanAdi("kutu", { adres: "smtp://a.s108.invalid", imap_adres: "pop3://b" }) === "-");
check("kutu: IMAP sayı ise geçersiz (veritabanıyla aynı)", sirAlanAdi("kutu", { adres: "smtp://a.x", imap_adres: 5 }) === "-");
check("kutu: IMAP boşluksa yok sayılır", sirAlanAdi("kutu", { adres: "smtp://a.x", imap_adres: "   " }) === "a.x");
check("mailgun bölge", sirAlanAdi("mailgun", { bolge: "eu" }) === "api.eu.mailgun.net" && sirAlanAdi("mailgun", {}) === "api.mailgun.net");
check("API sabit (adres yok sayılır)", sirAlanAdi("resend", { adres: "https://kotu.invalid" }) === "api.resend.com"
  && sirAlanAdi("postmark", {}) === "api.postmarkapp.com" && sirAlanAdi("sendgrid", {}) === "api.sendgrid.com"
  && sirAlanAdi("brevo", {}) === "api.brevo.com");
check("stalwart: sırrın alanı sunucu adresinin adı", sirAlanAdi("stalwart", { adres: "https://Mail.Kuzeybati.test" }) === "mail.kuzeybati.test"
  && sirAlanAdi("stalwart", {}) === "-");
check("yalnız boşluk kırpılır (sekme geçersiz)", postaSunucu(" smtp://a.x:25 ", "smtp") === "a.x"
  && postaSunucu("smtp://a.x:25\t", "smtp") === null);

/* ── 2) Stalwart göndericisi (sahte Stalwart, JMAP) ── */
const ALAN = "kuzeybati.test";
const st = new SahteStalwart();
const stTaban = await st.baslat();
const stKur = st.kur(ALAN);
const noreply = st.hesapEkle({ name: "noreply", domainId: stKur.alanId, description: "Sistem",
  aliases: [{ enable: true, name: "bulten", domainId: stKur.alanId }] });
const stSec = { ozelAgaIzin: true } as const;
const stIstemci = new StalwartIstemcisi({ taban: stTaban, anahtar: stKur.anahtar }, stSec);
const stYonetim = new StalwartYonetim(stIstemci, ALAN);

const ileti = (ekli = false) => ({
  gonderen: { adres: "haber@kuzeybati.test", ad: "Kuzeybatı \"Haber\"" },
  alici: { adres: "okur@ornek.test", ad: "Okur" },
  yanitAdresi: "editor@kuzeybati.test",
  konu: "Sınav konusu", html: "<p>Merhaba</p>", metin: "Merhaba",
  basliklar: { "X-Sinav": "1" },
  ekler: ekli ? [{ dosyaAdi: "a.txt", icerik: Buffer.from("ek içeriği"), tur: "text/plain" }] : [],
});

{
  const g = new StalwartGonderici(stIstemci, stYonetim, `noreply@${ALAN}`, "Kuzeybatı");
  const once = st.giden.length;
  const r = await g.gonder(ileti(true));
  const m = st.giden.at(-1);
  check("stalwart: gönderildi (zarf göndereni sistem hesabı, alıcı, başlıklar, ek)", st.giden.length === once + 1
    && m?.mailFrom === `noreply@${ALAN}` && m.rcpt.join() === "okur@ornek.test" && m.ham.includes("X-Sinav: 1")
    && m.ham.includes("a.txt") && m.ham.includes("Reply-To: editor@kuzeybati.test") && /^stalwart:/.test(String(r.ileti)), m);
  check("stalwart: kutuda kopya ve gönderim kaydı kalmaz (500 kayıt sınırı)", st.postalar.get(noreply)!.size === 0 && st.gonderimler.get(noreply)!.size === 0);
  const g2 = new StalwartGonderici(stIstemci, stYonetim, `bulten@${ALAN}`, null);
  await g2.gonder(ileti());
  check("stalwart: takma ad gönderen (hesabın kimliği)", st.giden.at(-1)?.mailFrom === `bulten@${ALAN}`);
  st.reddet.add("yok@ornek.test");
  const e = await hataAl(() => g.gonder({ ...ileti(), alici: { adres: "yok@ornek.test" } })) as InstanceType<typeof GonderimHatasi>;
  check("stalwart: 550 alıcı reddi kalıcı (yedeğe geçirmez)", e instanceof GonderimHatasi && e.tur === "alici" && e.kalici);
  st.hataSirasi.push(503, 503, 503, 503);
  const e2 = await hataAl(() => g.gonder(ileti())) as InstanceType<typeof GonderimHatasi>;
  st.hataSirasi.length = 0;
  check("stalwart: sunucu hatası geçici (yedeğe geçirir)", e2 instanceof GonderimHatasi && e2.tur === "gecici");
  const yanlis = new StalwartIstemcisi({ taban: stTaban, anahtar: "API_yanlis_00000000" }, stSec);
  const e3 = await hataAl(() => new StalwartGonderici(yanlis, new StalwartYonetim(yanlis, ALAN), `noreply@${ALAN}`, null).gonder(ileti())) as InstanceType<typeof GonderimHatasi>;
  check("stalwart: anahtar reddi hesap hatası, anahtar iletide yok", e3?.tur === "hesap" && !e3.message.includes("API_yanlis"));
  const e4 = await hataAl(() => new StalwartGonderici(stIstemci, stYonetim, `kimse@${ALAN}`, null).gonder(ileti())) as InstanceType<typeof GonderimHatasi>;
  check("stalwart: gönderen sunucuda yoksa hesap hatası (Türkçe yol)", e4?.tur === "hesap" && /Ayarlar › E-posta › Gönderen adresi/.test(e4.message));
  check("stalwart: sınama", (await g.sina()).ok && !(await new StalwartGonderici(stIstemci, stYonetim, `kimse@${ALAN}`, null).sina()).ok);
}
{
  /* geri dönen ve şikâyet raporları */
  const dsn = dsnCoz("Reporting-MTA: dns; x\r\n\r\nFinal-Recipient: rfc822; <Kayip@Ornek.test>\r\nAction: failed\r\nStatus: 5.1.1\r\n\r\n"
    + "Final-Recipient: rfc822; gec@ornek.test\r\nAction: delayed\r\nStatus: 4.4.1\r\n\r\nFinal-Recipient: rfc822; dolu@ornek.test\r\nAction: failed\r\nStatus: 4.2.2\r\n");
  check("DSN: başarısız alıcılar (5.x kalıcı, 4.x geçici), gecikme sayılmaz",
    dsn.length === 2 && dsn[0]!.eposta === "kayip@ornek.test" && dsn[0]!.kalici && dsn[1]!.eposta === "dolu@ornek.test" && !dsn[1]!.kalici);
  const arf = arfCoz("Feedback-Type: abuse\r\nUser-Agent: x\r\n", "To: Sikayet@Ornek.test\r\nSubject: Bülten");
  check("ARF: şikâyet eden alıcı ekli başlıktan", arf.length === 1 && arf[0]!.eposta === "sikayet@ornek.test" && arf[0]!.tur === "sikayet");
  st.dsnEkle(noreply, "kayip@ornek.test", "5.1.1");
  st.postaEkle(noreply, "inbox", { subject: "Sıradan posta" });
  const r1 = await geriDonenTara(stIstemci, noreply, null);
  const r2 = await geriDonenTara(stIstemci, noreply, r1.iz);
  check("geri dönen: kutudan okundu, işlenene anahtar sözcük, ikinci tarama boş",
    r1.olaylar.length === 1 && r1.olaylar[0]!.eposta === "kayip@ornek.test" && r1.olaylar[0]!.kalici
      && [...st.postalar.get(noreply)!.values()].every((p) => p.keywords[ISLENDI]) && r2.olaylar.length === 0 && r2.okunan === 0, { r1, r2 });
}

/* ── 4) tek sağlayıcı: yalnız Stalwart; alıcı hatası, dinlenme (iş alınmaz), tavan ── */
function kayit(p: Partial<Kayit> & Pick<Kayit, "id" | "tip">): Kayit {
  return { tur: "mail", ad: p.id, etkin: true, oncelik: 10, ayar: {}, kaynakSlug: null, durum: {}, sirlar: {}, cozulemeyen: [], ...p } as Kayit;
}
const kayitlar: Kayit[] = [
  kayit({ id: "stalwart", tip: "stalwart", tur: "altyapi", ayar: { adres: stTaban, alan_adi: ALAN, gonderen: `noreply@${ALAN}` }, sirlar: { api_anahtari: stKur.anahtar } }),
  /* emekli türler (arşive taşınmamış kalıntı olsa bile) kullanılmaz */
  kayit({ id: "mail-b", tip: "smtp", oncelik: 20, ayar: { adres: "smtp://127.0.0.1:2525", kullanici: "haber@kuzeybati.test" }, sirlar: { parola: "dogru-parola-1" } }),
  kayit({ id: "mail-eski", tip: "resend", oncelik: 40, ayar: { gonderen: "e@kuzeybati.test" }, sirlar: { api_anahtari: "anahtar-eski" } }),
];
const durumlar: Array<[string, boolean]> = [];
const sahteDepo = {
  kasaHazir: true,
  kayit: (id: string) => kayitlar.find((k) => k.id === id),
  yenile: async () => undefined,
  durumYaz: async (id: string, ok: boolean) => { durumlar.push([id, ok]); },
} as unknown as import("../saglayici/depo.js").SaglayiciDeposu;
const olcumler: Array<[string, boolean]> = [];
const olcum = { kaydet: (id: string, o: { ok: boolean }) => { olcumler.push([id, o.ok]); } };
let an = 1_000_000;
const z = new MailZinciri(sahteDepo, olcum, { simdi: () => an, ozelAgaIzin: true, stalwart: stSec });
z.tazele(null);
check("tek sağlayıcı: yalnız Stalwart hazır; SMTP ve emekli kayıt sayılmıyor", z.hazirSayisi === 1 && z.sistemHazir && Boolean(z.stalwart)
  && z.eksikHesaplar.length === 0 && z.gonderebilir, z.eksikHesaplar);
{
  const once = st.giden.length;
  const r = await z.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } }));
  check("tek sağlayıcı: Stalwart'tan gider", r.saglayici === "stalwart" && st.giden.length === once + 1);
  st.hataSirasi.push(503, 503, 503, 503, 503, 503);
  const e = await hataAl(() => z.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } })));
  st.hataSirasi.length = 0;
  check("tek sağlayıcı: sunucu düşünce başka yere GİTMEZ, geçici hata (iş yeniden denenir)",
    e instanceof ZincirHatasi && !e.kalici && e.saglayici === "stalwart" && st.giden.length === once + 1, e);
  check("ölçüm her denemeye", olcumler.some(([i, o]) => i === "stalwart" && !o) && olcumler.some(([i, o]) => i === "stalwart" && o)
    && !olcumler.some(([i]) => i !== "stalwart"));
}
{
  const e = await hataAl(() => z.gonder((g) => ({ ...ileti(), alici: { adres: "yok@ornek.test" }, gonderen: { adres: g.gonderenAdres } })));
  check("alıcı hatası kalıcı", e instanceof ZincirHatasi && (e.kalici || e.tur !== "hesap"), e);
}
{
  /* anahtarı reddedilen sunucu 10 dk dinlenir: o sürede iş alınmaz, sonra yeniden denenir */
  const asil = kayitlar[0]!.sirlar.api_anahtari;
  kayitlar[0]!.sirlar = { api_anahtari: "API_yanlis_00000000" };
  z.tazele(null);
  const e1 = await hataAl(() => z.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } })));
  kayitlar[0]!.sirlar = { api_anahtari: asil };
  z.tazele(null);
  an += 60_000;
  const dinlenmede = !z.gonderebilir;
  an += 11 * 60_000;
  const r3 = await z.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } }));
  check("dinlenme: anahtarı reddedilen sunucu 10 dk iş almıyor, sonra yeniden gönderiyor",
    e1 instanceof ZincirHatasi && e1.tur === "hesap" && dinlenmede && z.gonderebilir && r3.saglayici === "stalwart", { e1, dinlenmede, r3 });
}
{
  /* gönderen seçilmemişse hazır değil ve eksik söylenir */
  const g0 = kayitlar[0]!.ayar.gonderen;
  delete kayitlar[0]!.ayar.gonderen;
  z.tazele(null);
  check("gönderen seçilmemiş: hazır değil, eksik yazıyor", !z.sistemHazir && !z.gonderebilir
    && z.eksikHesaplar.some((x) => /göndereni seçilmemiş/.test(x.eksik)), z.eksikHesaplar);
  kayitlar[0]!.ayar.gonderen = g0;
  z.tazele(null);
}

/* ── 4b) yama 316: günlük gönderim tavanı (iş alınmaz, durum bir kez yazılır) ── */
{
  const { GunlukSayac } = await import("../saglayici/calisma.js");
  const gunluk = new GunlukSayac(() => an);
  const durumSay = durumlar.length;
  const z2 = new MailZinciri(sahteDepo, { kaydet: (id: string) => { gunluk.artir(id); }, gunluk }, { simdi: () => an, ozelAgaIzin: true, stalwart: stSec });
  z2.tazele(null);
  const r1 = await z2.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } }));
  kayitlar[0]!.ayar = { ...kayitlar[0]!.ayar, gunluk_istek_tavani: gunluk.sayi("stalwart") };
  const once = st.giden.length;
  const dolu = !z2.gonderebilir;
  const e = await hataAl(() => z2.gonder((g) => ({ ...ileti(), gonderen: { adres: g.gonderenAdres } })));
  check("günlük tavan: dolunca iş alınmaz, gönderilmez (geçici), durum bir kez",
    r1.saglayici === "stalwart" && dolu && e instanceof ZincirHatasi && !e.kalici && st.giden.length === once
      && durumlar.slice(durumSay).filter(([i, o]) => i === "stalwart" && !o).length === 1, { e, d: durumlar.slice(durumSay) });
  delete kayitlar[0]!.ayar.gunluk_istek_tavani;
  z2.kapat();
}

/* ── 5) çizim ── */
const ayar: Ayar = {
  is_enabled: true, from_name: "Kuzeybatı Haber", reply_to: null, batch_size: 20, daily_limit: 100, sent_today: 0,
  merkezi: true, api_surum: null,
  brand: { name: "Kuzeybatı Haber", logo_url: null, site_url: "https://kuzeybatihaber.com.tr", footer_note: null, signature_html: null, hero_image_key: "mail/ust.jpg" },
  senkron: { last_uid: 0, last_uid_sent: 0, last_run_at: null, istek_at: null, running: false, started_at: null },
};
const bosDb = { sablonGetir: async () => null } as unknown as import("./db.js").MailDb;
{
  const is = (template: string, payload: Record<string, unknown>) => ({ id: "1", to_email: "o@x.test", to_name: null, template, payload, locale: "tr", attempts: 1, max_attempts: 3 });
  const a = await ciz(bosDb, is("password_reset", { code: "482913", name: "Ayşe" }), ayar, null);
  check("çizim: koddaki şablon (kod postada)", Boolean(a?.konu) && a!.html.includes("482913") && a!.metin.includes("482913"));
  const b = await ciz(bosDb, is("raw", { subject: "Basın bülteni", heading: "Duyuru", body: "Merhaba\n\nİkinci paragraf", message_ref: "x", partner_logo: "mail/kurum.png" }), ayar,
    { koyu: "logo/koyu.png", acik: null });
  check("çizim: panelden yazılan posta tek kabukta (logo, üst görsel, kurum logosu)", b?.konu === "Basın bülteni"
    && b.html.includes("Duyuru") && b.html.includes("https://medya.example.com/mail/ust.jpg")
    && b.html.includes("https://medya.example.com/mail/kurum.png") && b.html.includes("https://kuzeybatihaber.com.tr/api/marka-logo\"")
    && !b.html.includes("?tema=dark") && b.html.includes("max-width:440px") && b.html.includes("kb-card"));
  /* 33: logo yalnız sitede logo varsa ve ayarda açıksa; bütün postalar aynı kabuk; Altbilgi her postada */
  const logoYok = await ciz(bosDb, is("password_reset", { code: "482913" }), { ...ayar, brand: { ...ayar.brand, footer_note: "Örnek AŞ · Kars" } }, null);
  check("çizim: sitede logo yoksa kırık görsel yok, marka adı; Altbilgi koddaki şablonda da",
    logoYok !== null && !logoYok.html.includes("marka-logo") && logoYok.html.includes(">Kuzeybatı Haber<") && logoYok.html.includes("Örnek AŞ · Kars"));
  const ikiLogo = await ciz(bosDb, is("davet", { baglanti: "https://panel.ornek.com/davet/" + "a".repeat(64), rol_adi: "Yazar" }), ayar, { koyu: "l/k.png", acik: "l/a.png" });
  check("çizim: açık ve koyu logo ikisi de", ikiLogo !== null && ikiLogo.html.includes("/api/marka-logo\"") && ikiLogo.html.includes("/api/marka-logo?tema=dark")
    && ikiLogo.html.includes("max-width:440px"));
  const kapali = await ciz(bosDb, is("davet", { baglanti: "https://panel.ornek.com/davet/" + "b".repeat(64) }), { ...ayar, brand: { ...ayar.brand, logo_goster: false } },
    { koyu: null, acik: "l/a.png" });
  check("çizim: Ayarlar › E-posta › Logo kapalıysa logo yok", kapali !== null && !kapali.html.includes("marka-logo") && kapali.html.includes(">Kuzeybatı Haber<"));
  const dbSifre = { sablonGetir: async () => ({ konu: "{{kod}} — şifre değiştirme kodun", govde: "Merhaba {{ad}},\n\nŞifreni değiştirmek için aşağıdaki kodu gir.\n\n{{kod}}\n\nKod 10 dakika geçerli.", buton: null, onizleme: "Şifre değiştirme kodun" }) } as unknown as import("./db.js").MailDb;
  const ds = await ciz(dbSifre, is("password_reset", { code: "482913", name: "Ayşe" }), ayar, { koyu: null, acik: "l/a.png" });
  const kodlu = await ciz(bosDb, is("davet", { baglanti: "https://panel.ornek.com/davet/" + "c".repeat(64) }), ayar, { koyu: null, acik: "l/a.png" });
  /* ortak kabuk parçaları: logo satırı, kart, alt bilgi satırı */
  const parca = (h: string) => [
    h.match(/<tr><td style="padding:0 0 24px;text-align:center;">[\s\S]*?<\/td><\/tr>/)?.[0] ?? "yok",
    h.match(/<td class="kb-card" style="[^"]*">/)?.[0] ?? "yok",
    h.match(/<td class="kb-muted" style="padding:20px 10px 0;[^"]*">/)?.[0] ?? "yok",
  ].join("|");
  check("çizim: panel şablonunda başlık konu değil selam; kod kutusu; davetle aynı kabuk",
    ds !== null && kodlu !== null && ds.html.includes(">Merhaba Ayşe,</h1>") && !/<h1[^>]*>482913/.test(ds.html)
    && ds.html.includes("letter-spacing:.26em") && parca(ds.html) === parca(kodlu.html) && !parca(ds.html).includes("yok"),
    { ds: parca(ds?.html ?? ""), kodlu: parca(kodlu?.html ?? "") });
  const yok = await ciz(bosDb, is("boyle_sablon_yok", {}), ayar, null);
  check("çizim: bilinmeyen şablon null", yok === null && BILINEN_SABLONLAR.includes("password_reset"));
  const dbDen = { sablonGetir: async () => ({ konu: "Panelden {{ad}}", govde: "Gövde {{ad}}", buton: null, onizleme: null }) } as unknown as import("./db.js").MailDb;
  const c = await ciz(dbDen, is("welcome", { ad: "<b>Ali</b>" }), ayar, null);
  check("çizim: panel şablonu öncelikli, değer kaçırılıyor", c?.konu.startsWith("Panelden") === true && !c.html.includes("<b>Ali</b>"));

  /* YAMA 296: yazar postası panelin haberine gider; yük https değilse site Hesabım */
  const pd = await ciz(bosDb, is("article_status", { title: "Haber", approved: false, not: "Kaynak eksik",
    link: "https://panel.ornek.com/haberler/11111111-2222-4333-8444-555555555555/duzenle" }), ayar, null);
  const sd = await ciz(bosDb, is("article_status", { title: "Haber", approved: true, link: "javascript:alert(1)" }), ayar, null);
  const gd = await ciz(bosDb, is("article_status", { title: "Haber", approved: true, link: "/hesabim?tab=articles" }), ayar, null);
  check("çizim: yazar postası panel bağlantısı; https dışı yük siteye düşüyor",
    pd?.html.includes('href="https://panel.ornek.com/haberler/11111111-2222-4333-8444-555555555555/duzenle"') === true
    && sd?.html.includes("javascript:") === false && sd?.html.includes("https://kuzeybatihaber.com.tr/hesabim?tab=articles") === true
    && gd?.html.includes("https://kuzeybatihaber.com.tr/hesabim?tab=articles") === true);
}

/* ── 5b) bildirim kutusu postası (yama 313) ── */
{
  const is = (template: string, payload: Record<string, unknown>) => ({ id: "1", to_email: "o@x.test", to_name: null, template, payload, locale: "tr", attempts: 1, max_attempts: 3 });
  const bd = await ciz(bosDb, is("bildirim", { baslik: "<script>x</script> Servis çalışmıyor", metin: "Art arda 3 deneme",
    link: "https://panel.ornek.com/servisler/rss-1", tur_ad: "Servis hatası" }), ayar, null);
  const bs = await ciz(bosDb, is("bildirim", { baslik: "", metin: "", link: "javascript:alert(1)" }), ayar, null);
  check("çizim: bildirim postası — kaçırılıyor, panel bağlantısı, https dışı yük siteye",
    bd !== null && !bd.html.includes("<script>") && bd.html.includes('href="https://panel.ornek.com/servisler/rss-1"')
    && bd.konu.includes("Servis çalışmıyor") && bd.html.includes("Servis hatası")
    && bs !== null && !bs.html.includes("javascript:") && bs.html.includes("/hesabim?tab=bildirimler")
    && bs.konu === "Yeni bildirimin var");
}

/* ── 5c) ekip postaları: rol değişti, hesap askıda/açıldı (yama 315) ── */
{
  const is = (template: string, payload: Record<string, unknown>) => ({ id: "1", to_email: "o@x.test", to_name: null, template, payload, locale: "tr", attempts: 1, max_attempts: 3 });
  const rd = await ciz(bosDb, is("rol_degisti", { ad: "Ayşe", eden: "<b>Mehmet</b>", roller: ["Editör", "Moderatör"], eklenen: ["Moderatör"],
    cikan: ["Yazar"], panel: "https://panel.ornek.com/" }), ayar, null);
  const rk = await ciz(bosDb, is("rol_degisti", { ad: "Ayşe", eden: "Mehmet", roller: [], eklenen: [], cikan: ["Yazar"], panel: "javascript:alert(1)" }), ayar, null);
  check("çizim: rol değişti — roller, eklenen, kaldırılan; kaçırılıyor; panel düğmesi",
    rd !== null && rd.konu.includes("rollerin değişti") && rd.html.includes("Editör, Moderatör") && rd.html.includes("Kaldırılan")
    && !rd.html.includes("<b>Mehmet</b>") && rd.html.includes('href="https://panel.ornek.com"') && rd.metin.includes("Eklenen: Moderatör"));
  check("çizim: rolü kalmayana erişim kaldırıldı, düğme yok, bozuk adres yok",
    rk !== null && rk.konu.includes("erişimin kaldırıldı") && !rk.html.includes("javascript:") && !rk.html.includes("Panele git"));
  const ha = await ciz(bosDb, is("hesap_durum", { durum: "askida", ad: "Ali", panel: "https://panel.ornek.com" }), ayar, null);
  const hc = await ciz(bosDb, is("hesap_durum", { durum: "acik", ad: "Ali", panel: "https://panel.ornek.com" }), ayar, null);
  const hb = await hataAl(() => ciz(bosDb, is("hesap_durum", { durum: "silindi" }), ayar, null));
  check("çizim: hesap askıda (düğmesiz) / açıldı (panel düğmesi); bilinmeyen durum hata",
    ha !== null && ha.konu.includes("askıya alındı") && !ha.html.includes("Panele git")
    && hc !== null && hc.konu.includes("yeniden açıldı") && hc.html.includes('href="https://panel.ornek.com"')
    && hb instanceof Error && BILINEN_SABLONLAR.includes("rol_degisti") && BILINEN_SABLONLAR.includes("hesap_durum"));
}

/* ── 6) ekler ── */
{
  const oku = async (k: string) => ({ govde: [Buffer.from(`icerik:${k}`)], boyut: 10, tur: "application/pdf" });
  const e = await ekleriIndir([{ key: "mail/u1/a.pdf", name: "Rapor \"son\".pdf" }], oku);
  check("ekler: okunuyor, ad temizleniyor", e.length === 1 && e[0].dosyaAdi === "Rapor son.pdf" && e[0].tur === "application/pdf");
  const kotu = await hataAl(() => ekleriIndir([{ key: "haber/gizli.jpg" }], oku));
  const gezinti = await hataAl(() => ekleriIndir([{ key: "mail/../haber/x" }], oku));
  const buyuk = await hataAl(() => ekleriIndir([{ key: "mail/u/b.bin" }], async () => ({ govde: [Buffer.alloc(10)], boyut: 30 * 1024 * 1024 })));
  check("ekler: mail/ dışı, ../ ve 24 MB üstü reddediliyor", kotu instanceof EkHatasi && gezinti instanceof EkHatasi && buyuk instanceof EkHatasi);
}

/* ── 8) iş akışı: çiz, gönder (Stalwart), sonucu yaz ── */
{
  const { simpleParser } = await import("mailparser");
  const son = async () => simpleParser(st.giden.at(-1)!.ham);
  const bitenler: Array<Record<string, unknown>> = [];
  const mesajlar: Array<[string, boolean]> = [];
  const iDb = {
    sablonGetir: async () => null,
    isBitir: async (_id: string, s: Record<string, unknown>) => { bitenler.push(s); return true; },
    mesajSonucu: async (ref: string, ok: boolean) => { mesajlar.push([ref, ok]); },
  } as unknown as import("./db.js").MailDb;
  const isci = new MailIscisi(iDb, sahteDepo, "sinav", "sinav", olcum, { simdi: () => an, ozelAgaIzin: true, stalwart: stSec });
  isci.zincir.tazele(ayar);
  an += 30 * 60_000;
  await isci.bir({ id: "q1", to_email: "okur@ornek.test", to_name: null, template: "newsletter_confirm", payload: { token: "tk-1", name: "Ayşe" }, locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  const m1 = await son();
  check("iş: sistem postası Stalwart'tan gitti, sağlayıcı ve kimlik yazıldı, otomatik posta başlığı", bitenler[0]?.ok === true
    && bitenler[0]?.saglayici === "stalwart" && /^stalwart:/.test(String(bitenler[0]?.ileti)) && m1.headers.get("auto-submitted") === "auto-generated"
    && st.giden.at(-1)!.mailFrom === `noreply@${ALAN}`, bitenler[0]);
  await isci.bir({ id: "q2", to_email: "okur@ornek.test", to_name: null, template: "yok_boyle", payload: {}, locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  check("iş: bilinmeyen şablon kalıcı hata", bitenler[1]?.ok === false && bitenler[1]?.kalici === true);
  await isci.bir({ id: "q3", to_email: "x@ornek.test", to_name: null, template: "raw", payload: { subject: "S", body: "B", message_ref: "ref-1" }, locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  const m3 = await son();
  check("iş: panelden yazılan posta da sistem zincirinden gider, otomatik başlık yok, mesaj kaydı kapandı",
    bitenler[2]?.ok === true && !m3.headers.has("auto-submitted") && mesajlar.some(([r, ok]) => r === "ref-1" && ok), { b: bitenler[2], mesajlar });
  await isci.bir({ id: "q4", to_email: "x@ornek.test", to_name: null, template: "raw", payload: { subject: "S", body: "B", message_ref: "ref-2", attachments: [{ key: "../x" }] }, locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  check("iş: bozuk ek kalıcı hata ve mesaj kaydı kapandı", bitenler[3]?.kalici === true && mesajlar.some(([r, ok]) => r === "ref-2" && !ok));
  /* yama 312: sade metin bülten — html yok, metin tam (özet, çıkış bağlantısı) */
  const bultenYuku = (bicim?: string) => ({ token: "tk-9", ad: "Ayşe", dil: "tr", ...(bicim ? { bicim } : {}),
    haberler: [{ baslik: "Köprü açıldı", slug: "kopru-acildi", ozet: "Yeni <b>köprü</b> trafiğe açıldı.", sehir: "Kars", kategori: "Gündem" }] });
  await isci.bir({ id: "q5", to_email: "okur@ornek.test", to_name: null, template: "newsletter_daily", payload: bultenYuku("metin"), locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  const sm = await son();
  const smMetin = sm.text ?? "";
  check("bülten: sade metin abone yalnız text alıyor (html yok; özet, etiket, çıkış bağlantısı metinde)",
    bitenler[4]?.ok === true && sm.html === false && smMetin.includes("Köprü açıldı") && smMetin.includes("Yeni köprü trafiğe açıldı.")
      && smMetin.includes("Gündem · Kars") && smMetin.includes("bulten-cikis") && smMetin.includes("tk-9") && !smMetin.includes("<b>")
      && JSON.stringify(sm.headers.get("list") ?? null).includes("tk-9") && JSON.stringify(sm.headers.get("list") ?? null).includes("One-Click"),
    { b: bitenler[4], html: sm.html, liste: sm.headers.get("list") });
  await isci.bir({ id: "q6", to_email: "okur@ornek.test", to_name: null, template: "newsletter_daily", payload: bultenYuku(), locale: "tr", attempts: 1, max_attempts: 3 }, ayar);
  const hm = await son();
  check("bülten: HTML abone html + metin alıyor", bitenler[5]?.ok === true && typeof hm.html === "string" && hm.html.includes("Köprü açıldı")
    && (hm.text ?? "").includes("bulten-cikis"));
  /* geri dönen raporları: sistem göndereninin kutusundan okunur, veritabanına işlenir */
  const olaylar: unknown[] = [];
  (iDb as unknown as { olayIsle: (o: unknown[]) => Promise<number> }).olayIsle = async (o) => { olaylar.push(...o); return o.length; };
  st.dsnEkle(noreply, "kapanan@ornek.test", "5.1.1");
  await (isci as unknown as { geriDonenTuru: () => Promise<void> }).geriDonenTuru();
  check("iş: geri dönen rapor işlendi (kalıcı)", olaylar.length === 1 && JSON.stringify(olaylar[0]).includes("kapanan@ornek.test"), olaylar);
  await isci.durdur();
}

await st.kapat();
console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
process.exit(0);
