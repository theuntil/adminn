/* ══════════════════════════════════════════════════════════════
   PANEL RENGİ VE TEMASI (yama 341 · Tur 61) — saf işlevler (tarayıcı ve sınav).

   Her ekip üyesi panelin rengini seçer: Yeşil (kurumun öntanımlı Wise yeşili), Siyah/Beyaz, Pembe, Turuncu, Sarı,
   Mavi, Kırmızı ya da özel bir renk (#rrggbb); ayrıca açık/koyu tema. Seçim hesaba kayıtlı (panel_tercihleri),
   her girişte ve her cihazda aynı; renk seçmeyen kurumun varsayılanını görür (panel_gorunum_ayari).

   Renk, panelin bütün yüzeyine CSS değişkenleriyle (--kb-*) iner: biçimler `var(--kb-ana, #163300)` biçiminde yazılı
   (yedek değer öntanımlı yeşil; değişken yoksa görünüm değişmez). Burada yalnız değişkenlerin değerleri üretilir:
     ana        koyu mürekkep (başlık, koyu düğme, seçili sekme)      vurgu       parlak düğme zemini (Wise lime)
     vurgu-metin  vurgu zeminindeki yazı                           vurgu-yazi  koyu (ana) zemindeki vurgu renkli yazı
     yumusak / orta / acik / sec   vurgudan açık tonlar              notr*       tona hafif çekilmiş gri yüzeyler
     seri       grafiklerde birincil seri (beyaz üstünde ≥ 3:1)         olcek-1…5   sıralı ölçek (harita, yoğunluk; açıktan koyuya)
   Anlamı olan renkler (başarılı/uyarı/hata; temel.css › --kb-basari*) temadan bağımsızdır: kırmızı ya da sarı seçilince
   "Yayında" rozeti hata ya da uyarıyla karışmasın.
   Siyah/Beyaz'da düğmeler siyah, yazısı beyaz (koyu temada beyaz düğme, siyah yazı). Özel renkte koyu mürekkep aynı
   renk tonundan türetilir; yazı/zemin karşıtlığı WCAG 4,5:1'in altına düşmez (düşecekse beyaz ya da siyaha geçer).

   Koyu tema: kabuğun süzgeci (HaberAdmin › applyTheme). Vurgu zeminli öğeler süzgeçten geri çevrilir (parlak kalır);
   vurgu koyuysa (Siyah/Beyaz, koyu özel renk) geri çevrilmez: koyu temada açık düğme olur.
   ══════════════════════════════════════════════════════════════ */

export type HazirRenk = "yesil" | "siyahbeyaz" | "pembe" | "turuncu" | "sari" | "mavi" | "kirmizi";
export type PanelTema = "acik" | "koyu";

export const HAZIR_RENKLER: ReadonlyArray<{ kod: HazirRenk; ad: string; ana: string; vurgu: string }> = [
  { kod: "yesil", ad: "Yeşil", ana: "#163300", vurgu: "#9FE870" },
  { kod: "siyahbeyaz", ad: "Siyah/Beyaz", ana: "#0E0F0C", vurgu: "#0E0F0C" },
  { kod: "pembe", ad: "Pembe", ana: "#4A0E2E", vurgu: "#FF94C8" },
  { kod: "turuncu", ad: "Turuncu", ana: "#4A1F00", vurgu: "#FFB067" },
  { kod: "sari", ad: "Sarı", ana: "#3A3000", vurgu: "#FFE14D" },
  { kod: "mavi", ad: "Mavi", ana: "#0B2B4F", vurgu: "#8CC8FF" },
  { kod: "kirmizi", ad: "Kırmızı", ana: "#4D0B0E", vurgu: "#FF7B74" },
];

export const OZEL_ONTANIM = "#7C5CFF";

/** Veritabanıyla aynı kural (kb_panel_renk_gecerli): hazır renk kodu ya da küçük harfli #rrggbb; null = varsayılan */
export function renkGecerli(x: unknown): x is string | null {
  if (x === null) return true;
  return typeof x === "string" && (HAZIR_RENKLER.some((r) => r.kod === x) || /^#[0-9a-f]{6}$/.test(x));
}

/** Kullanıcının yazdığı/seçtiği renk → kayıt biçimi (hazır kod ya da küçük harfli #rrggbb); geçersizse null */
export function renkNormalle(x: unknown): string | null {
  if (typeof x !== "string") return null;
  const t = x.trim().toLowerCase();
  if (HAZIR_RENKLER.some((r) => r.kod === t)) return t;
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/.exec(t);
  if (!m) return null;
  const h = m[1]!.length === 3 ? m[1]!.split("").map((c) => c + c).join("") : m[1]!;
  return `#${h}`;
}

export function temaGecerli(x: unknown): x is PanelTema { return x === "acik" || x === "koyu"; }

/* ── renk bilimi: sRGB ↔ OKLab/OKLCH, WCAG karşıtlığı ── */

type Rgb = [number, number, number];
const kenet = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function hexRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function rgbHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((x) => Math.round(kenet(x, 0, 255)).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}
const dogrusal = (c: number) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const gama = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055) * 255;

function oklab(rgb: Rgb): [number, number, number] {
  const [r, g, b] = rgb.map(dogrusal) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function oklabDogrusal(L: number, a: number, b: number): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export function oklch(hex: string): { L: number; C: number; h: number } {
  const [L, a, b] = oklab(hexRgb(hex));
  return { L, C: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}
/** OKLCH → hex; sRGB dışındaysa ton ve açıklık korunup doygunluk düşürülür */
export function oklchHex(L: number, C: number, h: number): string {
  const r = (h * Math.PI) / 180;
  let c = Math.max(0, C);
  for (let i = 0; i < 40; i++) {
    const d = oklabDogrusal(kenet(L), c * Math.cos(r), c * Math.sin(r));
    if (d.every((x) => x >= -0.0005 && x <= 1.0005) || c < 0.0005) return rgbHex(d.map((x) => gama(kenet(x))) as Rgb);
    c *= 0.9;
  }
  return rgbHex(oklabDogrusal(kenet(L), 0, 0).map((x) => gama(kenet(x))) as Rgb);
}
/** İki rengi OKLab'da karıştır: t = a'nın payı (0..1) */
export function karistir(a: string, b: string, t: number): string {
  const x = oklab(hexRgb(a)), y = oklab(hexRgb(b));
  const k = (i: number) => x[i]! * t + y[i]! * (1 - t);
  return rgbHex(oklabDogrusal(k(0), k(1), k(2)).map((v) => gama(kenet(v))) as Rgb);
}
export function parlaklik(hex: string): number {
  const [r, g, b] = hexRgb(hex).map(dogrusal) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG karşıtlık oranı (1..21) */
export function karsitlik(a: string, b: string): number {
  const x = parlaklik(a), y = parlaklik(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/* ── jetonlar ── */

export const JETON_ADLARI = [
  "--kb-ana", "--kb-ana-rgb", "--kb-ana-hover", "--kb-ana-koyu",
  "--kb-vurgu", "--kb-vurgu-rgb", "--kb-vurgu-hover", "--kb-vurgu-metin", "--kb-vurgu-yazi",
  "--kb-yumusak", "--kb-yumusak-rgb", "--kb-orta", "--kb-acik", "--kb-sec",
  "--kb-notr", "--kb-notr-acik", "--kb-notr-koyu",
  "--kb-seri", "--kb-olcek-1", "--kb-olcek-2", "--kb-olcek-3", "--kb-olcek-4", "--kb-olcek-5",
] as const;
export type JetonAdi = (typeof JETON_ADLARI)[number];
export type Jetonlar = Record<JetonAdi, string>;

const rgbMetni = (hex: string) => hexRgb(hex).join(",");
const BEYAZ = "#FFFFFF", SIYAH = "#0E0F0C";

/** Öntanımlı yeşil: bugünkü panelin birebir renkleri (biçimlerdeki yedek değerlerle aynı) */
const YESIL: Jetonlar = {
  "--kb-ana": "#163300", "--kb-ana-rgb": "22,51,0", "--kb-ana-hover": "#2F5711", "--kb-ana-koyu": "#0D1F00",
  "--kb-vurgu": "#9FE870", "--kb-vurgu-rgb": "159,232,112", "--kb-vurgu-hover": "#80E142", "--kb-vurgu-metin": "#163300", "--kb-vurgu-yazi": "#9FE870",
  "--kb-yumusak": "#E2F6D5", "--kb-yumusak-rgb": "226,246,213", "--kb-orta": "#C5EDAB", "--kb-acik": "#F6FBF1", "--kb-sec": "#F1F8EB",
  "--kb-notr": "#EDF0EA", "--kb-notr-acik": "#F6F7F4", "--kb-notr-koyu": "#E2E7DD",
  "--kb-seri": "#2F7D12", "--kb-olcek-1": "#DCEFD0", "--kb-olcek-2": "#B9E39B", "--kb-olcek-3": "#8FD45F", "--kb-olcek-4": "#4E9A22", "--kb-olcek-5": "#163300",
};

const SIYAHBEYAZ: Jetonlar = {
  "--kb-ana": SIYAH, "--kb-ana-rgb": rgbMetni(SIYAH), "--kb-ana-hover": "#2C2E2A", "--kb-ana-koyu": "#000000",
  "--kb-vurgu": SIYAH, "--kb-vurgu-rgb": rgbMetni(SIYAH), "--kb-vurgu-hover": "#2C2E2A", "--kb-vurgu-metin": BEYAZ, "--kb-vurgu-yazi": BEYAZ,
  "--kb-yumusak": "#ECECEA", "--kb-yumusak-rgb": "236,236,234", "--kb-orta": "#D4D5D2", "--kb-acik": "#F7F7F6", "--kb-sec": "#F1F1F0",
  "--kb-notr": "#EEEEEC", "--kb-notr-acik": "#F6F6F5", "--kb-notr-koyu": "#E3E3E1",
  "--kb-seri": "#2C2E2A", "--kb-olcek-1": "#E9E9E7", "--kb-olcek-2": "#C8C9C5", "--kb-olcek-3": "#9B9C98", "--kb-olcek-4": "#5B5C58", "--kb-olcek-5": SIYAH,
};

/** Koyu mürekkep + parlak vurgudan bütün jetonlar (hazır renkler ve özel renk) */
function turet(ana: string, vurgu: string): Jetonlar {
  const v = oklch(vurgu), a = oklch(ana);
  /* vurgu zeminindeki yazı: koyu mürekkep yetiyorsa o; yetmiyorsa beyaz (4,5:1) ya da saf siyah (orta tonlarda) */
  const metin = karsitlik(ana, vurgu) >= 4.5 ? ana : karsitlik(BEYAZ, vurgu) >= 4.5 ? BEYAZ
    : karsitlik(BEYAZ, vurgu) > karsitlik("#000000", vurgu) ? BEYAZ : "#000000";
  const vurguKoyu = metin === BEYAZ;
  /* koyu zemindeki vurgu yazısı: yetmezse aynı tonun açığı */
  const yazi = karsitlik(vurgu, ana) >= 4.5 ? vurgu : oklchHex(0.88, Math.min(v.C, 0.12), v.h);
  const hover = vurguKoyu ? oklchHex(Math.max(v.L + 0.08, 0.27), v.C, v.h) : oklchHex(v.L - 0.055, v.C * 1.08, v.h);
  const ton = v.C < 0.02 ? 0 : 1;
  const yumusak = karistir(vurgu, BEYAZ, vurguKoyu ? 0.1 : 0.3);
  /* sıralı ölçek: açıktan koyu mürekkebe aynı tonda (harita ve yoğunluk); birincil seri beyaz üstünde okunur koyuluk */
  const C = Math.max(v.C, 0.02) * ton;
  return {
    "--kb-ana": ana, "--kb-ana-rgb": rgbMetni(ana), "--kb-ana-hover": oklchHex(a.L + 0.07, a.C, a.h), "--kb-ana-koyu": oklchHex(Math.max(0.12, a.L - 0.05), a.C, a.h),
    "--kb-vurgu": vurgu, "--kb-vurgu-rgb": rgbMetni(vurgu), "--kb-vurgu-hover": hover, "--kb-vurgu-metin": metin, "--kb-vurgu-yazi": yazi,
    "--kb-yumusak": yumusak, "--kb-yumusak-rgb": rgbMetni(yumusak), "--kb-orta": karistir(vurgu, BEYAZ, vurguKoyu ? 0.24 : 0.6),
    "--kb-acik": karistir(vurgu, BEYAZ, vurguKoyu ? 0.03 : 0.08), "--kb-sec": karistir(vurgu, BEYAZ, vurguKoyu ? 0.05 : 0.13),
    "--kb-notr": oklchHex(0.95, 0.009 * ton, v.h), "--kb-notr-acik": oklchHex(0.974, 0.006 * ton, v.h), "--kb-notr-koyu": oklchHex(0.918, 0.011 * ton, v.h),
    "--kb-seri": oklchHex(0.42, Math.min(Math.max(C * 0.85, a.C), 0.15), v.h),
    "--kb-olcek-1": oklchHex(0.94, C * 0.3, v.h), "--kb-olcek-2": oklchHex(0.86, C * 0.62, v.h), "--kb-olcek-3": oklchHex(0.75, C * 0.95, v.h),
    "--kb-olcek-4": oklchHex(Math.max(0.3, (0.75 + a.L) / 2 - 0.04), Math.max(a.C, C * 0.8), v.h), "--kb-olcek-5": ana,
  };
}

/** Özel renk (vurgu) için koyu mürekkep: aynı ton, okunaklı koyuluk (beyaz üstünde ≥ 7:1) */
export function ozelAna(vurgu: string): string {
  const v = oklch(vurgu);
  const C = v.C < 0.02 ? 0.004 : Math.min(Math.max(v.C * 0.55, 0.03), 0.1);
  let L = 0.29;
  let ana = oklchHex(L, C, v.h);
  while (karsitlik(ana, BEYAZ) < 7 && L > 0.12) { L -= 0.02; ana = oklchHex(L, C, v.h); }
  return ana;
}

const ONBELLEK = new Map<string, Jetonlar>();

/** Renk (hazır kod, #rrggbb ya da null/geçersiz → yeşil) → bütün CSS değişkenleri */
export function jetonlar(renk: string | null | undefined): Jetonlar {
  const k = renkNormalle(renk ?? "") ?? "yesil";
  const o = ONBELLEK.get(k);
  if (o) return o;
  let j: Jetonlar;
  if (k === "yesil") j = YESIL;
  else if (k === "siyahbeyaz") j = SIYAHBEYAZ;
  else {
    const h = HAZIR_RENKLER.find((r) => r.kod === k);
    let vurgu = h ? h.vurgu : k.toUpperCase();
    /* beyaza çok yakın özel renk: düğmeler beyaz yüzeyde kaybolmasın (açık gri tonuna çekilir) */
    if (!h && karsitlik(vurgu, BEYAZ) < 1.3) { const o = oklch(vurgu); vurgu = oklchHex(Math.min(o.L, 0.88), o.C, o.h); }
    j = turet(h ? h.ana : ozelAna(vurgu), vurgu);
  }
  ONBELLEK.set(k, j);
  return j;
}

/** Vurgu zemini koyu mu (yazısı beyaz): koyu temada vurgu öğeleri süzgeçten geri çevrilmez; CSS güvenlik ağı açılır */
export function vurguKoyuMu(j: Jetonlar): boolean { return j["--kb-vurgu-metin"].toUpperCase() === BEYAZ; }

/** Seçicide gösterilecek iki renk (koyu mürekkep, vurgu) */
export function renkOnizleme(renk: string | null | undefined): { ana: string; vurgu: string; metin: string } {
  const j = jetonlar(renk);
  return { ana: j["--kb-ana"], vurgu: j["--kb-vurgu"], metin: j["--kb-vurgu-metin"] };
}

/** "rgb(r, g, b)" — getComputedStyle ile karşılaştırma (koyu temada vurgu öğelerini bulmak) */
export function hesaplananRgb(hex: string): string {
  const [r, g, b] = hexRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

/* ── cihaz önbelleği (ilk boyamada renk sıçramasın) ── */

export const ONBELLEK_ANAHTARI = "kb_panel_gorunum";

/**
 * Cihaz önbelleği. s: biçim sürümü (Tur 62: 2 — yeni jetonlar; eski kayıt yok sayılır, oturum açılınca yenisi yazılır).
 * k: kişinin kendi seçtiği renk mi. Kişisel değilse (kurumun varsayılanı, çıkış sonrası) ilk boyamada sunucunun verdiği
 * güncel kurum rengi kullanılır: varsayılan sonradan değişse de giriş ekranı eski rengi göstermez.
 */
export interface GorunumOnbellegi { s: 2; renk: string; tema: PanelTema; j: Jetonlar; koyu: boolean; k: boolean }

export function onbellekYap(renk: string | null | undefined, tema: PanelTema, kisisel = false): GorunumOnbellegi {
  const j = jetonlar(renk);
  return { s: 2, renk: renkNormalle(renk ?? "") ?? "yesil", tema, j, koyu: vurguKoyuMu(j), k: kisisel };
}

/** Önbellek doğrulaması (bozuk/eski kayıt yok sayılır): yalnız bilinen adlar, yalnız renk/sayı değerleri */
export function onbellekOku(ham: string | null): GorunumOnbellegi | null {
  if (!ham) return null;
  try {
    const o = JSON.parse(ham) as Partial<GorunumOnbellegi>;
    if (!o || o.s !== 2 || !temaGecerli(o.tema) || typeof o.renk !== "string" || !o.j || typeof o.j !== "object") return null;
    for (const ad of JETON_ADLARI) {
      const d = (o.j as Record<string, unknown>)[ad];
      if (typeof d !== "string" || !/^(#[0-9A-Fa-f]{6}|\d{1,3},\d{1,3},\d{1,3})$/.test(d)) return null;
    }
    return { s: 2, renk: o.renk, tema: o.tema, j: o.j as Jetonlar, koyu: o.koyu === true, k: o.k === true };
  } catch {
    return null;
  }
}

/**
 * <head> içindeki ilk betik (nonce'lu): renk ve tema ilk boyamadan önce uygulanır (sıçrama yok). Sıra: cihazda kişinin
 * kendi rengi → sunucunun verdiği güncel kurum rengi (yeni cihazda, çıkıştan sonra, davet ve kurulum ekranlarında) →
 * kişisel olmayan önbellek. Tema yalnız cihazdan (koyu seçildiyse süzgeç). Doğrulama burada da var: önbellek elle bozulsa
 * da yalnız renk değerleri yazılır. Kabuk açılınca hesabın kaydı uygulanır ve önbellek tazelenir (gorunumuYukle).
 */
const BETIKLER = new Map<string, string>();
export function gorunumBetigi(kurumRengi?: string | null): string {
  const kod = renkNormalle(kurumRengi ?? "");
  const anahtar = kod ?? "";
  const hazir = BETIKLER.get(anahtar);
  if (hazir) return hazir;
  const kurum = kod ? (() => { const j = jetonlar(kod); return { s: 2, renk: kod, j, koyu: vurguKoyuMu(j) }; })() : null;
  const betik = `(function(){try{var d=document.documentElement,a=${JSON.stringify(JETON_ADLARI)},`
    + `r=/^(#[0-9A-Fa-f]{6}|\\d{1,3},\\d{1,3},\\d{1,3})$/,o=null,i,v;`
    + `try{o=JSON.parse(localStorage.getItem(${JSON.stringify(ONBELLEK_ANAHTARI)})||"null");}catch(e){o=null;}`
    + `var g=function(x){if(!x||x.s!==2||!x.j)return false;for(i=0;i<a.length;i++){v=x.j[a[i]];if(typeof v!=="string"||!r.test(v))return false;}return true;};`
    + `var c=g(o)?o:null,K=${JSON.stringify(kurum).replace(/</g, "\u003c")},s=c&&c.k===true?c:(g(K)?K:c);`
    + `if(s){for(i=0;i<a.length;i++)d.style.setProperty(a[i],s.j[a[i]]);d.setAttribute("data-kb-renk",String(s.renk).replace(/[^a-z0-9#]/g,""));`
    + `d.setAttribute("data-kb-vurgu-koyu",s.koyu===true?"1":"0");}`
    + `if(c&&c.tema==="koyu"){d.style.background="#ECEAEE";d.style.filter="invert(.925) hue-rotate(180deg)";}}catch(e){}})();`;
  BETIKLER.set(anahtar, betik);
  return betik;
}

/** Değişkenleri belgeye uygula (tarayıcı) */
export function jetonlariUygula(renk: string | null | undefined): Jetonlar {
  const j = jetonlar(renk);
  if (typeof document === "undefined") return j;
  const d = document.documentElement;
  for (const ad of JETON_ADLARI) d.style.setProperty(ad, j[ad]);
  d.setAttribute("data-kb-renk", renkNormalle(renk ?? "") ?? "yesil");
  d.setAttribute("data-kb-vurgu-koyu", vurguKoyuMu(j) ? "1" : "0");
  return j;
}
