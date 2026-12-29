import { createHash } from "node:crypto";

/* 46: reklam görseli anahtar eşlemesi (saf; iş: bakim-reklam-anahtar.ts) */

/** Eski anahtar → yeni (belirlenimci): `reklam/[<kimlik>/]<damga>-…​.png` → `kg/<damga>-<özet>.png` */
export function yeniReklamAnahtari(eski: string): string | null {
  const m = /^reklam\/(?:[0-9a-f-]{36}\/)?([A-Za-z0-9._-]{1,200})$/.exec(eski);
  if (!m) return null;
  const ad = m[1]!;
  const uzanti = /\.([A-Za-z0-9]{2,5})$/.exec(ad)?.[1]?.toLowerCase();
  if (!uzanti) return null;
  const damga = /^([0-9a-z]{6,12})-/.exec(ad)?.[1] ?? "e";
  const ozet = createHash("sha256").update(eski).digest("hex").slice(0, 10);
  return `kg/${damga}-${ozet}.${uzanti}`;
}
