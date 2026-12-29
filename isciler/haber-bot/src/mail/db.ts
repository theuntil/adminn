/**
 * E-posta işçisinin veritabanı uçları (yama 281).
 *
 * Hepsi service_role ile; panelin görebildiği hiçbir şey dönmüyor.
 * yama 317l (30v): tek sağlayıcı — işçi düz metin hesap okumaz (eski bölüm ve taşıma yok).
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export interface CalismaAyari {
  is_enabled: boolean;
  from_name: string | null;
  reply_to: string | null;
  batch_size: number;
  daily_limit: number;
  sent_today: number;
  merkezi: boolean;
  api_surum: string | null;
  brand: {
    name: string | null; logo_url: string | null; site_url: string | null;
    footer_note: string | null; signature_html: string | null; hero_image_key: string | null;
    /** 33: Ayarlar › E-posta › Logo (yoksa açık) */
    logo_goster?: boolean | null;
  };
  senkron: {
    last_uid: number; last_uid_sent: number; last_run_at: string | null;
    istek_at: string | null; running: boolean; started_at: string | null;
  };
  /** 39: panelin istediği önizleme bekliyor (posta kapalıyken de çizilir; gönderilmez) */
  onizleme?: boolean;
}

/** 39: panelin önizleme isteği (kb_mail_onizleme_al) */
export interface OnizlemeIsi {
  id: string;
  anahtar: string;
  payload: Record<string, unknown> | null;
  locale: string;
}

export interface KuyrukIsi {
  id: string;
  to_email: string;
  to_name: string | null;
  template: string;
  payload: Record<string, unknown> | null;
  locale: string;
  attempts: number;
  max_attempts: number;
}


export class FonksiyonYok extends Error {
  constructor(ad: string) {
    super(`Veritabanında ${ad} yok (kurulum 2026-11-29e değil)`);
    this.name = "FonksiyonYok";
  }
}

function hata(ad: string, e: { code?: string; message: string }): Error {
  if (e.code === "PGRST202" || e.code === "42883") return new FonksiyonYok(ad);
  return new Error(`${ad}: ${e.message}`);
}

export class MailDb {
  constructor(readonly sb: SupabaseClient) {}

  private async rpc<T>(ad: string, args?: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.sb.rpc(ad, args ?? {});
    if (error) throw hata(ad, error);
    return data as T;
  }

  calismaAyari(): Promise<CalismaAyari> {
    return this.rpc<CalismaAyari>("kb_mail_calisma_ayari");
  }

  async nabiz(isci: string, surum: string, durum: Record<string, unknown>): Promise<void> {
    await this.rpc("kb_mail_nabiz", { p_isci: isci, p_surum: surum, p_durum: durum });
  }

  async isAl(isci: string, sistem: boolean, kutu: boolean, limit?: number): Promise<KuyrukIsi[]> {
    const d = await this.rpc<KuyrukIsi[] | null>("kb_mail_is_al", {
      p_isci: isci, p_sistem: sistem, p_kutu: kutu, p_limit: limit ?? null,
    });
    return Array.isArray(d) ? d : [];
  }

  async isBitir(id: string, s: {
    ok: boolean; hata?: string | null; saglayici?: string | null; ileti?: string | null;
    sureMs?: number | null; kalici?: boolean;
  }): Promise<boolean> {
    return this.rpc<boolean>("kb_mail_is_bitir", {
      p_id: id, p_ok: s.ok, p_hata: s.hata ?? null, p_saglayici: s.saglayici ?? null,
      p_ileti: s.ileti ?? null, p_sure_ms: s.sureMs == null ? null : Math.max(0, Math.round(s.sureMs)),
      p_kalici: Boolean(s.kalici),
    });
  }

  async mesajSonucu(ref: string, ok: boolean, hataMetni?: string | null): Promise<void> {
    await this.rpc("mail_message_result", { p_id: ref, p_ok: ok, p_error: hataMetni ?? null });
  }

  async takiliKurtar(dakika: number): Promise<void> {
    await this.rpc("mail_recover_stuck", { p_minutes: dakika });
  }

  raporKuyrula(): Promise<{ gonderildi?: number; sebep?: string } | null> {
    return this.rpc("mail_rapor_kuyrula", { p_zorla: false });
  }

  async bultenKuyrukla(): Promise<{ abone: number; haber: number } | null> {
    const d = await this.rpc<Array<{ abone: number; haber: number }> | null>("bulten_kuyrukla");
    return Array.isArray(d) && d[0] ? d[0] : null;
  }

  /** yama 314: sitenin dilleri (e-posta dili, adres, yön, posta metinleri) — kb_dil_kaydi_bot */
  dilKaydi(): Promise<unknown> {
    return this.rpc<unknown>("kb_dil_kaydi_bot");
  }

  async sablonGetir(anahtar: string, dil: string): Promise<Record<string, unknown> | null> {
    const d = await this.rpc<unknown>("mail_sablon_getir", { p_anahtar: anahtar, p_locale: dil || "tr" });
    const r = Array.isArray(d) ? d[0] : d;
    return r && typeof r === "object" && (r as { konu?: unknown }).konu ? (r as Record<string, unknown>) : null;
  }

  /** Panelden yazılan postada bizim logomuz (sitenin logo anahtarları) */
  async logoAnahtarlari(): Promise<{ koyu: string | null; acik: string | null } | null> {
    const { data, error } = await this.sb.from("public_site_settings").select("logo_dark_key, logo_light_key").maybeSingle();
    if (error || !data) return null;
    const d = data as { logo_dark_key?: string | null; logo_light_key?: string | null };
    return { koyu: d.logo_dark_key ?? null, acik: d.logo_light_key ?? null };
  }

  /** 39: panelin önizleme istekleri (en çok 5; alınan satır "çiziliyor") */
  async onizlemeAl(limit = 5): Promise<OnizlemeIsi[]> {
    const d = await this.rpc<unknown>("kb_mail_onizleme_al", { p_limit: limit });
    if (!Array.isArray(d)) return [];
    return d.filter((x): x is OnizlemeIsi => !!x && typeof x === "object"
      && typeof (x as { id?: unknown }).id === "string" && typeof (x as { anahtar?: unknown }).anahtar === "string");
  }

  /** 39: önizlemenin çizimi ya da hatası (hata varsa konu ve html yazılmaz) */
  async onizlemeYaz(id: string, s: { konu?: string | null; html?: string | null; hata?: string | null }): Promise<boolean> {
    return Boolean(await this.rpc<boolean>("kb_mail_onizleme_yaz", {
      p_id: id, p_konu: s.konu ?? null, p_html: s.html ?? null, p_hata: s.hata ?? null,
    }));
  }

  /* yama 317i: geri dönen / şikâyet olayları (sistem postası göndereninin kutusundan) */
  async olayIsle(olaylar: Array<{ eposta: string; tur: "geri_donus" | "sikayet"; kalici: boolean }>): Promise<number> {
    if (!olaylar.length) return 0;
    return Number(await this.rpc<number>("kb_posta_olay_isle", { p_olaylar: olaylar.slice(0, 500) })) || 0;
  }
}
