"use client";
/**
 * Altyapı servisleri (yama 313) — Servisler sayfasından taşındı:
 *   depolama → Ayarlar › Depolama (Cloudflare CDN önbelleği; R2 sekmenin kendisinde)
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
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      <span style={{ fontSize: 18, fontWeight: 600 }}>{baslik}</span>
      <KartIzgarasi>{kartlar.map((k) => <ServisKarti key={k.anahtar} k={k} ac={() => ac(k)} />)}</KartIzgarasi>
      {sihirbaz}
    </section>
  );
}
