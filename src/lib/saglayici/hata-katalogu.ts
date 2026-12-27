/**
 * Sağlayıcı hata kataloğu (Faz 6 · denetim raporu Ek B).
 *
 * Bot her başarısızlığı bir koda bağlıyor (`saglayicilar.son_hata_kodu`, sınama sonucunda `sonuc.kod`).
 * Panel kodu göstermiyor, ne olduğunu, neden olduğunu ve ne yapılacağını düz Türkçe söylüyor; kod ikincil
 * olarak yanında. Kodsuz eski kayıtlar için ileti metninden sınıflama yapılıyor (`iletidenKod`): botun
 * `saglayici/hata-kodu.ts` kurallarıyla aynı.
 */

export const HATA_KODLARI = [
  "ISCI_YANIT_YOK", "KASA_HAZIR_DEGIL", "SIR_COZULEMEDI", "KIMLIK_REDDEDILDI", "KOTA_ASILDI",
  "ALAN_ADI_DOGRULANMADI", "AG_ZAMAN_ASIMI", "SERTIFIKA", "ADRES_HATALI", "BICIM_UYUMSUZ", "MODEL_YOK",
  "EKSIK_BILGI", "BULUNAMADI", "SUNUCU_HATASI", "TANIMSIZ_SAGLAYICI", "BILINMEYEN",
] as const;
export type HataKodu = (typeof HATA_KODLARI)[number];

export interface HataTanimi {
  /** ne oldu (tek cümle, başlık) */
  ne: string;
  /** neden olur */
  neden: string;
  /** ne yapılmalı */
  yapilacak: string;
}

export const HATA_KATALOGU: Record<HataKodu, HataTanimi> = {
  ISCI_YANIT_YOK: {
    ne: "Haber botu yanıt vermiyor.",
    neden: "Botun nabzı gelmiyor: yönetim konteyneri kapalı, yeniden başlıyor ya da veritabanına ulaşamıyor olabilir.",
    yapilacak: "Yönetim konteynerinin durumunu ve günlüğünü kontrol edin. Ayarlar kaydedildi; bot açılınca yeniden sınayın.",
  },
  KASA_HAZIR_DEGIL: {
    ne: "Sır kasası henüz hazır değil.",
    neden: "Botun kasa anahtarı veritabanına bildirilmemiş; gizli bilgiler şifrelenemiyor.",
    yapilacak: "Yönetim konteyneri yeni açıldıysa birkaç saniye bekleyin. Sürerse kurulumdaki anahtar adımını tamamlayın (bir kez).",
  },
  SIR_COZULEMEDI: {
    ne: "Kayıtlı bilgi okunamadı.",
    neden: "Gizli bilgi başka bir kasa anahtarıyla şifrelenmiş ya da sağlayıcının adresi başka bir alan adına geçmiş.",
    yapilacak: "Anahtarı ya da parolayı yeniden girin. Sorun sürerse kasa yedeğini geri yükleyin.",
  },
  KIMLIK_REDDEDILDI: {
    ne: "Sağlayıcı bu bilgileri kabul etmedi.",
    neden: "Anahtar, kullanıcı adı ya da parola yanlış, süresi dolmuş ya da gereken yetkiyi taşımıyor.",
    yapilacak: "Anahtarı ve yetkilerini sağlayıcının panelinde kontrol edip yeniden girin.",
  },
  KOTA_ASILDI: {
    ne: "Sağlayıcının kotası doldu.",
    neden: "Çok sık istek gönderildi ya da planın kullanım sınırı bitti. Aynı hesabı başka bir sistem de kullanıyor olabilir.",
    yapilacak: "Aynı hesabı kullanan başka bir sistem (eski bot, başka site) varsa kapatın; sürerse çekme aralığını büyütün ya da planı yükseltin.",
  },
  ALAN_ADI_DOGRULANMADI: {
    ne: "Alan adı bu hesapta görünmüyor.",
    neden: "Alan adı hesaba eklenmemiş ya da DNS doğrulaması henüz bitmemiş.",
    yapilacak: "Alan adını ve hesabı kontrol edin; DNS kayıtlarını sağlayıcının gösterdiği gibi ekleyip doğrulamayı bekleyin.",
  },
  AG_ZAMAN_ASIMI: {
    ne: "Sağlayıcıya ulaşılamadı.",
    neden: "Bağlantı zaman aşımına uğradı ya da reddedildi; servis geçici olarak kapalı ya da sunucunun dış erişimi kısıtlı olabilir.",
    yapilacak: "Birkaç dakika sonra yeniden sınayın; sürerse sunucunun dış erişimini (güvenlik duvarı, DNS) kontrol edin.",
  },
  SERTIFIKA: {
    ne: "Güvenli bağlantı kurulamadı.",
    neden: "Sağlayıcının TLS sertifikası geçersiz ya da süresi dolmuş, veya adres yanlış sunucuya gidiyor.",
    yapilacak: "Adresin doğru olduğunu ve sertifikanın geçerli olduğunu kontrol edin.",
  },
  ADRES_HATALI: {
    ne: "Adres geçerli görünmüyor.",
    neden: "Adres yanlış yazılmış ya da bu alan adı bulunamadı.",
    yapilacak: "https:// ile başlayan tam adresi yazın.",
  },
  BICIM_UYUMSUZ: {
    ne: "Sağlayıcı beklenmeyen bir yanıt verdi.",
    neden: "Yanıt boş ya da beklenen biçimde değil. Sağlayıcının verdiği yanıt aşağıdaki ayrıntıda.",
    yapilacak: "Ayrıntıdaki yanıtı okuyun: adres ya da abonelik sorunu ise bilgileri düzeltip yeniden sınayın.",
  },
  MODEL_YOK: {
    ne: "Seçilen model bu hesapta bulunamadı.",
    neden: "Model adı yanlış, kaldırılmış ya da hesabın bu modele erişimi yok.",
    yapilacak: "Model listesini yenileyip erişilebilir modellerden birini seçin.",
  },
  EKSIK_BILGI: {
    ne: "Bağlantı bilgileri eksik.",
    neden: "Zorunlu bir alan (anahtar, kullanıcı adı, adres ya da kaynak) girilmemiş.",
    yapilacak: "Bağlantı bölümünde eksik alanları doldurup kaydedin.",
  },
  BULUNAMADI: {
    ne: "İstenen içerik bulunamadı.",
    neden: "Adres yanlış ya da hesabın aboneliğinde bu içerik yok (404).",
    yapilacak: "Adresi ve aboneliğinizi kontrol edin.",
  },
  SUNUCU_HATASI: {
    ne: "Sağlayıcının sunucusu hata verdi.",
    neden: "Sorun sağlayıcı tarafında (5xx); genellikle geçicidir.",
    yapilacak: "Birkaç dakika sonra yeniden sınayın; sürerse sağlayıcının durum sayfasına bakın.",
  },
  TANIMSIZ_SAGLAYICI: {
    ne: "Bot bu sağlayıcıyı tanımıyor.",
    neden: "Yönetim konteynerindeki bot sürümü panelden eski.",
    yapilacak: "Yönetim konteynerini güncel sürüme yükseltin.",
  },
  BILINMEYEN: {
    ne: "Beklenmeyen bir hata oluştu.",
    neden: "Hata bilinen bir sınıfa uymadı; ayrıntı aşağıda.",
    yapilacak: "Yeniden sınayın; sürerse ayrıntıyı ve kodu destekle paylaşın.",
  },
};

/*
 * Sıra önemli: özel olan önce (ör. "şifreli bilgi çözülemedi (kasa anahtarı yok…)" kasa değil sır hatası;
 * "model bulunamadı" 404 değil model hatası). Metin Türkçe küçük harfe çevrilip "ı" → "i" yapılıyor:
 * İngilizce hata metinlerindeki büyük I da (INVALID → ınvalıd) aynı kurala uysun.
 */
const KURALLAR: ReadonlyArray<readonly [HataKodu, RegExp]> = [
  ["ISCI_YANIT_YOK", /botu? yanit vermiyor|botu? yanit vermedi|sinama isteğini henüz almadi|hiç nabiz yok|son nabiz/],
  ["TANIMSIZ_SAGLAYICI", /işçide tanimli değil|bilinmeyen sağlayici türü/],
  ["SIR_COZULEMEDI", /çözülemedi|çözülemiyor|şifre çözme|başka bir kasa anahtariyla|decrypt/],
  ["KASA_HAZIR_DEGIL", /kasa anahtari (yok|tanimli değil|henüz)|kasa hazir değil|kasa kurulmami/],
  ["MODEL_YOK", /model[^;]{0,60}(bulunamadi|yok\b|erişimi yok|desteklenmiyor|not found|does not exist|not available|not supported)|model_not_found|no such model|unknown model|invalid model/],
  ["ALAN_ADI_DOGRULANMADI", /alan(i|adi)[^;]{0,60}(doğrulanmami|doğrulanmadi|tanimli değil|bulunamadi|etkin değil|görünmüyor)|bu alan adinda değil|alan adini denetleyin|domain[^;]{0,40}(not found|not verified|unverified)|zone[^;]{0,30}(not found|bulunamadi)/],
  ["KIMLIK_REDDEDILDI", /\b(401|403)\b|reddedildi|reddetti|(anahtari|anahtarini|kimlik bilgilerini|parolayi) kabul etmedi|yetkilendirme|yetkisi yok|yetkin yok|yetkisiz|unauthori[sz]ed|forbidden|invalid (api )?key|incorrect api key|authentication|kimlik doğrulama|giriş başarisiz|\b535\b|invalid credentials|kullanici adi ya da parola|parola yanliş/],
  ["KOTA_ASILDI", /\b429\b|hiz sinir|rate.?limit|too many requests|kota|quota|limit aşildi|credit balance|tavan/],
  ["SERTIFIKA", /sertifika|certificate|cert_|err_tls|self.signed|\bssl\b/],
  ["ADRES_HATALI", /invalid url|err_invalid_url|geçersiz (adres|url)|adres geçerli değil|adres[^;]{0,80}biçiminde|enotfound|https:\/\/ ile başla/],
  ["AG_ZAMAN_ASIMI", /zaman aşimi|timed? ?out|etimedout|econnrefused|econnreset|ehostunreach|enetunreach|eai_again|und_err|bağlanilamadi|ulaşilamadi|erişilemedi|erişilemiyor|fetch failed|socket hang up|network|ağ hatasi|durduruldu/],
  /* 30x: çıplak "gerekli" değil — "Stalwart 1.2 ya da sonrası gerekli", "müdahale gerekli" eksik alan sayılıyordu */
  ["EKSIK_BILGI", /eksik|girilmemiş|girilmedi|seçilmemiş|tanimlanmamiş|missing|sunucusu bağli değil|(anahtar|adres|alan|adi|parola|şifre|kimli[gğ]i|bilgi|kova|kaynak|kullanici)[^;.,]{0,30} gerekli/],
  ["BULUNAMADI", /\b(404|410)\b|bulunamadi|not found|içerik yok/],
  /* yama 317: çıplak "5xx" değil — "smtp://sunucu:587" gibi bağlantı noktası 5xx sayılıyordu */
  ["SUNUCU_HATASI", /(http|durum|status|kod)\s*:?\s*5\d\d\b|\(5\d\d\)|\b5\d\d (internal|bad|service|gateway)|sunucu hatasi|server error|bad gateway|service unavailable|internal server|yanit veremedi/],
  ["BICIM_UYUMSUZ", /json|beklenmeyen yanit|unexpected token|okunamadi|boş (geldi|döndü|yanit)|yaniti boş|biçim|parse|kabul etmedi/],
];

/** Kodsuz bir hata iletisini sınıflar (eski kayıtlar ve eski bot için). */
export function iletidenKod(ileti: string | null | undefined): HataKodu {
  const m = String(ileti ?? "").toLocaleLowerCase("tr").replace(/ı/g, "i");
  if (!m.trim()) return "BILINMEYEN";
  for (const [kod, re] of KURALLAR) if (re.test(m)) return kod;
  return "BILINMEYEN";
}

export const hataKoduMu = (k: unknown): k is HataKodu =>
  typeof k === "string" && (HATA_KODLARI as readonly string[]).includes(k);

export interface HataAciklamasi extends HataTanimi {
  kod: HataKodu;
  /** botun ham iletisi (açıklamayla aynıysa boş) */
  ayrinti: string;
}

/** Kod (yoksa iletiden) → kullanıcıya gösterilecek açıklama. */
export function hataAcikla(kod: string | null | undefined, ileti?: string | null): HataAciklamasi {
  const k: HataKodu = hataKoduMu(kod) ? kod : iletidenKod(ileti);
  const t = HATA_KATALOGU[k];
  const ham = String(ileti ?? "").trim();
  return { kod: k, ...t, ayrinti: ham && ham !== t.ne ? ham.slice(0, 300) : "" };
}

/** Saniyeyi "14 dk önce" biçimine çevirir (nabız iletileri için). */
export function sureOnce(sn: number | null | undefined): string {
  if (sn == null || !Number.isFinite(sn)) return "hiç nabız yok";
  const s = Math.max(0, Math.round(sn));
  if (s < 60) return `${s} sn önce`;
  if (s < 3600) return `${Math.round(s / 60)} dk önce`;
  if (s < 86_400) return `${Math.round(s / 3600)} sa önce`;
  return `${Math.round(s / 86_400)} gün önce`;
}
