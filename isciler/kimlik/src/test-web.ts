/* ══════════════════════════════════════════════════════════════
   WEB SİTESİ BAĞLANTISI SINAVI (30m)       çalıştır: npm run test:web

   Arayanın kimliği (panel iç sırrı / eşleşmiş site / eski anahtar),
   önbellek ve kesme, eşleştirme ucu, ayar paketi (sahte köprü).
   Ağ yok: veritabanı sahte, köprü yerel sunucu.
   ══════════════════════════════════════════════════════════════ */
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

const PANEL = "p".repeat(64);
const ESKI = "eski-posta-anahtari-0123456789";
const KOPRU = "k".repeat(64);
process.env.SUPABASE_URL = "https://x.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJ" + "s".repeat(60);
process.env.KIMLIK_IC_SIRRI = PANEL;
process.env.MAIL_API_KEY = ESKI;
process.env.KOPRU_KIMLIK_SIRRI = KOPRU;

/* sahte köprü (bot) */
let paketIstek = 0;
let tasimaGovde: unknown = null;
const kopru = createServer((req, res) => {
  let g = "";
  req.on("data", (p) => (g += p));
  req.on("end", () => {
    if (req.headers["x-kb-kopru"] !== KOPRU) { res.writeHead(401); res.end("{}"); return; }
    res.writeHead(200, { "content-type": "application/json" });
    if (req.url === "/ic/v1/web-paketi") { paketIstek++; res.end(JSON.stringify({ surum: 1, genel: { siteUrl: "https://site" } })); return; }
    if (req.url === "/ic/v1/web-tasima") { tasimaGovde = JSON.parse(g); res.end(JSON.stringify({ skor: "tasindi" })); return; }
    res.end("{}");
  });
});
await new Promise<void>((ok) => kopru.listen(0, "127.0.0.1", ok));
process.env.KOPRU_URL = `http://127.0.0.1:${(kopru.address() as AddressInfo).port}`;

const W = await import("./web.js");
const A = await import("./api.js");

let ok = 0;
let top = 0;
function check(ad: string, kosul: boolean, ek?: unknown): void {
  top++;
  if (kosul) { ok++; return; }
  console.log(`  ✗ ${ad}`, ek ?? "");
}

/* sahte veritabanı */
const SITE_ID = "11111111-2222-3333-4444-555555555555";
const SIR = "S".repeat(43);
let gecerli = true;
let rpcHata = false;
const cagri: Record<string, number> = {};
const sb = {
  rpc: async (ad: string, a: Record<string, unknown>) => {
    cagri[ad] = (cagri[ad] ?? 0) + 1;
    if (rpcHata) return { data: null, error: { code: "08006", message: "bağlantı" } };
    if (ad === "kb_web_istemci_dogrula") return { data: gecerli && a.p_id === SITE_ID, error: null };
    if (ad === "kb_web_eslesme_tamamla") {
      return { data: a.p_kod === "KBW-AAAA-BBBB-CCCC-DDDD" ? { ok: true, istemci: SITE_ID } : { ok: false, sebep: "kod_yanlis" }, error: null };
    }
    if (ad === "kb_web_istemci_ekle_eski") return { data: { ok: true, istemci: SITE_ID }, error: null };
    return { data: null, error: { code: "PGRST202", message: "yok" } };
  },
};
let saat = 1_000_000;
W.webBagla(sb as never, () => saat);

/* ── arayan ── */
check("panel iç sırrı (yerel bağlantı)", (await W.arayanBul(PANEL, "10.0.0.1", null, "127.0.0.1"))?.tur === "panel"
  && (await W.arayanBul(PANEL, "10.0.0.1", null, "::ffff:127.0.0.1"))?.tur === "panel");
/* 32 (G-08): paylaşılan ağdan (ya da bağlantı adresi bilinmeden) panel sırrı geçmez */
check("panel iç sırrı uzaktan reddedilir", (await W.arayanBul(PANEL, "10.0.0.1", null, "10.0.0.1")) === null
  && (await W.arayanBul(PANEL, "10.0.0.1")) === null);
check("eski MAIL_API_KEY", (await W.arayanBul(ESKI, "10.0.0.1"))?.tur === "eski");
check("boş / uzun / yanlış reddi", (await W.arayanBul("", "x")) === null && (await W.arayanBul("a".repeat(301), "x")) === null
  && (await W.arayanBul("yanlis-anahtar", "x")) === null);
const SITE = `kbw1.${SITE_ID}.${SIR}`;
check("site anahtarı", (await W.arayanBul(SITE, "10.0.0.2"))?.tur === "web");
check("site anahtarı önbellekte (ikinci kez veritabanı yok)", (await W.arayanBul(SITE, "10.0.0.2"))?.tur === "web" && cagri.kb_web_istemci_dogrula === 1);
gecerli = false;
check("kesilen site 30 sn içinde hâlâ önbellekte", (await W.arayanBul(SITE, "10.0.0.2"))?.tur === "web");
saat += 31_000;
check("30 sn sonra kesilen site reddedilir", (await W.arayanBul(SITE, "10.0.0.2")) === null);
gecerli = true; saat += 11_000; rpcHata = true;
let gecici = false;
try { await W.arayanBul(SITE, "10.0.0.2"); } catch (e) { gecici = e instanceof W.GeciciHata; }
check("veritabanı hatası: GeciciHata (401 değil)", gecici);
rpcHata = false;
check("hata önbelleğe yazılmadı", (await W.arayanBul(SITE, "10.0.0.2"))?.tur === "web");
check("biçimsiz kbw1 reddi", (await W.arayanBul(`kbw1.${SITE_ID}.kisa`, "x")) === null && (await W.arayanBul(`kbw1.xyz.${SIR}`, "x")) === null);

/* hesap silme: yalnız panel (sahte yönetici API'si; çağrılırsa sayılır) */
let silme = 0;
const silSb = {
  rpc: sb.rpc,
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
  auth: { admin: { deleteUser: async () => { silme++; return { data: {}, error: null }; } } },
};

/* ── uçlar: gerçek HTTP sunucusu ── */
const sunucu = createServer((req, res) => {
  const yol = (req.url ?? "").split("?")[0];
  const p = yol === "/web/v1/eslestir" ? W.handleEslestir(req, res)
    : yol === "/web/v1/yapilandirma" ? W.handleYapilandirma(req, res)
    : yol === "/web/v1/tasima" ? W.handleWebTasima(req, res)
    : yol === "/api/auth/delete-user" ? A.handleDeleteUser(req, res, silSb as never) : Promise.resolve(res.end());
  p.catch((e) => { res.writeHead(500); res.end(String(e)); });
});
await new Promise<void>((okk) => sunucu.listen(0, "127.0.0.1", okk));
const port = (sunucu.address() as AddressInfo).port;
const iste = async (yol: string, govde: unknown, anahtar?: string) => {
  const r = await fetch(`http://127.0.0.1:${port}${yol}`, {
    method: "POST", headers: { "content-type": "application/json", ...(anahtar ? { "x-api-key": anahtar } : {}) },
    body: JSON.stringify(govde),
  });
  return { d: r.status, j: (await r.json().catch(() => null)) as Record<string, unknown> | null };
};
const OZET = "a".repeat(64);
check("eşleştirme: özet biçimi", (await iste("/web/v1/eslestir", { kod: "x", sir_ozet: "kisa" })).d === 400);
check("eşleştirme: yanlış kod 403", (await iste("/web/v1/eslestir", { kod: "KBW-0000-0000-0000-0000", sir_ozet: OZET })).j?.sebep === "kod_yanlis");
const e = await iste("/web/v1/eslestir", { kod: "KBW-AAAA-BBBB-CCCC-DDDD", sir_ozet: OZET, adres: "https://site.ornek.com" });
check("eşleştirme: doğru kod", e.d === 200 && e.j?.istemci === SITE_ID);
check("eşleştirme: kodsuz ve anahtarsız 401", (await iste("/web/v1/eslestir", { sir_ozet: OZET })).d === 401);
check("eşleştirme: panel sırrı kodsuz eşleşemez", (await iste("/web/v1/eslestir", { sir_ozet: OZET }, PANEL)).d === 401);
check("eşleştirme: eski anahtarla kodsuz", (await iste("/web/v1/eslestir", { sir_ozet: OZET }, ESKI)).j?.istemci === SITE_ID);
let limit = 0;
for (let i = 0; i < 8; i++) if ((await iste("/web/v1/eslestir", { kod: "x", sir_ozet: OZET })).d === 429) limit++;
check("eşleştirme: IP başına 10 / 10 dk", limit >= 2, limit);

check("paket: anahtarsız 401", (await iste("/web/v1/yapilandirma", {})).d === 401);
check("paket: panel sırrı alamaz", (await iste("/web/v1/yapilandirma", {}, PANEL)).d === 401);
check("paket: eski anahtar alamaz", (await iste("/web/v1/yapilandirma", {}, ESKI)).d === 401);
const p1 = await iste("/web/v1/yapilandirma", {}, SITE);
check("paket: site alır", p1.d === 200 && (p1.j?.genel as { siteUrl?: string })?.siteUrl === "https://site");
await iste("/web/v1/yapilandirma", {}, SITE);
check("paket: 15 sn önbellek", paketIstek === 1);
const t = await iste("/web/v1/tasima", { skor: { anahtar: "x" } }, SITE);
check("taşıma: köprüye gider", t.j?.skor === "tasindi" && JSON.stringify(tasimaGovde) === JSON.stringify({ skor: { anahtar: "x" } }));
check("taşıma: eski anahtarla olmaz", (await iste("/web/v1/tasima", {}, ESKI)).d === 401);
const U = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const s1 = await iste("/api/auth/delete-user", { user_id: U }, SITE);
check("hesap silme: site anahtarıyla 401 (yalnız panel)", s1.d === 401 && silme === 0, s1.d);
const s2 = await iste("/api/auth/delete-user", { user_id: U }, PANEL);
check("hesap silme: panel sırrı kapıdan geçer", s2.d !== 401 && s2.d !== 403, s2.d);
W._webSifirla(); rpcHata = true;
const g503 = await iste("/web/v1/yapilandirma", {}, SITE);
check("paket: veritabanı yanıt vermezse 503 (site kapanmaz)", g503.d === 503 && g503.j?.error === "gecici", g503.d);
rpcHata = false;

sunucu.close();
kopru.close();
console.log(`web bağlantısı: ${ok}/${top}`);
if (ok !== top) process.exit(1);
