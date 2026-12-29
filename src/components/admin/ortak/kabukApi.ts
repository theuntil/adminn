/**
 * 55 · Kabuğun (prototip HaberAdmin) tipli bileşenlere açtığı ek uçlar: görsel penceresi (önizleme, Yükle/Değiştir,
 * kırpma, Kaldır) ve kaydetme çubuğu. Kabukta yoksa (ör. sınama) null döner; bileşen o düğmeyi göstermez.
 */

export interface GorselPenceresiAyari {
  title: string;
  sub?: string;
  /** şu anki görselin adresi (yoksa boş: pencere "Yükle" gösterir) */
  src: string;
  shape: "circle" | "cover";
  /** seçilen dosya önce kırpılır (profil fotoğrafı: daire, kapak: geniş) */
  kirp?: "daire" | "kapak";
  /** depoya yükleme öneki (ör. varlik) — verilmezse yalnız önizleme */
  onek?: string;
  /** 75: öneğin alt klasörü (konu öneğinde konunun kimliği: konu/<kimlik>/…) */
  hedef?: string;
  color?: string;
  initials?: string;
  /** yüklenen görsel: adres ve depo anahtarı; dönen söz bitene dek pencere bekler, hata verirse yükleme geri alınır */
  onChange: (adres: string, anahtar?: string) => unknown;
  /** Kaldır: dönen söz başarısızsa görsel yerinde kalır */
  onRemove?: () => unknown;
}

export function gorselPenceresi(api: unknown): ((c: GorselPenceresiAyari) => void) | null {
  const f = (api as { image?: unknown } | null | undefined)?.image;
  return typeof f === "function" ? (f as (c: GorselPenceresiAyari) => void) : null;
}

export interface KayitCubugu {
  count: number;
  toastTitle?: string;
  label?: string;
  /** söz başarısız olursa çubuk kalır (hatayı bileşen bildirir) */
  onSave: () => unknown;
  onDiscard: () => void;
  noToast?: boolean;
}

export function kayitCubugu(api: unknown): ((c: KayitCubugu | null) => void) | null {
  const f = (api as { saveBar?: unknown } | null | undefined)?.saveBar;
  return typeof f === "function" ? (f as (c: KayitCubugu | null) => void) : null;
}
