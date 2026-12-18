/* Deprem verisi çözücüleri (yama 312) — saf; sınanabilir, ortam değişkeni gerektirmez. */

export type DepremOlayi = {
  kaynak: "afad" | "kandilli"; olay_id: string; buyukluk: number; yer: string;
  enlem: number; boylam: number; derinlik: number | null; zaman: string;
};

const UC_SAAT = 3 * 3600_000;

export const sayi = (x: unknown): number => (typeof x === "number" ? x : Number(String(x ?? "").replace(",", ".")));

/** AFAD `YYYY-MM-DD HH:mm:ss` (UTC) */
export function afadTarih(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

/** AFAD yanıtı → olaylar (bozuk satır atılır) */
export function afadCoz(ham: unknown, simdi = new Date()): DepremOlayi[] {
  const dizi = Array.isArray(ham) ? ham : [];
  const out: DepremOlayi[] = [];
  for (const x of dizi as Record<string, unknown>[]) {
    const m = sayi(x?.magnitude), la = sayi(x?.latitude), lo = sayi(x?.longitude), de = sayi(x?.depth);
    const ham_t = String(x?.date ?? "");
    if (!Number.isFinite(m) || !Number.isFinite(la) || !Number.isFinite(lo) || !ham_t) continue;
    let t = Date.parse(/[zZ]|[+-]\d{2}:?\d{2}$/.test(ham_t) ? ham_t : ham_t.replace(" ", "T") + "Z");
    if (!Number.isFinite(t)) continue;
    if (t > simdi.getTime() + 3600_000) t -= UC_SAAT;   // Türkiye saati yazılmışsa
    out.push({
      kaynak: "afad", olay_id: String(x?.eventID ?? `${ham_t}-${la}-${lo}`).slice(0, 80), buyukluk: Math.round(m * 10) / 10,
      yer: String(x?.location ?? "").trim().slice(0, 120), enlem: la, boylam: lo,
      derinlik: Number.isFinite(de) ? de : null, zaman: new Date(t).toISOString(),
    });
  }
  return out;
}

/**
 * Kandilli `lst0.asp` metni → olaylar. Satır biçimi:
 * 2024.01.15 12:34:56  40.1234   28.1234        7.0      -.-  2.1  -.-   SAROS KORFEZI (EGE DENIZI)   İlksel
 * Büyüklük: ML, yoksa Mw, yoksa MD.
 */
export function kandilliCoz(metin: string): DepremOlayi[] {
  const out: DepremOlayi[] = [];
  const re = /^(\d{4})\.(\d{2})\.(\d{2})\s+(\d{2}):(\d{2}):(\d{2})\s+(-?\d+\.\d+)\s+(-?\d+\.\d+)\s+(\d+(?:\.\d+)?)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+?)\s{2,}/;
  for (const satir of metin.split(/\r?\n/)) {
    const m = re.exec(satir.trim() + "  ");
    if (!m) continue;
    const md = sayi(m[10]), ml = sayi(m[11]), mw = sayi(m[12]);
    const b = [ml, mw, md].find((v) => Number.isFinite(v) && v > 0);
    if (b === undefined) continue;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - UC_SAAT;
    out.push({
      kaynak: "kandilli", olay_id: `${m[1]}${m[2]}${m[3]}${m[4]}${m[5]}${m[6]}-${m[7]}-${m[8]}`,
      buyukluk: Math.round(b * 10) / 10, yer: m[13].trim().slice(0, 120),
      enlem: Number(m[7]), boylam: Number(m[8]), derinlik: Number(m[9]), zaman: new Date(t).toISOString(),
    });
  }
  return out;
}

