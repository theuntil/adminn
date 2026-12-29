import "server-only";

/**
 * CLOUDFLARE R2 — İMZALI YÜKLEME
 *
 * ┌─ DOSYA SUNUCUDAN GEÇMEZ ⚠️ ────────────────────────────────┐
 * │ Tarayıcı dosyayı DOĞRUDAN R2'ye yükler. Next.js yalnızca    │
 * │ kısa ömürlü bir imzalı adres üretir.                        │
 * │                                                              │
 * │ Neden: 10 MB'lık bir görseli önce sunucuya, oradan R2'ye     │
 * │ göndermek iki kat bant genişliği ve sunucuda bellek demek.   │
 * │ Vercel/Dokploy'da istek gövdesi sınırı da var.               │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌─ 30m: R2 ANAHTARLARI PANELDE BİLE YOK ⚠️ ─────────────────┐
 * │ Depolama bilgisi Servisler › Altyapı › Depolama'da (kasada  │
 * │ şifreli); kasayı yalnız bot çözüyor. İmzayı bot üretiyor:    │
 * │ panel yetki kararını (kim, hangi öneke, ne kadar) burada     │
 * │ veriyor, anahtar yolunu kuruyor ve iç köprüden (127.0.0.1,   │
 * │ açılış başına sır) yalnız imzalı adresi alıyor. Köprü yolu,  │
 * │ türü ve boyutu ayrıca denetliyor.                            │
 * └──────────────────────────────────────────────────────────────┘
 */

/*
 * ⚠ TİPİ ELLE GENİŞLETME.
 * Önce `| "reklam"` diye eklemiştim; tip genişledi ama
 * `SINIR` tablosu ve klasör kuralları o değeri tanımıyordu.
 * Kaynak dizi tek doğru yer.
 */
/*
 * ┌─ ÖNEK KURALLARI AYRI MODÜLDE ⚠️ ───────────────────────────┐
 * │ `ONEKLER`, rol merdiveni ve önek başına yetki kuralı artık │
 * │ `lib/onek-yetki.ts` içinde: HİÇBİR şey import etmeyen saf  │
 * │ bir modül.                                                   │
 * │                                                              │
 * │ Sebep: kurallar bu dosyada dururken AWS SDK'ya bağlıydılar  │
 * │ ve tek başına sınanamıyorlardı. Oysa sınanması gereken tam  │
 * │ onlar — yükleme ucunun YETKİ kararı. Ayrıldıktan sonra     │
 * │ 46 durumluk tablo sınavı yazılabildi (`onek-yetki.sinav`).  │
 * │                                                              │
 * │ Buradan yeniden dışa veriliyor ki çağıran dosyalar          │
 * │ değişmesin.                                                   │
 * └──────────────────────────────────────────────────────────────┘
 */
export {
  ONEKLER, onekYazabilir, anahtarinOneki, anahtarSilebilir,
} from "./onek-yetki";
export type { Onek } from "./onek-yetki";
import { randomBytes } from "node:crypto";
import { ONEKLER, REKLAM_KLASORU, engelsizDosyaAdi, onekKlasoru, type Onek } from "./onek-yetki";
import { indirilsinMi, turUzantisi, yuklemeTuruSorunu } from "./yukleme-turu";

/*
 * Kabul edilen türler, uzantıları, hangi önekte geçtikleri ve indirilecek (tarayıcıda açılmayacak) olanlar:
 * `lib/yukleme-turu.ts` (73 · botun imza köprüsüyle aynı dosya). Haber metnine video, ses ve belge de girer.
 *
 * ┌─ SVG KALDIRILDI ⚠️ ─────────────────────────────────────┐
 * │ SVG bir BELGEDİR: içinde `<script>` ve `onload`         │
 * │ taşıyabilir ve CDN kökeninde açıldığında çalışır.       │
 * │ Site paketinde (`kuzeybati-web/src/lib/r2.ts`) bu tür   │
 * │ zaten kaldırılmıştı; panelde kalmıştı. Fark şunu        │
 * │ açıyordu: `reklam` rolündeki bir hesap                   │
 * │ `reklam/<damga>-logo.svg` imzası alıp betik taşıyan bir │
 * │ SVG yükleyebiliyor, dosya da `immutable` önbellekle     │
 * │ yayımlanıyordu.                                          │
 * │ ⚠ Geri eklenecekse önce CDN'de                           │
 * │   `Content-Disposition: attachment` zorunlu.            │
 * └───────────────────────────────────────────────────────────┘
 */

/** Önek başına en büyük dosya. Video yalnızca `editor` altında. */
const SINIR: Record<Onek, number> = {
  /* Haber medyası: video da olabiliyor, kitaplıkla aynı sınır */
  haber: 200 * 1024 * 1024,
  /*
   * Reklam görselleri istemcide küçültülüyor; 8 MB fazlasıyla
   * yeter ve yanlışlıkla dev dosya yüklenmesini engelliyor.
   */
  reklam: 8 * 1024 * 1024,
  avatar: 5 * 1024 * 1024,
  library: 10 * 1024 * 1024,
  /* Kapak bir arka plan görseli; kitaplıkla aynı sınır yeter */
  kapak: 10 * 1024 * 1024,
  /* 50: kişinin kendi profil kapağı (tarayıcıda 1500×500 JPEG'e kırpılıyor) */
  profilkapak: 10 * 1024 * 1024,
  editor: 100 * 1024 * 1024,
  /* Mail eki: sağlayıcıların çoğu 25 MB'ı reddediyor, 20'de kal */
  mail: 20 * 1024 * 1024,
  /*
   * Konu arşivi (74): görsel, video ve ses. Önek sınırı en büyük aile (video 200 MB); aile sınırları (görsel 20 MB,
   * ses 100 MB) yuklemeTuruSorunu'nda, kayıtta yeniden veritabanında (admin_konu_medya_ekle).
   */
  konu: 200 * 1024 * 1024,
  varlik: 10 * 1024 * 1024,
};

/** Botun iç köprüsü (süreç yöneticisi verir; panel R2 anahtarını görmez) */
async function depo<T>(islem: "imzala" | "sil" | "sina" | "durum" | "cors-oku" | "cors-yaz" | "cors-sina", veri: Record<string, unknown> = {}): Promise<T> {
  const url = process.env.POSTA_KOPRU_URL?.replace(/\/+$/, "");
  const sir = process.env.POSTA_KOPRU_SIRRI;
  if (!url || !sir) {
    throw new Error("Depolama köprüsü yok: panel yönetim konteynerinin dışında çalışıyor (bot süreci gerekli).");
  }
  let r: Response;
  try {
    r = await fetch(`${url}/depo/v1/${islem}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-kb-kopru": sir },
      body: JSON.stringify(veri),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("Bot yanıt vermedi (depolama imzası alınamadı); birkaç saniye sonra yeniden dene.");
  }
  const j = (await r.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!r.ok) throw new Error(j?.error || `Depolama isteği başarısız (${r.status})`);
  return j as T;
}

export interface YuklemeIstegi {
  onek: Onek;
  contentType: string;
  bytes: number;
  /** avatar ve editor için zorunlu: dosya kullanıcının klasörüne gider */
  userId?: string;
  /** Özgün ad — yalnızca uzantı ve okunabilirlik için */
  fileName?: string;
  /**
   * `haber` öneki için SUNUCUNUN ürettiği yol (`admin_medya_yolu`).
   * İstemcinin gönderdiği yol kabul edilmiyor (yama 276 · Y3).
   */
  sunucuYolu?: string;
  /** 74: `konu` öneki — dosya konunun klasörüne gider (konu/<konu>/…); kaydı veritabanı klasörle eşleştirir */
  konuId?: string;
}

export interface YuklemeYaniti {
  url: string;
  key: string;
  publicUrl: string;
  expiresIn: number;
  /**
   * 73: tarayıcının PUT'ta AYNEN göndermesi gereken başlıklar. Belgelerde `Content-Disposition: attachment`
   * imzaya giriyor (SignedHeaders: content-disposition;content-length;host); gönderilmezse R2
   * SignatureDoesNotMatch (403) verir. Kova CORS kuralı AllowedHeaders ["*"] — ön istek geçer.
   */
  basliklar?: Record<string, string>;
}

/** Dosya adını anahtara girecek hâle getirir */
function temizAd(ad: string | undefined, uzanti: string): string {
  const taban = (ad ?? "dosya")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   // aksanları at
    .replace(/\.[^.]+$/, "")                            // uzantıyı at
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  /* 46: reklam engelleyicilerin adres süzgecine takılan parçalar çıkarılır (onek-yetki.ts) */
  const temiz = engelsizDosyaAdi(taban).slice(0, 40).replace(/-+$/g, "");
  return `${temiz || "gorsel"}.${uzanti}`;
}

export async function imzaliYukleme(
  istek: YuklemeIstegi,
): Promise<YuklemeYaniti> {
  const { onek, contentType, bytes, userId, fileName, sunucuYolu, konuId } = istek;

  if (!ONEKLER.includes(onek)) {
    throw new Error(`Geçersiz önek: ${onek}`);
  }

  const uzanti = turUzantisi(contentType);
  if (!uzanti) {
    throw new Error(`Desteklenmeyen dosya türü: ${contentType}`);
  }
  /*
   * Video yalnız haber ve yazar klasöründe, ses yalnız haberde, belge yalnız posta ekinde ve haberde: kitaplığa ya da
   * avatar klasörüne PDF yüklenmesinin anlamı yok, yüzeyi gereksiz genişletir. Kural yol belli olunca uygulanır
   * (aşağıda yuklemeTuruSorunu); burada önek düzeyinde erken ret.
   */
  /* 75: konu arşivine belge de girer (PDF, metin, Office, ZIP; yuklemeTuruSorunu türü ve sınırı ayrıca denetler; indirilir) */
  if (!contentType.startsWith("image/") && onek !== "haber" && onek !== "mail" && !(onek === "editor" && contentType === "video/mp4")
      && !(onek === "konu" && (contentType.startsWith("video/") || contentType.startsWith("audio/") || indirilsinMi(contentType)))) {
    throw new Error("Bu dosya türü bu klasöre yüklenemez");
  }
  if (!Number.isFinite(bytes) || bytes <= 0) {
    throw new Error("Dosya boyutu okunamadı");
  }
  if (bytes > SINIR[onek]) {
    throw new Error(
      `Dosya çok büyük: ${Math.round(bytes / 1048576)} MB · ` +
      `sınır ${Math.round(SINIR[onek] / 1048576)} MB`,
    );
  }

  // avatar, editor, mail ve kişinin kendi kapağı (50: profilkapak → kapak/<uid>/) kullanıcı klasörüne yazar
  const kullaniciliOnek = onek === "avatar" || onek === "editor" || onek === "mail" || onek === "profilkapak";
  if (kullaniciliOnek && !userId) {
    throw new Error("Oturum bulunamadı");
  }

  /*
   * Anahtara ZAMAN DAMGASI girer.
   *
   * Aynı ada üstüne yazmak, CDN önbelleği yüzünden eski görselin
   * saatlerce görünmesine yol açıyordu. Her yükleme yeni anahtar
   * alır; eskisi silme kuyruğuna düşer.
   */
  const damga = Date.now().toString(36);
  const ad = temizAd(fileName, uzanti);

  /*
   * ⚠ "haber" ÖNEĞİNDE YOL SUNUCUDAN GELİYOR.
   *
   * Haber medyası botun kullandığı düzene yazılmalı:
   *   news/YYYY/AA/GG/{haber_id}/dosya.jpg
   * Böylece haber silinince tüm medyası tek klasörde bulunup
   * temizlenebiliyor.
   *
   * Yolu veritabanı üretiyor (`admin_medya_yolu`) ve panel
   * `fileName` olarak gönderiyor. Ama İSTEMCİYE GÜVENİLMİYOR:
   * biçim burada da doğrulanıyor. Aksi hâlde panel yetkisi olan
   * biri bucket'ta istediği yere yazabilirdi.
   */
  let key: string;
  if (onek === "haber") {
    const yol = String(sunucuYolu ?? "");
    if (!/^news\/\d{4}\/\d{2}\/\d{2}\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/.test(yol)) {
      throw new Error("Geçersiz haber medya yolu");
    }
    key = yol;
  } else if (onek === "konu" && konuId) {
    /* 74: konunun klasörü (biçim burada da doğrulanır; kayıt anahtarı konuyla eşleştirir) */
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(konuId)) throw new Error("Geçersiz konu");
    key = `konu/${konuId}/${damga}-${ad}`;
  } else if (onek === "reklam") {
    /* 46: nötr klasör ve dosya adı yok — reklam engelleyiciler "reklam" ve ölçü geçen adresi engelliyordu (onek-yetki.ts) */
    key = `${REKLAM_KLASORU}/${damga}-${randomBytes(5).toString("hex")}.${uzanti}`;
  } else {
    key = kullaniciliOnek
      ? `${onekKlasoru(onek)}/${userId}/${damga}-${ad}`
      : `${onek}/${damga}-${ad}`;
  }

  /* 73: türün öneğe, uzantıya ve aile sınırına uygunluğu (botun köprüsü de aynısını uygular) */
  const turSorunu = yuklemeTuruSorunu(key, contentType, bytes);
  if (turSorunu) throw new Error(turSorunu);

  const expiresIn = 300;   // 5 dakika: yükleme başlatmaya fazlasıyla yeter

  /*
   * İmzayı bot üretiyor (kasadaki R2 bilgisiyle). ContentLength imzaya
   * DAHİL: istemci imzayı alıp beyan ettiğinden büyük dosya yükleyemez.
   *
   * ⚠ BELGELER TARAYICIDA AÇILMASIN. PDF, ZIP, Office ve düz metin
   *   türleri `mail/` önekinde kabul ediliyor; CDN'den SATIR İÇİ
   *   sunulsaydı marka alan adımızda açılan bir PDF kimlik avı yüzeyi
   *   olurdu. Görsel ve video satır içi kalıyor, gerisi indiriliyor.
   */
  const indir = indirilsinMi(contentType);
  const imza = await depo<{ url: string; publicUrl: string; expiresIn: number }>("imzala", {
    key, contentType, bytes, disposition: indir ? "attachment" : null,
  });
  return {
    url: imza.url, key, publicUrl: imza.publicUrl || key, expiresIn: imza.expiresIn || expiresIn,
    ...(indir ? { basliklar: { "Content-Disposition": "attachment" } } : {}),
  };
}

/**
 * Doğrudan silme.
 *
 * Normalde silme `storage_deletions` kuyruğuna atılır ve botun
 * temizlik işçisi halleder — tek yerden, koruma katmanlarıyla.
 * Bu fonksiyon yalnızca YÜKLEME YARIDA KALIRSA (kullanıcı
 * vazgeçti, RPC hata verdi) artık dosyayı hemen temizlemek için.
 */
export async function r2Sil(key: string): Promise<void> {
  /*
   * ⚠ `media/` DE İZİNLİ.
   * Kullanıcı silinirken haberlerinin bot tarafından üretilmiş
   * görselleri de temizleniyor; önce yalnızca dört önek
   * kabul ediliyordu ve o dosyalar sessizce atlanıyordu.
   */
  /*
   * ┌─ YOL ÇIKMA REDDİ ⚠️ ─────────────────────────────────────┐
   * │ Desen `.` karakterine izin veriyor, yani `..` de         │
   * │ geçiyordu. Ölçüldü:                                       │
   * │   avatar/<kendi-uid>/../../library/kurumsal-logo.svg      │
   * │   1. katman (rotadaki `startsWith`) : geçiyor            │
   * │   2. katman (bu desen)              : geçiyor            │
   * │ Depolama ucu anahtarı normalize ederse kütüphanedeki     │
   * │ dosya siliniyordu. Site paketinde aynı denetim vardı,    │
   * │ panelde eksikti.                                          │
   * └────────────────────────────────────────────────────────────┘
   */
  if (key.includes("..") || key.includes("\\") || key.startsWith("/")) {
    throw new Error("Güvensiz anahtar");
  }
  /*
   * 53: botun silebildiği bütün önekler (ic/kopru.ts › SILINEBILIR ile aynı). Önce yalnız beşi vardı: vazgeçilen
   * alan görseli (varlik/), kapak, konu dosyası ve reklam görseli (kg/) "Güvensiz anahtar" diye silinmiyor, depoda
   * kalıyordu. Yetki ve "kullanımda mı" denetimi çağıran uçta (api/yukleme › DELETE, kullanici-sil).
   */
  if (!/^(news|media|kg|reklam|avatar|library|kapak|editor|mail|konu|varlik)\/[A-Za-z0-9._/-]{3,}$/.test(key)) {
    throw new Error("Güvensiz anahtar");
  }
  await depo("sil", { key });
}


/**
 * KURULUM SİHİRBAZI — DEPOLAMA SINAMASI (yama 290; 30m'den beri botta)
 *
 * Paneldeki (kasadaki) R2 bilgisiyle gerçekten yazılıp silinebiliyor mu:
 * bot küçük bir dosya yükleyip hemen siliyor. Anahtarlar ve uç adresi
 * sonuçta YOK; hata yalnız türüne göre Türkçe ipucuna çevriliyor.
 */
export interface DepolamaSinamasi {
  ok: boolean;
  adim: "ayar" | "yukle" | "sil" | "tamam";
  ms: number;
  ipucu?: string;
}

export async function r2Sina(): Promise<DepolamaSinamasi> {
  try {
    const s = await depo<{ ok: boolean; ms: number; ipucu?: string }>("sina");
    return { ok: s.ok, adim: s.ok ? "tamam" : "yukle", ms: s.ms ?? 0, ...(s.ipucu ? { ipucu: s.ipucu } : {}) };
  } catch (e) {
    return { ok: false, adim: "ayar", ms: 0, ipucu: e instanceof Error ? e.message : "Depolama sınanamadı." };
  }
}

/** yama 317: kovanın tarayıcı yüklemesine izin verdiği adresler (CORS) */
export interface CorsDurumu { ok: boolean; kaynaklar: string[]; ipucu?: string }

export async function r2CorsOku(): Promise<CorsDurumu> {
  try { return await depo<CorsDurumu>("cors-oku"); }
  catch (e) { return { ok: false, kaynaklar: [], ipucu: e instanceof Error ? e.message : "Kova ayarı okunamadı" }; }
}

export async function r2CorsYaz(kaynaklar: string[]): Promise<CorsDurumu> {
  try { return await depo<CorsDurumu>("cors-yaz", { kaynaklar }); }
  catch (e) { return { ok: false, kaynaklar, ipucu: e instanceof Error ? e.message : "Kova ayarı yazılamadı" }; }
}

/**
 * 35: tarayıcı yükleme izni sınaması — bot kovanın uç adresine tarayıcının ön isteğini (OPTIONS) gönderir; anahtar
 * yetkisi gerekmez ("Object Read & Write" anahtarla da çalışır). kaydet: nabız bu listeyi izler.
 */
export interface CorsSinamasi { ok: boolean; sonuclar: Array<{ kaynak: string; izinli: boolean }>; ipucu?: string }
export async function r2CorsSina(kaynaklar: string[], kaydet: boolean): Promise<CorsSinamasi> {
  try { return await depo<CorsSinamasi>("cors-sina", { kaynaklar, kaydet }); }
  catch (e) { return { ok: false, sonuclar: [], ipucu: e instanceof Error ? e.message : "Yükleme izni sınanamadı" }; }
}

/** Depolamanın durumu (sır yok): panelde ayarlı mı, kaynağı, CDN kökü */
export async function depoDurumu(): Promise<{ hazir: boolean; kaynak: string; sorun: string | null; cdnBase: string; kova: string | null } | null> {
  try { return await depo("durum"); } catch { return null; }
}
