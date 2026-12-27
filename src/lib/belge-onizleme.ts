/**
 * 75 — BELGE ÖNİZLEMESİ (konu arşivi): yükleme sırasında tarayıcıda, YEREL dosyadan üretilir; ağdan hiçbir şey
 * okunmaz (CDN panelin connect-src'sinde değil, belgeler depodan "indirilir" — satır içi açılmaz).
 *
 *   PDF  → ilk sayfa (pdf.js; tembel yüklenir, işçi panelin kendi adresinden) — en geniş 960 px WebP
 *   TXT / CSV → ilk satırlar kâğıt görünümünde (tuval) — 720×960 WebP
 *
 * Üretilen görsel konunun klasörüne küçük kopya (kucuk_key) olarak yüklenir: panelde, sitede ve uygulamalarda
 * belgenin kartında görünür. Üretilemezse (bozuk, şifreli PDF) belge önizlemesiz eklenir — yükleme düşmez.
 */

export interface BelgeOnizlemesi { blob: Blob; w: number; h: number; sayfa: number | null }

const tuvalBlob = (c: HTMLCanvasElement): Promise<Blob | null> =>
  new Promise((r) => {
    c.toBlob((b) => {
      if (b && b.type === "image/webp") return r(b);
      /* WebP yazamayan tarayıcı: JPEG */
      c.toBlob((j) => r(j), "image/jpeg", 0.86);
    }, "image/webp", 0.86);
  });

type PdfModulu = typeof import("pdfjs-dist");
let pdfSoz: Promise<PdfModulu> | null = null;

/** pdf.js'i bir kez yükler; işçi modül olarak panelin kendi paketinden (CSP: worker-src 'self') */
function pdfYukle(): Promise<PdfModulu> {
  if (!pdfSoz) {
    pdfSoz = import("pdfjs-dist").then((m) => {
      if (!m.GlobalWorkerOptions.workerPort && typeof Worker !== "undefined") {
        m.GlobalWorkerOptions.workerPort = new Worker(new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
      }
      return m;
    }).catch((e: unknown) => {
      pdfSoz = null;
      throw e;
    });
  }
  return pdfSoz;
}

/** PDF'in ilk sayfası; olmazsa null */
export async function pdfOnizlemesi(dosya: Blob, enGenis = 960): Promise<BelgeOnizlemesi | null> {
  const pdf = await pdfYukle();
  const veri = new Uint8Array(await dosya.arrayBuffer());
  /* WebAssembly kapalı (panelin CSP'si wasm derlemeye izin vermiyor; JS çözücüler yeter), XFA formu çizilmez */
  const gorev = pdf.getDocument({ data: veri, useWasm: false, enableXfa: false, stopAtErrors: false });
  const belge = await gorev.promise;
  try {
    const sayfa = await belge.getPage(1);
    const temel = sayfa.getViewport({ scale: 1 });
    if (!(temel.width > 0) || !(temel.height > 0)) return null;
    const olcek = Math.min(3, enGenis / temel.width);
    const gorunum = sayfa.getViewport({ scale: olcek });
    const tuval = document.createElement("canvas");
    tuval.width = Math.max(1, Math.round(gorunum.width));
    tuval.height = Math.max(1, Math.min(4000, Math.round(gorunum.height)));
    const c = tuval.getContext("2d");
    if (!c) return null;
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, tuval.width, tuval.height);
    await sayfa.render({ canvas: tuval, viewport: gorunum }).promise;
    const blob = await tuvalBlob(tuval);
    return blob ? { blob, w: tuval.width, h: tuval.height, sayfa: belge.numPages } : null;
  } finally {
    /* belgeyi ve işçideki kopyasını bırak (pdf.js 6: yükleme görevi üzerinden) */
    await gorev.destroy().catch(() => undefined);
  }
}

/** Metin ve CSV: ilk satırlar kâğıt görünümünde */
export async function metinOnizlemesi(dosya: Blob, csv: boolean): Promise<BelgeOnizlemesi | null> {
  const ham = await dosya.slice(0, 6000).arrayBuffer();
  let metin = new TextDecoder("utf-8", { fatal: false }).decode(ham);
  /* UTF-8 değilse (Windows-1254) çözülemeyen karakter çoğunluktaysa yine de çizilir: kartta yalnız görünüm */
  metin = metin.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ");
  const satirlar = metin.split("\n").slice(0, 40).map((s) => (csv ? s.replace(/[;,\t]/g, "   ") : s));
  if (!satirlar.some((s) => s.trim())) return null;
  const W = 720, H = 960, P = 56;
  const tuval = document.createElement("canvas");
  tuval.width = W;
  tuval.height = H;
  const c = tuval.getContext("2d");
  if (!c) return null;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#0E0F0C";
  const boy = 22;
  c.font = `${boy}px ${csv ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "Inter, system-ui, sans-serif"}`;
  c.textBaseline = "top";
  let y = P;
  const enCok = W - P * 2;
  for (const satir of satirlar) {
    if (y > H - P - boy) break;
    /* uzun satır kelime kelime kaydırılır */
    let parca = "";
    for (const kelime of satir.split(/(\s+)/)) {
      const deneme = parca + kelime;
      if (c.measureText(deneme).width > enCok && parca) {
        c.fillText(parca.trimEnd(), P, y);
        y += boy * 1.45;
        parca = kelime.trimStart();
        if (y > H - P - boy) break;
      } else {
        parca = deneme;
      }
    }
    if (y > H - P - boy) break;
    c.fillText(parca, P, y);
    y += boy * 1.45;
  }
  /* alt kenarda yumuşak geçiş (devamı var) */
  const g = c.createLinearGradient(0, H - 160, 0, H);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  c.fillStyle = g;
  c.fillRect(0, H - 160, W, 160);
  const blob = await tuvalBlob(tuval);
  return blob ? { blob, w: W, h: H, sayfa: null } : null;
}
