/* ══════════════════════════════════════════════════════════════
   WEB BİLDİRİMİ GÖVDESİ VE SİMGESİ SINAVI (52)     çalıştır: npm run test:push

   Uygulama simgesi (Mobil uygulama › Web tanıtımı, site_settings.app_icon_key)
   web bildiriminin `ikon`u olur; yoksa gövdede `ikon` yok ve sw.js öntanımlı
   simgeyi kullanır. Okuma hatası gönderimi durdurmaz. Ağ yok: sahte istemci.
   ══════════════════════════════════════════════════════════════ */
process.env.LOG_LEVEL = "error";

const T = await import("./tipler.js");
type Okuyucu = Parameters<typeof T.uygulamaSimgesi>[0];

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown): void {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}

const CDN = "https://medya.example.com/";

/* ── adres ── */
check("adres: kök + anahtar", T.simgeAdresiYap(CDN, "varlik/simge.png") === "https://medya.example.com/varlik/simge.png");
check("adres: baştaki / atılır, yol bölümleri kodlanır", T.simgeAdresiYap("https://medya.example.com", "/varlik/ab c?.png") === "https://medya.example.com/varlik/ab%20c%3F.png");
check("adres: anahtar yoksa null", T.simgeAdresiYap(CDN, "") === null && T.simgeAdresiYap(CDN, "   ") === null && T.simgeAdresiYap(CDN, null) === null && T.simgeAdresiYap(CDN, 5) === null);
check("adres: CDN kökü yoksa ya da http(s) değilse null", T.simgeAdresiYap("", "varlik/a.png") === null && T.simgeAdresiYap("ftp://x.com", "varlik/a.png") === null
  && T.simgeAdresiYap("javascript:alert(1)", "varlik/a.png") === null);
check("adres: '..' ve '.' bölümü olan anahtar reddedilir", T.simgeAdresiYap(CDN, "varlik/../gizli.png") === null && T.simgeAdresiYap(CDN, "./a.png") === null);

/* ── okuma ── */
const sahte = (sonuc: () => Promise<{ data: unknown; error: unknown }>): Okuyucu => {
  const sorgular: string[] = [];
  const o = {
    sorgular,
    from: (tablo: string) => ({ select: (sutun: string) => { sorgular.push(`${tablo}:${sutun}`); return { maybeSingle: sonuc }; } }),
  };
  return o as unknown as Okuyucu;
};
{
  const sb = sahte(async () => ({ data: { app_icon_key: "varlik/simge.webp" }, error: null }));
  const a = await T.uygulamaSimgesi(sb, CDN);
  check("okuma: simge varsa tam adres", a === "https://medya.example.com/varlik/simge.webp", a);
  check("okuma: yalnız site_settings.app_icon_key istenir", JSON.stringify((sb as unknown as { sorgular: string[] }).sorgular) === JSON.stringify(["site_settings:app_icon_key"]));
}
check("okuma: simge boşsa null", await T.uygulamaSimgesi(sahte(async () => ({ data: { app_icon_key: null }, error: null })), CDN) === null);
check("okuma: satır yoksa null", await T.uygulamaSimgesi(sahte(async () => ({ data: null, error: null })), CDN) === null);
check("okuma: veritabanı hatası gönderimi durdurmaz (null)", await T.uygulamaSimgesi(sahte(async () => ({ data: null, error: { message: "yok" } })), CDN) === null);
check("okuma: istisna gönderimi durdurmaz (null)", await T.uygulamaSimgesi(sahte(async () => { throw new Error("ağ"); }), CDN) === null);

/* ── gövde ── */
const satir: import("./tipler.js").KuyrukSatiri = {
  teslim_id: 1, saglayici: "webpush", jeton: "https://fcm.googleapis.com/fcm/send/x", p256dh: "p", auth_gizli: "a", platform: "web", locale: "tr",
  baslik: "Başlık", govde: null, yol: "/tr/haber/x", gorsel: null, article_id: "h1", gonderi_id: "g1",
};
{
  const g = JSON.parse(T.webPushYuku({ ...satir, ikon: "https://medya.example.com/varlik/simge.png" }, "https://site.example.com/tr/haber/x")) as Record<string, unknown>;
  check("gövde: simge varsa ikon alanında", g.ikon === "https://medya.example.com/varlik/simge.png", g);
  check("gövde: öteki alanlar aynı", g.baslik === "Başlık" && g.govde === "" && g.gorsel === null && g.yol === "https://site.example.com/tr/haber/x" && g.haber === "h1" && g.gonderi === "g1"
    && !("sessiz" in g), g);
}
{
  const g = JSON.parse(T.webPushYuku({ ...satir, ikon: null, ses: false }, "https://site.example.com/")) as Record<string, unknown>;
  check("gövde: simge yoksa ikon alanı hiç yok (sw.js öntanımlıyı kullanır)", !("ikon" in g), g);
  check("gövde: sessiz ayarı korunur", g.sessiz === true, g);
}
check("gövde: ikon yalnız web push satırına (sınırı aşmayan kısa bir adres)", T.webPushYuku({ ...satir, ikon: "https://medya.example.com/varlik/simge.png" }, "https://s.example.com/").length < 400);

console.log(`\n  WEB BİLDİRİMİ SINAVI: ${ok}/${top}`);
if (ok !== top) process.exit(1);

export {};
