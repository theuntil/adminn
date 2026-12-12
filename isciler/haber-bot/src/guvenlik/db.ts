/**
 * IP işçisinin veritabanı uçları (yama 282). Hepsi service_role ile;
 * panel bunların hiçbirini çağıramaz. Düz metin anahtar yalnız TAŞIMA
 * için okunuyor (kb_ip_duz_anahtar) ve kasaya yazılıp çözülerek
 * doğrulandıktan sonra boşaltılıyor.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export interface IpCalisma {
  vpc_aktif: boolean;
  vars_sure: string | null;
  saglayici: string;
  adres: string;
  zaman_asimi_ms: number;
  anahtar_kasada: boolean;
  duz_anahtar_var: boolean;
  /** Kullanılan anahtarın özeti (kasa: şifreli metnin, düz: değerin md5'i) */
  anahtar_iz: string | null;
  /** Bu anahtar 401 aldı: yeniden denenmez */
  anahtar_red: boolean;
  bekleyen: number;
  komut_bekleyen: number;
}

export interface IpIsi {
  id: string;
  ip: string;
  islem: "engelle" | "kaldir";
  sure: string | null;
  bitis: string | null;
  deneme: number;
  elle: boolean;
  surum: number;
}

export interface IpKomutu {
  id: number;
  tur: "saglik" | "liste" | "sorgula";
  ip: string | null;
}

export interface IsSonucu {
  basarili: boolean;
  kod: number;
  mesaj: string | null;
  cloudflare: string | null;
  sureMs: number;
  gecici: boolean;
}

export class FonksiyonYok extends Error {
  constructor(ad: string) {
    super(`Veritabanında ${ad} yok (kurulum 2026-12-04-30a değil)`);
    this.name = "FonksiyonYok";
  }
}

function yok(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST202" || error.code === "42883"
    || /could not find the function|does not exist/i.test(error.message ?? "");
}

export interface IpDb {
  calisma(isci: string, surum: string, durum: Record<string, unknown>): Promise<IpCalisma>;
  duzAnahtar(): Promise<string | null>;
  duzBosalt(iz: string): Promise<boolean>;
  isAl(isci: string, limit: number): Promise<IpIsi[]>;
  isBitir(is: IpIsi, s: IsSonucu, isci: string): Promise<string>;
  komutAl(isci: string): Promise<IpKomutu | null>;
  komutBitir(id: number, basarili: boolean, sonuc: Record<string, unknown>, kod: number | null,
             sureMs: number, isci: string): Promise<boolean>;
  anahtarRed(iz: string | null, mesaj: string | null): Promise<void>;
  saglikYaz(durum: string): Promise<void>;
  bakim(): Promise<Record<string, unknown> | null>;
  sirYaz(saglayici: string, alan: string, sifreli: string, ipucu: string | null): Promise<void>;
}

export class IpDbSupabase implements IpDb {
  constructor(private readonly sb: SupabaseClient) {}

  private async rpc<T>(ad: string, arg: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.sb.rpc(ad, arg);
    if (error) {
      if (yok(error)) throw new FonksiyonYok(ad);
      throw new Error(`${ad}: ${error.message}`);
    }
    return data as T;
  }

  calisma(isci: string, surum: string, durum: Record<string, unknown>): Promise<IpCalisma> {
    return this.rpc<IpCalisma>("kb_ip_calisma", { p_isci: isci, p_surum: surum, p_durum: durum });
  }

  async duzAnahtar(): Promise<string | null> {
    const v = await this.rpc<string | null>("kb_ip_duz_anahtar", {});
    return typeof v === "string" && v ? v : null;
  }

  async duzBosalt(iz: string): Promise<boolean> {
    return Boolean(await this.rpc<boolean>("kb_ip_duz_anahtar_bosalt", { p_iz: iz }));
  }

  async isAl(isci: string, limit: number): Promise<IpIsi[]> {
    const d = await this.rpc<IpIsi[] | null>("kb_ip_is_al", { p_isci: isci, p_limit: limit });
    return Array.isArray(d) ? d : [];
  }

  async isBitir(is: IpIsi, s: IsSonucu, isci: string): Promise<string> {
    return String(await this.rpc<string>("kb_ip_is_bitir", {
      p_id: is.id, p_surum: is.surum, p_islem: is.islem, p_basarili: s.basarili,
      p_kod: s.kod, p_mesaj: s.mesaj, p_cloudflare: s.cloudflare, p_sure_ms: Math.round(s.sureMs),
      p_isci: isci, p_gecici: s.gecici,
    }));
  }

  async komutAl(isci: string): Promise<IpKomutu | null> {
    const d = await this.rpc<IpKomutu | null>("kb_ip_komut_al", { p_isci: isci });
    return d && typeof d === "object" && d.id ? d : null;
  }

  async komutBitir(id: number, basarili: boolean, sonuc: Record<string, unknown>, kod: number | null,
                   sureMs: number, isci: string): Promise<boolean> {
    return Boolean(await this.rpc<boolean>("kb_ip_komut_bitir", {
      p_id: id, p_basarili: basarili, p_sonuc: sonuc, p_kod: kod, p_sure_ms: Math.round(sureMs), p_isci: isci,
    }));
  }

  async anahtarRed(iz: string | null, mesaj: string | null): Promise<void> {
    await this.rpc("kb_ip_anahtar_red", { p_iz: iz, p_mesaj: mesaj });
  }

  async saglikYaz(durum: string): Promise<void> {
    await this.rpc("kb_ip_saglik_yaz", { p_durum: durum });
  }

  async bakim(): Promise<Record<string, unknown> | null> {
    return this.rpc<Record<string, unknown> | null>("kb_ip_bakim", {});
  }

  async sirYaz(saglayici: string, alan: string, sifreli: string, ipucu: string | null): Promise<void> {
    await this.rpc("kb_saglayici_sir_yaz_servis", {
      p_saglayici: saglayici, p_alan: alan, p_sifreli: sifreli, p_ipucu: ipucu,
    });
  }
}
