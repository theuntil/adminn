"use client";
/**
 * Ayarlar › Haber botu (31) — tüm haber kaynakları için genel ayarlar (bot_settings).
 *
 * Eski haber botunun (docker) panelden yönetilen ayarlarının hepsi: çekim, görsel (biçim, kalite, boyut),
 * video (çözünürlük, sıkıştırma, kodlama hızı, ses), medya indirme, uyarılar, nöbetçi ve depo temizliği.
 * Haber kaynağının kendi ayarı ("Genel ayar" dışındaki seçim) bunun üstüne yazar.
 *
 * Okuma: bot_settings ve bot_health (ayar.yonet). Yazma: admin_update_bot(p_patch) — yalnız değişen alanlar;
 * sunucu her alanı veritabanı kurallarıyla yeniden denetler ve yönetim kaydına yazar. Haber ve metin silinmez:
 * depo temizliği yalnız kaldırılmış medya dosyalarını depodan siler.
 */
import React from "react";

import { apiOku, Bos, Iskelet } from "@/components/admin/bildirim/ortak";
import {
  AyarKarti, AyarSatiri, BolumGezgini, Dugme, KayitCubugu, MetinGirdisi, RENK, SayiGirdisi, SecenekKartlari, type Secenek,
} from "@/components/admin/ayar/kit";
import {
  botAyarHatalari, botYamasi, duraklatildiMi, GORSEL_KALITE, KODLAMA_HIZLARI, SES_KALITE, TUR_ARALIGI, VIDEO_KALITE,
  type BotAyari, type BotTaslagi, type YazilabilirAlan,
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

const BOLUMLER = [
  { id: "bot-durum", ad: "Durum", simge: "guc" }, { id: "bot-cekim", ad: "Çekim", simge: "cekim" }, { id: "bot-gorsel", ad: "Görsel", simge: "gorsel" },
  { id: "bot-video", ad: "Video", simge: "video" }, { id: "bot-medya", ad: "İndirme", simge: "medya" }, { id: "bot-uyari", ad: "Uyarılar", simge: "uyari" },
  { id: "bot-depo", ad: "Depo temizliği", simge: "saklama" },
] as const;

/** Sayı alanlarının erişilebilir adları (ekrandaki satır başlıklarıyla aynı) */
const ETIKET: Partial<Record<YazilabilirAlan, string>> = {
  poll_interval_sec: "Tur aralığı", max_items_per_run: "Turda en fazla haber", backfill_lookback_min: "Geriye dönük tarama",
  request_timeout_sec: "Yanıt bekleme süresi", feed_max_retries: "Yeniden deneme", feed_retry_backoff_ms: "Denemeler arası bekleme",
  image_quality: "Görsel kalitesi", image_max_bytes: "En büyük kaynak dosya", video_crf_short: "Kısa video sıkıştırması", video_crf_long: "Uzun video sıkıştırması",
  video_audio_kbps: "Ses kalitesi", video_short_max_sec: "Kısa video sınırı", video_skip_over_sec: "Dönüştürme sınırı", video_max_bytes: "En büyük video dosyası",
  video_concurrency: "Aynı anda dönüştürülen video", video_threads: "Dönüştürme iş parçacığı", media_concurrency: "Aynı anda indirme",
  media_rate_per_sec: "Saniyedeki istek", media_max_attempts: "Deneme sayısı", media_download_timeout_sec: "İndirme bekleme süresi",
  alert_min_consecutive: "Kaç ardışık hatada", alert_cooldown_min: "Aynı uyarı için bekleme", alert_daily_cap: "Günlük en fazla uyarı",
  watchdog_stale_min: "Nöbetçi süresi", storage_grace_days: "Silmeden önce bekle", orphan_sweep_interval_hours: "Tarama aralığı",
};

const HIZ_ADI: Record<string, string> = {
  ultrafast: "En hızlı", superfast: "Çok hızlı", veryfast: "Hızlı", faster: "Biraz hızlı", fast: "Dengeli", medium: "Küçük dosya", slow: "En küçük dosya",
};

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
  const sayiAlan = (ad: YazilabilirAlan, birim: string, carpan = 1) => {
    const v = d(ad) as number;
    return (
      <SayiGirdisi etiket={ETIKET[ad] ?? ad} deger={Number.isFinite(v) ? Math.round((v / carpan) * 100) / 100 : ""} birim={birim} hata={hatalar[ad] ?? null}
        degis={(x) => set({ [ad]: x === "" ? Number.NaN : carpan === 1 ? x : Math.round(x * carpan) } as BotTaslagi)} />
    );
  };

  const kaydet = async () => {
    const sb = api.sb();
    if (!sb) return;
    const h = botAyarHatalari(yama, k);
    setHatalar(h);
    if (Object.keys(h).length) { setSunucuHatasi("İşaretli alanları düzelt."); return; }
    setMesgul(true);
    setSunucuHatasi(null);
    try {
      const { error } = await sb.rpc("admin_update_bot", { p_patch: yama });
      if (error) throw error;
      setT({});
      await oku();
      api.toast("success", "Bot ayarları kaydedildi", "Bot yeni ayarları bir sonraki turda kullanır.");
    } catch (e) {
      setSunucuHatasi(hata(e));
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

  /* hazır ayar kartları: değer hazırlardan biri değilse "Özel" seçili ve sayı alanı açılır */
  const kalite = d("image_quality");
  const kaliteKarti = GORSEL_KALITE.some((x) => x.deger === kalite) ? String(kalite) : "ozel";
  const vk = VIDEO_KALITE.find((x) => x.kisa === d("video_crf_short") && x.uzun === d("video_crf_long"));
  const aralik = d("poll_interval_sec");
  const aralikKarti = (TUR_ARALIGI as readonly number[]).includes(aralik) ? String(aralik) : "ozel";
  const ses = d("video_audio_kbps");
  const sesKarti = (SES_KALITE as readonly number[]).includes(ses) ? String(ses) : "ozel";
  const hiz = d("video_preset");
  const hizlar: Array<Secenek<string>> = (["ultrafast", "veryfast", "fast", "medium"] as const).map((x) => ({ deger: x, etiket: HIZ_ADI[x]!, alt: x, ...(x === "veryfast" ? { rozet: "Önerilen" } : {}) }));
  if (!hizlar.some((x) => x.deger === hiz) && (KODLAMA_HIZLARI as readonly string[]).includes(hiz)) hizlar.push({ deger: hiz, etiket: HIZ_ADI[hiz] ?? hiz, alt: hiz });
  const durakli = duraklatildiMi(k);
  const botAcik = d("is_enabled");
  const medyaAcik = d("media_enabled");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <BolumGezgini bolumler={BOLUMLER} />

      <AyarKarti id="bot-durum" simge="guc" baslik="Durum"
        metin={`Son çalışma ${once(k.last_run_at)} · son 24 saatte ${sayi(saglik?.articles_24h)} haber${k.consecutive_errors ? ` · ${sayi(k.consecutive_errors)} ardışık hata` : ""}`}>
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
        <AyarSatiri baslik="Haber botu açık" metin="Kapalıyken haber de medya da alınmaz; yayındaki haberlere dokunulmaz."
          denetim={<Dugme acik={botAcik} etiket="Haber botu açık" degis={(v) => set({ is_enabled: v })} />} />
        <AyarSatiri baslik="Yeni haber al" metin="Kapalıyken bot çalışır (medya, temizlik) ama kaynaklardan yeni haber almaz." kapali={!botAcik}
          denetim={<Dugme acik={d("ingest_enabled")} etiket="Yeni haber al" degis={(v) => set({ ingest_enabled: v })} />} />
      </AyarKarti>

      <AyarKarti id="bot-cekim" simge="cekim" baslik="Çekim" metin="Kaynaklara ne sıklıkla ve nasıl sorulsun. Kaynağın kendi yoklama aralığı ayrıca uygulanır.">
        <AyarSatiri baslik="Tur aralığı" metin="Bot bu aralıkla bir tur atar (en az 30 sn; İHA kuralı)." kapali={!botAcik}
          alt={
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <SecenekKartlari etiket="Tur aralığı" deger={aralikKarti} degis={(v) => set({ poll_interval_sec: v === "ozel" ? (aralikKarti === "ozel" ? aralik : 90) : Number(v) })}
                secenekler={[...TUR_ARALIGI.map((x) => ({ deger: String(x), etiket: sureYazisi(x), ...(x === 60 ? { rozet: "Önerilen" } : {}) })), { deger: "ozel", etiket: "Özel" }]} enDar={96} />
              {aralikKarti === "ozel" ? <div style={{ display: "flex", justifyContent: "flex-end" }}>{sayiAlan("poll_interval_sec", "sn")}</div> : null}
            </div>
          } />
        <AyarSatiri baslik="Turda en fazla haber" metin="Bir turda işlenecek en çok haber (en yeniler önce)." denetim={sayiAlan("max_items_per_run", "haber")} />
        <AyarSatiri baslik="Geriye dönük tarama" metin="Kaçırılan haber kalmasın diye her turda bu kadar geriye bakılır." denetim={sayiAlan("backfill_lookback_min", "dk")} />
        <AyarSatiri baslik="Yanıt bekleme süresi" metin="Kaynak bu sürede yanıt vermezse istek kesilir." denetim={sayiAlan("request_timeout_sec", "sn")} />
        <AyarSatiri baslik="Yeniden deneme" metin="Geçici hatada aynı istek kaç kez daha denensin." denetim={sayiAlan("feed_max_retries", "kez")} />
        <AyarSatiri baslik="Denemeler arası bekleme" metin="Her denemede iki katına çıkar." denetim={sayiAlan("feed_retry_backoff_ms", "ms")} />
        <AyarSatiri baslik="Tanıtıcı (User-Agent)" metin="Kaynaklara giden isteklerde botun adı. Ajans istemedikçe değiştirme."
          alt={<MetinGirdisi etiket="Tanıtıcı" deger={d("feed_user_agent")} hata={hatalar.feed_user_agent ?? null} degis={(v) => set({ feed_user_agent: v })} />} />
      </AyarKarti>

      <AyarKarti id="bot-gorsel" simge="gorsel" baslik="Görsel" metin="Fotoğraflar kendi depona hangi biçim ve kalitede kaydedilsin.">
        <AyarSatiri baslik="Fotoğrafları işle" metin="Kapalıyken haberler fotoğrafsız gelir." kapali={!medyaAcik}
          denetim={<Dugme acik={d("image_enabled")} etiket="Fotoğrafları işle" degis={(v) => set({ image_enabled: v })} />} />
        <AyarSatiri baslik="Biçim" kapali={!d("image_enabled")} alt={
          <SecenekKartlari etiket="Görsel biçimi" deger={d("image_format")} degis={(v) => set({ image_format: v })}
            secenekler={[{ deger: "avif", etiket: "AVIF", alt: "En küçük dosya", rozet: "Önerilen" }, { deger: "webp", etiket: "WebP", alt: "Dengeli" }, { deger: "jpeg", etiket: "JPEG", alt: "En uyumlu" }]} />
        } />
        <AyarSatiri baslik="Kalite" metin={`Şu an ${kalite}. AVIF ve WebP'de 50–65, JPEG'de 75–85 önerilir.`} kapali={!d("image_enabled")} alt={
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <SecenekKartlari etiket="Görsel kalitesi" deger={kaliteKarti} degis={(v) => set({ image_quality: v === "ozel" ? (kaliteKarti === "ozel" ? kalite : 72) : Number(v) })}
              secenekler={[...GORSEL_KALITE.map((x) => ({ deger: String(x.deger), etiket: x.ad, alt: String(x.deger) })), { deger: "ozel", etiket: "Özel", alt: "20–95" }]} enDar={110} />
            {kaliteKarti === "ozel" ? <div style={{ display: "flex", justifyContent: "flex-end" }}>{sayiAlan("image_quality", "/ 95")}</div> : null}
          </div>
        } />
        {d("image_format") === "avif" ? (
          <AyarSatiri baslik="WebP yedeği" metin="AVIF açamayan eski tarayıcılar için ayrıca WebP kaydedilir." kapali={!d("image_enabled")}
            denetim={<Dugme acik={d("image_fallback_webp")} etiket="WebP yedeği" degis={(v) => set({ image_fallback_webp: v })} />} />
        ) : null}
        <AyarSatiri baslik="Bulanık önizleme" metin="Fotoğraf yüklenirken yerinde bulanık bir önizleme görünür." kapali={!d("image_enabled")}
          denetim={<Dugme acik={d("image_blurhash")} etiket="Bulanık önizleme" degis={(v) => set({ image_blurhash: v })} />} />
        <AyarSatiri baslik="En büyük kaynak dosya" metin="Bundan büyük fotoğraf indirilmez." kapali={!d("image_enabled")}
          denetim={sayiAlan("image_max_bytes", "MB", 1_048_576)} />
        <AyarSatiri baslik="Kaydedilen boyutlar" metin="Her fotoğraf bu genişliklerde kaydedilir (liste, kart, tam boy)."
          denetim={<span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>{(k.image_variants ?? []).map((v) => (
            <span key={v.name} style={{ height: 30, padding: "0 12px", borderRadius: 999, background: RENK.kul, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{v.w} px</span>
          ))}</span>} />
      </AyarKarti>

      <AyarKarti id="bot-video" simge="video" baslik="Video" metin="Videolar hangi kalitede kaydedilsin. Kaynakta video ayrıca açılmalı.">
        <AyarSatiri baslik="Videoları işle" metin="Kapalıyken videolar alınmaz." kapali={!medyaAcik}
          denetim={<Dugme acik={d("video_enabled")} etiket="Videoları işle" degis={(v) => set({ video_enabled: v })} />} />
        <AyarSatiri baslik="Çözünürlük" metin="Daha büyük video bu yüksekliğe küçültülür." kapali={!d("video_enabled")} alt={
          <SecenekKartlari etiket="Video çözünürlüğü" deger={String(d("video_max_height"))} degis={(v) => set({ video_max_height: Number(v) })}
            secenekler={[{ deger: "360", etiket: "360p", alt: "Düşük" }, { deger: "480", etiket: "480p", alt: "Orta" }, { deger: "720", etiket: "720p", alt: "Yüksek", rozet: "Önerilen" }, { deger: "1080", etiket: "1080p", alt: "Full HD" }]} enDar={110} />
        } />
        <AyarSatiri baslik="Kalite" metin={`Sıkıştırma (CRF): kısa videoda ${d("video_crf_short")}, uzunda ${d("video_crf_long")}. Küçük sayı daha iyi görüntü, daha büyük dosya.`} kapali={!d("video_enabled")} alt={
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <SecenekKartlari etiket="Video kalitesi" deger={vk ? vk.ad : "ozel"}
              degis={(v) => { const p = VIDEO_KALITE.find((x) => x.ad === v); if (p) set({ video_crf_short: p.kisa, video_crf_long: p.uzun }); else if (vk) set({ video_crf_short: vk.kisa - 1, video_crf_long: vk.uzun - 1 }); }}
              secenekler={[...VIDEO_KALITE.map((x) => ({ deger: x.ad, etiket: x.ad, alt: `CRF ${x.kisa} / ${x.uzun}`, ...(x.ad === "Dengeli" ? { rozet: "Önerilen" } : {}) })), { deger: "ozel", etiket: "Özel", alt: "18–35" }]} enDar={120} />
            {!vk ? (
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: RENK.soluk }}>Kısa {sayiAlan("video_crf_short", "CRF")}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: RENK.soluk }}>Uzun {sayiAlan("video_crf_long", "CRF")}</span>
              </div>
            ) : null}
          </div>
        } />
        <AyarSatiri baslik="Kodlama hızı" metin="Hızlı kodlama sunucuyu az yorar, dosya biraz büyük olur." kapali={!d("video_enabled")} alt={
          <SecenekKartlari etiket="Kodlama hızı" deger={hiz} degis={(v) => set({ video_preset: v })} secenekler={hizlar} enDar={120} />
        } />
        <AyarSatiri baslik="Ses kalitesi" kapali={!d("video_enabled")} alt={
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <SecenekKartlari etiket="Ses kalitesi" deger={sesKarti} degis={(v) => set({ video_audio_kbps: v === "ozel" ? (sesKarti === "ozel" ? ses : 112) : Number(v) })}
              secenekler={[...SES_KALITE.map((x) => ({ deger: String(x), etiket: `${x} kbps`, alt: x <= 64 ? "Konuşma" : x <= 96 ? "Dengeli" : x <= 128 ? "İyi" : "Müzik", ...(x === 96 ? { rozet: "Önerilen" } : {}) })), { deger: "ozel", etiket: "Özel" }]} enDar={100} />
            {sesKarti === "ozel" ? <div style={{ display: "flex", justifyContent: "flex-end" }}>{sayiAlan("video_audio_kbps", "kbps")}</div> : null}
          </div>
        } />
        <AyarSatiri baslik="Kısa video sınırı" metin="Bu süreye kadar olan videolar kısa sayılır ve daha yüksek kaliteyle kodlanır." kapali={!d("video_enabled")}
          denetim={sayiAlan("video_short_max_sec", "dk", 60)} />
        <AyarSatiri baslik="Dönüştürme sınırı" metin="Bundan uzun video dönüştürülmez; yalnız kapak görseli saklanır." kapali={!d("video_enabled")}
          denetim={sayiAlan("video_skip_over_sec", "dk", 60)} />
        <AyarSatiri baslik="En büyük video dosyası" metin="Bundan büyük dosya indirilmez." kapali={!d("video_enabled")} denetim={sayiAlan("video_max_bytes", "MB", 1_048_576)} />
        <AyarSatiri baslik="Aynı anda dönüştürülen video" metin="Sunucu güçlüyse artır (1–4)." kapali={!d("video_enabled")} denetim={sayiAlan("video_concurrency", "video")} />
        <AyarSatiri baslik="Dönüştürme iş parçacığı" metin="Bir videonun kullanacağı işlemci çekirdeği (1–8)." kapali={!d("video_enabled")} denetim={sayiAlan("video_threads", "çekirdek")} />
      </AyarKarti>

      <AyarKarti id="bot-medya" simge="medya" baslik="Medya indirme" metin="Fotoğraf ve videoların kaynaktan indirilmesi.">
        <AyarSatiri baslik="Medya indir" metin="Kapalıyken ne fotoğraf ne video indirilir; haber metinleri gelmeye devam eder."
          denetim={<Dugme acik={medyaAcik} etiket="Medya indir" degis={(v) => set({ media_enabled: v })} />} />
        <AyarSatiri baslik="Aynı anda indirme" kapali={!medyaAcik} denetim={sayiAlan("media_concurrency", "dosya")} />
        <AyarSatiri baslik="Saniyedeki istek" metin="Kaynağın medya sunucusunu yormamak için (0,1–20)." kapali={!medyaAcik} denetim={sayiAlan("media_rate_per_sec", "/ sn")} />
        <AyarSatiri baslik="Deneme sayısı" metin="İndirilemeyen dosya kaç kez yeniden denensin." kapali={!medyaAcik} denetim={sayiAlan("media_max_attempts", "kez")} />
        <AyarSatiri baslik="İndirme bekleme süresi" kapali={!medyaAcik} denetim={sayiAlan("media_download_timeout_sec", "sn")} />
        {saglik?.media_pending ? <span style={{ fontSize: 13, color: RENK.soluk, padding: "4px 0 12px" }}>Kuyrukta {sayi(saglik.media_pending)} dosya bekliyor.</span> : null}
      </AyarKarti>

      <AyarKarti id="bot-uyari" simge="uyari" baslik="Uyarılar" metin="Bot sorun yaşarsa e-postayla haber verilsin.">
        <AyarSatiri baslik="Uyarı gönder" denetim={<Dugme acik={d("alerts_enabled")} etiket="Uyarı gönder" degis={(v) => set({ alerts_enabled: v })} />} />
        <AyarSatiri baslik="Uyarı e-postası" metin="Boş bırakılırsa e-posta gönderilmez (uyarılar yine kayda geçer)." kapali={!d("alerts_enabled")}
          alt={<MetinGirdisi etiket="Uyarı e-postası" tur="email" deger={d("alert_email") ?? ""} yerTutucu="ornek@alanadiniz.com" hata={hatalar.alert_email ?? null} degis={(v) => set({ alert_email: v })} />} />
        <AyarSatiri baslik="Kaç ardışık hatada" kapali={!d("alerts_enabled")} denetim={sayiAlan("alert_min_consecutive", "hata")} />
        <AyarSatiri baslik="Aynı uyarı için bekleme" metin="Aynı sorun için bu süre dolmadan yeni e-posta gitmez." kapali={!d("alerts_enabled")} denetim={sayiAlan("alert_cooldown_min", "dk")} />
        <AyarSatiri baslik="Günlük en fazla uyarı" kapali={!d("alerts_enabled")} denetim={sayiAlan("alert_daily_cap", "e-posta")} />
        <AyarSatiri baslik="Düzelince haber ver" kapali={!d("alerts_enabled")} denetim={<Dugme acik={d("alert_on_recovery")} etiket="Düzelince haber ver" degis={(v) => set({ alert_on_recovery: v })} />} />
        <AyarSatiri baslik="Kritik uyarılar beklemesiz" metin="Kritik sorunlarda bekleme ve günlük sınır uygulanmaz." kapali={!d("alerts_enabled")}
          denetim={<Dugme acik={d("alert_critical_bypass")} etiket="Kritik uyarılar beklemesiz" degis={(v) => set({ alert_critical_bypass: v })} />} />
        <AyarSatiri baslik="Nöbetçi" metin="Bot belirli süre hiç tur atmazsa uyarı verilir."
          denetim={<Dugme acik={d("watchdog_enabled")} etiket="Nöbetçi" degis={(v) => set({ watchdog_enabled: v })} />} />
        <AyarSatiri baslik="Nöbetçi süresi" kapali={!d("watchdog_enabled")} denetim={sayiAlan("watchdog_stale_min", "dk")} />
      </AyarKarti>

      <AyarKarti id="bot-depo" simge="saklama" baslik="Depo temizliği" metin="Kaldırılan medya dosyalarının depodan silinmesi. Haberler ve metinler silinmez.">
        <AyarSatiri baslik="Kaldırılan dosyaları sil" metin="Kapalıyken dosyalar depoda kalır, silme kuyruğu bekler."
          denetim={<Dugme acik={d("storage_cleanup_enabled")} etiket="Kaldırılan dosyaları sil" degis={(v) => set({ storage_cleanup_enabled: v })} />} />
        <AyarSatiri baslik="Silmeden önce bekle" metin="Yanlışlıkla kaldırılan dosya bu süre içinde geri gelebilir. 0 = hemen." kapali={!d("storage_cleanup_enabled")}
          denetim={sayiAlan("storage_grace_days", "gün")} />
        <AyarSatiri baslik="Sahipsiz dosya taraması" metin="Hiçbir habere ya da medyaya bağlı olmayan, 24 saatten eski dosyalar silme kuyruğuna alınır." kapali={!d("storage_cleanup_enabled")}
          denetim={<Dugme acik={d("orphan_sweep_enabled")} etiket="Sahipsiz dosya taraması" degis={(v) => set({ orphan_sweep_enabled: v })} />} />
        <AyarSatiri baslik="Tarama aralığı" kapali={!d("storage_cleanup_enabled") || !d("orphan_sweep_enabled")} denetim={sayiAlan("orphan_sweep_interval_hours", "saat")} />
      </AyarKarti>

      <KayitCubugu sayi={degisen} mesgul={mesgul} kaydet={() => void kaydet()} vazgec={() => { setT({}); setHatalar({}); setSunucuHatasi(null); }} hata={sunucuHatasi} />
    </div>
  );
}
