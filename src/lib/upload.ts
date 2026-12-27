"use client";

/**
 * R2'YE YÜKLEME — İSTEMCİ TARAFI
 *
 * İki adım:
 *   1. Sunucudan imzalı adres al (`POST /api/yukleme`)
 *   2. Dosyayı DOĞRUDAN R2'ye PUT et
 *
 * Dosya Next.js sunucusundan geçmez.
 *
 * ┌─ 34: GEÇİCİ HATADA YENİDEN DENENİR ⚠️ ─────────────────────────┐
 * │ Mobil ağ kesintisi, R2'nin anlık 5xx/429'u ya da bot yeniden    │
 * │ başlarken imza ucunun 503'ü yüklemeyi düşürüyordu; kullanıcı    │
 * │ dosyayı yeniden seçmek zorunda kalıyordu. İmza alma bir kez,     │
 * │ PUT iki kez (1 sn, 3 sn sonra) yeniden denenir; imza 4 dakikayı  │
 * │ geçtiyse (300 sn geçerli) yenisi alınır. 10 dakikalık zaman      │
 * │ aşımı ve kalıcı hatalar (403, 413, imza) yeniden denenmez.       │
 * │ Ara denemeler hata günlüğüne yazılmaz; yalnız son hata.          │
 * └──────────────────────────────────────────────────────────────────┘
 */

import { hataKaydet, KayitliHata } from "@/lib/hata-gunlugu";
import { yuklemeBasla, yuklemeBit, yuklemeIlerle } from "@/lib/yukleme-durumu";

/**
 * R2'nin hata yanıtı (XML: <Code>, <Message>) → kısa Türkçe ileti.
 * ⚠ Ağ hatası (durum 0): tarayıcı CORS engelini de ağ kopmasını da aynı bildiriyor. 35: r2Yukle bu durumda
 *   nedeni sunucuya sordurur (yuklemeTanisi → taniIletisi); bu metin yalnız sorulamadığında görünür.
 */
export function yuklemeHatasi(durum: number, govde: string): KayitliHata {
  const kod = /<Code>([^<]{1,60})<\/Code>/.exec(govde)?.[1] ?? "";
  const ileti = /<Message>([^<]{1,300})<\/Message>/.exec(govde)?.[1] ?? "";
  const metin =
    durum === 0 ? "Depolamaya ulaşılamadı: kova bu panele yükleme izni (CORS) vermiyor ya da bağlantı koptu. Ayarlar › Depolama › Ayarları düzenle › Tarayıcıdan yükleme."
    : kod === "BadDigest" || kod === "InvalidDigest" || /checksum/i.test(ileti) ? "Depolama dosyanın sağlamasını kabul etmedi. Yönetim konteynerini güncelle."
    : kod === "SignatureDoesNotMatch" ? "Yükleme imzası tutmadı (anahtar ya da sunucu saati)."
    : kod === "AccessDenied" || durum === 403 ? "Depolama anahtarının yazma yetkisi yok."
    : kod === "RequestTimeTooSkewed" ? "Sunucu saati yanlış; imza reddedildi."
    : kod === "EntityTooLarge" || durum === 413 ? "Dosya depolamanın sınırını aşıyor."
    : `Depolama yüklemeyi reddetti (HTTP ${durum}).`;
  const kayit = hataKaydet({ kaynak: "R2 yükleme (PUT)", durum, ...(kod ? { kod } : {}), ileti: ileti || metin });
  return new KayitliHata(metin, kayit);
}

export interface YuklemeSonuc {
  key: string;
  url: string;
}

/**
 * 73: imzalı PUT'a eklenecek başlıklar — sunucunun yanıtından yalnız imzaya girebilenler (bugün yalnız
 * Content-Disposition: attachment). Bilinmeyen ad ya da değer atlanır: CORS ön isteği ve imza bozulmasın.
 */
export function imzaBasliklari(b: unknown): Record<string, string> {
  if (!b || typeof b !== "object") return {};
  const d = (b as Record<string, unknown>)["Content-Disposition"];
  return d === "attachment" ? { "Content-Disposition": "attachment" } : {};
}

/**
 * 35: "yanıt yok"un nedeni (sunucu, botla kovaya tarayıcının ön isteğini göndererek bakar — /api/depo/cors/tani).
 * Kova kuralı silindiğinde panel "CORS" diyordu ama ne yapılacağı belirsizdi; kuralı elle silen kullanıcı da
 * "kural yokken neden engel?" diye soruyordu: R2'de CORS bir İZİN LİSTESİDİR — kural yoksa hiçbir adres yükleyemez.
 */
export interface YuklemeTanisi {
  durum: "izinli" | "onarildi" | "izin_yok" | "bilinmiyor";
  onarim?: "yetki_yok" | "denenmedi";
  ipucu?: string | null;
}

export function taniIletisi(t: YuklemeTanisi): string {
  if (t.durum === "izinli") return "Depolamaya ulaşılamadı: bağlantı koptu ya da bir eklenti, VPN veya güvenlik duvarı isteği engelledi. Kova bu panele izin veriyor; bağlantıyı denetleyip yeniden dene.";
  if (t.durum === "onarildi") return "Yükleme izni yeniden kuruldu ama yükleme yine olmadı; bir dakika sonra yeniden dene.";
  if (t.durum === "izin_yok" && t.onarim === "denenmedi") {
    return "Kova bu panelden yüklemeye izin vermiyor (CORS kuralı yok ya da bu adres kuralda değil). Ayarlar › Depolama › Tarayıcıdan yükleme'den izni yöneticin kurmalı.";
  }
  if (t.durum === "izin_yok") {
    return "Kova bu panelden yüklemeye izin vermiyor (CORS kuralı yok ya da bu adres kuralda değil). R2 anahtarın kova ayarlarını değiştiremiyor: "
      + "Ayarlar › Depolama › Ayarları düzenle › Tarayıcıdan yükleme › Kuralı kopyala; Cloudflare › R2 › kova › Settings › CORS Policy'ye yapıştır.";
  }
  return "Depolamaya ulaşılamadı: kova bu panele yükleme izni (CORS) vermiyor ya da bağlantı koptu. Ayarlar › Depolama › Ayarları düzenle › Tarayıcıdan yükleme.";
}

/** Sunucuya sorar; sorulamazsa "bilinmiyor" */
export async function yuklemeTanisi(): Promise<YuklemeTanisi> {
  try {
    const r = await fetch("/api/depo/cors/tani", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kaynak: typeof window !== "undefined" ? window.location.origin : "" }),
    });
    const j = (await r.json().catch(() => null)) as YuklemeTanisi | null;
    if (r.ok && j && ["izinli", "onarildi", "izin_yok", "bilinmiyor"].includes(j.durum)) return j;
  } catch {
    /* sorulamadı */
  }
  return { durum: "bilinmiyor" };
}

function taniHatasi(t: YuklemeTanisi): KayitliHata {
  const metin = taniIletisi(t);
  const kayit = hataKaydet({
    kaynak: "R2 yükleme (PUT)", durum: 0, ileti: metin,
    ...(t.durum !== "bilinmiyor" ? { kod: t.onarim ? `${t.durum}/${t.onarim}` : t.durum } : {}),
  });
  return new KayitliHata(metin, kayit);
}

/** 34: geçici hata mı — ağ kesintisi ya da CORS (0), istek zaman aşımı (408), hız sınırı (429), sunucu (5xx) */
export function yuklemeYenidenDenenir(durum: number): boolean {
  return durum === 0 || durum === 408 || durum === 429 || (durum >= 500 && durum <= 599);
}

/** 34: imza ucunun geçici hatası (bot yeniden başlıyor, ağ) — bir kez yeniden denenir */
export const imzaYenidenDenenir = (durum: number): boolean => durum === 0 || durum === 502 || durum === 503 || durum === 504;

/** 34: PUT denemeleri arası bekleme (ms); uzunluğu yeniden deneme sayısı */
export const YUKLEME_BEKLEME: readonly number[] = [1000, 3000];
/** İmzalı adres 300 sn geçerli; bu kadar eskiyse yeniden denemeden önce yenisi alınır */
export const IMZA_TAZE_MS = 240_000;

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface PutHatasi { durum: number; govde: string; zamanAsimi: boolean }

/*
 * ⚠ REKLAM AYRI KLASÖRDE.
 * `library` içine karışsaydı medya kitaplığında reklam
 * görselleri de listelenir, yönetici karıştırırdı.
 */
export type Onek =
  "avatar" | "library" | "editor" | "mail" | "haber" | "reklam" | "kapak"
  | "konu" | "varlik"
  /* 50: kişinin kendi profil kapağı (`kapak/<uid>/`); `kapak` kategori kapağıdır */
  | "profilkapak";

/**
 * @param onek  Hedef klasör. `avatar` ve `editor` kullanıcının
 *              kendi klasörüne yazar; klasör sunucuda belirlenir.
 * @param ilerleme  0–100 arası yüzde. Büyük videolarda kullanıcı
 *              donmuş sanmasın diye.
 */
export async function r2Yukle(
  dosya: Blob,
  onek: Onek,
  ad?: string,
  ilerleme?: (yuzde: number) => void,
  /** `haber` öneki için zorunlu: yolu sunucu bu haberin klasöründe üretir. 74: `konu` önekinde konunun kimliği (konu/<konu>/…) */
  makaleId?: string,
): Promise<YuklemeSonuc> {
  /* 66: her yükleme panelin yükleme durumunda (gösterge; kaydetme düğmeleri yükleme bitene dek bekler) */
  const dosyaAdi = ad || (typeof File !== "undefined" && dosya instanceof File ? dosya.name : "") || "Dosya";
  const izId = yuklemeBasla(dosyaAdi, dosya.size);
  try {
    const sonuc = await r2YukleIc(dosya, onek, ad, (y) => { yuklemeIlerle(izId, y); ilerleme?.(y); }, makaleId);
    yuklemeBit(izId, true);
    return sonuc;
  } catch (e) {
    yuklemeBit(izId, false);
    throw e;
  }
}

async function r2YukleIc(
  dosya: Blob,
  onek: Onek,
  ad: string | undefined,
  ilerleme: (yuzde: number) => void,
  makaleId?: string,
): Promise<YuklemeSonuc> {
  const contentType = dosya.type || "application/octet-stream";

  const imzaAl = async (): Promise<{ url: string; key: string; publicUrl: string; basliklar?: Record<string, string> }> => {
    for (let deneme = 0; ; deneme++) {
      let y: Response;
      try {
        y = await fetch("/api/yukleme", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            onek, contentType, bytes: dosya.size, fileName: ad,
            ...(makaleId ? (onek === "konu" ? { konuId: makaleId } : { articleId: makaleId }) : {}),
          }),
        });
      } catch {
        if (deneme === 0) { await bekle(1500); continue; }
        throw new Error("Yükleme adresi alınamadı (bağlantı yok)");
      }
      if (y.ok) return (await y.json()) as { url: string; key: string; publicUrl: string; basliklar?: Record<string, string> };
      if (deneme === 0 && imzaYenidenDenenir(y.status)) { await bekle(1500); continue; }
      const j = (await y.json().catch(() => ({}))) as { error?: string };
      throw new Error(j.error ?? "Yükleme adresi alınamadı");
    }
  };

  /*
   * XHR KULLANILIYOR, FETCH DEĞİL.
   *
   * `fetch` yükleme ilerlemesi vermiyor (upload stream desteği
   * tarayıcılarda hâlâ eksik). 80 MB'lık bir videoda ilerleme
   * çubuğu olmadan kullanıcı sekmeyi kapatıyor.
   */
  const putEt = (url: string, basliklar?: Record<string, string>) => new Promise<void>((cozum, hata: (h: PutHatasi) => void) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.setRequestHeader("Content-Type", contentType);
    /* 73: imzaya giren başlık (belgelerde Content-Disposition: attachment) — yalnız bilinenler, değeri sunucudan */
    for (const [ad, deger] of Object.entries(imzaBasliklari(basliklar))) xhr.setRequestHeader(ad, deger);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) ilerleme(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) cozum();
      else hata({ durum: xhr.status, govde: String(xhr.responseText ?? ""), zamanAsimi: false });
    };
    xhr.onerror = () => hata({ durum: 0, govde: "", zamanAsimi: false });
    xhr.ontimeout = () => hata({ durum: 0, govde: "", zamanAsimi: true });
    xhr.timeout = 10 * 60_000;   // 10 dakika: büyük video için

    xhr.send(dosya);
  });

  let imza = await imzaAl();
  let imzaZamani = Date.now();
  let onarildi = false;
  for (let deneme = 0; ; deneme++) {
    try {
      await putEt(imza.url, imza.basliklar);
      break;
    } catch (x) {
      const h = x as PutHatasi;
      if (h.zamanAsimi) {
        throw new KayitliHata("Yükleme zaman aşımına uğradı",
          hataKaydet({ kaynak: "R2 yükleme (PUT)", durum: 0, ileti: "zaman aşımı (10 dk)" }));
      }
      if (deneme >= YUKLEME_BEKLEME.length || !yuklemeYenidenDenenir(h.durum)) {
        /* 35: "yanıt yok" — CORS mu ağ mı, sunucuya sor; izin onarıldıysa (ayar yetkisi + yazabilen anahtar) bir kez daha */
        if (h.durum === 0) {
          const t = onarildi ? { durum: "onarildi" as const } : await yuklemeTanisi();
          if (t.durum === "onarildi" && !onarildi) {
            onarildi = true;
            ilerleme(0);
            imza = await imzaAl();
            imzaZamani = Date.now();
            continue;
          }
          throw taniHatasi(t);
        }
        throw yuklemeHatasi(h.durum, h.govde);
      }
      await bekle(YUKLEME_BEKLEME[deneme]! + Math.floor(Math.random() * 400));
      ilerleme(0);
      if (Date.now() - imzaZamani > IMZA_TAZE_MS) { imza = await imzaAl(); imzaZamani = Date.now(); }
    }
  }
  const { key, publicUrl } = imza;

  ilerleme(100);
  return { key, url: publicUrl };
}

/**
 * Yarıda kalan yüklemeyi temizle — kullanıcı vazgeçtiğinde.
 *
 * ┌─ 403 SESSİZCE YUTULUYORDU ⚠️ ──────────────────────────────┐
 * │ Eski hâli yalnızca `try/catch` taşıyordu ve dönen yanıtı   │
 * │ HİÇ OKUMUYORDU. `fetch` 403'te hata ATMAZ — istek başarıyla │
 * │ tamamlanmış sayılır, gövdesinde "Yetkisiz" yazar.           │
 * │                                                              │
 * │ Sonuç: `/api/yukleme` DELETE tarafı `library`, `kapak`,    │
 * │ `konu` ve `reklam` öneklerini reddediyordu ve bunu kimse    │
 * │ görmüyordu. Yedi ekranın vazgeçilen yüklemeleri R2'de       │
 * │ birikiyordu; hiçbir satır onları işaret etmediği için       │
 * │ temizleyici de bulamıyordu.                                  │
 * │                                                              │
 * │ ⚠ DÖNEN DEĞERİ YOK SAYMAK SERBEST ama hata artık           │
 * │   geliştirici konsoluna düşüyor. Kullanıcıya bildirim       │
 * │   GÖSTERİLMİYOR: bu bir arka plan temizliği, başarısız      │
 * │   olması kullanıcının yapacağı bir şey değil.               │
 * └──────────────────────────────────────────────────────────────┘
 *
 * @returns Dosya gerçekten silindi mi
 */
export async function r2Vazgec(key: string): Promise<boolean> {
  try {
    const y = await fetch(
      `/api/yukleme?key=${encodeURIComponent(key)}`, { method: "DELETE" },
    );
    if (!y.ok) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[r2Vazgec] ${y.status} — "${key}" silinemedi`);
      }
      return false;
    }
    const o = (await y.json().catch(() => null)) as { ok?: boolean } | null;
    return o?.ok !== false;
  } catch (e) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[r2Vazgec] ag hatasi — "${key}"`, e);
    }
    return false;
  }
}
