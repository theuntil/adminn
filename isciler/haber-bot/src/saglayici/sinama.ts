/**
 * "Bağlantıyı sına" işçisi (yama 278).
 *
 * Panel isteği `saglayici_sinamalari`na yazıyor; kiralamayı tutan
 * bot birkaç saniyede bir bir istek alıp sağlayıcıyı KENDİ çıkış
 * IP'sinden deniyor (AA'da indirme bağlantıları IP'ye bağlı) ve
 * sonucu yazıyor. Sonuçta sır yok: yalnız durum, ileti, sayılar.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "../lib/logger.js";
import type { SaglayiciDeposu } from "./depo.js";
import { hataKodu, iletidenKod } from "./hata-kodu.js";
import type { SinamaSonucu } from "./tipler.js";

export interface SinanabilirBulucu {
  /** id → sınanabilir nesne (yoksa null) */
  sinanacak(id: string): { sina(signal?: AbortSignal): Promise<SinamaSonucu> } | null;
}

const ZAMAN_ASIMI_MS = 90_000;

export class SinamaIscisi {
  private yokUyarildi = false;
  private eskiDbBakildi = 0;

  constructor(
    private readonly sb: SupabaseClient,
    private readonly depo: SaglayiciDeposu,
    private readonly bulucular: SinanabilirBulucu[],
  ) {}

  /** Bir istek al ve sına. İş yoksa false. */
  async bir(signal?: AbortSignal): Promise<boolean> {
    if (this.depo.veritabaniEski) {
      /* 75: kurulumda bot veritabanından önce açıldıysa sağlayıcı tablosu sonradan gelir: 30 sn'de bir yeniden bakılır
         (eskiden başka bir işçinin dakikalık yenilemesini bekliyordu) */
      if (Date.now() - this.eskiDbBakildi < 30_000) return false;
      this.eskiDbBakildi = Date.now();
      await this.depo.yenile(true).catch(() => undefined);
      if (this.depo.veritabaniEski) return false;
    }
    const { data, error } = await this.sb.rpc("kb_saglayici_sinama_al");
    if (error) {
      if (!this.yokUyarildi) {
        this.yokUyarildi = true;
        log.warn("Sınama kuyruğu okunamadı", { error: error.message });
      }
      return false;
    }
    const is = data as { id?: number; saglayici_id?: string } | null;
    if (!is?.id || !is.saglayici_id) return false;

    const basla = Date.now();
    let sonuc: SinamaSonucu;
    try {
      await this.depo.yenile(true);
      const hedef = this.bulucular.map((b) => b.sinanacak(is.saglayici_id!)).find(Boolean) ?? null;
      if (!hedef) {
        sonuc = { ok: false, ileti: "Bu sağlayıcı işçide tanımlı değil (bot sürümü eski olabilir)", kod: "TANIMSIZ_SAGLAYICI" };
      } else {
        const ctrl = new AbortController();
        const zaman = setTimeout(() => ctrl.abort(), ZAMAN_ASIMI_MS);
        const iptal = () => ctrl.abort();
        signal?.addEventListener("abort", iptal, { once: true });
        try {
          sonuc = await hedef.sina(ctrl.signal);
        } finally {
          clearTimeout(zaman);
          signal?.removeEventListener("abort", iptal);
        }
      }
    } catch (e) {
      sonuc = { ok: false, ileti: e instanceof Error ? e.message : String(e), kod: hataKodu(e) };
    }
    const sureMs = Date.now() - basla;
    /* yama 316: her başarısızlık bir koda bağlı (panel düz Türkçe açıklıyor) */
    const kod = sonuc.ok ? null : (sonuc.kod ?? iletidenKod(sonuc.ileti));
    await this.sb.rpc("kb_saglayici_sinama_bitir", {
      p_id: is.id, p_ok: sonuc.ok,
      p_sonuc: { ok: sonuc.ok, ileti: sonuc.ileti.slice(0, 500), ayrinti: sonuc.ayrinti ?? null, sure_ms: sureMs, ...(kod ? { kod } : {}) },
    });
    log.info("Sağlayıcı sınandı", { saglayici: is.saglayici_id, ok: sonuc.ok, sureMs, kod });
    return true;
  }
}
