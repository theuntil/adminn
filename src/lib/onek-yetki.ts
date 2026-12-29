/* ══════════════════════════════════════════════════════════════
   R2 ÖNEKLERİ VE YETKİ KURALLARI

   ⚠ BU DOSYA HİÇBİR ŞEY IMPORT ETMİYOR — öyle kalsın.
     Kurallar `lib/r2.ts` içindeyken AWS SDK'ya bağlıydılar ve
     tek başına sınanamıyorlardı. Oysa sınanması gereken tam
     onlar: yükleme ucunun kime ne izni verdiği.
   ══════════════════════════════════════════════════════════════ */

/*
 * ⚠ `kapak` AYRI KLASÖRDE — `library` İÇİNE KOYMAYIN.
 *   Kategori kapakları medya kitaplığına yazılıyordu ve
 *   kitaplık haber görselleri için kullanılıyor: yönetici
 *   haber için görsel ararken kapakları, kapak ararken
 *   haberleri eliyordu. Reklamda da aynı gerekçeyle ayrı
 *   klasör var.
 */
/*
 * ⚠ `konu` DA AYRI KLASÖRDE.
 *   Konu dosyalarının medyası (arşiv fotoğrafları, kişi
 *   portreleri) haber kitaplığına karışmamalı: yönetici haber
 *   için görsel ararken dosya arşivini elemek zorunda kalırdı.
 *   Üstelik silme kuralı da bu önekten türüyor — `konu` silinince
 *   yalnızca kendi dosyaları kuyruğa girsin.
 *
 * ⚠ YENİ ÖNEK ÜÇ YERDE TANINMALI:
 *   1. burası, 2. `kurulum.sql` içindeki
 *   `enqueue_storage_deletion` düzenli ifadesi,
 *   3. `haber-bot/src/media/storage.ts` → `SILINEBILIR_ONEK`.
 *   Biri eksikse dosyalar R2'de ÖKSÜZ kalır.
 */
/*
 * ┌─ `varlik/` — ALAN GÖRSELLERİ ⚠️ ──────────────────────────────┐
 * │ Logo, site simgesi, paylaşım görseli, uygulama görselleri,   │
 * │ kaynak logoları, kişi ve profil fotoğrafları, posta şablon   │
 * │ görseli. Bunlar `library/` önekine yazılıyor ve bir kısmı    │
 * │ Medya sayfasına (`library_media`) da kaydediliyordu: Medya,  │
 * │ yöneticinin KENDİ yüklediği dosyaların yeri olmaktan çıkıp   │
 * │ her alanın çöplüğü olmuştu. Artık ayrı önek, kitaplık kaydı  │
 * │ yok; dosya kaydedildiği alana ait ve alan değişince/silinince│
 * │ veritabanı eskisini silme kuyruğuna atıyor (kurulum yama 276,│
 * │ bölüm 11).                                                    │
 * └──────────────────────────────────────────────────────────────┘
 */
export const ONEKLER =
  ["avatar", "library", "editor", "mail", "haber", "reklam", "kapak", "konu", "varlik", "profilkapak"] as const;
export type Onek = (typeof ONEKLER)[number];

/*
 * ┌─ 50: KİŞİNİN KENDİ KAPAĞI `kapak/<uid>/` (profilkapak) ⚠️ ───────┐
 * │ Davetle gelen ekip üyesi profil kapağını kaydedemiyordu: akış   │
 * │ `kapak` önekini kullanıyordu, o önek KATEGORİ kapakları için    │
 * │ (ortak klasör, `kategori.yonet` izni). Yazar 403 alıyordu;      │
 * │ izni olanın anahtarı da (`kapak/<damga>-…`) kişiye özel         │
 * │ olmadığı için veritabanı reddediyordu (`profil_gorsel_ayarla`   │
 * │ yalnız `kapak/<kendi-uid>/…` kabul eder). Kişinin kendi kapağı  │
 * │ ayrı önek: `profilkapak` → `kapak/<uid>/…`; oturumlu her ekip   │
 * │ üyesi, YALNIZ kendi klasörü. Kategori kapağı aynen kalıyor.     │
 * └──────────────────────────────────────────────────────────────────┘
 */
export const PROFIL_KAPAK_KLASORU = "kapak";
const KISI_KLASORU = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\//i;

/** Kişiye özel öneklerin R2 klasörü (`profilkapak` → `kapak`; diğerleri kendi adı) */
export function onekKlasoru(onek: Onek): string {
  return onek === "profilkapak" ? PROFIL_KAPAK_KLASORU : onek;
}

/*
 * ┌─ 46: REKLAM GÖRSELİ "kg/" KLASÖRÜNDE ⚠️ ───────────────────────┐
 * │ Görsel `reklam/<damga>-<dosya-adı>` anahtarıyla yükleniyordu.  │
 * │ Reklam engelleyiciler (Türkçe listeler) adresinde "reklam"     │
 * │ geçen her isteği tarayıcıda engelliyor: net::ERR_BLOCKED_BY_   │
 * │ CLIENT. Yükleme başarılı görünüyor, ama görsel ne panelde ne    │
 * │ sitede çıkıyordu. Klasör nötr (`kg/` = kampanya görseli), dosya │
 * │ adı yok (ölçü gibi "300x250" sözcükleri de süzgece takılıyor).  │
 * │ Önek adı (izin kuralı) yine `reklam`; eski `reklam/` anahtarlar │
 * │ bot tarafından `kg/`'ye taşınıyor (media/reklam-anahtar.ts).   │
 * └──────────────────────────────────────────────────────────────────┘
 */
export const REKLAM_KLASORU = "kg";

/*
 * 46: DİĞER ÖNEKLERDE DOSYA ADI ANAHTARA GİRİYOR (kitaplıkta ad olarak görünür).
 * Adda "banner", "reklam", "ads", "sponsor" ya da 728x90 gibi bir ölçü varsa
 * herkese açık adres aynı süzgeçlere takılır; o parçalar anahtardan çıkarılır.
 * Ad, yalnız [a-z0-9-] parçalarından oluşan temizlenmiş taban (uzantısız) olmalı.
 */
const ENGEL_SOZCUKLERI = new Set([
  "ad", "ads", "adv", "advert", "adverts", "advertise", "advertising", "advertisement", "advertisements",
  "adserver", "adbanner", "adsense", "adservice", "pagead", "doubleclick", "banner", "banners",
  "reklam", "reklamlar", "reklami", "reklamlari", "sponsor", "sponsored", "sponsorlu", "promo", "promoted",
  "popup", "popunder", "affiliate", "tracking", "tracker", "ilan", "ilanlar",
]);
const OLCU_PARCASI = /^\d{2,4}x\d{2,4}$/;
const ENGEL_BASI = /^(reklam|banner|advert|sponsor|adserv|popup|doubleclick)/;

export function engelsizDosyaAdi(taban: string): string {
  return taban.split("-")
    .filter((p) => p !== "" && !ENGEL_SOZCUKLERI.has(p) && !ENGEL_BASI.test(p) && !OLCU_PARCASI.test(p))
    .join("-");
}

/* ══════════════════════════════════════════════════════════════
   ÖNEK YETKİ TABLOSU — POST ve DELETE AYNI TABLOYU OKUYOR

   ┌─ KURALLAR İKİ YERDE YAZILIYDI VE AYRIŞMIŞLARDI ⚠️ ────────┐
   │ `/api/yukleme` POST tarafında önek başına rol kuralı       │
   │ vardı; DELETE tarafında ise elle yazılmış bir liste:        │
   │                                                              │
   │   key.startsWith(`avatar/${uid}/`) ||                       │
   │   key.startsWith(`editor/${uid}/`) ||                       │
   │   key.startsWith(`mail/${uid}/`)                            │
   │                                                              │
   │ Sonuç: `library/`, `kapak/`, `konu/`, `reklam/` öneklerinin │
   │ YARIDA KALAN YÜKLEMESİ HİÇ TEMİZLENMİYORDU. `r2Vazgec`      │
   │ 403 alıyor, `fetch` 403'te hata atmadığı ve dönen değer     │
   │ okunmadığı için de kimse farkına varmıyordu — dosyalar      │
   │ R2'de sessizce birikiyordu.                                  │
   │                                                              │
   │ Etkilenen ekranlar ölçüldü: Kategori kapağı · Marka ·       │
   │ Medya kitaplığı · Kullanıcı fotoğrafı · Mail eki ·          │
   │ Konu kapağı · Konu medyası. Yani HEPSİ.                     │
   │                                                              │
   │ ⚠ YENİ ÖNEK EKLERKEN YALNIZCA BU TABLOYA EKLE.             │
   │   İki tarafa ayrı kural yazmak bu hatayı geri getirir.      │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

/*
 * ┌─ yama 315: KURAL İZİNLERDEN, ROL MERDİVENİNDEN DEĞİL ⚠️ ─────────┐
 * │ Eskiden reader 0 · author 1 · editor 1 · admin 3 merdiveni ve    │
 * │ reklam için ayrı bayrak vardı. Roller artık veritabanında        │
 * │ (editör, moderatör, analist, panelden eklenen rol): önek başına  │
 * │ hangi izin gerektiği yazılı. İzinler oturumun                    │
 * │ `benim_yetkilerim()` yanıtından (iki adım kapısı veritabanında). │
 * └──────────────────────────────────────────────────────────────────┘
 * `izin`: biri yeter · `null`: oturumlu herkes (kişiye özel klasörde) ·
 * `kendi`: "kendi" kapsamı da yeter · `silme`: SİLMEK için gereken
 * (tam kapsam; yazar başkasının haber dosyasını silememeli).
 */
type IzinKumesi = Readonly<Record<string, "hepsi" | "kendi">>;

const ONEK_KURAL: Record<Onek, {
  izin: readonly string[] | null;
  kendi?: boolean;
  /** Anahtar `{onek}/{kullaniciId}/…` biçiminde mi */
  kisiyeOzel: boolean;
  /** Verilirse SİLMEK için bu izinlerden biri TAM kapsamla gerekir */
  silme?: readonly string[];
}> = {
  /*
   * ⚠ REKLAM HESABI DA KENDİ FOTOĞRAFINI YÜKLER (yama 276). Klasör kişiye
   *   özel (`avatar/<kendi-id>/`), başkasının dosyasına dokunamaz.
   */
  avatar:  { izin: null, kisiyeOzel: true },
  /* yazarın kendi haber medyası (kişiye özel) */
  editor:  { izin: ["haber.yaz"], kendi: true, kisiyeOzel: true },
  /* kurumsal posta eki: kendi kutusunu kullanan her ekip üyesi, kendi klasörü */
  mail:    { izin: null, kisiyeOzel: true },
  library: { izin: ["medya.yonet"], kisiyeOzel: false },
  kapak:   { izin: ["kategori.yonet"], kisiyeOzel: false },
  /* 50: kişinin kendi profil kapağı (davet akışı) — `kapak/<kendi-uid>/`, kategori kapağından ayrı */
  profilkapak: { izin: null, kisiyeOzel: true },
  /*
   * ┌─ YAZAR BAŞKA HABERİN DOSYASINI EZEBİLİYORDU ⚠️ (yama 276 · Y3) ┐
   * │ Yolu artık SUNUCU üretiyor: `admin_medya_yolu` yalnız            │
   * │ düzenleyebildiği haber için yol veriyor ve her yol benzersiz.    │
   * │ ⚠ SİLME TAM KAPSAMDA: yazar başkasının haber dosyasını silemez.  │
   * └──────────────────────────────────────────────────────────────────┘
   */
  haber:   { izin: ["haber.yaz"], kendi: true, kisiyeOzel: false, silme: ["haber.yaz", "medya.yonet"] },
  konu:    { izin: ["kategori.yonet"], kisiyeOzel: false },
  reklam:  { izin: ["reklam.yonet"], kendi: true, kisiyeOzel: false },
  /* alan görselleri: logo ve marka (ayarlar), kişi (konu), kaynak logosu, profil (ekip), posta şablonu */
  varlik:  { izin: ["ayar.yonet", "kategori.yonet", "ekip.yonet", "kullanici.yonet", "posta.yonet"], kisiyeOzel: false },
};

function izinli(izinler: IzinKumesi, liste: readonly string[], kendi: boolean): boolean {
  return liste.some((i) => izinler[i] === "hepsi" || (kendi && izinler[i] === "kendi"));
}

/** Panel izni var mı (en az bir izin) — oturumlu okur panelden yükleyemez */
function panelde(izinler: IzinKumesi): boolean {
  return Object.keys(izinler).length > 0;
}

/** Bu izinlerle bu öneke YAZMA hakkı var mı */
export function onekYazabilir(onek: Onek, izinler: IzinKumesi): boolean {
  const k = ONEK_KURAL[onek];
  if (!k || !panelde(izinler)) return false;
  return k.izin === null || izinli(izinler, k.izin, k.kendi === true);
}

/**
 * Anahtarın hangi öneke ait olduğu.
 *
 * ⚠ `haber` ÖNEKİNİN ANAHTARI `news/` İLE BAŞLIYOR.
 *   Bot düzeniyle uyum için haber medyası
 *   `news/YYYY/MM/DD/{id}/dosya` yolunda duruyor; önek adıyla
 *   anahtar öneki aynı DEĞİL. Ad eşlemesi yapan bir döngü bu
 *   öneki hiç bulamaz.
 */
export function anahtarinOneki(key: string): Onek | null {
  if (key.startsWith("news/")) return "haber";
  const ilk = key.split("/")[0] ?? "";
  if (ilk === REKLAM_KLASORU) return "reklam";
  /* 50: `kapak/<uid>/…` kişinin kendi kapağı; kategori kapağı `kapak/<damga>-…` (alt klasörsüz) */
  if (ilk === PROFIL_KAPAK_KLASORU && KISI_KLASORU.test(key.slice(ilk.length + 1))) return "profilkapak";
  /* `profilkapak/` diye bir klasör yok (anahtarı `kapak/<uid>/`) */
  if (ilk === "profilkapak") return null;
  return (ONEKLER as readonly string[]).includes(ilk) ? (ilk as Onek) : null;
}

/**
 * Bu rol, bu anahtarı SİLEBİLİR mi (yarıda kalan yükleme temizliği).
 *
 * Yazma hakkının aynısı + kişiye özel öneklerde "kendi klasörü"
 * kuralı. Ortak klasörlerde (kitaplık, kapak, konu, reklam)
 * anahtar kullanıcıya bağlı değil; orada rol kuralı tek ölçüt.
 */
export function anahtarSilebilir(
  key: string, izinler: IzinKumesi, userId: string,
): boolean {
  /*
   * ⚠ ÖNCE YOL ÇIKMA DENETİMİ.
   *   `startsWith` tek başına yetmiyordu:
   *     avatar/<kendi-uid>/../../library/kurumsal-logo.svg
   *   hem eski denetimden hem `r2Sil` deseninden geçiyordu.
   */
  if (!key || key.includes("..") || key.includes("\\") || key.startsWith("/")) {
    return false;
  }
  const onek = anahtarinOneki(key);
  if (!onek) return false;
  if (!onekYazabilir(onek, izinler)) return false;

  const k = ONEK_KURAL[onek];
  if (k.silme && !izinli(izinler, k.silme, false)) return false;
  if (k.kisiyeOzel) return key.startsWith(`${onekKlasoru(onek)}/${userId}/`);
  return true;
}
