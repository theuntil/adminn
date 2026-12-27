/**
 * AYARLAR › GÜVENLİK (32) — veritabanının güvenlik ölçümünü ve panel kararlarını okunur hâle getirir.
 *
 * Kaynaklar: admin_guvenlik_durumu() (RLS'siz tablo, search_path'siz tanımlayıcı, beklenmeyen anonim işlev,
 * 24 saatlik başarısız giriş ve CSP ihlali, aktif IP yasağı, iki adım, e-posta doğrulaması, CSP kipleri, ham IP
 * saklama, kasa yedeği), admin_csp_raporlari(gün), admin_olay_anahtarlari(). Saf modül: sınanabilir.
 */
export type CspKip = "rapor" | "zorla";
export type OlayAmaci = "trafik" | "piyasa" | "yorum";

export interface GuvenlikDurumu {
  rlssizTablo: string[];
  yolsuzTanimlayici: string[];
  anonFazla: string[];
  anonSayi: number;
  tablo: number;
  politika: number;
  tanimlayici: number;
  csp24s: number;
  girisHata24s: number;
  aktifYasak: number;
  ipListesi: boolean;
  ikiAdimZorunlu: boolean;
  epostaDogrulama: boolean;
  siteCsp: CspKip;
  panelCsp: CspKip;
  hamIpSaklamaGun: number | null;
  kasaYedegi: string | null;
}

export interface Bulgu {
  duzey: "kritik" | "uyari" | "iyi";
  baslik: string;
  metin: string;
}

export interface CspOzeti {
  kaynak: "site" | "panel";
  yonerge: string;
  engellenen: string;
  adet: number;
  son: string | null;
}

export interface OlayAnahtari {
  amac: OlayAmaci;
  var: boolean;
  ipucu: string | null;
  ayri: boolean;
  donduruldu: string | null;
  /** doğru anahtarla son istek (dakikalık çözünürlük) */
  sonKullanim: string | null;
  /** anahtar tanımlıyken yanlış ya da süresi geçmiş anahtarla gelen son istek */
  sonRed: string | null;
  /** reddin görüldüğü 10 saniyelik dilim sayısı */
  redSayisi: number;
}

const dizi = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
const sayi = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) ? x : Number(x) || 0);
const kip = (x: unknown, ontanim: CspKip): CspKip => (x === "rapor" || x === "zorla" ? x : ontanim);
const metin = (x: unknown): string | null => (typeof x === "string" && x ? x : null);

export function durumOku(x: unknown): GuvenlikDurumu | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const o = x as Record<string, unknown>;
  const gun = o.ham_ip_saklama_gun;
  return {
    rlssizTablo: dizi(o.rlssiz_tablo),
    yolsuzTanimlayici: dizi(o.yolsuz_tanimlayici),
    anonFazla: dizi(o.anon_fazla),
    anonSayi: sayi(o.anon_sayi),
    tablo: sayi(o.tablo),
    politika: sayi(o.politika),
    tanimlayici: sayi(o.tanimlayici),
    csp24s: sayi(o.csp_24s),
    girisHata24s: sayi(o.giris_hata_24s),
    aktifYasak: sayi(o.aktif_yasak),
    ipListesi: o.ip_listesi === true,
    ikiAdimZorunlu: o.iki_adim_zorunlu === true,
    epostaDogrulama: o.eposta_dogrulama === true,
    siteCsp: kip(o.site_csp, "rapor"),
    panelCsp: kip(o.panel_csp, "zorla"),
    hamIpSaklamaGun: typeof gun === "number" && gun > 0 ? gun : null,
    kasaYedegi: metin(o.kasa_yedegi),
  };
}

const GUN = 86_400_000;

/** Önce kritik, sonra uyarı; hiçbiri yoksa tek "iyi" satırı */
export function bulgular(d: GuvenlikDurumu, simdi = Date.now()): Bulgu[] {
  const b: Bulgu[] = [];
  if (d.rlssizTablo.length) {
    b.push({ duzey: "kritik", baslik: `Satır güvenliği kapalı ${d.rlssizTablo.length} tablo`, metin: d.rlssizTablo.slice(0, 6).join(", ") });
  }
  if (d.yolsuzTanimlayici.length) {
    b.push({ duzey: "kritik", baslik: `Arama yolu sabit olmayan ${d.yolsuzTanimlayici.length} yetkili işlev`, metin: d.yolsuzTanimlayici.slice(0, 4).join(", ") });
  }
  if (d.anonFazla.length) {
    b.push({ duzey: "uyari", baslik: `Beklenmeyen ${d.anonFazla.length} anonim işlev`, metin: `Kurulumun beklediği listede yok: ${d.anonFazla.slice(0, 4).join(", ")}` });
  }
  if (!d.ikiAdimZorunlu) b.push({ duzey: "uyari", baslik: "Yöneticilere iki adım zorunlu değil", metin: "Şifresi ele geçen bir yönetici hesabı tek adımda açılır." });
  if (d.panelCsp === "rapor") b.push({ duzey: "uyari", baslik: "Panelin içerik politikası yalnız raporluyor", metin: "Satır içi betik saldırısı engellenmez; yalnız kaydedilir." });
  if (!d.kasaYedegi) {
    b.push({ duzey: "uyari", baslik: "Kasa anahtarının yedeği hiç alınmadı", metin: "Disk kaybolursa panelde girilen bütün anahtarlar yeniden girilir." });
  } else if (simdi - Date.parse(d.kasaYedegi) > 180 * GUN) {
    b.push({ duzey: "uyari", baslik: "Kasa yedeği 6 aydan eski", metin: "Yedeğin açılabildiğini denemek için yenisini alın." });
  }
  if (!d.epostaDogrulama) b.push({ duzey: "uyari", baslik: "E-posta doğrulaması kapalı", metin: "Başkasının adresiyle açılan hesap yorum yazabilir." });
  if (d.hamIpSaklamaGun === null) b.push({ duzey: "uyari", baslik: "Ham IP adresleri süresiz saklanıyor", metin: "Kişisel veri: süresi dolan yasakların adresi silinmiyor." });
  if (d.siteCsp === "rapor") b.push({ duzey: "uyari", baslik: "Sitenin içerik politikası yalnız raporluyor", metin: "Rapor temizse Engelle kipine geçin." });
  if (!b.length) b.push({ duzey: "iyi", baslik: "Sorun bulunmadı", metin: `${d.tablo} tablonun hepsinde satır güvenliği açık; ${d.tanimlayici} yetkili işlevin arama yolu sabit.` });
  const sira = { kritik: 0, uyari: 1, iyi: 2 } as const;
  return b.sort((x, y) => sira[x.duzey] - sira[y.duzey]);
}

export function cspOzetiOku(x: unknown): CspOzeti[] {
  const o = x && typeof x === "object" ? (x as { ozet?: unknown }).ozet : null;
  if (!Array.isArray(o)) return [];
  return o.flatMap((r): CspOzeti[] => {
    if (!r || typeof r !== "object") return [];
    const s = r as Record<string, unknown>;
    if (s.kaynak !== "site" && s.kaynak !== "panel") return [];
    return [{
      kaynak: s.kaynak, yonerge: String(s.yonerge ?? "—"), engellenen: String(s.engellenen ?? "—"),
      adet: sayi(s.adet), son: metin(s.son),
    }];
  });
}

export const AMAC_ADI: Record<OlayAmaci, string> = {
  trafik: "Trafik ölçümü", piyasa: "Piyasa geçmişi", yorum: "Yorum ve sunucu kanıtı",
};

export function olayAnahtarlariOku(x: unknown): OlayAnahtari[] {
  if (!Array.isArray(x)) return [];
  return x.flatMap((r): OlayAnahtari[] => {
    if (!r || typeof r !== "object") return [];
    const s = r as Record<string, unknown>;
    if (s.amac !== "trafik" && s.amac !== "piyasa" && s.amac !== "yorum") return [];
    return [{
      amac: s.amac, var: s.var === true, ipucu: metin(s.ipucu), ayri: s.ayri === true, donduruldu: metin(s.donduruldu),
      sonKullanim: metin(s.son_kullanim), sonRed: metin(s.son_red), redSayisi: Math.max(0, Math.floor(sayi(s.red_sayisi))),
    }];
  });
}

/** Son 7 günde red görüldüyse uyarı metni (anahtar sızmış ya da site yeni anahtarı alamamış olabilir) */
export function redUyarisi(k: OlayAnahtari, simdi: number = Date.now()): string | null {
  if (!k.sonRed) return null;
  const t = Date.parse(k.sonRed);
  if (!Number.isFinite(t) || simdi - t > 7 * 86_400_000) return null;
  return "Yanlış ya da eski anahtarla istek geldi: anahtar sızmış ya da site yeni anahtarı alamamış olabilir. Yenile.";
}

/** Ham IP saklama seçenekleri (gün); null = süresiz */
export const SAKLAMA_GUNLERI = [30, 90, 180, 365] as const;

export function saklamaAdi(gun: number | null): string {
  if (gun === null) return "Süresiz";
  if (gun === 365) return "1 yıl";
  return `${gun} gün`;
}

/** İndirilen yedek dosyasının içeriği: satır + geri yükleme talimatı (anahtar düz hâlde yok) */
export function yedekDosyasi(yedek: string, kimlik: string | null, olusturuldu: string): string {
  if (!/^kbky1(\.[A-Za-z0-9_-]+){4}$/.test(yedek)) throw new Error("Yedek biçimi tanınmadı");
  return JSON.stringify({
    tur: "kuzeybati-kasa-yedegi",
    surum: 1,
    kimlik,
    olusturuldu,
    KB_KASA_YEDEGI: yedek,
    geri_yukleme: [
      "Yönetim konteynerinin diski (/app/veri) kaybolduysa:",
      "1. Dokploy › yönetim uygulaması › Environment: KB_KASA_YEDEGI = yukarıdaki değer, KB_KASA_YEDEK_PAROLASI = yedeği alırken seçilen parola.",
      "2. Yeniden dağıt. Günlükte 'kasa anahtarı parolalı yedekten geri yüklendi' satırı görünür.",
      "3. İki değişkeni sil ve yeniden dağıt. Parola yanlışsa yeni anahtar ÜRETİLMEZ; günlük uyarır.",
    ],
  }, null, 2);
}

export function parolaSorunu(p: string, tekrar: string): string | null {
  if (p.length < 12) return "Parola en az 12 karakter olmalı";
  if (p.length > 200) return "Parola çok uzun";
  if (p !== tekrar) return "Parolalar aynı değil";
  return null;
}
