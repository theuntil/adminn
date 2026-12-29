/**
 * 75 — KONU BİLEŞENLERİNİN ORTAK TANIMLARI (simgeler ve kabuk API türü).
 * Ayrı dosyada: KonuSayfasi yeni konu akışını ve konunun sayfasını içe aktarıyor; bu sabitler oradan alınınca döngüsel içe
 * aktarma oluşuyor, üretim derlemesinde YeniKonuAkisi'nin üst düzey listesi (TURLER) sabit henüz tanımlanmadan çalışıp
 * "Cannot access … before initialization" ile bütün paneli düşürüyordu.
 */
import type { ErisimApi } from "@/components/admin/erisim/ortak";

export type KonuApi = ErisimApi;

export const KONU_IKON = "M4 6h16M4 12h10M4 18h7M17 15l2 2 4-4";
export const KISI_IKON = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0";
export const OLAY_IKON = "M13 2L4 14h7l-1 8 9-12h-7z";
