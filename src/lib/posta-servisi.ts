/**
 * POSTA SERVİSİ İSTEMCİSİ (sunucu tarafı)
 *
 * Panelin ayrıcalıklı kimlik işleri (şifre değişimi) servis
 * rolü anahtarını tutan posta servisinden geçiyor; panelde o
 * anahtar yok. 30m: istek süreç yöneticisinin açılış başına ürettiği
 * iç sırla (KIMLIK_IC_SIRRI) imzalanıyor; eski MAIL_API_KEY yalnız yedek.
 *
 * `ok` yalnız HTTP koduna bakmıyor: servis gövdede `status: "ok"`
 * ya da `"sent"` döndürmüyorsa iş olmamış sayılıyor.
 */
export async function postaServisi(
  yol: string,
  govde: unknown,
  istemciIp?: string | null,
  sureMs = 15_000,
): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  const url = process.env.MAIL_API_URL?.replace(/\/+$/, "");
  const key = process.env.KIMLIK_IC_SIRRI || process.env.MAIL_API_KEY;
  if (!url || !key) {
    return { ok: false, status: 503, body: { error: "mail_not_configured" } };
  }
  try {
    const res = await fetch(`${url}${yol}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": key,
        ...(istemciIp ? { "X-KB-Istemci-IP": istemciIp } : {}),
      },
      body: JSON.stringify(govde),
      signal: AbortSignal.timeout(sureMs),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const ok = res.ok && (body.status === "ok" || body.status === "sent");
    return { ok, status: res.status, body };
  } catch {
    return { ok: false, status: 502, body: { error: "unreachable" } };
  }
}

/**
 * AYNI KÖKEN DENETİMİ
 *
 * Durum değiştiren uçlarda `Origin` (yoksa `Referer`) panelin
 * kendi adresi olmalı. Çerez `SameSite=Lax` zaten çoğu karşı
 * site isteğini durduruyor; bu ikinci kat. Başlık hiç yoksa
 * (sunucudan sunucuya istek) geçiyor; tarayıcı her POST'ta
 * `Origin` gönderiyor.
 */
export function ayniKoken(req: Request): boolean {
  const kaynak = req.headers.get("origin") ?? req.headers.get("referer");
  if (!kaynak) return true;
  try {
    const k = new URL(kaynak);
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return !!host && k.host === host.split(",")[0].trim();
  } catch {
    return false;
  }
}
