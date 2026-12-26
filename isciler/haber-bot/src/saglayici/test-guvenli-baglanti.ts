/** 63 — bağlantı anında adres denetimi (DNS yeniden bağlama) */
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { _baglantiCozucuAyarla, guvenliCozum, guvenliIstek } from "./guvenli-baglanti.js";

let ok = 0, hata = 0;
function sina(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { ok++; console.log("  ok   " + ad); } else { hata++; console.log("  HATA " + ad, ek ?? ""); }
}
const coz = (host: string, secenek: { family?: number; all?: boolean }) =>
  new Promise<{ hata: NodeJS.ErrnoException | null; adres?: unknown; aile?: number }>((tamam) =>
    guvenliCozum(host, secenek, (h, adres, aile) => tamam({ hata: h, adres, aile })));

_baglantiCozucuAyarla(async () => [{ address: "127.0.0.1", family: 4 }]);
let s = await coz("yeniden.ornek.test", {});
sina("iç ağa çıkan ad reddedilir (PRIVATE_ADDRESS)", s.hata?.code === "PRIVATE_ADDRESS", s);
_baglantiCozucuAyarla(async () => [{ address: "93.184.216.34", family: 4 }, { address: "169.254.169.254", family: 4 }]);
s = await coz("karisik.ornek.test", { all: true });
sina("bir adresi bile özelse reddedilir (bulut üst verisi)", s.hata?.code === "PRIVATE_ADDRESS", s);
_baglantiCozucuAyarla(async () => [{ address: "fd00::1", family: 6 }]);
s = await coz("v6.ornek.test", {});
sina("özel IPv6 reddedilir", s.hata?.code === "PRIVATE_ADDRESS", s);
_baglantiCozucuAyarla(async () => [{ address: "93.184.216.34", family: 4 }]);
s = await coz("genel.ornek.test", {});
sina("genel adres: tek sonuç", s.hata === null && s.adres === "93.184.216.34" && s.aile === 4, s);
s = await coz("genel.ornek.test", { all: true });
sina("genel adres: hepsi istenirse liste", s.hata === null && Array.isArray(s.adres) && (s.adres as unknown[]).length === 1, s);
_baglantiCozucuAyarla(async () => { const h = new Error("bulunamadı") as NodeJS.ErrnoException; h.code = "ENOTFOUND"; throw h; });
s = await coz("yok.ornek.test", {});
sina("çözülemeyen ad hatası geçer", s.hata?.code === "ENOTFOUND", s);

/* Gerçek bağlantı: yerel sunucu. Ajan, ad iç ağa çıkınca BAĞLANMIYOR; ajansız istek (karşılaştırma) bağlanıyor. */
const sunucu = createServer((_i, y) => { y.writeHead(200, { "content-type": "image/png" }); y.end("x"); });
await new Promise<void>((t) => sunucu.listen(0, "127.0.0.1", () => t()));
const port = (sunucu.address() as AddressInfo).port;
_baglantiCozucuAyarla(null);
const duz = await fetch(`http://localhost:${port}/`).then((r) => r.status, (e) => String(e));
sina("ajansız istek yerel sunucuya ulaşır (karşılaştırma)", duz === 200, duz);
const ajanli = await fetch(`http://localhost:${port}/`, guvenliIstek()).then((r) => `durum ${r.status}`, (e: Error & { cause?: { code?: string } }) => e.cause?.code ?? String(e));
sina("ajanla istek: localhost iç ağa çıkıyor, bağlantı yok", ajanli === "PRIVATE_ADDRESS", ajanli);
_baglantiCozucuAyarla(async () => [{ address: "127.0.0.1", family: 4 }]);
const yeniden = await fetch(`http://genel-gorunen.ornek.test:${port}/`, guvenliIstek()).then((r) => `durum ${r.status}`, (e: Error & { cause?: { code?: string } }) => e.cause?.code ?? String(e));
sina("DNS yeniden bağlama: genel görünen ad bağlantı anında iç ağa çıkınca reddedilir", yeniden === "PRIVATE_ADDRESS", yeniden);
_baglantiCozucuAyarla(null);
sunucu.close();

console.log(`bağlantı denetimi: ${ok} ok, ${hata} hata`);
process.exit(hata ? 1 : 0);
