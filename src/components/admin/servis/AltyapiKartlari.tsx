"use client";
/**
 * Altyapı servisleri (yama 313) — Servisler sayfasından taşındı:
 *   depolama → Ayarlar › Depolama: Cloudflare tek bağlantı; önbellek temizliği kartın içinde bir satır (36)
 *   guvenlik → Ayarlar › Güvenlik (IP yönetimi: sunucu güvenlik duvarı + Cloudflare)
 *   (e-posta: tek sağlayıcı, kendi posta sunucumuz — Ayarlar › E-posta; yedek SMTP 30v'de kalktı)
 *   push     → Bildirimler › Ayarlar (Firebase FCM, Web Push)
 * Kart: bağlıysa servisin sayfası (geri tuşu buraya döner), değilse sihirbaz.
 */
import React from "react";

import { altyapiKartlari, ALTYAPI_GRUPLARI, type ServisKartModeli } from "@/lib/servis-kartlari";
import type { SaglayiciSatiri } from "@/lib/servis-tanim";
import ServisKarti, { KartIzgarasi } from "./ServisKarti";
import { useSihirbaz } from "./Sihirbaz";

type Grup = keyof typeof ALTYAPI_GRUPLARI;

/* yama 317: başlık yalnız; açıklama yazısı yok */
const BASLIK: Record<Grup, string> = {
  depolama: "CDN önbelleği",
  guvenlik: "IP yönetimi",
  push: "Push servisleri",
  magaza: "Mağaza verileri",
};

interface Api { go: (page: string, id?: string | null) => void }

export default function AltyapiKartlari(props: { grup?: string; db?: unknown; api?: unknown }) {
  const grup = (props.grup && props.grup in ALTYAPI_GRUPLARI ? props.grup : null) as Grup | null;
  const api = props.api && typeof (props.api as Partial<Api>).go === "function" ? (props.api as Api) : null;
  const db = (props.db ?? {}) as { saglayicilar?: SaglayiciSatiri[]; servisAyar?: Record<string, unknown> };
  const [sihirbaz, sihirbazAc] = useSihirbaz(props.db, props.api);
  if (!grup || !api) return null;
  const kartlar = altyapiKartlari(grup, db);
  const ac = (k: ServisKartModeli) => {
    if (k.hedef.tur === "sayfa") api.go(k.hedef.page, k.hedef.id);
    else sihirbazAc(k.hedef.anahtar);
  };
  const baslik = BASLIK[grup];
  /*
   * 36: Cloudflare TEK bağlantı. Depolama sekmesinin kartı Cloudflare bağlantısıdır (R2); önbellek temizliği o
   * bağlantının isteğe bağlı parçası — ayrı bir "Bağlanmadı" kartı değil, kartın içinde tek satır.
   */
  if (grup === "depolama") {
    const k = kartlar[0];
    if (!k) return null;
    const acik = k.bagli && k.ton === "iyi";
    const [zemin, yazi] = k.ton === "hata" ? ["#FBE6E7", "#A11F26"] : acik ? ["var(--kb-basari-zemin, #E2F6D5)", "var(--kb-basari-yazi, #163300)"] : ["var(--kb-notr, #EDF0EA)", "#454745"];
    return (
      <section aria-label="Önbellek temizliği" style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "14px 16px", borderRadius: 18, border: "1px solid #E8EAE5", background: "#fff" }}>
        <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: "#FFE4CC", color: "#B4530F", display: "grid", placeItems: "center", flex: "none" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v6h6M20 20v-6h-6M5.6 15A7 7 0 0 0 18.4 17M18.4 9A7 7 0 0 0 5.6 7" /></svg>
        </span>
        <span style={{ flex: "1 1 200px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>Önbellek temizliği</span>
          <span style={{ fontSize: 13, color: "#6A6C6A" }}>{acik ? "Silinen görseller önbellekten de düşer" : "İsteğe bağlı"}</span>
        </span>
        <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: zemin, color: yazi, fontSize: 12.5, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>
          {acik ? "Açık" : k.ton === "hata" ? "Hata" : "Kapalı"}
        </span>
        <button type="button" onClick={() => ac(k)}
          style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "none", background: acik ? "var(--kb-notr, #EDF0EA)" : "var(--kb-vurgu, #9FE870)", color: "var(--kb-ana, #163300)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          {acik || k.ton === "hata" ? "Düzenle" : "Aç"}
        </button>
        {sihirbaz}
      </section>
    );
  }
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      <span style={{ fontSize: 18, fontWeight: 600 }}>{baslik}</span>
      <KartIzgarasi>{kartlar.map((k) => <ServisKarti key={k.anahtar} k={k} ac={() => ac(k)} />)}</KartIzgarasi>
      {sihirbaz}
    </section>
  );
}
