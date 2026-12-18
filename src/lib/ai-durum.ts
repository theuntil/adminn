/**
 * 38 · Yapay zekâ sayfasının en üstündeki tek durum satırı (saf, sınanabilir).
 *
 * Kaynaklar: ai_settings.is_enabled (ana anahtar), açık yapay zekâ sağlayıcısı var mı, botun yapay zekâ
 * işçisinin nabzı (ai_isci_durum: nabiz_at, durum, son_hata) ve kuyruk (ai_health). Eskiden sayfa yalnız
 * sağlayıcının son SINAMA sonucunu gösteriyordu: ana anahtar kapalıyken ya da her istek reddedilirken
 * "Hata yok" yazıyordu.
 */
import { sureOnce } from "./saglayici/hata-katalogu";

export type AiDurumTon = "iyi" | "uyari" | "hata";
export type AiDurumEylem = "bagla" | "ac" | "sina" | null;

export interface AiDurumGirdi {
  /** En az bir açık yapay zekâ sağlayıcısı */
  bagli: boolean;
  /** ai_settings.is_enabled */
  acik: boolean;
  nabizAt: string | null;
  durum: string | null;
  sonHata: string | null;
  /** ai_health.last_run_at — son başarılı parti */
  sonCalisma: string | null;
  /** Sırada bekleyen iş */
  bekleyen: number;
  /** şimdi (ms) */
  simdi: number;
}

export interface AiDurumu {
  ton: AiDurumTon;
  baslik: string;
  metin: string;
  eylem: AiDurumEylem;
}

/** İşçi nabzı bundan eskiyse bot yanıt vermiyor sayılır (işçi 30 sn'de bir yazar) */
export const NABIZ_ESIK_SN = 180;

const sn = (t: string | null, simdi: number): number | null => {
  if (!t) return null;
  const z = Date.parse(t);
  return Number.isFinite(z) ? Math.max(0, (simdi - z) / 1000) : null;
};

const buyukHarf = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);

export function aiDurumu(g: AiDurumGirdi): AiDurumu {
  if (!g.bagli) return { ton: "uyari", baslik: "Yapay zekâ bağlı değil", metin: "Anahtar yeter; model hesabından önerilir.", eylem: "bagla" };
  if (!g.acik) return { ton: "uyari", baslik: "Yapay zekâ kapalı", metin: "Haberler analiz edilmiyor, çeviri yapılmıyor.", eylem: "ac" };
  const nabiz = sn(g.nabizAt, g.simdi);
  if (nabiz == null || nabiz > NABIZ_ESIK_SN) {
    return { ton: "hata", baslik: "Bot yanıt vermiyor", metin: nabiz == null ? "Yapay zekâ işçisinden hiç nabız gelmedi." : `Son nabız ${sureOnce(nabiz)}.`, eylem: null };
  }
  const d = (g.durum ?? "").trim();
  if (/^hazır/i.test(d)) {
    const son = sn(g.sonCalisma, g.simdi);
    return {
      ton: "iyi", baslik: "Çalışıyor",
      metin: g.bekleyen > 0 ? `${g.bekleyen} haber sırada.` : son != null ? `Son analiz ${sureOnce(son)}.` : "Yeni haber bekleniyor.",
      eylem: null,
    };
  }
  if (/bütçe doldu|sınırı doldu/i.test(d)) return { ton: "uyari", baslik: buyukHarf(d), metin: "Gün dönünce kendiliğinden sürer.", eylem: null };
  if (/^duraklatıldı/i.test(d)) return { ton: "uyari", baslik: "Duraklatıldı", metin: "Süre dolunca kendiliğinden sürer.", eylem: null };
  if (/^(başlıyor|kapanıyor)$/i.test(d)) return { ton: "uyari", baslik: buyukHarf(d), metin: "", eylem: null };
  const neden = d && d !== "kapalı" ? d : (g.sonHata ?? "").trim();
  return { ton: "hata", baslik: "Çalışmıyor", metin: neden || "Neden bilinmiyor; bağlantıyı yeniden sına.", eylem: "sina" };
}
