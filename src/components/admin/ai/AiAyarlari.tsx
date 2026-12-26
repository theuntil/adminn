"use client";
/**
 * Servisler › Yapay zekâ › Ayarlar (66): ai_settings — çocuk güvenliği (modele söylenen konular, yasaklı kelimeler),
 * çeviri, bütçe, model ve çalışma (67: masaüstünde iki simetrik sütun). Ekrandaki her alan işçide ya da veritabanında uygulanır; kayıt admin_update_ai
 * (sunucu yeniden denetler). Model adları ve bağlantı sağlayıcının "Model" bölümünde.
 */
import React from "react";

import { AyarKarti, AyarSatiri, CipSecici, Dugme, KayitCubugu, RENK, SayiGirdisi, Segment } from "@/components/admin/ayar/kit";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { gorevListesiOku, type DilSecenegi } from "@/lib/ai-gorev";
import {
  aiAyarlariOku, ayarHatalari, AYAR_ALANLARI, degisenAyarlar, SINIRLAR,
  type AiAyarlari as Ayarlar, type AyarAdi, type HataDavranisi,
} from "@/lib/ai-yonetim";
import { Bolum, ListeIskeleti } from "@/components/admin/ortak/Bolum";
import { hata, HataKutusu } from "./ortak";

const HATA_SECENEK: ReadonlyArray<readonly [HataDavranisi, string]> = [["basarisiz", "Hatalı say"], ["beklet", "Beklet"], ["atla", "Atla"]];

/** Metin listesi: her öğe ayrı çip (virgül içerebilir); Enter ile eklenir, × ile çıkar */
function ListeGirdisi({ etiket, deger, degis, yerTutucu }: { etiket: string; deger: readonly string[]; degis: (v: string[]) => void; yerTutucu: string }) {
  const [yazi, setYazi] = React.useState("");
  const ekle = () => {
    const y = yazi.replace(/\s+/g, " ").trim().slice(0, 120);
    if (y.length < 2) return;
    if (!deger.some((x) => x.toLocaleLowerCase("tr") === y.toLocaleLowerCase("tr"))) degis([...deger, y].slice(0, 40));
    setYazi("");
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {deger.length ? (
        <ul aria-label={etiket} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {deger.map((o, i) => (
            <li key={`${o}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, minHeight: 32, padding: "4px 4px 4px 12px", borderRadius: 16, background: RENK.nane,
              color: RENK.koyu, fontSize: 13.5, fontWeight: 600, maxWidth: "100%" }}>
              <span style={{ lineHeight: 1.35, overflowWrap: "anywhere" }}>{o}</span>
              <button type="button" aria-label={`${o} çıkar`} onClick={() => degis(deger.filter((_, j) => j !== i))}
                style={{ width: 26, height: 26, borderRadius: 999, border: "none", background: "transparent", color: RENK.koyu, cursor: "pointer", fontSize: 16, lineHeight: 1, flex: "none" }}>×</button>
            </li>
          ))}
        </ul>
      ) : null}
      <span style={{ display: "flex", gap: 8 }}>
        <input value={yazi} onChange={(e) => setYazi(e.target.value)} placeholder={yerTutucu} aria-label={`${etiket}: ekle`} maxLength={120} spellCheck={false}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ekle(); } }}
          style={{ flex: 1, minWidth: 0, height: 44, padding: "0 14px", borderRadius: 12, border: `1px solid ${RENK.kenar}`, fontSize: 14.5, fontFamily: "inherit", color: RENK.yazi, outline: "none", background: "#fff" }} />
        <button type="button" onClick={ekle} disabled={yazi.trim().length < 2}
          style={{ height: 44, padding: "0 16px", borderRadius: 999, border: "none", background: yazi.trim().length < 2 ? RENK.kul : RENK.acik, color: RENK.koyu, fontSize: 14, fontWeight: 600, cursor: "pointer", flex: "none" }}>Ekle</button>
      </span>
    </div>
  );
}

export default function AiAyarlari(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [kayitli, setKayitli] = React.useState<Ayarlar | null | undefined>(undefined);
  const [diller, setDiller] = React.useState<DilSecenegi[]>([]);
  const [taslak, setTaslak] = React.useState<Partial<Ayarlar>>({});
  const [hatalar, setHatalar] = React.useState<Partial<Record<AyarAdi, string>>>({});
  const [mesgul, setMesgul] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [a, g] = await Promise.all([
      sb.from("ai_settings").select(AYAR_ALANLARI.join(",")).maybeSingle(),
      sb.rpc("admin_ai_gorevler"),
    ]);
    setKayitli(a.error || !a.data ? null : aiAyarlariOku(a.data));
    if (!g.error) setDiller(gorevListesiOku(g.data).diller);
  }, [api]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api) return null;
  if (kayitli === undefined) return <Bolum etiket="Ayarlar"><ListeIskeleti satir={4} /></Bolum>;
  if (kayitli === null) return <Bolum etiket="Ayarlar"><HataKutusu metin="Ayarlar okunamadı. Ayar yönetme izni gerekir." yeniden={() => void oku()} /></Bolum>;

  const d = <K extends AyarAdi>(k: K): Ayarlar[K] => (k in taslak ? (taslak[k] as Ayarlar[K]) : kayitli[k]);
  const yaz = <K extends AyarAdi>(k: K, v: Ayarlar[K]) => {
    setTaslak((t) => ({ ...t, [k]: v }));
    setHatalar((h) => { if (!(k in h)) return h; const n = { ...h }; delete n[k]; return n; });
    setSunucuHatasi(null);
  };
  const degisen = degisenAyarlar(kayitli, taslak);
  const sayi = Object.keys(degisen).length;
  const vazgec = () => { setTaslak({}); setHatalar({}); setSunucuHatasi(null); };
  const kaydet = async (): Promise<boolean> => {
    const h = ayarHatalari(degisen);
    setHatalar(h);
    if (Object.keys(h).length) { setSunucuHatasi("İşaretli alanları düzelt"); return false; }
    const sb = api.sb();
    if (!sb) return false;
    setMesgul(true);
    try {
      const { error } = await sb.rpc("admin_update_ai", { p_patch: degisen });
      if (error) throw error;
      api.toast("success", "Ayarlar kaydedildi", "Yapay zekâ");
      setTaslak({});
      await oku();
      return true;
    } catch (e) {
      setSunucuHatasi(hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };
  /* ⚠ bileşen değil, düz işlev: render içinde tanımlanan bileşen her çizimde yeniden kurulur ve girdi odağı kaybolurdu */
  const sayiSatiri = (k: AyarAdi, baslik: string, birim?: string) => {
    const s = SINIRLAR[k];
    const v = d(k);
    return (
      <AyarSatiri key={k} baslik={baslik} uyari={hatalar[k]} denetim={
        <SayiGirdisi etiket={baslik} deger={typeof v === "number" && Number.isFinite(v) ? v : ""} birim={birim} alt={s?.alt} ust={s?.ust} adim={s?.adim ?? 1}
          genislik={birim && birim.length > 2 ? 170 : 150} degis={(x) => yaz(k, (x === "" ? Number.NaN : x) as Ayarlar[typeof k])} />
      } />
    );
  };

  return (
    <div className="kb-ai-ayar-izgara" role="group" aria-label="Yapay zekâ ayarları">
      {/* 67: masaüstünde iki sütun (içerik | çalışma); dar ekranda alt alta */}
      <div className="kb-ai-ayar-sutun">
      <AyarKarti simge="kalkan" baslik="Çocuk güvenliği">
        <AyarSatiri baslik="Çocuğa uygun olmayan konular" uyari={hatalar.cocuk_konular}
          alt={<ListeGirdisi etiket="Çocuğa uygun olmayan konular" deger={d("cocuk_konular")} degis={(v) => yaz("cocuk_konular", v)} yerTutucu="Konu yaz, Enter" />} />
        <AyarSatiri baslik="Yasaklı kelimeler" uyari={hatalar.cocuk_kelimeler}
          alt={<ListeGirdisi etiket="Yasaklı kelimeler" deger={d("cocuk_kelimeler")} degis={(v) => yaz("cocuk_kelimeler", v)} yerTutucu="Kelime yaz, Enter" />} />
      </AyarKarti>

      <AyarKarti simge="ceviri" baslik="Çeviri">
        <AyarSatiri baslik="Çeviri" denetim={<Dugme acik={d("ceviri_enabled")} etiket="Çeviri" degis={(v) => yaz("ceviri_enabled", v)} />} />
        <AyarSatiri baslik="Haber metnini de çevir" bilgi={d("ceviri_govde") ? undefined : "Yalnız başlık ve özet"} kapali={!d("ceviri_enabled")}
          denetim={<Dugme acik={d("ceviri_govde")} etiket="Haber metnini de çevir" degis={(v) => yaz("ceviri_govde", v)} />} />
        <AyarSatiri baslik="Başlık çevirisi" denetim={<Dugme acik={d("baslik_ceviri_enabled")} etiket="Başlık çevirisi" degis={(v) => yaz("baslik_ceviri_enabled", v)} />}
          alt={d("baslik_ceviri_enabled") && diller.length ? (
            <CipSecici etiket="Başlık dilleri" secenekler={diller.map((x) => ({ deger: x.kod, etiket: x.ad }))} secili={d("baslik_dilleri")}
              degis={(l) => yaz("baslik_dilleri", diller.map((x) => x.kod).filter((k) => l.includes(k)).slice(0, 30))} />
          ) : undefined} />
      </AyarKarti>

      <AyarKarti simge="model" baslik="Model">
        {sayiSatiri("temperature", "Yaratıcılık")}
        {sayiSatiri("max_output_tokens", "En uzun yanıt", "token")}
        {sayiSatiri("request_timeout_sec", "Yanıt bekleme", "sn")}
        <AyarSatiri baslik="Hata olunca yedek sağlayıcıya geç" denetim={<Dugme acik={d("yedege_gec")} etiket="Hata olunca yedek sağlayıcıya geç" degis={(v) => yaz("yedege_gec", v)} />} />
      </AyarKarti>
      </div>

      <div className="kb-ai-ayar-sutun">
      <AyarKarti simge="kota" baslik="Bütçe">
        {sayiSatiri("gunluk_butce_usd", "Günlük bütçe", "$")}
        {sayiSatiri("gunluk_max_haber", "Günlük en çok çağrı", "çağrı")}
        <AyarSatiri baslik="Bütçeyi güne yay" denetim={<Dugme acik={d("butceyi_yay")} etiket="Bütçeyi güne yay" degis={(v) => yaz("butceyi_yay", v)} />} />
      </AyarKarti>

      <AyarKarti simge="calisma" baslik="Çalışma">
        {sayiSatiri("concurrency", "Aynı anda iş", "iş")}
        {sayiSatiri("parti_boyutu", "Bir seferde alınan", "iş")}
        {sayiSatiri("poll_bos_sn", "Kuyruk boşken bakma aralığı", "sn")}
        {sayiSatiri("poll_dolu_sn", "Kuyruk doluyken bakma aralığı", "sn")}
        {sayiSatiri("max_attempts", "Deneme sayısı", "kez")}
        {sayiSatiri("retry_backoff_sec", "Yeniden deneme aralığı", "sn")}
        {sayiSatiri("takilan_is_dakika", "Takılan işi geri al", "dk")}
        {sayiSatiri("geriye_donuk_gun", "En eski haber", "gün")}
        <AyarSatiri baslik="Analiz denemeleri bitince" denetim={<Segment etiket="Analiz denemeleri bitince" deger={d("analiz_hata")} secenekler={HATA_SECENEK} degis={(v) => yaz("analiz_hata", v)} />} />
        <AyarSatiri baslik="Çeviri denemeleri bitince" denetim={<Segment etiket="Çeviri denemeleri bitince" deger={d("ceviri_hata")} secenekler={HATA_SECENEK} degis={(v) => yaz("ceviri_hata", v)} />} />
        <AyarSatiri baslik="Kuyruk durursa uyar" denetim={<Dugme acik={d("watchdog_enabled")} etiket="Kuyruk durursa uyar" degis={(v) => yaz("watchdog_enabled", v)} />} />
        {d("watchdog_enabled") ? sayiSatiri("watchdog_stale_dk", "Uyarı süresi", "dk") : null}
      </AyarKarti>
      </div>
      <KayitCubugu sayi={sayi} mesgul={mesgul} kaydet={kaydet} vazgec={vazgec} hata={sunucuHatasi} />
    </div>
  );
}
