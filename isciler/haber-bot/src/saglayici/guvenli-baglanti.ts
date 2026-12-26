/**
 * 63 — BAĞLANTI ANINDA ADRES DENETİMİ (DNS yeniden bağlama / rebinding)
 * ┌─ NEDEN ⚠️ ──────────────────────────────────────────────────────┐
 * │ `guvenliAdres` adı çözüp IP'lere bakıyor, sonra `fetch` adı      │
 * │ YENİDEN çözüyordu. Kısa ömürlü bir DNS kaydıyla ilk çözüm genel, │
 * │ ikincisi iç ağ (127.0.0.1, 10.x, 169.254.169.254) olabiliyordu:  │
 * │ e-postadaki uzak görsel ya da akıştaki medya adresi botu         │
 * │ sunucunun iç ağına götürebilirdi.                                 │
 * │ Bu ajan bağlantıyı denetlenen çözümle kuruyor: özel ya da yerel  │
 * │ adrese çıkan ad BAĞLANTI ANINDA reddediliyor (her yönlendirme    │
 * │ adımında da, çünkü her adım yeni bağlantı).                       │
 * └─────────────────────────────────────────────────────────────────┘
 * Kullanım: fetch(url, guvenliIstek({ ... })). Sınavlarda `globalThis.fetch` değiştirildiğinde ajan yok sayılır.
 * IP ile yazılmış adres çözülmez; onu `guvenliAdres` / `adresBicimi` zaten reddediyor.
 */
import { lookup, type LookupAddress } from "node:dns";
import { Agent } from "undici";
import { ozelIp } from "./guvenli-adres.js";

type Cozucu = (host: string, aile: number) => Promise<LookupAddress[]>;
const gercekCozucu: Cozucu = (host, aile) => new Promise((tamam, red) => {
  lookup(host, { all: true, verbatim: true, family: aile }, (hata, adresler) => (hata ? red(hata) : tamam(adresler)));
});
let cozucu: Cozucu = gercekCozucu;

/** Yalnız sınav: çözücüyü değiştir (null: gerçek DNS) */
export function _baglantiCozucuAyarla(f: Cozucu | null): void {
  cozucu = f ?? gercekCozucu;
}

type Geri = (hata: NodeJS.ErrnoException | null, adres?: string | LookupAddress[], aile?: number) => void;

/** net.connect / tls.connect `lookup` imzası: özel adres varsa PRIVATE_ADDRESS hatası */
export function guvenliCozum(host: string, secenek: { family?: number; all?: boolean } | number | undefined, geri: Geri): void {
  const s = typeof secenek === "number" ? { family: secenek, all: false } : { family: secenek?.family ?? 0, all: !!secenek?.all };
  cozucu(host, s.family === 4 || s.family === 6 ? s.family : 0).then((liste) => {
    if (!liste.length || liste.some((a) => ozelIp(a.address))) {
      const h = new Error(`Özel ağ adresine bağlantı yasak: ${host}`) as NodeJS.ErrnoException;
      h.code = "PRIVATE_ADDRESS";
      geri(h);
      return;
    }
    if (s.all) geri(null, liste);
    else geri(null, liste[0]!.address, liste[0]!.family);
  }, (hata: NodeJS.ErrnoException) => geri(hata));
}

/** Dış adreslere giden istekler için ortak ajan (bağlantı havuzu bir) */
export const guvenliAjan = new Agent({
  connect: { lookup: guvenliCozum as never },
  connections: 32,
  keepAliveTimeout: 10_000,
});

/** fetch seçeneklerine güvenli ajanı ekler (Node'un fetch'i `dispatcher` alır) */
export function guvenliIstek(init: RequestInit = {}): RequestInit {
  return { ...init, dispatcher: guvenliAjan } as RequestInit;
}
