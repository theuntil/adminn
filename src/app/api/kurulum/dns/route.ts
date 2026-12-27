/**
 * Ayarlar › E-posta › DNS (yama 317i · 30s): posta sunucusunun önerdiği kayıtların canlı DNS'teki hâli.
 *
 *   POST { alan, sorgular: [{ ad, tur }] }  →  { sonuclar: [{ ad, tur, degerler: string[] | null }] }
 *     degerler null: sorgu yapılamadı (zaman aşımı, sunucu hatası); [] : kayıt yok
 *     MX "10 posta.alan.com" · SRV "0 1 993 posta.alan.com" · CAA '0 issue "letsencrypt.org"' ·
 *     TLSA "3 1 1 abcd…" · TXT birleştirilmiş metin · CNAME hedef ad
 *
 * Beklenen değerler (Stalwart'ın bölge dosyası) panelde karşılaştırılır (lib/posta-dns.ts).
 * Yalnız ayar yöneticisi; yalnız alan adının kendisi ve alt adları sorgulanır (en çok 40); 3 sn zaman aşımı.
 */
import { NextResponse, type NextRequest } from "next/server";
import { Resolver } from "node:dns/promises";
import { apiYetki } from "@/lib/admin";
import { ayniKoken } from "@/lib/posta-servisi";
import { jsonGovde } from "@/lib/govde";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALAN = /^(?=.{4,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const AD = /^(?=.{1,253}$)[a-z0-9_]([a-z0-9_-]{0,62})?(\.[a-z0-9_]([a-z0-9_-]{0,62})?)+$/;
const TURLER = new Set(["MX", "TXT", "CNAME", "SRV", "CAA", "TLSA"]);

type TlsaKaydi = { certUsage: number; selector: number; match: number; data: ArrayBuffer };
type TlsaCozucu = { resolveTlsa?: (ad: string) => Promise<TlsaKaydi[]> };

async function zamanli<T>(p: Promise<T>, ms = 3_500): Promise<{ ok: true; v: T } | { ok: false; yok: boolean }> {
  let z: ReturnType<typeof setTimeout> | undefined;
  try {
    const v = await Promise.race([p, new Promise<never>((_, red) => { z = setTimeout(() => red(new Error("zaman")), ms); })]);
    return { ok: true, v };
  } catch (e) {
    const kod = (e as { code?: string } | null)?.code;
    /* kayıt yok ya da ad yok: boş liste; diğerleri (zaman aşımı, sunucu hatası): bilinmiyor */
    return { ok: false, yok: kod === "ENODATA" || kod === "ENOTFOUND" || kod === "NXDOMAIN" };
  } finally {
    if (z) clearTimeout(z);
  }
}

const temiz = (x: string) => x.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 2_000);

async function sorgula(r: Resolver, ad: string, tur: string): Promise<string[] | null> {
  const s = async <T>(p: Promise<T>, f: (v: T) => string[]): Promise<string[] | null> => {
    const x = await zamanli(p);
    return x.ok ? f(x.v).map(temiz).slice(0, 20) : x.yok ? [] : null;
  };
  switch (tur) {
    case "MX": return s(r.resolveMx(ad), (l) => l.map((m) => `${m.priority} ${m.exchange}`));
    case "TXT": return s(r.resolveTxt(ad), (l) => l.map((p) => p.join("")));
    case "CNAME": return s(r.resolveCname(ad), (l) => l);
    case "SRV": return s(r.resolveSrv(ad), (l) => l.map((v) => `${v.priority} ${v.weight} ${v.port} ${v.name}`));
    case "CAA": return s(r.resolveCaa(ad), (l) => l.map((c) => {
      const [etiket, deger] = Object.entries(c).find(([k]) => k !== "critical") ?? ["", ""];
      return `${c.critical ?? 0} ${etiket} "${String(deger)}"`;
    }));
    case "TLSA": {
      const f = (r as unknown as TlsaCozucu).resolveTlsa;
      if (typeof f !== "function") return null;
      return s(f.call(r, ad), (l) => l.map((t) => `${t.certUsage} ${t.selector} ${t.match} ${Buffer.from(t.data).toString("hex")}`));
    }
    default: return null;
  }
}

export async function POST(req: NextRequest) {
  if (!ayniKoken(req)) return NextResponse.json({ error: "Geçersiz istek" }, { status: 403 });
  const yetki = await apiYetki("ayar.yonet");
  if (!yetki.ok) return NextResponse.json({ error: yetki.error }, { status: yetki.status });
  const g = (await jsonGovde(req).catch(() => ({}))) as { alan?: unknown; sorgular?: unknown };
  const alan = typeof g.alan === "string" ? g.alan.trim().toLowerCase().replace(/\.$/, "") : "";
  if (!ALAN.test(alan)) return NextResponse.json({ error: "Alan adı geçersiz" }, { status: 400 });
  const istek = (Array.isArray(g.sorgular) ? g.sorgular : []).slice(0, 41);
  if (!istek.length || istek.length > 40) return NextResponse.json({ error: "1–40 sorgu" }, { status: 400 });
  const liste: Array<{ ad: string; tur: string }> = [];
  for (const x of istek) {
    const o = (x && typeof x === "object" ? x : {}) as { ad?: unknown; tur?: unknown };
    const ad = typeof o.ad === "string" ? o.ad.trim().toLowerCase().replace(/\.$/, "") : "";
    const tur = typeof o.tur === "string" ? o.tur.toUpperCase() : "";
    if (!TURLER.has(tur) || !(ad === alan || (ad.endsWith(`.${alan}`) && AD.test(ad)))) {
      return NextResponse.json({ error: "Sorgu geçersiz (yalnız alan adı ve alt adları)" }, { status: 400 });
    }
    liste.push({ ad, tur });
  }
  const r = new Resolver({ timeout: 3_000, tries: 2 });
  const sonuclar = await Promise.all(liste.map(async (q) => ({ ...q, degerler: await sorgula(r, q.ad, q.tur) })));
  return NextResponse.json({ sonuclar }, { headers: { "cache-control": "no-store" } });
}
