import { NextResponse, type NextRequest } from "next/server";
import { panelCsp, nonceUret, cspBaslikAdi, type CspKip } from "@/lib/csp";
import { createServerClient } from "@supabase/ssr";
import { istekKimligi } from "@/lib/rate-limit";
import { IpIzinDenetci } from "@/lib/ip-izni";

/**
 * 30m: içerik güvenlik politikası ÇALIŞMA ANINDA (bkz. lib/csp.ts).
 *
 * Supabase adresi süreç yöneticisinden (ortam), CDN kökü panelden
 * (`kb_genel_yapilandirma`, okura açık) geliyor. CDN değeri beş dakika
 * önbellekte; süresi dolunca istek bekletilmiyor, arka planda tazeleniyor.
 * Kurulum kipinde (Supabase yok) yalnız 'self'.
 */
export const config = {
  /* 50: Next 16 — `middleware.ts` → `proxy.ts`; proxy her zaman Node'da, `runtime` alanı yazılamıyor */
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|fonts/|assets/|uploads/).*)"],
};

let cdn: { deger: string | null; site: string | null; bitis: number } | null = null;
let tazeleniyor: Promise<void> | null = null;
/* 37: CDN kökü hiç okunamadıysa (sunucu Supabase'e ulaşamadı) görseller yine görünsün: yalnız görsel/medya için https */
let cdnOkunamadi = false;
/* 37: okunamadıysa her istekte yeniden sorulmaz (30 sn arayla); istekler de beklemez */
let cdnSonDeneme = 0;

function cdnTazele(): Promise<void> {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const anon = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !anon) return Promise.resolve();
  if (tazeleniyor) return tazeleniyor;
  if (cdnOkunamadi && Date.now() - cdnSonDeneme < 30_000) return Promise.resolve();
  cdnSonDeneme = Date.now();
  tazeleniyor = fetch(`${url}/rest/v1/rpc/kb_genel_yapilandirma`, {
    method: "POST",
    headers: { apikey: anon, authorization: `Bearer ${anon}`, "content-type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(3000),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { cdn?: unknown; site?: unknown } | null) => {
      if (j) {
        /* 39: sitenin kökü de (e-posta önizlemesindeki logo ve şerit görselleri; yalnız img-src) */
        cdn = { deger: typeof j.cdn === "string" ? j.cdn : null, site: typeof j.site === "string" ? j.site : null, bitis: Date.now() + 5 * 60_000 };
        cdnOkunamadi = false;
      } else if (!cdn) cdnOkunamadi = true;
    })
    .catch(() => { if (!cdn) cdnOkunamadi = true; /* son bilinen kalır */ })
    .finally(() => { tazeleniyor = null; });
  return tazeleniyor;
}

/*
 * 32 (G-01): politikanın kipi panelden (Ayarlar › Güvenlik: zorla | rapor; okura açık panel_csp_kipi).
 * Bir dakika önbellekte; okunamazsa "zorla" (güvenli taraf).
 */
let cspKip: { deger: CspKip; bitis: number } | null = null;
let kipTazeleniyor = false;

function kipTazele(): void {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const anon = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !anon || kipTazeleniyor) return;
  kipTazeleniyor = true;
  fetch(`${url}/rest/v1/rpc/panel_csp_kipi`, {
    method: "POST",
    headers: { apikey: anon, authorization: `Bearer ${anon}`, "content-type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(3000),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: unknown) => {
      if (j === "rapor" || j === "zorla") cspKip = { deger: j, bitis: Date.now() + 60_000 };
      else if (j === null) cspKip = { deger: "zorla", bitis: Date.now() + 60_000 };
    })
    .catch(() => { /* son bilinen kalır */ })
    .finally(() => { kipTazeleniyor = false; });
}

/*
 * yama 312 · İZİNLİ IP ADRESLERİ (Ayarlar › Güvenlik) — 32: hata anında kapalı (lib/ip-izni.ts).
 *
 * Asıl kapı veritabanında: erişim jetonu kancası personel oturumunu IP listesi dışından açtırmıyor ve
 * yenilemiyor. Burası ikinci kapı: panel sayfası ve uçları, oturumu olan personele liste dışından açılmıyor.
 */
let ipDenetci: IpIzinDenetci | null = null;

async function ipKarari(req: NextRequest): Promise<"izin" | "red" | "dogrulanamadi"> {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const anon = process.env.SUPABASE_ANON_KEY || "";
  if (!url || !anon) return "izin";
  if (!ipDenetci) ipDenetci = new IpIzinDenetci({ url, anon });
  let jeton: string | undefined;
  try {
    const sb = createServerClient(url, anon, {
      cookies: { getAll: () => req.cookies.getAll(), setAll: () => { /* salt okunur */ } },
    });
    const { data } = await sb.auth.getSession();
    jeton = data.session?.access_token;
  } catch {
    jeton = undefined;
  }
  return ipDenetci.karar(jeton, istekKimligi(req));
}

const DOGRULANAMADI_SAYFA = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Erişim doğrulanamadı</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#F6F7F4;color:#0E0F0C">
<main style="max-width:420px;padding:24px;text-align:center"><h1 style="font-size:20px">Erişim şu an doğrulanamıyor</h1>
<p style="color:#454745;line-height:1.5">Panel, izinli adres listesini veritabanından okuyamadı. Güvenlik için bekleniyor; birkaç saniye sonra sayfayı yenile.</p></main></body></html>`;

const IZINSIZ_SAYFA = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Erişim yok</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#F6F7F4;color:#0E0F0C">
<main style="max-width:420px;padding:24px;text-align:center"><h1 style="font-size:20px">Bu ağdan panele giriş izni yok</h1>
<p style="color:#454745;line-height:1.5">Yönetici, panel erişimini belirli adreslerle sınırladı. İzinli bir ağdan bağlan ya da yöneticinden adresini listeye eklemesini iste.</p></main></body></html>`;

/** IP kapısından muaf yollar: sağlık, adres bilgisi, tarayıcının CSP raporu */
const KAPISIZ = /^\/api\/(benim-ip|saglik(\/.*)?|csp-rapor)$/;

export async function proxy(_req: NextRequest) {
  const kurulumKipi = process.env.KB_KURULUM === "1";
  const yol = _req.nextUrl.pathname;
  if (!kurulumKipi && !KAPISIZ.test(yol)) {
    const k = await ipKarari(_req);
    if (k !== "izin") {
      const api = yol.startsWith("/api/");
      return new NextResponse(api ? JSON.stringify({ error: k === "red" ? "ip_izinsiz" : "ip_dogrulanamadi" })
        : k === "red" ? IZINSIZ_SAYFA : DOGRULANAMADI_SAYFA, {
        status: k === "red" ? 403 : 503,
        headers: {
          "content-type": api ? "application/json" : "text/html; charset=utf-8", "cache-control": "no-store",
          ...(k === "dogrulanamadi" ? { "retry-after": "10" } : {}),
        },
      });
    }
  }
  /*
   * 32 (G-01): istek başına nonce. İstek başlığına da yazılıyor: Next kendi betiklerine nonce'u buradan
   * (content-security-policy) koyar; kök düzen satır içi betiğe x-nonce'tan.
   */
  const nonce = nonceUret();
  /* 37: ilk istek (CDN henüz bilinmiyor) kısa süre bekler: panel tek sayfa, ilk belgenin politikası oturum boyu geçerli */
  if (!kurulumKipi && !cdn && !cdnOkunamadi) await Promise.race([cdnTazele(), new Promise((r) => setTimeout(r, 1500))]);
  else if (!kurulumKipi && (!cdn || cdn.bitis < Date.now())) void cdnTazele();
  if (!kurulumKipi && (!cspKip || cspKip.bitis < Date.now())) kipTazele();
  const kip: CspKip = kurulumKipi ? "zorla" : cspKip?.deger ?? "zorla";
  const yedek = process.env.CDN_BASE || process.env.NEXT_PUBLIC_CDN_BASE || null;
  /* 33: düz HTTP ile açılan panelde (ör. http://ip) "upgrade-insecure-requests" panelin kendi dosyalarını bozardı */
  const https = _req.nextUrl.protocol === "https:" || (_req.headers.get("x-forwarded-proto") ?? "").split(",")[0]?.trim() === "https";
  const politika = kurulumKipi
    ? panelCsp(null, null, { nonce, kip, rapor: null, https })
    : panelCsp(process.env.SUPABASE_URL, cdn?.deger ?? yedek, { nonce, kip, rapor: "/api/csp-rapor", https, cdnBilinmiyor: !cdn && !yedek && cdnOkunamadi, site: cdn?.site ?? null });
  const istekBasliklari = new Headers(_req.headers);
  istekBasliklari.set("x-nonce", nonce);
  istekBasliklari.set("content-security-policy", politika);
  const res = NextResponse.next({ request: { headers: istekBasliklari } });
  res.headers.set(cspBaslikAdi(kip), politika);
  if (!kurulumKipi) res.headers.set("Reporting-Endpoints", 'csp="/api/csp-rapor"');
  return res;
}
