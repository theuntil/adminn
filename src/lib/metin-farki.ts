/**
 * Metin farkı (64) — yazarın bekleyen değişikliğinde eski ve yeni metni kelime kelime karşılaştırır.
 *
 * İki aşama: önce paragraflar hizalanır (en uzun ortak alt dizi), değişen paragraf çiftleri kelime
 * düzeyinde karşılaştırılır. Tablo büyüklüğü sınırlı: çok uzun bir paragraf çifti kelime yerine bütün
 * olarak "silinen + eklenen" gösterilir (tarayıcı donmaz). Boşluklar korunur, metin yeniden kurulabilir.
 *
 * Bu dosya SAF: `test-metin-farki.ts` sınar.
 */

export type ParcaTuru = "ayni" | "silinen" | "eklenen";
export interface FarkParcasi { tur: ParcaTuru; metin: string }
export interface FarkParagrafi {
  /** ayni: değişmedi · degisti: kelime farkı içinde · silinen / eklenen: paragrafın tamamı */
  tur: "ayni" | "degisti" | "silinen" | "eklenen";
  parcalar: FarkParcasi[];
}

/** Kelime düzeyi hizalamada en büyük tablo (hücre); aşılırsa paragraf bütün olarak gösterilir */
export const EN_BUYUK_TABLO = 1_500_000;

type Adim<T> = { op: "=" | "-" | "+"; x: T };

/**
 * En uzun ortak alt dizi ile hizalama (dinamik programlama). Ortak baş ve son kırpıldıktan sonra kalan tablo
 * `sinir`dan büyükse orta bölüm bütün olarak "silinen + eklenen" döner (tarayıcı donmaz).
 */
export function hizala<T>(a: readonly T[], b: readonly T[], esit: (x: T, y: T) => boolean = (x, y) => x === y, sinir = EN_BUYUK_TABLO): Adim<T>[] {
  /* ortak baş ve son kırpılır: çoğu düzeltmede tablo küçük kalır */
  let bas = 0;
  while (bas < a.length && bas < b.length && esit(a[bas]!, b[bas]!)) bas++;
  let son = 0;
  while (son < a.length - bas && son < b.length - bas && esit(a[a.length - 1 - son]!, b[b.length - 1 - son]!)) son++;
  const A = a.slice(bas, a.length - son), B = b.slice(bas, b.length - son);
  const n = A.length, m = B.length;
  const orta: Adim<T>[] = [];
  if (n && m && (n + 1) * (m + 1) <= sinir) {
    const g = m + 1;
    const T = new Uint32Array((n + 1) * g);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        T[i * g + j] = esit(A[i]!, B[j]!) ? T[(i + 1) * g + j + 1]! + 1 : Math.max(T[(i + 1) * g + j]!, T[i * g + j + 1]!);
      }
    }
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (esit(A[i]!, B[j]!)) { orta.push({ op: "=", x: A[i]! }); i++; j++; }
      else if (T[(i + 1) * g + j]! >= T[i * g + j + 1]!) { orta.push({ op: "-", x: A[i]! }); i++; }
      else { orta.push({ op: "+", x: B[j]! }); j++; }
    }
    while (i < n) orta.push({ op: "-", x: A[i++]! });
    while (j < m) orta.push({ op: "+", x: B[j++]! });
  } else {
    for (const x of A) orta.push({ op: "-", x });
    for (const x of B) orta.push({ op: "+", x });
  }
  return [...a.slice(0, bas).map((x) => ({ op: "=" as const, x })), ...orta, ...a.slice(a.length - son).map((x) => ({ op: "=" as const, x }))];
}

/** Kelime ve boşluk parçaları (birleşince metnin kendisi) */
export function parcala(m: string): string[] {
  return m.split(/(\s+)/).filter((x) => x !== "");
}

/** Bitişik aynı türdeki parçaları birleştir */
function birlestir(l: FarkParcasi[]): FarkParcasi[] {
  const out: FarkParcasi[] = [];
  for (const p of l) {
    if (!p.metin) continue;
    const son = out[out.length - 1];
    if (son && son.tur === p.tur) son.metin += p.metin;
    else out.push({ ...p });
  }
  return out;
}

/** Tek satırlık iki metnin kelime farkı (başlık, spot) */
export function kelimeFarki(eski: string, yeni: string): FarkParcasi[] {
  const a = parcala(eski), b = parcala(yeni);
  return birlestir(hizala(a, b).map((s) => ({ tur: s.op === "=" ? "ayni" : s.op === "-" ? "silinen" : "eklenen", metin: s.x })));
}

/** Paragraflar: boş satırlar ayırır; baş ve sondaki boşluk atılır */
export function paragraflar(m: string): string[] {
  return m.replace(/\r\n?/g, "\n").split(/\n+/).map((x) => x.trim()).filter(Boolean);
}

/** Uzun metnin farkı: paragraf hizalaması + değişen paragraflarda kelime farkı */
export function metinFarki(eski: string, yeni: string): FarkParagrafi[] {
  const a = paragraflar(eski), b = paragraflar(yeni);
  const adimlar = hizala(a, b);
  const out: FarkParagrafi[] = [];
  let silinen: string[] = [], eklenen: string[] = [];
  const bosalt = () => {
    const ortak = Math.min(silinen.length, eklenen.length);
    for (let i = 0; i < ortak; i++) out.push({ tur: "degisti", parcalar: kelimeFarki(silinen[i]!, eklenen[i]!) });
    for (const x of silinen.slice(ortak)) out.push({ tur: "silinen", parcalar: [{ tur: "silinen", metin: x }] });
    for (const x of eklenen.slice(ortak)) out.push({ tur: "eklenen", parcalar: [{ tur: "eklenen", metin: x }] });
    silinen = []; eklenen = [];
  };
  for (const s of adimlar) {
    if (s.op === "=") { bosalt(); out.push({ tur: "ayni", parcalar: [{ tur: "ayni", metin: s.x }] }); }
    else if (s.op === "-") silinen.push(s.x);
    else eklenen.push(s.x);
  }
  bosalt();
  return out;
}

/** Eski ya da yeni metni farktan yeniden kur (sınav: hiçbir parça kaybolmuyor) */
export function yenidenKur(f: readonly FarkParagrafi[], taraf: "eski" | "yeni"): string {
  const at: ParcaTuru = taraf === "eski" ? "eklenen" : "silinen";
  return f.map((p) => p.parcalar.filter((x) => x.tur !== at).map((x) => x.metin).join(""))
    .filter((x) => x !== "").join("\n");
}

/** Görünüm: değişmeyen uzun bölümler katlanır, değişikliğin çevresinde `baglam` paragraf kalır */
export type GorunumOgesi = { tur: "paragraf"; p: FarkParagrafi; sira: number } | { tur: "katli"; adet: number; sira: number };
export function katla(f: readonly FarkParagrafi[], baglam = 1): GorunumOgesi[] {
  const goster = f.map(() => false);
  f.forEach((p, i) => {
    if (p.tur === "ayni") return;
    for (let k = Math.max(0, i - baglam); k <= Math.min(f.length - 1, i + baglam); k++) goster[k] = true;
  });
  const out: GorunumOgesi[] = [];
  let katli = 0;
  f.forEach((p, i) => {
    if (goster[i]) {
      if (katli) { out.push({ tur: "katli", adet: katli, sira: i - 1 }); katli = 0; }
      out.push({ tur: "paragraf", p, sira: i });
    } else katli++;
  });
  /* sira: katlanan bölümün SON paragrafının sırası (açılınca [sira - adet + 1, sira]) */
  if (katli) out.push({ tur: "katli", adet: katli, sira: f.length - 1 });
  return out;
}

/** Özet sayılar: eklenen ve silinen kelime */
export function farkSayilari(f: readonly FarkParagrafi[]): { eklenen: number; silinen: number } {
  let eklenen = 0, silinen = 0;
  for (const p of f) for (const x of p.parcalar) {
    const n = x.metin.trim() ? x.metin.trim().split(/\s+/).length : 0;
    if (x.tur === "eklenen") eklenen += n;
    else if (x.tur === "silinen") silinen += n;
  }
  return { eklenen, silinen };
}
