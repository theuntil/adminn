/**
 * Sağlayıcı ekranlarının veri tipleri (yama 278–280).
 * Veritabanı fonksiyonlarının çıktısıyla birebir:
 *   admin_saglayici_liste, admin_saglayici_ozet, admin_saglayici_istatistik,
 *   admin_saglayici_sinama_durum.
 *
 * ⚠ ŞİFRELİ DEĞER BU TİPLERDE YOK: panel yalnız ipucunu ("••••ab12"),
 *   tarihini ve çözülebilir olup olmadığını görüyor.
 */
import type { SaglayiciTip } from "@/lib/saglayici-sema";

export type Hizmet = "haber" | "piyasa" | "ai" | "mail" | "guvenlik" | "altyapi";

export interface SirDurumu { alan: string; ipucu: string | null; guncellendi: string; cozulebilir: boolean }

export interface SinamaKaydi {
  id: number;
  durum: "bekliyor" | "calisiyor" | "tamam" | "hata";
  sonuc: { ok?: boolean; ileti?: string; ayrinti?: Record<string, unknown> | null; sure_ms?: number; /** yama 316: hata kodu (Ek B) */ kod?: string } | null;
  istendi_at: string;
  bitti_at: string | null;
}

export interface SaglayiciSatiri {
  id: string; tur: Hizmet; tip: SaglayiciTip; ad: string; etkin: boolean; oncelik: number;
  ayar: Record<string, unknown>; kaynak_slug: string | null; sistem: boolean;
  son_basari_at: string | null; son_hata_at: string | null; son_hata: string | null; ardisik_hata: number;
  guncellendi: string; sirlar: SirDurumu[]; son_sinama: SinamaKaydi | null;
}

export interface KasaDurumu { kimlik: string; acik_anahtar: string; son_gorulme: string; kaynak: string | null }

export interface SaglayiciListe {
  kasa: KasaDurumu | null;
  eski_kimlikler: string[];
  saglayicilar: SaglayiciSatiri[];
  kaynaklar: Array<{ slug: string; ad: string }>;
}

export interface AnlikDurum { tur: string; saglayici: string; alindi: string }

/** Model kataloğu (ai_models) — model alanlarında öneri */
export interface ModelSatiri { model: string; label: string | null; saglayici: string | null; is_active: boolean }

/* ── yama 280: ölçümler ── */
export interface OzetSatiri {
  istek_24s: number; basarili_24s: number; hata_24s: number; oge_24s: number; ort_ms_24s: number | null;
  seri: number[]; seri_hata: number[]; seri_oge: number[];
}
export interface SaglayiciOzet { gun: number; saglayicilar: Record<string, OzetSatiri> }

export interface OlcumNoktasi { istek: number; basarili: number; hata: number; oge: number; ort_ms: number | null }

export interface Istatistik {
  id: string;
  tur: Hizmet;
  gun: number;
  ozet: {
    istek: number; basarili: number; hata: number; oge: number; ort_ms: number | null;
    onceki_istek: number; onceki_hata: number; onceki_oge: number;
  };
  saatlik: Array<OlcumNoktasi & { saat: string }>;
  gunluk: Array<OlcumNoktasi & { gun: string }>;
  haber: null | {
    kaynak: string | null;
    kaynak_ad: string | null;
    gunluk: Array<{ gun: string; adet: number; yayinda: number }> | null;
    son: Array<{ id: string; baslik: string; durum: string; tarih: string }>;
  };
  ai: null | {
    gunluk: Array<{ gun: string; cagri: number; hata: number; maliyet: number; tokens_in: number; tokens_out: number }> | null;
    model: Array<{ model: string; cagri: number; basarili: number; hata: number; maliyet: number;
                   tokens_in: number; tokens_out: number; ort_ms: number | null }>;
  };
  piyasa: null | { anlik: Array<{ tur: string; alindi: string }> };
  /** yama 281: bu hesaptan giden postalar */
  mail?: null | {
    gunluk: Array<{ gun: string; gonderilen: number; hata: number }> | null;
    son: Array<{ id: string; to_email: string; template: string; status: string; tarih: string; last_error: string | null }>;
  };
}
