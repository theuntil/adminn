"use client";
/**
 * ORTAK: her sayfada kabuğun ihtiyacı — site ayarları (ad, alan adı, bakım
 * durumu…) ve menü sayaçları (onay bekleyen haber/yorum, açık şikâyet,
 * okunmamış posta).
 */
import { alanFarki, rpc, type Baglam, izin } from "../canli";
import { koleksiyonEkle, yukleyiciEkle } from "../kayit";
import { okunmamisRozeti, postaErisimiVar } from "./posta";

declare global {
  interface Window {
    __KB_CONFIG?: { supabaseUrl: string; supabaseAnonKey: string; siteUrl?: string; cdnBase?: string };
  }
}

/** Prototip ayar anahtarı ↔ site_settings sütunu (+ dönüşüm) */
type Alan = [string, string, ((v: any, b: Baglam) => any)?, ((v: any) => any)?];
/* yama 314: dil adı tarayıcının dil bilgisinden (diller panelden; hazır dil listesi yok) */
const dilAdi = (v: any): string => {
  const k = typeof v === "string" && /^[a-z]{2,3}$/.test(v) ? v : "tr";
  try { return new Intl.DisplayNames(["tr"], { type: "language" }).of(k) ?? k; } catch { return k; }
};
const anahtarAdres = (v: any, b: Baglam) => (v ? `${b.cdn.replace(/\/+$/, "")}/${v}` : "");
const sayiMetin = (v: any) => (v === null || v === undefined ? "" : String(v));
const metinSayi = (v: any) => (String(v).trim() === "" ? null : Number(v));
/* bakım bitişi: sütun zaman damgası, ekranda yaklaşık süre seçeneği */
const bakimOku = (v: any) => {
  if (!v) return "Belirtme";
  const kalan = new Date(v).getTime() - Date.now();
  if (!(kalan > 0)) return "Belirtme";
  return kalan <= 45 * 60_000 ? "30 dakika" : kalan <= 90 * 60_000 ? "1 saat" : kalan <= 3 * 3600_000 ? "2 saat" : "Bugün içinde";
};
/* yama 312: Ayarlar sayfasında "bu sürümde sabit" ayar kalmadı — ekran değeri ↔ sütun */
const esle = (tablo: Record<string, string>, varsayilan: string) => {
  const ters = Object.fromEntries(Object.entries(tablo).map(([k, v]) => [v, k]));
  return [
    (v: any) => tablo[String(v)] ?? tablo[varsayilan],
    (v: any) => {
      const k = ters[String(v)];
      return k === undefined ? undefined : /^\d+$/.test(k) ? Number(k) : k;
    },
  ] as const;
};
const [tzOku, tzYaz] = esle({ "Europe/Istanbul": "İstanbul (GMT+3)", "Europe/London": "Londra (GMT+0)", "Europe/Berlin": "Berlin (GMT+1)" }, "Europe/Istanbul");
const [tarihOku, tarihYaz] = esle({ uzun: "29 Kasım 2026", nokta: "29.11.2026", iso: "2026-11-29" }, "uzun");
const [saatOku, saatYaz] = esle({ "24": "24 saat", "12": "12 saat" }, "24");
const [oturumOku, oturumYaz] = esle({ "8": "8 saat", "24": "24 saat", "168": "7 gün", "720": "30 gün" }, "24");
const [denemeOku, denemeYaz] = esle({ "3": "3 deneme", "5": "5 deneme", "10": "10 deneme" }, "5");
const bosNull = (v: any) => (String(v ?? "").trim() === "" ? null : String(v).trim());
/** Search Console: "google-site-verification=XYZ" ya da tam <meta …> yapıştırılsa da yalnız değer */
const gscYaz = (v: any) => {
  const t = String(v ?? "").trim();
  if (!t) return null;
  const m = /content\s*=\s*["']([^"']+)["']/i.exec(t) ?? /google-site-verification\s*[=:]\s*([A-Za-z0-9_-]+)/i.exec(t);
  return (m ? m[1] : t).trim();
};
const pikselYaz = (v: any) => { const t = String(v ?? "").replace(/\D/g, ""); return t || null; };
const ipListeYaz = (v: any) => String(v ?? "").split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean).join(", ");
const renkYaz = (v: any) => { const t = String(v ?? "").trim().toUpperCase(); return /^#[0-9A-F]{6}$/.test(t) ? t : null; };
const tipOku = (v: any) => (v ? String(v) : "Inter");

const bakimYaz = (v: any) => {
  const simdi = Date.now();
  const dk = ({ "30 dakika": 30, "1 saat": 60, "2 saat": 120 } as Record<string, number>)[String(v)];
  if (dk) return new Date(simdi + dk * 60_000).toISOString();
  if (v === "Bugün içinde") { const g = new Date(); g.setHours(23, 59, 0, 0); return g.toISOString(); }
  return null;
};

export const AYAR_ALANLARI: Alan[] = [
  ["siteName", "site_name"],
  ["slogan", "site_tagline"],
  ["email", "contact_email"],
  ["phone", "contact_phone"],
  ["seoTitle", "seo_title_suffix"],
  ["seoDesc", "seo_description"],
  ["address", "contact_address"],
  /* 51 · Kurum ve künye (sitedeki Hakkımızda, Künye, İletişim sayfaları) */
  ["companyLegal", "company_legal_name", (v) => v ?? "", bosNull],
  ["companyName", "company_name", (v) => v ?? "", bosNull],
  ["pubType", "yayin_turu", (v) => v ?? "", bosNull],
  ["adsEmail", "reklam_email", (v) => v ?? "", bosNull],
  ["correctionsEmail", "tekzip_email", (v) => v ?? "", bosNull],
  ["taxOffice", "company_tax_office", (v) => v ?? "", bosNull],
  ["taxNo", "company_tax_no", (v) => v ?? "", bosNull],
  ["tradeNo", "company_trade_no", (v) => v ?? "", bosNull],
  ["story", "company_story", (v) => v ?? "", bosNull],
  ["maintenance", "maintenance_mode", (v) => !!v],
  ["maintenanceTitle", "maintenance_title"],
  ["maintenanceNote", "maintenance_message"],
  ["maintenanceEta", "maintenance_until", bakimOku, bakimYaz],
  ["maintenanceAllowAdmins", "maintenance_bypass_staff", (v) => v !== false],
  ["commentsOn", "comments_enabled", (v) => v !== false],
  ["commentModeration", "comments_require_approval", (v) => !!v],
  ["commentRate", "comments_rate_per_hour", sayiMetin, metinSayi],
  ["registration", "registration_enabled", (v) => v !== false],
  ["registrationNote", "registration_message"],
  ["loginOn", "login_enabled", (v) => v !== false],
  ["likesOn", "likes_enabled", (v) => v !== false],
  ["savesOn", "saves_enabled", (v) => v !== false],
  ["viewsOn", "views_enabled", (v) => v !== false],
  /* sunum modu: yalnız panelin istatistik ekranları ölçeklenir (sunucuda) */
  ["sunumOn", "sunum_modu", (v) => !!v],
  ["sunumTaban", "sunum_taban", (v) => Number(v ?? 300000), (v) => Math.round(Number(v))],
  ["sunumBuyume", "sunum_buyume", (v) => Number(v ?? 0.45), (v) => Number(v)],
  ["sunumOynaklik", "sunum_oynaklik", (v) => Number(v ?? 0.28), (v) => Number(v)],
  ["commentMin", "comments_min_len", sayiMetin, metinSayi],
  ["commentMax", "comments_max_len", sayiMetin, metinSayi],
  ["gaId", "analytics_id", (v) => v ?? "", (v) => { const t = String(v ?? "").trim().toUpperCase(); return t || null; }],
  /* yama 312 — Genel */
  ["tz", "saat_dilimi", tzOku, tzYaz],
  ["dateFmt", "tarih_bicimi", tarihOku, tarihYaz],
  ["timeFmt", "saat_bicimi", saatOku, saatYaz],
  ["copyright", "telif_metni", (v) => v ?? "", bosNull],
  /* SEO ve analiz */
  ["gscCode", "gsc_dogrulama", (v) => v ?? "", gscYaz],
  ["fbPixel", "meta_pixel_id", (v) => v ?? "", pikselYaz],
  ["robotsIndex", "arama_indeksleme", (v) => v !== false],
  ["sitemap", "site_haritasi", (v) => v !== false],
  /* Marka */
  ["headFont", "baslik_yazi_tipi", tipOku],
  ["bodyFont", "govde_yazi_tipi", tipOku],
  ["accent", "vurgu_rengi", (v) => v ?? "", renkYaz],
  /* Güvenlik (yalnız yönetici okur; okura açık görünümde yok) */
  ["sessionHours", "yonetici_oturum_saat", oturumOku, oturumYaz],
  ["loginLimit", "giris_deneme_siniri", denemeOku, denemeYaz],
  ["adminIps", "yonetici_ip_listesi", (v) => v ?? "", ipListeYaz],
  ["twofaRequired", "yonetici_2fa_zorunlu", (v) => !!v],
  ["loginAlerts", "yonetici_cihaz_uyarisi", (v) => !!v],
  /* Üyelik ve etkileşim */
  ["emailVerify", "eposta_dogrulama", (v) => !!v],
  ["accountDelete", "hesap_silme_acik", (v) => v !== false],
  ["googleLogin", "giris_google", (v) => v !== false],
  ["appleLogin", "giris_apple", (v) => v !== false],
  ["emailLogin", "giris_eposta", (v) => v !== false],
  /* 35: giris_sihirli, misafir_yorum, paylasim_acik, etkilesim_uyelik panelden yazılmaz (yama 321: sabit değer) */
  ["commentReplies", "yorum_yanit", (v) => v !== false],
  ["commentLikes", "yorum_begeni", (v) => v !== false],
  ["followOn", "takip_acik", (v) => v !== false],
  ["reportOn", "sikayet_acik", (v) => v !== false],
  /* Bakım */
  ["maintenanceShowMail", "bakim_eposta_goster", (v) => !!v],
  ["so_fb", "sosyal_facebook"],
  ["so_x", "sosyal_x"],
  ["so_ig", "sosyal_instagram"],
  ["so_yt", "sosyal_youtube"],
  ["so_tt", "sosyal_tiktok"],
  ["so_li", "sosyal_linkedin"],
  ["so_tg", "sosyal_telegram"],
  ["so_wa", "sosyal_whatsapp"],
  ["profanity", "comment_filter_enabled", (v) => !!v],
  /* yama 314: varsayılan dil ve yayındaki diller `diller` tablosundan türüyor (Ayarlar › Dil);
     buradan yazılmaz — yalnız gösterim */
  ["lang", "default_locale", dilAdi, () => undefined],
  /* görseller: ekranda adres, yazılan R2 anahtarı (…Key alanı; yükleme varlik/ önekine) */
  ["logoLight", "logo_light_key", anahtarAdres, () => undefined],
  ["logoDark", "logo_dark_key", anahtarAdres, () => undefined],
  ["favicon", "favicon_key", anahtarAdres, () => undefined],
  ["faviconDark", "favicon_dark_key", anahtarAdres, () => undefined],
  ["ogImage", "og_image_key", anahtarAdres, () => undefined],
  /* 52: uygulama simgesi bildirim önizlemelerinde (yalnız gösterim; Mobil uygulama sayfası yazar) */
  ["appIcon", "app_icon_key", anahtarAdres, () => undefined],
  ["logoLightKey", "logo_light_key", (v) => v ?? "", (v) => v || null],
  ["logoDarkKey", "logo_dark_key", (v) => v ?? "", (v) => v || null],
  ["faviconKey", "favicon_key", (v) => v ?? "", (v) => v || null],
  ["faviconDarkKey", "favicon_dark_key", (v) => v ?? "", (v) => v || null],
  ["ogImageKey", "og_image_key", (v) => v ?? "", (v) => v || null],
];

/** Ayar nesnesinin boş hâli: kimlik alanları BOŞ (prototipin örnek değerleri sızmasın) */
export function bosAyarlar(): Record<string, any> {
  return {
    siteName: "", domain: "", panelDomain: "", slogan: "", email: "", lang: "Türkçe", tz: "İstanbul (GMT+3)", seoTitle: "", seoDesc: "",
    maintenance: false, maintenanceNote: "", maintenanceAllowAdmins: true, commentsOn: true, commentModeration: true,
    registration: true, logoLight: "", logoDark: "", favicon: "", headFont: "Inter", bodyFont: "Inter", accent: "",
    dateFmt: "29 Kasım 2026", siteLangs: [], robotsIndex: true, sitemap: true, profanity: true,
    twofaRequired: false, loginAlerts: false, adminIps: "", gscCode: "", fbPixel: "",
    emailVerify: false, accountDelete: true, googleLogin: true, appleLogin: true, emailLogin: true,
    commentReplies: true, commentLikes: true, followOn: true, reportOn: true,
    maintenanceShowMail: false,
    sessionHours: "24 saat", loginLimit: "5 deneme", timeFmt: "24 saat", commentMin: "10", commentMax: "1000",
    mailFromName: "", mailFrom: "", replyTo: "", phone: "", copyright: "", gaId: "", so_fb: "", so_x: "", so_ig: "", so_yt: "",
    so_tt: "", so_li: "", so_tg: "", so_wa: "", address: "", maintenanceTitle: "", maintenanceEta: "Belirtme", commentRate: "",
    companyLegal: "", companyName: "", pubType: "", adsEmail: "",
    correctionsEmail: "", taxOffice: "", taxNo: "", tradeNo: "", story: "",
    registrationNote: "", loginOn: true, likesOn: true, savesOn: true, viewsOn: true, faviconDark: "", ogImage: "",
    logoLightKey: "", logoDarkKey: "", faviconKey: "", faviconDarkKey: "", ogImageKey: "", appIcon: "",
    sunumOn: false, sunumTaban: 300000, sunumBuyume: 0.45, sunumOynaklik: 0.28,
  };
}

function alanAdi(): string {
  try {
    const u = window.__KB_CONFIG?.siteUrl;
    return u ? new URL(u).host.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

export async function ayarlarOku(b: Baglam): Promise<Record<string, any>> {
  /* yama 315: bütün ayar satırı yalnız ayarları yönetene; öteki personel herkese açık ayarları okur */
  const admin = izin(b.ben, "ayar.yonet");
  const { data, error } = await b.sb
    .from(admin ? "site_settings" : "public_site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  const s = (data ?? {}) as Record<string, any>;
  const out: Record<string, any> = { ...bosAyarlar(), ...(b.db.settings ?? {}) };
  for (const [k, sutun, oku] of AYAR_ALANLARI) {
    if (sutun in s) out[k] = oku ? oku(s[sutun], b) : (s[sutun] ?? "");
  }
  /*
   * 30m: alan adları panelde (eskiden SITE_URL / ADMIN_URL ortam değişkeni). Tek yer
   * mail_settings.site_url / panel_url (e-posta, bildirim, site, bot aynı yerden okur).
   */
  const kok = (u: unknown) => { try { return typeof u === "string" && u ? new URL(u).host : ""; } catch { return ""; } };
  if (admin) {
    const { data: m } = await b.sb.from("admin_mail_config").select("site_url, panel_url").maybeSingle();
    out.domain = kok((m as any)?.site_url) || alanAdi() || "";
    out.panelDomain = kok((m as any)?.panel_url) || "";
  } else {
    out.domain = alanAdi() || out.domain || "";
  }
  out.__sunum = !!s.sunum_modu;
  return out;
}

yukleyiciEkle("ortak", {
  taze: 15_000,
  async oku(b) {
    /* yama 315: rozetler izne göre — onay bekleyen haber, yorum, şikâyet */
    const admin = b.ben.rol === "super";
    const hab = izin(b.ben, "haber.yayinla"), yrm = izin(b.ben, "yorum.yonet"), sik = izin(b.ben, "sikayet.yonet");
    const [settings, sayac] = await Promise.all([
      ayarlarOku(b),
      (async () => {
        /* Mail rozeti: kendi kutusu (yazar ve reklam hesabı da kullanır; 64: reklam hesabında Mail kutusu varsa görünür) */
        const posta = await okunmamisRozeti(b);
        if (!admin) return { haber: 0, yorum: 0, sikayet: 0, posta };
        const [ov, sk] = await Promise.all([
          b.sb.from("admin_overview").select("bekleyen_haber, bekleyen_yorum").maybeSingle(),
          b.sb.from("sikayetler").select("id", { count: "exact", head: true }).in("durum", ["yeni", "inceleniyor"]),
        ]);
        const o = (ov.data ?? {}) as { bekleyen_haber?: number; bekleyen_yorum?: number };
        return { haber: hab ? Number(o.bekleyen_haber ?? 0) : 0, yorum: yrm ? Number(o.bekleyen_yorum ?? 0) : 0,
          sikayet: sik ? Number(sk.count ?? 0) : 0, posta };
      })(),
    ]);
    return { ata: { settings, sayac, unreadMail: sayac.posta || 0, postaVar: postaErisimiVar() } };
  },
});

/*
 * yama 312: Ayarlar sayfasında "bu sürümde sabit" ayar KALMADI; yama 316 (6f) ekrandaki o yolu da kaldırdı.
 * Her ayar bir sütuna yazılıyor ve sitede/veritabanında uygulanıyor (sınav: test-ayar312 "desteksiz ayar kalmadı").
 */
export const DESTEKSIZ_AYAR: Record<string, unknown> = {};

/* site ayarlarını yaz: değişen alanlar site_settings sütunlarına */
koleksiyonEkle("settings", {
  async yaz(b, once, sonra) {
    const degisen = alanFarki(once, sonra);
    if (!degisen.length) return;
    const yama: Record<string, unknown> = {};
    /* 30m: alan adları (site ve panel) kendi ucunda; biçim veritabanında da denetleniyor */
    const alan: Record<string, string> = {};
    const kokYap = (v: unknown) => {
      const h = String(v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      return h ? `https://${h}` : "";
    };
    if (degisen.includes("domain")) alan.site_url = kokYap(sonra.domain);
    if (degisen.includes("panelDomain")) alan.panel_url = kokYap(sonra.panelDomain);
    if (Object.keys(alan).length) await rpc(b.sb, "admin_alan_adlari", { p: alan });
    for (const k of degisen) {
      if (k.startsWith("__") || k === "domain" || k === "panelDomain") continue;
      const a = AYAR_ALANLARI.find((x) => x[0] === k);
      if (!a) continue;
      const [, sutun, , yaz] = a;
      const deger = yaz ? yaz(sonra[k]) : sonra[k];
      if (deger !== undefined) yama[sutun] = deger;
    }
    /* yama 312 · KİLİTLENME KORUMASI (veritabanı da reddediyor; burada anlaşılır ileti) */
    if (yama.yonetici_2fa_zorunlu === true) {
      const { data: et } = await b.sb.auth.mfa.listFactors();
      if (!((et as any)?.totp ?? []).some((f: any) => f.status === "verified")) {
        throw new Error("Önce kendi hesabında 2 adımlı doğrulamayı aç (Profil › Güvenlik); yoksa panele giremezsin.");
      }
    }
    if (typeof yama.yonetici_ip_listesi === "string" && yama.yonetici_ip_listesi) {
      const r = await fetch("/api/benim-ip", { cache: "no-store" }).then((x) => x.json()).catch(() => null);
      const ip = typeof r?.ip === "string" ? r.ip : "";
      if (ip && !ipListede(ip, yama.yonetici_ip_listesi as string)) {
        throw new Error(`Şu anki bağlantın (${ip}) listede yok; kaydetseydin panele giremezdin. Önce kendi adresini ekle.`);
      }
    }
    if (Object.keys(yama).length) await rpc(b.sb, "admin_update_settings", { p_patch: yama });
  },
});

/** IPv4/IPv6 adresi listede mi (tek adres ya da CIDR); panelin ön denetimi */
export function ipListede(ip: string, liste: string): boolean {
  const parcala = (a: string): bigint | null => {
    a = a.trim().toLowerCase();
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(a)) {
      const p = a.split(".").map(Number);
      if (p.some((x) => x > 255)) return null;
      return (BigInt(p[0]) << 24n) | (BigInt(p[1]) << 16n) | (BigInt(p[2]) << 8n) | BigInt(p[3]);
    }
    if (!a.includes(":")) return null;
    const [bas, son = ""] = a.split("::");
    const sol = bas ? bas.split(":") : [], sag = son ? son.split(":") : [];
    const eksik = 8 - sol.length - sag.length;
    if (eksik < 0 || (!a.includes("::") && eksik !== 0)) return null;
    const tam = [...sol, ...Array(a.includes("::") ? eksik : 0).fill("0"), ...sag];
    let n = 0n;
    for (const h of tam) { if (!/^[0-9a-f]{1,4}$/.test(h)) return null; n = (n << 16n) | BigInt(parseInt(h, 16)); }
    return n;
  };
  const v4 = (a: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(a.trim());
  const hedef = parcala(ip.replace(/^::ffff:/i, ""));
  if (hedef === null) return false;
  const hedef4 = v4(ip.replace(/^::ffff:/i, ""));
  for (const g of liste.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean)) {
    const [adres, uz] = g.split("/");
    if (v4(adres) !== hedef4) continue;
    const n = parcala(adres);
    if (n === null) continue;
    const bit = hedef4 ? 32 : 128;
    const m = uz === undefined ? bit : Number(uz);
    if (!(m >= 0 && m <= bit)) continue;
    const kay = BigInt(bit - m);
    if ((n >> kay) === (hedef >> kay)) return true;
  }
  return false;
}

/* sayaçlar ve okunmamış posta yalnız sunucudan gelir */
koleksiyonEkle("sayac", { yalnizEkran: true });
koleksiyonEkle("unreadMail", { yalnizEkran: true });
/* 64: kullanılabilen posta kutusu var mı (reklam hesabının menüsünde Mail) */
koleksiyonEkle("postaVar", { yalnizEkran: true });
koleksiyonEkle("logs", { yalnizEkran: true });
