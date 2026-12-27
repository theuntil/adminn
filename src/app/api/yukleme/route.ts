import { NextResponse, type NextRequest } from "next/server";
import { createAuthedClient } from "@/lib/supabase/server";
import { oturumIzinleri } from "@/lib/admin";
import {
  imzaliYukleme, r2Sil, onekYazabilir, anahtarSilebilir, type Onek,
} from "@/lib/r2";
import { jsonGovde } from "@/lib/govde";
import { ayniKoken } from "@/lib/posta-servisi";
import { hizSiniri } from "@/lib/rate-limit";

/**
 * POST /api/yukleme
 *
 * İmzalı bir R2 yükleme adresi döndürür. Dosyanın kendisi buradan
 * GEÇMEZ — tarayıcı doğrudan R2'ye PUT eder.
 *
 * ┌─ YETKİ BURADA KONTROL EDİLİR ⚠️ ───────────────────────────┐
 * │ İmzalı adres, alan kişiye bucket'a yazma hakkı verir. Bu     │
 * │ yüzden imza üretmeden ÖNCE oturum ve rol doğrulanır:         │
 * │   avatar  → giriş yapmış herkes (kendi klasörüne)            │
 * │   library → yalnızca editör/yönetici                          │
 * │   editor  → yazma yetkisi olanlar (kendi klasörüne)          │
 * │                                                                │
 * │ Kullanıcı klasörü sunucuda oturumdan alınır, istemciden      │
 * │ GELMEZ — yoksa herkes başkasının klasörüne yazabilirdi.       │
 * └────────────────────────────────────────────────────────────────┘
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  /* 56: imzalı yükleme adresi yalnız panelin kendi sayfasından (öteki durum değiştiren uçlarla aynı köken denetimi) */
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  let govde: {
    onek?: string; contentType?: string; bytes?: number; fileName?: string;
    articleId?: string;
    /** 74: konu arşivi — dosya konunun klasörüne */
    konuId?: string;
  };
  try {
    govde = await jsonGovde(req);
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const onek = govde.onek as Onek | undefined;
  if (!onek
      || !["avatar", "library", "editor", "mail", "haber", "reklam", "kapak", "konu", "varlik", "profilkapak"]
          .includes(onek)) {
    return NextResponse.json({ error: "Geçersiz önek" }, { status: 400 });
  }

  const sb = await createAuthedClient();
  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;
  if (!user) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  /* 65: kişi başına 10 dakikada en çok 200 imza (100 görsellik galeri rahat sığar). Sınırsızdı: ele geçirilmiş bir hesap
     sınırsız imza alıp depoya (her biri 10 MB'a kadar) dosya yığabiliyordu. */
  const bekle = hizSiniri("yukleme-imza", user.id, 200, 600_000);
  if (bekle !== null) {
    return NextResponse.json({ error: `Çok fazla yükleme isteği; ${bekle} sn sonra yeniden dene` },
      { status: 429, headers: { "retry-after": String(bekle) } });
  }

  /*
   * ⚠ ETKİN İZİN, HAM ROL DEĞİL (yama 276 · bölüm 21, yama 315).
   *   `my_profile.role` tablodaki ham değer: iki adımlı doğrulaması açık bir yöneticinin
   *   yalnız şifreyle (aal1) açılmış oturumu da "admin" görünüyordu — çalınmış şifreyle imzalı
   *   yükleme adresi ve SİLME alınabiliyordu. `benim_yetkilerim()` veritabanının kararı:
   *   rolün iki adım kapısı geçilmediyse izin boş döner.
   */
  /* yama 315: oturumun İZİNLERİ (iki adım kapısı dahil: kapı kapalıysa izin boş döner) */
  const izinler = await oturumIzinleri(sb);

  /*
   * ┌─ KURAL TABLOSU `lib/r2.ts` İÇİNDE ⚠️ ──────────────────────┐
   * │ Burada önek başına elle yazılmış sekiz `if` vardı ve       │
   * │ aşağıdaki DELETE'te BAŞKA bir liste duruyordu. İkisi       │
   * │ ayrışmıştı: `library`, `kapak`, `konu` ve `reklam`         │
   * │ öneklerinin yarıda kalan yüklemesi hiç temizlenmiyordu.    │
   * │                                                              │
   * │ Artık tek tablo: `ONEK_KURAL`. Yeni önek eklerken          │
   * │ yalnızca orayı güncelliyorsun.                              │
   * └──────────────────────────────────────────────────────────────┘
   */
  if (!onekYazabilir(onek, izinler)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
  }

  /*
   * ⚠ HABER MEDYASININ YOLUNU SUNUCU ÜRETİYOR (yama 276 · Y3).
   *   İstemci yalnız haberin kimliğini ve özgün dosya adını
   *   gönderiyor; yol `admin_medya_yolu` ile oturum sahibinin
   *   yetkisiyle üretiliyor (yönetici değilse veritabanı reddeder)
   *   ve her yüklemede benzersiz — var olan bir dosyanın üzerine
   *   yazılamıyor.
   */
  let sunucuYolu: string | undefined;
  if (onek === "haber") {
    const makale = String(govde.articleId ?? "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(makale)) {
      return NextResponse.json({ error: "Haber kimliği gerekli" }, { status: 400 });
    }
    const { data: yol, error: yolHata } = await sb.rpc("admin_medya_yolu", {
      p_article_id: makale,
      p_ad: String(govde.fileName ?? "dosya").slice(0, 120),
    });
    if (yolHata || typeof yol !== "string") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }
    sunucuYolu = yol;
  }

  try {
    const sonuc = await imzaliYukleme({
      onek,
      contentType: String(govde.contentType ?? ""),
      bytes: Number(govde.bytes ?? 0),
      fileName: govde.fileName ? String(govde.fileName) : undefined,
      userId: user.id,
      sunucuYolu,
      ...(onek === "konu" && typeof govde.konuId === "string" && govde.konuId ? { konuId: govde.konuId.toLowerCase() } : {}),
    });
    return NextResponse.json(sonuc);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Yükleme adresi alınamadı";
    // Yapılandırma hatası sunucu logunda kalsın, kullanıcıya sızmasın
    if (msg.includes("S3_")) {
      console.error("[yukleme] R2 yapılandırması eksik:", msg);
      return NextResponse.json(
        { error: "Depolama yapılandırılmamış" }, { status: 503 },
      );
    }
    /* 34: botun iç köprüsü geçici olarak yanıt vermiyorsa (yeniden başlıyor) 503: tarayıcı bir kez yeniden dener */
    if (/^(Bot yanıt vermedi|Depolama köprüsü yok|Depolama isteği başarısız \(5\d\d\))/.test(msg)) {
      return NextResponse.json({ error: msg }, { status: 503 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

/**
 * DELETE /api/yukleme?key=...
 *
 * Yükleme yarıda kalınca artık dosyayı temizler. Kalıcı silmeler
 * `storage_deletions` kuyruğundan gider; bu yalnızca kullanıcının
 * o an yüklediği ve vazgeçtiği dosya için.
 */
export async function DELETE(req: NextRequest) {
  /* 56: silme yalnız panelin kendi sayfasından (başka siteden gelen istek reddedilir) */
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const key = req.nextUrl.searchParams.get("key") ?? "";

  const sb = await createAuthedClient();
  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;
  if (!user) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }
  /* 65: silmede de kişi başına sınır (10 dakikada 200) */
  const bekleSil = hizSiniri("yukleme-sil", user.id, 200, 600_000);
  if (bekleSil !== null) {
    return NextResponse.json({ error: `Çok fazla silme isteği; ${bekleSil} sn sonra yeniden dene` },
      { status: 429, headers: { "retry-after": String(bekleSil) } });
  }

  /* POST ile aynı: oturumun izinleri (iki adımlı doğrulama dahil) */
  const izinler = await oturumIzinleri(sb);

  /*
   * ┌─ ESKİDEN YALNIZCA ÜÇ ÖNEK SİLİNEBİLİYORDU ⚠️ ──────────────┐
   * │ Burada şu liste vardı:                                      │
   * │   avatar/<uid>/ · editor/<uid>/ · mail/<uid>/               │
   * │                                                              │
   * │ Oysa `r2Vazgec` çağıran YEDİ ekranın hiçbiri bu üç öneki   │
   * │ kullanmıyordu: kategori kapağı `kapak/`, marka ve mail eki │
   * │ `library/`, konu kapağı ve arşivi `konu/`. Hepsi 403        │
   * │ alıyordu ve `fetch` 403'te hata atmadığı için sessizce      │
   * │ geçiyordu — her vazgeçilen yükleme R2'de kalıyordu.         │
   * │                                                              │
   * │ `anahtarSilebilir` yol çıkma denetimini, önek tanımayı ve  │
   * │ rol kuralını birlikte yapıyor; POST ile aynı tablodan       │
   * │ okuyor.                                                       │
   * └──────────────────────────────────────────────────────────────┘
   */
  if (!anahtarSilebilir(key, izinler, user.id)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
  }

  /*
   * ⚠ KULLANIMDAKİ HABER DOSYASI SİLİNMİYOR (yama 276 · Y3).
   *   Bu uç yarıda kalan yüklemeyi temizlemek için ("vazgeç").
   *   Yayındaki bir haberin görselini anında silmek, CDN'de 1 yıl
   *   önbellekte duran adresi kırardı. Kayıtlı medyanın silinmesi
   *   veritabanı üzerinden (silme kuyruğu) yapılıyor.
   */
  if (key.startsWith("news/")) {
    if (!/^news\/\d{4}\/\d{2}\/\d{2}\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/.test(key)) {
      return NextResponse.json({ error: "Geçersiz anahtar" }, { status: 400 });
    }
    /*
     * 73: haber medyası (media) ve haber METNİNDEKİ görsel, video, ses, dosya (haber_govde_gorselleri) birlikte
     *     soruluyor (admin_haber_anahtari_kullanimda, yama 351). Önceden yalnız media soruluyordu: metindeki bir dosya
     *     anahtarını bilen, haber yazma yetkili biri onu silebiliyordu.
     */
    const { data: kullanimda, error: sorguHata } = await sb.rpc("admin_haber_anahtari_kullanimda", { p_key: key });
    if (sorguHata || typeof kullanimda !== "boolean") {
      return NextResponse.json({ error: "Denetlenemedi" }, { status: 503 });
    }
    if (kullanimda) {
      return NextResponse.json({ error: "Dosya kullanımda" }, { status: 409 });
    }
  }

  /*
   * ┌─ KULLANIMDAKİ ORTAK DOSYA ANINDA SİLİNMİYOR ⚠️ ──────────────┐
   * │ "Vazgeç" bu uçla yüklediği ama kaydetmediği dosyayı siliyor. │
   * │ Ortak öneklerde (alan görseli, kitaplık, kapak, reklam, konu)│
   * │ anahtar bir yere kaydedilmişse silmek o alanı kırık bırakırdı│
   * │ — veritabanına soruluyor (`admin_anahtar_kullanimda`). Kişiye│
   * │ özel öneklerde (avatar, editor, mail) yalnız sahibi siliyor. │
   * └──────────────────────────────────────────────────────────────┘
   */
  /* 46: reklam görseli "kg/" klasöründe (eski "reklam/" anahtarlar da) — kullanımdaysa silinmez */
  if (/^(varlik|library|kapak|reklam|kg|konu)\//.test(key)) {
    const { data: yer, error: yerHata } = await sb.rpc("admin_anahtar_kullanimda", { p_key: key });
    if (yerHata) {
      return NextResponse.json({ error: "Denetlenemedi" }, { status: 503 });
    }
    if (typeof yer === "string" && yer) {
      return NextResponse.json({ error: `Dosya kullanımda: ${yer}` }, { status: 409 });
    }
  }

  try {
    await r2Sil(key);
    return NextResponse.json({ ok: true });
  } catch {
    // Silinemese de kullanıcıyı bekletme; yetim tarayıcı yakalar
    return NextResponse.json({ ok: false });
  }
}
