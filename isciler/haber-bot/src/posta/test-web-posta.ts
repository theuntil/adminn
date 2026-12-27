/**
 * Web postası sınavı (YAMA 306 · 317i — Stalwart JMAP): HTML temizleyici (betik, olay, javascript:, svg,
 * form, CSS url/expression, uzak görsel, cid) ve köprü (üç kilit, salt okunur kutu, başkasının kutusunda
 * okundu yapılmaması ve kaydı, kalıcı silme sınırı, gönderim denetimi, kimlik, yanıt/iletme, işlem kaydında
 * içerik yok, ek akışı, kota, ortak kutu bileti). Sahte sunucu Stalwart 1.2.4 kurallarına uyar.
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

const { htmlTemizle, stilTemizle } = await import("./html-temizle.js");
const { PostaKoprusu } = await import("./kopru.js");
const { SahteStalwart } = await import("./stalwart/test-sahte.js");
const { biletCoz } = await import("./db.js");
const { uzakGorselAdresleri, uzakGorselleriGetir } = await import("./uzak-gorsel.js");
const { _cozucuAyarla } = await import("../saglayici/guvenli-adres.js");
type BiletBilgisi = import("./db.js").BiletBilgisi;
type SaglayiciKaydi = import("../saglayici/tipler.js").SaglayiciKaydi;

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

/* ── 0) 39: uzak görseller (bot üzerinden; SSRF, tür, boyut, yönlendirme) ── */
{
  check("uzak görsel (39): adresler temiz HTML'den, kaçış çözülür, tekrar yok",
    JSON.stringify(uzakGorselAdresleri('<img data-kb-src="https://a.test/x.png?a=1&amp;b=2"><img data-kb-src="https://a.test/x.png?a=1&amp;b=2"><img data-kb-src="javascript:x">'))
      === JSON.stringify(["https://a.test/x.png?a=1&b=2"]));
  const istekler: string[] = [];
  const yanit = (govde: Uint8Array | string, durum: number, tur: string, ek: Record<string, string> = {}) =>
    new Response(typeof govde === "string" ? govde : new Uint8Array(govde), { status: durum, headers: { "content-type": tur, ...ek } });
  const sahte = (async (u: string | URL | Request, init?: RequestInit) => {
    const a = String(u);
    istekler.push(a);
    if (init?.redirect !== "manual") return yanit("", 500, "text/plain");
    switch (a) {
      case "https://a.test/ok.png": return yanit(Buffer.from("PNG1"), 200, "image/png");
      case "https://a.test/yon": return yanit("", 302, "text/plain", { location: "https://b.test/son.gif" });
      case "https://b.test/son.gif": return yanit(Buffer.from("GIF2"), 200, "image/gif; charset=binary");
      case "https://a.test/html": return yanit("<html>", 200, "text/html");
      case "https://a.test/buyuk": return yanit(Buffer.alloc(10), 200, "image/png", { "content-length": String(3 * 1024 * 1024) });
      case "https://a.test/akan": return yanit(Buffer.alloc(2 * 1024 * 1024 + 10), 200, "image/png");
      case "https://a.test/dongu": return yanit("", 302, "text/plain", { location: "https://a.test/dongu" });
      default: return yanit("yok", 404, "text/plain");
    }
  }) as typeof fetch;
  const r = await uzakGorselleriGetir(["https://a.test/ok.png", "https://a.test/yon", "https://a.test/html", "https://a.test/buyuk",
    "https://a.test/akan", "https://a.test/dongu", "https://a.test/yok", "ftp://a.test/x", "https://a.test/ok.png"], { fetch: sahte, ozelAgaIzin: true });
  check("uzak görsel (39): görsel türü gelir (yönlendirme izlenir); HTML, büyük, sınırı aşan akış, döngü, 404, ftp gelmez",
    JSON.stringify(Object.keys(r).sort()) === JSON.stringify(["https://a.test/ok.png", "https://a.test/yon"])
      && r["https://a.test/ok.png"] === `data:image/png;base64,${Buffer.from("PNG1").toString("base64")}`
      && r["https://a.test/yon"]!.startsWith("data:image/gif;base64,")
      && istekler.filter((x) => x === "https://a.test/dongu").length === 4 && istekler.filter((x) => x === "https://a.test/ok.png").length === 1, { r: Object.keys(r), istekler });
  /* özel ağ: ad özel IP'ye çıkıyorsa ya da adres IP ise istek atılmaz */
  istekler.length = 0;
  _cozucuAyarla(async () => [{ address: "10.0.0.5" }]);
  const oz = await uzakGorselleriGetir(["https://ic.test/x.png", "http://127.0.0.1/x.png", "http://169.254.169.254/latest"], { fetch: sahte });
  _cozucuAyarla(async () => [{ address: "93.184.216.34" }]);
  const yonOz = await uzakGorselleriGetir(["https://a.test/ic"], {
    fetch: (async (u: string | URL | Request) => (String(u) === "https://a.test/ic"
      ? yanit("", 302, "text/plain", { location: "http://10.1.2.3/gizli.png" }) : yanit(Buffer.from("X"), 200, "image/png"))) as typeof fetch,
  });
  _cozucuAyarla(null);
  check("uzak görsel (39): özel ağa istek yok (ad, IP, bulut üst verisi, özel ağa yönlendirme)",
    Object.keys(oz).length === 0 && istekler.length === 0 && Object.keys(yonOz).length === 0, { oz, istekler, yonOz });
}

/* ── 1) HTML temizleyici ─────────────────────────────────────── */
{
  const t = htmlTemizle(`<html><head><title>T</title><meta http-equiv="refresh" content="0;url=http://x"><base href="http://evil/">
    <style>@import url(http://x/a.css); .a{background:url("http://x/b.png");width:expression(alert(1))}</style></head>
    <body onload="x()"><div style="background-image:url(http://iz/p.gif);color:red">Merhaba &lt;b&gt;</div>
    <a href="javascript:alert(1)">a</a><a href=" JAVA&#x09;SCRIPT:alert(1)">b</a><a href="data:text/html,x">c</a><a href="https://iyi.example/x">d</a>
    <img src="x" onerror="alert(1)"><img src="//iz.example/p.gif"><img src="cid:logo"><img src="data:image/svg+xml;base64,PHN2Zz4=">
    <svg onload="alert(1)"><script>alert(2)</script></svg><iframe src="https://evil"></iframe><object data="x"></object>
    <form action="https://evil"><input name="parola" value=""><button>Gir</button>Metin</form><math><maction>x</maction></math>
    <table background="http://iz/bg.png"><tr><td>h</td></tr></table></body></html>`, { cid: new Map([["logo", "data:image/png;base64,AAAA"]]) });
  const h = t.html.toLowerCase();
  check("temizleyici: betik, olay, iframe, object, svg, math, meta, base, form öğeleri yok",
    !/<script|onload|onerror|onclick|<iframe|<object|<svg|<math|<meta|<base|<input|<button|<title/.test(h));
  check("temizleyici: javascript:/data: bağlantı yok, https bağlantı yeni sekmede",
    !h.includes("javascript") && !h.includes("data:text") && h.includes('href="https://iyi.example/x" target="_blank" rel="noopener noreferrer nofollow"'));
  check("temizleyici: CSS url/@import/expression yok", !h.includes("url(") && !h.includes("@import") && !h.includes("expression"));
  check("temizleyici: uzak görsel yüklenmiyor (data-kb-src), // → https", h.includes('data-kb-src="https://iz.example/p.gif"') && t.uzakGorsel
    && !/ src="https?:/.test(h));
  check("temizleyici: cid görseli haritadan, svg data: atılıyor", h.includes('src="data:image/png;base64,aaaa"') && !h.includes("svg+xml"));
  check("temizleyici: metin kaçışlı kalıyor, form metni korunuyor", t.html.includes("Merhaba &lt;b&gt;") && t.html.includes("Metin"));
  check("stil: kaçışlı url ve behavior atılıyor", !stilTemizle("a:\\75rl(http://x);behavior:url(x.htc)").includes("url"));
  const buyuk = htmlTemizle("<p>" + "a".repeat(100) + "</p>".repeat(3), { enFazla: 50 });
  check("temizleyici: boyut sınırı", buyuk.html.length <= 50);
}


/* ── 2) bilet biçimi ─────────────────────────────────────────── */
{
  const u = "11111111-1111-4111-8111-111111111111";
  check("bilet: başkasının kutusu her zaman salt okunur", biletCoz({ kullanici_id: u, adres: "a@b.c", kutu_id: "x1", kaynak_id: "x1", baskasinin: true, salt_okunur: false })?.salt_okunur === true);
  check("bilet: geçersiz kimlik ve kişi düşer", biletCoz({ kullanici_id: "x", adres: "a@b.c" }) === null
    && biletCoz({ kullanici_id: u, adres: "a@b.c", kaynak_id: "../x" })?.kaynak_id === null);
}

/* ── 3) Köprü ────────────────────────────────────────────────── */
const ALAN = "kuzeybati.test";
const s = new SahteStalwart();
const taban = await s.baslat();
const { anahtar, alanId } = s.kur(ALAN);
const haber = s.hesapEkle({ name: "haber", domainId: alanId, description: "Haber Masası" });
const ortak = s.hesapEkle({ name: "ihbar", domainId: alanId, tur: "Group", description: "İhbar" });
const pdf = s.blobEkle(haber, Buffer.from("%PDF-"), "application/pdf");
const logo = s.blobEkle(haber, Buffer.from("iVBORw", "base64"), "image/png");
const i7 = s.postaEkle(haber, "inbox", {
  subject: "Düzeltme", metin: "Düz metin", from: [{ name: "Okur", email: "okur@ornek.com" }], to: [{ email: `haber@${ALAN}` }],
  html: '<p onclick="x()">Merhaba</p><script>alert(1)</script><img src="cid:logo@x"><img src="https://iz.example/p.gif">',
  ekler: [{ partId: "2", blobId: pdf, name: "fatura.pdf", type: "application/pdf", size: 5, disposition: "attachment" },
          { partId: "3", blobId: logo, name: "logo.png", type: "image/png", size: 4, cid: "<logo@x>", disposition: "inline" }],
  messageId: ["ozgun-7@ornek.com"], references: ["ilk@ornek.com"],
});
const i8 = s.postaEkle(haber, "inbox", { subject: "Arşivlik", keywords: { $seen: true, $flagged: true } });
const cop = s.postaEkle(haber, "trash", { subject: "Çöpteki" });
const SIR = "s".repeat(48);
const JWT_A = "eyJhbGciOi.eyJzdWIiOi.imza-a";
const JWT_B = "eyJhbGciOi.eyJzdWIiOi.imza-b";
const KISI_A = "11111111-1111-4111-8111-111111111111";
const KISI_B = "22222222-2222-4222-8222-222222222222";
const BILET_KENDI = "a".repeat(64), BILET_BASKA = "b".repeat(64), BILET_KAYNAKSIZ = "c".repeat(64), BILET_ORTAK = "e".repeat(64);
/* 53: "şablonla gönder" açık kutu */
const BILET_SABLON = "f".repeat(64);
/* 61: kutuya "yalnız okuma" erişimiyle bağlanan kişi (başkasının kutusu değil, salt okunur) */
const BILET_OKUMA = "9".repeat(64);
const bilet = (o: Partial<BiletBilgisi>): BiletBilgisi => ({ kullanici_id: KISI_A, adres: `haber@${ALAN}`, kutu_id: haber, kaynak_id: haber,
  baskasinin: false, salt_okunur: false, bitis: "2026-12-10T12:00:00Z", rol: "admin", hesap_turu: "kisi", gorunen_ad: "Haber Masası", imza: "—\nKuzeybatı",
  sablon: false, ...o });
const biletler: Record<string, BiletBilgisi> = {
  [BILET_KENDI]: bilet({}),
  [BILET_BASKA]: bilet({ baskasinin: true, salt_okunur: true, gorunen_ad: null, imza: null }),
  [BILET_KAYNAKSIZ]: bilet({ adres: `yeni@${ALAN}`, kutu_id: null, kaynak_id: null }),
  [BILET_ORTAK]: bilet({ adres: `ihbar@${ALAN}`, kutu_id: ortak, kaynak_id: ortak, hesap_turu: "grup", gorunen_ad: "İhbar" }),
  [BILET_SABLON]: bilet({ sablon: true }),
  [BILET_OKUMA]: bilet({ salt_okunur: true, imza: null }),
};
/* 53: şablonlu gönderimin markası (okunamazsa düz metin); saat ileri alınarak 5 dakikalık önbellek sınanır */
let markaHatali = false, markaOkuma = 0, saatKaydir = 0;
const kayitlar: Array<{ kisi: string; eylem: string; hedef: string; ayrinti: Record<string, unknown> }> = [];
let st: SaglayiciKaydi = { id: "stalwart", tur: "altyapi", tip: "stalwart", ad: "Stalwart", etkin: true, oncelik: 1,
  ayar: { adres: taban, alan_adi: ALAN }, kaynakSlug: null, durum: {}, sirlar: { api_anahtari: anahtar }, cozulemeyen: [] };
const kopru = new PostaKoprusu({
  sir: SIR,
  db: {
    async biletDogrula(b) { return biletler[b] ?? null; },
    async kayit(kisi, eylem, hedef, ayrinti) { kayitlar.push({ kisi, eylem, hedef, ayrinti }); },
    async markaOku() {
      markaOkuma++;
      if (markaHatali) throw new Error("veritabanı yok");
      return { ad: "Kuzeybatı Haber", siteUrl: "https://kuzeybati.ornek.com", altNot: "Kurumsal iletişim", logoGoster: true, logo: { koyu: null, acik: "varlik/logo.webp" } };
    },
  },
  depo: { async yenile() { /* */ }, kayit: () => st },
  kullaniciBul: async (jwt) => (jwt === JWT_A ? KISI_A : jwt === JWT_B ? KISI_B : null),
  stalwart: { ozelAgaIzin: true },
  simdi: () => Date.now() + saatKaydir,
  /* 39: uzak görsel (iletideki https://iz.example/p.gif) — sahte sunucu */
  gorsel: { ozelAgaIzin: true, fetch: (async (u: string | URL | Request) => String(u) === "https://iz.example/p.gif"
    ? new Response(new Uint8Array(Buffer.from("GIF89a")), { status: 200, headers: { "content-type": "image/gif" } })
    : new Response("yok", { status: 404 })) as typeof fetch },
});
await kopru.baslat(0);
const port = kopru.adres!.port;
async function cagir(islem: string, govde: unknown, o: { sir?: string; jwt?: string | null; bilet?: string } = {}) {
  const r = await fetch(`http://127.0.0.1:${port}/posta/v1/${islem}`, {
    method: "POST",
    headers: {
      "content-type": "application/json", "x-kb-kopru": o.sir ?? SIR,
      ...(o.jwt === null ? {} : { authorization: `Bearer ${o.jwt ?? JWT_A}` }), "x-kb-posta-bilet": o.bilet ?? BILET_KENDI,
    },
    body: JSON.stringify(govde),
  });
  const tur = r.headers.get("content-type") ?? "";
  return { d: r.status, j: tur.includes("json") ? await r.json() as Record<string, unknown> : null, ham: tur.includes("json") ? null : Buffer.from(await r.arrayBuffer()), tur };
}
try {
  check("köprü: yanlış sır 401", (await cagir("durum", {}, { sir: "x".repeat(48) })).d === 401);
  check("köprü: oturum yok 401", (await cagir("durum", {}, { jwt: null })).d === 401);
  check("köprü: geçersiz oturum 401", (await cagir("durum", {}, { jwt: "a.b.c" })).d === 401);
  check("köprü: bilinmeyen bilet 401", (await cagir("durum", {}, { bilet: "d".repeat(64) })).d === 401);
  check("köprü: bilet başka kişinin 403", (await cagir("durum", {}, { jwt: JWT_B })).d === 403);
  const du = await cagir("durum", {});
  check("köprü: durum (imza kendi kutusunda)", du.d === 200 && du.j?.adres === `haber@${ALAN}` && du.j?.imza === "—\nKuzeybatı" && du.j?.salt_okunur === false);
  check("köprü: eşitlenmemiş kutu 409", (await cagir("klasorler", {}, { bilet: BILET_KAYNAKSIZ })).d === 409);
  const kl = await cagir("klasorler", {});
  const klasorler = (kl.j?.klasorler ?? []) as Array<{ id: string; rol: string | null; okunmamis: number }>;
  const gelen = klasorler.find((x) => x.rol === "inbox")!, copK = klasorler.find((x) => x.rol === "trash")!;
  check("köprü: klasörler rollü (Gelen, Gönderilmiş, Taslak, Çöp, Spam), okunmamış sayısı", kl.d === 200
    && klasorler.filter((x) => x.rol).length === 5 && gelen.okunmamis === 1);
  const li = await cagir("iletiler", { klasor: gelen.id, sayfa: 1, adet: 50 });
  check("köprü: ileti listesi (yeniden eskiye, okunmadı/yıldız)", li.d === 200 && (li.j?.iletiler as Array<{ id: string }>).length === 2
    && (li.j?.sayfalama as { toplam: number }).toplam === 2);
  const il = await cagir("ileti", { id: i7 });
  const html = String(il.j?.html ?? "");
  check("köprü: ileti temiz HTML, cid gömülü, uzak görsel bekliyor", il.d === 200 && !html.includes("<script") && !html.includes("onclick")
    && html.includes('src="data:image/png;base64,iVBORw=="') && html.includes("data-kb-src") && il.j?.uzak_gorsel === true);
  /* 39: "Görselleri göster" — yalnız bu iletinin uzak görselleri, bot üzerinden, data: adresi; salt okunur kutuda da */
  const gor = await cagir("gorseller", { id: i7 });
  const gorB = await cagir("gorseller", { id: i7 }, { bilet: BILET_BASKA });
  check("köprü (39): iletinin uzak görseli bot üzerinden data: adresi olarak; başkasının kutusunda da (salt okunur işlem)",
    gor.d === 200 && (gor.j?.gorseller as Record<string, string>)["https://iz.example/p.gif"] === `data:image/gif;base64,${Buffer.from("GIF89a").toString("base64")}`
    && gor.j?.istenen === 1 && gorB.d === 200, { gor: gor.j, gorB: gorB.d });
  check("köprü (39): görsel isteğinde ileti kimliği zorunlu", (await cagir("gorseller", { id: "../x" })).d === 400 && (await cagir("gorseller", {})).d === 400);
  check("köprü: kendi kutusunda açılan ileti okundu oldu", s.postalar.get(haber)!.get(i7)!.keywords.$seen === true
    && (il.j?.ileti as { okunmadi: boolean }).okunmadi === false);
  check("köprü: ileti yanıtı ekleri ve yanıt başlıklarını taşır", ((il.j?.ileti as { ekler: unknown[] }).ekler.length === 2)
    && (il.j?.ileti as { mesaj_id: string }).mesaj_id === "<ozgun-7@ornek.com>");
  /* başkasının kutusu: salt okunur, okundu yapılmaz, kayıt */
  delete s.postalar.get(haber)!.get(i7)!.keywords.$seen;
  const yazmaOnce = s.istekler.length;
  const bi = await cagir("ileti", { id: i7 }, { bilet: BILET_BASKA });
  check("köprü: başkasının kutusunda okunmadı durumu korunuyor", bi.d === 200 && !s.postalar.get(haber)!.get(i7)!.keywords.$seen);
  check("köprü: başkasının kutusunda açılan ileti kayda geçti (kimlik, içerik yok)",
    kayitlar.some((k) => k.eylem === "posta_baskasinin_iletisi" && k.ayrinti.ileti === i7 && !JSON.stringify(k).includes("Düzeltme")));
  let red = 0;
  for (const [islem, g] of [["gonder", { kime: ["a@b.com"], metin: "x" }], ["tasi", { idler: [i7], hedef_rol: "trash" }],
    ["sil", { klasor: copK.id, idler: [cop] }], ["bayrak", { idler: [i7], ekle: ["$flagged"] }],
    ["bosalt", { klasor: copK.id }], ["klasor_olustur", { ad: "X" }]] as const) {
    const r = await cagir(islem, g, { bilet: BILET_BASKA });
    if (r.d === 403 && r.j?.kod === "salt_okunur") red++;
  }
  check("köprü: salt okunur kutuda 6 yazma işlemi reddedildi, sunucuya yazma gitmedi", red === 6
    && !s.istekler.slice(yazmaOnce).some((i) => i.yontemler.some((y) => /\/set$/.test(y))));
  check("köprü: Gelen'den kalıcı silme yok (önce çöp)", (await cagir("sil", { klasor: gelen.id, idler: [i7] })).d === 403);
  check("köprü: Gelen boşaltılamaz", (await cagir("bosalt", { klasor: gelen.id })).d === 403);
  check("köprü: özel klasör silinemez", (await cagir("klasor_sil", { klasor: klasorler.find((x) => x.rol === "sent")!.id })).d === 403);
  const yanlisSil = await cagir("sil", { klasor: copK.id, idler: [i7] });
  check("köprü: Çöp'te olmayan ileti kalıcı silinmez (kimlik başka klasörden)", yanlisSil.d === 200 && yanlisSil.j?.adet === 0 && s.postalar.get(haber)!.has(i7));
  const sl = await cagir("sil", { klasor: copK.id, idler: [cop] });
  check("köprü: Çöp'ten kalıcı silme + kayıt (sayı, içerik yok)", sl.d === 200 && !s.postalar.get(haber)!.has(cop)
    && kayitlar.some((k) => k.eylem === "posta_kalici_silme" && k.ayrinti.adet === 1));
  /* 53: taşıma ve okundu işareti klasör sayılarını hemen değiştirir (önbellek tazelenir): Gelen'deki okunmamış posta Çöp'e gidince sayı 0 */
  const yeniGelen = s.postaEkle(haber, "inbox", { subject: "Sayı denemesi" });
  const sayi = async () => ((await cagir("klasorler", {})).j?.klasorler as Array<{ rol: string | null; okunmamis: number }>).find((x) => x.rol === "inbox")!.okunmamis;
  const s0 = await sayi();
  await cagir("bayrak", { idler: [yeniGelen], ekle: ["$seen"] });
  const s1 = await sayi();
  await cagir("bayrak", { idler: [yeniGelen], cikar: ["$seen"] });
  const s2 = await sayi();
  await cagir("tasi", { idler: [yeniGelen], hedef_rol: "trash" });
  const s3 = await sayi();
  check("köprü (53): okundu/okunmadı ve taşıma sonrası Gelen sayısı güncel (önbellekte eski sayı kalmıyor)", s1 === s0 - 1 && s2 === s0 && s3 === s0 - 1, { s0, s1, s2, s3 });
  const ar = await cagir("tasi", { idler: [i8], hedef_rol: "archive" });
  const arsiv = [...s.kutular.get(haber)!.values()].find((m) => m.name === "Arşiv");
  check("köprü: Arşiv yoksa açılıp taşındı", ar.d === 200 && Boolean(arsiv) && s.postalar.get(haber)!.get(i8)!.mailboxIds[arsiv!.id] === true);
  check("köprü (30y): açılan Arşiv 'archive' rolüyle", arsiv?.role === "archive");
  const i8b = s.postaEkle(haber, "inbox", { subject: "İkinci arşivlik" });
  const ar2 = await cagir("tasi", { idler: [i8b], hedef_rol: "archive" });
  check("köprü (30y): ikinci arşivleme aynı klasöre (yeni klasör açılmaz)", ar2.d === 200 && s.postalar.get(haber)!.get(i8b)!.mailboxIds[arsiv!.id] === true
    && [...s.kutular.get(haber)!.values()].filter((m) => m.name === "Arşiv").length === 1);
  /* önceki sürümün rolsüz açtığı "Arşiv": rolü kaldırılınca da (eski kutu) adıyla bulunur, ikincisi açılmaz */
  arsiv!.role = null;
  const i8c = s.postaEkle(haber, "inbox", { subject: "Üçüncü arşivlik" });
  const ar3 = await cagir("tasi", { idler: [i8c], hedef_rol: "archive" });
  check("köprü (30y): rolsüz eski 'Arşiv' kullanılır (aynı adla ikinci klasör açılmaz)", ar3.d === 200 && s.postalar.get(haber)!.get(i8c)!.mailboxIds[arsiv!.id] === true
    && [...s.kutular.get(haber)!.values()].filter((m) => m.name === "Arşiv").length === 1, ar3);
  arsiv!.role = "archive";
  const yi = await cagir("yildizli", {});
  check("köprü: yıldızlılar (Çöp ve Spam hariç)", yi.d === 200 && (yi.j?.iletiler as unknown[]).length === 1);
  const ara = await cagir("ara", { ara: "düzeltme" });
  check("köprü: arama", ara.d === 200 && (ara.j?.iletiler as Array<{ id: string }>)[0]?.id === i7);
  check("köprü: geçersiz alıcı 400", (await cagir("gonder", { kime: ["a@b"], metin: "x" })).d === 400);
  check("köprü: çalıştırılabilir ek reddediliyor", (await cagir("gonder", { kime: ["a@b.com"], metin: "x", ekler: [{ ad: "fatura.pdf.exe", tur: "application/octet-stream", icerik: "TVo=" }] })).d === 400);
  check("köprü: boş posta reddediliyor", (await cagir("gonder", { kime: ["a@b.com"], metin: "  " })).d === 400);
  const once = kayitlar.length;
  const gidenOnce = s.giden.length;
  const go = await cagir("gonder", { kime: ["Okur@Ornek.com"], cc: ["b@c.com"], konu: "Re: Düzeltme\n", metin: "Teşekkürler", yanit: { id: i7 },
    ekler: [{ ad: "not.txt", tur: "text/plain", icerik: Buffer.from("not").toString("base64") }] });
  const gp = [...s.postalar.get(haber)!.values()].find((p) => p.subject === "Re: Düzeltme");
  check("köprü: gönderim (kimlik adresi, görünen ad biletten, konu tek satır, alıcı küçük harf, yanıt başlıkları, Gönderilmiş'e)", go.d === 200
    && s.giden.length === gidenOnce + 1 && s.giden.at(-1)!.mailFrom === `haber@${ALAN}` && s.giden.at(-1)!.rcpt.join() === "okur@ornek.com,b@c.com"
    && Boolean(gp) && (gp!.from[0] as { name: string }).name === "Haber Masası" && gp!.keywords.$seen === true
    && gp!.references.includes("ozgun-7@ornek.com") && gp!.ekler.length === 1
    && gp!.mailboxIds[klasorler.find((x) => x.rol === "sent")!.id] === true, { go, gp });
  check("köprü: yanıtlanan iletiye $answered", s.postalar.get(haber)!.get(i7)!.keywords.$answered === true);
  check("köprü: gönderim kaydı silindi (Stalwart 500 kayıt sınırı)", s.gonderimler.get(haber)!.size === 0);
  const gk = kayitlar.slice(once).find((k) => k.eylem === "posta_gonderim");
  check("köprü: gönderim kaydında yalnız sayılar (adres/konu/metin yok; kurum dışı alıcı sayısı)", Boolean(gk) && gk!.ayrinti.alici === 2 && gk!.ayrinti.ek === 1
    && gk!.ayrinti.dis_alici === 2
    && !/okur@|Düzeltme|Teşekkür/.test(JSON.stringify(gk)));
  check("köprü (53): kutunun şablon ayarı kapalıyken yalnız düz metin", gp!.html === null && gp!.metin === "Teşekkürler", gp?.html);
  /* 53: şablonla gönder (kutu ayarı; öntanımlı açık) — logo, metin paragrafları, alt bilgi; düz metin de gider */
  const sg = await cagir("gonder", { kime: ["okur@ornek.com"], konu: "Şablonlu <deneme>", metin: "Merhaba,\n\nİkinci <b>paragraf</b>.\n—\nHaber Masası" }, { bilet: BILET_SABLON });
  const sp = [...s.postalar.get(haber)!.values()].find((p) => p.subject === "Şablonlu <deneme>");
  const sh = String(sp?.html ?? "");
  check("köprü (53): şablonla gönder — HTML sitenin kabuğunda (logo, paragraflar, kaçırılmış metin, alt not), düz metin aynı",
    sg.d === 200 && sh.includes("https://kuzeybati.ornek.com/api/marka-logo") && sh.includes("Merhaba,") && sh.includes("İkinci &lt;b&gt;paragraf&lt;/b&gt;.")
    && !sh.includes("<b>paragraf") && sh.includes("Kurumsal iletişim") && sh.includes("kuzeybati.ornek.com") && /<title>Şablonlu &lt;deneme&gt;<\/title>/.test(sh)
    && sp!.metin === "Merhaba,\n\nİkinci <b>paragraf</b>.\n—\nHaber Masası", { sg: sg.j, sh: sh.slice(0, 300) });
  const sg2 = await cagir("gonder", { kime: ["okur@ornek.com"], konu: "Şablonlu iki", metin: "İkinci" }, { bilet: BILET_SABLON });
  check("köprü (53): marka önbellekte (5 dk): iki gönderimde bir okuma", sg2.d === 200 && markaOkuma === 1, markaOkuma);
  saatKaydir += 6 * 60_000;
  markaHatali = true;
  const sg3 = await cagir("gonder", { kime: ["okur@ornek.com"], konu: "Markasız", metin: "Düz gider" }, { bilet: BILET_SABLON });
  const markasiz = [...s.postalar.get(haber)!.values()].find((p) => p.subject === "Markasız");
  check("köprü (53): marka okunamazsa posta düz metin gider (gönderim düşmez)", sg3.d === 200 && markaOkuma === 2 && markasiz?.html === null && markasiz?.metin === "Düz gider", { d: sg3.d, markaOkuma });
  markaHatali = false;
  saatKaydir += 6 * 60_000;
  const iletEk = await cagir("gonder", { kime: ["a@b.com"], metin: "İletiyorum", ilet: { id: i7, ekler: true } });
  const ip = [...s.postalar.get(haber)!.values()].find((p) => p.metin.includes("İletiyorum"));
  check("köprü: iletmede özgün ekler (satır içi hariç, yeniden yüklenmeden)", iletEk.d === 200 && ip?.ekler.length === 1
    && (ip!.ekler[0] as { blobId: string }).blobId === pdf);
  /* taslaklar: sunucuda (Taslaklar, $draft) — telefon ve masaüstü uygulamalarıyla aynı yer */
  const taslakK = klasorler.find((x) => x.rol === "drafts")!;
  const t1 = await cagir("taslak", { kime: ["okur@ornek.com"], konu: "Yarım\n", metin: "Devam edecek" });
  const t1id = String(t1.j?.id ?? "");
  const tp = s.postalar.get(haber)!.get(t1id);
  check("taslak: Taslaklar'a $draft ile yazıldı (konu tek satır)", t1.d === 200 && Boolean(tp) && tp!.mailboxIds[taslakK.id] === true
    && tp!.keywords.$draft === true && tp!.subject === "Yarım", t1);
  const t2 = await cagir("taslak", { id: t1id, kime: ["okur@ornek.com"], konu: "Yarım", metin: "Devam etti" });
  const t2id = String(t2.j?.id ?? "");
  check("taslak: yeniden kaydedince eskisi silinir, yenisi kalır", t2.d === 200 && t2id !== t1id && !s.postalar.get(haber)!.has(t1id)
    && s.postalar.get(haber)!.get(t2id)?.metin === "Devam etti");
  const t3 = await cagir("taslak", { id: i7, konu: "Başka", metin: "x" });
  check("taslak: Taslaklar'da olmayan ileti kimliği verilirse o ileti silinmez", t3.d === 200 && s.postalar.get(haber)!.has(i7));
  await cagir("taslak_sil", { id: String(t3.j?.id) });
  check("taslak: boş taslak reddedilir", (await cagir("taslak", { metin: "  " })).d === 400);
  check("taslak: Gelen'deki ileti taslak_sil ile silinmez", (await cagir("taslak_sil", { id: i7 })).j?.adet === 0 && s.postalar.get(haber)!.has(i7));
  check("taslak: salt okunur kutuda yazılmaz", (await cagir("taslak", { metin: "x" }, { bilet: BILET_BASKA })).j?.kod === "salt_okunur");
  const tg = await cagir("gonder", { kime: ["okur@ornek.com"], konu: "Yarım", metin: "Devam etti", taslak: { id: t2id } });
  check("taslak: gönderilince taslak silinir", tg.d === 200 && !s.postalar.get(haber)!.has(t2id));
  s.reddet.add("yok@ornek.com");
  const rd = await cagir("gonder", { kime: ["yok@ornek.com"], metin: "x" });
  check("köprü: bütün alıcılar reddedilirse hata ve Gönderilmiş'e kopya kalmaz", rd.d === 422 && /reddetti/.test(String(rd.j?.ileti))
    && ![...s.postalar.get(haber)!.values()].some((p) => p.to.some((t) => (t as { email: string }).email === "yok@ornek.com")));
  const ek = await cagir("ek", { id: pdf, ad: "fatura.pdf", tur: "application/pdf" });
  check("köprü: ek akışı (bayt ve içerik türü)", ek.d === 200 && ek.tur === "application/pdf" && ek.ham?.toString() === "%PDF-");
  check("köprü: geçersiz ek kimliği 400", (await cagir("ek", { id: "../x" })).d === 400);
  s.hesaplar.get(haber)!.quotas.maxDiskQuota = 1_000_000;
  const kt = await cagir("kota", {});
  check("köprü: kota (bayt)", kt.d === 200 && (kt.j?.kota as { sinir: number; destekli: boolean }).sinir === 1_000_000);
  const ko = await cagir("klasor_olustur", { ad: "Projeler" });
  const kad = await cagir("klasor_adlandir", { klasor: String(ko.j?.klasor), ad: "Projeler 2026" });
  check("köprü: klasör aç ve adlandır", ko.d === 200 && kad.d === 200 && [...s.kutular.get(haber)!.values()].some((m) => m.name === "Projeler 2026"));
  check("köprü: klasör adında / olmaz", (await cagir("klasor_olustur", { ad: "a/b" })).d === 400);
  const oo = await cagir("klasorler", {}, { bilet: BILET_ORTAK });
  check("köprü: ortak kutu (grup) bileti grubun kutusuna erişir", oo.d === 200 && (oo.j?.klasorler as unknown[]).length === 5);
  /* 30y: sonraki sayfa çapayla — arada silinen posta yüzünden sonraki sayfada posta atlanmaz; çapa yoksa sayfa numarası */
  const sk = String((await cagir("klasor_olustur", { ad: "Sayfalama" })).j?.klasor);
  const sidler: string[] = [];
  for (let i = 0; i < 7; i++) {
    const id = s.postaEkle(haber, "inbox", { subject: `Sayfa ${i}`, receivedAt: new Date(Date.UTC(2026, 11, 1, 12) - i * 60_000).toISOString() });
    s.postalar.get(haber)!.get(id)!.mailboxIds = { [sk]: true };
    sidler.push(id);
  }
  const idlerOf = (x: { j: Record<string, unknown> | null }) => ((x.j?.iletiler ?? []) as Array<{ id: string }>).map((m) => m.id).join();
  const devami = (x: { j: Record<string, unknown> | null }) => (x.j?.sayfalama as { devami?: boolean } | undefined)?.devami;
  const sp1 = await cagir("iletiler", { klasor: sk, sayfa: 1, adet: 3 });
  check("köprü (30y): ilk sayfa, devamı var", sp1.d === 200 && idlerOf(sp1) === sidler.slice(0, 3).join() && devami(sp1) === true, sp1.j?.sayfalama);
  await cagir("tasi", { idler: [sidler[1]], hedef_rol: "trash" });
  const sp2 = await cagir("iletiler", { klasor: sk, sayfa: 2, adet: 3, sonra: sidler[2] });
  check("köprü (30y): sonraki sayfa çapayla — silinen posta yüzünden atlanan yok", sp2.d === 200 && idlerOf(sp2) === sidler.slice(3, 6).join(), idlerOf(sp2));
  const sp3 = await cagir("iletiler", { klasor: sk, sayfa: 3, adet: 3, sonra: sidler[5] });
  check("köprü (30y): son sayfada devamı yok", idlerOf(sp3) === sidler[6] && devami(sp3) === false, sp3.j?.sayfalama);
  const sp4 = await cagir("iletiler", { klasor: sk, sayfa: 2, adet: 3, sonra: sidler[1] });
  check("köprü (30y): çapa artık listede değilse sayfa numarasıyla", sp4.d === 200 && idlerOf(sp4) === sidler.slice(4, 7).join(), idlerOf(sp4));
  check("köprü (30y): biçimsiz çapa yok sayılır", idlerOf(await cagir("iletiler", { klasor: sk, sayfa: 1, adet: 3, sonra: "../x" })) === [sidler[0], sidler[2], sidler[3]].join());
  /* 30y: genel arama Çöp ve Spam'i kapsamaz (silinen posta aramada kalmaz); Çöp'te arama yalnız Çöp'te */
  const aGelen = s.postaEkle(haber, "inbox", { subject: "Aranacak posta" });
  const aCop = s.postaEkle(haber, "trash", { subject: "Aranacak posta" });
  const aSpam = s.postaEkle(haber, "junk", { subject: "Aranacak posta" });
  check("köprü (30y): genel arama Çöp ve Spam hariç", idlerOf(await cagir("ara", { ara: "aranacak" })) === aGelen);
  check("köprü (30y): Çöp'te arama yalnız Çöp'te", idlerOf(await cagir("ara", { ara: "aranacak", klasor: copK.id })) === aCop);
  check("köprü (30y): yıldızlılar ve arama da çapayla sayfalanır", (await cagir("ara", { ara: "sayfa", adet: 2, sonra: sidler[0] })).d === 200
    && idlerOf(await cagir("ara", { ara: "sayfa", adet: 2, sonra: sidler[0] })) === [sidler[2], sidler[3]].join() && Boolean(aSpam));
  /* ── 61: bildirim kartı özeti, toplu işlem, yalnız okuma erişimi ── */
  {
    const kl = ((await cagir("klasorler", { yenile: true })).j?.klasorler ?? []) as Array<{ id: string; rol: string | null }>;
    const gelenK = kl.find((k) => k.rol === "inbox")!.id, copK = kl.find((k) => k.rol === "trash")!.id;
    const oz = await cagir("ozet", { id: i7 });
    const oo = oz.j?.ozet as { kimden?: { adres?: string }; konu?: string; tarih?: string } | undefined;
    check("köprü (61): ozet — gönderen, konu, tarih; gövde yok; ileti okundu olmaz",
      oz.d === 200 && oo?.kimden?.adres === "okur@ornek.com" && oo?.konu === "Düzeltme" && !!oo?.tarih
        && !JSON.stringify(oz.j).includes("Merhaba") && !s.postalar.get(haber)!.get(i7)!.keywords.$seen, oz.j);
    check("köprü (61): ozet — olmayan ileti 404", (await cagir("ozet", { id: "yokileti" })).d === 404);
    const okuma = await cagir("toplu", { klasor: gelenK, eylem: "okundu", idler: [i7] }, { bilet: BILET_OKUMA });
    check("köprü (61): yalnız okuma erişimi toplu işlemi reddeder (kendi iletisiyle)",
      okuma.d === 403 && /yalnız okuma/.test(String(okuma.j?.ileti)) && !s.postalar.get(haber)!.get(i7)!.keywords.$seen, okuma.j);
    check("köprü (61): yalnız okuma erişimi özet ve liste okur", (await cagir("ozet", { id: i7 }, { bilet: BILET_OKUMA })).d === 200
      && (await cagir("iletiler", { klasor: gelenK }, { bilet: BILET_OKUMA })).d === 200);
    const sec = await cagir("toplu", { klasor: gelenK, eylem: "okundu", idler: [i7, cop] });
    check("köprü (61): seçilenler — yalnız bu klasördekiler işlenir", sec.d === 200 && sec.j?.islenen === 1 && sec.j?.kalan === 0
      && !!s.postalar.get(haber)!.get(i7)!.keywords.$seen, sec.j);
    await cagir("toplu", { klasor: gelenK, eylem: "okunmadi", idler: [i7] });
    const yigin = Array.from({ length: 230 }, (_, i) => s.postaEkle(haber, "inbox", { subject: `Toplu ${i}` }));
    let tur = 0, son: Record<string, unknown> | null = null, toplamIslenen = 0;
    do {
      const r = await cagir("toplu", { klasor: gelenK, eylem: "okundu", hepsi: true });
      son = r.j; toplamIslenen += Number(r.j?.islenen ?? 0); tur++;
    } while (Number(son?.kalan ?? 0) > 0 && tur < 10);
    check("köprü (61): klasördeki tümü okundu — parçalı, kalan sıfırlanana dek (230+ ileti)",
      Number(son?.kalan) === 0 && toplamIslenen >= 230 && yigin.every((id) => !!s.postalar.get(haber)!.get(id)!.keywords.$seen), { son, tur, toplamIslenen });
    tur = 0;
    do {
      const r = await cagir("toplu", { klasor: gelenK, eylem: "cop", hepsi: true, ara: "Toplu" });
      son = r.j; tur++;
    } while (Number(son?.kalan ?? 0) > 0 && tur < 10);
    check("köprü (61): aramaya uyan tümü çöpe — diğer iletiler yerinde",
      yigin.every((id) => !!s.postalar.get(haber)!.get(id)!.mailboxIds[copK]) && !!s.postalar.get(haber)!.get(i7)!.mailboxIds[gelenK], son);
    const kalGelen = await cagir("toplu", { klasor: gelenK, eylem: "kalici", hepsi: true });
    check("köprü (61): kalıcı silme Gelen'de reddedilir", kalGelen.d === 403);
    const once = kayitlar.length;
    tur = 0;
    do {
      const r = await cagir("toplu", { klasor: copK, eylem: "kalici", hepsi: true });
      son = r.j; tur++;
    } while (Number(son?.kalan ?? 0) > 0 && tur < 10);
    check("köprü (61): Çöp'te tümü kalıcı silinir, kayda yalnız sayı", yigin.every((id) => !s.postalar.get(haber)!.has(id))
      && kayitlar.slice(once).every((k) => k.eylem === "posta_kalici_silme" && typeof k.ayrinti.adet === "number" && !JSON.stringify(k).includes("Toplu")), son);
    check("köprü (61): geçersiz eylem ve 100'den çok kimlik reddedilir",
      (await cagir("toplu", { klasor: gelenK, eylem: "patlat", idler: [i7] })).d === 400
        && (await cagir("toplu", { klasor: gelenK, eylem: "okundu", idler: Array.from({ length: 101 }, (_, i) => `x${i}`) })).d === 400);
  }

  st = { ...st, sirlar: {}, cozulemeyen: ["api_anahtari"] };
  const ay = await cagir("klasorler", {});
  check("köprü: anahtar çözülemezse 503 ve açıklama", ay.d === 503 && ay.j?.kod === "anahtar_yok");
  st = { ...st, etkin: false, sirlar: { api_anahtari: anahtar }, cozulemeyen: [] };
  check("köprü: sunucu kapalı 503", (await cagir("klasorler", {})).j?.kod === "kapali");
  st = { ...st, etkin: true };
  check("köprü: bilinmeyen işlem 404", (await cagir("kaynak_kodu", {})).d === 404);
  check("köprü: hiçbir kayıtta anahtar yok", !JSON.stringify(kayitlar).includes(anahtar));
} finally {
  await kopru.durdur();
  await s.kapat();
}

console.log(`\nweb postası: ${pass} ok, ${fail} hata`);
if (fail > 0) process.exit(1);
process.exit(0);
