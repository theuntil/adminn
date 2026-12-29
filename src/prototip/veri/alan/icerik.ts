"use client";
/**
 * İÇERİK (prototip AdminContent): vitrin, kategoriler, yorumlar, şikâyetler,
 * medya kütüphanesi. Yükleyiciler prototip biçiminde veri üretir; değişiklikler
 * koleksiyon yazıcılarıyla (fark → RPC) ya da bileşendeki doğrudan çağrılarla
 * sunucuya gider.
 */
import { esit, fark, hataMetni, medyaAdres, renkSec, rpc, tarihKisa, uaOzet, zamanKisa, type Baglam, izin, type Ben } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";
import { haberSatiri, haberleriGetir } from "./haber";

/* ── VİTRİN ─────────────────────────────────────────────────────────── */
yukleyiciEkle("vitrin", {
  taze: 15_000,
  async oku(b) {
    const [pin, son] = await Promise.all([
      rpc<Array<{ id: string; sira: number; bitis: string | null }>>(b.sb, "admin_sabit_liste"),
      haberleriGetir(b, "yayinda", "", 0, 100),
    ]);
    const sirali = (pin ?? []).slice().sort((x, y) => Number(x.sira) - Number(y.sira));
    const map = new Map(son.satirlar.map((x) => [x.id, x]));
    const eksik = sirali.filter((p) => !map.has(p.id));
    const ek = await Promise.all(eksik.map((p) => rpc(b.sb, "admin_panel_haberler", { p: { q: p.id, limit: 1 } })
      .then((v) => (v?.satirlar ?? [])[0]).catch(() => null)));
    for (const r of ek) if (r) map.set(String(r.id), haberSatiri(r, b));
    const onde = sirali.map((p) => map.get(p.id)).filter(Boolean).map((x) => ({ ...x!, showcase: true }));
    const geri = [...map.values()].filter((x) => !sirali.some((p) => p.id === x.id));
    return { ata: { news: [...onde, ...geri] } };
  },
});

/** Vitrin: ekle/çıkar/süre (sunucu en çok 15 haber kuralını uygular) */
export async function vitrinAyarla(sb: Baglam["sb"], id: string, acik: boolean, bitis: string | null, sira?: number) {
  let s: number | null = null;
  if (acik) {
    if (sira) s = sira;
    else {
      const liste = (await rpc<Array<{ id: string; sira: number }>>(sb, "admin_sabit_liste")) ?? [];
      const var_ = liste.find((x) => x.id === id);
      s = var_ ? Number(var_.sira) : (liste.length ? Math.max(...liste.map((x) => Number(x.sira) || 0)) + 1 : 1);
    }
  }
  await rpc(sb, "admin_sabit_ayarla", { p_id: id, p_sira: s, p_bitis: acik && bitis ? new Date(bitis).toISOString() : null });
}

/** Vitrin sırası: verilen sırayla 1..n */
export async function vitrinSirala(sb: Baglam["sb"], ogeler: Array<{ id: string; scMode?: string; showcaseUntil?: string }>) {
  for (let i = 0; i < ogeler.length; i++) {
    const o = ogeler[i];
    await rpc(sb, "admin_sabit_ayarla", {
      p_id: o.id, p_sira: i + 1,
      p_bitis: o.scMode === "date" && o.showcaseUntil ? new Date(o.showcaseUntil).toISOString() : null,
    });
  }
}

/* ── KATEGORİLER ───────────────────────────────────────────────────── */
yukleyiciEkle("konular", {
  taze: 15_000,
  anahtar: (b) => String(b.rota.id ?? ""),
  async oku(b) {
    const id = b.rota.id;
    const out: Record<string, unknown> = { news: [] };
    if (id && id !== "new") {
      const ist = await rpc(b.sb, "admin_kategori_istatistik", { p_id: id }).catch(() => null);
      out.konuIst = { ...(b.db.konuIst ?? {}), [id]: ist };
    }
    return { ata: out };
  },
});

const kimlikMi = (x: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);

/** prototip kategori alanı → admin_category_upsert alanı */
function kategoriYama(o: any, s: any): Record<string, unknown> {
  const p: Record<string, unknown> = {};
  if (!o || o.name !== s.name) p.name = s.name;
  if (!o || o.slug !== s.slug) p.slug = s.slug;
  if (!o || o.desc !== s.desc) p.description = s.desc ?? "";
  if (!o || o.color !== s.color) p.color = s.color;
  if (!o || o.inMenu !== s.inMenu) p.show_in_menu = s.inMenu !== false;
  if (!o || o.home !== s.home) p.show_in_home = !!s.home;
  if (!o || o.seoTitle !== s.seoTitle) p.seo_title = s.seoTitle ?? "";
  if (!o || o.seoDesc !== s.seoDesc) p.seo_description = s.seoDesc ?? "";
  if (!o || o.active !== s.active) p.is_active = s.active !== false;
  return p;
}

koleksiyonEkle("topics", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    let yenidenYukle = false;
    for (const s of f.eklenen as any[]) {
      const p = { ...kategoriYama(null, s), sort_order: (sonra ?? []).filter((x: any) => (x.parent || "") === (s.parent || "")).length };
      const r = await rpc<any>(b.sb, "admin_category_upsert", { p });
      const yeniId = String(r?.id ?? "");
      if (yeniId && (s.parent || s.app === false || s.push === false || s.rss === false || s.comments === false)) {
        await rpc(b.sb, "admin_kategori_ek", { p_id: yeniId, p: { ust: s.parent || null, uygulamada: s.app !== false,
          /* yama 312 */ bildirim: s.push !== false, rss: s.rss !== false, yorum: s.comments !== false } });
      }
      if (yeniId && s.coverKey) await rpc(b.sb, "admin_category_cover_set", { p_id: yeniId, p_key: s.coverKey });
      yenidenYukle = true;
    }
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      const p = kategoriYama(o, s);
      if (Object.keys(p).length) await rpc(b.sb, "admin_category_upsert", { p: { id: s.id, ...p } });
      const ek: Record<string, unknown> = {};
      if ((o?.parent || "") !== (s.parent || "")) ek.ust = s.parent || null;
      if (!!o?.app !== !!s.app) ek.uygulamada = !!s.app;
      /* yama 312: bildirim konusu, RSS, yorum varsayılanı */
      if ((o?.push !== false) !== (s.push !== false)) ek.bildirim = s.push !== false;
      if ((o?.rss !== false) !== (s.rss !== false)) ek.rss = s.rss !== false;
      if ((o?.comments !== false) !== (s.comments !== false)) ek.yorum = s.comments !== false;
      if (Object.keys(ek).length) await rpc(b.sb, "admin_kategori_ek", { p_id: s.id, p: ek });
      if ((o?.coverKey || "") !== (s.coverKey || "")) await rpc(b.sb, "admin_category_cover_set", { p_id: s.id, p_key: s.coverKey || null });
    }
    for (const s of f.silinen as any[]) {
      if (kimlikMi(s.id)) await rpc(b.sb, "admin_category_delete", { p_id: s.id });
    }
    /* sıra: kardeşler arasında dizideki yer (yalnız yer değiştiyse) */
    const sira = (dizi: any[]) => new Map(dizi.map((x) => [x.id, dizi.filter((y) => (y.parent || "") === (x.parent || "")).indexOf(x)]));
    const s0 = sira(once ?? []), s1 = sira(sonra ?? []);
    for (const x of (sonra ?? []) as any[]) {
      if (kimlikMi(x.id) && s0.has(x.id) && s0.get(x.id) !== s1.get(x.id)) {
        await rpc(b.sb, "admin_category_upsert", { p: { id: x.id, sort_order: (s1.get(x.id) ?? 0) + 1 } });
      }
    }
    /* yeni kategori sunucu kimliği alır: ekran sunucudan yeniden okunur */
    return yenidenYukle ? { yenile: true } : undefined;
  },
});

/* ── YORUMLAR ──────────────────────────────────────────────────────── */
export const YORUM_DURUM: Record<string, string> = { approved: "Onaylı", pending: "Bekliyor", spam: "Spam", rejected: "Gizli", deleted: "Gizli" };
export const DURUM_YORUM: Record<string, string> = { "Onaylı": "approved", "Bekliyor": "pending", "Spam": "spam", "Gizli": "rejected" };

function yorumSatiri(r: any) {
  return {
    id: String(r.id), user: r.user_id ?? "", news: String(r.haber_id ?? ""), text: String(r.body ?? ""),
    status: YORUM_DURUM[r.status] ?? "Bekliyor", time: zamanKisa(r.created_at).replace(/^Şimdi$/, "1 dk"),
    likes: Number(r.begeni ?? 0), reports: Number(r.report_count ?? 0), parent: r.parent_id ?? "",
    pinned: false, note: "", replies: [], hist: [], guest: !!r.misafir,
    __ad: r.yazar ?? "Okur", __kul: r.yazar_username ?? "",
  };
}
function kisiSatiri(id: string, ad: string, kul?: string) {
  return { id, name: ad || "Okur", email: "", username: kul ?? "", color: renkSec(kul || id), status: "Aktif", mutedUntil: "", verified: false, joined: "", city: "" };
}

/* GERÇEK: yazar yalnız KENDİ haberlerine gelen yorumları görür (yazar_yorum_liste); satırlar
   yönetici listesinin biçimine çevrilir. Sayaç ve yasaklı ifade listesi yalnız yönetici içindir. */
function yazarSatiri(r: any) {
  return {
    id: r.id, user_id: r.yazan?.id ?? null, haber_id: r.haber?.id ?? null, body: r.body, status: r.status,
    created_at: r.created_at, begeni: 0, report_count: r.report_count ?? 0, parent_id: r.parent_id ?? null,
    misafir: !r.yazan?.id, yazar: r.yazan?.ad ?? "Okur", yazar_username: r.yazan?.username ?? "", haber_baslik: r.haber?.title ?? "",
  };
}

export async function yorumlariGetir(b: Pick<Baglam, "sb"> & { ben?: Pick<Ben, "izinler"> | null }, q = "", limit = 100) {
  /* yama 315: tam yorum yönetimi yoksa yalnız kendi haberlerinin yorumları (yazar yolu) */
  const yazar = !izin(b.ben, "yorum.yonet");
  const [v, sayi, kelime] = await Promise.all([
    yazar ? rpc(b.sb, "yazar_yorum_liste", { p: { limit, q: q || null } })
      : rpc(b.sb, "admin_yorum_liste", { p: { limit, q: q || null } }),
    yazar ? Promise.resolve({}) : rpc(b.sb, "admin_yorum_sayaclari").catch(() => ({})),
    yazar ? Promise.resolve({ data: [] as any[] }) : b.sb.from("comment_filter_terms").select("term").eq("aktif", true).limit(500),
  ]);
  const satir = ((v?.satirlar ?? []) as any[]).map((r) => (yazar ? yazarSatiri(r) : r));
  const comments = satir.map(yorumSatiri);
  const users = new Map<string, any>();
  const news = new Map<string, any>();
  for (const r of satir) {
    if (r.user_id) users.set(r.user_id, kisiSatiri(r.user_id, r.yazar, r.yazar_username));
    if (r.haber_id) news.set(String(r.haber_id), { id: String(r.haber_id), title: r.haber_baslik ?? "", topic: "", date: "", status: "Yayında" });
  }
  return { comments, users: [...users.values()], news: [...news.values()], sayi: sayi ?? {}, words: ((kelime.data ?? []) as any[]).map((x) => x.term) };
}

yukleyiciEkle("yorumlar", {
  taze: 15_000,
  anahtar: (b) => String(b.rota.id ?? ""),
  async oku(b) {
    const g = await yorumlariGetir(b);
    const out: Record<string, unknown> = { comments: g.comments, users: g.users, news: g.news, yorumSayac: g.sayi, yasakliKelime: g.words };
    const id = b.rota.id;
    if (id && b.rota.page === "comments" && izin(b.ben, "yorum.yonet")) {
      const d = await rpc<any>(b.sb, "admin_yorum", { p_id: id }).catch(() => null);
      if (d?.yorum) {
        const y = d.yorum, ok = d.okur ?? {};
        const tam = {
          ...yorumSatiri({ ...y, haber_id: d.haber?.id, user_id: ok.id, yazar: ok.display_name ?? y.guest_name, yazar_username: ok.username }),
          likes: Number(y.begeni ?? 0), pinned: !!y.sabit, note: d.not?.metin ?? "",
          /* YAMA 310: cihaz ve IP durumu (ham IP tutulmaz) */
          ipVar: typeof y.ip_var === "boolean" ? y.ip_var : undefined, ipEngelli: y.ip_engelli === true, cihaz: uaOzet(y.cihaz),
          replies: ((d.yanitlar ?? []) as any[]).map((x) => ({ id: String(x.id), by: x.yazan ?? "Editör", text: x.body, time: zamanKisa(x.created_at), rol: x.rol })),
          hist: ((d.gecmis ?? []) as any[]).map((x) => ({ t: (x.kisi ? x.kisi + " " : "") + (x.aciklama ?? x.olay ?? ""), time: zamanKisa(x.zaman) })),
        };
        const kisi = ok.id ? {
          ...kisiSatiri(ok.id, ok.display_name, ok.username), status: ok.is_active === false ? "Engelli" : "Aktif",
          mutedUntil: ok.yasak_bitis && new Date(ok.yasak_bitis).getTime() > Date.now() ? tarihKisa(ok.yasak_bitis) : "",
          joined: tarihKisa(ok.created_at),
        } : null;
        out.comments = [tam, ...g.comments.filter((c) => c.id !== tam.id)];
        if (kisi) out.users = [kisi, ...g.users.filter((u) => u.id !== kisi.id)];
        if (d.haber?.id) out.news = [{ id: String(d.haber.id), title: d.haber.title, topic: "", date: "", status: d.haber.status === "published" ? "Yayında" : "Taslak" }, ...g.news.filter((n) => n.id !== String(d.haber.id))];
        out.yorumSikayet = { [id]: d.sikayetler ?? [] };
      }
    }
    return { ata: out };
  },
});

koleksiyonEkle("comments", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    /* GERÇEK: yazar yalnız kendi haberindeki yorumu onaylar ya da reddeder (yazar_yorum_karar) ve yanıtlar;
       sabitleme, iç not ve silme yöneticinindir (sunucu da reddeder; ekran geri alınır) */
    if (!izin(b.ben, "yorum.yonet")) {
      for (const { once: o, sonra: s } of f.degisen as any[]) {
        if (o.status !== s.status) await rpc(b.sb, "yazar_yorum_karar", { p_comment_id: s.id, p_onay: s.status === "Onaylı" });
        const eskiY = (o.replies ?? []) as any[], yeniY = (s.replies ?? []) as any[];
        for (const r of yeniY) if (!r.id) await rpc(b.sb, "post_comment", { p_article_id: s.news, p_body: r.text, p_parent_id: s.id });
        if (!!o.pinned !== !!s.pinned || (o.note ?? "") !== (s.note ?? "") || eskiY.some((r: any) => r.id && !yeniY.some((x: any) => x.id === r.id))) {
          throw new Error("Bu işlem yönetici yetkisi ister");
        }
      }
      if ((f.silinen as any[]).length) throw new Error("Yorumu yalnız yönetici siler; reddetmeyi kullan");
      return;
    }
    /* durum: toplu uç (onayla/reddet), ayrıntı: tek tek */
    const onay: string[] = [], gizle: string[] = [];
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (o.status !== s.status) {
        if (s.status === "Onaylı") onay.push(s.id);
        else if (s.status === "Gizli") gizle.push(s.id);
        else await rpc(b.sb, "moderate_comment", { p_comment_id: s.id, p_status: DURUM_YORUM[s.status] ?? "pending" });
      }
      if (!!o.pinned !== !!s.pinned) await rpc(b.sb, "admin_yorum_sabitle", { p_id: s.id, p_sabit: !!s.pinned });
      if ((o.note ?? "") !== (s.note ?? "")) await rpc(b.sb, "admin_yorum_not", { p_id: s.id, p_metin: s.note ?? "" });
      const eskiY = (o.replies ?? []) as any[], yeniY = (s.replies ?? []) as any[];
      for (const r of yeniY) if (!r.id) await rpc(b.sb, "post_comment", { p_article_id: s.news, p_body: r.text, p_parent_id: s.id });
      for (const r of eskiY) if (r.id && !yeniY.some((x: any) => x.id === r.id)) await rpc(b.sb, "delete_article_comment", { p_comment_id: r.id });
    }
    if (onay.length) await rpc(b.sb, "admin_yorum_toplu", { p_ids: onay, p_islem: "onayla" });
    if (gizle.length) await rpc(b.sb, "admin_yorum_toplu", { p_ids: gizle, p_islem: "reddet" });
    const sil = (f.silinen as any[]).map((x) => x.id);
    if (sil.length) await rpc(b.sb, "admin_yorum_toplu", { p_ids: sil, p_islem: "sil" });
  },
});

/* ── ŞİKÂYETLER ────────────────────────────────────────────────────── */
export const SIKAYET_DURUM: Record<string, string> = { yeni: "Açık", inceleniyor: "İnceleniyor", kapatildi: "Çözüldü" };

export function sikayetSatiri(k: any) {
  return {
    id: String(k.id), kind: k.tur === "yorum" ? "Yorum" : "Haber",
    target: String(k.tur === "yorum" ? k.comment_id : k.article_id), reason: k.sebep ?? "", detail: k.aciklama ?? "",
    reporter: k.bildiren ?? "", reporterName: k.bildiren_ad ?? "", time: zamanKisa(k.created_at), status: SIKAYET_DURUM[k.durum] ?? "Açık",
    note: k.karar_notu ?? "", karar: k.karar ?? null, ip: k.bildiren_ip ?? "",
  };
}

yukleyiciEkle("sikayetler", {
  taze: 15_000,
  async oku(b) {
    const v = await rpc<any>(b.sb, "admin_sikayet_liste", { p: { limit: 200 } });
    const satir = (v?.satirlar ?? []) as any[];
    const complaints = satir.map(sikayetSatiri);
    const users = new Map<string, any>(), comments = new Map<string, any>(), news = new Map<string, any>();
    for (const k of satir) {
      if (k.bildiren) users.set(k.bildiren, { ...kisiSatiri(k.bildiren, k.bildiren_ad), email: k.bildiren_eposta ?? "" });
      if (k.yazan) users.set(k.yazan, { ...kisiSatiri(k.yazan, k.yazan_ad), email: k.yazan_eposta ?? "" });
      if (k.comment_id && !k.yorum_silindi) comments.set(k.comment_id, { id: String(k.comment_id), user: k.yazan ?? "", news: String(k.article_id ?? ""), text: k.yorum_metin ?? "", status: YORUM_DURUM[k.yorum_durum] ?? "Bekliyor", time: zamanKisa(k.yorum_tarih), likes: 0 });
      /* 74: haberin gerçek yazarı (kişi, her rol) kişiler arasına; ajans ve imza habere — ayrıntı kurum adına düşmez */
      if (k.haber_yazar) users.set(k.haber_yazar, { ...kisiSatiri(k.haber_yazar, k.haber_yazar_ad, k.haber_yazar_kullanici), email: k.haber_yazar_eposta ?? "", rol: k.haber_yazar_rol ?? "" });
      if (k.article_id) news.set(String(k.article_id), {
        id: String(k.article_id), title: k.haber_baslik ?? "", topic: k.haber_kategori ?? "", author: k.haber_yazar ?? "",
        authorName: k.haber_yazar_ad ?? "", authorRole: k.haber_yazar_rol ?? "",
        agencyName: k.haber_kaynak_ajans ? (k.haber_kaynak_ad ?? "") : "", agencyId: k.haber_kaynak_ajans ? (k.haber_kaynak ?? "") : "",
        byline: k.haber_imza ?? "", status: k.haber_durum === "published" ? "Yayında" : "Taslak", date: "",
      });
    }
    return { ata: { complaints, sikayetSayac: v?.sayilar ?? {}, users: [...users.values()], comments: [...comments.values()], news: [...news.values()] } };
  },
});

/* ── MEDYA KÜTÜPHANESİ ─────────────────────────────────────────────── */
yukleyiciEkle("medya", {
  taze: 20_000,
  async oku(b) {
    const { data, error } = await b.sb.from("library_media")
      .select("id,storage_key,file_name,mime_type,bytes,width,height,title,alt_text,created_at")
      .order("created_at", { ascending: false }).limit(300);
    if (error) throw error;
    const tur = (m: string) => (m?.startsWith("image/") ? "Görsel" : m?.startsWith("video/") ? "Video" : "Belge");
    const boyut = (n: number) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
    const kutuphane = ((data ?? []) as any[]).map((m) => ({
      id: String(m.id), name: m.file_name ?? String(m.storage_key ?? "").split("/").pop(), kind: tur(m.mime_type),
      size: boyut(Number(m.bytes ?? 0)), c: renkSec(m.id), dim: m.width && m.height ? `${m.width}×${m.height}` : "—",
      url: medyaAdres(b.cdn, m.storage_key), key: m.storage_key, mime: m.mime_type, created: tarihKisa(m.created_at),
    }));
    return { ata: { kutuphane } };
  },
});

/* 74: Vitrin sayfası tipli bileşen (VitrinSayfasi) — kendi uçlarından okur; prototipin haber listesi yüklenmez */
sayfaEkle(["showcase"], ["temel"]);
/* 74: Konular sayfası tipli bileşen (KonuSayfasi) — kendi uçlarından okur */
sayfaEkle(["subjects"], ["temel"]);
/* 78: haberin yapay zekâ sayfası ve eski sürümü kendi verisini okur */
sayfaEkle(["newsAi", "newsVersion"], ["temel"]);
sayfaEkle(["topics"], ["temel", "konular"]);
sayfaEkle(["comments"], ["temel", "yorumlar"]);
sayfaEkle(["complaints"], ["temel", "sikayetler"]);
sayfaEkle(["media"], ["medya"]);

export { esit, hataMetni };
