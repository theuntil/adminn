/* ══════════════════════════════════════════════════════════════
   POSTA İSTEMCİSİ (yama 306 · 317i) — tarayıcıdan panel sunucusuna (ağ). Okuma: lib/posta-kutu.ts,
   lib/posta-yonetim.ts.

   • Web postası: POST /api/posta/bilet (kişinin oturumuyla posta_erisim_bileti) → kısa ömürlü bilet;
     POST /api/posta/<işlem> (x-kb-posta-bilet) → panel sunucusu → bot köprüsü (127.0.0.1) → Stalwart.
     Bilet yalnız bellekte; ileti içeriği veritabanına ve günlüğe yazılmaz.
   • Hesap işleri (aç, parola, dondur, sil …) botun komut kuyruğuna yazılır (admin_posta_komut);
     sonuç admin_posta_komut_durum ile beklenir.
   • Parola tarayıcıda kasanın açık anahtarıyla, SUNUCUNUN VERDİĞİ bağlama şifrelenir.
   ══════════════════════════════════════════════════════════════ */
import type { SupabaseClient } from "@supabase/supabase-js";

import { hataMetni } from "./hata";
import { sifrele } from "./kasa";
import { sifreBaglamiOku, type PostaKasa } from "./posta-yonetim";

export class PostaHatasi extends Error {
  constructor(ileti: string, readonly durum = 0, readonly kod: string | null = null) {
    super(ileti);
    this.name = "PostaHatasi";
  }
}

export interface Bilet { bilet: string; bitis: string; adres: string; baskasinin: boolean; saltOkunur: boolean }

/** Kutu bileti (60: gerekçe yok — başkasının kişisel kutusunu yönetici doğrudan, salt okunur açar) */
export async function biletAl(adres: string): Promise<Bilet> {
  let r: Response;
  try {
    r = await fetch("/api/posta/bilet", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ adres }),
    });
  } catch {
    throw new PostaHatasi("Bağlantı kurulamadı; internetini denetleyip yeniden dene", 0);
  }
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok || j.ok === false || typeof j.bilet !== "string" || !/^[0-9a-f]{64}$/.test(j.bilet)) {
    throw new PostaHatasi(typeof j.ileti === "string" ? j.ileti : "Posta kutusu açılamadı", r.status);
  }
  return {
    bilet: j.bilet, bitis: typeof j.bitis === "string" ? j.bitis : "", adres: typeof j.adres === "string" ? j.adres : adres,
    baskasinin: j.baskasinin === true, saltOkunur: j.salt_okunur === true || j.baskasinin === true,
  };
}

/** Köprü çağrısı: JSON yanıt (ek indirmede Blob) */
export async function kopru(islem: string, bilet: string, govde: Record<string, unknown> = {}): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(`/api/posta/${encodeURIComponent(islem)}`, {
      method: "POST", headers: { "content-type": "application/json", "x-kb-posta-bilet": bilet },
      body: JSON.stringify(govde),
    });
  } catch {
    throw new PostaHatasi("Bağlantı kurulamadı; internetini denetleyip yeniden dene", 0);
  }
  const tur = r.headers.get("content-type") ?? "";
  if (islem === "ek" && r.ok && !tur.includes("application/json")) return r.blob();
  const j = (await r.json().catch(() => ({ ok: false, ileti: "Yanıt okunamadı" }))) as Record<string, unknown>;
  if (!r.ok || j.ok === false) {
    throw new PostaHatasi(typeof j.ileti === "string" ? j.ileti : "İşlem tamamlanamadı", r.status, typeof j.kod === "string" ? j.kod : null);
  }
  return j;
}

/* ── komut kuyruğu ───────────────────────────────────────────────── */

export interface KomutSonucu {
  ok: boolean; ileti: string; sonuc: Record<string, unknown> | null;
  /** bot süre içinde bitirmedi: iş kuyrukta (alınmadı) ya da sürüyor (`suruyor`) */
  bekliyor: boolean;
  /** 75: bot komutu aldı, posta sunucusu yanıtı gecikiyor; iş bitince liste güncellenir */
  suruyor?: boolean;
  /** 75: başarısızlıkta sağlayıcı hata kataloğu kodu (botun `hata_kodu`'u; yoksa ham koddan); başarıda null */
  kod: string | null;
}

/** 75: eski botun ham Stalwart kodu → katalog kodu (bot `hata_kodu` yazmadıysa; botun stalwartHataKodu ile aynı) */
const STALWART_KODU: Record<string, string> = {
  kimlik: "KIMLIK_REDDEDILDI", yetki: "KIMLIK_REDDEDILDI", ulasilamadi: "AG_ZAMAN_ASIMI", zaman: "AG_ZAMAN_ASIMI",
  sinir: "KOTA_ASILDI", sunucu: "SUNUCU_HATASI", surum: "ADRES_HATALI", yok: "BULUNAMADI", gecersiz: "BICIM_UYUMSUZ",
  cakisma: "BICIM_UYUMSUZ", kota: "KOTA_ASILDI", bagli: "BICIM_UYUMSUZ", boyut: "BICIM_UYUMSUZ", gonderen: "KIMLIK_REDDEDILDI",
  alici: "BICIM_UYUMSUZ",
};

/** Komut sonucundan katalog kodu (bilinmiyorsa null: panel iletiden sınıflar) */
export function komutHataKodu(sonuc: Record<string, unknown> | null): string | null {
  const h = sonuc?.hata_kodu;
  if (typeof h === "string" && /^[A-Z][A-Z0-9_]{1,39}$/.test(h)) return h;
  const k = sonuc?.kod;
  return typeof k === "string" && STALWART_KODU[k] ? STALWART_KODU[k] : null;
}

/** 75: bot komutu aldıysa (iş sürüyor) beklemenin uzatılabileceği en çok süre */
const SURUYOR_EK_MS = 120_000;

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Komutu yaz (admin_posta_komut); kimliği döner. Sunucunun Türkçe hatası olduğu gibi fırlatılır. */
export async function komutYaz(sb: SupabaseClient, p: Record<string, unknown>): Promise<number> {
  const { data, error } = await sb.rpc("admin_posta_komut", { p });
  if (error) throw new Error(hataMetni(error));
  if (typeof data !== "number") throw new Error("Komut kuyruğa yazılamadı");
  return data;
}

/**
 * Komutun sonucunu bekle (en çok sureMs). Bot yanıt vermezse bekliyor: true (iş kuyrukta kalır).
 *
 * 75: (1) durum okunamıyorsa (oturum düştü, yetki) sessizce beklenmez: art arda üç hatada gerçek neden döner;
 * (2) bot komutu ALDIYSA (calisiyor) süre dolunca bir kez SURUYOR_EK_MS uzatılır — posta sunucusu yavaşken (ilk eşitleme,
 * DNS kayıtları) iş bitmeden "bot yanıt vermedi" denmiyordu; (3) başarısızlıkta botun katalog kodu (`kod`) döner.
 */
export async function komutBekle(sb: SupabaseClient, id: number, sureMs = 75_000): Promise<KomutSonucu> {
  let bitis = Date.now() + sureMs;
  let uzatildi = false;
  let alindi = false;
  let hataSayisi = 0;
  let yokSayisi = 0;
  let ara = 700;
  while (Date.now() < bitis) {
    await bekle(ara);
    ara = Math.min(2_500, ara + 300);
    const { data, error } = await sb.rpc("admin_posta_komut_durum", { p_id: id });
    if (error) {
      hataSayisi += 1;
      if (hataSayisi >= 3) return { ok: false, ileti: hataMetni(error), sonuc: null, bekliyor: false, kod: null };
      continue;
    }
    hataSayisi = 0;
    const k = (data && typeof data === "object" ? data : null) as { durum?: unknown; sonuc?: unknown } | null;
    if (!k) {
      /* kayıt yok (bakımda silinmiş ya da başka sunucu): iki kez üst üste görünmezse beklemek boşuna */
      yokSayisi += 1;
      if (yokSayisi >= 2) return { ok: false, ileti: "İstek kuyrukta bulunamadı; yeniden deneyin", sonuc: null, bekliyor: false, kod: "BULUNAMADI" };
      continue;
    }
    yokSayisi = 0;
    const sonuc = k.sonuc && typeof k.sonuc === "object" ? (k.sonuc as Record<string, unknown>) : null;
    const ileti = typeof sonuc?.ileti === "string" ? sonuc.ileti : "";
    if (k.durum === "tamam") return { ok: true, ileti: ileti || "Tamam", sonuc, bekliyor: false, kod: null };
    if (k.durum === "hata") return { ok: false, ileti: ileti || "İşlem başarısız", sonuc, bekliyor: false, kod: komutHataKodu(sonuc) };
    if (k.durum === "calisiyor") alindi = true;
    if (alindi && !uzatildi && Date.now() + ara >= bitis) {
      uzatildi = true;
      bitis += SURUYOR_EK_MS;
    }
  }
  return alindi
    ? {
      ok: false, sonuc: null, bekliyor: true, suruyor: true, kod: "AG_ZAMAN_ASIMI",
      ileti: "Bot isteği aldı ama posta sunucusu henüz yanıt vermedi. İş sürüyor; bitince liste kendiliğinden güncellenir.",
    }
    : {
      ok: false, sonuc: null, bekliyor: true, kod: "ISCI_YANIT_YOK",
      ileti: "Bot yanıt vermedi (Ayarlar › Altyapı › Arka plan görevleri: haber botu çalışıyor mu?). İstek kuyrukta; bot açılınca uygulanır.",
    };
}

/** Yaz ve bekle */
export async function komut(sb: SupabaseClient, p: Record<string, unknown>, sureMs?: number): Promise<KomutSonucu> {
  return komutBekle(sb, await komutYaz(sb, p), sureMs);
}

/** Hesap parolası: kasanın açık anahtarıyla, sunucunun verdiği bağlama (stalwart/posta_sifre@<sunucu>) */
export async function parolaSifrele(kasa: PostaKasa | null, parola: string): Promise<string> {
  if (!kasa) throw new Error("Kasa anahtarı yok: bot kasası açık değil (Ayarlar › Altyapı › Arka plan görevleri)");
  const bag = sifreBaglamiOku(kasa.baglam);
  if (!bag) throw new Error("Posta sunucusu bağlı değil (Ayarlar › E-posta); parola şifrelenemez");
  return sifrele(kasa.acikAnahtar, parola, bag);
}

/** Tarayıcıda indir */
export function indir(blob: Blob, ad: string): void {
  const u = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = u; a.download = ad || "ek"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 1_500);
}

/** Dosyayı base64 olarak oku (gönderim eki) */
export function dosyaBase64(f: File): Promise<string> {
  return new Promise((ok, red) => {
    const r = new FileReader();
    r.onerror = () => red(new Error(`${f.name} okunamadı`));
    r.onload = () => { const s = String(r.result ?? ""); ok(s.slice(s.indexOf(",") + 1)); };
    r.readAsDataURL(f);
  });
}

/** CSV (Excel uyumlu; formül enjeksiyonu yok) */
export function csvIndir(satirlar: ReadonlyArray<ReadonlyArray<unknown>>, ad: string): boolean {
  const t = satirlar.map((r) => r.map((c) => {
    let s = String(c ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  }).join(";")).join("\r\n");
  try {
    indir(new Blob([`﻿${t}`], { type: "text/csv;charset=utf-8" }), ad);
    return true;
  } catch {
    return false;
  }
}
