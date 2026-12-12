/** İçerik güvenlik politikası sınavı (30m: çalışma anında kurulan politika). npx tsx src/lib/test-csp.ts */
import { panelCsp } from "./csp";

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
console.log(`CSP sınavı: ${ok}/${top}`);
if (ok !== top) process.exit(1);
