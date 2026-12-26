"use client";
/**
 * Servisler (yama 313): haber kaynakları, içerik servisleri ve yapay zekâ.
 * Altyapı (depolama, CDN, IP, e-posta, push) burada değil: Ayarlar ve
 * Bildirimler › Ayarlar'da. Kartlar az bilgi verir; ayrıntı servisin sayfasında.
 */
import React from "react";

import BosDurum from "@/components/admin/ortak/BosDurum";

import { servisBolumleri, type KaynakSatiri, type ServisKartModeli } from "@/lib/servis-kartlari";
import type { SaglayiciSatiri } from "@/lib/servis-tanim";
import ServisKarti, { KartIzgarasi } from "./ServisKarti";
import { HataKutusu } from "@/components/admin/saglayici/SaglayiciSekmeleri";
import { sureOnce } from "@/lib/saglayici/hata-katalogu";
import { useSihirbaz } from "./Sihirbaz";

interface Api { go: (page: string, id?: string | null) => void }

function apiOku(x: unknown): Api | null {
  const a = x as Partial<Api> | null | undefined;
  return a && typeof a.go === "function" ? (a as Api) : null;
}

export default function ServislerSayfasi(props: { db?: unknown; api?: unknown }) {
  const api = apiOku(props.api);
  const db = (props.db ?? {}) as { sources?: KaynakSatiri[]; saglayicilar?: SaglayiciSatiri[]; servisAyar?: Record<string, unknown>;
    isciNabiz?: { canli?: boolean; son?: string | null; sn?: number | null } | null };
  const [sihirbaz, sihirbazAc] = useSihirbaz(props.db, props.api);
  if (!api) return null;
  const ac = (k: ServisKartModeli) => {
    if (k.hedef.tur === "sayfa") api.go(k.hedef.page, k.hedef.id);
    else sihirbazAc(k.hedef.anahtar);
  };
  const nabiz = db.isciNabiz ?? null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {nabiz && nabiz.canli === false ? (
        /* yama 316: bot nabzı 30 sn'dir yok — kartlar "Bot yok" der; ne yapılacağı burada bir kez */
        <HataKutusu kod="ISCI_YANIT_YOK" ileti={nabiz.son ? `Son nabız ${sureOnce(nabiz.sn)}.` : "Hiç nabız gelmedi."} />
      ) : null}
      {servisBolumleri(db).map((b) => (
        <section key={b.kod} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 40 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#454745" }}>{b.baslik}</h2>
            {b.kod === "haber" ? (
              <button type="button" onClick={() => api.go("sourceNew")}
                style={{ height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                Kaynak ekle
              </button>
            ) : null}
          </div>
          {b.kartlar.length ? (
            <KartIzgarasi>{b.kartlar.map((k) => <ServisKarti key={k.anahtar} k={k} ac={() => ac(k)} />)}</KartIzgarasi>
          ) : (
            /* 68: boş durum (3B simge) */
            <BosDurum cerceve kucuk simge="satellite" baslik="Henüz haber kaynağı yok" eylem="Kaynak ekle" eylemTikla={() => api.go("sourceNew")} />
          )}
        </section>
      ))}
      {sihirbaz}
    </div>
  );
}
