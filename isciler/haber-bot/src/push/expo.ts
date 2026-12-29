import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import {
  type KuyrukSatiri, type TeslimSonuc, type TeslimDurum, derinBaglanti,
} from "./tipler.js";

const logger = log.child({ modul: "push-expo" });

/* ══════════════════════════════════════════════════════════════
   EXPO PUSH — eski uygulama kurulumları

   ┌─ NEDEN HÂLÂ DURUYOR ⚠️ ────────────────────────────────────┐
   │ Yeni uygulama sürümü jetonunu FCM'den alıyor. Ama okurun   │
   │ telefonundaki ESKİ sürüm güncellenene kadar Expo jetonu    │
   │ taşımaya devam ediyor. Bu yolu kaldırmak, güncellemeyen    │
   │ herkesi bir anda bildirimsiz bırakmak olurdu.              │
   │                                                              │
   │ Expo artık üçüncü bir protokol; ayrı bir işçi değil. Eski  │
   │ `gonderim.ts` kendi kuyruğunu ve kendi raporunu tutuyordu  │
   │ — iki rapor, iki ayar. Tek kuyruk, tek rapor.               │
   └──────────────────────────────────────────────────────────────┘

   ┌─ MAKBUZ YOK ⚠️ ────────────────────────────────────────────┐
   │ Expo iki aşamalı: gönder → fiş al → 15 dk sonra makbuzu   │
   │ sor. Yeni şemada ölü jetonu yakalamanın tek yolu bu       │
   │ değil — FCM ve web push anında söylüyor. Expo tarafında    │
   │ `DeviceNotRegistered` çoğunlukla ilk cevapta da geliyor;   │
   │ gelmezse cihaz bir sonraki turda zaten elenecek. Makbuz    │
   │ turunu kaldırmak, geçiş dönemi için fazladan bir altyapı   │
   │ taşımamak demek.                                             │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

/** Expo'nun tek istekte kabul ettiği en fazla bildirim */
const YIGIN = 100;

interface Fis {
  status: "ok" | "error";
  id?: string;
  message?: string;
  details?: { error?: string };
}

/** Expo hata kodundan teslim durumu */
function fistenDurum(f: Fis): { durum: TeslimDurum; hata?: string } {
  if (f.status === "ok") return { durum: "gonderildi" };
  const kod = f.details?.error ?? "";
  const mesaj = (f.message ?? (kod || "bilinmeyen")).slice(0, 300);
  /*
   * ⚠ "DeviceNotRegistered" KALICI, DİĞERLERİ DEĞİL.
   *   Hepsini "hata" yazmak, Expo'nun bir dakikalık
   *   dalgalanmasında bildirimleri kalıcı olarak kaybetmek
   *   olurdu.
   */
  if (kod === "DeviceNotRegistered") return { durum: "gecersiz", hata: mesaj };
  if (kod === "MessageRateExceeded") return { durum: "bekliyor", hata: mesaj };
  if (kod === "MessageTooBig" || kod === "InvalidCredentials") {
    return { durum: "hata", hata: mesaj };
  }
  return { durum: "bekliyor", hata: mesaj };
}

async function yiginGonder(
  grup: KuyrukSatiri[], siteTaban: string,
): Promise<TeslimSonuc[]> {
  const kontrol = new AbortController();
  const zaman = setTimeout(() => kontrol.abort(), env.push.zamanAsimiMs);
  try {
    const cevap = await fetch(`${env.push.expo.baseUrl}/--/api/v2/push/send`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "accept-encoding": "gzip, deflate",
      },
      body: JSON.stringify(grup.map((s) => ({
        to: s.jeton,
        title: s.baslik,
        body: s.govde ?? "",
        /* yama 312: sessizde iOS sesi yok, Android sessiz kanal (uygulama kurar) */
        sound: s.ses === false ? null : "default",
        priority: "high",
        channelId: s.ses === false ? "haberler_sessiz" : "haberler",
        data: {
          yol: derinBaglanti(s.yol, siteTaban),
          haber: s.article_id ?? null,
          gonderi: s.gonderi_id,
          ...(s.kisisel ? { kisisel: "1" } : {}),
        },
      }))),
      signal: kontrol.signal,
    });

    if (!cevap.ok) {
      const durum = cevap.status === 429 || cevap.status >= 500
        ? "bekliyor" as const : "hata" as const;
      const metin = (await cevap.text()).slice(0, 200);
      return grup.map((s) => ({
        id: s.teslim_id, durum, hata: `HTTP ${cevap.status}: ${metin}`,
      }));
    }

    const j = await cevap.json() as { data?: Fis[] };
    const fisler = j.data ?? [];
    /*
     * ⚠ FİŞ SAYISI İSTEK SAYISINDAN AZ GELEBİLİYOR.
     *   Dizi indeksine körlemesine güvenmek, eşleşmeyen
     *   cihazları `undefined` ile işlemek demekti. Eksikler
     *   beklemede bırakılıyor.
     */
    return grup.map((s, i) => {
      const f = fisler[i];
      if (!f) return { id: s.teslim_id, durum: "bekliyor" as const, hata: "fis yok" };
      const { durum, hata } = fistenDurum(f);
      return { id: s.teslim_id, durum, ...(hata ? { hata } : {}) };
    });
  } catch (e: unknown) {
    const ad = e instanceof Error ? e.name : "";
    const mesaj = e instanceof Error ? e.message : String(e);
    return grup.map((s) => ({
      id: s.teslim_id,
      durum: "bekliyor" as const,
      hata: ad === "AbortError" ? "zaman asimi" : mesaj,
    }));
  } finally {
    clearTimeout(zaman);
  }
}

export async function expoGonder(
  satirlar: KuyrukSatiri[], siteTaban: string,
): Promise<TeslimSonuc[]> {
  if (satirlar.length === 0) return [];
  const sonuclar: TeslimSonuc[] = [];
  for (let i = 0; i < satirlar.length; i += YIGIN) {
    sonuclar.push(...await yiginGonder(satirlar.slice(i, i + YIGIN), siteTaban));
  }
  logger.debug("Expo gönderimi bitti", { adet: satirlar.length });
  return sonuclar;
}
