/**
 * 53 · DEPOLAMA SİLME SINAVI — gerçek S3 istemcisi, yerel S3 taklidi (ağ dışarı çıkmaz).
 *
 * Taklit "katı" bir depo gibi davranır: çoklu silme isteği (POST ?delete) CRC32 sağlama başlığıyla
 * gelirse 501 NotImplemented döner (R2 ve birçok S3 uyumlu depo böyle reddediyordu). Silme artık tek
 * tek yapılmalı ve sonuç doğrulanmalı.
 *   çalıştır: npm run test:silme
 */
export {};
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";

const nesneler = new Map<string, { govde: Buffer; zaman: Date }>();
const inatci = new Set<string>();
let cokluIstek = 0;
let tekSilme = 0;

const govdeOku = (q: IncomingMessage) => new Promise<Buffer>((ok) => {
  const p: Buffer[] = [];
  q.on("data", (c: Buffer) => p.push(c));
  q.on("end", () => ok(Buffer.concat(p)));
});
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sunucu = createServer(async (q, r) => {
  const u = new URL(q.url ?? "/", "http://x");
  const parca = u.pathname.split("/").filter(Boolean);
  const anahtar = decodeURIComponent(parca.slice(1).join("/"));
  const govde = await govdeOku(q);
  if (q.method === "POST" && u.searchParams.has("delete")) {
    cokluIstek++;
    if (q.headers["x-amz-sdk-checksum-algorithm"] || q.headers["x-amz-checksum-crc32"]) {
      r.writeHead(501, { "content-type": "application/xml" })
        .end("<Error><Code>NotImplemented</Code><Message>Header 'x-amz-checksum-crc32' not implemented</Message></Error>");
      return;
    }
    r.writeHead(200, { "content-type": "application/xml" }).end("<DeleteResult/>");
    return;
  }
  if (q.method === "GET" && u.searchParams.get("list-type") === "2") {
    const onek = u.searchParams.get("prefix") ?? "";
    const enCok = Number(u.searchParams.get("max-keys") ?? 1000);
    const liste = [...nesneler.keys()].filter((k) => k.startsWith(onek)).sort().slice(0, enCok);
    const icerik = liste.map((k) => `<Contents><Key>${xml(k)}</Key><LastModified>${nesneler.get(k)!.zaman.toISOString()}</LastModified><Size>${nesneler.get(k)!.govde.length}</Size></Contents>`).join("");
    r.writeHead(200, { "content-type": "application/xml" })
      .end(`<?xml version="1.0" encoding="UTF-8"?><ListBucketResult><Name>kova</Name><Prefix>${xml(onek)}</Prefix><KeyCount>${liste.length}</KeyCount><MaxKeys>${enCok}</MaxKeys><IsTruncated>false</IsTruncated>${icerik}</ListBucketResult>`);
    return;
  }
  if (q.method === "PUT") { nesneler.set(anahtar, { govde, zaman: new Date() }); r.writeHead(200, { etag: '"e"' }).end(); return; }
  if (q.method === "HEAD") { r.writeHead(nesneler.has(anahtar) ? 200 : 404).end(); return; }
  if (q.method === "DELETE") {
    tekSilme++;
    if (!inatci.has(anahtar)) nesneler.delete(anahtar);
    r.writeHead(204).end();
    return;
  }
  r.writeHead(400).end();
});
await new Promise<void>((ok) => sunucu.listen(0, "127.0.0.1", () => ok()));
const PORT = (sunucu.address() as AddressInfo).port;

process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "a".repeat(60);
process.env.S3_ENDPOINT = `http://127.0.0.1:${PORT}`;
process.env.S3_BUCKET = "kova";
process.env.S3_ACCESS_KEY_ID = "sinama";
process.env.S3_SECRET_ACCESS_KEY = "sinama-gizli";
process.env.CDN_BASE = "https://medya.example.com";
process.env.SMTP_ENABLED = "false";
process.env.LOG_LEVEL = "error";

const D = await import("./storage.js");
const { StorageCleaner } = await import("./storage-cleaner.js");

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown) {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}
const koy = (...anahtarlar: string[]) => { for (const k of anahtarlar) nesneler.set(k, { govde: Buffer.from(k), zaman: new Date() }); };
const var_ = (k: string) => nesneler.has(k);
const H = "22222222-2222-4222-8222-222222222222";

/* tek dosya */
koy("varlik/m4x9k2-logo.webp", "varlik/baska.webp");
let silinen: string[] = [];
let n = await D.deleteByPrefix("varlik/m4x9k2-logo.webp", silinen);
check("tek dosya silindi, komşu kaldı", !var_("varlik/m4x9k2-logo.webp") && var_("varlik/baska.webp") && n === 1, { n, silinen });
check("silinen anahtar CDN temizliğine verildi", silinen.includes("varlik/m4x9k2-logo.webp"));

/* tek dosya + bot varyantları (işlenmiş panel yüklemesi) */
koy(`news/2026/12/20/${H}/a1.webp`, `news/2026/12/20/${H}/a1.webp/thumb.avif`, `news/2026/12/20/${H}/a1.webp/card.avif`, `news/2026/12/20/${H}/b2.webp`);
n = await D.deleteByPrefix(`news/2026/12/20/${H}/a1.webp`);
check("tek dosya varyantlarıyla silindi, haberin öbür dosyası kaldı",
  !var_(`news/2026/12/20/${H}/a1.webp`) && !var_(`news/2026/12/20/${H}/a1.webp/card.avif`) && var_(`news/2026/12/20/${H}/b2.webp`) && n === 3, n);

/* haber klasörü */
koy(`news/2026/12/20/${H}/v1.mp4`, `news/2026/12/20/${H}/v1-kapak.jpg`);
n = await D.deleteByPrefix(`news/2026/12/20/${H}/`);
check("haber klasörü boşaldı", [...nesneler.keys()].every((k) => !k.startsWith(`news/2026/12/20/${H}/`)) && n === 3, n);

/* bot klasörü (görsel ve video varyantları) */
koy("media/2026/12/20/AA1/R001/thumb.avif", "media/2026/12/20/AA1/R001/card.avif", "media/2026/12/20/AA1/R001/full.avif",
    "media/2026/12/20/AA1/V001/video.mp4", "media/2026/12/20/AA1/V001/poster-card.avif", "media/2026/12/20/AA1/R0010/full.avif");
n = await D.deleteByPrefix("media/2026/12/20/AA1/R001");
check("bot görsel klasörü silindi, benzer adlı klasör kaldı (R0010)",
  !var_("media/2026/12/20/AA1/R001/card.avif") && var_("media/2026/12/20/AA1/R0010/full.avif") && n === 3, n);
n = await D.deleteByPrefix("media/2026/12/20/AA1/V001");
check("video klasörü (video ve afiş) silindi", !var_("media/2026/12/20/AA1/V001/video.mp4") && !var_("media/2026/12/20/AA1/V001/poster-card.avif") && n === 2, n);

/* reklam (kg/) ve kişi klasörleri */
koy("kg/m4x9k2-5f3a1b2c3d.webp", "avatar/11111111-1111-4111-8111-111111111111/m4-profil.webp", "kapak/11111111-1111-4111-8111-111111111111/m4-kapak.jpg");
await D.deleteByPrefix("kg/m4x9k2-5f3a1b2c3d.webp");
await D.deleteByPrefix("avatar/11111111-1111-4111-8111-111111111111/m4-profil.webp");
await D.deleteByPrefix("kapak/11111111-1111-4111-8111-111111111111/m4-kapak.jpg");
check("reklam, avatar ve kapak silindi", !var_("kg/m4x9k2-5f3a1b2c3d.webp") && !var_("avatar/11111111-1111-4111-8111-111111111111/m4-profil.webp")
  && !var_("kapak/11111111-1111-4111-8111-111111111111/m4-kapak.jpg"));

/* olmayan dosya: hata değil */
n = await D.deleteByPrefix("varlik/zaten-yok.webp");
check("zaten silinmiş dosya hata vermez", n === 1);

/* çoklu silme hiç kullanılmadı (katı depo reddederdi) */
check("çoklu silme (DeleteObjects) hiç gönderilmedi", cokluIstek === 0, cokluIstek);
check("her dosya tek tek silindi", tekSilme >= 14, tekSilme);

/* doğrulama: depo "silindi" deyip dosyayı tutarsa iş başarısız */
koy("varlik/inatci.webp");
inatci.add("varlik/inatci.webp");
let hata: { code?: string; retryable?: boolean } | null = null;
try { await D.deleteByPrefix("varlik/inatci.webp"); } catch (e) { hata = e as { code?: string; retryable?: boolean }; }
check("silinmeyen dosya hatası: SILME_DOGRULANAMADI, yeniden denenir", hata?.code === "SILME_DOGRULANAMADI" && hata?.retryable === true, hata);
koy("media/2026/12/20/AA2/R001/full.avif");
inatci.add("media/2026/12/20/AA2/R001/full.avif");
hata = null;
try { await D.deleteByPrefix("media/2026/12/20/AA2/R001"); } catch (e) { hata = e as { code?: string }; }
check("boşalmayan klasör hatası", hata?.code === "SILME_DOGRULANAMADI", hata);
inatci.clear();

/* yeniden işleme yardımcısı da tek tek siler */
koy("media/2026/12/20/AA3/R001/thumb.webp", "media/2026/12/20/AA3/R001/card.webp");
n = await D.deletePrefix(["media/2026/12/20/AA3/R001/thumb.webp", "media/2026/12/20/AA3/R001/card.webp"]);
check("eski varyantlar silindi", n === 2 && !var_("media/2026/12/20/AA3/R001/card.webp"));

/* temizleyici: kuyruktan alır, siler, sonucu yazar; hata yeniden denenecek diye yazılır */
{
  koy("varlik/kuyruk-1.webp", `news/2026/12/21/${H}/k.webp`);
  koy("varlik/kuyruk-inatci.webp");
  inatci.add("varlik/kuyruk-inatci.webp");
  const bitenler: Array<{ id: number; ok: boolean; files: number; error: string | null }> = [];
  const sahte = {
    rpc: async (ad: string, arg: Record<string, unknown>) => {
      if (ad === "claim_storage_deletions") {
        return { data: [
          { d_id: 1, d_storage_key: "varlik/kuyruk-1.webp", d_article_id: null, d_reason: "site_settings.logo_light_key", d_attempts: 1 },
          { d_id: 2, d_storage_key: `news/2026/12/21/${H}/`, d_article_id: H, d_reason: "article_folder", d_attempts: 1 },
          { d_id: 3, d_storage_key: "varlik/kuyruk-inatci.webp", d_article_id: null, d_reason: "reklam_sil", d_attempts: 1 },
        ], error: null };
      }
      if (ad === "finish_storage_deletion") {
        bitenler.push({ id: Number(arg.p_id), ok: !!arg.p_ok, files: Number(arg.p_files), error: (arg.p_error as string | null) ?? null });
        return { data: null, error: null };
      }
      return { data: null, error: null };
    },
  };
  const cdnTemiz = { acik: false, temizle: async () => ({ temizlenen: 0 }) };
  const t = new StorageCleaner(sahte as never, cdnTemiz as never);
  const st = await t.run(50);
  const b = (id: number) => bitenler.find((x) => x.id === id);
  check("temizleyici: logo silindi ve 'silindi' yazıldı", b(1)?.ok === true && b(1)?.files === 1 && !var_("varlik/kuyruk-1.webp"), bitenler);
  check("temizleyici: haber klasörü silindi", b(2)?.ok === true && b(2)?.files === 1 && !var_(`news/2026/12/21/${H}/k.webp`), bitenler);
  check("temizleyici: silinemeyen iş başarısız yazıldı (yeniden denenecek)", b(3)?.ok === false && /duruyor/.test(b(3)?.error ?? ""), bitenler);
  check("temizleyici özeti", st.claimed === 3 && st.deleted === 2 && st.failed === 1, st);
  inatci.clear();
}

sunucu.close();
console.log(`\n  DEPOLAMA SİLME SINAVI: ${ok}/${top}`);
if (ok !== top) process.exit(1);
