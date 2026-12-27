/**
 * MAĞAZA VERİLERİ — panelin saf yardımcıları (yama 331 · 50; 51: indirme sayıları)
 *
 * Mobil uygulama › Platform dağılımı ve "Mağaza puanı" kutusu bunları kullanır. Kaynak
 * admin_magaza_durumu (bot altı saatte bir yazar): ayar ve sır dönmez, yalnız özet.
 * Değer gelmezse (satır yok, bot okumadı) her alan boş kalır; uydurma sayı yok.
 * 51: App Store Connect anahtarı ya da Play rapor kovası verildiyse son 30 günün indirmeleri (seri dahil).
 * 57: panel yalnız toplam indirmeyi (indirme.tum), puanı ve değerlendirme sayısını gösterir.
 */

export type MagazaPlatformu = "ios" | "android";

/** 51: son 30 günün indirmeleri (App Store: ilk indirme · Google Play: cihaz kurulumu) */
export interface MagazaIndirme {
  gun: number;
  toplam: number | null;
  /** App Store: penceredeki güncellemeler */
  guncelleme: number | null;
  /** Google Play: toplam kullanıcı kurulumu ve etkin cihaz kurulumu (raporun son günü) */
  tum: number | null;
  aktif: number | null;
  /** verisi olan son gün (YYYY-MM-DD) */
  sonGun: string | null;
  seri: Array<{ gun: string; n: number }>;
  /** indirmeler okunamadıysa nedeni (sürüm ve puan yine geçerli) */
  hata: string | null;
}

export interface MagazaDurumu {
  saglayici: "appstore" | "googleplay";
  etkin: boolean;
  surum: string | null;
  puan: number | null;
  puanSayisi: number | null;
  /** "genel": mağazanın puanı (App Store) · "son": son yorumların ortalaması (Google Play) */
  puanKapsami: "genel" | "son" | null;
  /** Google Play: yorum okuma izni yoksa false */
  puanIzni: boolean | null;
  ad: string | null;
  adres: string | null;
  okundu: string | null;
  sonHata: string | null;
  hataKodu: string | null;
  /** 51: indirme sayıları (bağlanmadıysa null) */
  indirme: MagazaIndirme | null;
}

export interface MagazaOzeti { ios: MagazaDurumu | null; android: MagazaDurumu | null }

const SAGLAYICI: Record<MagazaPlatformu, MagazaDurumu["saglayici"]> = { ios: "appstore", android: "googleplay" };

function metin(v: unknown, en = 300): string | null {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, en) : null;
}
function sayi(v: unknown, alt: number, ust: number): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= alt && n <= ust ? n : null;
}

const TARIH = /^\d{4}-\d{2}-\d{2}$/;

/** admin_magaza_durumu'nun indirme nesnesi → özet (bozuk alan boş; seri tarihe göre sıralı, en çok 60 gün) */
export function indirmeOku(v: unknown): MagazaIndirme | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const tam = (x: unknown) => { const n = sayi(x, 0, Number.MAX_SAFE_INTEGER); return n === null ? null : Math.trunc(n); };
  const seri = (Array.isArray(o.seri) ? o.seri : [])
    .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
    .filter((x) => typeof x.gun === "string" && TARIH.test(x.gun) && tam(x.n) !== null)
    .map((x) => ({ gun: x.gun as string, n: tam(x.n) as number }))
    .sort((a, b) => a.gun.localeCompare(b.gun))
    .slice(-60);
  const gun = tam(o.gun);
  return {
    gun: gun && gun >= 1 && gun <= 90 ? gun : 30,
    toplam: tam(o.toplam),
    guncelleme: tam(o.guncelleme),
    tum: tam(o.tum),
    aktif: tam(o.aktif),
    sonGun: typeof o.son_gun === "string" && TARIH.test(o.son_gun) ? o.son_gun : null,
    seri,
    hata: metin(o.hata),
  };
}

function platformOku(v: unknown, p: MagazaPlatformu): MagazaDurumu | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (o.saglayici !== SAGLAYICI[p]) return null;
  const adres = metin(o.adres);
  const kapsam = o.puan_kapsami === "genel" || o.puan_kapsami === "son" ? o.puan_kapsami : null;
  return {
    saglayici: SAGLAYICI[p],
    etkin: o.etkin === true,
    surum: metin(o.surum, 40),
    puan: sayi(o.puan, 0, 5),
    puanSayisi: sayi(o.puan_sayisi, 0, Number.MAX_SAFE_INTEGER),
    puanKapsami: kapsam,
    puanIzni: typeof o.puan_izni === "boolean" ? o.puan_izni : null,
    ad: metin(o.ad, 120),
    adres: adres && /^https:\/\/(apps\.apple\.com|play\.google\.com)\//.test(adres) ? adres : null,
    okundu: metin(o.okundu, 40),
    sonHata: metin(o.son_hata),
    hataKodu: metin(o.hata_kodu, 40),
    indirme: indirmeOku(o.indirme),
  };
}

/** admin_magaza_durumu yanıtı → iki platformun özeti (bozuk ya da eksik alan boş kalır) */
export function magazaOku(v: unknown): MagazaOzeti {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return { ios: platformOku(o.ios, "ios"), android: platformOku(o.android, "android") };
}

/** Bot en az bir kez okudu mu */
export function magazaOkunmus(m: MagazaDurumu | null): boolean {
  return !!m && !!m.okundu;
}

/** 4.6 → "4,6" */
export function puanMetni(n: number): string {
  return (Math.round(n * 10) / 10).toFixed(1).replace(".", ",");
}

/** Açık ve puanı okunmuş mağaza (puan kutusu ve satır bunu gösterir) */
function puanli(m: MagazaDurumu | null): m is MagazaDurumu & { puan: number } {
  return !!m && m.etkin && m.puan !== null;
}

/** "Mağaza puanı" kutusu: değer ve alt satır */
export function magazaKutusu(o: MagazaOzeti): { deger: string; alt: string } {
  const i = puanli(o.ios) ? o.ios : null;
  const a = puanli(o.android) ? o.android : null;
  if (i && a) return { deger: `${puanMetni((i.puan + a.puan) / 2)} / 5`, alt: "App Store ve Google Play ortalaması" };
  if (i) return { deger: `${puanMetni(i.puan)} / 5`, alt: "App Store" };
  if (a) return { deger: `${puanMetni(a.puan)} / 5`, alt: a.puanKapsami === "genel" ? "Google Play" : "Google Play · son yorumlar" };
  const bagli = (o.ios?.etkin ?? false) || (o.android?.etkin ?? false);
  return { deger: "—", alt: bagli ? "Puan henüz okunmadı" : "Mağaza bağlı değil" };
}

/** Puan satırı: "1.234 değerlendirme" · "son 12 yorum" · izin/veri yoksa açıklama */
export function puanAltMetni(m: MagazaDurumu): string {
  if (m.puan === null) {
    if (m.puanIzni === false) return "Puan için yorum izni yok";
    return m.puanKapsami === "son" ? "Son haftada yorum yok" : "Henüz puan yok";
  }
  if (m.puanKapsami === "son") return `son ${(m.puanSayisi ?? 0).toLocaleString("tr-TR")} yorum`;
  /* 51: Google Play genel puanı rapordan gelir; değerlendirme sayısı raporda yok */
  return m.puanSayisi === null ? "mağaza puanı" : `${m.puanSayisi.toLocaleString("tr-TR")} değerlendirme`;
}

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const AYLAR_UZUN = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

/** "2026-12-18" → "18 Ara" (uzun: "18 Aralık") */
export function gunMetni(g: string, uzun = false): string {
  if (!TARIH.test(g)) return g;
  const [, a, gg] = g.split("-").map(Number);
  return `${gg} ${(uzun ? AYLAR_UZUN : AYLAR)[(a ?? 1) - 1] ?? ""}`;
}

/** 12345 → "12.345"; 1.2 milyon ve üstü → "1,2 Mn" */
export function adetMetni(n: number): string {
  return n >= 1e6 ? `${(Math.round(n / 1e5) / 10).toLocaleString("tr-TR")} Mn` : n.toLocaleString("tr-TR");
}

/**
 * İndirme satırının metinleri: başlık, büyük sayı ve alt satır. App Store'da son gün dün
 * (Apple'ın günü Pasifik saatine göre); Google Play raporları birkaç gün geriden gelir.
 */
export function indirmeMetni(p: MagazaPlatformu, x: MagazaIndirme): { baslik: string; deger: string; alt: string } {
  const baslik = `${p === "ios" ? "İndirme" : "Kurulum"} · son ${x.gun} gün`;
  const deger = x.toplam === null ? "—" : adetMetni(x.toplam);
  const parca: string[] = [];
  if (p === "ios") {
    const son = x.seri.length ? x.seri[x.seri.length - 1]! : null;
    if (son && x.sonGun && son.gun === x.sonGun) parca.push(`${gunMetni(son.gun)}: ${adetMetni(son.n)}`);
    if (x.guncelleme) parca.push(`${adetMetni(x.guncelleme)} güncelleme`);
  } else {
    if (x.tum !== null) parca.push(`toplam ${adetMetni(x.tum)}`);
    if (x.aktif !== null) parca.push(`etkin ${adetMetni(x.aktif)}`);
    if (x.sonGun) parca.push(`rapor ${gunMetni(x.sonGun)} tarihine kadar`);
  }
  if (x.toplam === null && !parca.length) parca.push(p === "ios" ? "Rapor henüz okunmadı" : "Rapor henüz oluşmadı");
  return { baslik, deger, alt: parca.join(" · ") };
}

/**
 * 57 · kartın tek sayısı: mağazanın ömür boyu toplam indirmesi (App Store: ilk indirmeler · Google Play: kullanıcı
 * kurulumu). Bot hesaplıyor (indirme.tum); okunamadıysa önceki sayı görünür. Hesap bitmediyse "hesaplanıyor".
 */
export function toplamIndirme(x: MagazaIndirme | null): { deger: string | null; durum: "tamam" | "hesaplaniyor" | "hata" } {
  if (x && x.tum !== null) return { deger: adetMetni(x.tum), durum: "tamam" };
  if (x?.hata) return { deger: null, durum: "hata" };
  return { deger: null, durum: "hesaplaniyor" };
}

/**
 * Sihirbazın ön dolgusu: "Mağaza bağlantıları"nda girilmiş mağaza adresi varsa bağlantı alanına
 * (veritabanı kimliğe / paket adına çevirir). Başka adres önerilmez.
 */
export function magazaOnDolgu(p: MagazaPlatformu, adres: unknown): Record<string, string> {
  const t = typeof adres === "string" ? adres.trim() : "";
  if (!t) return {};
  if (p === "ios" && /^https:\/\/(apps|itunes)\.apple\.com\/(\S*\/)?id\d{5,12}([/?#]|$)/i.test(t)) return { uygulama: t };
  if (p === "android" && /^https:\/\/play\.google\.com\/store\/apps\/details\?(\S*&)?id=[A-Za-z][A-Za-z0-9_.]*/i.test(t)) return { paket: t };
  return {};
}
