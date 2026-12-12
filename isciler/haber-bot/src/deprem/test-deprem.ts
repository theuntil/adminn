import { afadCoz, kandilliCoz, afadTarih } from "./coz.js";

let pass = 0, fail = 0;
function check(ad: string, k: boolean, x?: unknown) { if (k) { pass++; console.log("  ok  ", ad); } else { fail++; console.log("  KALDI", ad, x ?? ""); } }

const simdi = new Date("2026-12-09T10:00:00Z");
const a = afadCoz([
  { eventID: "601", magnitude: "4.6", latitude: "40.75", longitude: "29.35", depth: "7.0", location: "Gölcük (Kocaeli)", date: "2026-12-09T09:55:00" },
  { eventID: "602", magnitude: "abc", latitude: "40", longitude: "29", date: "2026-12-09T09:50:00" },
  { eventID: "603", magnitude: 5.1, latitude: 38.1, longitude: 26.8, depth: 10, location: "Ege", date: "2026-12-09T12:50:00" },
], simdi);
check("AFAD: geçerli satırlar, bozuk atılır", a.length === 2 && a[0].olay_id === "601" && a[0].buyukluk === 4.6 && a[0].zaman === "2026-12-09T09:55:00.000Z", a);
check("AFAD: Türkiye saati yazılmış kayıt 3 saat geri alınır", a[1].zaman === "2026-12-09T09:50:00.000Z", a[1]);
check("AFAD: dizi değilse boş", afadCoz({ hata: 1 }).length === 0);
check("AFAD tarih biçimi (UTC)", afadTarih(simdi) === "2026-12-09 10:00:00");

const metin = [
  "Tarih      Saat      Enlem(N)  Boylam(E) Derinlik(km)  MD   ML   Mw    Yer                                             Çözüm Niteliği",
  "---------- --------  --------  -------  ----------    ------------    --------------                                  --------------",
  "2026.12.09 12:55:10  40.7512   29.3521        7.2      -.-  4.7  4.5   GOLCUK (KOCAELI)                                  İlksel",
  "2026.12.09 12:40:00  38.1000   26.8000       12.0      2.1  -.-  -.-   SEFERIHISAR (IZMIR)                               İlksel",
  "bozuk satır",
].join("\n");
const k = kandilliCoz(metin);
check("Kandilli: iki satır, ML önce, MD yedek", k.length === 2 && k[0].buyukluk === 4.7 && k[1].buyukluk === 2.1, k);
check("Kandilli: Türkiye saati → UTC", k[0].zaman === "2026-12-09T09:55:10.000Z" && k[0].enlem === 40.7512 && k[0].yer === "GOLCUK (KOCAELI)", k[0]);
check("Kandilli: kimlik kararlı", k[0].olay_id === "20261209125510-40.7512-29.3521");

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
if (fail > 0) process.exit(1);
