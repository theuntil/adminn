"use client";
/**
 * SİSTEM (prototip AdminSystem): QR kodlar, … (bölüm bölüm genişler).
 * QR: qr_codes (admin_qr_liste/ekle/guncelle/sil, YAMA 310 admin_qr_renk).
 * Kısa bağlantı sitenin kendi adresinde: <site>/q/<kod> (web: app/q/[kod]).
 */
import { fark, onceMetni, rpc, tarihKisa, type Baglam, izin } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";
import { eylemAdi, aramaCoz } from "@/lib/kayitlar";

const kimlikMi = (x: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);

/** Hedef adres: şemasız yazılırsa https:// eklenir; UTM isteğe bağlı */
export function qrHedef(url: string, utm: boolean, kod?: string): string {
  let u = String(url ?? "").trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
  if (!utm) return u;
  try {
    const x = new URL(u);
    if (!x.searchParams.has("utm_source")) {
      x.searchParams.set("utm_source", "qr");
      x.searchParams.set("utm_medium", "baski");
      if (kod) x.searchParams.set("utm_campaign", kod);
    }
    return x.toString();
  } catch {
    return u;
  }
}

export function qrSatiri(q: any) {
  const hedef = String(q.hedef ?? "");
  return {
    id: String(q.id), kod: String(q.kod ?? ""), name: q.baslik ?? "",
    /* ekranda UTM etiketleri gösterilmez; düzenlemede UTM yazıcıda yeniden eklenir */
    url: hedef.replace(/^https?:\/\//i, "").replace(/([?&])utm_[a-z]+=[^&]*/gi, "$1").replace(/[?&]+$/, "").replace(/\?&+/, "?"), hedef,
    utm: /[?&]utm_source=/.test(hedef), scans: Number(q.okunma ?? 0), last: q.son_okunma ?? null,
    created: tarihKisa(q.created_at), color: q.renk || "#163300", active: q.aktif !== false, kind: "Özel bağlantı",
  };
}

yukleyiciEkle("qrlar", {
  taze: 30_000,
  async oku(b) {
    const v = await rpc<any[]>(b.sb, "admin_qr_liste");
    return { ata: { qrs: ((v ?? []) as any[]).map(qrSatiri) } };
  },
});

/** QR oluştur (akıştan): kod sunucuda üretilir; UTM kampanyası kodla etiketlenir */
export async function qrOlustur(b: Pick<Baglam, "sb">, v: { name: string; url: string; utm: boolean; color?: string }) {
  let q = await rpc<any>(b.sb, "admin_qr_ekle", { p_baslik: v.name.trim(), p_hedef: qrHedef(v.url, false), p_kod: null });
  if (v.utm) q = await rpc<any>(b.sb, "admin_qr_guncelle", { p_id: q.id, p_baslik: null, p_hedef: qrHedef(v.url, true, q.kod), p_aktif: null });
  if (v.color && /^#[0-9a-f]{6}$/i.test(v.color) && v.color.toLowerCase() !== "#163300") {
    await rpc(b.sb, "admin_qr_renk", { p_id: q.id, p_renk: v.color });
    q = { ...q, renk: v.color };
  }
  return qrSatiri(q);
}

koleksiyonEkle("qrs", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      if (o.name !== s.name || o.url !== s.url || o.active !== s.active) {
        const hedef = o.url !== s.url ? qrHedef(s.url, !!s.utm, s.kod) : null;
        await rpc(b.sb, "admin_qr_guncelle", { p_id: s.id, p_baslik: o.name !== s.name ? s.name : null, p_hedef: hedef, p_aktif: o.active !== s.active ? !!s.active : null });
      }
      if (o.color !== s.color) await rpc(b.sb, "admin_qr_renk", { p_id: s.id, p_renk: s.color || null });
    }
    for (const s of f.silinen as any[]) if (kimlikMi(s.id)) await rpc(b.sb, "admin_qr_sil", { p_id: s.id });
    if (f.eklenen.length) throw new Error("QR kodu “QR oluştur” akışıyla eklenir.");
  },
});

sayfaEkle(["qr"], ["qrlar"]);

/* ── BÜLTEN ABONELERİ (prototipte "Abonelik") ─────────────────────── */
/* 51: "Anında" sıklığı kalktı (yalnız Günlük / Haftalık; son dakika ayrı tercih) */
export const SIKLIK_AD: Record<string, string> = { gunluk: "Günlük", haftalik: "Haftalık" };
export const AD_SIKLIK: Record<string, string> = { "Günlük": "gunluk", "Haftalık": "haftalik" };
export const GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
/* 46: abone listesinde süzgeç sekmeleri kalktı — liste hepsini gösterir (etkinler önce, çıkanlar sönük sonda; yama 329) */
export const ABONE_SUZGEC: Record<string, string> = { "Tümü": "hepsi" };
const KAYNAK_AD: Record<string, string> = { site: "Site", panel: "Elle eklendi", "panel-etkinlik": "Etkinlik", "panel-kurumsal": "Kurumsal liste", mobil: "Uygulama" };
const iki = (n: number) => String(n).padStart(2, "0");

export function aboneZamani(siklik: string, saat: number | null | undefined, gun: number | null | undefined): string {
  const s = iki(Number(saat ?? 8)) + ":00";
  return siklik === "haftalik" ? (GUNLER[Math.min(7, Math.max(1, Number(gun ?? 1))) - 1] + " " + s) : s;
}
export function zamanCoz(t: string): { saat?: number; gun?: number } {
  const m = String(t ?? "").match(/(?:(\S+)\s+)?(\d{1,2}):\d{2}/);
  if (!m) return {};
  const gun = m[1] ? GUNLER.findIndex((g) => g.toLocaleLowerCase("tr") === m[1].toLocaleLowerCase("tr")) + 1 : 0;
  return { saat: Math.min(23, Math.max(0, Number(m[2]))), ...(gun > 0 ? { gun } : {}) };
}

export function aboneSatiri(r: any) {
  const siklik = String(r.siklik ?? "gunluk");
  return {
    id: String(r.id), email: r.eposta ?? "", name: r.ad ?? "", city: r.sehir ?? (Array.isArray(r.sehirler) ? (r.sehirler[0] ?? "") : ""),
    cityIds: (r.sehir_ids ?? []) as string[], topics: ((r.kategori_ids ?? []) as string[]).map(String),
    freq: SIKLIK_AD[siklik] ?? "Günlük", time: aboneZamani(siklik, r.saat, r.gun),
    /* yama 312: bülten biçimi gerçek (newsletter_subscribers.bicim) */
    format: r.bicim === "metin" ? "Sade metin" : "HTML",
    status: r.cikti ? "Çıktı" : r.onayli === false ? "Onay bekliyor" : "Aktif", confirmed: r.onayli !== false,
    joined: tarihKisa(r.kayit), source: KAYNAK_AD[String(r.kaynak ?? "")] ?? (r.kaynak ?? "—"),
    sent: Number(r.gonderilen ?? 0), lastSent: r.son_gonderim ?? null, breaking: r.son_dakika !== false,
    userId: r.uye_id ?? null, userName: r.uye_ad ?? "",
    opens: 0, clicks: 0, lastOpen: "—",
  };
}

export async function aboneleriGetir(b: Pick<Baglam, "sb">, o: { q?: string; suzgec?: string; offset?: number }) {
  const v = await rpc<any>(b.sb, "admin_bulten_aboneler", { p: { q: o.q || "", suzgec: o.suzgec || "hepsi", offset: o.offset ?? 0, limit: 50 } });
  return {
    satirlar: ((v?.satirlar ?? []) as any[]).map(aboneSatiri), toplam: Number(v?.toplam ?? 0), sayilar: v?.sayilar ?? {},
    dagilim: { kategoriler: v?.kategoriler ?? [], sehirler: v?.sehirler ?? [], sehirSayisi: Number(v?.sehir_sayisi ?? 0) },
  };
}

yukleyiciEkle("aboneler", {
  taze: 20_000,
  async oku(b) {
    const r = await aboneleriGetir(b, {});
    return { ata: { subscribers: r.satirlar, aboneSayac: r.sayilar, aboneDagilim: r.dagilim, aboneSorgu: { q: "", suzgec: "hepsi", toplam: r.toplam } } };
  },
});

yukleyiciEkle("sehirler", {
  taze: 3_600_000,
  async oku(b) {
    const v = await rpc<any[]>(b.sb, "admin_sehir_liste").catch(() => null);
    return v ? { ata: { sehirler: (v as any[]).map((c) => ({ id: String(c.id), name: c.name, plate: c.plate_code ?? null, domestic: c.is_domestic !== false })) } } : {};
  },
});

yukleyiciEkle("aboneDetay", {
  taze: 10_000,
  anahtar: (b) => String(b.rota.id ?? ""),
  async oku(b) {
    const id = b.rota.id;
    if (!id || !kimlikMi(String(id))) return {};
    const d = await rpc<any>(b.sb, "admin_abone_detay", { p_id: id });
    if (!d || d.bulundu === false) return {};
    const sh = (d.sehirler ?? []) as Array<{ id: string; ad: string }>, kt = (d.kategoriler ?? []) as Array<{ id: string; ad: string }>;
    const { userId: _u, userName: _n, ...temel } = aboneSatiri({ ...d, sehir: sh[0]?.ad ?? "", sehir_ids: sh.map((x) => x.id), kategori_ids: kt.map((x) => x.id) });
    const satir = { ...temel, ...(d.uye ? { userId: d.uye.id, userName: d.uye.ad ?? "" } : {}),
      confirmedAt: d.onay_at ?? null, outAt: d.cikis_at ?? null, confirmMailAt: d.onay_mail_at ?? null };
    return { birlestir: { subscribers: [satir] }, ata: { aboneMailler: { ...(b.db.aboneMailler ?? {}), [String(id)]: d.mailler ?? [] } } };
  },
});

/** Abone kalıcı silme (KVKK) yalnız açık istekle */
const ABONE_SIL = new Set<string>();
export function aboneSilmeIzni(id: string): void { if (kimlikMi(id)) ABONE_SIL.add(id); }

koleksiyonEkle("subscribers", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    const sehirler = ((b.db.sehirler ?? []) as Array<{ id: string; name: string }>);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      if (o.status !== s.status) {
        if (s.status === "Çıktı") { await rpc(b.sb, "admin_abone_guncelle", { p_id: s.id, p: { cikti: true } }); continue; }
        if (o.status === "Çıktı") throw new Error("Aboneliğini bırakan kişi panelden yeniden abone edilmez; isterse sitedeki formdan abone olur.");
      }
      const p: Record<string, unknown> = {};
      if ((o.city ?? "") !== (s.city ?? "")) {
        const c = sehirler.find((x) => x.name === s.city);
        p.sehir_ids = s.city && c ? [c.id] : [];
      }
      if (JSON.stringify(o.topics ?? []) !== JSON.stringify(s.topics ?? [])) p.kategori_ids = (s.topics ?? []).filter((x: string) => kimlikMi(String(x)));
      if (o.freq !== s.freq && AD_SIKLIK[s.freq]) p.siklik = AD_SIKLIK[s.freq];
      if (o.time !== s.time || o.freq !== s.freq) Object.assign(p, zamanCoz(s.time));
      if ((o.name ?? "") !== (s.name ?? "")) p.ad = s.name ?? "";
      if (!!o.breaking !== !!s.breaking) p.son_dakika = !!s.breaking;
      if ((o.format ?? "HTML") !== (s.format ?? "HTML")) p.bicim = s.format === "Sade metin" ? "metin" : "html";
      if (Object.keys(p).length) await rpc(b.sb, "admin_abone_guncelle", { p_id: s.id, p });
    }
    for (const s of f.silinen as any[]) {
      if (!kimlikMi(s.id) || !ABONE_SIL.has(s.id)) continue;
      ABONE_SIL.delete(s.id);
      await rpc(b.sb, "admin_abone_sil", { p_id: s.id });
    }
    if (f.eklenen.length) throw new Error("Abone “Abone ekle” akışıyla eklenir (onay e-postası gider).");
  },
});

/** Abone ekle (akıştan): onaylı bülten kuralı — kişi e-postadaki bağlantıyla onaylar */
export async function aboneEkle(b: Pick<Baglam, "sb" | "db">, v: { email: string; city?: string; topics?: string[]; freq?: string; time?: string; source?: string }) {
  const sehirler = ((b.db.sehirler ?? []) as Array<{ id: string; name: string }>);
  const c = sehirler.find((x) => x.name === v.city);
  const kaynak = v.source === "Etkinlik" ? "etkinlik" : v.source === "Kurumsal liste" ? "kurumsal" : "panel";
  const r = await rpc<any>(b.sb, "admin_abone_davet", { p: { eposta: v.email.trim(), kaynak, sehir_ids: c ? [c.id] : [], kategori_ids: v.topics ?? [] } });
  if (r?.durum === "cikmis" || r?.durum === "zaten_abone" || r?.durum === "onay_bekliyor" || r?.durum === "posta_kapali") throw new Error(r.ileti || "Abone eklenemedi");
  if (r?.id) {
    const p: Record<string, unknown> = { ...(AD_SIKLIK[v.freq ?? ""] ? { siklik: AD_SIKLIK[v.freq ?? ""] } : {}), ...zamanCoz(v.time ?? "") };
    if (Object.keys(p).length) await rpc(b.sb, "admin_abone_guncelle", { p_id: r.id, p });
  }
  return r;
}

sayfaEkle(["subscription"], ["temel", "sehirler", "aboneler"]);
sayfaEkle(["subscriberDetail"], ["temel", "sehirler", "aboneDetay"]);
/* 51: istatistik sayfası kendi verisini okur (admin_bulten_istatistik) */
sayfaEkle(["subscriptionStats"], ["temel"]);
/* 68: ayarlar sayfası kendi verisini okur (bulten_ayar, admin_bulten_ayar_kaydet) */
sayfaEkle(["subscriptionSettings"], ["temel"]);

/* ── POLİTİKALAR (Ayarlar › Politikalar) ──────────────────────────── */
export function politikaSatiri(p: any) {
  const web = p.web_goster !== false, mob = p.mobil_goster !== false;
  return {
    id: String(p.id), slug: p.slug ?? "", title: (p.title?.tr ?? p.display_title ?? p.slug ?? "") as string,
    body: (p.body?.tr ?? "") as string, vis: web && mob ? "both" : web ? "web" : "app",
    footer: p.altbilgi !== false, consent: !!p.requires_consent, banner: !!p.degisince_bildir, published: p.is_active !== false,
    effective: p.effective_at ? String(p.effective_at).slice(0, 10) : "", version: Number(p.version ?? 1),
    updated: tarihKisa(p.updated_at), consents: Number(p.onay_sayisi ?? 0), versions: Number(p.surum_sayisi ?? 0),
    __title: p.title ?? {}, __body: p.body ?? {},
  };
}

yukleyiciEkle("politikalar", {
  taze: 30_000,
  async oku(b) {
    const { data, error } = await b.sb.from("admin_politikalar").select("*").order("sort_order");
    if (error) throw error;
    return { ata: { policies: ((data ?? []) as any[]).map(politikaSatiri) } };
  },
});

koleksiyonEkle("policies", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    const govde = (s: any, o?: any) => ({
      slug: s.slug, title: { ...(o?.__title ?? {}), tr: s.title }, body: { ...(o?.__body ?? {}), tr: s.body ?? "" },
      version: Number(s.version ?? 1), effective_at: s.effective ? new Date(s.effective + "T00:00:00").toISOString() : null,
      requires_consent: !!s.consent, is_active: s.published !== false,
      web_goster: s.vis !== "app", mobil_goster: s.vis !== "web",
      /* yama 312: altbilgide bağlantı ve değişince duyuru gerçek */
      altbilgi: s.footer !== false, degisince_bildir: !!s.banner,
    });
    let yenile = false;
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      await rpc(b.sb, "admin_politika_kaydet", { p: { id: s.id, ...govde(s, o) } });
    }
    for (const s of f.eklenen as any[]) {
      if (kimlikMi(s.id) && (once ?? []).some((x: any) => x.id === s.id)) continue;
      const g = govde(s);
      if (!g.effective_at) delete (g as any).effective_at;
      await rpc(b.sb, "admin_politika_kaydet", { p: g });
      yenile = true;
    }
    for (const s of f.silinen as any[]) if (kimlikMi(s.id)) await rpc(b.sb, "admin_politika_sil", { p_id: s.id });
    return yenile ? { yenile: true } : undefined;
  },
});

/* ── DEPOLAMA ÖZETİ (Ayarlar › Depolama) ──────────────────────────── */
yukleyiciEkle("depolama", {
  taze: 60_000,
  async oku(b) {
    const v = await rpc<any>(b.sb, "admin_depolama_ozet").catch(() => null);
    return v ? { ata: { depolama: v } } : {};
  },
});

sayfaEkle(["settings"], ["politikalar", "depolama", "temel"]);

/* ── KAYITLAR (admin_log) ─────────────────────────────────────────── */
export const KAYIT_GRUP: Record<string, string> = { "Tümü": "", "Yayın": "yayin", "Silme": "silme", "Ayar": "ayar", "Sistem": "sistem", "Diğer": "diger" };
const GRUP_TON: Record<string, string> = { yayin: "green", silme: "red", ayar: "amber", sistem: "blue", diger: "gray" };

export function kayitSatiri(r: any) {
  const ad = r.actor_id ? (r.actor_name ?? "(silinmiş kullanıcı)") : "Sistem";
  return {
    id: Number(r.id), who: ad, action: eylemAdi(String(r.action ?? "")), code: r.action, target: r.target ?? "",
    ip: r.ip ?? "—", time: new Date(r.created_at).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    tone: GRUP_TON[r.grup] ?? "gray", at: r.created_at, raw: r,
  };
}

export async function kayitlariGetir(b: Pick<Baglam, "sb">, o: { ara?: string; grup?: string; once?: { at: string; id: number } | null; limit?: number }) {
  const { q, ip } = aramaCoz(o.ara ?? "");
  const v = await rpc<any>(b.sb, "admin_kayitlar", { p: {
    ...(q ? { q } : {}), ...(ip ? { ip } : {}), ...(o.grup ? { grup: o.grup } : {}),
    ...(o.once ? { once: o.once.at, once_id: o.once.id } : {}), limit: o.limit ?? 100 } });
  return { satirlar: ((v?.satirlar ?? []) as any[]).map(kayitSatiri), daha: !!v?.daha, sayilar: v?.sayilar ?? {} };
}

yukleyiciEkle("kayitlar", {
  taze: 15_000,
  async oku(b) {
    const ip = String(b.rota.id ?? "").startsWith("ip:") ? String(b.rota.id) : "";
    const r = await kayitlariGetir(b, { ara: ip });
    return { ata: { logs: r.satirlar, kayitSorgu: { ara: ip, grup: "", daha: r.daha }, kayitSayac: r.sayilar } };
  },
});
sayfaEkle(["logs"], ["kayitlar"]);

/* ── SUNUM / TV EKRANI: yayındaki son haberler (slayt ve son dakika bandı) ── */
yukleyiciEkle("tvHaber", {
  taze: 60_000,
  async oku(b) {
    const v = await rpc<any>(b.sb, "admin_panel_haberler", { p: { durum: "yayinda", limit: 30 } }).catch(() => null);
    return { ata: { tvNews: ((v?.satirlar ?? []) as any[]).map((r) => ({ id: String(r.id), title: r.baslik ?? r.title ?? "", topic: r.category_id ? String(r.category_id) : "", status: "Yayında" })) } };
  },
});
sayfaEkle(["presentation"], ["temel", "tvHaber"]);

/* ── BOTLAR: sistemin gerçek arka plan görevleri (sabit liste; eklenmez/silinmez) ── */
yukleyiciEkle("botlar", {
  taze: 15_000,
  async oku(b) {
    const [bh, ah, bu, dp, ss] = await Promise.all([
      b.sb.from("bot_health").select("*").maybeSingle().then((r) => r.data, () => null),
      b.sb.from("ai_health").select("*").maybeSingle().then((r) => r.data, () => null),
      b.sb.from("bulten_ayar").select("is_enabled, son_tur_at, son_tur_adet").maybeSingle().then((r) => r.data, () => null),
      rpc<any>(b.sb, "admin_depo_temizlik").catch(() => null),
      b.sb.from("site_settings").select("push_acik").maybeSingle().then((r) => r.data, () => null),
    ]);
    const n = (x: any) => Number(x ?? 0).toLocaleString("tr-TR");
    const bots = [
      bh && { id: "haber", name: "Haber botu", desc: `Ajans haberlerini çeker · son 24 saatte ${n(bh.articles_24h)} haber` + (Number(bh.consecutive_errors) ? ` · ${n(bh.consecutive_errors)} ardışık hata` : ""),
        on: !!bh.is_enabled, last: bh.last_run_at ? onceMetni(bh.last_run_at) : "Hiç çalışmadı", runs: n(bh.total_runs), kind: "bot" },
      ah && { id: "ai", name: "Yapay zekâ servisi", desc: `Analiz ve çeviri · bugün ${n(ah.bugun_cagri)} çağrı, ${n(ah.bugun_hata)} hata · ${n(ah.bekleyen)} bekleyen`,
        on: !!ah.is_enabled, last: ah.last_run_at ? onceMetni(ah.last_run_at) : "Hiç çalışmadı", runs: n(ah.bugun_cagri), kind: "ai" },
      bu && { id: "bulten", name: "Bülten gönderimi", desc: "Abonelere seçtikleri saatte bülten gönderir" + (bu.son_tur_adet != null ? ` · son turda ${n(bu.son_tur_adet)} e-posta` : ""),
        on: !!bu.is_enabled, last: bu.son_tur_at ? onceMetni(bu.son_tur_at) : "Hiç çalışmadı", runs: n(bu.son_tur_adet), kind: "bulten" },
      ss && { id: "bildirim", name: "Bildirim dağıtımı", desc: "Haber ve takip bildirimlerini cihazlara iletir", on: ss.push_acik !== false, last: "Sürekli", runs: "—", kind: "push" },
      dp && { id: "depo", name: "Depo temizliği", desc: `Kaldırılan dosyaları R2'den siler · ${n(dp.bekliyor)} bekliyor, ${n(dp.basarisiz)} başarısız`,
        on: true, last: dp.en_eski ? "Kuyrukta en eski " + onceMetni(dp.en_eski) : "Kuyruk boş", runs: n(dp.silindi), kind: "depo", sabit: true },
    ].filter(Boolean);
    return { ata: { bots } };
  },
});

koleksiyonEkle("bots", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!!o.on === !!s.on) continue;
      if (s.id === "haber") await rpc(b.sb, "admin_update_bot", { p_patch: { is_enabled: !!s.on } });
      else if (s.id === "ai") await rpc(b.sb, "admin_update_ai", { p_patch: { is_enabled: !!s.on } });
      else if (s.id === "bulten") await rpc(b.sb, "admin_bulten_ayar_kaydet", { p: { is_enabled: !!s.on } });
      else if (s.id === "bildirim") await rpc(b.sb, "admin_update_settings", { p_patch: { push_acik: !!s.on } });
      else throw new Error("Bu görev kapatılamaz.");
    }
    if (f.eklenen.length || f.silinen.length) throw new Error("Botlar sistemin sabit görevleridir; eklenmez ya da silinmez.");
  },
});
sayfaEkle(["bots"], ["botlar"]);
/* yama 313: Ayarlar › Altyapı › Arka plan görevleri kartı */
sayfaEkle(["settings"], ["botlar"]);

/* ── MOBİL UYGULAMA: ayarlar site_settings'te, istatistik admin_uygulama_istatistik ── */
const SURUM = /^\d+\.\d+(\.\d+)?$/;
/* yama 312: bakım tahmini dönüş — panel etiketi ↔ veritabanı kodu */
const DONUS_AD: Record<string, string> = { "15dk": "15 dk", "1saat": "1 saat", bugun: "Bugün içinde", yarin: "Yarın sabah" };
const AD_DONUS: Record<string, string> = Object.fromEntries(Object.entries(DONUS_AD).map(([k, v]) => [v, k]));
yukleyiciEkle("mobil", {
  taze: 30_000,
  async oku(b) {
    const [ss, kat, ist, magaza] = await Promise.all([
      b.sb.from("site_settings").select("app_name, app_tagline, app_icon_key, app_min_surum, app_bakim, app_bakim_mesaj, app_store_url, play_store_url, app_gallery_url, app_promo_enabled, app_promo_site_enabled, app_promo_title, app_promo_key, app_screenshots, app_stats, app_bakim_baslik, app_bakim_donus, app_duyuru, app_surum_notlari").maybeSingle(),
      b.sb.from("categories").select("id, uygulamada, sort_order").order("sort_order"),
      rpc<any>(b.sb, "admin_uygulama_istatistik", { p_gun: 30 }).catch(() => null),
      /* 50: mağaza verileri (App Store, Google Play) — bot yazar; ayar ve sır dönmez */
      rpc<any>(b.sb, "admin_magaza_durumu").catch(() => null),
    ]);
    if (ss.error) throw ss.error;
    const s = (ss.data ?? {}) as Record<string, any>, cdn = b.cdn.replace(/\/+$/, "");
    const adr = (k: any) => (k ? `${cdn}/${k}` : "");
    const surumler = ((ist?.surumler ?? []) as any[]);
    const enYeni = (pl: string) => surumler.filter((x) => x.platform === pl && SURUM.test(String(x.surum)))
      .map((x) => String(x.surum)).sort((x, y) => y.localeCompare(x, undefined, { numeric: true }))[0] ?? "";
    const shots = ((Array.isArray(s.app_screenshots) ? s.app_screenshots : []) as string[]);
    const mobile = {
      appIcon: adr(s.app_icon_key), appIconKey: s.app_icon_key ?? "",
      appMaint: !!s.app_bakim, appMaintNote: s.app_bakim_mesaj ?? "",
      /* yama 312: bakım başlığı ve tahmini dönüş, açılış duyurusu, sürüm notları (app_durum ile uygulamaya) */
      appMaintTitle: s.app_bakim_baslik ?? "", appMaintEta: DONUS_AD[String(s.app_bakim_donus ?? "")] ?? "",
      splash: s.app_duyuru ?? "", notes: s.app_surum_notlari ?? "",
      minVersion: s.app_min_surum ?? "", forceUpdate: !!s.app_min_surum,
      tabs: ((kat.data ?? []) as any[]).filter((k) => k.uygulamada !== false).map((k) => String(k.id)),
      iosVersion: enYeni("ios"), androidVersion: enYeni("android"),
      appStore: s.app_store_url ?? "", playStore: s.play_store_url ?? "",
      promo: {
        reels: !!s.app_promo_enabled, site: !!s.app_promo_site_enabled, title: s.app_promo_title ?? "", name: s.app_name ?? "", desc: s.app_tagline ?? "",
        art: adr(s.app_promo_key), artKey: s.app_promo_key ?? "", shots: shots.map(adr), shotKeys: shots,
        stats: Array.isArray(s.app_stats) && s.app_stats.length > 0, statRows: Array.isArray(s.app_stats) ? s.app_stats : [],
        badges: true, links: { ios: s.app_store_url ?? "", android: s.play_store_url ?? "", huawei: s.app_gallery_url ?? "" },
      },
    };
    return { ata: { mobile, mobilIst: ist ?? null, magaza: magaza ?? null } };
  },
});

koleksiyonEkle("mobile", {
  async yaz(b, once, sonra) {
    const o = (once ?? {}) as Record<string, any>, s = (sonra ?? {}) as Record<string, any>;
    const p: Record<string, unknown> = {};
    if ((o.appIconKey ?? "") !== (s.appIconKey ?? "")) p.app_icon_key = s.appIconKey || null;
    if (!!o.appMaint !== !!s.appMaint) p.app_bakim = !!s.appMaint;
    if ((o.appMaintNote ?? "") !== (s.appMaintNote ?? "")) p.app_bakim_mesaj = String(s.appMaintNote ?? "").slice(0, 160) || null;
    if ((o.appMaintTitle ?? "") !== (s.appMaintTitle ?? "")) p.app_bakim_baslik = String(s.appMaintTitle ?? "").trim().slice(0, 60) || null;
    if ((o.appMaintEta ?? "") !== (s.appMaintEta ?? "")) p.app_bakim_donus = AD_DONUS[String(s.appMaintEta ?? "")] ?? null;
    if ((o.splash ?? "") !== (s.splash ?? "")) p.app_duyuru = String(s.splash ?? "").trim().slice(0, 90) || null;
    if ((o.notes ?? "") !== (s.notes ?? "")) p.app_surum_notlari = String(s.notes ?? "").slice(0, 1200) || null;
    const mv = String(s.minVersion ?? "").trim();
    const yeniMin = s.forceUpdate && SURUM.test(mv) ? mv : null;
    const eskiMin = o.forceUpdate && SURUM.test(String(o.minVersion ?? "").trim()) ? String(o.minVersion).trim() : null;
    if (yeniMin !== eskiMin) p.app_min_surum = yeniMin;
    const op = (o.promo ?? {}) as Record<string, any>, sp = (s.promo ?? {}) as Record<string, any>;
    if (!!op.reels !== !!sp.reels) p.app_promo_enabled = !!sp.reels;
    if (!!op.site !== !!sp.site) p.app_promo_site_enabled = !!sp.site;
    if ((op.title ?? "") !== (sp.title ?? "")) p.app_promo_title = sp.title || null;
    if ((op.name ?? "") !== (sp.name ?? "")) p.app_name = sp.name || null;
    if ((op.desc ?? "") !== (sp.desc ?? "")) p.app_tagline = sp.desc || null;
    if ((op.artKey ?? "") !== (sp.artKey ?? "")) p.app_promo_key = sp.artKey || null;
    if (JSON.stringify(op.shotKeys ?? []) !== JSON.stringify(sp.shotKeys ?? [])) p.app_screenshots = (sp.shotKeys ?? []).slice(0, 4);
    const ol = (op.links ?? {}) as Record<string, string>, sl = (sp.links ?? {}) as Record<string, string>;
    const url = (v: string) => { const t = String(v ?? "").trim(); return t ? (/^https?:\/\//i.test(t) ? t : "https://" + t) : null; };
    if ((ol.ios ?? "") !== (sl.ios ?? "")) p.app_store_url = url(sl.ios);
    if ((ol.android ?? "") !== (sl.android ?? "")) p.play_store_url = url(sl.android);
    if ((ol.huawei ?? "") !== (sl.huawei ?? "")) p.app_gallery_url = url(sl.huawei);
    if (Object.keys(p).length) await rpc(b.sb, "admin_update_settings", { p_patch: p });
    /* 52: simge değişince ayarlar yeniden okunur (bildirim önizlemeleri yeni simgeyi hemen gösterir) */
    const simgeDegisti = "app_icon_key" in p;
    /* uygulama sekmeleri = kategorilerin "uygulamada" bayrağı (YAMA 309) */
    const eskiT = new Set<string>((o.tabs ?? []) as string[]), yeniT = new Set<string>((s.tabs ?? []) as string[]);
    for (const id of new Set([...eskiT, ...yeniT])) {
      if (eskiT.has(id) !== yeniT.has(id) && kimlikMi(id)) await rpc(b.sb, "admin_kategori_ek", { p_id: id, p: { uygulamada: yeniT.has(id) } });
    }
    return simgeDegisti ? { yenile: true } : undefined;
  },
});
sayfaEkle(["mobile"], ["temel", "mobil"]);

/* ── PROFİL (kişinin kendi hesabı) ─────────────────────────────────── */
yukleyiciEkle("profilim", {
  taze: 20_000,
  async oku(b) {
    const ben = b.ben;
    const [pr, au, mf, ps, tam] = await Promise.all([
      b.sb.from("my_profile").select("display_name, first_name, last_name, username, email, avatar_key, cover_key, email_verified_at").maybeSingle(),
      b.sb.auth.getUser().then((r) => r.data.user, () => null),
      b.sb.auth.mfa.listFactors().then((r) => r.data, () => null),
      /* 66: oturumlar profildeki tipli bileşende (profil_oturumlarim: kimlik servisinin gerçek oturumları) */
      rpc<string | null>(b.sb, "profil_sifre_son").catch(() => null),
      izin(ben, "kullanici.gor") ? rpc<any>(b.sb, "admin_user_full", { p_id: ben.id }).catch(() => null) : Promise.resolve(null),
    ]);
    const p: Record<string, any> = { ...((pr.data ?? {}) as Record<string, any>), title: (tam as any)?.title ?? "" };
    const totp = ((mf as any)?.totp ?? []).find((f: any) => f.status === "verified") ?? null;
    const ad = String(p.display_name ?? "").trim() || [p.first_name, p.last_name].filter(Boolean).join(" ") || ben.ad || "";
    const profile = {
      name: ad, firstName: p.first_name ?? "", lastName: p.last_name ?? "", username: p.username ?? "",
      email: (au as any)?.email ?? p.email ?? "", emailVerified: !!p.email_verified_at, title: p.title ?? "", phone: "",
      avatar: p.avatar_key ? `${b.cdn.replace(/\/+$/, "")}/${p.avatar_key}` : "", avatarKey: p.avatar_key ?? "",
      /* 53: profil kapağı (kişinin kendi klasöründe) */
      cover: p.cover_key ? `${b.cdn.replace(/\/+$/, "")}/${p.cover_key}` : "", coverKey: p.cover_key ?? "",
      totp: !!totp, twofa: !!totp, factorId: totp?.id ?? null,
    };
    return { ata: { profile, profilSifreSon: ps ?? null } };
  },
});

koleksiyonEkle("profile", {
  async yaz(b, once, sonra) {
    const o = (once ?? {}) as Record<string, any>, s = (sonra ?? {}) as Record<string, any>;
    if ((o.name ?? "") !== (s.name ?? "")) {
      const parca = String(s.name ?? "").trim().split(/\s+/);
      const soyad = parca.length > 1 ? parca.pop()! : "";
      await rpc(b.sb, "update_my_profile", { p_first_name: parca.join(" "), p_last_name: soyad, p_city_slug: null, p_bio: null });
    }
    if ((o.username ?? "") !== (s.username ?? "")) await rpc(b.sb, "change_username", { p_username: String(s.username ?? "").trim().replace(/^@/, "").toLowerCase() });
    if ((o.title ?? "") !== (s.title ?? "")) {
      if (!izin(b.ben, "kullanici.yonet")) throw new Error("Unvanı yönetici değiştirir.");
      await rpc(b.sb, "admin_user_update", { p: { id: b.ben.id, title: String(s.title ?? "").trim() } });
    }
    if ((o.avatarKey ?? "") !== (s.avatarKey ?? "")) await rpc(b.sb, "profil_gorsel_ayarla", { p_tur: "avatar", p_key: s.avatarKey || null });
    if ((o.coverKey ?? "") !== (s.coverKey ?? "")) await rpc(b.sb, "profil_gorsel_ayarla", { p_tur: "kapak", p_key: s.coverKey || null });
    if ((o.phone ?? "") !== (s.phone ?? "")) throw new Error("Telefon numarası profilde tutulmuyor.");
  },
});
sayfaEkle(["profile"], ["profilim"]);
/* 66: Profil › Görünüm — veri bileşenin kendisinde (panel_gorunum_getir) */
sayfaEkle(["appearance"], []);

/* ── ENGELLEMELER: IP engelleri (ip_bans) + kapalı hesaplar ve yorum yasakları ── */
export function engelSatirlari(ipler: any[], kul: any[], epostalar: any[] = []) {
  const sure = (b: any) => b.kalici ? "Kalıcı" : b.suresi_doldu ? "Süresi doldu" : b.expires_at ? "Bitiş " + new Date(b.expires_at).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Kalıcı";
  const ip = ipler.map((b) => ({
    id: "ip:" + b.id, dbId: String(b.id), kind: "IP", value: b.ip ?? b.ip_hint ?? "—", note: b.not_ ?? "", reason: b.reason ?? "",
    by: b.banned_by_name ?? "—", time: tarihKisa(b.created_at), dur: sure(b), scope: "Tüm site", hits: null, vpc: b.vpc_durum ?? null,
    /* 66: Erişim › Engeller süre seçimi (24h | 7d | kalıcı) */
    sure: b.kalici || !b.expires_at ? "kalici" : (b.vpc_sure ?? null),
    durKisa: b.kalici || !b.expires_at ? "Kalıcı" : b.suresi_doldu ? "Doldu" : new Date(b.expires_at).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
    durAlt: b.kalici || !b.expires_at ? "" : "Saat " + new Date(b.expires_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) + " · ",
  }));
  const ku = kul.map((u) => ({
    id: "u:" + u.id, dbId: String(u.id), kind: "Kullanıcı", value: u.eposta || u.ad, note: u.ad ?? "", userName: u.ad ?? "",
    reason: u.hesap_kapali ? "Hesap kapalı" : (u.yasak_sebep || "Yorum yasağı"), by: "—", time: "",
    dur: u.hesap_kapali ? "Kalıcı" : u.yasak_bitis ? "Bitiş " + new Date(u.yasak_bitis).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "—",
    scope: u.hesap_kapali ? "Giriş ve üyelik" : "Yorumlar", closed: !!u.hesap_kapali, muted: !!u.yorum_yasakli, hits: null,
    durKisa: u.hesap_kapali ? "Kalıcı" : u.yasak_bitis ? new Date(u.yasak_bitis).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "—", durAlt: "",
  }));
  /* yama 312: e-posta adresi ve alan adı engelleri (kayıt, giriş, bülten) */
  const ep = epostalar.map((e) => ({
    id: "e:" + e.id, dbId: String(e.id), kind: e.tur === "alan" ? "E-posta alan adı" : "E-posta",
    value: e.tur === "alan" ? "@" + e.deger : e.deger, note: e.tur === "alan" ? "Alt alan adları dahil" : "",
    reason: e.sebep ?? "", by: e.olusturan_ad ?? "—", time: tarihKisa(e.olusturma), eposta: true, expired: !!e.suresi_doldu,
    dur: e.kalici ? "Kalıcı" : e.suresi_doldu ? "Süresi doldu" : "Bitiş " + new Date(e.bitis).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    scope: "Giriş ve üyelik", hits: null,
    durKisa: e.kalici ? "Kalıcı" : e.suresi_doldu ? "Doldu" : new Date(e.bitis).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
    durAlt: e.kalici || e.suresi_doldu ? "" : "Saat " + new Date(e.bitis).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) + " · ",
  }));
  return [...ip, ...ku, ...ep];
}

yukleyiciEkle("engeller", {
  taze: 15_000,
  async oku(b) {
    const [ipler, kul, ep] = await Promise.all([
      rpc<any[]>(b.sb, "admin_ip_liste", { p_ara: null, p_limit: 300 }).catch(() => []),
      rpc<any>(b.sb, "admin_engelli_kullanicilar", { p_ara: null, p_tur: "hepsi", p_limit: 300 }).catch(() => null),
      rpc<any[]>(b.sb, "admin_eposta_engelleri", { p_ara: null, p_limit: 300 }).catch(() => []),
    ]);
    return { ata: { blocks: engelSatirlari((ipler ?? []) as any[], (kul?.kullanicilar ?? []) as any[], (ep ?? []) as any[]) } };
  },
});

/** Engel kaldır (açık istekle) */
export async function engelKaldir(b: Pick<Baglam, "sb">, e: any) {
  if (e.kind === "IP") return rpc(b.sb, "admin_ip_kaldir", { p_id: e.dbId });
  if (e.eposta) return rpc(b.sb, "admin_eposta_engel_kaldir", { p_id: e.dbId });
  if (e.kind === "Kullanıcı") {
    if (e.closed) await rpc(b.sb, "admin_set_active", { p_user_id: e.dbId, p_active: true });
    if (e.muted) await rpc(b.sb, "admin_yorum_yasagi_kaldir", { p_user: e.dbId });
    return true;
  }
  throw new Error("Bu engel türü kaldırılamaz.");
}

/** Engel ekle (akıştan): IP tek adres; kullanıcı e-postayla bulunur */
export async function engelEkle(b: Pick<Baglam, "sb" | "cdn">, v: { kind: string; value: string; dur: string; scope: string; reason?: string }) {
  const deger = String(v.value ?? "").trim();
  if (v.kind === "IP") {
    if (deger.includes("/")) throw new Error("Aralık (CIDR) engeli desteklenmiyor; tek bir IP adresi yaz.");
    const sure = v.dur === "24 saat" ? "24h" : v.dur === "7 gün" ? "7d" : v.dur === "Kalıcı" ? "" : null;
    if (sure === null) throw new Error("IP engeli 24 saat, 7 gün ya da kalıcı olabilir.");
    return rpc(b.sb, "admin_ip_yasakla", { p_ip: deger, p_sebep: v.reason || null, p_sure: sure, p_not: null });
  }
  if (v.kind === "Kullanıcı") {
    const r = await rpc<any>(b.sb, "admin_kullanici_liste", { p: { q: deger.replace(/^@/, ""), boyut: 10 } });
    const u = ((r?.satirlar ?? []) as any[]).find((x) => String(x.email ?? "").toLowerCase() === deger.toLowerCase() || String(x.username ?? "").toLowerCase() === deger.replace(/^@/, "").toLowerCase());
    if (!u) throw new Error("Bu e-posta ya da kullanıcı adıyla hesap bulunamadı.");
    if (v.scope === "Giriş ve üyelik") {
      if (v.dur !== "Kalıcı") throw new Error("Hesap kapatma süresizdir; süreli engel için kapsamı Yorumlar yap.");
      return rpc(b.sb, "admin_set_active", { p_user_id: u.id, p_active: false });
    }
    if (v.scope !== "Yorumlar") throw new Error("Hesap engeli için kapsam Giriş ve üyelik ya da Yorumlar olmalı.");
    const gun = v.dur === "24 saat" ? 1 : v.dur === "7 gün" ? 7 : v.dur === "30 gün" ? 30 : 3650;
    return rpc(b.sb, "admin_yorum_yasagi_koy", { p_user: u.id, p_gun: gun, p_sebep: v.reason || null });
  }
  /* yama 312: e-posta alan adı (ya da tek adres) — kayıt, giriş ve bülten kapanır */
  if (v.kind === "E-posta alan adı" || v.kind === "E-posta") {
    if (v.scope !== "Giriş ve üyelik") throw new Error("E-posta engeli kayıt ve girişi kapatır; kapsamı Giriş ve üyelik yap.");
    const gun = v.dur === "24 saat" ? 1 : v.dur === "7 gün" ? 7 : v.dur === "30 gün" ? 30 : null;
    return rpc(b.sb, "admin_eposta_engelle", { p_deger: deger, p_sebep: v.reason || null, p_gun: gun });
  }
  throw new Error(v.kind + " engeli bu sürümde yok; IP, kullanıcı ya da e-posta alan adı engelle.");
}

/* ── YORUM GÜVENLİĞİ (yorum_guvenlik + comment_filter_terms) ─────── */
export const DUZEY_AD: Record<string, string> = { kapali: "Hafif", onerilen: "Dengeli", siki: "Sıkı", ozel: "Özel" };
export const AD_DUZEY: Record<string, string> = { "Hafif": "kapali", "Dengeli": "onerilen", "Sıkı": "siki" };
const BAG: Record<string, string> = { izin: "İzin ver", onay: "Onaya düşür", engelle: "Engelle" };
const KEL: Record<string, string> = { yildiz: "Yıldızla gizle", onay: "Onaya düşür", reddet: "Reddet" };

yukleyiciEkle("yorumGuvenlik", {
  taze: 15_000,
  async oku(b) {
    const [g, t, sr] = await Promise.all([
      rpc<any>(b.sb, "admin_yorum_guvenlik"),
      rpc<any[]>(b.sb, "admin_filtre_liste").catch(() => []),
      rpc<any>(b.sb, "admin_yorum_guvenlik_seri").catch(() => null),
    ]);
    const a = (g?.ayar ?? {}) as Record<string, any>, oz = (g?.ozet ?? {}) as Record<string, any>;
    const cguard = {
      level: DUZEY_AD[a.duzey] ?? "Özel", gap: Number(a.bekleme_sn ?? 0), perHour: Number(a.saatlik_sinir ?? 0), perDay: Number(a.gunluk_sinir ?? 0),
      newWait: Number(a.yeni_uye_saat ?? 0), captcha: "Kapalı", links: BAG[a.baglanti_karari] ?? "İzin ver", maxLinks: Number(a.en_fazla_baglanti ?? 0),
      minLen: Number(a.en_kisa ?? 0), maxLen: Number(a.en_uzun ?? 0), reportHide: Number(a.sikayet_gizle ?? 0), strikes: Number(a.ihlal_sustur ?? 0),
      muteDays: Number(a.sustur_gun ?? 7), trustAfter: Number(a.guvenilir_esik ?? 0) || 5, trustOn: Number(a.guvenilir_esik ?? 0) > 0,
      wordAction: KEL[a.kelime_karari] ?? "Onaya düşür", wordMode: "Tam kelime", filterOn: !!a.suzgec_acik,
      caps: !!a.buyuk_harf, repeat: !!a.uzatma_kisalt, emojiOnly: !!a.emoji_engelle, dupe: !!a.tekrar_engelle, honeypot: a.tuzak_alan !== false,
      words: ((t ?? []) as any[]).filter((x) => x.aktif !== false).map((x) => ({ id: String(x.id), w: x.term, hits: 0, kat: x.kategori, eslesme: x.eslesme })),
      muted: ((g?.susturulanlar ?? []) as any[]).map((m) => ({ id: String(m.id), name: m.ad, email: "", reason: m.sebep || "Susturuldu",
        left: m.bitis ? "Bitiş " + new Date(m.bitis).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "" })),
      stats: { blocked: Number(oz.reddedilen_7g ?? 0), held: Number(oz.incelemede_7g ?? 0), days: ((sr?.gunluk ?? []) as any[]).map((x) => Number(x.n ?? 0)) },
    };
    return { ata: { cguard } };
  },
});
sayfaEkle(["blocks"], ["engeller"]);
sayfaEkle(["commentGuard"], ["yorumGuvenlik"]);

koleksiyonEkle("cguard", {
  async yaz(b, once, sonra) {
    const o = (once ?? {}) as Record<string, any>, s = (sonra ?? {}) as Record<string, any>;
    const tersBag: Record<string, string> = { "İzin ver": "izin", "Onaya düşür": "onay", "Engelle": "engelle" };
    const tersKel: Record<string, string> = { "Yıldızla gizle": "yildiz", "Onaya düşür": "onay", "Reddet": "reddet" };
    let yenile = false;
    if (o.level !== s.level && AD_DUZEY[s.level]) {
      await rpc(b.sb, "admin_yorum_guvenlik_duzey", { p_duzey: AD_DUZEY[s.level] });
      yenile = true;
    } else {
      const K: Record<string, [string, (v: any) => any]> = {
        gap: ["bekleme_sn", Number], perHour: ["saatlik_sinir", Number], perDay: ["gunluk_sinir", Number], newWait: ["yeni_uye_saat", Number],
        maxLinks: ["en_fazla_baglanti", Number], minLen: ["en_kisa", Number], maxLen: ["en_uzun", Number], reportHide: ["sikayet_gizle", Number],
        strikes: ["ihlal_sustur", Number], muteDays: ["sustur_gun", Number], caps: ["buyuk_harf", Boolean], repeat: ["uzatma_kisalt", Boolean],
        emojiOnly: ["emoji_engelle", Boolean], dupe: ["tekrar_engelle", Boolean], filterOn: ["suzgec_acik", Boolean],
        /* yama 312: gizli tuzak alanı gerçek (sitenin yorum ucu dolu gelen alanı düşürüyor) */
        honeypot: ["tuzak_alan", Boolean],
        links: ["baglanti_karari", (v) => tersBag[v] ?? "izin"], wordAction: ["kelime_karari", (v) => tersKel[v] ?? "onay"],
      };
      const p: Record<string, unknown> = {};
      for (const [k, [sutun, cevir]] of Object.entries(K)) if (JSON.stringify(o[k]) !== JSON.stringify(s[k])) p[sutun] = cevir(s[k]);
      if (o.trustOn !== s.trustOn || (s.trustOn && o.trustAfter !== s.trustAfter)) p.guvenilir_esik = s.trustOn ? Number(s.trustAfter || 5) : 0;
      if (Object.keys(p).length) await rpc(b.sb, "admin_yorum_guvenlik_kaydet", { p });
    }
    /* yasaklı kelimeler */
    const eskiW = new Map<string, any>(((o.words ?? []) as any[]).map((x) => [x.id, x])), yeniW = new Map<string, any>(((s.words ?? []) as any[]).map((x) => [x.id, x]));
    for (const [id, w] of yeniW) if (!eskiW.has(id)) { await rpc(b.sb, "admin_filtre_ekle", { p_term: w.w, p_kategori: "diger", p_eslesme: s.wordMode === "İçinde geçen" ? "parca" : "sozcuk", p_not: null }); yenile = true; }
    for (const [id] of eskiW) if (!yeniW.has(id) && kimlikMi(id)) await rpc(b.sb, "admin_filtre_sil", { p_id: id });
    /* susturulanlar */
    const eskiM = new Set<string>(((o.muted ?? []) as any[]).map((x) => x.id)), yeniM = ((s.muted ?? []) as any[]);
    for (const m of yeniM) if (!eskiM.has(m.id) && kimlikMi(m.id)) { await rpc(b.sb, "admin_yorum_yasagi_koy", { p_user: m.id, p_gun: Number(s.muteDays) > 0 ? Number(s.muteDays) : 3650, p_sebep: m.reason || "Elle susturuldu" }); yenile = true; }
    for (const id of eskiM) if (!yeniM.some((m) => m.id === id) && kimlikMi(id)) await rpc(b.sb, "admin_yorum_yasagi_kaldir", { p_user: id });
    return yenile ? { yenile: true } : undefined;
  },
});
