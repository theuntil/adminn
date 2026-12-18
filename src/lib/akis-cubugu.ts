/**
 * Akış ekranlarının üst çubuğu (prototip: dc mantığındaki dots()) — tipli ve saf.
 * En çok dört adım adı görünür; geçerli adım ilerledikçe şerit kayar. Kurulum sihirbazı kullanır.
 */
export interface AkisNoktasi {
  etiket: string;
  i: number;
  /** geçerli adım ("1"); dar ekranda yalnız o görünür (.fl-lab[data-on="0"]) */
  on: "1" | "0";
  opaklik: number;
  renk: string;
  kalinlik: number;
}

export interface AkisCubugu {
  toplam: number;
  simdi: number;
  /** adım değişince içerik başa kaydırılır */
  anahtar: string;
  metin: string;
  genislik: string;
  dolu: string;
  kalanSol: string;
  seritGenislik: string;
  kaydir: string;
  noktalar: AkisNoktasi[];
}

export function akisCubugu(etiketler: readonly string[], gecerli: number, bitti: boolean): AkisCubugu {
  const n = etiketler.length;
  const c = Math.max(1, Math.min(gecerli || 1, Math.max(n, 1)));
  const i0 = c - 1;
  const m = Math.min(n, 4);
  const st = n > m ? Math.min(Math.max(i0 - 1, 0), n - m) : 0;
  const pos = bitti ? m - 1 : i0 - st;
  const pc = bitti || m < 2 ? 100 : pos === 0 ? 5 : Math.round((pos / (m - 1)) * 100);
  return {
    toplam: n,
    simdi: bitti ? n : c,
    anahtar: bitti ? "f" : `s${c}`,
    metin: bitti ? "Tamamlandı" : `Adım ${c} / ${n}: ${etiketler[c - 1] ?? ""}`,
    genislik: `${Math.max(1, m - 1) * 132}px`,
    dolu: `${pc}%`,
    kalanSol: pc >= 100 ? "100%" : `calc(${pc}% + 6px)`,
    seritGenislik: `${m > 1 ? ((n - 1) / (m - 1)) * 100 : 100}%`,
    kaydir: `translateX(-${n > 1 ? (st / (n - 1)) * 100 : 0}%)`,
    noktalar: etiketler.map((etiket, i) => {
      const on = !bitti && i === i0;
      const gorunur = i >= st && i < st + m;
      return { etiket, i, on: on ? "1" : "0", opaklik: gorunur ? 1 : 0, renk: on ? "#0E0F0C" : "#454745", kalinlik: on ? 700 : 400 };
    }),
  };
}
