"use client";
/**
 * BİLDİRİMLER (prototip AdminNotify + AdminSystem › bildirim gönder).
 *
 * ┌─ NEREDE DURUYOR ───────────────────────────────────────────────┐
 * │ • Özet: admin_bildirim_ozet, admin_bildirim_gunluk (UTC günleri)│
 * │ • Geçmiş: admin_bildirim_gecmis (son 100; imleçle devamı),      │
 * │   ayrıntı admin_bildirim_ayrinti, iptal admin_bildirim_iptal    │
 * │ • Cihazlar: admin_cihaz_ara / admin_cihaz_detay / durdur / ayır │
 * │   / sil; jeton panele HİÇ gelmez (yalnız son 6 karakter izi)    │
 * │ • Ayarlar: site_settings push_* sütunları                       │
 * │ • Kurallar: son dakika (push_son_dakika), takip edilen yazar    │
 * │   (kişisel bildirim takip_haber), veritabanındaki kurallar      │
 * │   (bildirim_kural), deprem (push_deprem_*; yama 312).          │
 * │ • "Açılma" ölçülmüyor: panel teslim oranını gösterir            │
 * │   (ulaşan / hedeflenen cihaz).                                  │
 * └─────────────────────────────────────────────────────────────────┘
 */
import { onceMetni, rpc, tarihKisa, type Baglam } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";
import { haberleriGetir } from "./haber";

export const PUSH_SUTUNLARI =
  "push_acik, push_gunluk_sinir, push_son_dakika, push_sehir_haberi, push_sessiz_baslangic, push_sessiz_bitis, "
  + "push_davet_acik, push_davet_ilk_sn, push_davet_tekrar_sn, push_davet_bekleme_gun, push_davet_en_cok, "
  + "push_davet_yer, push_davet_mobil, push_davet_masaustu, "
  /* yama 312: izin penceresi sayfası, platformlar, ses, deprem kuralı */
  + "push_davet_sayfa, push_ios, push_android, push_web, push_ses, "
  + "push_deprem_acik, push_deprem_buyukluk, push_deprem_yaricap, push_deprem_kaynak, push_deprem_gece, push_deprem_platformlar, "
  /* 32 (M-02): son dakika bildiriminin iptal penceresi */
  + "son_dakika_gecikme_sn";

const TUR_AD: Record<string, string> = { manuel: "Ekip", son_dakika: "Son dakika", sehir: "Şehir", otomatik: "Otomatik", kural: "Kural", deprem: "Deprem" };
const SAGLAYICI_AD: Record<string, string> = { expo: "Expo", fcm: "Google (FCM)", webpush: "Web Push", apns: "Apple (APNs)" };
/* yama 314: dil adı tarayıcının dil bilgisinden (diller panelden eklenir) */
const dilAdi = (k: unknown): string => {
  if (typeof k !== "string" || !/^[a-z]{2,3}$/.test(k)) return "Türkçe";
  try { return new Intl.DisplayNames(["tr"], { type: "language" }).of(k) ?? k; } catch { return k; }
};
const saat = (n: unknown) => String(Number(n ?? 0)).padStart(2, "0") + ":00";

/* ── Geçmiş ─────────────────────────────────────────────────────── */
export function gecmisDurumu(r: any): string {
  if (r.durum === "iptal") return "İptal";
  if (r.durum === "hata") return "Ulaşmadı";
  if (r.durum === "gonderiliyor") return "Sürüyor";
  if (r.durum === "bekliyor") return r.planlanan && new Date(r.planlanan).getTime() > Date.now() ? "Zamanlanmış" : "Kuyrukta";
  if (r.durum === "tamam") return Number(r.basarili ?? 0) > 0 ? "Gönderildi" : "Ulaşmadı";
  return "Kuyrukta";
}

export function gecmisSatiri(r: any, kuralKimligi: (ad: string) => string = () => "") {
  const status = gecmisDurumu(r);
  const hedef = Number(r.hedef_adet ?? 0), ok = Number(r.basarili ?? 0), no = Number(r.basarisiz ?? 0);
  const planli = status === "Zamanlanmış" && r.planlanan;
  return {
    id: String(r.id), title: String(r.baslik ?? ""), body: String(r.govde ?? ""), status,
    target: (r.test_mi ? "Deneme · " : "") + (r.kitle_ozet || "Herkes"),
    time: planli
      ? new Date(r.planlanan).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
      : onceMetni(r.gonderildi ?? r.created_at),
    at: r.gonderildi ?? r.planlanan ?? r.created_at,
    reached: ok, failed: no, est: hedef,
    /* prototipteki "açılma" yerine teslim oranı (ulaşan / hedef) */
    open: hedef ? Math.round((ok / hedef) * 100) : 0,
    parts: Math.max(1, hedef), done: ok + no,
    breaking: r.tur === "son_dakika",
    rule: r.tur === "son_dakika" ? "breaking" : r.kural ? kuralKimligi(String(r.kural)) : "",
    ruleName: r.kural ?? "", by: TUR_AD[r.tur] ?? "Ekip", news: r.article_id ? String(r.article_id) : "",
    url: r.derin_link ?? "", test: !!r.test_mi, tur: r.tur,
  };
}

/* ── Cihazlar ───────────────────────────────────────────────────── */
export function cihazDurumu(c: any): string {
  if (c.aktif === false) return "Jeton geçersiz";
  if (c.yonetici_durdurdu) return "Durduruldu";
  if (!c.bildirim_acik) return "Kapalı";
  return "Açık";
}

/** Kullanıcı ajanından "model · işletim sistemi" (web: tarayıcı · sistem) */
export function uaAdi(ua: string | null | undefined, platform: string): string {
  const u = String(ua ?? "").trim();
  if (u.includes(" · ")) return u.replace(/^SAHTE\s+/, "");
  const sur = (re: RegExp) => (u.match(re) || [])[1];
  let tarayici = "";
  if (/Edg\//.test(u)) tarayici = "Edge " + (sur(/Edg\/(\d+)/) ?? "");
  else if (/OPR\//.test(u)) tarayici = "Opera " + (sur(/OPR\/(\d+)/) ?? "");
  else if (/Firefox\//.test(u)) tarayici = "Firefox " + (sur(/Firefox\/(\d+)/) ?? "");
  else if (/Chrome\//.test(u)) tarayici = "Chrome " + (sur(/Chrome\/(\d+)/) ?? "");
  else if (/Safari\//.test(u)) tarayici = "Safari " + (sur(/Version\/(\d+)/) ?? "");
  let sistem = "";
  if (/Windows NT/.test(u)) sistem = "Windows";
  else if (/iPhone OS (\d+)/.test(u)) sistem = "iOS " + sur(/iPhone OS (\d+)/);
  else if (/Android (\d+)/.test(u)) sistem = "Android " + sur(/Android (\d+)/);
  else if (/Mac OS X/.test(u)) sistem = "macOS";
  else if (/Linux/.test(u)) sistem = "Linux";
  const model = tarayici.trim() || ({ ios: "iPhone", android: "Android cihaz", web: "Tarayıcı" } as Record<string, string>)[platform] || "Cihaz";
  return model + (sistem ? " · " + sistem : "");
}

export function cihazSatiri(c: any) {
  return {
    id: String(c.id), platform: c.platform ?? "web", client: uaAdi(c.ua, c.platform),
    version: c.uygulama_surumu ?? "", city: c.sehir ?? "", status: cihazDurumu(c),
    userId: c.user_id ? String(c.user_id) : "", userName: c.hesap ?? "", userEmail: c.hesap_eposta ?? "",
    /* ⚠ jeton panele gelmez: yalnız son 6 karakter (ayırt etmek için) */
    token: "…" + (c.jeton_izi ?? ""), tokenIz: c.jeton_izi ?? "",
    last: c.son_gorulme ? onceMetni(c.son_gorulme) : "—", created: c.created_at ? tarihKisa(c.created_at) : "—",
    lang: dilAdi(c.locale), svc: SAGLAYICI_AD[c.saglayici] ?? c.saglayici ?? "",
    errors: Number(c.hata_sayisi ?? 0), received: 0, opened: 0,
  };
}

export async function cihazlariGetir(b: Pick<Baglam, "sb">, p: Record<string, unknown> = {}) {
  const v = await rpc<any>(b.sb, "admin_cihaz_ara", { p: { limit: 200, ...p } });
  return {
    satirlar: ((v?.liste ?? []) as any[]).map(cihazSatiri),
    sayac: (v?.sayac ?? {}) as Record<string, number>,
    eslesen: Number(v?.eslesen ?? 0), devam: !!v?.devam,
  };
}

/* ── Ayarlar (site_settings push_*) ─────────────────────────────── */
export function pushAyari(s: any) {
  const ilk = Number(s?.push_davet_ilk_sn ?? 5);
  return {
    on: s?.push_acik !== false,
    cap: Number(s?.push_gunluk_sinir ?? 5),
    qFrom: saat(s?.push_sessiz_baslangic ?? 23), qTo: saat(s?.push_sessiz_bitis ?? 7),
    auto: s?.push_son_dakika !== false, city: s?.push_sehir_haberi !== false,
    /* yama 312: platform anahtarları ve ses gerçek (site_settings.push_ios/android/web/ses) */
    sound: s?.push_ses !== false,
    plats: [...(s?.push_ios !== false ? ["ios"] : []), ...(s?.push_android !== false ? ["android"] : []), ...(s?.push_web !== false ? ["web"] : [])],
    prompt: {
      on: s?.push_davet_acik !== false,
      first: ilk, gap: Number(s?.push_davet_bekleme_gun ?? 3), max: Number(s?.push_davet_en_cok ?? 4),
      where: s?.push_davet_yer === "haber" ? "news" : "all",
      devs: [...(s?.push_davet_mobil !== false ? ["mobile"] : []), ...(s?.push_davet_masaustu !== false ? ["desktop"] : [])],
    },
  };
}

/** Bildirim gönderme penceresinin ayar özeti (prototip notifSettings) */
export function gonderAyari(s: any) {
  const a = pushAyari(s);
  return {
    ios: a.plats.includes("ios"), android: a.plats.includes("android"), web: a.plats.includes("web"),
    quiet: true, quietFrom: a.qFrom, quietTo: a.qTo,
    maxPerDay: a.cap, autoBreaking: a.auto, sound: a.sound,
    /* yama 312: "3. sayfada" gerçek (site_settings.push_davet_sayfa; site oturumdaki sayfa sayısını sayar) */
    webPrompt: !a.prompt.on ? "Hiç sorma" : Number(s?.push_davet_sayfa ?? 0) >= 2 ? "3. sayfada" : "İlk ziyarette",
  };
}

const saatSayi = (t: unknown) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t ?? ""));
  return m ? Number(m[1]) % 24 : null;
};

/** Prototip ayarı → site_settings yaması (yalnız değişenler) */
function ayarYamasi(o: any, s: any): Record<string, unknown> {
  const y: Record<string, unknown> = {};
  if (o.cap !== s.cap) y.push_gunluk_sinir = Math.max(1, Math.min(50, Number(s.cap) || 5));
  if (o.qFrom !== s.qFrom) y.push_sessiz_baslangic = saatSayi(s.qFrom);
  if (o.qTo !== s.qTo) y.push_sessiz_bitis = saatSayi(s.qTo);
  if (o.auto !== s.auto) y.push_son_dakika = !!s.auto;
  if (o.on !== s.on) y.push_acik = !!s.on;
  if (o.sound !== s.sound) y.push_ses = !!s.sound;
  if (JSON.stringify(o.plats ?? []) !== JSON.stringify(s.plats ?? [])) {
    y.push_ios = (s.plats ?? []).includes("ios");
    y.push_android = (s.plats ?? []).includes("android");
    y.push_web = (s.plats ?? []).includes("web");
  }
  const op = o.prompt ?? {}, sp = s.prompt ?? {};
  if (op.on !== sp.on) y.push_davet_acik = !!sp.on;
  if (op.first !== sp.first) y.push_davet_ilk_sn = Math.max(0, Math.min(300, Number(sp.first) || 0));
  if (op.gap !== sp.gap) y.push_davet_bekleme_gun = Math.max(1, Math.min(365, Number(sp.gap) || 1));
  if (op.max !== sp.max) y.push_davet_en_cok = Math.max(1, Math.min(20, Number(sp.max) || 1));
  if (op.where !== sp.where) y.push_davet_yer = sp.where === "news" ? "haber" : "hepsi";
  if (JSON.stringify(op.devs ?? []) !== JSON.stringify(sp.devs ?? [])) {
    y.push_davet_mobil = (sp.devs ?? []).includes("mobile");
    y.push_davet_masaustu = (sp.devs ?? []).includes("desktop");
  }
  return y;
}

koleksiyonEkle("pushCfg", {
  async yaz(b, once, sonra) {
    const y = ayarYamasi(once ?? {}, sonra ?? {});
    if (y.push_sessiz_baslangic === null || y.push_sessiz_bitis === null) throw new Error("Sessiz saatler tam saat olmalı (ör. 23:00).");
    if (Object.keys(y).length) await rpc(b.sb, "admin_update_settings", { p_patch: y });
  },
});

koleksiyonEkle("notifSettings", {
  async yaz(b, once, sonra) {
    const o = (once ?? {}) as any, s = (sonra ?? {}) as any;
    const y: Record<string, unknown> = {};
    if (o.maxPerDay !== s.maxPerDay) y.push_gunluk_sinir = Math.max(1, Math.min(50, Number(s.maxPerDay) || 5));
    if (o.quietFrom !== s.quietFrom) y.push_sessiz_baslangic = saatSayi(s.quietFrom);
    if (o.quietTo !== s.quietTo) y.push_sessiz_bitis = saatSayi(s.quietTo);
    if (o.autoBreaking !== s.autoBreaking) y.push_son_dakika = !!s.autoBreaking;
    /* yama 312: platform anahtarları ve ses */
    for (const k of ["ios", "android", "web"] as const) if (o[k] !== s[k]) y["push_" + k] = !!s[k];
    if (o.sound !== s.sound) y.push_ses = !!s.sound;
    if (o.webPrompt !== s.webPrompt) {
      y.push_davet_acik = s.webPrompt !== "Hiç sorma";
      y.push_davet_sayfa = s.webPrompt === "3. sayfada" ? 3 : 0;
    }
    if (Object.values(y).some((v) => v === null)) throw new Error("Sessiz saatler tam saat olmalı (ör. 23:00).");
    if (Object.keys(y).length) await rpc(b.sb, "admin_update_settings", { p_patch: y });
    return { yenile: true };
  },
});

/* ── Kurallar ───────────────────────────────────────────────────── */
function kuralIstatistik(H: any[], esle: (h: any) => boolean) {
  const bugun = new Date(); bugun.setUTCHours(0, 0, 0, 0);
  const days = [0, 0, 0, 0, 0, 0, 0];
  let prev = 0, reach = 0, hedef = 0, son: any = null;
  for (const h of H) {
    if (!esle(h) || h.status !== "Gönderildi" && h.status !== "Ulaşmadı") continue;
    const t = new Date(h.at ?? 0); const gun = Math.floor((bugun.getTime() - new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())).getTime()) / 864e5);
    if (gun >= 0 && gun < 7) { days[6 - gun] += 1; reach += h.reached; hedef += h.est; }
    else if (gun >= 7 && gun < 14) prev += 1;
    if (!son || new Date(h.at) > new Date(son.at)) son = h;
  }
  return { days, prev, reach, open: hedef ? Math.round((reach / hedef) * 100) : 0, last: son ? son.time : "" };
}

export function kurallariKur(ayar: any, kisisel: any, dbKurallar: any[], H: any[]) {
  const tk = kisisel?.ayar?.turler?.takip_haber ?? {};
  const R: any[] = [
    { id: "breaking", kind: "breaking", name: "Son dakika", icon: "M13 2L4 14h7l-1 8 9-12h-7z", tint: "#FBE6E7",
      on: ayar?.push_son_dakika !== false, cfg: { aud: "all", cap: Number(ayar?.push_gunluk_sinir ?? 5), delay: Number(ayar?.son_dakika_gecikme_sn ?? 0) },
      stats: kuralIstatistik(H, (h) => h.tur === "son_dakika") },
    { id: "author", kind: "author", name: "Takip edilen yazar", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", tint: "#E6F0FF",
      /* kişisel bildirim sistemi açık + "takip edilen yeni haber" türü anlık bildirimle açık */
      on: kisisel?.ayar?.acik !== false && !!tk.acik && !!tk.push,
      cfg: { per: Number(kisisel?.ayar?.takip_haber_gunluk_tavan ?? 5), types: ["Köşe yazısı", "Haber"], when: "now", quiet: true },
      stats: { days: [0, 0, 0, 0, 0, 0, 0], prev: 0, reach: 0, open: 0, last: "" } },
    /* yama 312: deprem kuralı gerçek (site_settings.push_deprem_*; işçi AFAD/Kandilli yoklar) */
    { id: "quake", kind: "quake", name: "Deprem", icon: "M3 12h4l3-8 4 16 3-8h4", tint: "#FFF1D1", on: ayar?.push_deprem_acik === true,
      cfg: { mag: Number(ayar?.push_deprem_buyukluk ?? 4.5), radius: Number(ayar?.push_deprem_yaricap ?? 200),
        src: String(ayar?.push_deprem_kaynak ?? "afad"), night: ayar?.push_deprem_gece !== false,
        plats: Array.isArray(ayar?.push_deprem_platformlar) ? ayar.push_deprem_platformlar : ["ios", "android", "web"] },
      stats: kuralIstatistik(H, (h) => h.tur === "deprem") },
  ];
  for (const k of dbKurallar ?? []) {
    const id = "k:" + k.id;
    R.push({
      id, kind: "db", dbId: String(k.id), name: k.ad, icon: "M4 6h16M4 12h16M4 18h10", tint: "var(--kb-yumusak, #E2F6D5)", on: !!k.aktif,
      tetik: k.tetikleyici, periyot: k.periyot_dk, cfg: { cap: Number(k.gun_tavani ?? 5), dupe: k.tekrar_engel !== false },
      desc: k.tetikleyici === "yayin" ? "Uyan bir haber yayınlanınca gönderilir." : k.tetikleyici === "periyodik" ? "Her " + (k.periyot_dk ?? 60) + " dakikada bir çalışır." : "Elle çalıştırılır.",
      stats: kuralIstatistik(H, (h) => h.ruleName === k.ad),
    });
  }
  return R;
}

koleksiyonEkle("pushRules", {
  async yaz(b, once, sonra) {
    const eski = new Map<string, any>(((once ?? []) as any[]).map((r) => [r.id, r]));
    let yenile = false;
    for (const r of (sonra ?? []) as any[]) {
      const o = eski.get(r.id);
      if (!o || o === r) continue;
      if (r.kind === "breaking") {
        const y: Record<string, unknown> = {};
        if (o.on !== r.on) y.push_son_dakika = !!r.on;
        if ((o.cfg ?? {}).cap !== (r.cfg ?? {}).cap) y.push_gunluk_sinir = Math.max(1, Math.min(50, Number(r.cfg.cap) || 5));
        /* 32 (M-02): iptal penceresi (0–900 sn; veritabanı da sınırlar) */
        if ((o.cfg ?? {}).delay !== (r.cfg ?? {}).delay) y.son_dakika_gecikme_sn = Math.max(0, Math.min(900, Math.round(Number(r.cfg.delay) || 0)));
        if (Object.keys(y).length) await rpc(b.sb, "admin_update_settings", { p_patch: y });
      } else if (r.kind === "author") {
        const p: Record<string, unknown> = {};
        if (o.on !== r.on) { p.turler = { takip_haber: { acik: true, push: !!r.on } }; if (r.on) p.acik = true; }
        if ((o.cfg ?? {}).per !== (r.cfg ?? {}).per) p.takip_haber_gunluk_tavan = Math.max(1, Math.min(50, Number(r.cfg.per) || 1));
        if (Object.keys(p).length) await rpc(b.sb, "admin_bildirim_kisisel_ayar_kaydet", { p });
      } else if (r.kind === "db") {
        const p: Record<string, unknown> = { id: r.dbId };
        if (o.on !== r.on) p.aktif = !!r.on;
        if ((o.cfg ?? {}).cap !== (r.cfg ?? {}).cap) p.gun_tavani = Math.max(1, Math.min(50, Number(r.cfg.cap) || 5));
        if ((o.cfg ?? {}).dupe !== (r.cfg ?? {}).dupe) p.tekrar_engel = !!r.cfg.dupe;
        if (Object.keys(p).length > 1) await rpc(b.sb, "admin_bildirim_kural_yaz", { p });
      } else if (r.kind === "quake") {
        const y: Record<string, unknown> = {}, oc = o.cfg ?? {}, sc = r.cfg ?? {};
        if (o.on !== r.on) y.push_deprem_acik = !!r.on;
        if (oc.mag !== sc.mag) y.push_deprem_buyukluk = Math.max(3, Math.min(7, Number(sc.mag) || 4.5));
        if (oc.radius !== sc.radius) y.push_deprem_yaricap = Math.max(50, Math.min(1000, Math.round(Number(sc.radius) || 200)));
        if (oc.src !== sc.src) y.push_deprem_kaynak = ["afad", "kandilli", "both"].includes(sc.src) ? sc.src : "afad";
        if (!!oc.night !== !!sc.night) y.push_deprem_gece = !!sc.night;
        if (JSON.stringify(oc.plats ?? []) !== JSON.stringify(sc.plats ?? [])) y.push_deprem_platformlar = (sc.plats ?? []).filter((p: string) => ["ios", "android", "web"].includes(p));
        if (Object.keys(y).length) await rpc(b.sb, "admin_update_settings", { p_patch: y });
      }
      yenile = true;
    }
    return yenile ? { yenile: true } : undefined;
  },
});

/* ── Yükleyici ──────────────────────────────────────────────────── */
yukleyiciEkle("bildirimler", {
  taze: 15_000,
  async oku(b) {
    const [ozet, gunluk, ayar, kisisel, kurallar, gecmis, cihaz, yayin] = await Promise.all([
      rpc<any>(b.sb, "admin_bildirim_ozet").catch(() => ({})),
      rpc<any>(b.sb, "admin_bildirim_gunluk", { p_gun: 14 }).catch(() => null),
      b.sb.from("site_settings").select(PUSH_SUTUNLARI).maybeSingle().then((r) => r.data as any, () => null),
      rpc<any>(b.sb, "admin_bildirim_kisisel_ayar").catch(() => null),
      rpc<any[]>(b.sb, "admin_bildirim_kurallar").catch(() => []),
      rpc<any[]>(b.sb, "admin_bildirim_gecmis", { p_limit: 100 }).catch(() => []),
      cihazlariGetir(b).catch(() => ({ satirlar: [], sayac: {}, eslesen: 0, devam: false })),
      haberleriGetir(b, "yayinda", "", 0, 50).catch(() => ({ satirlar: [] as any[] })),
    ]);
    const kAd = new Map<string, string>(((kurallar ?? []) as any[]).map((k) => [String(k.ad), "k:" + k.id]));
    const H = ((gecmis ?? []) as any[]).map((r) => gecmisSatiri(r, (ad) => kAd.get(ad) ?? ""));
    return {
      ata: {
        pushOzet: ozet ?? {}, pushGunluk: gunluk ?? null,
        pushCfg: pushAyari(ayar), notifSettings: gonderAyari(ayar),
        pushRules: kurallariKur(ayar, kisisel, (kurallar ?? []) as any[], H),
        pushHistory: H, pushHistoryDevam: (gecmis ?? []).length === 100,
        pushDevices: cihaz.satirlar, pushSayac: cihaz.sayac, pushCihazDevam: cihaz.devam,
      },
      birlestir: { news: (yayin as any).satirlar ?? [] },
    };
  },
});
sayfaEkle(["notifications"], ["temel", "sehirler", "bildirimler"]);
