/**
 * Cihaz adı ve simgesi (66): tarayıcı kimliğinden işletim sistemi ve tarayıcı.
 *   npx tsx src/lib/test-cihaz.ts
 */
import { uaCoz, isletimAdindan, tarayiciAdindan, cihazYap } from "./cihaz";
import { oturumlariOku } from "../components/admin/profil/ProfilOturumlari";

let gecti = 0;
let kaldi = 0;
function esit(ad: string, gelen: unknown, beklenen: unknown) {
  if (JSON.stringify(gelen) === JSON.stringify(beklenen)) { gecti++; console.log(`  ok   ${ad}`); }
  else { kaldi++; console.log(`  FAIL ${ad} — ${JSON.stringify(gelen)} ≠ ${JSON.stringify(beklenen)}`); }
}
const ad = (ua: string) => uaCoz(ua).ad;

esit("iPhone Safari", ad("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"), "iPhone · Safari");
esit("iPhone Chrome (CriOS)", ad("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/122.0.6261.89 Mobile/15E148 Safari/604.1"), "iPhone · Chrome");
esit("iPhone Firefox (FxiOS)", ad("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/124.0 Mobile/15E148 Safari/605.1.15"), "iPhone · Firefox");
esit("iPhone uygulama içi görünüm (Safari yok)", ad("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"), "iPhone · Safari");
esit("iPad", ad("Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1"), "iPad · Safari");
esit("Mac Chrome", ad("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"), "Mac · Chrome");
esit("Mac Safari", ad("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15"), "Mac · Safari");
esit("Windows Edge (Chrome'dan önce)", ad("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.2478.51"), "Windows · Edge");
esit("Windows Opera", ad("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 OPR/108.0.0.0"), "Windows · Opera");
esit("Windows Firefox", ad("Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0"), "Windows · Firefox");
esit("Android Chrome", ad("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36"), "Android · Chrome");
esit("Android Samsung Internet", ad("Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/24.0 Chrome/117.0.0.0 Mobile Safari/537.36"), "Android · Samsung Internet");
esit("Android Yandex", ad("Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 YaBrowser/24.1.0 Mobile Safari/537.36"), "Android · Yandex");
esit("Linux Firefox", ad("Mozilla/5.0 (X11; Linux x86_64; rv:125.0) Gecko/20100101 Firefox/125.0"), "Linux · Firefox");
esit("Chromebook", ad("Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"), "Chromebook · Chrome");
esit("iOS uygulaması (CFNetwork)", ad("KuzeybatiHaber/12 CFNetwork/1494.0.7 Darwin/23.4.0"), "iPhone · Uygulama");
esit("Android uygulaması (okhttp)", uaCoz("okhttp/4.12.0").tarayici, "uygulama");
esit("boş", ad(""), "Bilinmeyen cihaz");
esit("tanınmayan", ad("curl/8.4.0"), "Bilinmeyen cihaz");
esit("mobil bayrağı", [uaCoz("Mozilla/5.0 (Linux; Android 14) Chrome/124 Mobile Safari/537.36").mobil, uaCoz("Mozilla/5.0 (Windows NT 10.0) Chrome/124 Safari/537.36").mobil], [true, false]);
esit("sunucu adından işletim", ["iOS", "Android", "macOS", "Windows", "Linux", "Diğer", null].map(isletimAdindan), ["ios", "android", "macos", "windows", "linux", "diger", "diger"]);
esit("sunucu adından tarayıcı", ["Safari", "Chrome", "Firefox", "Edge", "Opera", "Samsung Internet", "Yandex", "Diğer"].map(tarayiciAdindan),
  ["safari", "chrome", "firefox", "edge", "opera", "samsung", "yandex", "diger"]);
esit("yalnız tarayıcı bilinirse", cihazYap("diger", "chrome").ad, "Chrome");
esit("yalnız işletim bilinirse", cihazYap("android", "diger").ad, "Android");

/* Profil › Oturumlar yanıtı (profil_oturumlarim) */
const ot = oturumlariOku({ oturumlar: [
  { id: "a", ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)", ip: "203.0.113.7", baslangic: "2026-12-20T10:00:00Z", son: "2026-12-24T10:00:00Z", bu: true },
  { id: "", ua: "bozuk" }, null, { id: "b", ua: 5, ip: "", bu: "evet" },
], okunamadi: false });
esit("oturumlar: bozuk satır atlanır", ot.liste.map((o) => o.id), ["a", "b"]);
esit("oturumlar: alanlar", [ot.liste[0]?.bu, ot.liste[0]?.ip, ot.liste[1]?.ua, ot.liste[1]?.ip, ot.liste[1]?.bu], [true, "203.0.113.7", "", null, false]);
esit("oturumlar: okunamadı", oturumlariOku({ oturumlar: [], okunamadi: true }), { liste: [], okunamadi: true });
esit("oturumlar: boş yanıt", oturumlariOku(null), { liste: [], okunamadi: false });

console.log(`\n  CİHAZ SINAVI: ${gecti}/${gecti + kaldi}`);
if (kaldi) process.exit(1);
