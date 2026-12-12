#!/usr/bin/env node
/**
 * Docker sağlık denetimi (30c): panel yanıt veriyor ve süreç yöneticisi
 * ayakta mı.
 *
 * ⚠ BOT VE KİMLİK API'Sİ BURADA ŞART DEĞİL: biri ayarsız ya da çöküp
 *   yeniden başlıyorken konteyner "sağlıksız" sayılıp yeniden başlatılsaydı
 *   panel de giderdi; yönetici onları zaten kendisi yeniden başlatıyor.
 *   Durumları panelde (Servisler) ve 127.0.0.1:9000/saglik'te görünüyor.
 */
const PANEL = `http://127.0.0.1:${process.env.PANEL_PORT || 3000}/api/saglik`;
const YONETICI = `http://127.0.0.1:${process.env.YONETICI_SAGLIK_PORT || 9000}/saglik`;

async function bak(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
  return r;
}

try {
  const [p, y] = await Promise.all([bak(PANEL), bak(YONETICI)]);
  if (!p.ok) throw new Error(`panel ${p.status}`);
  if (!y.ok) throw new Error(`yönetici ${y.status}`);
  const j = await y.json();
  if (j.kapaniyor) throw new Error("kapanıyor");
  process.exit(0);
} catch (e) {
  console.error(`sağlıksız: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
