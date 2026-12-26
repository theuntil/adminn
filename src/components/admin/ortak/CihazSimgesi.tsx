/**
 * 66 — CİHAZ SİMGESİ: platform (Apple, Android, Linux, ekran) ve köşede tarayıcı rozeti (Safari, Chrome, Firefox,
 * Opera; diğerleri genel küre). Profil › Oturumlar, Erişim ve bildirim hedeflerinde aynı görünüm.
 * Simgeler süs: yanında her zaman yazılı ad var (aria-hidden).
 */
import React from "react";

import type { Isletim, Tarayici } from "@/lib/cihaz";
import { MARKA, type MarkaSimgesi } from "@/lib/marka-simgeleri";

type MarkaAdi = keyof typeof MARKA;

const KOYU = "#0E0F0C";

/** Tek renkli marka simgesi (24×24 görünüm kutusu). Markanın kendi rengi: panel temasından bağımsız (data-kb-tema-yok) */
export function MarkaGlyph({ ad, boy = 16, renk }: { ad: MarkaAdi; boy?: number; renk?: string }) {
  const m: MarkaSimgesi = MARKA[ad];
  return (
    <svg aria-hidden data-kb-tema-yok="" width={boy} height={boy} viewBox="0 0 24 24" focusable="false" style={{ display: "block", flex: "none" }}>
      <path d={m.d} fill={renk ?? (m.renk === "#000000" ? KOYU : m.renk)} />
    </svg>
  );
}

export type GenelTur = "ekran" | "kure" | "cihaz" | "uygulama";

const GENEL: Record<GenelTur, string> = {
  ekran: "M3 5h18v11H3zM8 20h8M12 16v4",
  kure: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  cihaz: "M7 3h10v18H7zM11 18h2",
  uygulama: "M5 5h14v14H5zM9 12h6M12 9v6",
};

/** Genel çizgi simge (marka yoksa) */
export function GenelGlyph({ tur, boy = 16, renk = KOYU }: { tur: GenelTur; boy?: number; renk?: string }) {
  return (
    <svg aria-hidden width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke={renk} strokeWidth={1.9} strokeLinecap="round"
      strokeLinejoin="round" focusable="false" style={{ display: "block", flex: "none" }}>
      <path d={GENEL[tur]} />
    </svg>
  );
}

/** Platformun simgesi */
export function PlatformGlyph({ isletim, boy = 16 }: { isletim: Isletim; boy?: number }) {
  if (isletim === "ios" || isletim === "ipados" || isletim === "macos") return <MarkaGlyph ad="apple" boy={boy} />;
  if (isletim === "android" || isletim === "harmonyos") return <MarkaGlyph ad="android" boy={boy} />;
  if (isletim === "linux") return <MarkaGlyph ad="linux" boy={boy} renk={KOYU} />;
  if (isletim === "chromeos") return <MarkaGlyph ad="chrome" boy={boy} />;
  if (isletim === "windows") return <GenelGlyph tur="ekran" boy={boy} />;
  return <GenelGlyph tur="cihaz" boy={boy} />;
}

/** Tarayıcının simgesi */
export function TarayiciGlyph({ tarayici, boy = 12 }: { tarayici: Tarayici; boy?: number }) {
  if (tarayici === "safari") return <MarkaGlyph ad="safari" boy={boy} />;
  if (tarayici === "chrome") return <MarkaGlyph ad="chrome" boy={boy} />;
  if (tarayici === "firefox") return <MarkaGlyph ad="firefox" boy={boy} />;
  if (tarayici === "opera") return <MarkaGlyph ad="opera" boy={boy} />;
  if (tarayici === "uygulama") return <GenelGlyph tur="uygulama" boy={boy} />;
  return <GenelGlyph tur="kure" boy={boy} renk="#454745" />;
}

/** Kutulu cihaz simgesi: ortada platform, köşede tarayıcı rozeti */
export default function CihazSimgesi({ isletim, tarayici, boy = 44, rozet = true }: {
  isletim: Isletim; tarayici?: Tarayici | null; boy?: number; rozet?: boolean;
}) {
  const r = Math.round(boy * 0.42);
  return (
    <span aria-hidden className="kb-cs" style={{ width: boy, height: boy, borderRadius: Math.round(boy * 0.32) }}>
      <PlatformGlyph isletim={isletim} boy={Math.round(boy * 0.46)} />
      {rozet && tarayici && tarayici !== "diger" ? (
        <span className="kb-cs-rozet" style={{ width: r, height: r }}>
          <TarayiciGlyph tarayici={tarayici} boy={Math.round(r * 0.66)} />
        </span>
      ) : null}
    </span>
  );
}
