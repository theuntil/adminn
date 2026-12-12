/**
 * E-posta (yama 281 · 317i · 317l): sistem postasının gönderimi — TEK SAĞLAYICI.
 *
 * ┌─ SİSTEM POSTASI (yama 317l · 30v) ────────────────────────────┐
 * │ Doğrulama, şifre, davet, bülten, rapor, bot uyarısı ve panelden│
 * │ yazılan posta YALNIZ kendi posta sunucumuzdaki (Stalwart)       │
 * │ gönderen hesaptan (JMAP) gider. Başka sağlayıcı yok: yedek SMTP,│
 * │ e-posta API'leri ve eski düz metin hesaplar emekli. Sunucuya   │
 * │ ulaşılamazsa iş kuyrukta kalır ve yeniden denenir.             │
 * │ Alıcı hatası o postayı düşürür; hesap hatası sunucuyu 10 dk,   │
 * │ art arda 3 geçici hata 2 dk dinlendirir (kuyruk boşuna dönmez).│
 * └──────────────────────────────────────────────────────────────┘
 */
import { calismaAyari, tavanIletisi, turkiyeGunu } from "../saglayici/calisma.js";
import { log } from "../lib/logger.js";
import type { OlcumKaydedici } from "../saglayici/olcum.js";
import type { SaglayiciDeposu } from "../saglayici/depo.js";
import type { SaglayiciKaydi } from "../saglayici/tipler.js";
import type { CalismaAyari } from "./db.js";
import { GonderimHatasi, guvenliMetin, type Ileti } from "./ileti.js";
import { StalwartGonderici } from "./stalwart-gonderici.js";
import { StalwartIstemcisi, type StalwartSecenek } from "../posta/stalwart/jmap.js";
import { StalwartYonetim } from "../posta/stalwart/yonetim.js";

const HESAP_DINLENME_MS = 10 * 60_000;
const GECICI_DINLENME_MS = 2 * 60_000;
const GECICI_ESIK = 3;

export interface ZincirSecenek {
  ozelAgaIzin?: boolean;
  simdi?: () => number;
  /** sınavda: Stalwart istemcisinin fetch'i ve ad çözümleyicisi */
  stalwart?: StalwartSecenek;
}

export interface GonderimKaydi {
  saglayici: string;
  ileti: string | null;
  sureMs: number;
}

/** Gönderim hatası; hangi sağlayıcıda ve ne kadar sürdüğüyle */
export class ZincirHatasi extends GonderimHatasi {
  constructor(message: string, tur: GonderimHatasi["tur"], readonly saglayici: string | null, readonly sureMs: number) {
    super(message, tur);
  }
}

/** Stalwart göndereni (bağlı, anahtarlı ve gönderen seçilmişse) */
export function stalwartKur(k: SaglayiciKaydi | undefined, c: CalismaAyari | null, s: ZincirSecenek = {}):
  { g: StalwartGonderici | null; istemci: StalwartIstemcisi | null; eksik: string | null } {
  if (!k || k.tip !== "stalwart") return { g: null, istemci: null, eksik: null };
  if (!k.etkin) return { g: null, istemci: null, eksik: null };
  const a = k.ayar ?? {};
  const taban = typeof a.adres === "string" ? a.adres.trim() : "";
  const alan = typeof a.alan_adi === "string" ? a.alan_adi.trim().toLowerCase() : "";
  const gonderen = typeof a.gonderen === "string" ? a.gonderen.trim().toLowerCase() : "";
  const anahtar = k.sirlar.api_anahtari;
  if (!taban || !alan) return { g: null, istemci: null, eksik: "sunucu adresi ya da alan adı" };
  if (!anahtar) return { g: null, istemci: null, eksik: k.cozulemeyen.includes("api_anahtari") ? "API anahtarı çözülemedi" : "API anahtarı" };
  let istemci: StalwartIstemcisi;
  try {
    istemci = new StalwartIstemcisi({ taban, anahtar }, { ozelAgaIzin: s.ozelAgaIzin, ...(s.stalwart ?? {}) });
  } catch (e) {
    return { g: null, istemci: null, eksik: guvenliMetin(e) };
  }
  if (!gonderen) return { g: null, istemci, eksik: "sistem postası göndereni seçilmemiş" };
  const ad = c?.from_name || c?.brand?.name || null;
  return { g: new StalwartGonderici(istemci, new StalwartYonetim(istemci, alan, s.simdi), gonderen, ad, s.simdi), istemci, eksik: null };
}

export class MailZinciri {
  /** Stalwart göndereni (geri dönen taraması da kullanır); hazır değilse null */
  stalwart: StalwartGonderici | null = null;
  stalwartIstemci: StalwartIstemcisi | null = null;
  private iz = "";
  private eksik: { id: string; ad: string; eksik: string } | null = null;
  private dinlenme = 0;
  private ardisik = 0;
  /** yama 316: günlük istek tavanı dolunca bir kez kayda yazılır */
  private tavanYazildi = "";

  constructor(
    private readonly depo: SaglayiciDeposu,
    private readonly olcum?: OlcumKaydedici,
    private readonly s: ZincirSecenek = {},
  ) {}

  private simdi(): number { return (this.s.simdi ?? Date.now)(); }

  /** Her turda: posta sunucusu kaydı değiştiyse göndereni yeniden kur */
  tazele(c: CalismaAyari | null): void {
    const st = this.depo.kayit("stalwart");
    const iz = JSON.stringify([st?.etkin, st?.ayar, st?.sirlar, st?.cozulemeyen, c?.from_name, c?.brand?.name]);
    if (iz === this.iz) return;
    this.iz = iz;
    const r = stalwartKur(st, c, this.s);
    this.stalwart = r.g;
    this.stalwartIstemci = r.istemci;
    this.eksik = r.eksik && st ? { id: st.id, ad: st.ad, eksik: r.eksik } : null;
  }

  /** Sistem postası gönderilebilir mi (posta sunucusu bağlı ve gönderen seçili) */
  get sistemHazir(): boolean { return this.stalwart !== null; }
  get hazirSayisi(): number { return this.stalwart ? 1 : 0; }
  get eksikHesaplar(): Array<{ id: string; ad: string; eksik: string }> { return this.eksik ? [this.eksik] : []; }
  /**
   * Şu an iş alınmalı mı: sunucu hazır, dinlenmede değil, günlük tavan dolmamış. Değilse işler kuyrukta
   * bekler (alınıp boşuna denenmez; deneme hakkı harcanmaz).
   */
  get gonderebilir(): boolean {
    return this.stalwart !== null && this.dinlenme <= this.simdi() && !this.tavanDolu(this.stalwart.id);
  }

  private basarisiz(tur: GonderimHatasi["tur"]): void {
    this.ardisik += 1;
    if (tur === "hesap") this.dinlenme = this.simdi() + HESAP_DINLENME_MS;
    else if (tur === "gecici" && this.ardisik >= GECICI_ESIK) this.dinlenme = this.simdi() + GECICI_DINLENME_MS;
  }

  /** Sistem postası: posta sunucusundan gönder */
  async gonder(i: (g: StalwartGonderici) => Ileti, signal?: AbortSignal): Promise<GonderimKaydi> {
    const g = this.stalwart;
    if (!g) throw new ZincirHatasi("Posta sunucusu bağlı değil ya da sistem postası göndereni seçilmemiş", "hesap", null, 0);
    if (this.tavanDolu(g.id)) {
      throw new ZincirHatasi("Posta sunucusunun günlük gönderim tavanı doldu; gece yarısı (Türkiye saati) yeniden başlar.", "gecici", g.id, 0);
    }
    if (this.dinlenme > this.simdi()) {
      throw new ZincirHatasi("Posta sunucusu kısa bir süre dinlendiriliyor (son denemeler başarısız); iş yeniden denenecek.", "gecici", g.id, 0);
    }
    if (signal?.aborted) throw new ZincirHatasi("Gönderim durduruldu", "gecici", g.id, 0);
    const basla = this.simdi();
    try {
      const r = await g.gonder(i(g), signal);
      const ms = this.simdi() - basla;
      this.dinlenme = 0;
      this.ardisik = 0;
      this.olcum?.kaydet(g.id, { ok: true, ms, oge: 1 });
      return { saglayici: g.id, ileti: r.ileti ?? null, sureMs: ms };
    } catch (err) {
      const ms = this.simdi() - basla;
      const h = err instanceof GonderimHatasi ? err : new GonderimHatasi(guvenliMetin(err), "gecici");
      this.olcum?.kaydet(g.id, { ok: false, ms });
      if (h.tur !== "alici") {
        this.basarisiz(h.tur);
        log.warn("Posta sunucusu gönderemedi; iş yeniden denenecek", { tur: h.tur, hata: guvenliMetin(h.message) });
      }
      throw new ZincirHatasi(`${g.id}: ${guvenliMetin(h.message)}`, h.tur, g.id, ms);
    }
  }

  private tavanDolu(id: string): boolean {
    const C = calismaAyari(this.depo.kayit(id)?.ayar, { zamanAsimiSn: 20, yenidenDeneme: 0 });
    const g = this.olcum?.gunluk;
    if (!g?.doldu(id, C.gunlukTavan)) return false;
    const gun = turkiyeGunu(this.simdi());
    if (this.tavanYazildi !== gun) {
      this.tavanYazildi = gun;
      void this.depo.durumYaz(id, false, tavanIletisi(g.sayi(id), C.gunlukTavan), null, "KOTA_ASILDI").catch(() => undefined);
    }
    return true;
  }

  /** Kapanış: Stalwart göndereninin açık bağlantısı yok (her istek kendi fetch'i); iz sıfırlanır */
  kapat(): void {
    this.iz = "";
  }
}
