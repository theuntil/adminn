/**
 * WEB POSTASI (YAMA 306 · 317i) — tarayıcı → panel sunucusu → bot köprüsü → kendi posta sunucumuz (Stalwart, JMAP).
 *
 *   POST /api/posta/bilet            {adres, sebep?} → posta_erisim_bileti (kişinin oturumuyla)
 *   POST /api/posta/<işlem>          x-kb-posta-bilet: <bilet>  → köprüye aktarılır
 *
 * ┌─ NEDEN KÖPRÜ ⚠️ ──────────────────────────────────────────────┐
 * │ Panel süreci kasa anahtarını ve posta sunucusu anahtarını GÖRMÜYOR. │
 * │ Bot aynı konteynerde 127.0.0.1'de dinliyor; bu rota ona her   │
 * │ açılışta üretilen ortak sırla, kişinin oturum belirteci ve     │
 * │ bileti ile gider. Bot üçünü de doğrular. İleti içeriği panelin │
 * │ veritabanına ya da günlüğüne yazılmaz.                         │
 * └──────────────────────────────────────────────────────────────┘
 * Bilet tarayıcıda yalnız bellekte tutulur (60 dk; 60: başkasının kutusu da 60 dk, gerekçe istenmez).
 */
import { NextResponse, type NextRequest } from "next/server";
import { apiYetki } from "@/lib/admin";
import { hataMetni } from "@/lib/hata";
import { ayniKoken } from "@/lib/posta-servisi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KOPRU_ISLEMLERI = new Set([
  "durum", "klasorler", "iletiler", "ara", "yildizli", "ileti", "ek", "kota", "gorseller",
  "gonder", "taslak", "taslak_sil", "tasi", "sil", "bosalt", "bayrak", "klasor_olustur", "klasor_adlandir", "klasor_sil",
  /* 61: toplu işlem (klasördeki tümü, parçalı) ve bildirim kartı özeti (gönderen, konu; gövde yok) */
  "toplu", "ozet",
]);
const MB = 1024 * 1024;

const json = (durum: number, govde: Record<string, unknown>) =>
  NextResponse.json(govde, { status: durum, headers: { "cache-control": "no-store" } });

/** Gövdeyi sınırla okur (ekli gönderim 30 MB, diğerleri 256 KB) */
async function govdeOku(req: NextRequest, sinir: number): Promise<Uint8Array | null> {
  const beyan = Number(req.headers.get("content-length") ?? 0);
  if (beyan > sinir) return null;
  if (!req.body) return new Uint8Array();
  const okuyucu = req.body.getReader();
  const parcalar: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    n += value.byteLength;
    if (n > sinir) { await okuyucu.cancel().catch(() => {}); return null; }
    parcalar.push(value);
  }
  const out = new Uint8Array(n);
  let i = 0;
  for (const p of parcalar) { out.set(p, i); i += p.byteLength; }
  return out;
}

/** İndirme adı: denetim karakteri ve yol ayırıcısı yok; ASCII yedeği */
function dosyaBasligi(ad: string): string {
  const temiz = ad.replace(/[\u0000-\u001f\u007f"\\/]/g, "_").slice(0, 200) || "ek";
  const ascii = temiz.normalize("NFKD").replace(/[^\x20-\x7e]/g, "_").replace(/[;%]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(temiz)}`;
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ islem: string }> }) {
  const { islem } = await ctx.params;
  if (islem !== "bilet" && !KOPRU_ISLEMLERI.has(islem)) return json(404, { ok: false, ileti: "Bilinmeyen işlem" });
  if (!ayniKoken(req)) return json(403, { ok: false, ileti: "Geçersiz istek" });
  const yetki = await apiYetki("personel");
  if (!yetki.ok) return json(yetki.status, { ok: false, ileti: yetki.error });

  const govde = await govdeOku(req, islem === "gonder" ? 30 * MB : 256 * 1024);
  if (!govde) return json(413, { ok: false, ileti: "İstek çok büyük (ekler toplam en çok 20 MB)" });

  if (islem === "bilet") {
    let g: Record<string, unknown> = {};
    try { g = govde.byteLength ? JSON.parse(new TextDecoder().decode(govde)) : {}; } catch { /* boş */ }
    const adres = typeof g.adres === "string" ? g.adres.trim().toLowerCase().slice(0, 320) : "";
    const sebep = typeof g.sebep === "string" && g.sebep.trim() ? g.sebep.trim().slice(0, 300) : null;
    const { data, error } = await yetki.sb.rpc("posta_erisim_bileti", { p_adres: adres, p_sebep: sebep });
    if (error) {
      const d = error.code === "42501" ? 403 : error.code === "P0002" ? 404 : error.code === "54000" ? 429 : 400;
      return json(d, { ok: false, ileti: hataMetni(error) });
    }
    return json(200, { ok: true, ...(data as Record<string, unknown>) });
  }

  const url = process.env.POSTA_KOPRU_URL?.replace(/\/+$/, "");
  const sir = process.env.POSTA_KOPRU_SIRRI;
  if (!url || !sir || sir.length < 32) {
    return json(503, { ok: false, kod: "kopru_yok", ileti: "Web postası köprüsü kapalı (yönetim konteynerinde bot çalışmıyor)" });
  }
  const bilet = req.headers.get("x-kb-posta-bilet") ?? "";
  if (!/^[0-9a-f]{64}$/.test(bilet)) return json(401, { ok: false, kod: "bilet", ileti: "Web postası bileti yok; kutuyu yeniden açın" });
  const { data: { session } } = await yetki.sb.auth.getSession();
  const jwt = session?.access_token;
  if (!jwt) return json(401, { ok: false, kod: "oturum", ileti: "Oturum bulunamadı; yeniden giriş yapın" });

  let r: Response;
  try {
    r = await fetch(`${url}/posta/v1/${islem}`, {
      method: "POST",
      headers: {
        "content-type": "application/json", "x-kb-kopru": sir,
        authorization: `Bearer ${jwt}`, "x-kb-posta-bilet": bilet,
      },
      body: govde.byteLength ? Buffer.from(govde) : "{}",
      signal: AbortSignal.timeout(islem === "gonder" ? 150_000 : islem === "ek" ? 120_000 : 60_000),
      cache: "no-store",
    });
  } catch {
    return json(502, { ok: false, ileti: "Posta servisine ulaşılamadı; biraz sonra yeniden deneyin" });
  }

  if (islem === "ek" && r.ok && !(r.headers.get("content-type") ?? "").includes("application/json")) {
    let ad = "ek";
    try {
      const g = JSON.parse(new TextDecoder().decode(govde)) as { ad?: unknown };
      if (typeof g.ad === "string" && g.ad.trim()) ad = g.ad.trim();
    } catch { /* ad yok */ }
    const uzunluk = r.headers.get("content-length");
    return new Response(r.body, {
      status: 200,
      headers: {
        /* her tür indirme olarak; tarayıcı satır içi açıp betik çalıştıramaz */
        "content-type": r.headers.get("content-type") ?? "application/octet-stream",
        "content-disposition": dosyaBasligi(ad),
        "content-security-policy": "sandbox; default-src 'none'",
        "x-content-type-options": "nosniff",
        "cache-control": "no-store",
        ...(uzunluk ? { "content-length": uzunluk } : {}),
      },
    });
  }
  return new Response(r.body, {
    status: r.status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
