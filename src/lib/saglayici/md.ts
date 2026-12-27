/**
 * Sağlayıcı dokümanları için küçük ve GÜVENLİ Markdown çözücü (yama 316).
 *
 * Çıktı bir ağaç: başlık, paragraf, sıralı/sırasız liste. Satır içi: düz metin, kalın, kod, bağlantı.
 * HTML hiçbir zaman üretilmez (çizici React öğesi kurar, innerHTML yok); bağlantı yalnız https.
 * Dokümanlar kod deposunda (saglayicilar/dokuman) ama yine de güvenilmez metin gibi işleniyor.
 */

export type Satirici =
  | { tur: "metin"; metin: string }
  | { tur: "kalin"; metin: string }
  | { tur: "kod"; metin: string }
  | { tur: "baglanti"; metin: string; adres: string };

export type Blok =
  | { tur: "baslik"; duzey: 1 | 2 | 3; parca: Satirici[]; metin: string }
  | { tur: "paragraf"; parca: Satirici[] }
  | { tur: "liste"; sirali: boolean; ogeler: Satirici[][] };

const HTTPS = /^https:\/\/[A-Za-z0-9.-]+(\/[^\s]*)?$/;

/** Satır içi: **kalın**, `kod`, [metin](https://…) */
export function satirIci(metin: string): Satirici[] {
  const out: Satirici[] = [];
  const desen = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let son = 0;
  for (const m of metin.matchAll(desen)) {
    const i = m.index ?? 0;
    if (i > son) out.push({ tur: "metin", metin: metin.slice(son, i) });
    if (m[1] !== undefined) out.push({ tur: "kalin", metin: m[1] });
    else if (m[2] !== undefined) out.push({ tur: "kod", metin: m[2] });
    else if (m[3] !== undefined && m[4] !== undefined) {
      /* yalnız https: başka şema (javascript:, http:, data:) düz metin kalır */
      out.push(HTTPS.test(m[4]) ? { tur: "baglanti", metin: m[3], adres: m[4] } : { tur: "metin", metin: m[0] });
    }
    son = i + m[0].length;
  }
  if (son < metin.length) out.push({ tur: "metin", metin: metin.slice(son) });
  return out;
}

const duz = (p: Satirici[]) => p.map((x) => x.metin).join("");

export function mdCoz(md: string): Blok[] {
  const bloklar: Blok[] = [];
  /* açık paragraf ve liste (kapanınca bloklara geçer) */
  const d: { paragraf: string[]; liste: { sirali: boolean; ogeler: string[] } | null } = { paragraf: [], liste: null };
  const paragrafiBitir = () => {
    if (d.paragraf.length) bloklar.push({ tur: "paragraf", parca: satirIci(d.paragraf.join(" ")) });
    d.paragraf = [];
  };
  const listeyiBitir = () => {
    if (d.liste) bloklar.push({ tur: "liste", sirali: d.liste.sirali, ogeler: d.liste.ogeler.map(satirIci) });
    d.liste = null;
  };
  for (const ham of md.replace(/\r\n/g, "\n").split("\n")) {
    const satir = ham.trimEnd();
    const b = /^(#{1,3})\s+(.+)$/.exec(satir);
    const oge = /^\s*[-*]\s+(.+)$/.exec(satir) ?? /^\s*\d{1,3}[.)]\s+(.+)$/.exec(satir);
    const sirali = /^\s*\d{1,3}[.)]\s+/.test(satir);
    if (b) {
      paragrafiBitir(); listeyiBitir();
      const parca = satirIci(b[2]!.trim());
      bloklar.push({ tur: "baslik", duzey: b[1]!.length as 1 | 2 | 3, parca, metin: duz(parca) });
    } else if (oge) {
      paragrafiBitir();
      if (!d.liste || d.liste.sirali !== sirali) { listeyiBitir(); d.liste = { sirali, ogeler: [] }; }
      d.liste.ogeler.push(oge[1]!.trim());
    } else if (!satir.trim()) {
      paragrafiBitir(); listeyiBitir();
    } else if (d.liste && /^\s{2,}\S/.test(ham)) {
      /* liste öğesinin devamı (girintili satır) */
      d.liste.ogeler[d.liste.ogeler.length - 1] += " " + satir.trim();
    } else {
      listeyiBitir();
      d.paragraf.push(satir.trim());
    }
  }
  paragrafiBitir(); listeyiBitir();
  return bloklar;
}

/** Dokümandaki bir bölüm ("## Anahtarı nereden alırım") — sihirbazın adım listesi için */
export function bolum(bloklar: Blok[], baslik: RegExp): Blok[] {
  const i = bloklar.findIndex((b) => b.tur === "baslik" && b.duzey === 2 && baslik.test(b.metin));
  if (i < 0) return [];
  const j = bloklar.findIndex((b, k) => k > i && b.tur === "baslik" && b.duzey <= 2);
  return bloklar.slice(i + 1, j < 0 ? undefined : j);
}
