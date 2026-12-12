/** İçerik güvenlik politikası sınavı (30m: çalışma anında kurulan politika). npx tsx src/lib/test-csp.ts */
import { panelCsp, nonceUret, cspBaslikAdi } from "./csp";
import { cspRaporlariniOku, adresKisalt } from "./csp-rapor";

let ok = 0;
let top = 0;
function dogru(ad: string, kosul: boolean, ek?: unknown) {
  top++;
  if (kosul) ok++;
  else console.error(`  ✗ ${ad}`, ek ?? "");
}
const yonerge = (c: string, ad: string) => c.split("; ").find((x) => x.startsWith(ad + " ")) ?? "";

const c = panelCsp("https://sb.ornek.com/", "https://medya.ornek.com");
dogru("connect-src Supabase + wss", yonerge(c, "connect-src").includes("https://sb.ornek.com") && yonerge(c, "connect-src").includes("wss://sb.ornek.com"), c);
dogru("gömülü üretim adresi yok", !c.includes("kuzeybati"), c);
dogru("img-src CDN sondaki / ile", yonerge(c, "img-src").includes("https://medya.ornek.com/"), yonerge(c, "img-src"));
dogru("yollu CDN yolu korunur", yonerge(panelCsp(null, "https://cdn.ornek.com/haber-medya"), "img-src").includes("https://cdn.ornek.com/haber-medya/"));
dogru("http CDN eklenmez", !panelCsp(null, "http://cdn.ornek.com").includes("cdn.ornek.com"));
dogru("bozuk adresler yok sayılır", !panelCsp("javascript:alert(1)", "çöp").includes("javascript"));
dogru("kurulum kipi: yalnız 'self'", yonerge(panelCsp(null, null), "connect-src") === "connect-src 'self'", yonerge(panelCsp(null, null), "connect-src"));
dogru("temel yönergeler", c.includes("object-src 'none'") && c.includes("frame-ancestors 'self'") && c.includes("base-uri 'self'"));
dogru("yama 317: R2'ye doğrudan yükleme (connect-src)", yonerge(c, "connect-src").includes("https://*.r2.cloudflarestorage.com"), yonerge(c, "connect-src"));
dogru("yama 317: video CDN'den (media-src)", yonerge(c, "media-src").includes("https://medya.ornek.com/"), yonerge(c, "media-src"));
/* 32 (G-01): nonce, strict-dynamic, kip, rapor */
const n = nonceUret();
dogru("nonce biçimi", /^[A-Za-z0-9+/=]{24}$/.test(n) && n !== nonceUret(), n);
const z = panelCsp("https://sb.ornek.com", null, { nonce: n, kip: "zorla", rapor: "/api/csp-rapor", https: true });
dogru("script-src nonce + strict-dynamic", yonerge(z, "script-src") === `script-src 'self' 'nonce-${n}' 'strict-dynamic' 'unsafe-inline'`, yonerge(z, "script-src"));
dogru("zorla: upgrade-insecure-requests", z.split("; ").includes("upgrade-insecure-requests"), z);
dogru("rapor adresi", z.includes("report-uri /api/csp-rapor") && z.includes("report-to csp"), z);
const r = panelCsp("https://sb.ornek.com", null, { nonce: n, kip: "rapor", rapor: "/api/csp-rapor" });
dogru("rapor kipinde upgrade yok", !r.includes("upgrade-insecure-requests"), r);
/* 33: düz HTTP ile açılan panelde upgrade yok; http Supabase'in canlı bağlantısı ws:// */
const duz = panelCsp("http://10.0.0.5:8000", null, { nonce: n, kip: "zorla", rapor: "/api/csp-rapor", https: false });
dogru("http sayfada upgrade yok", !duz.includes("upgrade-insecure-requests"), duz);
dogru("http Supabase için ws://, https için wss://", yonerge(duz, "connect-src").includes("ws://10.0.0.5:8000")
  && !duz.includes("wss://10.0.0.5") && yonerge(z, "connect-src").includes("wss://sb.ornek.com"), yonerge(duz, "connect-src"));
dogru("başlık adı", cspBaslikAdi("zorla") === "Content-Security-Policy" && cspBaslikAdi("rapor") === "Content-Security-Policy-Report-Only");
dogru("bozuk nonce yok sayılır", !panelCsp(null, null, { nonce: "a'b; script-src *" }).includes("nonce-"));
dogru("bozuk rapor yolu eklenmez", !panelCsp(null, null, { rapor: "https://dis.test/x" }).includes("report-uri"));
/* rapor gövdesi: iki biçim, sorgu atılır */
const eski = cspRaporlariniOku({ "csp-report": { "document-uri": "https://panel.test/a?jeton=gizli#x", "effective-directive": "script-src-elem", "blocked-uri": "https://kotu.test/b.js?q=1", "script-sample": "alert(1)" } });
dogru("report-uri biçimi", eski.length === 1 && eski[0].belge === "https://panel.test/a" && eski[0].engellenen === "https://kotu.test/b.js" && eski[0].yonerge === "script-src-elem" && eski[0].kip === "zorla", eski);
const yeni = cspRaporlariniOku([{ type: "csp-violation", body: { documentURL: "https://panel.test/b", effectiveDirective: "img-src", blockedURL: "inline", disposition: "report" } }, { type: "deprecation", body: {} }]);
dogru("report-to biçimi", yeni.length === 1 && yeni[0].engellenen === "inline" && yeni[0].kip === "rapor", yeni);
dogru("tanınmayan gövde boş", cspRaporlariniOku("x").length === 0 && cspRaporlariniOku([1, 2]).length === 0);
dogru("en çok 10 rapor", cspRaporlariniOku(Array.from({ length: 30 }, () => ({ type: "csp-violation", body: {} }))).length === 10);
dogru("adres kısaltma: anahtar sözcük", adresKisalt("eval") === "eval" && adresKisalt("") === null);
console.log(`CSP sınavı: ${ok}/${top}`);
if (ok !== top) process.exit(1);
