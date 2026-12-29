/**
 * Servis tanımları (yama 313'te prototip/veri/alan/servis.ts'den taşındı: saf modül,
 * sınanabilir; panel bileşenleri ve servis kartları aynı tanımı kullanır).
 *
 *  • YERLESIK: sitenin kendi çektiği içerik servisleri (aç/kapat: site_settings *_enabled)
 *  • SAGLAYICILI: sağlayıcı satırıyla (saglayicilar + kasa) çalışan servisler
 *    grup: "icerik" | "ai" → Servisler sayfası; "altyapi" → Ayarlar / Bildirimler (yama 313)
 *    yer: servisin panelde yönetildiği sayfa (ayrıntı sayfasının "geri"si ve menü vurgusu)
 */
import { KATALOG, type Hizmet } from "./saglayici-katalog";
import { SEMA, type AyarAlani, type SaglayiciTip } from "./saglayici-sema";

/** Servisin panelde yönetildiği yer: Servisler, Ayarlar sekmesi ya da Bildirimler › Ayarlar */
export type ServisYeri =
  | { sayfa: "services"; id: null; ad: string }
  | { sayfa: "settings"; id: string; ad: string }
  | { sayfa: "notifications"; id: string; ad: string }
  /* 50: mağaza verileri (App Store, Google Play) */
  | { sayfa: "mobile"; id: null; ad: string };

export type Yerlesik = {
  key: string; ad: string; desc: string; ayar: string; kaynak: string; kaynakDesc: string; icon: string; tint: string;
  anahtarOrtamda?: boolean; sitede: string;
  /** Kaynağın logosu (public/assets/logos); yoksa simge */
  logo?: string;
};

/** Sitenin yerleşik içerik servisleri (veriyi site kendisi çeker) */
export const YERLESIK: Yerlesik[] = [
  { key: "weather", ad: "Hava durumu", desc: "Şehir bazlı anlık durum ve tahmin", ayar: "weather_enabled", kaynak: "Open-Meteo", kaynakDesc: "Anahtar gerekmez · ticari kullanım serbest",
    icon: "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z", tint: "#A0E1E1", sitede: "Üst bant, hava durumu sayfası" },
  { key: "prayer", ad: "Namaz vakitleri", desc: "İl bazlı vakitler (Diyanet hesaplama yöntemi)", ayar: "prayer_enabled", kaynak: "Aladhan", kaynakDesc: "Anahtar gerekmez · yöntem 13 (Diyanet)", logo: "/assets/logos/aladhan.png",
    icon: "M12 3a6 6 0 0 0 0 12 7 7 0 0 1 0-12zM5 21h14M7 21v-4h10v4", tint: "var(--kb-yumusak, #E2F6D5)", sitede: "Üst bant, namaz vakitleri sayfası" },
  { key: "quake", ad: "Deprem", desc: "Son depremler, büyüklük ve konum", ayar: "earthquake_enabled", kaynak: "AFAD", kaynakDesc: "Anahtar gerekmez · resmî kaynak",
    icon: "M3 12h4l3-8 4 16 3-8h4", tint: "#FFD7EF", sitede: "Son depremler sayfası" },
  { key: "onthisday", ad: "Tarihte bugün", desc: "Günün tarihî olayları", ayar: "onthisday_enabled", kaynak: "Vikipedi", kaynakDesc: "Anahtar gerekmez", logo: "/assets/logos/wikipedia.png",
    icon: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4", tint: "#E6F0FF", sitede: "Tarihte bugün sayfası" },
];

/** Sağlayıcılı servis kartları: panel anahtarı → sağlayıcı hizmet türü (ya da tek tip) */
export type Saglayicili = {
  key: string; ad: string; desc: string; hizmet: Hizmet; tipler?: SaglayiciTip[]; ayar?: string; icon: string; tint: string;
  grup: "icerik" | "ai" | "altyapi";
  /** Kartın logosu (servisin kendisi tek markaysa); yoksa bağlı sağlayıcının logosu, o da yoksa simge */
  logo?: string;
  /** yama 313: altyapı servislerinin yönetildiği yer (yoksa Servisler) */
  yer?: ServisYeri;
  /** 35: yeni eklenebilen sağlayıcı türleri (tek türse seçim adımı yok, yedek sağlayıcı yok); eski satırlar yine listelenir */
  ekle?: SaglayiciTip[];
  /** 51: kendi servis sayfası yok — her şey `yer`de (bağla, düzenle, kaldır sihirbazla); ayrıntı adresi oraya gider */
  sayfasiz?: true;
};

export const SAGLAYICILI: Saglayicili[] = [
  /* 35: piyasalarda tek sağlayıcı MarketCore — eklenebilen yalnız o; önceki türler (TCMB, Piyasalar, CoinGecko) bağlıysa listede kalır */
  { key: "markets", ad: "Piyasalar", desc: "Döviz, pariteler, altın ve kripto", hizmet: "piyasa", ayar: "markets_enabled", grup: "icerik",
    ekle: ["marketcore"], icon: "M4 19V5M4 19h16M8 15l3-4 3 2 5-6", tint: "var(--kb-yumusak, #E2F6D5)" },
  /* 30m · yama 311: anahtarları artık kasada (eskiden web'in ECZANE_API_KEY / SKOR_API_KEY'i) */
  { key: "pharmacy", ad: "Nöbetçi eczaneler", desc: "İl ve ilçeye göre nöbetçi eczaneler", hizmet: "icerik", tipler: ["eczane"], ayar: "pharmacy_enabled", grup: "icerik",
    icon: "M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z", tint: "#FBE6E7" },
  { key: "scores", ad: "Skorlar", desc: "Maç sonuçları ve puan durumu", hizmet: "icerik", tipler: ["skor"], ayar: "scores_enabled", grup: "icerik",
    icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7l3 2-1 4h-4l-1-4z", tint: "#FFF1D1" },
  /* 30m · yama 311: depolama (eskiden S3_* ve CDN_BASE ortam değişkenleri) */
  /* 36: Cloudflare tek bağlantı — R2 depolama ve (isteğe bağlı) önbellek temizliği aynı kartta */
  { key: "storage", ad: "Cloudflare", desc: "R2 depolama ve CDN önbelleği", hizmet: "altyapi", tipler: ["r2"], grup: "altyapi",
    logo: "/assets/logos/cf.png", yer: { sayfa: "settings", id: "tab:storage", ad: "Ayarlar › Depolama" },
    icon: "M4 7h16v4H4zM4 13h16v4H4z", tint: "#FFE4CC" },
  /* 36: "Aktif" anahtarı yapay zekâ işçisinin anahtarı (ai_settings.is_enabled → servisAyar.ai_acik) */
  { key: "ai", ad: "Yapay zekâ", desc: "Haber analizi, özet, çeviri ve sosyal metin", hizmet: "ai", ayar: "ai_acik", grup: "ai",
    icon: "M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z", tint: "#E6E0FF" },
  { key: "cloudflare", ad: "Cloudflare", desc: "CDN önbelleği ve IP engelleri", hizmet: "altyapi", tipler: ["cloudflare"], grup: "altyapi",
    logo: "/assets/logos/cf.png", yer: { sayfa: "settings", id: "tab:storage", ad: "Ayarlar › Depolama" },
    icon: "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z", tint: "#FFE4CC" },
  { key: "fcm", ad: "Firebase (FCM)", desc: "Android ve iOS anlık bildirimleri", hizmet: "altyapi", tipler: ["fcm"], grup: "altyapi",
    yer: { sayfa: "notifications", id: "settings", ad: "Bildirimler › Ayarlar" },
    icon: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9", tint: "#FFF1D1" },
  { key: "vapid", ad: "Web Push", desc: "Tarayıcı bildirimleri (VAPID anahtarları)", hizmet: "altyapi", tipler: ["vapid"], grup: "altyapi",
    logo: "/assets/logos/web.svg", yer: { sayfa: "notifications", id: "settings", ad: "Bildirimler › Ayarlar" },
    icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18", tint: "#E6F0FF" },
  /* yama 317i · 317l: e-postada TEK sağlayıcı — kendi posta sunucumuz (Stalwart): personel hesapları, web postası, sistem postası */
  { key: "stalwart", ad: "Posta sunucusu", desc: "Personel hesapları, web postası ve sistem postaları", hizmet: "altyapi", tipler: ["stalwart"], grup: "altyapi",
    logo: "/assets/logos/stalwart.png", yer: { sayfa: "settings", id: "tab:mail", ad: "Ayarlar › E-posta" },
    icon: "M4 5h16v14H4zM4 7l8 6 8-6", tint: "#EDE7FF" },
  { key: "ipapi", ad: "IP yönetimi", desc: "Sunucu güvenlik duvarı ve engelleme", hizmet: "guvenlik", tipler: ["ipapi"], grup: "altyapi",
    yer: { sayfa: "settings", id: "tab:security", ad: "Ayarlar › Güvenlik" },
    icon: "M12 3l8 3v6c0 4.5-3.5 7.6-8 9-4.5-1.4-8-4.5-8-9V6z", tint: "var(--kb-yumusak, #E2F6D5)" },
  /* 50: mağaza verileri — Mobil uygulama › Platform dağılımı (sürüm, puan, 51: indirmeler); bağlama, düzenleme ve
     kaldırma orada, sihirbazla — servis sayfası yok */
  { key: "appstore", ad: "App Store", desc: "iOS sürümü, puan ve indirmeler", hizmet: "altyapi", tipler: ["appstore"], grup: "altyapi", sayfasiz: true,
    yer: { sayfa: "mobile", id: null, ad: "Mobil uygulama" }, logo: "/assets/logos/appstore.webp",
    icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 15l4-7 4 7M9.5 12.5h5", tint: "#E6F0FF" },
  { key: "googleplay", ad: "Google Play", desc: "Android sürümü, puan ve kurulumlar", hizmet: "altyapi", tipler: ["googleplay"], grup: "altyapi", sayfasiz: true,
    yer: { sayfa: "mobile", id: null, ad: "Mobil uygulama" }, logo: "/assets/logos/android.png",
    icon: "M6 4l12 8-12 8z", tint: "var(--kb-yumusak, #E2F6D5)" },
];

/**
 * 37: bağlantıdaki kimlik → servis kartı anahtarı. Kimlik kart anahtarı, sağlayıcı satırının kimliği ya da
 * türü olabilir (bildirimler `/servisler/<sağlayıcı kimliği>` yazar: "marketcore" → "markets", "r2" → "storage").
 * Satırlar verilmezse yerleşik sağlayıcıların kimliği katalogdan (sistemId) çözülür.
 */
export function servisKartiBul(id: string | null | undefined, satirlar?: ReadonlyArray<{ id: string; tur?: string | null; tip?: string | null }> | null): string | null {
  const k = (id ?? "").trim();
  if (!k) return null;
  if (YERLESIK.some((x) => x.key === k) || SAGLAYICILI.some((x) => x.key === k)) return k;
  const satir = satirlar?.find((x) => x.id === k) ?? null;
  const kart = KATALOG.find((x) => x.sistemId === k) ?? KATALOG.find((x) => x.tip === (satir?.tip ?? k)) ?? null;
  const tip = (satir?.tip ?? kart?.tip ?? null) as SaglayiciTip | null;
  const hizmet = (satir?.tur ?? kart?.hizmet ?? null) as Hizmet | null;
  if (!tip && !hizmet) return null;
  const s = SAGLAYICILI.find((x) => (x.tipler ? !!tip && x.tipler.includes(tip) : x.hizmet === hizmet));
  return s?.key ?? null;
}

/** 37: kart için gidilecek sayfa (başka sayfada yönetilen kart oraya, değilse servisin ayrıntısı) */
export function servisHedefi(id: string | null | undefined, satirlar?: ReadonlyArray<{ id: string; tur?: string | null; tip?: string | null }> | null): { page: string; id: string | null } {
  const kart = servisKartiBul(id, satirlar);
  if (!kart) return { page: "services", id: null };
  const yer = SAGLAYICILI.find((x) => x.key === kart)?.yer;
  return yer ? { page: yer.sayfa, id: yer.id } : { page: "serviceDetail", id: kart };
}

/** Servisin yönetildiği yer (ayrıntı sayfasının "geri"si); bilinmeyen anahtar Servisler */
export function servisYeri(anahtar: string | null | undefined): ServisYeri {
  const s = SAGLAYICILI.find((x) => x.key === anahtar);
  return s?.yer ?? { sayfa: "services", id: null, ad: "Servisler" };
}

export function katalogKartlari(hizmet: Hizmet, tipler?: SaglayiciTip[]) {
  return KATALOG.filter((k) => k.hizmet === hizmet && (!tipler || tipler.includes(k.tip)));
}

/** 35: servise yeni eklenebilecek kartlar (servisin `ekle` listesi; yoksa tipler) */
export function eklenebilirKartlar(s: { hizmet: Hizmet; tipler?: SaglayiciTip[]; ekle?: SaglayiciTip[] }) {
  return katalogKartlari(s.hizmet, s.ekle ?? s.tipler);
}

/** Sağlayıcının ayar alanları: bağlantı (metin) ve tercih (anahtar/seçim) olarak ikiye ayrılır */
/** Bağlantı adımında sorulan gruplar (bağlantının parçası: adres, gönderen, model) */
const BAGLANTI_GRUPLARI = new Set(["Bağlantı", "Gönderim", "Model"]);

/**
 * Alanların yeri (yama 316):
 *   baglanti  ekleme sihirbazının Bağlantı adımı (adres, sunucu, gönderen, model — kaydetmeden önce)
 *   tercih    sihirbazın kısa Ayarlar adımı: türün kendi aç/kapa ve seçimleri (ortak şablonlar değil)
 *   ayarlar   sağlayıcı sayfasının Ayarlar sekmesi: bağlantı dışındaki HER alan (ortak şablonlar dahil)
 */
export function ayarAlanlari(tip: SaglayiciTip): { baglanti: AyarAlani[]; tercih: AyarAlani[]; ayarlar: AyarAlani[] } {
  const S = SEMA[tip];
  if (!S) return { baglanti: [], tercih: [], ayarlar: [] };
  const tercihMi = (a: AyarAlani) => (a.tur === "anahtar" || a.tur === "secim") && !a.baglanti;
  const baglantiMi = (a: AyarAlani) => !tercihMi(a) && !a.ortak && (a.baglanti === true || !a.grup || BAGLANTI_GRUPLARI.has(a.grup));
  return {
    baglanti: S.ayarlar.filter(baglantiMi),
    tercih: S.ayarlar.filter((a) => tercihMi(a) && !a.ortak),
    ayarlar: S.ayarlar.filter((a) => !baglantiMi(a)),
  };
}

/** admin_saglayici_liste satırının bu modülün okuduğu kısmı */
export interface SaglayiciSatiri {
  id: string;
  /** hizmet türü (haber, piyasa, ai, mail, guvenlik, altyapi, icerik) */
  tur?: string;
  tip: string;
  ad: string;
  etkin: boolean;
  sistem?: boolean;
  oncelik?: number;
  ardisik_hata?: number | null;
  son_basari_at?: string | null;
  son_hata_at?: string | null;
  son_hata?: string | null;
  /** yama 316: botun hata kodu (Ek B) */
  son_hata_kodu?: string | null;
  ayar?: Record<string, unknown>;
  sirlar?: Array<{ alan: string; cozulebilir?: boolean; ipucu?: string }>;
  son_sinama?: {
    durum?: string | null;
    istendi_at?: string | null;
    bitti_at?: string | null;
    sonuc?: { ok?: boolean; ileti?: string; kod?: string } | null;
  } | null;
}

/**
 * Durum makinesi (Faz 6 · denetim 6.3.3).
 *   Bağlanmadı   kayıt yok (katalogda "Bağla")
 *   Taslak       kayıt var, zorunlu bilgi eksik ya da çözülemiyor
 *   Kaydedildi   bilgiler saklandı, henüz hiç başarılı çalışmadı ("Sınanmadı" rozeti)
 *   Sınanıyor    sınama kuyrukta ya da sürüyor
 *   Bağlı        son çalışma (sınama ya da çekim) başarılı
 *   Hata         son çalışma başarısız (hata kataloğu açıklar)
 *   Bot yok      işçi nabzı 30 sn'dir gelmiyor ("Bot yanıt vermiyor, son nabız …")
 *   Duraklatıldı kullanıcı durdurdu
 * Son sınama ile son çekimden YENİ olan karar verir: hatadan sonra başarılı sınama "Bağlı" der.
 */
export type SaglayiciDurum = "Bağlanmadı" | "Taslak" | "Kaydedildi" | "Sınanıyor" | "Bağlı" | "Hata" | "Bot yok" | "Duraklatıldı";

/** Rozetlerde görünen ad (durum adından farklıysa) */
export const DURUM_ROZETI: Record<SaglayiciDurum, string> = {
  "Bağlanmadı": "Bağlanmadı", "Taslak": "Taslak", "Kaydedildi": "Sınanmadı", "Sınanıyor": "Sınanıyor",
  "Bağlı": "Bağlı", "Hata": "Hata", "Bot yok": "Bot yok", "Duraklatıldı": "Duraklatıldı",
};

/** Kuyrukta bu kadar eski sınama "sürüyor" sayılmaz (bot düşmüş, istek kalmış) */
const SINAMA_BAYAT_MS = 2 * 60_000;

const an = (x: string | null | undefined): number => {
  const t = x ? Date.parse(x) : NaN;
  return Number.isFinite(t) ? t : -Infinity;
};

export function saglayiciDurumu(s: SaglayiciSatiri | null | undefined, botCanli?: boolean | null, simdi = Date.now()): SaglayiciDurum {
  if (!s) return "Bağlanmadı";
  if (!s.etkin) return "Duraklatıldı";
  if (eksikSirlar(s).length) return "Taslak";
  const t = s.son_sinama ?? null;
  if (t && (t.durum === "bekliyor" || t.durum === "calisiyor") && botCanli !== false
      && simdi - an(t.istendi_at) < SINAMA_BAYAT_MS) {
    return "Sınanıyor";
  }
  if (botCanli === false) return "Bot yok";
  const sinamaAni = t && (t.durum === "tamam" || t.durum === "hata") ? an(t.bitti_at ?? t.istendi_at) : -Infinity;
  if (sinamaAni > -Infinity && sinamaAni >= Math.max(an(s.son_basari_at), an(s.son_hata_at))) {
    return t?.durum === "tamam" ? "Bağlı" : "Hata";
  }
  if (Number(s.ardisik_hata ?? 0) > 0) return "Hata";
  return s.son_basari_at ? "Bağlı" : "Kaydedildi";
}

/** Durumun hata açıklaması için kod ve ileti: son sınama yeniyse ondan, değilse son çekimden */
export function sonHata(s: SaglayiciSatiri | null | undefined): { kod: string | null; ileti: string | null; an: string | null } | null {
  if (!s) return null;
  const t = s.son_sinama ?? null;
  const sinamaAni = t && t.durum === "hata" ? an(t.bitti_at ?? t.istendi_at) : -Infinity;
  if (sinamaAni > -Infinity && sinamaAni >= an(s.son_hata_at)) {
    return { kod: t?.sonuc?.kod ?? null, ileti: t?.sonuc?.ileti ?? null, an: t?.bitti_at ?? t?.istendi_at ?? null };
  }
  if (!s.son_hata) return null;
  return { kod: s.son_hata_kodu ?? null, ileti: s.son_hata, an: s.son_hata_at ?? null };
}

export function eksikSirlar(s: Pick<SaglayiciSatiri, "tip" | "sirlar"> | null | undefined): string[] {
  const S = SEMA[s?.tip as SaglayiciTip];
  if (!S || !s) return [];
  const kayitli = new Set((s.sirlar ?? []).filter((x) => x.cozulebilir !== false).map((x) => x.alan));
  return S.sirlar.filter((x) => !x.istege && !kayitli.has(x.ad)).map((x) => x.ad);
}
