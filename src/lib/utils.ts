import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Sınıf birleştirici (shadcn/ui).
 *
 * ⚠ ÇAKIŞAN SINIFLAR ARTIK BİRLEŞİYOR: `cn("px-4", "px-2")` → `px-2`.
 *   Eski hâli yalnızca yan yana diziyordu; bileşene dışarıdan verilen
 *   `className` iç sınıfla çakışınca hangisinin kazanacağı CSS
 *   sırasına kalıyordu.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type ToneName = "green" | "orange" | "danger" | "accent" | "muted";

/**
 * İŞLEM DURUMU → TÜRKÇE
 *
 * ┌─ PANELDE İNGİLİZCE ROZETLER ÇIKIYORDU ⚠️ ──────────────────┐
 * │ Medya ve çeviri durumları ham basılıyordu: haber detayında │
 * │ görselin köşesinde "processing", çeviri satırında          │
 * │ "pending" yazıyordu. Yorum durumları için zaten bir        │
 * │ sözlük vardı; medya ve çeviri unutulmuştu.                 │
 * │                                                              │
 * │ ⚠ BİLİNMEYEN DEĞER OLDUĞU GİBİ KALIYOR. Sunucu yeni bir    │
 * │   durum eklerse ekranda görünsün: sessizce "—" yazmak,     │
 * │   yeni durumun fark edilmemesi demek.                       │
 * └──────────────────────────────────────────────────────────────┘
 */
const ISLEM_DURUM: Record<string, string> = {
  ready: "Hazır",
  complete: "Tamam",
  pending: "Bekliyor",
  queued: "Kuyrukta",
  processing: "İşleniyor",
  translating: "Çevriliyor",
  retrying: "Yeniden deneniyor",
  partial: "Kısmen tamam",
  failed: "Başarısız",
  no_media: "Medya yok",
};

export function islemDurumu(v: string | null | undefined): string {
  const k = (v ?? "").trim();
  if (!k) return "—";
  return ISLEM_DURUM[k] ?? k;
}

/** Sayı — Türkçe biçim */
export function n(v: number | null | undefined): string {
  return (v ?? 0).toLocaleString("tr-TR");
}

/** Tarih — kısa */
export function d(v: string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("tr-TR", {
    day: "numeric", month: "short", year: "numeric",
  });
}

/** Tarih + saat */
export function dt(v: string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleString("tr-TR", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

/**
 * GEÇEN SÜRE — "3 dk", "2 sa", "Dün", "12 Kas"
 *
 * ┌─ NEDEN TAM TARİH DEĞİL ⚠️ ─────────────────────────────────┐
 * │ Yorum listesinde her satırda "14.11.26 23:41" yazıyordu.   │
 * │ Moderasyonda sorulan soru "ne zaman yazıldı" değil "ne     │
 * │ kadar bekledi": iki saatlik bir yorumla üç günlük bir      │
 * │ yorum arasındaki fark tarihten okunmuyor, çıkarılıyordu.   │
 * │                                                              │
 * │ ⚠ TAM TARİH KAYBOLMUYOR: `title` olarak duruyor ve ayrıntı │
 * │   penceresinde uzun biçimde yazılıyor.                      │
 * │                                                              │
 * │ ⚠ GELECEK TARİH DE OLUYOR. Sunucu ile tarayıcı saati       │
 * │   birkaç saniye kayabiliyor; negatif farkta "0 dk" yerine   │
 * │   "şimdi" yazılıyor, "-1 dk" değil.                         │
 * └──────────────────────────────────────────────────────────────┘
 */
export function gecenSure(v: string | null | undefined): string {
  if (!v) return "—";
  const t = new Date(v).getTime();
  if (Number.isNaN(t)) return "—";

  const sn = Math.round((Date.now() - t) / 1000);
  if (sn < 60) return "şimdi";
  if (sn < 3600) return `${Math.floor(sn / 60)} dk`;
  if (sn < 86400) return `${Math.floor(sn / 3600)} sa`;

  /*
   * ⚠ "DÜN" TAKVİM GÜNÜNE GÖRE, 24 SAATE GÖRE DEĞİL.
   *   23 saat önceki bir yorum bugün sabahsa "Dün" demek
   *   yanlış olurdu.
   */
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const o = new Date(t); o.setHours(0, 0, 0, 0);
  const gun = Math.round((bugun.getTime() - o.getTime()) / 86400000);
  if (gun === 1) return "Dün";
  if (gun < 7) return `${gun} gün`;

  return new Date(t).toLocaleDateString("tr-TR", {
    day: "numeric", month: "short",
    ...(new Date(t).getFullYear() !== bugun.getFullYear() ? { year: "numeric" } : {}),
  });
}
