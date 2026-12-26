/**
 * 66 — YÜKLEME DURUMU (bütün panel): sürmekte olan yüklemeler tek yerde.
 *
 * Her dosya yüklemesi R2'ye tek yoldan gider (lib/upload › r2Yukle) ve burada kaydolur; yüklemeden sonra kayıt açan
 * işler (kategori kapağı, metin içi görsel) bütün işi `yuklemeIsi` ile sarar. Panelin üstündeki yükleme göstergesi
 * (components/admin/ortak/YuklemeGostergesi) buradan okur; kaydetme düğmeleri ve kabuğun kaydet/onay işleri yükleme
 * bitene dek bekler (`yuklemelerBitsin`), beklerken başarısız olan yükleme varsa kaydetmez.
 * React'a bağlı değil (dinleyici + değişmez anlık görüntü: useSyncExternalStore ile okunur).
 */

export interface Yukleme {
  id: number;
  /** dosya: R2'ye giden yükleme; is: yüklemeyi de içeren bütün iş (sayıda tek dosya gibi görünür) */
  tur: "dosya" | "is";
  ad: string;
  /** 0–100; bilinmiyorsa (hazırlık, kayıt) null */
  yuzde: number | null;
  bayt: number;
}

export interface YuklemeDurumu {
  /** sürmekte olan yükleme sayısı */
  sayi: number;
  /** ölçülebilen yüklemelerin bayta göre ağırlıklı yüzdesi; ölçülemiyorsa null */
  yuzde: number | null;
  /** tek yükleme sürüyorsa dosyanın adı */
  ad: string | null;
  /** başlangıçtan beri başarısız olan yükleme sayısı (artarak) */
  hata: number;
}

export const BOS_DURUM: YuklemeDurumu = Object.freeze({ sayi: 0, yuzde: null, ad: null, hata: 0 });

let sira = 0;
let hataSayaci = 0;
const etkin = new Map<number, Yukleme>();
const dinleyen = new Set<() => void>();
let anlik: YuklemeDurumu = BOS_DURUM;

/** Durumu hesaplar (sınama için dışarı açık) */
export function durumHesapla(liste: readonly Yukleme[], hata: number): YuklemeDurumu {
  if (!liste.length) return hata ? { sayi: 0, yuzde: null, ad: null, hata } : BOS_DURUM;
  const dosyalar = liste.filter((x) => x.tur === "dosya");
  /* dosya yüklenirken sayılan dosyalar; yalnız hazırlık/kayıt sürerken işler */
  const gorunen = dosyalar.length ? dosyalar : liste;
  const olculen = dosyalar.filter((x) => x.yuzde !== null && x.bayt > 0);
  const toplam = olculen.reduce((t, x) => t + x.bayt, 0);
  const yuzde = toplam > 0 ? Math.round(olculen.reduce((t, x) => t + x.bayt * (x.yuzde ?? 0), 0) / toplam) : null;
  return { sayi: gorunen.length, yuzde, ad: gorunen.length === 1 ? gorunen[0]!.ad : null, hata };
}

function yay(): void {
  anlik = durumHesapla([...etkin.values()], hataSayaci);
  for (const f of [...dinleyen]) {
    try { f(); } catch { /* bir dinleyicinin hatası ötekileri durdurmaz */ }
  }
}

/** Yükleme başladı; dönen kimlikle ilerler ve biter */
export function yuklemeBasla(ad: string, bayt = 0, tur: Yukleme["tur"] = "dosya"): number {
  const id = ++sira;
  etkin.set(id, { id, tur, ad: (ad || "Dosya").slice(0, 120), yuzde: bayt > 0 ? 0 : null, bayt: bayt > 0 ? bayt : 0 });
  yay();
  return id;
}

export function yuklemeIlerle(id: number, yuzde: number): void {
  const y = etkin.get(id);
  if (!y || !Number.isFinite(yuzde)) return;
  const v = Math.max(0, Math.min(100, Math.round(yuzde)));
  if (y.yuzde === v) return;
  etkin.set(id, { ...y, yuzde: v });
  yay();
}

export function yuklemeBit(id: number, basarili: boolean): void {
  if (!etkin.delete(id)) return;
  if (!basarili) hataSayaci++;
  yay();
}

/** Yüklemeden sonra kayıt da açan işin tamamı (yükleme göstergesi ve kaydetme bekleyişi işin sonuna dek sürer) */
export async function yuklemeIsi<T>(ad: string, is: () => Promise<T>): Promise<T> {
  const id = yuklemeBasla(ad, 0, "is");
  try {
    const r = await is();
    yuklemeBit(id, true);
    return r;
  } catch (e) {
    yuklemeBit(id, false);
    throw e;
  }
}

export const yuklemeDurumu = (): YuklemeDurumu => anlik;

export function yuklemeDinle(f: () => void): () => void {
  dinleyen.add(f);
  return () => { dinleyen.delete(f); };
}

/**
 * Sürmekte olan bütün yüklemeler bitince çözülür. hata: beklerken başarısız olan yükleme oldu (kaydetme yapılmamalı:
 * alan, yükleme hatasında boşaltılmış olabilir).
 */
export function yuklemelerBitsin(): Promise<{ hata: boolean }> {
  if (!etkin.size) return Promise.resolve({ hata: false });
  const once = hataSayaci;
  return new Promise((coz) => {
    let t: ReturnType<typeof setTimeout> | null = null;
    const bak = () => {
      if (etkin.size) {
        if (t) { clearTimeout(t); t = null; }
        return;
      }
      if (t) return;
      /* yükleme bitince formun kendi işi (anahtarı alana yazma) de çizilsin diye kısa yerleşme payı; arada yeni
         yükleme başlarsa beklemeye devam */
      t = setTimeout(() => {
        t = null;
        if (etkin.size) return;
        dinleyen.delete(bak);
        coz({ hata: hataSayaci > once });
      }, YERLESME_MS);
    };
    dinleyen.add(bak);
  });
}

/** yükleme bittikten sonra kaydetmeden önceki bekleme (ms) */
export const YERLESME_MS = 80;

/**
 * Basılan düğme bir kaydetme/onay düğmesi mi (yükleme sürerken basılınca yükleme bitince kendiliğinden çalışır).
 * Açıkça işaretli olanlar (data-kb-kaydet) her zaman; data-kb-yukleme-serbest içindekiler hiçbir zaman; geri kalanı adından.
 */
const KAYIT_BASI = /^(kaydet|yayınla|yayımla|güncelle|oluştur|gönder|onayla|uygula|bitir|tamamla|devam|ekle|değişiklikleri kaydet)(\s|$)/;
const KAYIT_SONU = /\s(kaydet|yayınla|yayımla|ekle|oluştur|gönder|güncelle)$/;
const KAYIT_DEGIL = /^(vazgeç|iptal|kapat|geri|sil|kaldır|çık|reddet|atla|sonra)(\s|$)/;
/* dosya seçtiren düğmeler bekletilmez: tarayıcı dosya penceresini yalnız dokunmanın hemen ardından açar */
const SECICI = /(görsel|fotoğraf|foto|dosya|medya|video|logo|kapak|resim|belge|avatar)/;

export function kayitAdiMi(ad: string): boolean {
  const a = ad.replace(/\s+/g, " ").trim().toLocaleLowerCase("tr-TR");
  if (!a || a.length > 48 || KAYIT_DEGIL.test(a) || SECICI.test(a)) return false;
  return KAYIT_BASI.test(a) || KAYIT_SONU.test(a);
}
