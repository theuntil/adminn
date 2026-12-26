"use client";
/**
 * Oturum ve kimlik: Supabase oturumu → panel kişisi (prototipteki `me` ve kip).
 *
 * yama 315: KİP İZİNLERDEN. Roller ve izinler veritabanında; oturumun izinleri
 * `benim_yetkilerim()` ile gelir ve kabuğun kipi bunlardan türer (lib/yetki.ts):
 *   super      ← en az bir tam kapsamlı izin (editör, moderatör, analist, yönetici, sahip…)
 *   author     ← yalnız "kendi" kapsamlı izinler, haber yazabilen
 *   advertiser ← yalnız kendi reklamları
 * Panel izni olmayan hesap (okur) giremez. Doğrulaması açık hesap aal2 olmadan giremez;
 * rolü iki adım isteyen ama henüz kurmamış hesap kurulum ekranına gider (33: ayrı durum; eskiden
 * kod ekranına düşüp "doğrulama uygulaması bulunamadı" diyordu).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { basHarf, renkSec, type Ben } from "./canli";
import { izinleriOku, panelKipi, rolEtiketiYap } from "@/lib/yetki";
import { surumOku, surumUyumlu, type SurumDurumu } from "@/lib/surum-uyumu";

export type OturumDurumu =
  | { tur: "yok" }
  | { tur: "ikinci_adim"; eposta: string }
  /* 33: iki adım zorunlu (genel ayar ya da rolün kuralı) ve bu hesapta kurulu değil → girişte kurulum */
  | { tur: "iki_adim_kur"; eposta: string }
  | { tur: "yetkisiz"; eposta: string }
  /* yama 317k: veritabanı panelin gerisinde ya da son yükseltme yarım — panel açılmaz, ne yapılacağı yazılır */
  | { tur: "surum"; eposta: string; db: SurumDurumu }
  | { tur: "acik"; ben: Ben };

function aalOku(token: string | undefined): string | null {
  try {
    const yuk = token?.split(".")[1];
    if (!yuk) return null;
    const json = atob(yuk.replace(/-/g, "+").replace(/_/g, "/"));
    return (JSON.parse(json) as { aal?: string }).aal ?? null;
  } catch {
    return null;
  }
}

export async function oturumOku(sb: SupabaseClient, cdn: string): Promise<OturumDurumu> {
  const { data: s } = await sb.auth.getSession();
  if (!s.session) return { tur: "yok" };
  /* getUser sunucuda doğrular (yerel oturum tek başına güvenilmez) */
  const { data: u, error } = await sb.auth.getUser();
  if (error || !u.user) return { tur: "yok" };
  const eposta = u.user.email ?? "";
  const dogrulanmis = (u.user.factors ?? []).some((f) => f.status === "verified");
  if (dogrulanmis && aalOku(s.session.access_token) !== "aal2") return { tur: "ikinci_adim", eposta };

  const [{ data: p }, { data: y }, sr] = await Promise.all([
    sb.from("my_profile")
      .select("id, role, display_name, username, first_name, last_name, email, avatar_key, avatar_url, is_active")
      .maybeSingle(),
    sb.rpc("benim_yetkilerim"),
    /* yama 317k: sürüm uyumu (işlev yoksa veritabanı eski; yetki yoksa karar okurun akışına kalır) */
    Promise.resolve(sb.rpc("kb_surum")).then((r) => r, () => null),
  ]);
  const surum = surumOku(sr as { data?: unknown; error?: { code?: string | null; message?: string | null } | null } | null);
  if (surum && !surumUyumlu(surum)) return { tur: "surum", eposta, db: surum };
  const prof = p as {
    id: string; role: string; display_name: string | null; username: string | null; first_name: string | null;
    last_name: string | null; email: string | null; avatar_key: string | null; avatar_url: string | null; is_active: boolean | null;
  } | null;
  const yetki = (y ?? {}) as { izinler?: unknown; roller?: unknown; sahip?: unknown; iki_adim_bekliyor?: unknown };
  const izinler = izinleriOku(yetki.izinler);
  const rol = prof && prof.is_active !== false ? panelKipi(izinler) : null;
  /* rolü var ama iki adım kurmadan kullanamıyor (rolün kuralı "zorunlu" ya da genel ayar) */
  if (prof && !rol && yetki.iki_adim_bekliyor === true) return { tur: "iki_adim_kur", eposta };
  if (!prof || !rol) return { tur: "yetkisiz", eposta };
  const roller = (Array.isArray(yetki.roller) ? yetki.roller : [])
    .filter((r): r is { kod: string; ad: string } => !!r && typeof (r as { kod?: unknown }).kod === "string" && typeof (r as { ad?: unknown }).ad === "string");
  const ad = (prof.display_name || [prof.first_name, prof.last_name].filter(Boolean).join(" ") || prof.username || eposta).trim();
  return {
    tur: "acik",
    ben: {
      id: prof.id,
      ad,
      ilk: (prof.first_name || ad.split(/\s+/)[0] || "").trim(),
      eposta: prof.email || eposta,
      rol,
      dbRol: prof.role,
      renk: renkSec(prof.id),
      avatar: prof.avatar_key ? `${cdn.replace(/\/+$/, "")}/${prof.avatar_key}` : prof.avatar_url || null,
      izinler,
      roller,
      sahip: yetki.sahip === true,
    },
  };
}

/** Profil menüsündeki rol etiketi: rollerin adları (yama 315); kurucu ayrıca belirtilir */
export function rolEtiketi(ben: Ben, kurucu: boolean): string {
  const ad = rolEtiketiYap(ben.roller, ben.rol);
  return kurucu ? `${ad} · kurucu` : ad;
}

export function benMe(ben: Ben, kurucu: boolean) {
  /* 62: kişinin kendi avatarı (üst çubuk, menü, profil) her yerde aynı ve panel renginde */
  return { i: basHarf(ben.ad), n: ben.ad, bg: "var(--kb-yumusak, #E2F6D5)", r: rolEtiketi(ben, kurucu) };
}
