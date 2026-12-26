/**
 * Metin içi görsel temizliği (58): altı saatte bir, eski veritabanında sessiz.
 *   npx tsx src/test-govde-gorsel.ts
 */
import { ARALIK_MS, _sifirla, govdeGorselTemizligi } from "./bakim-govde-gorsel.js";

let ok = 0, hata = 0;
const esit = (ad: string, a: unknown, b: unknown) => {
  if (JSON.stringify(a) === JSON.stringify(b)) ok++;
  else { hata++; console.error(`  ✗ ${ad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); }
};

const cagrilar: string[] = [];
const rpc = (sonuc: { data: unknown; error: { message: string; code?: string } | null }) => (ad: string) => {
  cagrilar.push(ad);
  return Promise.resolve(sonuc);
};
_sifirla();
const t0 = 10 * ARALIK_MS;
esit("ilk çağrı", await govdeGorselTemizligi(t0, rpc({ data: 3, error: null })), 3);
esit("işlev adı", cagrilar, ["kb_govde_gorsel_temizle"]);
esit("bir saat sonra çağrılmaz", await govdeGorselTemizligi(t0 + 3600_000, rpc({ data: 1, error: null })), null);
esit("altı saat sonra çağrılır", await govdeGorselTemizligi(t0 + ARALIK_MS, rpc({ data: 0, error: null })), 0);
esit("eski veritabanı sessiz", await govdeGorselTemizligi(t0 + 2 * ARALIK_MS, rpc({ data: null, error: { message: "yok", code: "PGRST202" } })), null);
esit("çağrı sayısı", cagrilar.length, 3);
console.log(`metin içi görsel temizliği: ${ok} geçti, ${hata} kaldı`);
if (hata) process.exit(1);
