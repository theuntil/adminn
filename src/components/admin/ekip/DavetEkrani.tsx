"use client";
/**
 * 66 — DAVET EKRANI (kabuk, bütün panelde tek): `api.davet({ rol, posta })` ile açılır — Yazarlar › Yazar ekle
 * (/yazarlar/yeni), Reklamlar › Yeni reklam hesabı ve prototip sayfalarındaki her davet. Rolleri kendisi yükler
 * (admin_roller), panelin tek davet akışını (DavetAkisi, tam sayfa onboarding) açar. Ekip › Davet ve Mail › Personel
 * davet et aynı akışı doğrudan kullanır.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import DavetAkisi from "./DavetAkisi";
import { rollerOku, type RolTanimi } from "@/lib/ekip";
import type { DavetPostaTuru } from "@/lib/davet-akisi";

interface Api {
  sb: () => SupabaseClient | null;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string | Error) => void;
  yenile?: () => unknown;
}

function apiOku(x: unknown): Api | null {
  const a = x as Partial<Api> | null | undefined;
  return a && typeof a.sb === "function" && typeof a.toast === "function" ? (a as Api) : null;
}

const POSTA: readonly DavetPostaTuru[] = ["yok", "secsin", "sabit"];

export default function DavetEkrani(props: { api?: unknown; istenenRol?: unknown; ilkPosta?: unknown; kapat?: unknown }) {
  const api = apiOku(props.api);
  const kapat = React.useMemo(() => (typeof props.kapat === "function" ? (props.kapat as () => void) : () => undefined), [props.kapat]);
  const [roller, setRoller] = React.useState<RolTanimi[]>([]);

  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb) return;
    let kapandi = false;
    void sb.rpc("admin_roller").then(({ data, error }) => {
      if (kapandi) return;
      if (error) { api?.toast("error", "Roller alınamadı", error.message); return; }
      setRoller(rollerOku(data).roller);
    }, () => { if (!kapandi) api?.toast("error", "Roller alınamadı", "Bağlantıyı denetleyip yeniden dene"); });
    return () => { kapandi = true; };
  }, [api]);

  if (!api) return null;
  const istenen = typeof props.istenenRol === "string" && props.istenenRol ? props.istenenRol : null;
  const posta = POSTA.includes(props.ilkPosta as DavetPostaTuru) ? (props.ilkPosta as DavetPostaTuru) : "yok";
  return (
    <DavetAkisi api={api} roller={roller} istenenRol={istenen} ilkPosta={posta} kapat={kapat}
      bitti={() => { void Promise.resolve(api.yenile?.()); }} />
  );
}
