"use client";
/**
 * 66 — Erişim sayfasının ortak parçaları: kabuk api'si, cihaz satırı, canlı nokta, IP engel penceresi (67: kartlar ortak/Bolum ve OzetKartlari).
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import CihazSimgesi from "@/components/admin/ortak/CihazSimgesi";
import { Avatar, cdn, hata, R } from "@/components/admin/kisi/ortak";
import { cihazOf, yolEtiketi, zamanMetni, type ErisimSatiri } from "@/lib/erisim";
import { gorselAdresi } from "@/lib/kisi";

export interface ModalAlan { key: string; label?: string; type: "text" | "seg" | "area"; options?: string[]; value?: string; placeholder?: string }
export interface ErisimApi {
  sb: () => SupabaseClient | null;
  go: (page: string, id?: string | null) => void;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string | Error) => void;
  confirm: (baslik: string, metin: string, etiket: string, onay: () => void, ton?: "danger" | "neutral") => void;
  modal?: (c: { title: string; body?: string; confirm: string; tone?: string; fields?: ModalAlan[]; onConfirm: (v: Record<string, string>) => unknown }) => void;
  flow?: (k: string) => void;
  yenile?: () => unknown;
}

export function apiOku(x: unknown): ErisimApi | null {
  const a = x as Partial<ErisimApi> | null | undefined;
  return a && typeof a.sb === "function" && typeof a.go === "function" && typeof a.toast === "function" && typeof a.confirm === "function"
    ? (a as ErisimApi) : null;
}

export async function cagir<T = unknown>(api: ErisimApi, ad: string, arg?: Record<string, unknown>): Promise<T> {
  const sb = api.sb();
  if (!sb) throw new Error("Oturum yok; sayfayı yenile");
  const { data, error } = await sb.rpc(ad, arg ?? {});
  if (error) throw new Error(hata(error));
  return data as T;
}

/** "Şu an" yeşil nokta (canlı); hareket azaltılmışsa yanıp sönmez */
export function CanliNokta({ boy = 8 }: { boy?: number }) {
  /* "şu an" yeşili anlamlı durum rengi: her panel renginde yeşil kalır */
  return <span aria-hidden data-kb-tema-yok="" className="kb-er-nokta" style={{ width: boy, height: boy }} />;
}

/** Hesabın küçük avatarı */
export function HesapAvatari({ ad, avatarKey, boy = 22 }: { ad: string; avatarKey: string | null; boy?: number }) {
  return <Avatar ad={ad} url={gorselAdresi(cdn(), avatarKey, null)} boyut={boy} />;
}

/** Ziyaretçi satırı (liste ve ilişkili girişler) */
export function CihazSatiri({ s, ac, ek }: { s: ErisimSatiri; ac: () => void; ek?: React.ReactNode }) {
  const c = cihazOf(s);
  const baslik = s.hesap ? s.hesap.ad : s.ip ?? c.ad;
  const alt = [s.hesap ? c.ad : c.ad !== baslik ? c.ad : null, s.hesap ? s.ip : null, yolEtiketi(s.yol)].filter(Boolean).join(" · ");
  return (
    <button type="button" className="kb-er-satir" onClick={ac} aria-label={`${baslik}, ${c.ad}${s.canli ? ", şu an sitede" : ""}`}>
      <CihazSimgesi isletim={c.isletim} tarayici={c.tarayici} boy={40} />
      <span className="kb-er-ana">
        <span className="kb-er-baslik">
          {s.hesap ? <HesapAvatari ad={s.hesap.ad} avatarKey={s.hesap.avatarKey} /> : null}
          <span className="kb-er-ad" data-ip={s.hesap ? "0" : "1"}>{baslik}</span>
          {s.engelli ? <span className="kb-er-cip" data-ton="kotu">Engelli</span> : null}
          {ek}
        </span>
        {alt ? <span className="kb-er-alt">{alt}</span> : null}
      </span>
      <span className="kb-er-sag">
        {s.canli ? <span className="kb-er-canli"><CanliNokta />Şu an</span> : <span className="kb-er-zaman">{zamanMetni(s.son)}</span>}
        {s.ulke ? <span className="kb-er-ulke">{s.ulke}</span> : null}
      </span>
    </button>
  );
}

/** IP engeli penceresi (kabuğun form penceresi): süre ve sebep */
export function ipEngelle(api: ErisimApi, ip: string, bitti: () => void) {
  const yap = (sure: string, sebep: string) => {
    void cagir(api, "admin_ip_yasakla", { p_ip: ip, p_sebep: sebep.trim() || null, p_sure: sure === "24 saat" ? "24h" : sure === "7 gün" ? "7d" : "", p_not: null })
      .then(() => { api.toast("success", "IP engellendi", ip); api.yenile?.(); bitti(); }, (e) => api.toast("error", "Engellenemedi", e as Error));
  };
  if (!api.modal) { api.confirm(`${ip} engellensin mi?`, "", "Engelle", () => yap("24 saat", ""), "danger"); return; }
  api.modal({
    title: `${ip} engellensin mi?`, confirm: "Engelle", tone: "danger",
    fields: [
      { key: "sure", label: "Süre", type: "seg", options: ["24 saat", "7 gün", "Kalıcı"], value: "24 saat" },
      { key: "sebep", label: "Sebep", type: "text", placeholder: "İsteğe bağlı" },
    ],
    onConfirm: (v) => { yap(String(v.sure ?? "24 saat"), String(v.sebep ?? "")); },
  });
}

export { R };
