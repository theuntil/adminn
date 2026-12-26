"use client";
/**
 * 51 · Abonelik özeti (Abonelik sayfasının üstü) — dağılım kartlarının yerine dört sayı: aktif abone, en çok
 * abone olan şehir, teslim başarısı (son 30 gün), bu hafta yeni. Her kart Abonelik › İstatistikler'i açar.
 * 55: kartlar ortak özet kartı tasarımında (Bildirimler › Genel bakış ile aynı; ortak/OzetKartlari).
 * Altında bülten gönderiminin durumu (kapalıysa nedeni ve aç düğmesi): abonelere bülten gitmemesinin en sık nedeni.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { enCokSehir, oranMetni, sayiKisa, type BultenIstatistik } from "@/lib/bulten-istatistik";
import OzetKartlari, { OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import { istatistikGetir } from "./AbonelikIstatistikleri";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number) => n.toLocaleString("tr-TR");

export default function AbonelikOzeti(props: { api?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const [v, setV] = React.useState<BultenIstatistik | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);

  const yukle = React.useCallback(() => {
    if (!api) return;
    istatistikGetir(api, 30).then((x) => { setV(x); setYukHata(null); }).catch((e: unknown) => setYukHata(hata(e)));
  }, [api]);
  React.useEffect(() => { yukle(); }, [yukle]);

  if (!api) return null;
  if (yukHata && !v) {
    return (
      <div role="alert" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderRadius: 18, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>
        <span style={{ flex: 1 }}>Abonelik özeti okunamadı: {yukHata}</span>
        <button type="button" onClick={yukle} style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: "#fff", color: "#A11F26", fontWeight: 600, cursor: "pointer" }}>Yeniden dene</button>
      </div>
    );
  }

  const ac = () => api.go("subscriptionStats");
  const sehir = v ? enCokSehir(v) : null;
  return (
    <section aria-label="Abonelik özeti" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {v ? (
        <OzetKartlari kartlar={[
          { etiket: "Aktif abone", deger: sayiKisa(v.ozet.aktif), vurgu: true, tikla: ac,
            aciklama: v.ozet.bekleyen ? `${sayi(v.ozet.bekleyen)} onay bekliyor` : `${sayi(v.ozet.cikan)} ayrıldı` },
          { etiket: "En çok şehir", deger: sehir ? sehir.ad : "—", tikla: ac, ton: "var(--kb-notr-acik, #F6F7F4)",
            ikon: "M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
            aciklama: sehir ? `${sayi(sehir.n)} abone · ${sayi(v.sehirSayisi)} şehir` : "Şehir seçen abone yok" },
          { etiket: "Teslim başarısı", deger: oranMetni(v.teslim.oran), tikla: ac, ton: "var(--kb-yumusak, #E2F6D5)",
            ikon: "M4 6h16v12H4zM4 7l8 6 8-6",
            aciklama: v.teslim.gonderilen + v.teslim.basarisiz ? `Son 30 gün · ${sayi(v.teslim.gonderilen)} e-posta` : "Son 30 günde gönderim yok" },
          { etiket: "Bu hafta yeni", deger: v.ozet.haftaYeni ? `+${sayi(v.ozet.haftaYeni)}` : "0", tikla: ac, ton: "var(--kb-notr-acik, #F6F7F4)",
            ikon: "M3 17l6-6 4 4 8-8M15 7h6v6", aciklama: `Son 30 günde ${sayi(v.ozet.yeni)}` },
        ]} />
      ) : <OzetIskelet />}
      {v && (!v.gonderim.acik || !v.postaAcik) ? (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderRadius: 18, background: "#FFF8E6", flexWrap: "wrap" }}>
          <span style={{ flex: "1 1 260px", fontSize: 13.5, color: "#6B4500", fontWeight: 600 }}>
            {!v.postaAcik ? "E-posta gönderimi kapalı: abonelere hiçbir posta gitmiyor (Ayarlar › E-posta)."
              : "Bülten gönderimi kapalı: aboneler bülten almıyor; onay ve hoş geldin postaları gidiyor."}
          </span>
          {v.postaAcik ? (
            /* 68: gönderim ve bütün bülten ayarları Abonelik ayarları sayfasında */
            <button type="button" onClick={() => api.go("subscriptionSettings")} style={{ height: 34, padding: "0 14px", borderRadius: 999, border: "none", background: "#fff", color: "#6B4500", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Gönderimi yönet
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
