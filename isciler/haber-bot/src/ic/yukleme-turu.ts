/**
 * YÜKLEME TÜRLERİ (73) — imzalı yüklemenin tür, uzantı ve boyut kuralları.
 *
 * ⚠ BU DOSYA PANELDE VE BOTTA AYNIDIR (kuzeybati-admin/src/lib/yukleme-turu.ts ↔
 *   kuzeybati-admin/isciler/haber-bot/src/ic/yukleme-turu.ts). Panel yetki ve yolu belirler, bot imzalamadan önce aynı
 *   kuralları yeniden uygular; veritabanı da kaydı açarken türü denetler (kb_govde_medya_turu_gecerli, yama 351).
 *
 *   • Görsel: her önek (öneğin kendi sınırıyla).
 *   • Video: MP4 haber ve yazar klasöründe; WebM ve MOV yalnız haberde (metin içi video).
 *   • Ses (MP3, M4A, AAC, OGG, Opus, WAV): yalnız haberde (metin içi ses).
 *   • Belge (PDF, TXT, CSV, Word, Excel, PowerPoint, ZIP): posta ekinde ve haberde (metin içi dosya). Tarayıcıda
 *     açılmaz, indirilir (Content-Disposition: attachment).
 *   • Haberde uzantı türle eşleşmeli; sınır video 200 MB, ses 100 MB, belge 50 MB.
 *   • 74: konu arşivi (konu/<konu>/…) görsel, video ve ses alır; uzantı türle eşleşmeli; sınır görsel 20 MB,
 *     video 200 MB, ses 100 MB (veritabanı kaydı açarken aynı kuralları uygular: admin_konu_medya_ekle).
 */
export type TurAilesi = "gorsel" | "video" | "ses" | "belge";

const MB = 1024 * 1024;

/** İçerik türü → [aile, izinli uzantılar (ilki asıl)] */
export const YUKLEME_TURLERI: Readonly<Record<string, readonly [TurAilesi, readonly string[]]>> = {
  "image/jpeg": ["gorsel", ["jpg", "jpeg"]],
  "image/png": ["gorsel", ["png"]],
  "image/webp": ["gorsel", ["webp"]],
  "image/avif": ["gorsel", ["avif"]],
  "image/gif": ["gorsel", ["gif"]],
  "video/mp4": ["video", ["mp4", "m4v"]],
  "video/webm": ["video", ["webm"]],
  "video/quicktime": ["video", ["mov"]],
  "audio/mpeg": ["ses", ["mp3"]],
  "audio/mp4": ["ses", ["m4a"]],
  "audio/x-m4a": ["ses", ["m4a"]],
  "audio/aac": ["ses", ["aac"]],
  "audio/ogg": ["ses", ["ogg", "oga"]],
  "audio/opus": ["ses", ["opus"]],
  "audio/wav": ["ses", ["wav"]],
  "audio/x-wav": ["ses", ["wav"]],
  "audio/wave": ["ses", ["wav"]],
  "application/pdf": ["belge", ["pdf"]],
  "application/zip": ["belge", ["zip"]],
  "application/msword": ["belge", ["doc"]],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["belge", ["docx"]],
  "application/vnd.ms-excel": ["belge", ["xls"]],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["belge", ["xlsx"]],
  "application/vnd.ms-powerpoint": ["belge", ["ppt"]],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ["belge", ["pptx"]],
  "text/plain": ["belge", ["txt"]],
  "text/csv": ["belge", ["csv"]],
};

/** Haberde ailenin en büyük dosyası */
export const HABER_AILE_SINIRI: Readonly<Record<TurAilesi, number>> = { gorsel: 200 * MB, video: 200 * MB, ses: 100 * MB, belge: 50 * MB };

/** 74: konu arşivinde ailenin en büyük dosyası. 75: belge de girer (PDF, metin, Office, ZIP; haberdekiyle aynı 50 MB) */
export const KONU_AILE_SINIRI: Readonly<Record<TurAilesi, number>> = { gorsel: 20 * MB, video: 200 * MB, ses: 100 * MB, belge: 50 * MB };

/** Asıl uzantı (yoksa null) */
export function turUzantisi(contentType: string): string | null {
  return YUKLEME_TURLERI[contentType]?.[1][0] ?? null;
}

/** Tarayıcıda açılmayıp indirilecek tür mü (belgeler) */
export function indirilsinMi(contentType: string): boolean {
  return YUKLEME_TURLERI[contentType]?.[0] === "belge";
}

/**
 * İmza isteği bu anahtara bu türle ve boyutla yazabilir mi. Sorun varsa Türkçe neden, yoksa null.
 * `anahtar`: yazılacak yol (news/…/ad.uzanti, mail/<uid>/…, editor/<uid>/… vb.)
 */
export function yuklemeTuruSorunu(anahtar: string, contentType: string, bytes: number): string | null {
  const t = YUKLEME_TURLERI[contentType];
  if (!t) return "Desteklenmeyen dosya türü";
  if (!Number.isFinite(bytes) || bytes <= 0) return "Dosya boyutu okunamadı";
  const [aile, uzantilar] = t;
  const haber = anahtar.startsWith("news/");
  const konu = anahtar.startsWith("konu/");
  if (aile === "video") {
    if (!(haber || konu || (contentType === "video/mp4" && anahtar.startsWith("editor/")))) return "Video yalnız haber medyasında ve konu arşivinde";
  } else if (aile === "ses") {
    if (!haber && !konu) return "Ses dosyası yalnız haber metninde ve konu arşivinde";
  } else if (aile === "belge") {
    if (!haber && !konu && !anahtar.startsWith("mail/")) return "Bu dosya türü yalnız posta ekinde, haber metninde ve konu arşivinde";
  }
  if (haber || konu) {
    const uz = /\.([a-z0-9]{2,5})$/.exec(anahtar.toLowerCase())?.[1] ?? "";
    if ((aile !== "gorsel" || konu) && !uzantilar.includes(uz)) return "Dosya uzantısı türüyle uyuşmuyor";
    const sinir = (konu ? KONU_AILE_SINIRI : HABER_AILE_SINIRI)[aile];
    if (bytes > sinir) {
      return `Dosya çok büyük: ${Math.round(bytes / MB)} MB · sınır ${Math.round(sinir / MB)} MB`;
    }
  }
  return null;
}
