"use client";
/**
 * KİŞİLER (prototip AdminPeople): kullanıcılar, ekip ve davetler, yazar ve
 * ajans ayrıntıları. Liste sunucuda süzülür (admin_kullanici_liste).
 * Rol karşılıkları: kurucu → "Süper admin", admin → "Admin", author → "Yazar",
 * reklam → "Reklam hesabı". Veritabanında ayrı "Editör" yetkisi yok.
 */
import { fark, medyaAdres, onceMetni, renkSec, rpc, tarihKisa, type Baglam } from "../canli";
import { koleksiyonEkle, sayfaEkle, yukleyiciEkle } from "../kayit";
import { haberSatiri } from "./haber";
import { ajansSatiri } from "./temel";

export const ROL_AD: Record<string, string> = { admin: "Admin", editor: "Admin", author: "Yazar", reklam: "Reklam hesabı", reader: "Okur" };
export const AD_ROL: Record<string, string> = { Admin: "admin", "Editör": "admin", Yazar: "author", "Reklam hesabı": "reklam", Okur: "reader" };
const kimlikMi = (x: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);

function sonZaman(...l: unknown[]): string | null {
  let en: string | null = null;
  for (const x of l) if (typeof x === "string" && Number.isFinite(Date.parse(x)) && (en === null || Date.parse(x) > Date.parse(en))) en = x;
  return en;
}

export function kullaniciSatiri(r: any, b: Pick<Baglam, "cdn">) {
  const ad = String(r.display_name ?? "").trim() || String(r.username ?? "").trim() || "İsimsiz";
  return {
    id: String(r.id), name: ad, email: r.email ?? "", username: r.username ?? "",
    avatar: r.avatar_url || medyaAdres(b.cdn, r.avatar_key), avatarKey: r.avatar_key ?? "",
    cover: medyaAdres(b.cdn, r.cover_key), coverKey: r.cover_key ?? "",
    likes: Number(r.sayilar?.begeni ?? 0), verified: !!(r.dogrulanmis ?? r.email_verified_at), twofa: !!r.mfa,
    color: renkSec(r.id), joined: tarihKisa(r.created_at),
    status: r.is_active === false || r.engelli ? "Engelli" : (r.dogrulanmis === false || (r.email_verified_at === null && "email_verified_at" in r)) ? "Doğrulanmadı" : "Aktif",
    plan: "Ücretsiz", city: r.city_name ?? "", phone: "", role: r.role ?? "reader", founder: !!r.kurucu,
    /* 46: son görülme ile son giriş (kimlik kaydı) hangisi yeniyse */
    lastSeen: sonZaman(r.last_seen_at, r.son_giris) ? onceMetni(sonZaman(r.last_seen_at, r.son_giris) as string) : "—",
    commentCount: Number(r.yorum_sayisi ?? r.sayilar?.yorum ?? 0), newsCount: Number(r.haber_sayisi ?? r.sayilar?.haber ?? 0),
    mutedUntil: r.yorum_yasagi_bitis ? new Date(r.yorum_yasagi_bitis).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : "",
    muteReason: r.yorum_yasagi_sebep ?? "", bio: r.bio ?? "", title: r.title ?? "",
  };
}

/** Kullanıcılar sayfası okurları listeler (ekip Ekip sayfasında); 50'lik sayfalar */
export const KULLANICI_SAYFA = 50;
export async function kullanicilariGetir(b: Pick<Baglam, "sb" | "cdn">, o: { q?: string; durum?: string; sayfa?: number }) {
  const v = await rpc<any>(b.sb, "admin_kullanici_liste", { p: { q: o.q || "", durum: o.durum || "tumu", rol: "reader", sayfa: o.sayfa ?? 1, boyut: KULLANICI_SAYFA, sira: "yeni" } });
  return { users: ((v?.satirlar ?? []) as any[]).map((r) => kullaniciSatiri(r, b)), sayilar: v?.sayilar ?? {}, toplam: Number(v?.toplam ?? 0), sayfa: Number(v?.sayfa ?? 1) };
}

yukleyiciEkle("kullanicilar", {
  taze: 15_000,
  async oku(b) {
    const r = await kullanicilariGetir(b, {});
    return { ata: { users: r.users, kullaniciSayac: r.sayilar, okurToplam: Number(r.sayilar?.tumu ?? r.toplam), kullaniciSorgu: { q: "", durum: "tumu", toplam: r.toplam, sayfa: 1 } } };
  },
});

/* 46: kişi ayrıntısı tipli bileşende (components/admin/kisi): admin_hesap_ayrinti ve admin_hesap_liste */

/**
 * Hesap silme yalnız açık istekle: listeden düşen satır (arama, süzgeç,
 * sayfa değişimi) asla silme sayılmaz. Silme akışı önce izni verir.
 */
const SILINECEK = new Set<string>();
export function hesapSilmeIzni(id: string): void { if (kimlikMi(id)) SILINECEK.add(id); }

/** Kullanıcı yazıcısı: profil alanları, engel, susturma, silme */
koleksiyonEkle("users", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      const p: Record<string, unknown> = {};
      if (o.name !== s.name) p.display_name = String(s.name ?? "").trim();
      if (o.username !== s.username) p.username = String(s.username ?? "").trim().replace(/^@/, "");
      if (o.email !== s.email) p.email = String(s.email ?? "").trim();
      if (o.bio !== s.bio) p.bio = s.bio ?? "";
      if (o.title !== s.title) p.title = s.title ?? "";
      if ((o.city ?? "") !== (s.city ?? "")) {
        const ad = String(s.city ?? "").trim().toLocaleLowerCase("tr");
        if (!ad) p.city_id = null;
        else {
          const L = ((await rpc<any[]>(b.sb, "admin_sehir_liste")) ?? []) as Array<{ id: string; name: string }>;
          const c = L.find((x) => String(x.name).toLocaleLowerCase("tr") === ad);
          if (!c) throw new Error("Şehir bulunamadı: " + s.city);
          p.city_id = c.id;
        }
      }
      if (o.avatar && !s.avatar) p.avatar_key = null;
      if (o.cover && !s.cover) p.cover_key = null;
      if (Object.keys(p).length) await rpc(b.sb, "admin_user_update", { p: { id: s.id, ...p } });
      /* yama 312: telefon (boş = sil; biçim veritabanında denetlenir) */
      if ((o.phone ?? "") !== (s.phone ?? "")) await rpc(b.sb, "admin_kullanici_telefon_yaz", { p_id: s.id, p_telefon: String(s.phone ?? "") });
      if ((o.status === "Engelli") !== (s.status === "Engelli")) {
        await rpc(b.sb, "admin_set_active", { p_user_id: s.id, p_active: s.status !== "Engelli" });
      }
      /* Bülten: kayıt okurun onayıyla olur (onay e-postası); çıkarma hemen */
      if (!!o.nl !== !!s.nl) {
        if (s.nl) {
          const r = await rpc<any>(b.sb, "admin_abone_davet", { p: { eposta: s.email, ad: s.name } });
          if (r?.durum === "cikmis") throw new Error(r.ileti || "Bu adres aboneliğini bırakmış; davet gönderilmez.");
        } else if (s.nlId) {
          await rpc(b.sb, "admin_abone_guncelle", { p_id: s.nlId, p: { cikti: true } });
        }
      }
      if ((o.mutedUntil ?? "") !== (s.mutedUntil ?? "")) {
        if (!s.mutedUntil) await rpc(b.sb, "admin_yorum_yasagi_kaldir", { p_user: s.id });
        else await rpc(b.sb, "admin_yorum_yasagi_koy", { p_user: s.id, p_gun: Math.max(1, Math.min(365, Number(s.__muteGun ?? 7))), p_sebep: s.__muteSebep ?? null });
      }
    }
    for (const s of f.silinen as any[]) {
      if (!kimlikMi(s.id) || !SILINECEK.has(s.id)) continue;
      SILINECEK.delete(s.id);
      const y = await fetch("/api/kullanici-sil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_id: s.id }) });
      if (!y.ok) {
        const j = (await y.json().catch(() => ({}))) as { error?: string; detail?: string };
        throw new Error(j.detail || j.error || "Kullanıcı silinemedi");
      }
    }
    if (f.eklenen.length) throw new Error("Okur hesabı panelden açılmaz; okurlar sitede kayıt olur. Ekip üyesi için Ekip → Davet kullan.");
  },
});

/* ── EKİP VE DAVETLER ─────────────────────────────────────────────── */
yukleyiciEkle("ekip", {
  taze: 15_000,
  async oku(b) {
    const [e, d] = await Promise.all([rpc<any>(b.sb, "admin_ekip"), rpc<any>(b.sb, "admin_davetler").catch(() => null)]);
    const satir = (Array.isArray(e) ? e : (e?.satirlar ?? e?.ekip ?? [])) as any[];
    const kurucu = e?.kurucu ?? null;
    const team = satir.map((t) => ({
      id: String(t.id), name: t.ad ?? t.display_name ?? t.kullanici_adi ?? "İsimsiz", email: t.eposta ?? "", username: t.kullanici_adi ?? "",
      role: (t.kurucu === true || t.id === kurucu) ? "Süper admin" : (ROL_AD[t.rol] ?? t.rol_adi ?? "Yazar"), dbRole: t.rol,
      color: renkSec(t.id), avatar: t.avatar_url || medyaAdres(b.cdn, t.avatar_key), twofa: !!t.mfa, active: t.aktif !== false,
      last: t.son_gorulme ? onceMetni(t.son_gorulme) : "Hiç girmedi", me: !!t.ben, joined: tarihKisa(t.katilim),
    }));
    const davetler = ((d?.satirlar ?? d ?? []) as any[]).filter((x) => x && (x.durum ?? x.status) !== "kabul_edildi").map((x) => ({
      id: String(x.id), email: x.eposta ?? x.email ?? "", role: ROL_AD[x.rol] ?? x.rol_adi ?? "Yazar", name: x.ad ?? "",
      sent: x.gonderildi ? onceMetni(x.gonderildi) : "", status: x.durum ?? "", error: x.hata ?? "", expires: x.bitis ?? x.son_gecerlilik ?? null,
    }));
    return { ata: { team, davetler } };
  },
});

/** Ekip yazıcısı: rol değişimi ve ekipten çıkarma (hesap okur olarak kalır) */
koleksiyonEkle("team", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id) || o.role === s.role) continue;
      if (o.role === "Süper admin" || s.role === "Süper admin") throw new Error("Kurucu rolü buradan değiştirilmez (Profil → Kurucu devri)");
      await rpc(b.sb, "admin_set_role", { p_user_id: s.id, p_role: AD_ROL[s.role] ?? "author" });
    }
    for (const s of f.silinen as any[]) {
      if (!kimlikMi(s.id)) continue;
      if (s.role === "Süper admin") throw new Error("Kurucu ekipten çıkarılamaz");
      await rpc(b.sb, "admin_set_role", { p_user_id: s.id, p_role: "reader" });
    }
  },
});

/* ── AJANS AYRINTISI (yazar ayrıntısı 46: tipli bileşende) ─────────── */
yukleyiciEkle("ajansDetay", {
  taze: 15_000,
  anahtar: (b) => String(b.rota.id ?? ""),
  async oku(b) {
    const id = b.rota.id;
    if (!id) return {};
    const [g, h, oz] = await Promise.all([
      rpc<any>(b.sb, "admin_ajans", { p_id: id }).catch(() => null),
      rpc<any>(b.sb, "admin_panel_haberler", { p: { source_id: id, limit: 50 } }).catch(() => null),
      rpc<any>(b.sb, "admin_imza_ozet", { p_tur: "ajans", p_id: id }).catch(() => null),
    ]);
    /* ayrıntı satırı listedekini tamamlar (site, açıklama, e-posta, renk) */
    const sv = (g?.servisler ?? []) as any[];
    const satir = g?.ajans ? [ajansSatiri({ ...g.ajans, haber: g.sayilar?.haber, hafta: g.sayilar?.hafta, son_haber: g.sayilar?.son_haber,
      bagli: sv.length, hatali: sv.filter((x) => x.hatali).length, sistem: g.sistem }, b)] : [];
    return {
      birlestir: { news: ((h?.satirlar ?? []) as any[]).map((r) => haberSatiri(r, b)), agencies: satir },
      ata: { ajansDetay: { ...(b.db.ajansDetay ?? {}), [String(id)]: g }, imzaOzet: { ...(b.db.imzaOzet ?? {}), [String(id)]: oz } },
    };
  },
});

/** Ajans yazıcısı: ekleme/düzenleme/arşiv/silme (admin_source_*) */
koleksiyonEkle("agencies", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    const alan = (s: any) => ({
      name: s.name, short_name: s.short || s.name, website: s.site || null, email: s.email || null, description: s.bio || null,
      is_agency: s.kind !== "house", is_active: s.status !== "Arşivde" && s.status !== "Arşivlendi",
      ...(/^#[0-9a-f]{6}$/i.test(String(s.color ?? "")) && s.__renkSecildi ? { renk: s.color } : {}),
      ...(s.logoKey !== undefined ? { logo_key: s.logoKey || null } : {}), ...(s.logoDarkKey !== undefined ? { logo_dark_key: s.logoDarkKey || null } : {}),
    });
    let yenile = false;
    const slug = (t: string) => t.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "ajans";
    for (const s of f.eklenen as any[]) { await rpc(b.sb, "admin_source_upsert", { p: { slug: slug(s.short || s.name), ...alan(s) } }); yenile = true; }
    for (const { sonra: s } of f.degisen as any[]) if (kimlikMi(s.id)) await rpc(b.sb, "admin_source_upsert", { p: { id: s.id, ...alan(s) } });
    for (const s of f.silinen as any[]) if (kimlikMi(s.id) && !s.__birlesti) await rpc(b.sb, "admin_source_delete", { p_id: s.id });
    return yenile ? { yenile: true } : undefined;
  },
});

sayfaEkle(["users"], ["kullanicilar"]);
sayfaEkle(["userDetail", "userEdit"], ["temel"]);
sayfaEkle(["team", "teamNew"], ["ekip"]);
/** Yazar takipçi sayıları (liste kartları) */
yukleyiciEkle("yazarTakipci", {
  taze: 60_000,
  async oku(b) {
    const t = await rpc<Record<string, number>>(b.sb, "admin_imza_takipciler", { p_tur: "yazar" }).catch(() => null);
    return t ? { ata: { yazarTakipci: t } } : {};
  },
});

/** Yazar yazıcısı: ad, unvan, biyografi (admin_user_update); "İzinli" = yazarlar sayfasında gizli */
koleksiyonEkle("authors", {
  async yaz(b, once, sonra) {
    const f = fark(once ?? [], sonra ?? []);
    for (const { once: o, sonra: s } of f.degisen as any[]) {
      if (!kimlikMi(s.id)) continue;
      const p: Record<string, unknown> = {};
      if (o.name !== s.name) p.display_name = String(s.name ?? "").trim();
      if (o.role !== s.role) p.title = String(s.role ?? "").trim();
      if ((o.bio ?? "") !== (s.bio ?? "")) p.bio = s.bio ?? "";
      if (Object.keys(p).length) await rpc(b.sb, "admin_user_update", { p: { id: s.id, ...p } });
      if (o.status !== s.status && (s.status === "Aktif" || s.status === "İzinli")) {
        await rpc(b.sb, "admin_yazar_gorunurluk", { p_user_id: s.id, p_gorunur: s.status === "Aktif" });
      }
    }
    if (f.eklenen.length || f.silinen.length) throw new Error("Yazar eklemek için davet gönder; yazarlıktan çıkarmak Ekip sayfasından yapılır.");
  },
});

sayfaEkle(["authors", "authorNew", "agencies", "agencyNew"], ["temel"]);
sayfaEkle(["authors"], ["yazarTakipci"]);
sayfaEkle(["authorDetail"], ["temel"]);
sayfaEkle(["agencyDetail"], ["temel", "ajansDetay"]);
