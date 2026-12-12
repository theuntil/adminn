import { createServiceClient } from "../db/client.js";
import { log } from "../lib/logger.js";

/* ══════════════════════════════════════════════════════════════
   DEPREM İZLEYİCİ (yama 312)

   Panel › Bildirimler › Kurallar › "Deprem": AFAD ve/veya Kandilli
   verisi dakikada bir yoklanıyor; her deprem veritabanına veriliyor
   (`deprem_bildirimi_olustur`). Eşik, yarıçap, kaynak, gece kuralı,
   tekrar ve "eski deprem" kararı VERİTABANINDA — işçi yalnız veriyi
   getiriyor. Kural kapalıyken dışarıya istek atılmıyor.

   ⚠ SAAT. AFAD `date` alanı UTC; yine de 1 saatten ileri görünen
     kayıt Türkiye saati sayılıp 3 saat geri alınıyor. Kandilli
     listesi Türkiye saatinde (UTC+3).
   ══════════════════════════════════════════════════════════════ */

import { afadCoz, afadTarih, kandilliCoz, sayi, type DepremOlayi } from "./coz.js";
import { BOT_TANITICI } from "../config/tanitici.js";

const logger = log.child({ modul: "deprem" });
const AFAD = "https://deprem.afad.gov.tr/apiv2/event/filter";
const KANDILLI = "http://www.koeri.boun.edu.tr/scripts/lst0.asp";
const TANITICI = `${BOT_TANITICI} deprem bildirimi`;

type Getir = (adres: string, ayar?: RequestInit) => Promise<Response>;

async function afadGetir(esik: number, getir: Getir, simdi: Date): Promise<DepremOlayi[]> {
  /* geniş pencere: AFAD saati hangi dilimde yorumlarsa yorumlasın son yarım saat içinde kalsın */
  const adres = `${AFAD}?start=${encodeURIComponent(afadTarih(new Date(simdi.getTime() - 6 * 3600_000)))}`
    + `&end=${encodeURIComponent(afadTarih(new Date(simdi.getTime() + 4 * 3600_000)))}`
    + `&minmag=${encodeURIComponent(esik.toFixed(1))}&orderby=timedesc&limit=50`;
  const r = await getir(adres, { headers: { Accept: "application/json", "User-Agent": TANITICI }, signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`AFAD ${r.status}`);
  return afadCoz(await r.json(), simdi);
}

async function kandilliGetir(getir: Getir): Promise<DepremOlayi[]> {
  const r = await getir(KANDILLI, { headers: { "User-Agent": TANITICI }, signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`Kandilli ${r.status}`);
  const bayt = await r.arrayBuffer();
  let metin: string;
  try { metin = new TextDecoder("windows-1254").decode(bayt); } catch { metin = new TextDecoder().decode(bayt); }
  return kandilliCoz(metin);
}

let calisiyor = false;

/** Bir tur: ayarı oku, kapalıysa çık; açıksa kaynak(lar)ı yokla ve yeni depremleri ver */
export async function depremleriYokla(getir: Getir = fetch, simdi = new Date()): Promise<number> {
  if (calisiyor) return 0;
  calisiyor = true;
  try {
    const sb = createServiceClient();
    const { data: s, error } = await sb.from("site_settings")
      .select("push_acik, push_deprem_acik, push_deprem_buyukluk, push_deprem_kaynak").limit(1).maybeSingle();
    if (error) {
      /* eski veritabanı (yama 312 yok): sessiz geç */
      if (/push_deprem/.test(error.message)) return 0;
      throw new Error(`site_settings: ${error.message}`);
    }
    const a = (s ?? {}) as Record<string, unknown>;
    if (a.push_acik !== true || a.push_deprem_acik !== true) return 0;
    const esik = Math.max(3, Math.min(7, sayi(a.push_deprem_buyukluk) || 4.5));
    const kaynak = String(a.push_deprem_kaynak ?? "afad");
    const olaylar: DepremOlayi[] = [];
    if (kaynak === "afad" || kaynak === "both") {
      try { olaylar.push(...await afadGetir(esik, getir, simdi)); } catch (e) { logger.warn("AFAD okunamadı", { hata: e instanceof Error ? e.message : String(e) }); }
    }
    if (kaynak === "kandilli" || kaynak === "both") {
      try { olaylar.push(...await kandilliGetir(getir)); } catch (e) { logger.warn("Kandilli okunamadı", { hata: e instanceof Error ? e.message : String(e) }); }
    }
    const sinir = simdi.getTime() - 30 * 60_000;
    let gonderilen = 0;
    for (const o of olaylar.filter((x) => x.buyukluk >= esik && Date.parse(x.zaman) >= sinir).slice(0, 40)) {
      const { data, error: e2 } = await sb.rpc("deprem_bildirimi_olustur", { p: o });
      if (e2) { logger.warn("Deprem kaydedilemedi", { hata: e2.message }); continue; }
      if (data === "gonderildi") {
        gonderilen++;
        logger.info("Deprem bildirimi oluşturuldu", { kaynak: o.kaynak, buyukluk: o.buyukluk, yer: o.yer });
      }
    }
    return gonderilen;
  } finally {
    calisiyor = false;
  }
}
