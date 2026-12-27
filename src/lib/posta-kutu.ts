/* ══════════════════════════════════════════════════════════════
   WEB POSTASI (yama 306 · 317i — Stalwart JMAP) — köprü yanıtlarını okuma ve ekran kararları
   (saf; test-posta-kutu.ts sınıyor). Ağ: lib/posta-istemci.ts

   Köprü (bot, 127.0.0.1) yanıtları: klasorler · iletiler/ara/yildizli · ileti · kota · durum ·
   gonder · taslak. Kimlikler sunucunun (JMAP) kimlikleri: klasör ve ileti kimliği metin.
   ══════════════════════════════════════════════════════════════ */

export type KlasorRolu = "inbox" | "sent" | "drafts" | "trash" | "junk" | "archive";
const ROLLER: readonly KlasorRolu[] = ["inbox", "drafts", "sent", "archive", "junk", "trash"];

export interface Klasor { id: string; ad: string; ust: string | null; rol: KlasorRolu | null; toplam: number; okunmamis: number; sira: number }
export interface Kisi { ad: string | null; adres: string }
export interface IletiOzeti {
  id: string; klasorler: string[]; konu: string; kimden: Kisi | null; kime: Kisi[]; cc: Kisi[]; tarih: string | null;
  onizleme: string; boyut: number; okunmadi: boolean; yildizli: boolean; yanitlandi: boolean; ekli: boolean;
}
export interface Ek { id: string; ad: string; tur: string; boyut: number; satirIci: boolean; cid: string | null }
export interface IletiAyrinti {
  ileti: IletiOzeti & { ekler: Ek[]; mesajId: string | null; referanslar: string[] };
  metin: string;
  html: string;
  uzakGorsel: boolean;
}
/** devami (30y): bu sayfadan sonra posta var mı (köprü söyler; eski köprüde sayfa numarasından) */
export interface Sayfalama { sayfa: number; adet: number; toplam: number; sayfaSayisi: number; devami: boolean }
export interface Kota { kullanilan: number; sinir: number | null; destekli: boolean }
export interface KopruDurumu {
  adres: string; saltOkunur: boolean; baskasinin: boolean; bitis: string | null; gorunenAd: string | null;
  imza: string | null; webPostasi: boolean; tur: "kisi" | "grup";
}

const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const dizi = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const metin = (x: unknown): string => (typeof x === "string" ? x : "");
const metinYa = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x : null);
const sayi = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) ? x : 0);
const KIMLIK = /^[A-Za-z0-9_-]{1,64}$/;
const BLOB = /^[A-Za-z0-9_-]{1,200}$/;

const kisiOku = (x: unknown): Kisi | null => {
  const o = nesne(x);
  const adres = metin(o.adres).trim();
  return adres ? { ad: metinYa(o.ad), adres } : null;
};
const kisiler = (x: unknown): Kisi[] => dizi(x).map(kisiOku).filter((k): k is Kisi => k !== null);

export function klasorlerOku(x: unknown): Klasor[] {
  return dizi(nesne(x).klasorler).map((k): Klasor | null => {
    const o = nesne(k);
    const id = metin(o.id);
    if (!KIMLIK.test(id)) return null;
    const rol = ROLLER.includes(o.rol as KlasorRolu) ? (o.rol as KlasorRolu) : null;
    return { id, ad: metin(o.ad) || "(adsız)", ust: KIMLIK.test(metin(o.ust)) ? metin(o.ust) : null, rol,
      toplam: sayi(o.toplam), okunmamis: sayi(o.okunmamis), sira: sayi(o.sira) };
  }).filter((k): k is Klasor => k !== null);
}

function ozetOku(x: unknown): IletiOzeti | null {
  const o = nesne(x);
  const id = metin(o.id);
  if (!KIMLIK.test(id)) return null;
  return {
    id, klasorler: dizi(o.klasorler).filter((k): k is string => typeof k === "string" && KIMLIK.test(k)),
    konu: metin(o.konu), kimden: kisiOku(o.kimden), kime: kisiler(o.kime), cc: kisiler(o.cc), tarih: metinYa(o.tarih),
    onizleme: metin(o.onizleme), boyut: sayi(o.boyut), okunmadi: o.okunmadi === true, yildizli: o.yildizli === true,
    yanitlandi: o.yanitlandi === true, ekli: o.ekli === true,
  };
}

export function iletilerOku(x: unknown): { iletiler: IletiOzeti[]; sayfalama: Sayfalama } {
  const o = nesne(x), s = nesne(o.sayfalama);
  const iletiler = dizi(o.iletiler).map(ozetOku).filter((m): m is IletiOzeti => m !== null);
  return {
    iletiler,
    sayfalama: { sayfa: Math.max(1, sayi(s.sayfa) || 1), adet: sayi(s.adet) || iletiler.length, toplam: sayi(s.toplam) || iletiler.length,
      sayfaSayisi: Math.max(1, sayi(s.sayfa_sayisi) || 1),
      devami: typeof s.devami === "boolean" ? s.devami : Math.max(1, sayi(s.sayfa) || 1) < Math.max(1, sayi(s.sayfa_sayisi) || 1) },
  };
}

export function iletiOku(x: unknown): IletiAyrinti | null {
  const o = nesne(x), i = nesne(o.ileti);
  const ozet = ozetOku(i);
  if (!ozet) return null;
  const ekler = dizi(i.ekler).map((e): Ek | null => {
    const r = nesne(e);
    const id = metin(r.id);
    if (!BLOB.test(id)) return null;
    return { id, ad: metin(r.ad) || "ek", tur: metin(r.tur) || "application/octet-stream", boyut: sayi(r.boyut), satirIci: r.satir_ici === true, cid: metinYa(r.cid) };
  }).filter((e): e is Ek => e !== null);
  return {
    ileti: { ...ozet, ekler, mesajId: metinYa(i.mesaj_id), referanslar: dizi(i.referanslar).filter((r): r is string => typeof r === "string") },
    metin: metin(o.metin), html: metin(o.html), uzakGorsel: o.uzak_gorsel === true,
  };
}

export function kotaOku(x: unknown): Kota | null {
  const k = nesne(nesne(x).kota);
  if (!Object.keys(k).length) return null;
  const sinir = typeof k.sinir === "number" && k.sinir > 0 ? k.sinir : null;
  return { kullanilan: sayi(k.kullanilan), sinir, destekli: k.destekli === true };
}

export function kopruDurumuOku(x: unknown): KopruDurumu | null {
  const o = nesne(x);
  const adres = metin(o.adres);
  if (!adres.includes("@")) return null;
  return {
    adres, saltOkunur: o.salt_okunur === true, baskasinin: o.baskasinin === true, bitis: metinYa(o.bitis),
    gorunenAd: metinYa(o.gorunen_ad), imza: metinYa(o.imza), webPostasi: o.web_postasi === true, tur: o.tur === "grup" ? "grup" : "kisi",
  };
}

/* ── klasörler ──────────────────────────────────────────────────── */

export const ROL_ADI: Record<KlasorRolu, string> = {
  inbox: "Gelen kutusu", drafts: "Taslaklar", sent: "Gönderilenler", archive: "Arşiv", junk: "Spam", trash: "Çöp kutusu",
};

export interface KlasorSatiri { klasor: Klasor; ad: string; derinlik: number }

/** Gezinti sırası: özel klasörler (Gelen, Taslaklar, Gönderilenler, Arşiv, Spam, Çöp) sonra kişinin klasörleri (ağaç) */
export function klasorSirasi(l: readonly Klasor[]): KlasorSatiri[] {
  const ozel = ROLLER.map((r) => l.find((k) => k.rol === r)).filter((k): k is Klasor => !!k)
    .map((k) => ({ klasor: k, ad: ROL_ADI[k.rol!], derinlik: 0 }));
  const kisisel = l.filter((k) => !k.rol);
  const kok = (k: Klasor) => !k.ust || k.ust === k.id || !kisisel.some((x) => x.id === k.ust);
  const sirala = (x: Klasor[]) => x.sort((a, b) => a.sira - b.sira || a.ad.localeCompare(b.ad, "tr"));
  const out: KlasorSatiri[] = [];
  const gorulen = new Set<string>();
  const gez = (k: Klasor, d: number) => {
    if (gorulen.has(k.id)) return;
    gorulen.add(k.id);
    out.push({ klasor: k, ad: k.ad, derinlik: Math.min(d, 6) });
    for (const c of sirala(kisisel.filter((x) => x.ust === k.id && x.id !== k.id))) gez(c, d + 1);
  };
  for (const k of sirala(kisisel.filter(kok))) gez(k, 0);
  /* döngülü (bozuk) üst bağları: görünmeden kalmasın */
  for (const k of sirala(kisisel.filter((x) => !gorulen.has(x.id)))) gez(k, 0);
  return [...ozel, ...out];
}

/* ── yazma yardımcıları ─────────────────────────────────────────── */

const EPOSTA = /^[^\s@<>"(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

/** "Ad <a@b.c>, x@y.z; …" → adresler (küçük harf, tekil) ve hatalı parçalar */
export function alicilarCoz(ham: string): { adresler: string[]; hatali: string[] } {
  const adresler: string[] = [], hatali: string[] = [];
  for (const p of ham.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const a = (/<([^<>]+)>\s*$/.exec(p)?.[1] ?? p).trim().toLowerCase();
    if (EPOSTA.test(a)) { if (!adresler.includes(a)) adresler.push(a); } else hatali.push(p);
  }
  return { adresler, hatali };
}

export const yanitKonusu = (k: string): string => (/^\s*(re|ynt|yanıt|cvp)\s*:/i.test(k) ? k.trim() : `Re: ${k.trim()}`.trim());
export const iletKonusu = (k: string): string => (/^\s*(fwd?|ilt|iletilen)\s*:/i.test(k) ? k.trim() : `İlt: ${k.trim()}`.trim());

const kisiMetni = (k: Kisi | null): string => (!k ? "—" : k.ad ? `${k.ad} <${k.adres}>` : k.adres);

/** Yanıtın altındaki alıntı (en çok 80 satır) */
export function alinti(m: Pick<IletiOzeti, "kimden">, tarihMetni: string, metinHam: string): string {
  const satirlar = metinHam.replace(/\r\n?/g, "\n").split("\n");
  const kisa = satirlar.slice(0, 80).map((s) => `> ${s}`).join("\n");
  return `\n\n${tarihMetni} tarihinde ${kisiMetni(m.kimden)} yazdı:\n${kisa}${satirlar.length > 80 ? "\n> …" : ""}`;
}

/** İletilen postanın başlık bloğu */
export function iletmeBlogu(m: Pick<IletiOzeti, "kimden" | "kime" | "cc" | "konu">, tarihMetni: string, metinHam: string): string {
  return ["", "", "---------- İletilen posta ----------", `Kimden: ${kisiMetni(m.kimden)}`, `Tarih: ${tarihMetni}`,
    `Konu: ${m.konu || "(konu yok)"}`, `Kime: ${m.kime.map(kisiMetni).join(", ") || "—"}`,
    ...(m.cc.length ? [`Bilgi: ${m.cc.map(kisiMetni).join(", ")}`] : []), "", metinHam].join("\n");
}

/** Yanıtlanacak adresler: gelen postada gönderen; kendi gönderdiğinde alıcılar. Hepsini yanıtla: Cc'ler (kendisi hariç) */
export function yanitAlicilari(m: IletiOzeti, ben: string, hepsi: boolean): { kime: string[]; cc: string[] } {
  const k = ben.toLowerCase();
  const disla = (l: Kisi[]) => l.map((x) => x.adres.toLowerCase()).filter((a) => a !== k);
  const kendim = m.kimden?.adres.toLowerCase() === k;
  const kime = kendim ? disla(m.kime) : m.kimden ? [m.kimden.adres.toLowerCase()] : [];
  const cc = hepsi ? [...new Set([...(kendim ? [] : disla(m.kime)), ...disla(m.cc)])].filter((a) => !kime.includes(a)) : [];
  return { kime: [...new Set(kime)], cc };
}

export const YASAK_UZANTI = /\.(exe|com|scr|pif|bat|cmd|vbs|vbe|js|jse|wsf|wsh|msi|msp|hta|cpl|jar|ps1|psm1|reg|lnk|dll|sys|apk|app|dmg|iso|img)$/i;
export const EK_SINIRI = 20 * 1024 * 1024;

/** Eklenecek dosyalar: en çok 20, toplam 20 MB, çalıştırılabilir yok */
export function ekHatasi(dosyalar: ReadonlyArray<{ ad: string; boyut: number }>): string | null {
  const yasak = dosyalar.find((d) => YASAK_UZANTI.test(d.ad.trim()));
  if (yasak) return `“${yasak.ad}” çalıştırılabilir dosya; güvenlik için gönderilmez`;
  if (dosyalar.length > 20) return "En çok 20 ek";
  if (dosyalar.reduce((t, d) => t + d.boyut, 0) > EK_SINIRI) return "Ekler toplam 20 MB'ı geçemez";
  return null;
}

/** Yazılan posta gönderilebilir mi (alıcı, sayı, boşluk) */
export function gonderimHatasi(p: { kime: string; cc: string; bcc: string; metin: string; ekSayisi: number; imza: string }): string | null {
  const a = alicilarCoz(p.kime), c = alicilarCoz(p.cc), b = alicilarCoz(p.bcc);
  if (a.hatali.length || c.hatali.length || b.hatali.length) return `Geçersiz adres: ${[...a.hatali, ...c.hatali, ...b.hatali][0]}`;
  if (!a.adresler.length) return "En az bir alıcı yaz";
  if (new Set([...a.adresler, ...c.adresler, ...b.adresler]).size > 50) return "Bir postada en çok 50 alıcı";
  const govde = p.metin.replace(p.imza, "").trim();
  if (!govde && !p.ekSayisi) return "Posta boş";
  return null;
}

/* ── zaman ──────────────────────────────────────────────────────── */

const GUN_KISA = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

/** Liste saati (bugün → 09:48, dün → Dün, bu hafta → Pzt, sonra → 5 Ara) ve uzun metin */
export function postaZamani(iso: string | null | undefined, simdi = new Date()): { kisa: string; uzun: string } {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return { kisa: "", uzun: "" };
  const saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const bas = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const gun = Math.round((bas(simdi) - bas(d)) / 86_400_000);
  if (gun === 0) return { kisa: saat, uzun: `Bugün ${saat}` };
  if (gun === 1) return { kisa: "Dün", uzun: `Dün ${saat}` };
  if (gun > 1 && gun < 7) return { kisa: GUN_KISA[d.getDay()]!, uzun: `${d.toLocaleDateString("tr-TR", { weekday: "long" })} ${saat}` };
  const yil = d.getFullYear() === simdi.getFullYear();
  return {
    kisa: d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", ...(yil ? {} : { year: "2-digit" }) }),
    uzun: `${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", ...(yil ? {} : { year: "numeric" }) })} ${saat}`,
  };
}

/** Öznitelik değerinin kaçışını çöz (temizleyici &amp; &quot; &#39; &lt; &gt; yazar) */
const ozCoz = (v: string): string => v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/**
 * İleti gövdesi belgesi (sandbox'lı iframe; betik yok, sıkı CSP). Uzak görseller ancak istenirse ve BOT ÜZERİNDEN gelir
 * (39: köprü "gorseller" → data: adresi). Çerçeve panelin politikasını miras aldığı için tarayıcı uzak adresi zaten
 * yükleyemezdi; görseli bot aldığından gönderen okuyanın IP'sini de görmez. Gelmeyen görsel boş kalır.
 */
export function iletiBelgesi(html: string, gorseller: Readonly<Record<string, string>> | null = null): string {
  const icerik = gorseller
    ? html.replace(/ data-kb-src="([^"]*)"/g, (tam, v: string) => {
      const d = gorseller[ozCoz(v)];
      return typeof d === "string" && /^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/.test(d) ? ` src="${d}"` : tam;
    })
    : html;
  const csp = "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:";
  return '<!doctype html><html><head><meta charset="utf-8">'
    + `<meta http-equiv="Content-Security-Policy" content="${csp}">`
    + '<meta name="referrer" content="no-referrer"><base target="_blank"><style>html,body{margin:0;padding:0}'
    + "body{font:15px/1.6 Inter,system-ui,sans-serif;color:#0E0F0C;overflow-wrap:anywhere}img{max-width:100%;height:auto}"
    + "table{max-width:100%!important}pre{white-space:pre-wrap}blockquote{margin:0 0 0 8px;padding-left:12px;border-left:3px solid #E8EAE5}</style></head><body>"
    + icerik + "</body></html>";
}
