import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./temel.css";
import { getConfigAsync } from "@/lib/config";
import { kurulumKipinde } from "@/lib/yonetici";
import { GORSEL_YUMUSAK } from "@/lib/gorsel-yumusak";

/**
 * YÖNETİM PANELİ — 30l: prototipin (MASTER_DOCUMENTATION) birebir çevirisi.
 *
 * Kök düzen yalnız temel biçemi ve tarayıcı yapılandırmasını taşır; bütün
 * arayüz `src/prototip` altındaki bileşenlerle istemcide çizilir.
 * Panel arama motorlarına hiçbir koşulda açılmaz.
 */
export const metadata: Metadata = {
  title: { default: "Yönetim", template: "%s · Yönetim" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

function guvenliJson(deger: unknown): string {
  return JSON.stringify(deger)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/* 32 (G-01): her istek kendi nonce'uyla çizilir (önceden çizilmiş sayfa nonce taşımaz) */
export const dynamic = "force-dynamic";

/* 44: görseller yumuşakça belirir — betik ve gerekçesi lib/gorsel-yumusak.ts */

export default async function KokDuzen({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  /* 30m: kurulum kipinde Supabase yok; ekran yapılandırma istemiyor */
  const cfg = kurulumKipinde()
    ? { supabaseUrl: "", supabaseAnonKey: "", siteUrl: "", cdnBase: "" }
    : await getConfigAsync();
  /* Yalnız herkese açık değerler (anon anahtar RLS ile korunuyor); servis anahtarı ASLA */
  const inject = `window.__KB_CONFIG=${guvenliJson({
    supabaseUrl: cfg.supabaseUrl,
    supabaseAnonKey: cfg.supabaseAnonKey,
    siteUrl: cfg.siteUrl,
    cdnBase: cfg.cdnBase,
  })};${GORSEL_YUMUSAK}`;
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* nonce: tarayıcı değeri DOM'dan gizliyor (CSP güvenliği); React geliştirme kipinde uyuşmazlık sayıyordu */}
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: inject }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
