/**
 * Sistem sınavı (30c; 30m'de güncellendi): log maskesi + süreç yöneticisi.
 *
 *   npx tsx src/lib/test-sistem.ts
 *
 * Süreç yöneticisi gerçek uygulamalar yerine geçici bir klasördeki
 * taslak süreçlerle çalıştırılıyor (panel, bot, kimlik). Denenenler:
 *   · üç süreç başlıyor, iç sağlık ucu durumlarını veriyor
 *   · 30m: eski ortamdaki Supabase ve kasa anahtarı /app/veri'ye taşınıyor
 *   · panel İZİN LİSTESİYLE: service_role, kasa, SMTP, FCM, S3 ve eski
 *     MAIL_API_KEY görmüyor; açılış başına iç sırları görüyor; kimlik
 *     kasa görmüyor; bot hepsini görüyor
 *   · çöken süreç yeniden başlatılıyor ve sayaç artıyor
 *   · loglar önekli ve süreç başına dosyada
 *   · SIGTERM'de hepsi kapanıyor, yönetici 0 ile çıkıyor
 * Ağ yok, Docker yok; yalnız Node.
 */
import { spawn } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { satirMaskele } from "./log-maske";

let ok = 0;
let top = 0;
function dogru(ad: string, kosul: boolean, ek?: unknown) {
  top++;
  if (kosul) ok++;
  else console.error(`  ✗ ${ad}`, ek ?? "");
}

/* ── 1) Log maskesi ─────────────────────────────────────────────── */

/*
 * ⚠ SAHTE DEĞERLER ÇALIŞMA ANINDA KURULUYOR: dosyada gerçek anahtar biçiminde
 *   metin durmasın (sır taraması ve depo tarayıcıları yanlış alarm vermesin).
 */
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = [b64({ alg: "HS256", typ: "JWT" }), b64({ role: "sahte" }), "c2lnbmF0dXJlLXNhaHRl"].join(".");
const skAnahtar = ["sk", "proj", "ABCDEFGHIJKLMNOPQRSTUVWX"].join("-");
const awsAnahtar = "AKIA" + "ABCDEFGHIJKLMNOP";
dogru("jwt maskeleniyor", !satirMaskele(`anahtar ${jwt} bitti`).includes("eyJ"));
dogru("Bearer maskeleniyor", satirMaskele("Authorization: Bearer abcdefghijklmnopqrstuvwxyz012345").includes("Bearer «gizli»"));
dogru("Supabase sb_secret_ anahtarı maskeleniyor", !satirMaskele("key=sb_secret_AbCdEfGh12345678_xyz hata").includes("AbCdEfGh12345678"));
dogru("kasa anahtarı maskeleniyor", !satirMaskele("KB_KASA_ANAHTARI=kbk1.QUJDREVGR0hJSktM.xyz").includes("QUJD"));
dogru("sk- anahtarı maskeleniyor", !satirMaskele(`key ${skAnahtar}`).includes("ABCDEFGHIJ"));
dogru("AKIA maskeleniyor", !satirMaskele(`id ${awsAnahtar} son`).includes("AKIAABCD"));
dogru("parola=… maskeleniyor", satirMaskele("smtp password=Gizli123! hata") === "smtp password=*** hata");
dogru("json parola maskeleniyor", !satirMaskele('{"pass":"Gizli123"}').includes("Gizli123"));
dogru("sıradan satır değişmiyor", satirMaskele("[bot] • Haber turu bitti  yeni=3 süre=1.2s") === "[bot] • Haber turu bitti  yeni=3 süre=1.2s");
dogru("tokens= sayısı değişmiyor", satirMaskele("ai tokens=1234 maliyet=0.01") === "ai tokens=1234 maliyet=0.01");

/* ── 2) Süreç yöneticisi ────────────────────────────────────────── */

const YONETICI = resolve(dirname(fileURLToPath(import.meta.url)), "../../calistir/yonetici.mjs");

/**
 * Taslak süreç: ortamın adlarını dosyaya yazar, istenirse ilk açılışta çöker, SIGTERM'de çıkar.
 * 30m: panel izin listesiyle ortam aldığından dizin betiğe gömülü (ortamdan değil).
 */
function taslak(ad: string, port: string | null, ilkteCok = false, dizinYolu = ""): string {
  return `
const fs = require("node:fs");
const http = require("node:http");
const dizin = ${JSON.stringify(dizinYolu)};
fs.writeFileSync(dizin + "/${ad}.ortam", Object.keys(process.env).sort().join("\\n"));
const isaret = dizin + "/${ad}.coktu";
if (${ilkteCok} && !fs.existsSync(isaret)) { fs.writeFileSync(isaret, "1"); console.error("${ad} çöktü (bilerek)"); process.exit(3); }
console.log("${ad} başladı");
${port ? `http.createServer((q, r) => { r.writeHead(200); r.end("ok"); }).listen(Number(process.env.${port}), "127.0.0.1");` : "setInterval(() => {}, 1000);"}
process.on("SIGTERM", () => { console.log("${ad} kapanıyor"); process.exit(0); });
`;
}

async function bekle(ms: number) { await new Promise((r) => setTimeout(r, ms)); }

async function saglik(port: number): Promise<{ kapaniyor: boolean; surecler: Array<{ ad: string; calisiyor: boolean; yeniden_baslatma: number }> } | null> {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/saglik`, { signal: AbortSignal.timeout(1000) });
    return (await r.json()) as never;
  } catch { return null; }
}

async function yoneticiSinavi() {
  const kok = mkdtempSync(join(tmpdir(), "kb-yonetici-"));
  const taslakDizin = join(kok, "taslak");
  mkdirSync(taslakDizin);
  mkdirSync(join(kok, "panel"), { recursive: true });
  mkdirSync(join(kok, "isciler/haber-bot/dist"), { recursive: true });
  mkdirSync(join(kok, "isciler/kimlik/dist"), { recursive: true });
  writeFileSync(join(kok, "panel/server.js"), taslak("panel", "PORT", false, taslakDizin));
  writeFileSync(join(kok, "isciler/haber-bot/dist/index.js"), taslak("bot", "HEALTH_PORT", true, taslakDizin));
  writeFileSync(join(kok, "isciler/kimlik/dist/index.js"), taslak("kimlik", "PORT", false, taslakDizin));
  /* root olarak koşunca süreçler ayrı kullanıcılarla çalışır: taslak dosyaları herkese açık */
  for (const d of [kok, taslakDizin, join(kok, "panel"), join(kok, "isciler"), join(kok, "isciler/haber-bot"),
    join(kok, "isciler/haber-bot/dist"), join(kok, "isciler/kimlik"), join(kok, "isciler/kimlik/dist")]) chmodSync(d, 0o777);

  const taban = 39000 + Math.floor(Math.random() * 500) * 4;
  const saglikPort = taban;
  const ortam: NodeJS.ProcessEnv = {
    NODE_ENV: "test",
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    YONETIM_KOK: kok,
    LOG_DIZIN: join(kok, "loglar"),
    VERI_DIZIN: join(kok, "veri"),
    TMP_DIR: join(kok, "tmp"),
    YONETICI_SAGLIK_PORT: String(saglikPort),
    PANEL_PORT: String(taban + 1),
    HEALTH_PORT: String(taban + 2),
    KIMLIK_PORT: String(taban + 3),
    KAPANMA_SURESI_MS: "8000",
    /* sahte değerler — yalnız kimin gördüğünü ölçmek için (30m: eski ortam → /app/veri'ye taşınır) */
    SUPABASE_URL: "http://127.0.0.1:1",
    SUPABASE_ANON_KEY: "anon-sahte-anahtar-0123456789",
    SUPABASE_SERVICE_ROLE_KEY: "service-sahte-anahtar-0123456789",
    KB_KASA_ANAHTARI: "kbk1." + "A".repeat(60),
    SMTP_PASS: "smtp-sahte",
    FCM_PRIVATE_KEY: "fcm-sahte",
    MAIL_API_KEY: "mail-sahte",
    S3_SECRET_ACCESS_KEY: "s3-sahte",
    ISCI_BOT_NICE: "5",
  };
  const cocuk = spawn(process.execPath, [YONETICI], { env: ortam, stdio: ["ignore", "pipe", "pipe"] });
  let cikti = "";
  cocuk.stdout.on("data", (b: Buffer) => { cikti += b.toString(); });
  cocuk.stderr.on("data", (b: Buffer) => { cikti += b.toString(); });
  const cikis = new Promise<number | null>((r) => cocuk.on("exit", (kod) => r(kod)));

  try {
    /* bot ilk açılışta çöküyor; 1 sn geri çekilmeyle yeniden başlıyor */
    let d = null;
    for (let i = 0; i < 40; i++) {
      await bekle(250);
      d = await saglik(saglikPort);
      if (d && d.surecler.every((s) => s.calisiyor) && d.surecler.find((s) => s.ad === "bot")?.yeniden_baslatma) break;
    }
    dogru("sağlık ucu yanıt veriyor", d !== null, cikti);
    dogru("üç süreç çalışıyor", Boolean(d && d.surecler.length === 3 && d.surecler.every((s) => s.calisiyor)), d);
    const botD = d?.surecler.find((s) => s.ad === "bot");
    dogru("çöken bot yeniden başlatıldı", (botD?.yeniden_baslatma ?? 0) >= 1, botD);

    const oku = (ad: string) => existsSync(join(taslakDizin, `${ad}.ortam`)) ? readFileSync(join(taslakDizin, `${ad}.ortam`), "utf8").split("\n") : [];
    const panel = oku("panel");
    const bot = oku("bot");
    const kimlik = oku("kimlik");
    dogru("panel ortamı okundu", panel.length > 3, panel);
    for (const yasak of ["SUPABASE_SERVICE_ROLE_KEY", "KB_KASA_ANAHTARI", "SMTP_PASS", "FCM_PRIVATE_KEY", "MAIL_API_KEY", "S3_SECRET_ACCESS_KEY", "KOPRU_KIMLIK_SIRRI"]) {
      dogru(`panel ${yasak} görmüyor`, !panel.includes(yasak));
    }
    for (const izinli of ["SUPABASE_URL", "SUPABASE_ANON_KEY", "MAIL_API_URL", "PORT", "KIMLIK_IC_SIRRI", "POSTA_KOPRU_SIRRI", "KB_YONETICI_SIRRI"]) {
      dogru(`panel ${izinli} görüyor`, panel.includes(izinli));
    }
    for (const gerekli of ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_ANON_KEY", "KB_KASA_ANAHTARI", "SMTP_PASS", "FCM_PRIVATE_KEY", "S3_SECRET_ACCESS_KEY", "HEALTH_PORT", "REDIS_URL", "KOPRU_KIMLIK_SIRRI"]) {
      dogru(`bot ${gerekli} görüyor`, bot.includes(gerekli));
    }
    dogru("kimlik kasa görmüyor", !kimlik.includes("KB_KASA_ANAHTARI"));
    dogru("kimlik FCM görmüyor", !kimlik.includes("FCM_PRIVATE_KEY"));
    dogru("kimlik service_role görüyor", kimlik.includes("SUPABASE_SERVICE_ROLE_KEY"));
    dogru("kimlik TRUST_PROXY_HOPS alıyor", kimlik.includes("TRUST_PROXY_HOPS"));
    dogru("kimlik iç sırları alıyor (panel ve köprü)", kimlik.includes("KIMLIK_IC_SIRRI") && kimlik.includes("KOPRU_KIMLIK_SIRRI"));
    dogru("kimlik eski MAIL_API_KEY'i alıyor (eski web)", kimlik.includes("MAIL_API_KEY"));
    /* 30m: eski ortam /app/veri'ye taşındı (yalnız root okur) */
    const veri = join(kok, "veri");
    dogru("Supabase bağlantısı diske taşındı", existsSync(join(veri, "baglanti.json"))
      && JSON.parse(readFileSync(join(veri, "baglanti.json"), "utf8")).supabase?.url === "http://127.0.0.1:1");
    dogru("kasa anahtarı diske taşındı (0600)", existsSync(join(veri, "kasa.anahtar"))
      && (statSync(join(veri, "kasa.anahtar")).mode & 0o777) === 0o600);
    dogru("ortamdan taşındı iletisi", /ortamdan diske taşındı/.test(cikti), cikti.slice(0, 600));
    for (const ic of ["YONETICI_SAGLIK_PORT", "PANEL_PORT", "KIMLIK_PORT", "KAPANMA_SURESI_MS", "ISCI_BOT_NICE"]) {
      dogru(`${ic} süreçlere geçmiyor`, !panel.includes(ic) && !bot.includes(ic) && !kimlik.includes(ic));
    }

    dogru("konsol satırları önekli", /\[panel\] panel başladı/.test(cikti) && /\[bot\] bot başladı/.test(cikti), cikti);
    const botLog = join(kok, "loglar/bot.log");
    dogru("bot log dosyası var", existsSync(botLog));
    dogru("bot logunda çökme satırı var", existsSync(botLog) && readFileSync(botLog, "utf8").includes("çöktü (bilerek)"));

    cocuk.kill("SIGTERM");
    const kod = await Promise.race([cikis, bekle(12_000).then(() => "zaman aşımı" as const)]);
    dogru("SIGTERM'de yönetici 0 ile çıkıyor", kod === 0, kod);
    dogru("süreçler düzgün kapandı", /panel kapanıyor/.test(cikti) && /kimlik kapanıyor/.test(cikti), cikti.slice(-600));
    dogru("sağlık ucu kapandı", (await saglik(saglikPort)) === null);
  } finally {
    if (cocuk.exitCode === null) cocuk.kill("SIGKILL");
    rmSync(kok, { recursive: true, force: true });
  }
}

yoneticiSinavi()
  .then(() => {
    console.log(`Sistem sınavı: ${ok}/${top}`);
    if (ok !== top) process.exit(1);
  })
  .catch((e) => { console.error(e); process.exit(1); });
