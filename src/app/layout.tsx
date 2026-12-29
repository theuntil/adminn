import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./temel.css";
import { getConfigAsync, panelKurumRengi, panelSimgeleri } from "@/lib/config";
import { kurulumKipinde } from "@/lib/yonetici";
import { GORSEL_YUMUSAK } from "@/lib/gorsel-yumusak";
import { gorunumBetigi } from "@/lib/panel-renk";

/**
 * YÖNETİM PANELİ — 30l: prototipin (MASTER_DOCUMENTATION) birebir çevirisi.
 *
 * Kök düzen yalnız temel biçemi ve tarayıcı yapılandırmasını taşır; bütün
 * arayüz `src/prototip` altındaki bileşenlerle istemcide çizilir.
 * Panel arama motorlarına hiçbir koşulda açılmaz.
 */
const TEMEL: Metadata = {
  title: { default: "Yönetim", template: "%s · Yönetim" },
  robots: { index: false, follow: false, nocache: true },
};

/*
 * 54: sekme simgesi sitenin favicon'u (Ayarlar › Marka; koyu tema dosyası varsa koyu temada o) — sitedeki kuralla
 * aynı (web [locale]/layout.tsx). Favicon yoksa ya da okunamazsa simge verilmiyor. Kurulum kipinde Supabase yok.
 */
export async function generateMetadata(): Promise<Metadata> {
  if (kurulumKipinde()) return TEMEL;
  const s = await panelSimgeleri();
  if (!s.acik) return TEMEL;
  return {
    ...TEMEL,
    icons: {
      icon: [
        { url: s.acik, media: "(prefers-color-scheme: light)" },
        { url: s.koyu ?? s.acik, media: "(prefers-color-scheme: dark)" },
      ],
    },
  };
}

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
/* Tur 61–62: panel rengi ve teması ilk boyamadan önce — kişinin cihazdaki rengi, yoksa kurumun güncel rengi (sunucudan;
   yeni cihaz, çıkış sonrası, davet ve kurulum ekranları). lib/panel-renk.ts › gorunumBetigi */

export default async function KokDuzen({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  /* 30m: kurulum kipinde Supabase yok; ekran yapılandırma istemiyor */
  const cfg = kurulumKipinde()
    ? { supabaseUrl: "", supabaseAnonKey: "", siteUrl: "", cdnBase: "" }
    : await getConfigAsync();
  const GORUNUM = gorunumBetigi(kurulumKipinde() ? null : await panelKurumRengi());
  /* Yalnız herkese açık değerler (anon anahtar RLS ile korunuyor); servis anahtarı ASLA */
  const inject = `window.__KB_CONFIG=${guvenliJson({
    supabaseUrl: cfg.supabaseUrl,
    supabaseAnonKey: cfg.supabaseAnonKey,
    siteUrl: cfg.siteUrl,
    cdnBase: cfg.cdnBase,
  })};${GORSEL_YUMUSAK}${GORUNUM}`;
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
