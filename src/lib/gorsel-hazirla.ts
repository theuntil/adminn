"use client";
/**
 * HABER GÖRSELİNİ YÜKLEMEYE HAZIRLAMA (58)
 *
 * Telefonla çekilen fotoğrafın içinde konum (EXIF GPS), cihaz ve tarih bilgisi var; dosya olduğu gibi yüklenince
 * herkese açık adresten okunabiliyordu. Görsel tarayıcıda yeniden çizilir: yönü düzeltilir, üst verisi atılır,
 * en uzun kenarı sınıra indirilir ve WebP'ye (desteklemeyen tarayıcıda JPEG) kodlanır. GIF hareketli olabileceği
 * için olduğu gibi gider (GIF'te konum bilgisi taşınmaz). SVG kabul edilmez (betik taşıyabilir).
 */

export const GORSEL_EN_FAZLA_MB = 25;
/** Çözülecek en büyük görsel (bellek): 80 megapiksel */
export const EN_FAZLA_PIKSEL = 80_000_000;

export type Hazir = { blob: Blob; w: number; h: number; tur: string; uzanti: string };

/** Kabul edilmeyen dosyanın nedeni; uygunsa null */
export function gorselSorunu(d: { type: string; size: number; name?: string }): string | null {
  const ad = d.name ? `${d.name}: ` : "";
  if (!d.type.startsWith("image/")) return `${ad}yalnız görsel eklenebilir`;
  if (d.type === "image/svg+xml") return `${ad}SVG eklenemez (JPEG, PNG ya da WebP kullan)`;
  if (/image\/(heic|heif)/i.test(d.type)) return `${ad}HEIC görsel tarayıcıda açılamaz; JPEG olarak dışa aktarıp yeniden dene`;
  if (d.size > GORSEL_EN_FAZLA_MB * 1048576) return `${ad}görsel en fazla ${GORSEL_EN_FAZLA_MB} MB`;
  return null;
}

/** En uzun kenarı `enUzun`u geçmeyecek ölçü (büyütülmez) */
export function hedefOlcu(w: number, h: number, enUzun: number): { w: number; h: number } {
  if (!(w > 0) || !(h > 0)) return { w: 0, h: 0 };
  const k = Math.min(1, enUzun / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/** Görseli çözer (yön tarayıcıda düzeltilir: <img> ve drawImage EXIF yönünü uygular) */
async function coz(dosya: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(dosya);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error("Görsel açılamadı (bozuk ya da desteklenmeyen biçim)");
  } finally {
    /* decode bitti: kaynak img içinde; adres bırakılabilir */
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

function tuvale(img: CanvasImageSource, w0: number, h0: number, w: number, h: number): HTMLCanvasElement {
  /* büyük küçültmede yarıya yarıya inilir: tek adımda kenarlar tırtıklanıyor */
  let kaynak: CanvasImageSource = img, kw = w0, kh = h0;
  while (kw / 2 >= w && kh / 2 >= h) {
    const ara = document.createElement("canvas");
    ara.width = Math.round(kw / 2); ara.height = Math.round(kh / 2);
    const c = ara.getContext("2d");
    if (!c) break;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.drawImage(kaynak, 0, 0, ara.width, ara.height);
    kaynak = ara; kw = ara.width; kh = ara.height;
  }
  const t = document.createElement("canvas");
  t.width = w; t.height = h;
  const c = t.getContext("2d");
  if (!c) throw new Error("Görsel işlenemedi (tarayıcı tuvali yok)");
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  c.drawImage(kaynak, 0, 0, w, h);
  return t;
}

function kodla(t: HTMLCanvasElement, tur: string, kalite: number): Promise<Blob | null> {
  return new Promise((cozum) => t.toBlob((b) => cozum(b), tur, kalite));
}

async function yaz(t: HTMLCanvasElement, kalite: number): Promise<{ blob: Blob; tur: string; uzanti: string }> {
  const webp = await kodla(t, "image/webp", kalite);
  if (webp && webp.type === "image/webp") return { blob: webp, tur: "image/webp", uzanti: "webp" };
  const jpg = await kodla(t, "image/jpeg", Math.min(0.92, kalite + 0.04));
  if (jpg) return { blob: jpg, tur: "image/jpeg", uzanti: "jpg" };
  throw new Error("Görsel kodlanamadı");
}

/**
 * Görseli hazırlar: `boylar` her en uzun kenar için bir kopya (büyükten küçüğe; kaynaktan büyük olan atlanır,
 * ilk kopya her zaman üretilir). GIF dokunulmadan tek kopya döner.
 */
export async function gorselHazirla(dosya: File, boylar: readonly number[], kalite = 0.86): Promise<Hazir[]> {
  const sorun = gorselSorunu(dosya);
  if (sorun) throw new Error(sorun);
  const img = await coz(dosya);
  const w0 = img.naturalWidth, h0 = img.naturalHeight;
  if (!w0 || !h0) throw new Error("Görsel açılamadı");
  if (w0 * h0 > EN_FAZLA_PIKSEL) throw new Error("Görsel çok büyük (en çok 80 megapiksel)");
  if (dosya.type === "image/gif") {
    return [{ blob: dosya, w: w0, h: h0, tur: "image/gif", uzanti: "gif" }];
  }
  const out: Hazir[] = [];
  for (const [i, enUzun] of boylar.entries()) {
    if (i > 0 && Math.max(w0, h0) <= enUzun) continue;
    const { w, h } = hedefOlcu(w0, h0, enUzun);
    const k = await yaz(tuvale(img, w0, h0, w, h), kalite);
    out.push({ ...k, w, h });
  }
  return out;
}
