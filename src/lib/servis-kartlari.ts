/**
 * Servis kartları (yama 313) — Servisler sayfası, Ayarlar ve Bildirimler › Ayarlar
 * aynı kart modelini kullanır. Saf işlevler; sınavı tsx ile koşar.
 *
 * Kart az şey söyler (kullanıcı isteği): logo, ad, tek satır, durum. Ayrıntı
 * (istek sayıları, imza, son çekim) servisin kendi sayfasında.
 */
import { KATALOG } from "./saglayici-katalog";
import {
  DURUM_ROZETI, SAGLAYICILI, YERLESIK, eksikSirlar, saglayiciDurumu,
  type SaglayiciSatiri, type Saglayicili, type Yerlesik,
} from "./servis-tanim";

export type Ton = "iyi" | "uyari" | "hata" | "notr";

export type KartHedefi =
  | { tur: "sayfa"; page: string; id: string | null }
  | { tur: "sihirbaz"; anahtar: string; satirId: string | null };

export interface ServisKartModeli {
  anahtar: string;
  ad: string;
  alt: string;
  logo: string | null;
  ikon: string;
  renk: string;
  durum: string;
  ton: Ton;
  bagli: boolean;
  hedef: KartHedefi;
}

const TON: Record<string, Ton> = {
  "Bağlı": "iyi", "Açık": "iyi", "Duraklatıldı": "uyari", "Kapalı": "uyari", "Hata": "hata", "Bağlanmadı": "notr",
  /* yama 316: durum makinesinin öbür durumları */
  "Taslak": "notr", "Sınanmadı": "notr", "Sınanıyor": "notr", "Bot yok": "uyari",
};

/** Panelin veri katmanındaki nabız özeti (admin_isci_nabzi.bot) */
export interface NabizOzeti { canli?: boolean | null }

/** Kaynak satırı (panelin db.sources öğesi) — yalnız okunan alanlar */
export interface KaynakSatiri {
  id: string;
  name: string;
  kind?: string;
  provider?: string;
  status?: string;
  active?: boolean;
  logo?: string;
  sirlar?: Array<{ alan: string; cozulebilir?: boolean }>;
  failures?: number;
}

export function katalogLogosu(tip: string, id?: string): string | null {
  const k = (id ? KATALOG.find((x) => x.sistemId === id) : undefined) ?? KATALOG.find((x) => x.tip === tip && x.anahtar === tip);
  return k?.logo ?? null;
}

export function yerlesikKart(y: Yerlesik, ayar: Record<string, unknown>): ServisKartModeli {
  const acik = ayar[y.ayar] !== false;
  const durum = acik ? "Açık" : "Kapalı";
  return {
    anahtar: y.key, ad: y.ad, alt: y.kaynak, logo: y.logo ?? null, ikon: y.icon, renk: y.tint,
    durum, ton: TON[durum], bagli: true, hedef: { tur: "sayfa", page: "serviceDetail", id: y.key },
  };
}

/** Servisin satırları: hizmet türü ve (varsa) tipleri tutan sağlayıcılar, öncelik sırasıyla */
export function servisSatirlari(s: Saglayicili, saglayicilar: SaglayiciSatiri[]): SaglayiciSatiri[] {
  return saglayicilar
    .filter((x) => x && x.tur === s.hizmet && (!s.tipler || s.tipler.some((t) => t === x.tip)))
    .sort((a, b) => (a.oncelik ?? 0) - (b.oncelik ?? 0));
}

export function saglayiciliKart(s: Saglayicili, saglayicilar: SaglayiciSatiri[], ayar: Record<string, unknown>,
  botCanli?: boolean | null): ServisKartModeli {
  const L = servisSatirlari(s, saglayicilar);
  const E = L.filter((x) => x.etkin);
  const P = E[0] ?? L[0] ?? null;
  const durumu = E.length ? saglayiciDurumu(E[0], botCanli) : "Bağlanmadı";
  const st = DURUM_ROZETI[durumu];
  /* taslak (zorunlu bilgi eksik) kart sihirbazı açar: eksik tamamlanır */
  const bagli = E.length > 0 && durumu !== "Bağlanmadı" && durumu !== "Taslak";
  const siteAcik = !s.ayar || ayar[s.ayar] !== false;
  const durum = bagli && !siteAcik ? "Duraklatıldı" : st;
  /* bağlı değilse sağlayıcı logosu yanıltır (hangisi bağlanacak belli değil): servisin kendi logosu ya da simge */
  const logo = s.logo ?? (bagli && P ? katalogLogosu(P.tip, P.id) : null);
  const alt = bagli && P ? P.ad + (E.length > 1 ? ` +${E.length - 1} yedek` : "") : s.desc;
  const bekleyen = L.find((x) => x.sistem && !x.etkin) ?? L.find((x) => !x.etkin) ?? null;
  return {
    anahtar: s.key, ad: s.ad, alt, logo, ikon: s.icon, renk: s.tint, durum, ton: TON[durum] ?? "notr", bagli,
    hedef: bagli ? { tur: "sayfa", page: "serviceDetail", id: s.key } : { tur: "sihirbaz", anahtar: s.key, satirId: bekleyen?.id ?? null },
  };
}

export function kaynakKart(x: KaynakSatiri): ServisKartModeli {
  const eksik = x.active !== false && eksikSirlar({ tip: x.provider ?? "", sirlar: x.sirlar }).length > 0;
  const durum = eksik ? "Taslak" : x.status || "Sınanmadı";
  const logo = x.logo || (x.provider ? katalogLogosu(x.provider, x.id) : null);
  return {
    anahtar: x.id, ad: x.name, alt: eksik ? "Kimlik bilgisi girilmedi" : (x.kind || "Haber kaynağı"), logo,
    ikon: "M4 5h13v14H4zM17 9h3v10h-3M7 9h7M7 13h7M7 17h4", renk: "var(--kb-notr, #EDF0EA)", durum, ton: TON[durum] ?? "notr", bagli: !eksik,
    hedef: { tur: "sayfa", page: "sourceDetail", id: x.id },
  };
}

/** Servisler sayfasının bölümleri (altyapı yok: Ayarlar ve Bildirimler'de) */
export function servisBolumleri(db: { sources?: KaynakSatiri[]; saglayicilar?: SaglayiciSatiri[]; servisAyar?: Record<string, unknown>;
  isciNabiz?: NabizOzeti | null }) {
  const SG = db.saglayicilar ?? [];
  const SA = db.servisAyar ?? {};
  const botCanli = db.isciNabiz ? db.isciNabiz.canli === true : null;
  const icerikSira = ["weather", "prayer", "markets", "scores", "pharmacy", "quake", "onthisday"];
  const kart = (k: string): ServisKartModeli | null => {
    const y = YERLESIK.find((x) => x.key === k);
    if (y) return yerlesikKart(y, SA);
    const s = SAGLAYICILI.find((x) => x.key === k);
    return s ? saglayiciliKart(s, SG, SA, botCanli) : null;
  };
  return [
    { kod: "haber", baslik: "Haber kaynakları", kartlar: (db.sources ?? []).map(kaynakKart) },
    { kod: "icerik", baslik: "İçerik servisleri", kartlar: icerikSira.map(kart).filter((x): x is ServisKartModeli => !!x) },
    { kod: "ai", baslik: "Yapay zekâ", kartlar: ["ai"].map(kart).filter((x): x is ServisKartModeli => !!x) },
  ];
}

/** Altyapı grupları (yama 313): servis anahtarları ve yönetildikleri sekme */
export const ALTYAPI_GRUPLARI: Record<"depolama" | "guvenlik" | "push" | "magaza", string[]> = {
  depolama: ["cloudflare"],
  guvenlik: ["ipapi"],
  push: ["fcm", "vapid"],
  /* 50: Mobil uygulama › Platform dağılımı */
  magaza: ["appstore", "googleplay"],
};

export function altyapiKartlari(grup: keyof typeof ALTYAPI_GRUPLARI,
  db: { saglayicilar?: SaglayiciSatiri[]; servisAyar?: Record<string, unknown>; isciNabiz?: NabizOzeti | null }): ServisKartModeli[] {
  const botCanli = db.isciNabiz ? db.isciNabiz.canli === true : null;
  return ALTYAPI_GRUPLARI[grup]
    .map((k) => SAGLAYICILI.find((x) => x.key === k))
    .filter((x): x is Saglayicili => !!x)
    .map((s) => saglayiciliKart(s, db.saglayicilar ?? [], db.servisAyar ?? {}, botCanli));
}
