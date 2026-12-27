/**
 * 73 — Haber metnine video, ses ve dosya (saf; test-govde-medya.ts sınıyor).
 * Tarayıcının verdiği tür (File.type) çoğu zaman eksik ya da farklı adlı (Windows'ta .csv "application/vnd.ms-excel",
 * .m4a "audio/x-m4a", .opus boş): tür uzantıdan da çözülür ve İZİNLİ ASIL TÜRE çevrilir; dosya adının uzantısı türün
 * asıl uzantısı olur. Kurallar yükleme ucuyla (lib/yukleme-turu.ts) ve veritabanıyla (kb_govde_medya_turu_gecerli) aynı.
 */
import { HABER_AILE_SINIRI, YUKLEME_TURLERI } from "./yukleme-turu";

export type GovdeMedyaTuru = "video" | "ses" | "dosya";

/** Uzantı → asıl içerik türü (yalnız metne girebilen video, ses ve belgeler) */
const UZANTI_TURU: Readonly<Record<string, string>> = {
  mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mov: "video/quicktime",
  mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/opus", wav: "audio/wav",
  pdf: "application/pdf", txt: "text/plain", csv: "text/csv", zip: "application/zip",
  doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

/** Seçim pencerelerinin `accept` değeri */
export const MEDYA_KABUL: Readonly<Record<GovdeMedyaTuru, string>> = {
  video: ".mp4,.m4v,.webm,.mov,video/mp4,video/webm,video/quicktime",
  ses: ".mp3,.m4a,.aac,.ogg,.oga,.opus,.wav,audio/*",
  dosya: ".pdf,.txt,.csv,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx",
};

const AILE_TURU = { video: "video", ses: "ses", belge: "dosya" } as const;

export interface MedyaSinifi { tur: GovdeMedyaTuru; mime: string; uzanti: string; ad: string }

/** Görünen dosya adı: denetim karakteri yok, en çok 160 karakter, uzantı asıl uzantı */
function gorunenAd(ad: string, uzanti: string): string {
  const taban = ad.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().replace(/\.[A-Za-z0-9]{1,6}$/, "").slice(0, 150).trim();
  return `${taban || "dosya"}.${uzanti}`;
}

/**
 * Dosya metne girebilir mi; girebiliyorsa türü, asıl içerik türü ve görünen adı. `beklenen` verilirse (Video, Ses,
 * Dosya düğmesi) başka türdeki dosya reddedilir. Görsel bu yoldan girmez (görsel kendi düğmesiyle hazırlanır).
 */
export function medyaSinifla(d: { name: string; type: string; size: number }, beklenen?: GovdeMedyaTuru): MedyaSinifi | { sorun: string } {
  const uz = /\.([A-Za-z0-9]{1,6})$/.exec(d.name)?.[1]?.toLowerCase() ?? "";
  const tarayici = (d.type || "").toLowerCase().split(";")[0]!.trim();
  /* önce tarayıcının türü (izinliyse), sonra uzantı */
  let mime = YUKLEME_TURLERI[tarayici] && YUKLEME_TURLERI[tarayici]![0] !== "gorsel" ? tarayici : "";
  if (!mime || (uz && UZANTI_TURU[uz] && YUKLEME_TURLERI[UZANTI_TURU[uz]!]![0] !== YUKLEME_TURLERI[mime]![0])) mime = UZANTI_TURU[uz] ?? "";
  if (!mime) {
    if (tarayici.startsWith("image/")) return { sorun: `${d.name}: görseli Görsel düğmesiyle ekle` };
    return { sorun: `${d.name}: bu dosya türü eklenemez (video: MP4, WebM, MOV · ses: MP3, M4A, AAC, OGG, Opus, WAV · dosya: PDF, TXT, CSV, Word, Excel, PowerPoint, ZIP)` };
  }
  const [aile, uzantilar] = YUKLEME_TURLERI[mime]!;
  const tur = AILE_TURU[aile as keyof typeof AILE_TURU];
  if (!tur) return { sorun: `${d.name}: bu dosya türü eklenemez` };
  if (beklenen && beklenen !== tur) {
    return { sorun: `${d.name}: ${beklenen === "video" ? "video" : beklenen === "ses" ? "ses dosyası" : "belge"} değil` };
  }
  const sinir = HABER_AILE_SINIRI[aile];
  if (!(d.size > 0)) return { sorun: `${d.name}: dosya boş` };
  if (d.size > sinir) return { sorun: `${d.name}: en fazla ${Math.round(sinir / 1048576)} MB` };
  const uzanti = uz && uzantilar.includes(uz) ? uz : uzantilar[0]!;
  return { tur, mime, uzanti, ad: gorunenAd(d.name, uzanti) };
}
