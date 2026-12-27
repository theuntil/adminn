"use client";
/**
 * REKLAMLAR (prototip AdminAds).
 *
 * ┌─ NEREDE DURUYOR ───────────────────────────────────────────────┐
 * │ • Dikey kayan reklamlar: reklamlar (yer = rail). Web iki yanda  │
 * │   aynı listeyi döndürür (sağdaki ters sırada): taraf seçilmez. │
 * │   Ekleme admin_reklam_ekle (YAMA 310: yönetici bir reklam       │
 * │   hesabı adına {sahip}), güncelleme admin_reklam_guncelle,      │
 * │   silme admin_reklam_sil. Görsel R2'de nötr "kg/" klasöründe   │
 * │ • Diğer alanlar: iki sistem —                                   │
 * │   bant (reklamlar tur=banner: home_top, article_top,            │
 * │   article_bottom; genel anahtar ads_banner_enabled) ve          │
 * │   yerleşim (ad_slots: home-top, home-feed, sidebar,             │
 * │   article-mid; görsel ya da reklam kodu; genel ads_enabled).    │
 * │ • Akış ayarı: site_settings ads_rail_enabled (web), ads_rail_app │
 * │   (mobil uygulama, YAMA 349), speed_sec, siralama.              │
 * │ • Uygulama akış bandı: reklamlar yer = app_feed (YAMA 349; yalnız│
 * │   mobil uygulama, bant sistemiyle aynı genel anahtar).          │
 * │ • Reklam hesapları: "reklam" rolündeki kullanıcılar             │
 * │   (admin_reklam_ekleyenler); yeni hesap davetle açılır.         │
 * │ • Tıklama geçmişi tutulmaz (iz 1 gün): yalnız toplamlar.        │
 * └─────────────────────────────────────────────────────────────────┘
 */
import { medyaAdres, renkSec, rpc, izin } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";

export const BUGUN = () => new Date().toISOString().slice(0, 10);
const gun = (t: unknown) => (t ? new Date(String(t)).toISOString().slice(0, 10) : "");

/** Hız: prototipin 1–10 basamağı ↔ reklam başına saniye (web: ads_rail_speed_sec) */
export const HIZ_SN = [8, 6, 4.5, 3.5, 2.6, 2, 1.5, 1.1, 0.8, 0.5];
export const hizBasamagi = (sn: unknown) => {
  const v = Number(sn ?? 5.5);
  let en = 0;
  HIZ_SN.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(HIZ_SN[en] - v)) en = i; });
  return en + 1;
};
const SIRA_AD: Record<string, string> = { sira: "Sıralı", ters: "Sıralı", yeni: "Yeniler önce", rastgele: "Rastgele" };
export const AD_SIRA: Record<string, string> = { "Sıralı": "sira", "Yeniler önce": "yeni", "Rastgele": "rastgele" };

/** Diğer alanlar: sitedeki gerçek yerleşimler */
export const ALANLAR = [
  { id: "b:home_top", sis: "bant", yer: "home_top", ad: "Ana sayfa vitrin arası", olcu: "1200×140", sayfa: ["home"] },
  { id: "s:home-top", sis: "slot", yer: "home-top", ad: "Ana sayfa üst alan", olcu: "1200×140", sayfa: ["home"] },
  { id: "s:home-feed", sis: "slot", yer: "home-feed", ad: "Ana sayfa akış arası", olcu: "1200×140", sayfa: ["home"] },
  { id: "s:sidebar", sis: "slot", yer: "sidebar", ad: "Sağ kenar", olcu: "300×600", sayfa: ["home", "news", "cat"] },
  { id: "b:article_top", sis: "bant", yer: "article_top", ad: "Haber üstü şerit", olcu: "1200×140", sayfa: ["news"] },
  { id: "s:article-mid", sis: "slot", yer: "article-mid", ad: "Haber içi", olcu: "728×120", sayfa: ["news"] },
  { id: "b:article_bottom", sis: "bant", yer: "article_bottom", ad: "Haber sonu", olcu: "1200×140", sayfa: ["news"] },
  /* YAMA 349: yalnız iOS uygulaması — ana sayfa akışında ince, geniş bant */
  { id: "b:app_feed", sis: "bant", yer: "app_feed", ad: "Uygulama akış bandı", olcu: "1200×200", sayfa: ["app"] },
] as const;

export function reklamSatiri(r: any, cdn: string, reklamcilar: Set<string>) {
  return {
    id: String(r.id), img: medyaAdres(cdn, r.gorsel_key), imgKey: r.gorsel_key ?? "",
    link: r.hedef_url ?? "", side: "İkisi", note: r.not_metni ?? "",
    start: gun(r.created_at), added: gun(r.created_at), end: gun(r.biter_at), endAt: r.biter_at ?? null,
    paused: r.aktif === false, owner: r.created_by && reklamcilar.has(String(r.created_by)) ? String(r.created_by) : "",
    clicks: Number(r.tiklama ?? 0), views: Number(r.goruntulenme ?? 0), yer: r.yer, tur: r.tur, sira: Number(r.sira ?? 0),
    firma: r.musteri_firma ?? "", ekleyen: r.ekleyen_ad ?? "", ekleyenEposta: r.ekleyen_eposta ?? "",
  };
}

export function hesapSatiri(h: any) {
  const ad = String(h.ad ?? h.username ?? h.eposta ?? "Reklam hesabı");
  return { id: String(h.id), name: ad, contact: ad, email: h.eposta ?? "", color: renkSec(String(h.id)), active: h.aktif !== false, username: h.username ?? "" };
}

export function slotSatiri(x: any, cdn: string) {
  return {
    id: String(x.id), yer: x.placement, img: x.image_key ? medyaAdres(cdn, x.image_key) : "", imgKey: x.image_key ?? "",
    link: x.target_url ?? "", code: x.embed_html ?? "", on: !!x.is_active, ad: x.name ?? "",
    views: Number(x.impressions ?? 0), clicks: Number(x.clicks ?? 0), sira: Number(x.sort_order ?? 0),
    /* 32 (G-05): onay bekleyen reklam kodu (okura gitmez; ayar yönetme izni olan onaylar ya da reddeder) */
    pending: x.embed_bekleyen ?? "", pendingAt: x.embed_bekleyen_at ?? null,
  };
}

yukleyiciEkle("reklamlar", {
  taze: 15_000,
  async oku(b) {
    /* yama 315: bütün reklamlar ve alanlar reklam.yonet tam kapsamla; "kendi" yalnız kendi reklamları */
    const admin = izin(b.ben, "reklam.yonet");
    const [liste, hesap, ayar, slot] = await Promise.all([
      rpc<any[]>(b.sb, "admin_reklam_liste").catch(() => []),
      admin ? rpc<any[]>(b.sb, "admin_reklam_ekleyenler").catch(() => []) : Promise.resolve([]),
      admin ? b.sb.from("site_settings").select("ads_enabled, ads_banner_enabled, ads_rail_enabled, ads_rail_app, ads_rail_speed_sec, ads_rail_siralama").maybeSingle().then((r) => r.data as any, () => null) : Promise.resolve(null),
      admin ? b.sb.from("ad_slots").select("*").order("sort_order").then((r) => (r.data ?? []) as any[], () => []) : Promise.resolve([]),
    ]);
    const hesaplar = ((hesap ?? []) as any[]).filter((h) => h.rol === "reklam");
    const reklamci = new Set<string>(hesaplar.map((h) => String(h.id)));
    if (!admin) reklamci.add(String(b.ben.id));
    const satir = ((liste ?? []) as any[]).map((r) => reklamSatiri(r, b.cdn, reklamci));
    return {
      ata: {
        railAds: satir.filter((r) => r.yer === "rail"),
        bandAds: satir.filter((r) => r.yer !== "rail").sort((x, y) => x.sira - y.sira),
        adSlots: ((slot ?? []) as any[]).map((x) => slotSatiri(x, b.cdn)),
        adAccounts: hesaplar.map(hesapSatiri),
        railCfg: ayar ? {
          on: ayar.ads_rail_enabled !== false, mobil: ayar.ads_rail_app !== false,
          speed: hizBasamagi(ayar.ads_rail_speed_sec), order: SIRA_AD[ayar.ads_rail_siralama] ?? "Sıralı",
          gap: "Orta", side: "İkisi", hover: true, newTab: true, mobile: true,
        } : { on: true, mobil: true, speed: 5, order: "Sıralı", gap: "Orta", side: "İkisi", hover: true, newTab: true, mobile: true },
        adsCfg: { slot: ayar?.ads_enabled === true, bant: ayar?.ads_banner_enabled !== false },
      },
    };
  },
});

koleksiyonEkle("railAds", { yalnizEkran: true });
koleksiyonEkle("bandAds", { yalnizEkran: true });
koleksiyonEkle("adSlots", { yalnizEkran: true });
koleksiyonEkle("adAccounts", { yalnizEkran: true });
koleksiyonEkle("adsCfg", { yalnizEkran: true });
koleksiyonEkle("railCfg", {
  async yaz(b, once, sonra) {
    const o = (once ?? {}) as any, s = (sonra ?? {}) as any, y: Record<string, unknown> = {};
    if (o.speed !== s.speed) y.ads_rail_speed_sec = HIZ_SN[Math.min(10, Math.max(1, Number(s.speed) || 5)) - 1];
    if (o.order !== s.order && AD_SIRA[s.order]) y.ads_rail_siralama = AD_SIRA[s.order];
    if (o.on !== s.on) y.ads_rail_enabled = !!s.on;
    /* YAMA 349: mobil uygulama ayrı anahtar */
    if (o.mobil !== s.mobil) y.ads_rail_app = !!s.mobil;
    if (Object.keys(y).length) await rpc(b.sb, "admin_update_settings", { p_patch: y });
  },
});

/** Bitiş günü → günün sonu (yerel saat) ISO */
export const bitisAni = (gunMetni: string) => (gunMetni ? new Date(gunMetni + "T23:59:59").toISOString() : "");

sayfaEkle(["ads", "adAccount"], ["reklamlar"]);
