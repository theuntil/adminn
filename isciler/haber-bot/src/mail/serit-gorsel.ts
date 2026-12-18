/**
 * E-POSTA ŞERİDİ — GÖMÜLÜ GÖRSEL (44)
 *
 * ┌─ ŞERİTLERİN DOKUSU VE 3B SİMGESİ HİÇBİR POSTADA GÖRÜNMÜYORDU ⚠️ ─────┐
 * │ Şerit, sitenin /posta/ klasöründeki dokuyu hücre arka planı (CSS),   │
 * │ simgeyi uzak <img> olarak çiziyordu. Üç yerden kırılıyordu:          │
 * │  • site adresi bilinmeyince (Ayarlar › Alan adları boş) görsel hiç   │
 * │    yazılmıyor, yalnız düz renk kalıyordu;                            │
 * │  • Gmail ve Outlook uzak görseli tanımadığı göndericide engelliyor;  │
 * │  • Outlook ve birçok istemci CSS arka plan görselini hiç çizmiyor.   │
 * │ Şimdi doku + simge botta TEK görsele birleştiriliyor (sharp) ve      │
 * │ postaya satır içi ek olarak gömülüyor (cid:). Uzak adres, site adresi│
 * │ ve arka plan desteği gerekmiyor; görseller postanın içinde.          │
 * │ Panel önizlemesi aynı görseli data: adresiyle gösteriyor.            │
 * └────────────────────────────────────────────────────────────────────────┘
 *
 * Kaynaklar: varlik/posta (sitenin public/posta dosyalarının kopyası —
 * değiştirince ikisini birlikte değiştirin, aynı adlarla).
 * Ölçü: 1120×224 (posta genişliği 560'ın iki katı; retina ekranda net).
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { IKONLAR, TONLAR, type Ikon, type Ton } from "./sablon/index.js";

const KOK = fileURLToPath(new URL("../../varlik/posta/", import.meta.url));
const EN = 1120, BOY = 224, SIMGE = 176, PAY = 24;

/** HTML'deki yer tutucu: `kb-serit:<ton>-<ikon>-<ltr|rtl>` */
export const SERIT_ONEK = "kb-serit:";
const YER_TUTUCU = /kb-serit:((bilgi|basari|onemli)-([a-z]+)-(ltr|rtl))/g;

export interface GomuluGorsel {
  cid: string;
  dosyaAdi: string;
  icerik: Buffer;
  tur: string;
}

/** Anahtar → JPEG (süreç ömrünce önbellekte; 48 olası şerit, her biri ~60 KB) */
const onbellek = new Map<string, Promise<Buffer>>();

export function seritAnahtari(ton: Ton, ikon: Ikon, rtl: boolean): string {
  return `${ton}-${ikon}-${rtl ? "rtl" : "ltr"}`;
}

async function uret(ton: Ton, ikon: Ikon, rtl: boolean): Promise<Buffer> {
  const [doku, simge] = await Promise.all([
    readFile(`${KOK}serit-${ton}.jpg`),
    readFile(`${KOK}ikon/${ikon}.png`),
  ]);
  let arka = sharp(doku).resize(EN, BOY, { fit: "cover" });
  if (rtl) arka = arka.flop();
  const kucuk = await sharp(simge).resize(SIMGE, SIMGE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return arka
    .composite([{ input: kucuk, left: rtl ? PAY : EN - PAY - SIMGE, top: PAY }])
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toBuffer();
}

/** Şeridin birleşik görseli (önbellekli). Geçersiz anahtar ya da eksik dosyada hata. */
export function seritGorseli(anahtar: string): Promise<Buffer> {
  const m = /^(bilgi|basari|onemli)-([a-z]+)-(ltr|rtl)$/.exec(anahtar);
  if (!m || !(TONLAR as readonly string[]).includes(m[1]) || !(IKONLAR as readonly string[]).includes(m[2])) {
    return Promise.reject(new Error(`Geçersiz şerit: ${anahtar}`));
  }
  let p = onbellek.get(anahtar);
  if (!p) {
    p = uret(m[1] as Ton, m[2] as Ikon, m[3] === "rtl");
    /* başarısız üretim önbellekte kalmasın (dosya sonradan gelirse yeniden denensin) */
    p.catch(() => onbellek.delete(anahtar));
    onbellek.set(anahtar, p);
  }
  return p;
}

/** Görsel üretilemezse yer tutucunun yerine: şeridin düz renginde kutu (düzen bozulmaz) */
function duzKutu(html: string, anahtar: string): string {
  const etiket = new RegExp(`<img class="kb-serit-gorsel" src="${SERIT_ONEK}${anahtar}"[^>]*>`, "g");
  return html.replace(etiket, '<div class="kb-serit-bos" style="height:112px;line-height:112px;font-size:0;">&nbsp;</div>');
}

/**
 * HTML'deki şerit yer tutucularını gömülü görsele çevirir.
 *   kip "cid": gönderim — `cid:` adresi + satır içi ek (nodemailer `cid`)
 *   kip "veri": panel önizlemesi — `data:` adresi (ek yok)
 */
export async function seritleriGom(html: string, kip: "cid" | "veri"): Promise<{ html: string; gomulu: GomuluGorsel[] }> {
  const anahtarlar = [...new Set([...html.matchAll(YER_TUTUCU)].map((m) => m[1]))];
  const gomulu: GomuluGorsel[] = [];
  let sonuc = html;
  for (const a of anahtarlar) {
    let b: Buffer;
    try {
      b = await seritGorseli(a);
    } catch {
      sonuc = duzKutu(sonuc, a);
      continue;
    }
    if (kip === "cid") {
      const cid = `serit-${a}@kuzeybati`;
      gomulu.push({ cid, dosyaAdi: `serit-${a}.jpg`, icerik: b, tur: "image/jpeg" });
      sonuc = sonuc.split(`${SERIT_ONEK}${a}`).join(`cid:${cid}`);
    } else {
      sonuc = sonuc.split(`${SERIT_ONEK}${a}`).join(`data:image/jpeg;base64,${b.toString("base64")}`);
    }
  }
  return { html: sonuc, gomulu };
}
