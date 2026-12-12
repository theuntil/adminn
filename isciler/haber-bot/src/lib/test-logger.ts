import { log, configureLogger } from "./logger.js";
import { BotError } from "./errors.js";

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra?: unknown) {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  FAIL ${name}`, extra ?? ""); }
}

// stdout'u yakala
const lines: string[] = [];
const origOut = process.stdout.write.bind(process.stdout);
const origErr = process.stderr.write.bind(process.stderr);
function capture() {
  (process.stdout as any).write = (c: any) => { lines.push(String(c)); return true; };
  (process.stderr as any).write = (c: any) => { lines.push(String(c)); return true; };
}
function release() {
  (process.stdout as any).write = origOut;
  (process.stderr as any).write = origErr;
}

configureLogger("debug", "test", "json");  // maskeleme testi JSON üzerinden

console.log("\n=== SIR MASKELEME ===");
lines.length = 0; capture();
log.info("m", {
  password: "S1", SMTP_PASS: "S2", apiKey: "S3", secretAccessKey: "S4",
  authorization: "Bearer S5", token: "S6",
  url: "https://x/rss?UserPassword=S7&UserCode=S8",
  nested: { service_role_key: "S9" },
  S3_SECRET_ACCESS_KEY: "S10", IHA_USER_PASSWORD: "S11", accessToken: "S12",
  key: "alert-recovery", bucket: "haber-medya",
  haberKodu: "20260822AW772681", storageKey: "media/2026/08/x", monkey: "ok",
});
release();
const out = lines.join("");

for (let i = 1; i <= 12; i++) {
  check(`sır S${i} sızmadı`, !out.includes(`"S${i}"`) && !out.includes(`=S${i}`), out.slice(0, 200));
}

const parsed = JSON.parse(out.trim());
check("key teşhis için görünür", parsed.key === "alert-recovery", parsed.key);
check("bucket görünür", parsed.bucket === "haber-medya");
check("haberKodu görünür", parsed.haberKodu === "20260822AW772681");
check("storageKey görünür", parsed.storageKey === "media/2026/08/x");
check("monkey yanlışlıkla maskelenmedi", parsed.monkey === "ok", parsed.monkey);
check("URL parametreleri maskelendi", parsed.url.includes("UserPassword=***"));

console.log("\n=== HATA BAĞLAMI GÖRÜNÜR ===");
lines.length = 0; capture();
log.error("hata", {
  err: new BotError("Yanıt XML'e benzemiyor", {
    kind: "feed_fetch", code: "NOT_XML",
    context: { preview: "Lutfen 30 saniye bekleyiniz", bytes: 42 },
  }),
});
release();
const errOut = JSON.parse(lines.join("").trim());
check("hata kodu görünür", errOut.err.code === "NOT_XML", errOut.err.code);
check("context görünür (teşhis şart)", errOut.err.context !== undefined, errOut.err);
check("preview okunabiliyor",
  errOut.err.context?.preview?.includes("30 saniye"), errOut.err.context);

console.log("\n=== DEĞERDEN TANINAN SIRLAR (yama 277) ===");
/*
 * ⚠ SAHTE SIRLAR ÇALIŞIRKEN BİRLEŞTİRİLİYOR: kaynakta düz yazılsalar
 *   teslimdeki sır taraması (ve GitHub'ın push koruması) bunları
 *   gerçek anahtar sanıyor. Hiçbiri geçerli bir anahtar değil.
 */
const sahte = (...p: string[]) => p.join("");
const JWT_BAS = sahte("ey", "JhbGciOiJIUzI1NiJ9");
lines.length = 0; capture();
log.error("Yetkisiz yanıt: Bearer abcDEF1234567890xyz", {
  mesaj: "Incorrect API key provided: " + sahte("sk-", "proj-abc1", "*".repeat(36), "wxyz"),
  eski: sahte("sk-", "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghij"),
  ant: sahte("sk-", "ant-api03-", "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789"),
  piyasa: "anahtar " + sahte("mk_", "live_", "9f8e7d6c5b4a3210") + " reddedildi",
  jwt: [JWT_BAS, sahte("ey", "Jyb2xlIjoic2VydmljZV9yb2xlIn0"), "c2lnbmF0dXJlLXNhaHRl"].join("."),
  basic: 'istek: {"Authorization": "Basic dXNlcjpwYXJvbGE="}',
  adres: "https://kullanici:gizliParola@api.aa.com.tr/abone/search",
  err: new BotError("401 Bearer " + [JWT_BAS, sahte("ey", "JzdWIiOiJ4eXoxMjMifQ"), "aW1jYS1zaWduYXR1cmU"].join("."), {
    kind: "feed_fetch", code: "HTTP_401",
  }),
  slug: "fenerbahce-sk-basketbol-takimi-yeni-sezona-hazir",
  baslik: "Basic bilgiler: authentication akisi",
  dosya: "media/2026/11/sk-1234-kapak.webp",
});
release();
const sirOut = lines.join("");
const sirJ = JSON.parse(sirOut.trim());
for (const [ad, parca] of [
  ["Bearer (ileti)", "abcDEF1234567890xyz"],
  ["OpenAI 401 yarı açık", "sk-proj-abc1"],
  ["OpenAI eski", "ABCDEFGHIJKLMNOP"],
  ["Anthropic", "AbCdEfGhIjKlMnOp"],
  ["MarketCore", "9f8e7d6c5b4a3210"],
  ["JWT", "c2lnbmF0dXJlLXNhaHRl"],
  ["Basic", "dXNlcjpwYXJvbGE="],
  ["URL parolası", "gizliParola"],
  ["hata iletisindeki JWT", "aW1jYS1zaWduYXR1cmU"],
] as const) {
  check(`${ad} sızmadı`, !sirOut.includes(parca), sirOut.slice(0, 300));
}
check("slug bozulmadı", sirJ.slug === "fenerbahce-sk-basketbol-takimi-yeni-sezona-hazir", sirJ.slug);
check("düz metin bozulmadı", sirJ.baslik === "Basic bilgiler: authentication akisi", sirJ.baslik);
check("dosya yolu bozulmadı", sirJ.dosya === "media/2026/11/sk-1234-kapak.webp", sirJ.dosya);
check("URL kullanıcı adı görünür (teşhis)", String(sirJ.adres).includes("//kullanici:***@api.aa.com.tr"), sirJ.adres);
check("hata kodu hâlâ görünür", sirJ.err?.code === "HTTP_401", sirJ.err);

console.log(`\n${"=".repeat(40)}\nGEÇTİ: ${pass}   KALDI: ${fail}\n`);
process.exit(fail === 0 ? 0 : 1);
