/* yama 314: site dili çevirmeni — doğrulama, bölme, istem ve uçtan uca bir iş (sahte veritabanı ve model) */
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = "https://x.r2.cloudflarestorage.com";
process.env.S3_BUCKET = "haber-medya";
process.env.S3_ACCESS_KEY_ID = "ak";
process.env.S3_SECRET_ACCESS_KEY = "sk";
process.env.LOG_LEVEL = "error";

const { ceviriUygun, cagrilaraBol, dilCeviriIstemi, degiskenler, DilCevirmeni, yanitiEsle, tokenTahmini } = await import("./dil-cevirmen.js");
type Metin = { anahtar: string; metin: string; grup: string };

let ok = 0, hata = 0;
const es = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error("BAŞARISIZ:", ad, JSON.stringify(a), "≠", JSON.stringify(b)); }
};

/* doğrulama */
es("değişkenler", degiskenler("{{marka}} {ad} {ad}"), ["{ad}", "{ad}", "{{marka}}"]);
es("uygun", ceviriUygun("Merhaba {ad}", "Bonjour {ad}"), true);
es("değişken eksik", ceviriUygun("Merhaba {ad}", "Bonjour"), false);
es("çift parantez tek olmuş", ceviriUygun("{{marka}} ailesi", "famille {marka}"), false);
es("HTML korunmalı", ceviriUygun("<b>Kalın</b> yazı", "texte gras"), false);
es("HTML korundu", ceviriUygun("<p>Bir <a href=\"x\">bağ</a></p>", "<p>Un <a href=\"x\">lien</a></p>"), true);
es("boş", ceviriUygun("x", "  "), false);
es("yazı değil", ceviriUygun("x", 5), false);

/* bölme: uzun metin kendi çağrısında */
const uzun = { anahtar: "sablon.welcome.govde", metin: "x".repeat(4999), grup: "sablon" };
const kisa = (i: number) => ({ anahtar: `nav.k${i}`, metin: "kısa", grup: "site" });
es("bölme", cagrilaraBol([kisa(1), kisa(2), uzun, kisa(3)], 5000, 30).map((g) => g.length), [2, 1, 1]);
es("adet sınırı", cagrilaraBol(Array.from({ length: 65 }, (_, i) => kisa(i)), 5000, 30).map((g) => g.length), [30, 30, 5]);

/* istem */
const is = { id: 7, dil: "fa", kapsam: "eksik", toplam: 4, yapilan: 0, ad: "فارسی", ad_tr: "Farsça", etiket: "fa-IR", yon: "rtl" };
const i = dilCeviriIstemi(is, [kisa(1)]);
es("istem hedef dil", /Farsça \(فارسی\) — dil kodu fa, fa-IR, sağdan sola/.test(i.sistem), true);
es("istem girdisi (sıra numarası)", JSON.parse(i.kullanici), { "1": "kısa" });
es("yanıt eşleme", yanitiEsle([kisa(1), kisa(2)], { "1": "a", "2": "b" }), { "nav.k1": "a", "nav.k2": "b" });

/* uçtan uca: dört metin — biri uygun, biri değişkeni bozuk, biri eksik, biri HTML'li uygun */
const parca: Metin[] = [
  { anahtar: "nav.home", metin: "Ana sayfa", grup: "site" },
  { anahtar: "posta.merhaba", metin: "Merhaba {ad}", grup: "posta" },
  { anahtar: "nav.search", metin: "Ara", grup: "site" },
  { anahtar: "sablon.welcome.govde", metin: "<p>Hoş geldin {{ad}}</p>", grup: "sablon" },
];
const cagrilar: { ad: string; args: Record<string, unknown> }[] = [];
let parcaVerildi = false;
const sb = {
  rpc: async (ad: string, args: Record<string, unknown> = {}) => {
    cagrilar.push({ ad, args });
    if (ad === "kb_dil_isi_al") return { data: cagrilar.filter((c) => c.ad === ad).length === 1 ? is : null, error: null };
    if (ad === "kb_dil_is_parcasi") { const d = parcaVerildi ? [] : parca; parcaVerildi = true; return { data: d, error: null }; }
    if (ad === "kb_dil_ceviri_yaz") return { data: Object.keys(args.p_metinler as object).length, error: null };
    if (ad === "kb_dil_is_bitir") return { data: null, error: null };
    return { data: null, error: { message: `bilinmeyen ${ad}` } };
  },
};
const ayar = { is_enabled: true, temperature: 0.7, max_output_tokens: 1000, request_timeout_sec: 30 };
const db = {
  settings: async () => ayar,
  modelPrice: async () => null,
  budgetCheck: async () => ({ izin: true, sebep: "", harcanan: 0, butce: 1 }),
  cagriKaydet: async () => undefined,
};
let istek: { sistem: string; temperature: number; maxTokens: number } | null = null;
const zincir = {
  durum: () => ({ calisabilir: true, ileti: "" }),
  jsonCagri: async (_adim: string, _s: unknown, t: { sistem: string; temperature: number; maxTokens: number }) => {
    istek = t;
    /* sıra: 1 nav.home, 2 posta.merhaba, 3 nav.search (yanıtta yok), 4 sablon */
    return { data: { "1": "خانه", "2": "سلام", "4": "<p>خوش آمدی {{ad}}</p>" } };
  },
};
const c = new DilCevirmeni(sb as never, db as never, zincir as never);
es("iş yapıldı", await c.birTur(), true);
const yaz = cagrilar.find((x) => x.ad === "kb_dil_ceviri_yaz");
es("yazılan", yaz?.args.p_metinler, { "nav.home": "خانه", "sablon.welcome.govde": "<p>خوش آمدی {{ad}}</p>" });
es("atlanan", yaz?.args.p_atlanan, ["posta.merhaba", "nav.search"]);
es("iş bitti (hatasız)", cagrilar.find((x) => x.ad === "kb_dil_is_bitir")?.args, { p_is: 7, p_hata: null });
es("sayaçlar", [c.cevrilen, c.atlanan, c.hatali], [2, 2, 0]);
es("istem sıcaklığı ve uzunluğu", istek && [(istek as { temperature: number }).temperature, (istek as { maxTokens: number }).maxTokens], [0.3, 2048]);
es("tek istek", cagrilar.filter((x) => x.ad === "kb_dil_ceviri_yaz").length, 1);
es("iş yokken", await c.birTur(), false);

/* yapay zekâ kapalıyken iş hatayla biter (bekletilmez) */
cagrilar.length = 0; parcaVerildi = false; ayar.is_enabled = false;
const c2 = new DilCevirmeni(sb as never, db as never, zincir as never);
await c2.birTur();
es("kapalı: iş hatayla bitti", /kapalı/.test(String(cagrilar.find((x) => x.ad === "kb_dil_is_bitir")?.args.p_hata)), true);

/* 36: büyük grup tek istekte; yanıt kesik gelirse ikiye bölünüp yeniden denenir, hepsi yazılır */
{
  const cok: Metin[] = Array.from({ length: 60 }, (_, n) => ({ anahtar: `site.k${n}`, metin: `Metin ${n}`, grup: "site" }));
  es("60 metin tek grupta", cagrilaraBol(cok).length, 1);
  es("token tahmini sınırlı", tokenTahmini(Array.from({ length: 3000 }, (_, n) => ({ anahtar: `a${n}`, metin: "x".repeat(40), grup: "site" }))), 16000);
  const c3cagri: Record<string, unknown>[] = [];
  let ver = false;
  const sb3 = {
    rpc: async (ad: string, args: Record<string, unknown> = {}) => {
      if (ad === "kb_dil_isi_al") { const d = c3cagri.length === 0 && !ver ? is : null; return { data: d, error: null }; }
      if (ad === "kb_dil_is_parcasi") { const d = ver ? [] : cok; ver = true; return { data: d, error: null }; }
      if (ad === "kb_dil_ceviri_yaz") { c3cagri.push(args); return { data: Object.keys(args.p_metinler as object).length, error: null }; }
      return { data: null, error: null };
    },
  };
  let istekSayisi = 0;
  const z3 = {
    durum: () => ({ calisabilir: true, ileti: "" }),
    jsonCagri: async (_a: string, _s: unknown, t: { kullanici: string }) => {
      istekSayisi++;
      const girdi = JSON.parse(t.kullanici) as Record<string, string>;
      const n = Object.keys(girdi).length;
      if (n > 30) return { data: { "1": "ilk" } };          // kesik yanıt → böl
      return { data: Object.fromEntries(Object.entries(girdi).map(([k, v]) => [k, `${v} (fa)`])) };
    },
  };
  ayar.is_enabled = true;
  const c3 = new DilCevirmeni(sb3 as never, db as never, z3 as never);
  await c3.birTur();
  es("kesik yanıt bölündü (1 + 2 istek)", istekSayisi, 3);
  es("hepsi yazıldı", c3.cevrilen, 60);
  es("atlanan yok", c3.atlanan, 0);
}

/* haber çevirisi: şema hedef dillerden (sabit en/ru/ar örneği yok) */
const { ceviriSemasi, ceviriSistemi, BICIM_KURALI } = await import("./processor.js");
es("şema", JSON.parse(ceviriSemasi(["fr", "fa"])), { fr: { baslik: "", ozet: "", icerik: "" }, fa: { baslik: "", ozet: "", icerik: "" } });
es("şablonda {{sema}} varsa şema eklenmez (58: biçim kuralı her zaman)", ceviriSistemi({ sistem: "S", sablon: "x {{sema}}" }, "S", "{}"), "S\n\n" + BICIM_KURALI);
es("biçim kuralı yer tutucuyu korur", /\[\[görsel 1\]\]/.test(BICIM_KURALI) && /## ara başlık/.test(BICIM_KURALI), true);
es("yoksa sisteme eklenir", /Yanıtı şu JSON şemasında ver[\s\S]*\{"fr"/.test(ceviriSistemi({ sistem: "S", sablon: "x" }, "S", ceviriSemasi(["fr"]))), true);

console.log(`\nsite dili çevirmeni: ${ok} ok, ${hata} hata\n`);
if (hata > 0) process.exit(1);
export {};
