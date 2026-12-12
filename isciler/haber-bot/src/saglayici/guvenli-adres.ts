/**
 * Dış adres güvenliği (yama 278) — SSRF'e karşı.
 *
 * ┌─ NEDEN ───────────────────────────────────────────────────────┐
 * │ İHA dışındaki sağlayıcılarla bot artık panelde yazılan adres-  │
 * │ lere (RSS) ve akışın içindeki medya adreslerine gidiyor. Kötü  │
 * │ niyetli bir akış `<enclosure url="http://10.0.0.5/…">` ya da    │
 * │ `http://169.254.169.254/` (bulut üst verisi) koyabilir; bot     │
 * │ sunucunun iç ağına istek atmış olur.                           │
 * │ Kural: yalnız http(s), kullanıcı:parola yok, alışılmadık port   │
 * │ yok, IP'si ÖZEL/YEREL olan adres yok (DNS çözülüp bakılıyor).   │
 * └──────────────────────────────────────────────────────────────┘
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { BotError, type FailureKind } from "../lib/errors.js";

function ipv4Sayi(ip: string): number {
  return ip.split(".").reduce((a, p) => (a << 8) + Number(p), 0) >>> 0;
}

function ipv4Ozel(ip: string): boolean {
  const n = ipv4Sayi(ip);
  const ag = (taban: string, bit: number) => {
    const m = bit === 0 ? 0 : (0xffffffff << (32 - bit)) >>> 0;
    return (n & m) === (ipv4Sayi(taban) & m);
  };
  return ag("0.0.0.0", 8) || ag("10.0.0.0", 8) || ag("100.64.0.0", 10) || ag("127.0.0.0", 8)
    || ag("169.254.0.0", 16) || ag("172.16.0.0", 12) || ag("192.0.0.0", 24) || ag("192.0.2.0", 24)
    || ag("192.168.0.0", 16) || ag("198.18.0.0", 15) || ag("198.51.100.0", 24)
    || ag("203.0.113.0", 24) || ag("224.0.0.0", 4) || ag("240.0.0.0", 4);
}

export function ozelIp(ip: string): boolean {
  const t = ip.replace(/^\[|\]$/g, "").toLowerCase();
  const tur = isIP(t);
  if (tur === 4) return ipv4Ozel(t);
  if (tur === 6) {
    if (t === "::" || t === "::1") return true;
    const eslenik = t.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (eslenik) return ipv4Ozel(eslenik[1]);
    return /^(fc|fd)/.test(t) || /^fe[89ab]/.test(t) || /^ff/.test(t) || t.startsWith("64:ff9b:")
      || t.startsWith("2001:db8");
  }
  return true; /* IP değilse güvenli sayma (çağıran çözmeli) */
}

/** Biçim denetimi (DNS'siz). Geçerse URL döner. */
export function adresBicimi(ham: string, kind: FailureKind = "feed_fetch"): URL {
  let u: URL;
  try { u = new URL(ham); } catch {
    throw new BotError("Adres geçersiz", { kind, retryable: false, code: "BAD_URL" });
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    throw new BotError(`İzin verilmeyen protokol: ${u.protocol}`, { kind, retryable: false, code: "BAD_PROTOCOL" });
  }
  if (u.username || u.password) {
    throw new BotError("Adreste kullanıcı adı/parola olamaz", { kind, retryable: false, code: "BAD_URL" });
  }
  if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) {
    throw new BotError(`İzin verilmeyen port: ${u.port}`, { kind, retryable: false, code: "BAD_PORT" });
  }
  const h = u.hostname.replace(/^\[|\]$/g, "");
  if (isIP(h) && ozelIp(h)) {
    throw new BotError("Özel ağ adresine istek yasak", { kind, retryable: false, code: "PRIVATE_ADDRESS" });
  }
  if (/^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i.test(h) || !h.includes(".")) {
    throw new BotError("Yerel ağ adına istek yasak", { kind, retryable: false, code: "PRIVATE_ADDRESS" });
  }
  return u;
}

type Cozucu = (host: string) => Promise<Array<{ address: string }>>;
let cozucu: Cozucu = (host) => lookup(host, { all: true, verbatim: true });

/** Sınav için DNS çözücüyü değiştir */
export function _cozucuAyarla(f: Cozucu | null): void {
  cozucu = f ?? ((host) => lookup(host, { all: true, verbatim: true }));
}

/** Biçim + DNS: bütün adresleri genel olmalı */
export async function guvenliAdres(ham: string, kind: FailureKind = "feed_fetch"): Promise<URL> {
  const u = adresBicimi(ham, kind);
  const h = u.hostname.replace(/^\[|\]$/g, "");
  if (isIP(h)) return u;
  let adresler: Array<{ address: string }>;
  try {
    adresler = await cozucu(h);
  } catch {
    throw new BotError(`Alan adı çözülemedi: ${h}`, { kind, retryable: true, code: "DNS" });
  }
  if (adresler.length === 0 || adresler.some((a) => ozelIp(a.address))) {
    throw new BotError("Alan adı özel ağa çıkıyor; istek yasak", { kind, retryable: false, code: "PRIVATE_ADDRESS" });
  }
  return u;
}

const KAMU_EKI = new Set([
  "com.tr", "net.tr", "org.tr", "gen.tr", "gov.tr", "edu.tr", "av.tr", "bel.tr", "k12.tr",
  "web.tr", "biz.tr", "info.tr", "tv.tr", "co.uk", "org.uk", "ac.uk", "com.au", "com.br",
  "co.jp", "com.cn", "co.in", "com.de",
]);

/** "www.ornek.com.tr" → "ornek.com.tr"; "rss.ornek.com" → "ornek.com" */
export function kokAlan(host: string): string {
  const p = host.toLowerCase().replace(/\.$/, "").split(".");
  if (p.length <= 2) return p.join(".");
  const son2 = p.slice(-2).join(".");
  return KAMU_EKI.has(son2) ? p.slice(-3).join(".") : son2;
}

/** host, izinli köklerden birinin kendisi ya da alt alanı mı */
export function alanIzinli(host: string, kokler: Iterable<string>): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  for (const k of kokler) {
    const t = k.toLowerCase().trim().replace(/^\*\./, "").replace(/\.$/, "");
    if (!t) continue;
    if (h === t || h.endsWith(`.${t}`)) return true;
  }
  return false;
}
