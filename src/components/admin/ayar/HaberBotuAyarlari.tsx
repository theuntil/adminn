"use client";
/**
 * Ayarlar › Haber botu — tüm haber kaynakları için genel ayarlar (bot_settings).
 *
 * 36: sade. Durum, kontrol sıklığı, fotoğraf ve video kalitesi (Orijinal / Orta / Düşük; piksel ya da CRF yok) ve depo
 * temizliği. Bekleme süreleri, yeniden deneme, eşzamanlılık gibi teknik değerler öntanımlarında kalır. Uyarılar
 * merkezi bildirimden gider (Bildirimler › Tercihler: "Servis hatası"); e-posta adresi ve eşik ayarı yok.
 *
 * Okuma: bot_settings ve bot_health (ayar.yonet). Yazma: admin_update_bot(p_patch) — yalnız değişen alanlar;
 * sunucu her alanı veritabanı kurallarıyla yeniden denetler ve yönetim kaydına yazar. Haber ve metin silinmez.
 */
import React from "react";

import { apiOku, Bos, Iskelet } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, Dugme, KayitCubugu, RENK, SecenekKartlari } from "@/components/admin/ayar/kit";
import {
  botAyarHatalari, botYamasi, duraklatildiMi, GORSEL_HAZIR, gorselBasamagi, KALITE_BASAMAKLARI, KONTROL_SIKLIGI, VIDEO_HAZIR, videoBasamagi,
  type BotAyari, type BotTaslagi, type KaliteBasamagi, type YazilabilirAlan,
} from "@/lib/bot-ayarlari";
import { hataMetni, type VeriHatasi } from "@/lib/hata";

interface Saglik { articles_24h?: number | null; failed_runs_24h?: number | null; media_pending?: number | null; open_failures?: number | null }

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number | null | undefined) => Number(n ?? 0).toLocaleString("tr-TR");
function once(iso: string | null): string {
  if (!iso) return "hiç";
  const sn = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (!Number.isFinite(sn)) return "—";
  if (sn < 90) return "az önce";
  if (sn < 3600) return `${Math.round(sn / 60)} dk önce`;
  if (sn < 86_400) return `${Math.round(sn / 3600)} sa önce`;
  return `${Math.round(sn / 86_400)} gün önce`;
}
const sureYazisi = (sn: number) => (sn % 60 === 0 ? `${sn / 60} dk` : `${sn} sn`);

export default function HaberBotuAyarlari(props: { api?: unknown; db?: unknown }) {
  const api = apiOku(props.api);
  const [kayitli, setKayitli] = React.useState<BotAyari | null | undefined>(undefined);
  const [saglik, setSaglik] = React.useState<Saglik | null>(null);
  const [t, setT] = React.useState<BotTaslagi>({});
  const [hatalar, setHatalar] = React.useState<Partial<Record<YazilabilirAlan, string>>>({});
  const [mesgul, setMesgul] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  const [devamMesgul, setDevamMesgul] = React.useState(false);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [a, h] = await Promise.all([
      sb.from("bot_settings").select("*").maybeSingle(),
      sb.from("bot_health").select("articles_24h,failed_runs_24h,media_pending,open_failures").maybeSingle(),
    ]);
    if (a.error || !a.data) { setKayitli(null); return; }
    setKayitli(a.data as BotAyari);
    setSaglik(h.error ? null : (h.data as Saglik | null));
  }, [api]);
  React.useEffect(() => { void oku().catch(() => setKayitli(null)); }, [oku]);

  if (!api) return null;
  if (kayitli === undefined) return <section style={{ padding: 4 }}><Iskelet satir={6} /></section>;
  if (kayitli === null) return <Bos baslik="Bot ayarları okunamadı" metin="Bu sayfa için ayar yönetme izni gerekir. Biraz sonra yeniden dene." />;

  const k = kayitli;
  const d = <A extends YazilabilirAlan>(ad: A): BotAyari[A] => (ad in t ? (t as Record<string, unknown>)[ad] : k[ad]) as BotAyari[A];
  const set = (p: BotTaslagi) => {
    setT((x) => ({ ...x, ...p }));
    setHatalar((h) => { const n = { ...h }; for (const a of Object.keys(p)) delete n[a as YazilabilirAlan]; return n; });
  };
  const yama = botYamasi(k, t);
  const degisen = Object.keys(yama).length;
  const kaydet = async (): Promise<boolean> => {
    const sb = api.sb();
    if (!sb) return false;
    const h = botAyarHatalari(yama, k);
    setHatalar(h);
    if (Object.keys(h).length) { setSunucuHatasi(Object.values(h)[0] ?? "Geçersiz değer"); return false; }
    setMesgul(true);
    setSunucuHatasi(null);
    try {
      const { error } = await sb.rpc("admin_update_bot", { p_patch: yama });
      if (error) throw error;
      setT({});
      await oku();
      api.toast("success", "Bot ayarları kaydedildi", "Bot yeni ayarları bir sonraki turda kullanır.");
      return true;
    } catch (e) {
      setSunucuHatasi(hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };
  const devamEt = async () => {
    const sb = api.sb();
    if (!sb) return;
    setDevamMesgul(true);
    try {
      const { error } = await sb.rpc("admin_update_bot", { p_patch: { paused_until: null } });
      if (error) throw error;
      await oku();
      api.toast("success", "Bot devam ediyor", "Duraklatma kaldırıldı; bir sonraki turda çalışır.");
    } catch (e) {
      api.toast("error", "Devam ettirilemedi", hata(e));
    } finally {
      setDevamMesgul(false);
    }
  };

  const aralik = d("poll_interval_sec");
  const araliklar = [...KONTROL_SIKLIGI, ...((KONTROL_SIKLIGI as readonly number[]).includes(aralik) ? [] : [aralik])].sort((x, y) => x - y);
  const gorsel = gorselBasamagi(d("image_quality"));
  const video = videoBasamagi(d("video_max_height"));
  const basamaklar = KALITE_BASAMAKLARI.map((b) => ({ deger: b.deger, etiket: b.etiket, ...(b.deger === "orta" ? { rozet: "Önerilen" } : {}) }));
  const durakli = duraklatildiMi(k);
  const botAcik = d("is_enabled");
  const medyaAcik = d("media_enabled");
  const ilkHata = Object.values(hatalar)[0] ?? null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <AyarKarti id="bot-durum" simge="guc" baslik="Durum"
        bilgi={`Son çalışma ${once(k.last_run_at)} · son 24 saatte ${sayi(saglik?.articles_24h)} haber${k.consecutive_errors ? ` · ${sayi(k.consecutive_errors)} ardışık hata` : ""}`}>
        {durakli ? (
          <div role="status" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 14px", marginBottom: 12, borderRadius: 16, background: RENK.sariZemin, color: "#5C3B00" }}>
            <span style={{ flex: "1 1 220px", fontSize: 14, lineHeight: 1.45 }}>
              <b>Bot kendini duraklattı</b> ({new Date(k.paused_until!).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })} kadar).
              {k.pause_reason ? ` Neden: ${k.pause_reason}` : " Art arda hata alındı."}
            </span>
            <button type="button" disabled={devamMesgul} onClick={() => void devamEt()}
              style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "none", background: RENK.koyu, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              {devamMesgul ? "Devam ettiriliyor…" : "Şimdi devam et"}
            </button>
          </div>
        ) : null}
        <AyarSatiri baslik="Haber botu açık" denetim={<Dugme acik={botAcik} etiket="Haber botu açık" degis={(v) => set({ is_enabled: v })} />} />
        <AyarSatiri baslik="Yeni haber al" kapali={!botAcik}
          denetim={<Dugme acik={d("ingest_enabled")} etiket="Yeni haber al" degis={(v) => set({ ingest_enabled: v })} />} />
        <AyarSatiri baslik="Fotoğraf ve video indir" kapali={!botAcik}
          denetim={<Dugme acik={medyaAcik} etiket="Fotoğraf ve video indir" degis={(v) => set({ media_enabled: v })} />} />
      </AyarKarti>

      <AyarKarti id="bot-cekim" simge="cekim" baslik="Kontrol sıklığı">
        <SecenekKartlari etiket="Kontrol sıklığı" deger={String(aralik)} degis={(v) => set({ poll_interval_sec: Number(v) })} enDar={96}
          secenekler={araliklar.map((x) => ({ deger: String(x), etiket: sureYazisi(x), ...(x === 60 ? { rozet: "Önerilen" } : {}) }))} />
        <div style={{ height: 12 }} />
      </AyarKarti>

      <AyarKarti id="bot-gorsel" simge="gorsel" baslik="Fotoğraf">
        <AyarSatiri baslik="Fotoğrafları kaydet" kapali={!medyaAcik}
          denetim={<Dugme acik={d("image_enabled")} etiket="Fotoğrafları kaydet" degis={(v) => set({ image_enabled: v })} />} />
        <AyarSatiri baslik="Kalite" kapali={!medyaAcik || !d("image_enabled")}
          alt={<SecenekKartlari etiket="Fotoğraf kalitesi" deger={gorsel} secenekler={basamaklar} enDar={110}
            degis={(v) => set({ ...GORSEL_HAZIR[v as KaliteBasamagi] })} />} />
      </AyarKarti>

      <AyarKarti id="bot-video" simge="video" baslik="Video">
        <AyarSatiri baslik="Videoları kaydet" kapali={!medyaAcik}
          denetim={<Dugme acik={d("video_enabled")} etiket="Videoları kaydet" degis={(v) => set({ video_enabled: v })} />} />
        <AyarSatiri baslik="Kalite" kapali={!medyaAcik || !d("video_enabled")}
          alt={<SecenekKartlari etiket="Video kalitesi" deger={video} secenekler={basamaklar} enDar={110}
            degis={(v) => set({ ...VIDEO_HAZIR[v as KaliteBasamagi] })} />} />
      </AyarKarti>

      <AyarKarti id="bot-depo" simge="saklama" baslik="Depo temizliği">
        <AyarSatiri baslik="Kaldırılan dosyaları depodan sil"
          denetim={<Dugme acik={d("storage_cleanup_enabled")} etiket="Kaldırılan dosyaları depodan sil" degis={(v) => set({ storage_cleanup_enabled: v })} />} />
        <AyarSatiri baslik="Sahipsiz dosyaları temizle" kapali={!d("storage_cleanup_enabled")}
          denetim={<Dugme acik={d("orphan_sweep_enabled")} etiket="Sahipsiz dosyaları temizle" degis={(v) => set({ orphan_sweep_enabled: v })} />} />
      </AyarKarti>

      <KayitCubugu sayi={degisen} mesgul={mesgul} kaydet={kaydet} vazgec={() => { setT({}); setHatalar({}); setSunucuHatasi(null); }}
        hata={sunucuHatasi ?? ilkHata} />
    </div>
  );
}
