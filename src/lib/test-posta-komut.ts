/**
 * 75 — posta komut kuyruğunun beklenmesi (kurulum sihirbazının e-posta adımı, Mail sayfası).
 * Sahte saat: setTimeout anında çalışır ve saati ilerletir; Date.now sahte saati okur.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import { komutBekle, komutHataKodu } from "./posta-istemci";
import { hataAcikla } from "./saglayici/hata-katalogu";

let hata = 0;
function es(ad: string, kosul: boolean, ayrinti?: unknown): void {
  if (kosul) console.log(`  ok   ${ad}`);
  else { hata += 1; console.log(`  HATA ${ad}`, ayrinti ?? ""); }
}

let saat = 1_000_000;
const gercekSimdi = Date.now;
const gercekZamanlayici = globalThis.setTimeout;
Date.now = () => saat;
globalThis.setTimeout = ((f: () => void, ms?: number) => {
  saat += ms ?? 0;
  queueMicrotask(f);
  return 0 as unknown as ReturnType<typeof setTimeout>;
}) as typeof setTimeout;

type Yanit = { data: unknown; error: { message: string; code?: string } | null };
/** sıradaki yanıtları veren sahte istemci; sıra bitince sonuncusu tekrarlanır */
function sahte(yanitlar: Array<Yanit | ((n: number) => Yanit)>): { sb: SupabaseClient; sayi: () => number } {
  let n = 0;
  const sb = {
    rpc: async (ad: string) => {
      if (ad !== "admin_posta_komut_durum") throw new Error("beklenmeyen rpc " + ad);
      const y = yanitlar[Math.min(n, yanitlar.length - 1)]!;
      n += 1;
      return typeof y === "function" ? y(n) : y;
    },
  } as unknown as SupabaseClient;
  return { sb, sayi: () => n };
}
const durum = (d: string, sonuc: Record<string, unknown> | null = null): Yanit => ({ data: { id: 1, durum: d, sonuc }, error: null });

(async () => {
  /* 1) tamam */
  {
    const { sb } = sahte([durum("bekliyor"), durum("tamam", { ok: true, ileti: "Posta sunucusuyla eşitlendi: 3 hesap" })]);
    const r = await komutBekle(sb, 1, 10_000);
    es("tamam: ok, ileti, kod yok", r.ok && r.ileti.includes("3 hesap") && r.kod === null && !r.bekliyor, r);
  }
  /* 2) hata: botun katalog kodu */
  {
    const { sb } = sahte([durum("hata", { ok: false, ileti: "Posta sunucusu API anahtarını reddetti", kod: "kimlik", hata_kodu: "KIMLIK_REDDEDILDI" })]);
    const r = await komutBekle(sb, 1, 10_000);
    es("hata: botun hata_kodu döner", !r.ok && r.kod === "KIMLIK_REDDEDILDI" && !r.bekliyor, r);
  }
  /* 3) eski bot: yalnız ham kod */
  {
    const { sb } = sahte([durum("hata", { ok: false, ileti: "Posta sunucusu hata verdi (HTTP 502)", kod: "sunucu" })]);
    const r = await komutBekle(sb, 1, 10_000);
    es("hata (eski bot): ham koddan katalog kodu", r.kod === "SUNUCU_HATASI", r);
  }
  /* 4) bot aldı, süre doldu ama iş sürüyor: bekleme uzar, sonuç gelir */
  {
    const bas = saat;
    const { sb } = sahte([(n) => (saat - bas < 2_600 ? durum(n < 2 ? "bekliyor" : "calisiyor") : durum("tamam", { ok: true, ileti: "Tamam" }))]);
    const r = await komutBekle(sb, 1, 2_000);
    es("çalışıyor: süre uzar, iş bitince ok", r.ok && saat - bas > 2_000, { r, gecen: saat - bas });
  }
  /* 5) bot aldı ama uzatma da doldu: sürüyor */
  {
    const bas = saat;
    const { sb } = sahte([durum("calisiyor")]);
    const r = await komutBekle(sb, 1, 2_000);
    es("çalışıyor (uzatma doldu): sürüyor, AG_ZAMAN_ASIMI", !r.ok && r.bekliyor && r.suruyor === true && r.kod === "AG_ZAMAN_ASIMI" && saat - bas >= 120_000, { r, gecen: saat - bas });
  }
  /* 6) hiç alınmadı: bot yanıt vermedi, katalogda tanınır */
  {
    const { sb } = sahte([durum("bekliyor")]);
    const r = await komutBekle(sb, 1, 5_000);
    es("alınmadı: ISCI_YANIT_YOK, kuyrukta", !r.ok && r.bekliyor && !r.suruyor && r.kod === "ISCI_YANIT_YOK", r);
    es("alınmadı: katalog açıklaması 'Haber botu yanıt vermiyor.'", hataAcikla(r.kod, r.ileti).ne === "Haber botu yanıt vermiyor.");
    es("alınmadı (kodsuz eski ileti de): iletiden ISCI_YANIT_YOK", hataAcikla(null, r.ileti).kod === "ISCI_YANIT_YOK");
  }
  /* 7) durum okunamıyor: sessiz bekleme yok */
  {
    const { sb, sayi } = sahte([{ data: null, error: { message: "JWT expired", code: "PGRST301" } }]);
    const r = await komutBekle(sb, 1, 60_000);
    es("durum okunamıyor: üçüncü hatada gerçek neden", !r.ok && !r.bekliyor && sayi() === 3 && /Oturum/.test(r.ileti), { r, n: sayi() });
  }
  /* 8) arada tek okuma hatası: sürdürülür */
  {
    const { sb } = sahte([{ data: null, error: { message: "fetch failed" } }, durum("tamam", { ok: true, ileti: "Tamam" })]);
    const r = await komutBekle(sb, 1, 10_000);
    es("tek okuma hatası: beklemeye devam, ok", r.ok, r);
  }
  /* 9) kayıt yok */
  {
    const { sb } = sahte([{ data: null, error: null }]);
    const r = await komutBekle(sb, 1, 60_000);
    es("kayıt yok: BULUNAMADI (60 sn beklenmez)", !r.ok && r.kod === "BULUNAMADI" && !r.bekliyor, r);
  }
  es("komutHataKodu: geçersiz hata_kodu yok sayılır", komutHataKodu({ hata_kodu: "<script>", kod: "zaman" }) === "AG_ZAMAN_ASIMI");
  es("komutHataKodu: bilinmeyen ham kod → null", komutHataKodu({ kod: "baska" }) === null && komutHataKodu(null) === null);

  Date.now = gercekSimdi;
  globalThis.setTimeout = gercekZamanlayici;
  console.log(`\nposta komut beklemesi: ${hata === 0 ? "hepsi ok" : hata + " HATA"}`);
  if (hata) process.exit(1);
})();
