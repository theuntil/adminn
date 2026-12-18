/**
 * İlk kurulum kodu biçim sınavı (30j).
 *
 *   npx tsx src/lib/test-kurulum-kodu.ts
 *
 * Vektörler veritabanındaki `kb_kurulum_kodu_normal` çıktısından alındı:
 * panel ile veritabanı aynı kodu aynı biçime getirmeli.
 */
import { KOD_HANE, KURULUM_NEDEN, kurulumKoduBicimle, kurulumKoduNormal, kurulumKoduTamMi } from "./kurulum-kodu";

let pass = 0, fail = 0;
function check(ad: string, kosul: boolean, ayrinti?: unknown) {
  if (kosul) { pass++; console.log(`  ok   ${ad}`); }
  else { fail++; console.log(`  FAIL ${ad}`, ayrinti ?? ""); }
}

console.log("\n=== İLK KURULUM KODU (30j) ===");

const vt: [string, string][] = [
  ["0e90-b7bd-813a-fc01-6cc0-1c55", "0E90B7BD813AFC016CC01C55"],
  ["OE9O B7BD 813A FC01 6CC0 1C55", "0E90B7BD813AFC016CC01C55"],
  ["abc-def-ghi-jkl", "ABCDEF11"],
  ["  il-IL-oO  ", "111100"],
  ["çğış-ÖÜ-12ab", "112AB"],
  ["x", ""],
  ["", ""],
];
for (const [g, b] of vt) check(`normal: ${JSON.stringify(g)}`, kurulumKoduNormal(g) === b, kurulumKoduNormal(g));

check("biçim: tam kod", kurulumKoduBicimle("0e90b7bd813afc016cc01c55") === "0E90-B7BD-813A-FC01-6CC0-1C55");
check("biçim: yarım (sonda tire yok)", kurulumKoduBicimle("0e90b7bd") === "0E90-B7BD", kurulumKoduBicimle("0e90b7bd"));
check("biçim: 5 hane", kurulumKoduBicimle("0e90b") === "0E90-B");
check("biçim: fazlası kesilir", kurulumKoduBicimle("0E90B7BD813AFC016CC01C55FFFF") === "0E90-B7BD-813A-FC01-6CC0-1C55");
check("biçim: biçimli girdi bozulmaz", kurulumKoduBicimle("0E90-B7BD-813A-FC01-6CC0-1C55") === "0E90-B7BD-813A-FC01-6CC0-1C55");
check("biçim: yapıştırılan boşluklu", kurulumKoduBicimle(" 0E90 B7BD\n813A FC01 6CC0 1C55 ") === "0E90-B7BD-813A-FC01-6CC0-1C55");
check("tam mı: 24 hane", kurulumKoduTamMi("0E90-B7BD-813A-FC01-6CC0-1C55"));
check("tam mı: 23 hane değil", !kurulumKoduTamMi("0E90-B7BD-813A-FC01-6CC0-1C5"));
check("hane sayısı 24", KOD_HANE === 24);
for (const n of ["kurulum_bitti", "kod_yok", "suresi_doldu", "kod", "profil_yok", "hesap_kapali"]) {
  check(`ret iletisi: ${n}`, typeof KURULUM_NEDEN[n] === "string" && KURULUM_NEDEN[n].length > 10);
}

console.log(`\n${pass} ok, ${fail} fail\n`);
if (fail > 0) process.exit(1);
export {};
