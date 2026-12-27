/**
 * Sağlayıcı işlemleri (29d) — liste, sihirbaz ve detay sayfası ortak.
 * Mantık 29b/29c'deki panelle AYNI; yalnız ekranlar değişti.
 *
 * ┌─ GİZLİ BİLGİ TARAYICIDA ŞİFRELENİYOR ⚠️ ─────────────────────┐
 * │ Değer `lib/kasa` ile işçinin açık anahtarına şifrelenip       │
 * │ `admin_saglayici_sir_yaz`a gidiyor. Düz metin panel sunucusuna│
 * │ da veritabanına da hiç ulaşmıyor; panel onu bir daha görmüyor,│
 * │ yalnız maskeli ipucu ("••••ab12").                            │
 * │ ⚠ SIR ADRESE BAĞLI: şifrede sağlayıcının KAYITLI adresinin    │
 * │   alan adı var. Adres değişecekse önce adres kaydedilir, sır   │
 * │   sonra yeni adrese şifrelenir (sihirbaz bu sırayla çalışıyor).│
 * │ ⚠ SINAMAYI İŞÇİ YAPIYOR (kendi IP'siyle); panel sonucu bekler. │
 * └──────────────────────────────────────────────────────────────┘
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import { hataMetni } from "@/lib/hata";
import { baglam, ipucu, sifrele, sirAlanAdi } from "@/lib/kasa";
import { sureOnce } from "@/lib/saglayici/hata-katalogu";
import type { SaglayiciTip } from "@/lib/saglayici-sema";
import type { Hizmet, Istatistik, KasaDurumu, SaglayiciListe, SaglayiciOzet, SinamaKaydi } from "./tipler";

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function listeGetir(sb: SupabaseClient): Promise<SaglayiciListe> {
  const { data, error } = await sb.rpc("admin_saglayici_liste");
  if (error) throw new Error(hataMetni(error));
  return data as SaglayiciListe;
}

/** Ölçüm özeti; veritabanı 29d değilse boş (ekran yine çalışır) */
export async function ozetGetir(sb: SupabaseClient, gun = 7): Promise<SaglayiciOzet | null> {
  const { data, error } = await sb.rpc("admin_saglayici_ozet", { p_gun: gun });
  if (error) return null;
  return data as SaglayiciOzet;
}

export async function istatistikGetir(sb: SupabaseClient, id: string, gun: number): Promise<Istatistik | null> {
  const { data, error } = await sb.rpc("admin_saglayici_istatistik", { p_id: id, p_gun: gun });
  if (error) return null;
  return data as Istatistik;
}

/** Ayar, öncelik, ad, açık/kapalı; yeni RSS ya da uyumlu servis için yeni satır. Kimliği döner. */
export async function kaydet(sb: SupabaseClient, p: Record<string, unknown>): Promise<string> {
  const { data, error } = await sb.rpc("admin_saglayici_kaydet", { p });
  if (error) throw new Error(hataMetni(error));
  return String(data);
}

/** Tarayıcıda şifrele ve yaz — sağlayıcının KAYITLI ayarındaki alan adına bağlı */
export async function sirYaz(
  sb: SupabaseClient,
  kasa: KasaDurumu,
  s: { id: string; tip: SaglayiciTip; ayar: Record<string, unknown> },
  alan: string,
  deger: string,
): Promise<void> {
  let sifreli: string;
  try {
    sifreli = await sifrele(kasa.acik_anahtar, deger, baglam(s.id, alan, sirAlanAdi(s.tip, s.ayar)));
  } catch (e) {
    throw new Error(`Tarayıcı şifreleyemedi: ${e instanceof Error ? e.message : String(e)}`);
  }
  const { error } = await sb.rpc("admin_saglayici_sir_yaz", {
    p_saglayici: s.id, p_alan: alan, p_sifreli: sifreli, p_ipucu: ipucu(deger),
  });
  if (error) throw new Error(hataMetni(error));
}

/**
 * yama 312 (denetim P-03): ayar + bütün sırlar + açık/kapalı TEK işlemde.
 * Sırlar burada, tarayıcıda şifreleniyor; veritabanına düz metin gitmiyor.
 * Yeni satırın kimliği şifre bağlamına girdiği için önce satır KAPALI
 * açılıyor, sonra tek çağrıda doldurulup açılıyor — arada bir hata olursa
 * sağlayıcı anahtarsız açık kalmıyor.
 */
export async function kaydetTam(
  sb: SupabaseClient,
  kasa: KasaDurumu | null,
  p: Record<string, unknown> & { tip: SaglayiciTip; ayar?: Record<string, unknown> },
  sirlar: Record<string, string>,
): Promise<string> {
  const dolu = Object.entries(sirlar).map(([k, v]) => [k, String(v ?? "").trim()] as const).filter(([, v]) => v);
  if (dolu.length && !kasa) {
    throw new Error("Kasa anahtarı henüz bildirilmedi. Yönetim konteyneri yeni açıldıysa birkaç saniye sonra yeniden dene.");
  }
  let id = typeof p.id === "string" && p.id ? p.id : "";
  if (!id && dolu.length) {
    const { data, error } = await sb.rpc("admin_saglayici_kaydet", { p: { ...p, etkin: false } });
    if (error) throw Object.assign(new Error(hataMetni(error)), { sqlstate: error.code });
    id = String(data);
  }
  const sifreli: Record<string, { sifreli: string; ipucu: string }> = {};
  for (const [alan, deger] of dolu) {
    try {
      sifreli[alan] = {
        sifreli: await sifrele(kasa!.acik_anahtar, deger, baglam(id, alan, sirAlanAdi(p.tip, p.ayar ?? {}))),
        ipucu: ipucu(deger),
      };
    } catch (e) {
      throw new Error(`Tarayıcı şifreleyemedi: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const { data, error } = await sb.rpc("admin_saglayici_kaydet_tam", { p: { ...p, ...(id ? { id } : {}) }, p_sirlar: sifreli });
  if (error) throw Object.assign(new Error(hataMetni(error)), { sqlstate: error.code });
  return String(data);
}

/**
 * İşçi canlı mı (yama 316: gerçek nabız).
 *
 * ┌─ NABIZ 10 SANİYEDE BİR, KARAR 30 SANİYEDE ⚠️ ─────────────────────┐
 * │ Eskiden tek sinyal kiralamaydı (bot_lease.heartbeat_at) ve yalnız │
 * │ haber turunda yenileniyordu; tur dakikalar sürebildiği için       │
 * │ "20 dakikadan yeniyse canlı" sayılıyordu: bot düştüğünde panel 20 │
 * │ dakika "canlı" görüyordu. Artık kiralamayı tutan bot 10 saniyede │
 * │ bir ayrı nabız yazıyor (nabiz_at). Karar veritabanında, onun      │
 * │ saatiyle veriliyor (canli, nabiz_sn): tarayıcı saati yanlış olsa  │
 * │ da doğru. Nabız yazmayan eski bot için eski 20 dakika kuralı.      │
 * └──────────────────────────────────────────────────────────────────┘
 */
export interface Nabiz {
  canli: boolean;
  /** son nabız (yoksa son kiralama sinyali) */
  son: string | null;
  /** son nabızdan bu yana geçen saniye (veritabanı saatiyle) */
  sn: number | null;
  /** bot gerçek nabız yazıyor mu (eski bot: false) */
  gercek: boolean;
}

export async function isciNabzi(sb: SupabaseClient): Promise<Nabiz | null> {
  const { data, error } = await sb.rpc("admin_isci_nabzi");
  if (error || !data) return null;
  const b = (data as {
    bot?: { canli?: boolean; son?: string | null; nabiz?: string | null; nabiz_sn?: number | null; nabiz_var?: boolean } | null;
  }).bot;
  if (!b) return { canli: false, son: null, sn: null, gercek: false };
  const gercek = b.nabiz_var === true;
  const son = (gercek ? b.nabiz : b.son) ?? null;
  const t = son ? Date.parse(son) : NaN;
  const sn = gercek && typeof b.nabiz_sn === "number" ? b.nabiz_sn
    : Number.isFinite(t) ? Math.max(0, Math.round((Date.now() - t) / 1000)) : null;
  return { canli: b.canli === true, son, sn, gercek };
}

export const nabizMetni = (n: Pick<Nabiz, "sn" | "son"> | null) =>
  n?.son ? `Haber botu yanıt vermiyor, son nabız ${sureOnce(n.sn)}.` : "Haber botu yanıt vermiyor (hiç nabız gelmedi).";

export async function sirSil(sb: SupabaseClient, id: string, alan: string): Promise<void> {
  const { error } = await sb.rpc("admin_saglayici_sir_sil", { p_saglayici: id, p_alan: alan });
  if (error) throw new Error(hataMetni(error));
}

export async function saglayiciSil(sb: SupabaseClient, id: string): Promise<void> {
  const { error } = await sb.rpc("admin_saglayici_sil", { p_id: id });
  if (error) throw new Error(hataMetni(error));
}

export async function sirala(sb: SupabaseClient, tur: Hizmet, idler: string[]): Promise<void> {
  const { error } = await sb.rpc("admin_saglayici_sirala", { p_tur: tur, p_idler: idler });
  if (error) throw new Error(hataMetni(error));
}

/**
 * Bağlantıyı sına: işçiye iste, sonucu bekle (en çok 75 sn).
 * `ilerleme` her durum değişiminde çağrılır (bekliyor → calisiyor → tamam/hata).
 *
 * Kayıt bottan bağımsız (sınamadan önce yapılmış olur). Bot nabız vermiyorsa hiç beklemeden, istek 30 sn
 * içinde alınmazsa nabza yeniden bakıp "Bot yanıt vermiyor, son nabız … önce" denir (kod ISCI_YANIT_YOK);
 * istek kuyrukta kalır, bot açılınca yeniden sınanabilir.
 */
export async function sina(
  sb: SupabaseClient,
  id: string,
  ilerleme?: (k: Pick<SinamaKaydi, "durum"> & Partial<SinamaKaydi>) => void,
): Promise<SinamaKaydi> {
  ilerleme?.({ durum: "bekliyor" });
  const { data: no, error } = await sb.rpc("admin_saglayici_sina", { p_id: id });
  if (error || typeof no !== "number") throw new Error(hataMetni(error));
  const basla = Date.now();
  const bitis = basla + 75_000;
  const olu = (n: Nabiz | null): SinamaKaydi => ({
    id: no, durum: "hata", istendi_at: new Date().toISOString(), bitti_at: null,
    sonuc: { ok: false, kod: "ISCI_YANIT_YOK", ileti: `${nabizMetni(n)} Ayarlar kaydedildi; bot açılınca yeniden sına.` },
  });
  const ilk = await isciNabzi(sb);
  if (ilk && !ilk.canli) return olu(ilk);
  let nabizBakildi = false;
  let sonDurum: SinamaKaydi["durum"] | null = null;
  while (Date.now() < bitis) {
    await bekle(1500);
    const { data } = await sb.rpc("admin_saglayici_sinama_durum", { p_id: no });
    const k = data as SinamaKaydi | null;
    if (k) {
      sonDurum = k.durum;
      ilerleme?.(k);
      if (k.durum === "tamam" || k.durum === "hata") return k;
    }
    if (!nabizBakildi && Date.now() - basla > 30_000 && (!k || k.durum === "bekliyor")) {
      nabizBakildi = true;
      const n = await isciNabzi(sb);
      if (n && !n.canli) return olu(n);
    }
  }
  return {
    id: no, durum: "hata", istendi_at: new Date().toISOString(), bitti_at: null,
    sonuc: sonDurum === "calisiyor"
      ? { ok: false, kod: "AG_ZAMAN_ASIMI", ileti: "Sınama 75 saniyede bitmedi. Sağlayıcı yavaş ya da erişilemiyor olabilir; biraz sonra yeniden dene." }
      : { ok: false, kod: "ISCI_YANIT_YOK", ileti: "Haber botu sınama isteğini henüz almadı. Ayarlar kaydedildi; biraz sonra yeniden sına." },
  };
}
