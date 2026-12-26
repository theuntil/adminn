/**
 * Gösterge paneli hesapları (30b) — saf işlevler, sınavı `test-pano.ts`.
 *
 * ⚠ GÜN SINIRI SUNUCUNUN GÜNÜ (UTC): istatistik uçları günleri UTC'ye göre
 *   grupluyor; burada da tarihler UTC tarih dizgisi ("2026-12-04").
 */

/* ── Selamlama ─────────────────────────────────────────────────── */

const SAAT_DILIMI = "Europe/Istanbul";

/** İstanbul saatine göre saat (0–23) ve ayın günü */
export function istanbulSaati(simdi: Date = new Date()): { saat: number; gun: number } {
  const p = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric", day: "numeric", hourCycle: "h23", timeZone: SAAT_DILIMI,
  }).formatToParts(simdi);
  const al = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return { saat: al("hour") % 24, gun: al("day") };
}

const SATIRLAR: { kadar: number; selam: string; satirlar: [string, string] }[] = [
  { kadar: 5, selam: "İyi geceler", satirlar: ["Gece nöbetindeki haberler sende emanet.", "Şehir uyurken gündem uyumuyor."] },
  { kadar: 11, selam: "Günaydın", satirlar: ["Kahveni al, gündem seni bekliyor.", "Bugünün ilk manşeti senden çıksın."] },
  { kadar: 17, selam: "İyi günler", satirlar: ["Gündem tam gaz, sen de öyle.", "Öğle sonrası okurlar en meraklı hâlinde."] },
  { kadar: 22, selam: "İyi akşamlar", satirlar: ["Akşam bülteni için güzel bir zaman.", "Günün özetini okurlar bekliyor."] },
  { kadar: 24, selam: "İyi geceler", satirlar: ["Yarının manşetleri şimdiden şekilleniyor.", "Gece yayını için sakin bir an."] },
];

/**
 * Prototipteki selamlama: saate göre "Günaydın, Ece" ve günün satırı
 * ("Kahveni al, gündem seni bekliyor. Kuzeybatı Haber’de bugün neler
 * oluyor, aşağıda.").
 */
export function selamla(adSoyad: string | null | undefined, siteAdi: string | null | undefined, simdi?: Date) {
  const { saat, gun } = istanbulSaati(simdi);
  const s = SATIRLAR.find((x) => saat < x.kadar) ?? SATIRLAR[SATIRLAR.length - 1]!;
  const ad = (adSoyad ?? "").trim().split(/\s+/)[0] ?? "";
  const site = (siteAdi ?? "").trim();
  const satir = s.satirlar[gun % s.satirlar.length]!;
  return {
    baslik: ad ? `${s.selam}, ${ad}` : s.selam,
    alt: site ? `${satir} ${site}${bulunmaEki(site)} bugün neler oluyor, aşağıda.` : `${satir} Bugün neler oluyor, aşağıda.`,
  };
}

/* ── Türkçe bulunma eki ("’de", "’ta") ──────────────────────────── */

const KALIN = new Set(["a", "ı", "o", "u"]);
const INCE = new Set(["e", "i", "ö", "ü"]);
const SERT = new Set(["f", "s", "t", "k", "ç", "ş", "h", "p"]);

/** Harf adı: kısaltmalar harf harf okunuyor ("TRT" → te-re-te) */
const HARF_ADI: Record<string, string> = {
  a: "a", b: "be", c: "ce", ç: "çe", d: "de", e: "e", f: "fe", g: "ge", ğ: "yumuşak ge",
  h: "he", ı: "ı", i: "i", j: "je", k: "ka", l: "le", m: "me", n: "ne", o: "o", ö: "ö",
  p: "pe", q: "kü", r: "re", s: "se", ş: "şe", t: "te", u: "u", ü: "ü", v: "ve", w: "ve",
  x: "iks", y: "ye", z: "ze",
};
const BIRLER = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const ONLAR = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];

/** Sayının okunuşunun son kelimesi ("24" → "dört", "40" → "kırk", "100" → "yüz") */
function sayiSonu(rakamlar: string): string {
  const n = rakamlar.replace(/^0+(?=\d)/, "");
  if (/^0+$/.test(n)) return "sıfır";
  const birler = Number(n.at(-1));
  if (birler) return BIRLER[birler]!;
  const onlar = Number(n.at(-2) ?? 0);
  if (onlar) return ONLAR[onlar]!;
  /* sondaki sıfır sayısı: 2 → "yüz" (500), 3–5 → "bin" (40 000), 6–8 → "milyon" */
  const sifir = n.length - n.replace(/0+$/, "").length;
  if (sifir === 2) return "yüz";
  if (sifir <= 5) return "bin";
  if (sifir <= 8) return "milyon";
  return "milyar";
}

/**
 * Özel adın bulunma eki, kesme işaretiyle: "Kuzeybatı Haber" → "’de",
 * "Gündem24" → "’te", "TRT" → "’de", "Kuzeybatı" → "’da".
 * Okunuş ünlü uyumuna (son ünlü) ve sertleşmeye (son ses f s t k ç ş h p) göre.
 */
export function bulunmaEki(ad: string): string {
  const kelime = (ad.trim().split(/\s+/).at(-1) ?? "").replace(/[^\p{L}\p{N}]+$/u, "");
  if (!kelime) return "’de";
  let okunus: string;
  const sonRakam = kelime.match(/\d+$/);
  if (sonRakam) okunus = sayiSonu(sonRakam[0]);
  else if (kelime.length >= 2 && kelime === kelime.toLocaleUpperCase("tr-TR") && /\p{Lu}/u.test(kelime)) {
    okunus = HARF_ADI[kelime.at(-1)!.toLocaleLowerCase("tr-TR")] ?? kelime.toLocaleLowerCase("tr-TR");
  } else okunus = kelime.toLocaleLowerCase("tr-TR");

  const harfler = [...okunus];
  const sonUnlu = [...harfler].reverse().find((h) => KALIN.has(h) || INCE.has(h));
  const unlu = sonUnlu && KALIN.has(sonUnlu) ? "a" : "e";
  const sert = SERT.has(harfler.at(-1) ?? "");
  return `’${sert ? "t" : "d"}${unlu}`;
}

/* ── Sayı ve fark biçimi ───────────────────────────────────────── */

export const sayi = (n: number) => Math.round(n).toLocaleString("tr-TR");

/** Büyük sayı: milyon ve üstü "2,41 M" (prototip), altı tam sayı */
export function buyukSayi(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(".", ",")} M`;
  return sayi(n);
}

export type Fark = { metin: string; yukari: boolean };

/**
 * Önceki döneme göre fark: "↑ 12,4%" (gün: bir ondalık), "↓ 6%" (hafta/ay:
 * tam sayı). Önceki dönem sıfırsa karşılaştırma yok (null).
 */
export function farkHesapla(simdi: number, onceki: number, ondalik: boolean): Fark | null {
  if (!Number.isFinite(simdi) || !Number.isFinite(onceki) || onceki <= 0) return null;
  const p = ((simdi - onceki) / onceki) * 100;
  const yukari = p >= 0;
  const mutlak = Math.abs(p);
  const deger = ondalik ? mutlak.toFixed(1).replace(".", ",") : String(Math.round(mutlak));
  return { metin: `${yukari ? "↑" : "↓"} ${deger}%`, yukari };
}

/* ── Takvim dönemleri (UTC tarih dizgisi) ──────────────────────── */

const GUN_MS = 86_400_000;
export const tarihDizgisi = (d: Date) => d.toISOString().slice(0, 10);
const tarihten = (s: string) => new Date(`${s}T00:00:00Z`);
export const gunEkle = (s: string, n: number) => tarihDizgisi(new Date(tarihten(s).getTime() + n * GUN_MS));

/** [başlangıç, bitiş] dahil gün listesi */
export function gunler(bas: string, bit: string): string[] {
  const out: string[] = [];
  for (let t = tarihten(bas).getTime(), son = tarihten(bit).getTime(); t <= son; t += GUN_MS) {
    out.push(tarihDizgisi(new Date(t)));
  }
  return out;
}

export type DonemOzeti = {
  dun: number; dunOncesi: number;
  hafta: number; gecenHafta: number;
  ay: number; gecenAy: number;
};

/**
 * Takvim dönemleri: hafta pazartesiden bugüne, ay ayın 1'inden bugüne.
 * Karşılaştırma geçen dönemin AYNI uzunluktaki kısmıyla (çarşamba
 * günü "geçen hafta pazartesi–çarşamba"), böylece yarım hafta tam
 * haftayla kıyaslanmıyor.
 */
export function donemOzeti(okuma: Map<string, number>, bugun: string): DonemOzeti {
  const al = (g: string) => okuma.get(g) ?? 0;
  const topla = (bas: string, bit: string) => (bas > bit ? 0 : gunler(bas, bit).reduce((n, g) => n + al(g), 0));
  const d = tarihten(bugun);
  const haftaGunu = (d.getUTCDay() + 6) % 7; /* pazartesi 0 */
  const haftaBasi = gunEkle(bugun, -haftaGunu);

  const ayBasi = `${bugun.slice(0, 8)}01`;
  const gecenAyBasiT = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1));
  const gecenAyUzunluk = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0)).getUTCDate();
  const gecenAyBasi = tarihDizgisi(gecenAyBasiT);
  const gecenAySonu = tarihDizgisi(new Date(Date.UTC(
    gecenAyBasiT.getUTCFullYear(), gecenAyBasiT.getUTCMonth(), Math.min(d.getUTCDate(), gecenAyUzunluk))));

  return {
    dun: al(gunEkle(bugun, -1)),
    dunOncesi: al(gunEkle(bugun, -2)),
    hafta: topla(haftaBasi, bugun),
    gecenHafta: topla(gunEkle(haftaBasi, -7), gunEkle(bugun, -7)),
    ay: topla(ayBasi, bugun),
    gecenAy: topla(gecenAyBasi, gecenAySonu),
  };
}

/** Son `n` tamamlanmış günün değerleri (dünden geriye, eskiden yeniye) */
export function sonGunler(okuma: Map<string, number>, bugun: string, n: number): number[] {
  return gunler(gunEkle(bugun, -n), gunEkle(bugun, -1)).map((g) => okuma.get(g) ?? 0);
}

/* ── Çizgi yolları (prototipin `path` ve kıvılcım hesapları) ──────── */

/** Büyük eğri: 0 tabanlı, üstte %10 pay, kenarlarda 12 px (prototip `path`) */
export function egriYolu(degerler: number[], g: number, y: number, pay = 12): { cizgi: string; alan: string } {
  const v = degerler.length === 1 ? [degerler[0]!, degerler[0]!] : degerler;
  if (v.length === 0) return { cizgi: "", alan: "" };
  const enCok = Math.max(1, ...v) * 1.1;
  const n = v.length;
  const nok = v.map((d, i) => [(i / (n - 1)) * g, y - pay - (d / enCok) * (y - pay * 2)] as const);
  const cizgi = "M" + nok.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" L");
  return { cizgi, alan: `${cizgi} L${g},${y} L0,${y} Z` };
}

/**
 * Kıvılcım (kart altındaki küçük çizgi): en küçüğün %80'i taban, 200×56
 * kutuda 8–52 arası (prototip). Hepsi eşitse düz çizgi ortada.
 */
export function kivilcimYolu(degerler: number[], ust = 8, alt = 52, kutu = 56): { cizgi: string; alan: string } {
  const v = degerler.length === 1 ? [degerler[0]!, degerler[0]!] : degerler;
  if (v.length === 0) return { cizgi: "", alan: "" };
  const mx = Math.max(...v);
  const mn = Math.min(...v) * 0.8;
  const aralik = mx - mn;
  const n = v.length;
  const nok = v.map((d, i) => [
    (i / (n - 1)) * 200,
    aralik > 0 ? alt - ((d - mn) / aralik) * (alt - ust) : (ust + alt) / 2,
  ] as const);
  const cizgi = "M" + nok.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L");
  return { cizgi, alan: `${cizgi} L200 ${kutu} L0 ${kutu} Z` };
}

/* ── Göreli zaman ("12 dk") ────────────────────────────────────── */

export function goreliZaman(iso: string, simdi: Date = new Date()): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const dk = Math.floor((simdi.getTime() - t) / 60_000);
  if (dk < 1) return "şimdi";
  if (dk < 60) return `${dk} dk`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa`;
  return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: SAAT_DILIMI });
}

/** "Bugün 10:05", "Dün 18:20", "3 Ara 10:05" (İstanbul saatiyle) */
export function kisaZaman(iso: string, simdi: Date = new Date()): string {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return "";
  const gunAdi = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: SAAT_DILIMI }).format(d);
  const saat = t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: SAAT_DILIMI });
  const g = gunAdi(t);
  if (g === gunAdi(simdi)) return `Bugün ${saat}`;
  if (g === gunAdi(new Date(simdi.getTime() - GUN_MS))) return `Dün ${saat}`;
  return `${t.toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: SAAT_DILIMI })} ${saat}`;
}

/* ── 31: yeni gösterge paneli (tipli Pano) ─────────────────────── */

/**
 * Saatlik grafiğin etiketi: istatistik günü veritabanının gününden (UTC 00:00 = İstanbul 03:00) başlar;
 * `saat` o günün kaçıncı saati. Eski panel her çizgiye aynı saati yazıyordu ("03:00 03:00 …").
 */
export function saatEtiketi(gunBasi: string, saat: number): string {
  const t = Date.parse(gunBasi);
  if (!Number.isFinite(t)) return "";
  return new Date(t + saat * 3_600_000).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: SAAT_DILIMI });
}

export interface YapilacakGirdisi {
  bekleyenHaber?: number | null; bekleyenYorum?: number | null; sikayet?: number | null; okunmamisPosta?: number | null;
  eslenmemisKategori?: number | null; eslenmemisSehir?: number | null; hataliMedya?: number | null;
  saglayiciHatasi?: number | null; botKapali?: boolean | null; botDurakli?: boolean | null;
  /** 32 (M-02): kaynağı (ajans/RSS) yayındaki hâlini değiştiren ya da iptal eden haberler */
  incelenecek?: number | null; ilkIncelenecek?: string | null;
}
export interface Yapilacak { kod: string; baslik: string; sayi: number | null; ton: "uyari" | "bilgi"; git: readonly [string, string | null] }

/** "Yapılacaklar" listesi: yalnız sıfır olmayanlar; önce sorunlar (uyarı), sonra iş kuyruğu */
export function yapilacakListesi(g: YapilacakGirdisi): Yapilacak[] {
  const n = (x: number | null | undefined) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.round(x) : 0);
  const l: Yapilacak[] = [];
  if (g.botKapali) l.push({ kod: "bot", baslik: "Haber botu kapalı", sayi: null, ton: "uyari", git: ["settings", "tab:bot"] });
  else if (g.botDurakli) l.push({ kod: "bot", baslik: "Haber botu kendini duraklattı", sayi: null, ton: "uyari", git: ["settings", "tab:bot"] });
  if (n(g.saglayiciHatasi)) l.push({ kod: "servis", baslik: "Hata veren servis", sayi: n(g.saglayiciHatasi), ton: "uyari", git: ["services", null] });
  if (n(g.incelenecek)) {
    l.push({ kod: "inceleme", baslik: "Kaynağı değişen haber", sayi: n(g.incelenecek), ton: "uyari",
      git: n(g.incelenecek) === 1 && g.ilkIncelenecek ? ["newsDetail", g.ilkIncelenecek] : ["home", "inceleme"] });
  }
  if (n(g.hataliMedya)) l.push({ kod: "medya", baslik: "İndirilemeyen medya", sayi: n(g.hataliMedya), ton: "uyari", git: ["bots", null] });
  if (n(g.bekleyenHaber)) l.push({ kod: "haber", baslik: "Onay bekleyen haber", sayi: n(g.bekleyenHaber), ton: "bilgi", git: ["pending", null] });
  if (n(g.bekleyenYorum)) l.push({ kod: "yorum", baslik: "Onay bekleyen yorum", sayi: n(g.bekleyenYorum), ton: "bilgi", git: ["comments", null] });
  if (n(g.sikayet)) l.push({ kod: "sikayet", baslik: "Yeni şikâyet", sayi: n(g.sikayet), ton: "bilgi", git: ["complaints", null] });
  if (n(g.eslenmemisKategori)) l.push({ kod: "kategori", baslik: "Eşlenmemiş ajans kategorisi", sayi: n(g.eslenmemisKategori), ton: "bilgi", git: ["services", null] });
  if (n(g.eslenmemisSehir)) l.push({ kod: "sehir", baslik: "Eşlenmemiş ajans şehri", sayi: n(g.eslenmemisSehir), ton: "bilgi", git: ["services", null] });
  if (n(g.okunmamisPosta)) l.push({ kod: "posta", baslik: "Okunmamış posta", sayi: n(g.okunmamisPosta), ton: "bilgi", git: ["mail", null] });
  return l;
}

/** 32 (M-02): admin_haber_incelemeler → satırlar (bozuk satır atılır) */
export interface IncelemeSatiri { id: string; baslik: string; neden: string; zaman: string | null }
export function incelemeleriOku(d: unknown): IncelemeSatiri[] {
  if (!Array.isArray(d)) return [];
  return d.flatMap((r): IncelemeSatiri[] => {
    if (!r || typeof r !== "object") return [];
    const x = r as Record<string, unknown>;
    if (typeof x.id !== "string" || !x.id) return [];
    return [{
      id: x.id, baslik: String(x.baslik ?? "").trim() || "(başlıksız)",
      neden: String(x.neden ?? "").trim() || "Kaynak haberi güncelledi", zaman: typeof x.zaman === "string" ? x.zaman : null,
    }];
  });
}

/** Trafik kaynakları ve cihaz payları (yüzde, toplamı 100'e yuvarlanmış; veri yoksa boş) */
export function paylar<K extends string>(x: Partial<Record<K, unknown>> | null | undefined, anahtarlar: readonly K[]): Array<{ k: K; n: number; yuzde: number }> {
  const l = anahtarlar.map((k) => ({ k, n: Math.max(0, Number(x?.[k] ?? 0) || 0) }));
  const t = l.reduce((s, a) => s + a.n, 0);
  if (t <= 0) return [];
  const ham = l.map((a) => ({ ...a, y: (a.n / t) * 100 }));
  const yuv = ham.map((a) => ({ k: a.k, n: a.n, yuzde: Math.floor(a.y) }));
  let kalan = 100 - yuv.reduce((s, a) => s + a.yuzde, 0);
  for (const i of ham.map((a, i) => [a.y - Math.floor(a.y), i] as const).sort((a, b) => b[0] - a[0]).map(([, i]) => i)) {
    if (kalan <= 0) break;
    yuv[i]!.yuzde += 1;
    kalan -= 1;
  }
  return yuv;
}
