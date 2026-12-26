#!/usr/bin/env node
/**
 * Sağlayıcı manifestlerinden panel modüllerini üretir (yama 316 · Faz 6).
 *
 *   saglayicilar/turler/<tip>.json   tür manifesti (alanlar, sırlar, ayarlar, sınama, kartlar)
 *   saglayicilar/dokuman/<kart>.md    kartın kurulum dokümanı
 *
 *   → src/lib/saglayici/turler.gen.ts      manifestler (tipli; derleyici şemayı denetler)
 *   → src/lib/saglayici/dokumanlar.gen.ts  dokümanlar (doküman paneli ayrı yüklenir)
 *
 * Kullanım:  node saglayicilar/uret.mjs            (yaz)
 *            node saglayicilar/uret.mjs --denetle  (üretilmiş dosyalar güncel mi; sınav)
 * Bağımlılık yok. Kurallar bozuksa yazmadan çıkar (1).
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = dirname(fileURLToPath(import.meta.url));
const PANEL = join(KOK, "..");
const CIKTI_TUR = join(PANEL, "src/lib/saglayici/turler.gen.ts");
const CIKTI_DOK = join(PANEL, "src/lib/saglayici/dokumanlar.gen.ts");
/* veritabanı eşitlemesi (y316 SQL üreticisi) birleşmiş manifestleri buradan okur */
const CIKTI_JSON = join(KOK, "turler.gen.json");

const HIZMETLER = ["haber", "piyasa", "ai", "mail", "guvenlik", "altyapi", "icerik"];
const AYAR_TURLERI = ["metin", "url", "sayi", "anahtar", "secim", "kodlar", "model", "sunucu", "eposta", "liste"];
const DOKUMAN_BASLIKLARI = [/^## Ne işe yarar$/m, /^## (Anahtarı|Bilgileri) nereden alırım\??$/m, /^## Sık hatalar$/m];
const hatalar = [];
const hata = (yer, ileti) => hatalar.push(`${yer}: ${ileti}`);

/* ── oku ── */
const turDosyalari = readdirSync(join(KOK, "turler")).filter((d) => d.endsWith(".json")).sort();
const turler = [];

/* ortak şablonlar (ortak.json): hizmete göre manifestlere eklenir; manifestteki aynı adlı alan önce gelir */
let ORTAK = {};
try {
  ORTAK = JSON.parse(readFileSync(join(KOK, "ortak.json"), "utf8")).sablonlar ?? {};
} catch (e) {
  hata("ortak.json", `okunamadı: ${e.message}`);
}
const ORTAK_ADLAR = new Set(Object.values(ORTAK).flatMap((s) => (s.ayarlar ?? []).map((a) => a.ad)));
function ortakEkle(m, yer) {
  const disi = new Set(m.ortak_disi ?? []);
  const ontanim = m.ortak_ontanim ?? {};
  for (const k of [...disi, ...Object.keys(ontanim)]) if (!ORTAK_ADLAR.has(k)) hata(yer, `ortak şablonda ${k} yok`);
  const var_ = new Set((m.ayarlar ?? []).map((a) => a.ad));
  const ek = [];
  for (const [ad, s] of Object.entries(ORTAK)) {
    if (!(s.hizmetler ?? []).includes(m.hizmet)) continue;
    for (const a of s.ayarlar ?? []) {
      if (disi.has(a.ad) || var_.has(a.ad)) continue;
      ek.push({ ...a, ...(a.ad in ontanim ? { ontanim: ontanim[a.ad] } : {}), ortak: ad });
      var_.add(a.ad);
    }
  }
  return { ...m, ayarlar: [...(m.ayarlar ?? []), ...ek] };
}
for (const d of turDosyalari) {
  const yer = `turler/${d}`;
  let m;
  try {
    m = JSON.parse(readFileSync(join(KOK, "turler", d), "utf8"));
  } catch (e) {
    hata(yer, `JSON okunamadı: ${e.message}`);
    continue;
  }
  m = ortakEkle(m, yer);
  if (m.tip !== d.replace(/\.json$/, "")) hata(yer, `tip dosya adıyla aynı olmalı (${m.tip})`);
  if (!/^[a-z][a-z0-9-]{1,29}$/.test(String(m.tip))) hata(yer, "tip küçük harf, rakam, tire (2–30)");
  if (!Number.isInteger(m.surum) || m.surum < 1) hata(yer, "surum 1 ya da büyük tam sayı");
  if (!HIZMETLER.includes(m.hizmet)) hata(yer, `bilinmeyen hizmet ${m.hizmet}`);
  if (!m.baslik || !m.aciklama) hata(yer, "baslik ve aciklama gerekli");
  if (/ortam değişken|\.env\b|[A-Z]{3,}_[A-Z_]{3,}/.test(`${m.aciklama} ${JSON.stringify(m.ayarlar)} ${JSON.stringify(m.sirlar)}`)) {
    hata(yer, "metinde ortam değişkeni anılıyor (yönetim ortamsız: her şey panelden)");
  }
  const adlar = new Set();
  for (const a of m.ayarlar ?? []) {
    const y = `${yer} ayar ${a.ad}`;
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(String(a.ad))) hata(y, "ad küçük harf, rakam, alt çizgi");
    if (adlar.has(a.ad)) hata(y, "aynı ad iki kez");
    adlar.add(a.ad);
    if (!AYAR_TURLERI.includes(a.tur)) hata(y, `bilinmeyen tür ${a.tur}`);
    if (!a.etiket) hata(y, "etiket gerekli");
    if (a.tur === "secim") {
      if (!Array.isArray(a.secenekler) || !a.secenekler.length) hata(y, "seçim alanının seçenekleri yok");
      else if (a.ontanim !== undefined && !a.secenekler.some((s) => s.deger === a.ontanim)) hata(y, "öntanım seçeneklerde yok");
    }
    if (a.tur === "sayi" && a.ontanim !== undefined) {
      if (typeof a.ontanim !== "number") hata(y, "sayı alanının öntanımı sayı olmalı");
      if (a.alt !== undefined && a.ontanim < a.alt) hata(y, "öntanım alttan küçük");
      if (a.ust !== undefined && a.ontanim > a.ust) hata(y, "öntanım üstten büyük");
    }
    if (a.tur === "anahtar" && a.ontanim !== undefined && typeof a.ontanim !== "boolean") hata(y, "anahtar öntanımı true/false");
    /* 31: seçenek kartının alt satırı, bilinen kodların adları (çip) ve "Özel" seçilince önerilen sayı */
    if (a.secenekler !== undefined && a.tur !== "secim" && a.tur !== "kodlar") hata(y, "seçenekler yalnız seçim ve kodlar alanında");
    if (a.tur === "kodlar" && a.secenekler !== undefined) {
      if (!Array.isArray(a.secenekler) || !a.secenekler.length) hata(y, "kod seçenekleri boş");
      else for (const s of a.secenekler) if (!/^\d{1,4}$/.test(String(s.deger)) || !s.etiket) hata(y, "kod seçeneği: deger 1–4 rakam, etiket gerekli");
    }
    for (const s of Array.isArray(a.secenekler) ? a.secenekler : []) {
      if (s.aciklama !== undefined && (typeof s.aciklama !== "string" || !s.aciklama || s.aciklama.length > 60)) hata(y, `seçenek ${s.deger}: açıklama 1–60 karakter`);
    }
    if (a.oneri !== undefined) {
      if (a.tur !== "sayi" || typeof a.oneri !== "number") hata(y, "öneri yalnız sayı alanında ve sayı");
      else if ((a.alt !== undefined && a.oneri < a.alt) || (a.ust !== undefined && a.oneri > a.ust) || a.oneri === 0) hata(y, "öneri sınırların içinde ve 0'dan farklı olmalı");
    }
    if (a.tur === "model" && a.yerTutucu && /[a-z]+-?\d/i.test(a.yerTutucu)) hata(y, "model yer tutucusunda hazır model adı olmasın");
    /* 51: metin alanının biçimi (panel kaydetmeden önce denetler; veritabanı da aynı kuralı uygular) */
    if (a.bicim !== undefined) {
      if (a.tur !== "metin") hata(y, "biçim yalnız metin alanında");
      try { new RegExp(a.bicim); } catch (e) { hata(y, `biçim derlenmiyor: ${e.message}`); }
      if (!a.bicimIletisi) hata(y, "biçim varsa biçim iletisi de gerekli");
    }
  }
  const sirAdlari = new Set();
  for (const s of m.sirlar ?? []) {
    const y = `${yer} sır ${s.ad}`;
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(String(s.ad))) hata(y, "ad küçük harf, rakam, alt çizgi");
    if (sirAdlari.has(s.ad) || adlar.has(s.ad)) hata(y, "ad ayarla ya da başka sırla çakışıyor");
    sirAdlari.add(s.ad);
    if (s.bicim !== undefined) {
      try { new RegExp(s.bicim, s.bicimBayrak ?? ""); } catch (e) { hata(y, `biçim derlenmiyor: ${e.message}`); }
    }
  }
  for (const t of m.temel ?? []) if (!adlar.has(t)) hata(`${yer} temel`, `bilinmeyen ayar ${t}`);
  for (const b of m.birlikte ?? []) {
    if (!Array.isArray(b.alanlar) || b.alanlar.length < 2 || !b.ileti) hata(`${yer} birlikte`, "en az iki alan ve ileti gerekli");
    for (const a of b.alanlar ?? []) if (!adlar.has(a) && !sirAdlari.has(a)) hata(`${yer} birlikte`, `bilinmeyen alan ${a}`);
    for (const a of b.alanlar ?? []) if (adlar.has(a) && !(m.ayarlar ?? []).find((x) => x.ad === a)?.baglanti) hata(`${yer} birlikte`, `${a} bağlantı adımında değil`);
  }
  if (m.sina) {
    if (!Array.isArray(m.sina.adimlar) || !m.sina.adimlar.length) hata(`${yer} sina`, "adımlar gerekli");
    if (m.sina.zaman_asimi_sn !== undefined && !(m.sina.zaman_asimi_sn >= 5 && m.sina.zaman_asimi_sn <= 120)) hata(`${yer} sina`, "zaman aşımı 5–120 sn");
  }
  if (!Array.isArray(m.kartlar) || !m.kartlar.length) hata(yer, "en az bir kart gerekli");
  turler.push(m);
}

/* ── kartlar ve dokümanlar ── */
const kartAnahtarlari = new Set();
const siralar = new Set();
const dokumanlar = {};
for (const m of turler) {
  for (const k of m.kartlar ?? []) {
    const y = `turler/${m.tip}.json kart ${k.anahtar}`;
    if (!/^[a-z][a-z0-9-]{1,39}$/.test(String(k.anahtar))) hata(y, "anahtar küçük harf, rakam, tire");
    if (kartAnahtarlari.has(k.anahtar)) hata(y, "aynı kart anahtarı iki kez");
    kartAnahtarlari.add(k.anahtar);
    if (!Number.isInteger(k.sira) || siralar.has(k.sira)) hata(y, "sıra benzersiz tam sayı olmalı");
    siralar.add(k.sira);
    if (!/^#[0-9A-Fa-f]{6}$/.test(String(k.renk))) hata(y, "renk #RRGGBB");
    if (k.logo && !/^\/assets\/logos\/[a-z0-9._-]+$/.test(k.logo)) hata(y, "logo /assets/logos/… olmalı");
    if (k.logo && !existsSync(join(PANEL, "public", k.logo))) hata(y, `logo dosyası yok: public${k.logo}`);
    if (k.onayar && "model" in k.onayar) hata(y, "hazır model adı olmasın (sınamada hesabın modellerinden seçilir)");
    const dosya = join(KOK, "dokuman", `${k.anahtar}.md`);
    if (!existsSync(dosya)) {
      hata(y, `doküman yok: saglayicilar/dokuman/${k.anahtar}.md`);
      continue;
    }
    const md = readFileSync(dosya, "utf8").replace(/\r\n/g, "\n").trim() + "\n";
    for (const b of DOKUMAN_BASLIKLARI) if (!b.test(md)) hata(`dokuman/${k.anahtar}.md`, `başlık eksik: ${b.source}`);
    for (const l of md.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (!/^https:\/\/[A-Za-z0-9.-]+(\/[^\s]*)?$/.test(l[1])) hata(`dokuman/${k.anahtar}.md`, `bağlantı https:// olmalı: ${l[1]}`);
    }
    if (/<[a-z!/]/i.test(md.replace(/`[^`]*`/g, ""))) hata(`dokuman/${k.anahtar}.md`, "HTML etiketi olmasın (düz Markdown)");
    if (/ortam değişken|\.env\b/.test(md)) hata(`dokuman/${k.anahtar}.md`, "ortam değişkeni anılıyor");
    dokumanlar[k.anahtar] = md;
  }
}
for (const d of readdirSync(join(KOK, "dokuman")).filter((x) => x.endsWith(".md"))) {
  if (!kartAnahtarlari.has(d.replace(/\.md$/, ""))) hata(`dokuman/${d}`, "hiçbir karta bağlı değil");
}

if (hatalar.length) {
  console.error("sağlayıcı manifestleri hatalı:\n  " + hatalar.join("\n  "));
  process.exit(1);
}

/* ── üret ── */
const BASLIK = "/* ÜRETİLDİ: saglayicilar/uret.mjs (kaynak saglayicilar/). Elle değiştirme: npm run saglayici */\n";
const tipler = turler.map((m) => m.tip);
const turMetni = BASLIK +
  `import type { TurManifesti } from "./manifest";\n\n` +
  `export const TUR_KODLARI = ${JSON.stringify(tipler)} as const;\n\n` +
  `export type SaglayiciTipKodu = (typeof TUR_KODLARI)[number];\n\n` +
  `export const TUR_MANIFESTLERI: readonly TurManifesti[] = ${JSON.stringify(turler, null, 2)};\n`;
const dokMetni = BASLIK + `\nexport const DOKUMANLAR: Readonly<Record<string, string>> = ${JSON.stringify(dokumanlar, null, 2)};\n`;
const jsonMetni = JSON.stringify({ uyari: "ÜRETİLDİ: saglayicilar/uret.mjs — elle değiştirme", turler, dokumanlar }, null, 1) + "\n";

if (process.argv.includes("--denetle")) {
  const eski = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
  const fark = [[CIKTI_TUR, turMetni], [CIKTI_DOK, dokMetni], [CIKTI_JSON, jsonMetni]].filter(([f, t]) => eski(f) !== t).map(([f]) => f);
  if (fark.length) {
    console.error("üretilmiş dosya güncel değil (npm run saglayici):\n  " + fark.join("\n  "));
    process.exit(1);
  }
  console.log(`sağlayıcı manifestleri: ${turler.length} tür, ${kartAnahtarlari.size} kart, güncel`);
} else {
  writeFileSync(CIKTI_TUR, turMetni);
  writeFileSync(CIKTI_DOK, dokMetni);
  writeFileSync(CIKTI_JSON, jsonMetni);
  console.log(`sağlayıcı manifestleri: ${turler.length} tür, ${kartAnahtarlari.size} kart yazıldı`);
}
