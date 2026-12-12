/**
 * PANELİN İZİNLİ IP KAPISI (yama 312 · 32: G-04)
 *
 * Asıl kapı veritabanında (erişim jetonu kancası personel oturumunu liste dışından açtırmıyor). Bu ikinci
 * kapı: oturumu olan personelin panel sayfası ve uçları liste dışından açılmaz.
 *
 * ┌─ HATADA KAPALI ⚠️ (32) ────────────────────────────────────────────────┐
 * │ Önce veritabanına ulaşılamazsa (zaman aşımı, 5xx, ağ) kapı AÇIK geçiyordu: │
 * │ yavaşlatılan bir veritabanı listeyi sessizce devre dışı bırakırdı.        │
 * │ Şimdi:                                                                    │
 * │   • bu oturum+adres için son 10 dakikadaki karar varsa o geçerli;         │
 * │   • yoksa ve listenin OLMADIĞI biliniyorsa geçer (kısıt yok);             │
 * │   • yoksa "doğrulanamadı" (503) — liste varken ya da bilinmiyorken.       │
 * │ Taze karar 60 sn; önbellek en eski kaydı atar (LRU), topluca boşalmaz.    │
 * └───────────────────────────────────────────────────────────────────────────┘
 */

export type IpSonucu = "izin" | "red" | "dogrulanamadi";

interface Karar {
  izin: boolean;
  alindi: number;
}

export interface IpDenetciSecenek {
  url: string;
  anon: string;
  fetchFn?: typeof fetch;
  simdi?: () => number;
  /** taze karar süresi (ms) */
  tazelik?: number;
  /** veritabanı yokken son bilinen kararın geçerliliği (ms) */
  sonBilinen?: number;
  /** önbellekteki en çok karar */
  enCok?: number;
  zamanAsimi?: number;
}

export class IpIzinDenetci {
  private readonly kararlar = new Map<string, Karar>();
  /** Listenin varlığı (son başarılı yanıttan) */
  private liste: { var: boolean; alindi: number } | null = null;
  private readonly f: typeof fetch;
  private readonly simdi: () => number;
  private readonly tazelik: number;
  private readonly sonBilinen: number;
  private readonly enCok: number;
  private readonly zamanAsimi: number;

  constructor(private readonly s: IpDenetciSecenek) {
    this.f = s.fetchFn ?? fetch;
    this.simdi = s.simdi ?? Date.now;
    this.tazelik = s.tazelik ?? 60_000;
    this.sonBilinen = s.sonBilinen ?? 10 * 60_000;
    this.enCok = s.enCok ?? 500;
    this.zamanAsimi = s.zamanAsimi ?? 3000;
  }

  get boyut(): number {
    return this.kararlar.size;
  }

  private oku(anahtar: string): Karar | undefined {
    const k = this.kararlar.get(anahtar);
    if (k) {
      /* LRU: kullanılan sona */
      this.kararlar.delete(anahtar);
      this.kararlar.set(anahtar, k);
    }
    return k;
  }

  private yaz(anahtar: string, k: Karar): void {
    this.kararlar.delete(anahtar);
    this.kararlar.set(anahtar, k);
    while (this.kararlar.size > this.enCok) {
      const ilk = this.kararlar.keys().next().value;
      if (ilk === undefined) break;
      this.kararlar.delete(ilk);
    }
  }

  /**
   * @param jeton oturumun erişim jetonu (yoksa giriş ekranı: kanca karar verir → izin)
   * @param ip    isteğin adresi (bilinmiyorsa boş: liste varsa geçemez)
   */
  async karar(jeton: string | null | undefined, ip: string | null | undefined): Promise<IpSonucu> {
    if (!this.s.url || !this.s.anon || !jeton) return "izin";
    const adres = ip ?? "";
    const anahtar = `${jeton.slice(-24)}|${adres}`;
    const simdi = this.simdi();
    const onceki = this.oku(anahtar);
    if (onceki && simdi - onceki.alindi < this.tazelik) return onceki.izin ? "izin" : "red";

    const yanit = await this.sor(jeton, adres);
    if (yanit === "oturumsuz") return "izin";
    if (yanit) {
      this.liste = { var: yanit.liste, alindi: simdi };
      this.yaz(anahtar, { izin: yanit.izin, alindi: simdi });
      return yanit.izin ? "izin" : "red";
    }
    /* veritabanı yanıt vermedi */
    if (onceki && simdi - onceki.alindi < this.sonBilinen) return onceki.izin ? "izin" : "red";
    if (this.liste && !this.liste.var && simdi - this.liste.alindi < this.sonBilinen) return "izin";
    return "dogrulanamadi";
  }

  private async sor(jeton: string, ip: string): Promise<{ izin: boolean; liste: boolean } | "oturumsuz" | null> {
    const baslik = { apikey: this.s.anon, authorization: `Bearer ${jeton}`, "content-type": "application/json" };
    try {
      const r = await this.f(`${this.s.url}/rest/v1/rpc/panel_ip_durum`, {
        method: "POST", headers: baslik, body: JSON.stringify({ p_ip: ip }),
        signal: AbortSignal.timeout(this.zamanAsimi),
      });
      if (r.status === 401 || r.status === 403) return "oturumsuz";
      if (r.status === 404) {
        /* eski veritabanı (31 ve öncesi): yalnız izin, liste bilgisi yok */
        const e = await this.f(`${this.s.url}/rest/v1/rpc/panel_ip_denetle`, {
          method: "POST", headers: baslik, body: JSON.stringify({ p_ip: ip }),
          signal: AbortSignal.timeout(this.zamanAsimi),
        });
        if (e.status === 401 || e.status === 403) return "oturumsuz";
        if (!e.ok) return null;
        const izin = (await e.json()) !== false;
        return { izin, liste: !izin };
      }
      if (!r.ok) return null;
      const j = (await r.json()) as { izin?: unknown; liste?: unknown } | null;
      if (!j || typeof j.izin !== "boolean") return null;
      return { izin: j.izin, liste: j.liste === true };
    } catch {
      return null;
    }
  }
}
