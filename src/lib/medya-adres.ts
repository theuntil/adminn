/**
 * 37: Panelde medya adresi — sitenin kuralıyla aynı (kuzeybati-web/src/lib/media.ts).
 *
 * Bot işlediği görseli `<storage_key>/<thumb|card|full>.<biçim>` olarak yazar; satırdaki `storage_key` bir
 * klasördür, `variants` hangi boyların hangi biçimde üretildiğini söyler ({ card: { w, h, b, f: "avif" } }).
 * Video `<storage_key>/video.mp4`, afiş `<poster_key>-<boy>.<biçim>`. Panelden yeni yüklenmiş (henüz
 * işlenmemiş) ya da `variants.direct` dosyada anahtar dosyanın kendisidir.
 *
 * Eskiden panel klasörün kendisini (`<cdn>/<storage_key>`) açıyordu: bot işledikten sonra hiçbir görsel
 * görünmüyordu.
 */

export type Boy = "thumb" | "card" | "full";

const SIRA: Record<Boy, readonly Boy[]> = {
  thumb: ["thumb", "card", "full"],
  card: ["card", "full", "thumb"],
  full: ["full", "card", "thumb"],
};
const BICIM = /^[a-z0-9]{2,5}$/;

export interface MedyaSatiri {
  type?: unknown;
  status?: unknown;
  storage_key?: unknown;
  poster_key?: unknown;
  variants?: unknown;
}

const metin = (x: unknown): string => (typeof x === "string" ? x.trim() : "");

function varyantlar(m: MedyaSatiri | null | undefined): Record<string, unknown> | null {
  const v = m?.variants;
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

/** CDN kökü + anahtar. Tam adres olduğu gibi döner; kök bilinmiyorsa boş (panelin kendi alanına göreli adres üretilmez). */
export function adresBirlestir(cdn: string | null | undefined, anahtar: string | null | undefined): string {
  const a = metin(anahtar);
  if (!a) return "";
  if (/^https?:\/\//i.test(a)) return a;
  const k = metin(cdn).replace(/\/+$/, "");
  return k ? `${k}/${a.replace(/^\/+/, "")}` : "";
}

/** Görsel: istenen boy, yoksa en yakını; işlenmemişse dosyanın kendisi */
export function gorselAdres(cdn: string | null | undefined, m: MedyaSatiri | null | undefined, boy: Boy = "card"): string {
  if (!m) return "";
  const key = metin(m.storage_key);
  const v = varyantlar(m);
  if (v && !v.direct) {
    if (key) {
      for (const n of SIRA[boy]) {
        const x = v[n];
        if (x && typeof x === "object") {
          const f = metin((x as { f?: unknown }).f);
          if (BICIM.test(f)) return adresBirlestir(cdn, `${key}/${n}.${f}`);
        }
      }
    }
    /* eski kayıtlar: boy adı doğrudan anahtar */
    for (const n of boy === "thumb" ? ["sm", "md", "lg"] : ["md", "lg", "sm"]) {
      const x = v[n];
      if (typeof x === "string" && x.trim()) return adresBirlestir(cdn, x);
    }
  }
  return adresBirlestir(cdn, key);
}

/**
 * Video dosyası: işlenmişse klasördeki video.mp4, panel yüklemesinde dosyanın kendisi.
 *
 * ┌─ PANELDE VİDEO OYNAMIYORDU ⚠️ (43) ─────────────────────────┐
 * │ Oynatılamayan videoda (bot uzun videoyu dönüştürmeyi        │
 * │ atladıysa, işlem sürüyorsa ya da başarısızsa) dosya yok;   │
 * │ burada klasörün kendisi veriliyordu → boş, 404 oynatıcı.   │
 * │ Artık yalnız gerçekten var olan dosya; yoksa boş dizgi ve   │
 * │ neden `videoDurumu`nda. Kural iOS'taki `oynatilabilir` ile  │
 * │ ve sitedeki `videoSrc` ile aynı: hazır videoda bot          │
 * │ `variants.video`, panel yüklemesinde `variants.direct`.     │
 * └──────────────────────────────────────────────────────────────┘
 */
export function videoAdres(cdn: string | null | undefined, m: MedyaSatiri | null | undefined): string {
  if (!m) return "";
  const key = metin(m.storage_key);
  if (!key) return "";
  const v = varyantlar(m);
  if (v?.direct) return adresBirlestir(cdn, key);
  if (v?.video && typeof v.video === "object") return adresBirlestir(cdn, `${key}/video.mp4`);
  const durum = metin(m.status);
  /* eski kayıt: hazır ama video varyantı yazılmamış */
  if (durum === "ready") return adresBirlestir(cdn, `${key}/video.mp4`);
  /* atlanmış, işlenen, bekleyen ya da başarısız: dosya yok */
  if (durum) return "";
  /* durumu bilinmeyen satır: afişi olup videosu olmayan atlanmış demektir; varyantsız ham dosya kendisidir */
  if (v?.poster) return "";
  return adresBirlestir(cdn, key);
}

export type VideoDurumu = "oynar" | "hazirlaniyor" | "atlandi" | "basarisiz" | "yok";

/** Video neden oynatılamıyor (panelde oynatıcının yerine yazılan açıklama için) */
export function videoDurumu(cdn: string | null | undefined, m: MedyaSatiri | null | undefined): VideoDurumu {
  if (!m) return "yok";
  if (videoAdres(cdn, m)) return "oynar";
  const durum = metin(m.status);
  if (durum === "pending" || durum === "downloading" || durum === "processing") return "hazirlaniyor";
  if (durum === "failed") return "basarisiz";
  if (durum === "skipped" || varyantlar(m)?.poster) return "atlandi";
  return "yok";
}

export const VIDEO_DURUM_METNI: Readonly<Record<Exclude<VideoDurumu, "oynar">, string>> = {
  hazirlaniyor: "Video hazırlanıyor. Bot işlemeyi bitirince burada oynatılır.",
  atlandi: "Video çok uzun olduğu için dönüştürülmedi; oynatılamıyor. Sitede kapak görseli görünür.",
  basarisiz: "Video işlenemedi; dosya alınamadı ya da bozuk.",
  yok: "Video dosyası yok.",
};

/** Oynatıcının yerine yazılacak açıklama; oynatılabiliyorsa boş */
export function videoDurumMetni(cdn: string | null | undefined, m: MedyaSatiri | null | undefined): string {
  const d = videoDurumu(cdn, m);
  return d === "oynar" ? "" : VIDEO_DURUM_METNI[d];
}

/** Video afişi: işlenmişse `<poster_key>-<boy>.<biçim>`, değilse yüklenen kare */
export function afisAdres(cdn: string | null | undefined, m: MedyaSatiri | null | undefined, boy: Boy = "card"): string {
  if (!m) return "";
  const pk = metin(m.poster_key);
  if (!pk) return "";
  const p = varyantlar(m)?.poster;
  if (p && typeof p === "object") {
    const o = p as { f?: unknown; w?: unknown };
    const f = metin(o.f);
    if (BICIM.test(f)) {
      /* küçük kaynakta yalnız thumb üretilir (sitenin producedVariants kuralı) */
      const w = typeof o.w === "number" ? o.w : null;
      const b: Boy = w !== null && w <= 402 ? "thumb" : boy === "full" && w !== null && w < 1728 ? "card" : boy;
      return adresBirlestir(cdn, `${pk}-${b}.${f}`);
    }
  }
  return adresBirlestir(cdn, pk);
}

/** Haber kapağı: görselin kendisi ya da videonun afişi */
export function kapakAdres(cdn: string | null | undefined, m: MedyaSatiri | null | undefined, boy: Boy = "card"): string {
  if (!m) return "";
  return m.type === "video" ? afisAdres(cdn, m, boy) : gorselAdres(cdn, m, boy);
}
