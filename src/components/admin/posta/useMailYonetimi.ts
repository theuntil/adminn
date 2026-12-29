"use client";
/**
 * Mail › Yönetim (yama 317i · 317j) — personel hesapları, ortak kutular, dağıtım listeleri ve kurallar; denetim
 * kaydı; davet. Ekran: MailSayfasi (prototipin tasarımı).
 *
 *   • Her değişiklik botun komut kuyruğuna yazılır (admin_posta_komut); bot kendi posta sunucumuzda (Stalwart)
 *     uygular, sonucu yazar; ekran sonucu bekler (en çok 75 sn). Aynı adrese ikinci komut veritabanında da reddedilir.
 *   • Hesap ayrıntısı: admin_posta_ayrinti; kurallar (yönlendirme, otomatik yanıt) hiç okunmamışsa bir kez okunur.
 *   • Denetim kaydı: admin_kayitlar ("posta_" işlemleri; ileti içeriği, konu ve alıcı adresi yok).
 *   • Davet: admin_davet_olustur + isteğe bağlı kurumsal posta (admin_davet_kurumsal).
 */
import React from "react";

import { rollerOku, type RolTanimi } from "@/lib/ekip";
import { komut, komutBekle, komutYaz } from "@/lib/posta-istemci";
import { ayrintiOku, kayitlariOku, type KayitSatiri, type PostaAyrinti } from "@/lib/posta-yonetim";
import { hata, sbAl, useMesgul, type PostaApi } from "./ortak";

export type Ayrinti = PostaAyrinti | { hata: string };

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Komut: aynı adreste süren bir iş varsa (ör. açılışta kuralların okunması) veritabanı yenisini reddeder
 * ("işlem sürüyor"); o iş bitene dek (en çok ~25 sn) bekleyip yeniden dener.
 */
async function komutSirayla(sb: Parameters<typeof komut>[0], p: Record<string, unknown>) {
  for (let i = 0; ; i++) {
    try {
      return await komut(sb, p);
    } catch (e) {
      if (i >= 16 || !(e instanceof Error) || !/işlem sürüyor/i.test(e.message)) throw e;
      await bekle(1_500);
    }
  }
}


export function useMailYonetimi({ api, yonetici }: { api: PostaApi; yonetici: boolean }) {
  const [ayrinti, setAyrinti] = React.useState<Record<string, Ayrinti>>({});
  const [kayitlar, setKayitlar] = React.useState<KayitSatiri[] | null>(null);
  const [kayitHata, setKayitHata] = React.useState<string | null>(null);
  const [kayitYukleniyor, setKayitYukleniyor] = React.useState(false);
  const [roller, setRoller] = React.useState<RolTanimi[] | null>(null);
  const [mesgul, calistir] = useMesgul();
  const kapandi = React.useRef(false);
  React.useEffect(() => {
    kapandi.current = false;
    return () => { kapandi.current = true; };
  }, []);

  const ayrintiYukle = React.useCallback(async (adres: string): Promise<PostaAyrinti | null> => {
    try {
      const { data, error } = await sbAl(api).rpc("admin_posta_ayrinti", { p_adres: adres });
      if (error) throw new Error(hata(error));
      const a = ayrintiOku(data);
      if (!kapandi.current) setAyrinti((x) => ({ ...x, [adres]: a ?? { hata: "Hesap okunamadı" } }));
      return a;
    } catch (e) {
      if (!kapandi.current) setAyrinti((x) => ({ ...x, [adres]: { hata: hata(e) } }));
      return null;
    }
  }, [api]);

  /* Ayrıntı açılınca: ayrıntı ve (hiç okunmamışsa) kurallar. Okuma sürerken ayrıntı "işleniyor" gösterir. */
  const kuralIstenen = React.useRef(new Set<string>());
  const ayrintiAc = React.useCallback(async (adres: string) => {
    const a = await ayrintiYukle(adres);
    if (!a || a.kaynak !== "stalwart" || a.kuralEszitleme || a.bekleyen || kuralIstenen.current.has(adres)) return;
    kuralIstenen.current.add(adres);
    try {
      const sb = sbAl(api);
      const id = await komutYaz(sb, { tur: "kural_liste", adres });
      await ayrintiYukle(adres);
      await komutBekle(sb, id, 30_000);
    } catch { /* kurallar okunamadı: ayrıntıda "okunmadı" kalır */ }
    if (!kapandi.current) await ayrintiYukle(adres);
  }, [api, ayrintiYukle]);

  /** Komut: yaz, bekle, sonucu bildir, verileri tazele. true: tamam. */
  const uygula = React.useCallback(async (p: Record<string, unknown>, basari: string): Promise<boolean> => {
    /* aynı anda tek komut: kilit eşzamanlı (sıradaki komut, öncekinin bitişini bekleyen döngüden hemen gelebilir) */
    const r = await calistir(async () => {
      api.toast("info", "İşleniyor…", "Bot posta sunucusuna iletiyor; birkaç saniye sürebilir");
      try {
        const x = await komutSirayla(sbAl(api), p);
        if (x.ok) api.toast("success", basari, x.ileti && x.ileti !== basari ? x.ileti : undefined);
        else api.toast(x.bekliyor ? "info" : "error", x.bekliyor ? "Kuyrukta" : "İşlem tamamlanmadı", x.ileti);
        await Promise.resolve(api.yenile());
        const adres = typeof p.adres === "string" ? p.adres : null;
        if (adres && !kapandi.current) await ayrintiYukle(adres);
        return x.ok;
      } catch (e) {
        api.toast("error", "İşlem başlatılamadı", hata(e));
        return false;
      }
    });
    if (r === undefined) { api.toast("error", "Önceki işlem sürüyor", "Bitmesini bekleyin"); return false; }
    return r;
  }, [api, ayrintiYukle, calistir]);

  /** Hesabın sahibi (personel) — komut değil, veritabanında */
  const kutuAta = React.useCallback(async (adres: string, kisi: string | null): Promise<boolean> => {
    try {
      const { error } = await sbAl(api).rpc("admin_posta_kutu_ata", { p_adres: adres, p_kullanici: kisi });
      if (error) throw new Error(hata(error));
      api.toast("success", kisi ? "Hesap kişiye bağlandı" : "Hesap kimseye bağlı değil");
      await Promise.resolve(api.yenile());
      if (!kapandi.current) await ayrintiYukle(adres);
      return true;
    } catch (e) {
      api.toast("error", "Kaydedilemedi", hata(e));
      return false;
    }
  }, [api, ayrintiYukle]);

  const kayitYukle = React.useCallback(async () => {
    if (!yonetici) return;
    setKayitYukleniyor(true);
    setKayitHata(null);
    try {
      const { data, error } = await sbAl(api).rpc("admin_kayitlar", { p: { onekler: ["posta_"], limit: 500 } });
      if (error) throw new Error(hata(error));
      if (!kapandi.current) setKayitlar(kayitlariOku(data));
    } catch (e) {
      if (!kapandi.current) { setKayitHata(hata(e)); setKayitlar((x) => x ?? []); }
    } finally {
      if (!kapandi.current) setKayitYukleniyor(false);
    }
  }, [api, yonetici]);

  /** Davette verilebilecek roller (bir kez) */
  const rolleriYukle = React.useCallback(async () => {
    if (roller) return;
    try {
      const { data, error } = await sbAl(api).rpc("admin_roller");
      if (error) throw new Error(hata(error));
      if (!kapandi.current) setRoller(rollerOku(data).roller.filter((r) => r.atanabilir && r.kod !== "okur"));
    } catch (e) {
      if (!kapandi.current) setRoller([]);
      api.toast("error", "Roller okunamadı", hata(e));
    }
  }, [api, roller]);

  return {
    ayrinti, ayrintiYukle, ayrintiAc, uygula, kutuAta, mesgul,
    kayitlar, kayitHata, kayitYukleniyor, kayitYukle,
    roller, rolleriYukle,
  };
}

export type MailYonetimi = ReturnType<typeof useMailYonetimi>;
