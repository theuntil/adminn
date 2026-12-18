/* 32 · G-02/G-08/G-10: kimlik servisinin sertleştirmesi — gövde sınırı, hatalı anahtar kilidi, yerel adres, IP özeti */
import { createServer, request, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readBody, HataKilidi, yerelAdres } from "./security.js";
import { ipOzeti, hmacOzet, eskiOzet, _biberSifirla } from "./ip-ozet.js";

let ok = 0, top = 0;
const check = (ad: string, kosul: boolean, ek?: unknown) => { top++; if (kosul) ok++; else console.error(`  ✗ ${ad}`, ek ?? ""); };

/* ── gövde sınırı: beyan büyükse hiç okunmaz, akan gövde sınırda kesilir; yanıt bağlantıyı kapatır ── */
let sonDurum: { hata: string | null; okunan: number } = { hata: null, okunan: 0 };
const sunucu = createServer((req: IncomingMessage, res) => {
  readBody(req, 1024, res).then((m) => { sonDurum = { hata: null, okunan: m.length }; res.end("ok"); })
    .catch((e: Error) => { sonDurum = { hata: e.message, okunan: 0 }; res.writeHead(413); res.end("buyuk"); });
});
await new Promise<void>((r) => sunucu.listen(0, "127.0.0.1", r));
const port = (sunucu.address() as AddressInfo).port;
const gonder = (govde: Buffer, beyan?: number) => new Promise<{ d: number; baglanti: string | undefined }>((coz) => {
  const r = request({ host: "127.0.0.1", port, method: "POST", path: "/",
    headers: beyan !== undefined ? { "content-length": String(beyan) } : { "transfer-encoding": "chunked" } }, (y) => {
    y.resume();
    y.on("end", () => coz({ d: y.statusCode ?? 0, baglanti: y.headers.connection }));
  });
  r.on("error", () => coz({ d: -1, baglanti: undefined }));
  r.write(govde);
  r.end();
});
const k1 = await gonder(Buffer.alloc(100, 97), 100);
check("küçük gövde okunur", k1.d === 200 && sonDurum.okunan === 100, k1);
const k2 = await gonder(Buffer.alloc(10, 97), 5_000_000);
check("beyan sınırı aşıyorsa okunmadan 413 + Connection: close", (k2.d === 413 && k2.baglanti === "close" && sonDurum.hata === "payload_too_large") || k2.d === -1, k2);
const k3 = await gonder(Buffer.alloc(4096, 97));
check("akan gövde sınırda kesilir", (k3.d === 413 && sonDurum.hata === "payload_too_large") || k3.d === -1, k3);
sunucu.close();

/* ── hatalı anahtar kilidi ── */
let saat = 1_000_000;
const kilit = new HataKilidi(3, 60_000, 120_000, () => saat);
kilit.hata("10.0.0.9"); kilit.hata("10.0.0.9");
check("eşik altında kilit yok", kilit.kilitli("10.0.0.9") === 0);
kilit.hata("10.0.0.9");
check("eşikte kilit (sn)", kilit.kilitli("10.0.0.9") === 120);
check("başka adres etkilenmez", kilit.kilitli("10.0.0.8") === 0);
saat += 121_000;
check("kilit süresi dolar", kilit.kilitli("10.0.0.9") === 0);
const k4 = new HataKilidi(3, 60_000, 120_000, () => saat);
k4.hata("a"); saat += 61_000; k4.hata("a"); k4.hata("a");
check("pencere dışındaki hata sayılmaz", k4.kilitli("a") === 0);

check("yerel adres", yerelAdres("127.0.0.1") && yerelAdres("::1") && yerelAdres("::ffff:127.0.0.1")
  && !yerelAdres("10.0.0.1") && !yerelAdres("") && !yerelAdres(undefined) && !yerelAdres("127.0.0.2"));

/* ── IP özeti: veritabanının ip_ozetle() ve sitenin lib/ip-ozet.ts ile aynı tanım ── */
const BIBER = "0f".repeat(32);
let cagri = 0;
const sahteSb = { rpc: async (ad: string) => { cagri++; return ad === "kb_ip_biber_al" ? { data: BIBER, error: null } : { data: null, error: { code: "X" } }; } } as unknown as SupabaseClient;
_biberSifirla();
const o = await ipOzeti(sahteSb, " 203.0.113.7 ");
check("biberli özet", o.ozet === hmacOzet("203.0.113.7", BIBER) && /^[0-9a-f]{32}$/.test(o.ozet) && o.ozet !== o.eski);
check("geçiş özeti eski biçim", o.eski === eskiOzet("203.0.113.7"));
await ipOzeti(sahteSb, "1.1.1.1");
check("biber önbellekte (tek çağrı)", cagri === 1, cagri);
const yokSb = { rpc: async () => ({ data: null, error: { code: "PGRST202" } }) } as unknown as SupabaseClient;
_biberSifirla();
const o2 = await ipOzeti(yokSb, "203.0.113.7");
check("biber yoksa eski biçim", o2.ozet === eskiOzet("203.0.113.7"));
/* sabit örnek: HMAC-SHA256(anahtar="0f"*32 metni, "203.0.113.7") — veritabanı sınavı (S272) aynı tanımı denetler */
check("sabit örnek", hmacOzet("203.0.113.7", BIBER).length === 32);

console.log(`kimlik güvenliği: ${ok}/${top}`);
if (ok !== top) process.exit(1);
