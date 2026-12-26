"use client";
/**
 * SERVİSLER (prototip AdminServices + SourceWizard + AdminContent kaynak sayfaları).
 *
 * ┌─ NEREDE DURUYOR ───────────────────────────────────────────────┐
 * │ • Sağlayıcılar: saglayicilar (+ saglayici_sirlari, ölçümler).   │
 * │   Liste admin_saglayici_liste, kayıt admin_saglayici_kaydet,    │
 * │   sırlar TARAYICIDA kasanın açık anahtarıyla şifrelenip         │
 * │   admin_saglayici_sir_yaz'a gider (panel sunucusu düz metni     │
 * │   görmez; işçi çözer), sınama admin_saglayici_sina + durum.     │
 * │ • İçerik servisleri (hava, namaz, deprem, tarihte bugün):       │
 * │   sitenin yerleşik kaynakları; panelde aç/kapat                 │
 * │   (site_settings *_enabled). Piyasalar sağlayıcıdan gelir.      │
 * │ • 30m: eczane ve skor (İçerik), depolama R2 (Altyapı) sağlayıcı │
 * │   satırı; anahtarlar kasada, site ayar paketiyle alır. Sınama   │
 * │   bot üzerinden (admin_saglayici_sina; panel anahtarı görmez).  │
 * └─────────────────────────────────────────────────────────────────┘
 */
import { rpc, onceMetni, type Baglam } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";
import { isciNabzi } from "@/components/admin/saglayici/islemler";

/* yama 313: tanımlar saf modülde (lib/servis-tanim) — panel bileşenleri ve sınavlar da kullanıyor */
export { YERLESIK, SAGLAYICILI, katalogKartlari, ayarAlanlari, saglayiciDurumu, eksikSirlar, servisYeri, sonHata, DURUM_ROZETI } from "@/lib/servis-tanim";
export type { Yerlesik, Saglayicili, ServisYeri } from "@/lib/servis-tanim";

yukleyiciEkle("servisler", {
  taze: 15_000,
  async oku(b) {
    const [liste, ozet, ayar, nabiz, yz] = await Promise.all([
      rpc<any>(b.sb, "admin_saglayici_liste").catch(() => null),
      rpc<any>(b.sb, "admin_saglayici_ozet", { p_gun: 7 }).catch(() => null),
      b.sb.from("site_settings").select("weather_enabled, prayer_enabled, markets_enabled, pharmacy_enabled, scores_enabled, earthquake_enabled, onthisday_enabled, traffic_enabled, ai_summary_enabled, tts_enabled")
        .maybeSingle().then((r) => r.data as any, () => null),
      /* yama 316: bot nabzı (durum makinesinin "Bot yok" durumu ve uyarı şeridi) */
      isciNabzi(b.sb).catch(() => null),
      /* 36: yapay zekâ işçisinin anahtarı (Servisler › Yapay zekâ "Aktif") */
      b.sb.from("ai_health").select("is_enabled").maybeSingle().then((r) => r.data as { is_enabled?: boolean } | null, () => null),
    ]);
    return {
      ata: {
        saglayicilar: (liste?.saglayicilar ?? []) as any[],
        kasa: liste?.kasa ?? null,
        saglayiciOzet: (ozet?.saglayicilar ?? {}) as Record<string, any>,
        servisAyar: { ...(ayar ?? {}), ai_acik: yz ? yz.is_enabled === true : false },
        isciNabiz: nabiz,
      },
    };
  },
});
koleksiyonEkle("saglayicilar", { yalnizEkran: true });
koleksiyonEkle("saglayiciOzet", { yalnizEkran: true });
koleksiyonEkle("servisAyar", { yalnizEkran: true });
koleksiyonEkle("kasa", { yalnizEkran: true });
koleksiyonEkle("isciNabiz", { yalnizEkran: true });

/** Sağlayıcı istatistiği (ayrıntı sayfası) */
export async function saglayiciIstatistik(b: Pick<Baglam, "sb">, id: string, gun = 1) {
  return rpc<any>(b.sb, "admin_saglayici_istatistik", { p_id: id, p_gun: gun });
}

export const zamanMetni = (t: unknown) => (t ? onceMetni(String(t)) : "—");

sayfaEkle(["services", "serviceDetail"], ["temel", "servisler"]);
/* yama 313: altyapı kartları Ayarlar ve Bildirimler › Ayarlar'da (sağlayıcı listesi orada da gerekir) */
sayfaEkle(["settings", "notifications"], ["servisler"]);
/* 50: Mobil uygulama › Platform dağılımı — mağaza bağlantısı (sihirbaz kasa anahtarını ve satırları ister) */
sayfaEkle(["mobile"], ["servisler"]);
sayfaEkle(["sources", "sourceDetail", "sourceNew"], ["temel", "servisler"]);
