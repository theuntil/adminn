import { NextResponse, type NextRequest } from "next/server";
import { panelCsp } from "@/lib/csp";
import { createServerClient } from "@supabase/ssr";
import { istekKimligi } from "@/lib/rate-limit";

/**
 * 30m: içerik güvenlik politikası ÇALIŞMA ANINDA (bkz. lib/csp.ts).
 *
 * Supabase adresi süreç yöneticisinden (ortam), CDN kökü panelden
 * (`kb_genel_yapilandirma`, okura açık) geliyor. CDN değeri beş dakika
 * önbellekte; süresi dolunca istek bekletilmiyor, arka planda tazeleniyor.
 * Kurulum kipinde (Supabase yok) yalnız 'self'.
 */
export const config = {
  runtime: "nodejs",
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|fonts/|assets/|uploads/).*)"],
};

let cdn: { deger: string | null; bitis: number } | null = null;
let tazeleniyor = false;

function cdnTazele(): void {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const anon = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !anon || tazeleniyor) return;
  tazeleniyor = true;
  fetch(`${url}/rest/v1/rpc/kb_genel_yapilandirma`, {
    method: "POST",
    headers: { apikey: anon, authorization: `Bearer ${anon}`, "content-type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(3000),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { cdn?: unknown } | null) => {
      if (j) cdn = { deger: typeof j.cdn === "string" ? j.cdn : null, bitis: Date.now() + 5 * 60_000 };
    })
    .catch(() => { /* son bilinen kalır */ })
    .finally(() => { tazeleniyor = false; });
}

/*
 * yama 312 · İZİNLİ IP ADRESLERİ (Ayarlar › Güvenlik)
 *
 * Asıl kapı veritabanında: erişim jetonu kancası personel oturumunu
 * IP listesi dışından açtırmıyor ve yenilemiyor (Supabase oturumun
 * IP'sini kaydediyorsa). Burası ikinci kapı: panel sayfası ve panel
 * uçları, oturumu olan personele liste dışından açılmıyor. Karar
 * `panel_ip_denetle` (yalnız oturumlu çağrı; listeyi kimseye vermez),
 * 60 saniye bellekte. Hata olursa geçer — veritabanı kapısı yerinde.
 */
const ipKarari = new Map<string, { izin: boolean; bitis: number }>();

async function ipIzinli(req: NextRequest): Promise<boolean> {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const anon = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !anon) return true;
  const ip = istekKimligi(req);
  if (!ip) return true;
  try {
    const sb = createServerClient(url, anon, {
      cookies: { getAll: () => req.cookies.getAll(), setAll: () => { /* salt okunur */ } },
    });
    const { data } = await sb.auth.getSession();
    const jeton = data.session?.access_token;
    if (!jeton) return true;   // giriş ekranı: kanca karar verir
    const anahtar = `${jeton.slice(-24)}|${ip}`;
    const k = ipKarari.get(anahtar);
    if (k && k.bitis > Date.now()) return k.izin;
    const r = await fetch(`${url}/rest/v1/rpc/panel_ip_denetle`, {
      method: "POST",
      headers: { apikey: anon, authorization: `Bearer ${jeton}`, "content-type": "application/json" },
      body: JSON.stringify({ p_ip: ip }),
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return true;
    const izin = (await r.json()) !== false;
    if (ipKarari.size > 500) ipKarari.clear();
    ipKarari.set(anahtar, { izin, bitis: Date.now() + 60_000 });
    return izin;
  } catch {
    return true;
  }
}

const IZINSIZ_SAYFA = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Erişim yok</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#F6F7F4;color:#0E0F0C">
<main style="max-width:420px;padding:24px;text-align:center"><h1 style="font-size:20px">Bu ağdan panele giriş izni yok</h1>
<p style="color:#454745;line-height:1.5">Yönetici, panel erişimini belirli adreslerle sınırladı. İzinli bir ağdan bağlan ya da yöneticinden adresini listeye eklemesini iste.</p></main></body></html>`;

export async function middleware(_req: NextRequest) {
  const kurulumKipi = process.env.KB_KURULUM === "1";
  const yol = _req.nextUrl.pathname;
  if (!kurulumKipi && yol !== "/api/benim-ip" && !yol.startsWith("/api/saglik") && !(await ipIzinli(_req))) {
    return new NextResponse(yol.startsWith("/api/") ? JSON.stringify({ error: "ip_izinsiz" }) : IZINSIZ_SAYFA, {
      status: 403,
      headers: { "content-type": yol.startsWith("/api/") ? "application/json" : "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const res = NextResponse.next();
  const kurulum = process.env.KB_KURULUM === "1";
  if (!kurulum && (!cdn || cdn.bitis < Date.now())) cdnTazele();
  const yedek = process.env.CDN_BASE || process.env.NEXT_PUBLIC_CDN_BASE || null;
  res.headers.set("Content-Security-Policy-Report-Only",
    kurulum ? panelCsp(null, null) : panelCsp(process.env.SUPABASE_URL, cdn?.deger ?? yedek));
  return res;
}
