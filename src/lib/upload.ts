"use client";

/**
 * R2'YE YÜKLEME — İSTEMCİ TARAFI
 *
 * İki adım:
 *   1. Sunucudan imzalı adres al (`POST /api/yukleme`)
 *   2. Dosyayı DOĞRUDAN R2'ye PUT et
 *
 * Dosya Next.js sunucusundan geçmez.
 */

import { hataKaydet, KayitliHata } from "@/lib/hata-gunlugu";

/**
 * R2'nin hata yanıtı (XML: <Code>, <Message>) → kısa Türkçe ileti.
 * ⚠ Ağ hatası (durum 0) çoğunlukla CORS: kova bu panelin adresine izin vermiyor.
 */
export function yuklemeHatasi(durum: number, govde: string): KayitliHata {
  const kod = /<Code>([^<]{1,60})<\/Code>/.exec(govde)?.[1] ?? "";
  const ileti = /<Message>([^<]{1,300})<\/Message>/.exec(govde)?.[1] ?? "";
  const metin =
    durum === 0 ? "Depolama bu adrese izin vermiyor (CORS). Ayarlar › Depolama › R2 › Yükleme iznini kur."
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

/*
 * ⚠ REKLAM AYRI KLASÖRDE.
 * `library` içine karışsaydı medya kitaplığında reklam
 * görselleri de listelenir, yönetici karıştırırdı.
 */
export type Onek =
  "avatar" | "library" | "editor" | "mail" | "haber" | "reklam" | "kapak"
  | "konu" | "varlik";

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
  /** `haber` öneki için zorunlu: yolu sunucu bu haberin klasöründe üretir */
  makaleId?: string,
): Promise<YuklemeSonuc> {
  const contentType = dosya.type || "application/octet-stream";

  const imza = await fetch("/api/yukleme", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      onek, contentType, bytes: dosya.size, fileName: ad,
      ...(makaleId ? { articleId: makaleId } : {}),
    }),
  });

  if (!imza.ok) {
    const j = (await imza.json().catch(() => ({}))) as { error?: string };
    throw new Error(j.error ?? "Yükleme adresi alınamadı");
  }

  const { url, key, publicUrl } = (await imza.json()) as {
    url: string; key: string; publicUrl: string;
  };

  /*
   * XHR KULLANILIYOR, FETCH DEĞİL.
   *
   * `fetch` yükleme ilerlemesi vermiyor (upload stream desteği
   * tarayıcılarda hâlâ eksik). 80 MB'lık bir videoda ilerleme
   * çubuğu olmadan kullanıcı sekmeyi kapatıyor.
   */
  await new Promise<void>((cozum, hata) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.setRequestHeader("Content-Type", contentType);

    if (ilerleme) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) ilerleme(Math.round((e.loaded / e.total) * 100));
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) cozum();
      else hata(yuklemeHatasi(xhr.status, String(xhr.responseText ?? "")));
    };
    xhr.onerror = () => hata(yuklemeHatasi(0, ""));
    xhr.ontimeout = () => hata(new KayitliHata("Yükleme zaman aşımına uğradı",
      hataKaydet({ kaynak: "R2 yükleme (PUT)", durum: 0, ileti: "zaman aşımı (10 dk)" })));
    xhr.timeout = 10 * 60_000;   // 10 dakika: büyük video için

    xhr.send(dosya);
  });

  ilerleme?.(100);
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
