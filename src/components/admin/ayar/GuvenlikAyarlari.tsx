"use client";
/**
 * Ayarlar › Güvenlik (32) — güvenlik panosu ve denetim raporunun panelden yönetilen kararları.
 *
 *   Durum              admin_guvenlik_durumu(): RLS'siz tablo, arama yolu sabit olmayan yetkili işlev, beklenmeyen
 *                      anonim işlev, 24 saatte başarısız giriş / CSP ihlali, aktif IP yasağı ve bulgular
 *   İçerik politikası  site ve panel için Yalnız raporla | Engelle (admin_csp_kip), son 7 günün ihlal özeti
 *   Olay anahtarları   amaç başına anahtar ve yenileme (admin_olay_anahtari_yenile; eski anahtar 10 dk daha geçer)
 *   Kişisel veri       ham IP saklama süresi (admin_ham_ip_saklama)
 *   Kasa yedeği        kasa anahtarının parolalı yedeği (/api/kasa/yedek → süreç yöneticisi; anahtar panele düz gelmez)
 *
 * Okuma ayar.yonet; kasa yedeği sir.yonet (sunucu ayrıca denetler). Her işlem yönetim kaydına yazılır.
 */
import React from "react";

import { apiOku, Bos, Iskelet } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, BolumGezgini, MetinGirdisi, RENK, SecenekKartlari, Segment } from "@/components/admin/ayar/kit";
import {
  AMAC_ADI, bulgular, cspOzetiOku, durumOku, olayAnahtarlariOku, parolaSorunu, redUyarisi, SAKLAMA_GUNLERI, saklamaAdi, yedekDosyasi,
  type CspKip, type CspOzeti, type GuvenlikDurumu, type OlayAmaci, type OlayAnahtari,
} from "@/lib/guvenlik-durumu";
import { hataMetni, type VeriHatasi } from "@/lib/hata";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number) => n.toLocaleString("tr-TR");
function once(iso: string | null): string {
  if (!iso) return "hiç";
  const sn = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (!Number.isFinite(sn)) return "—";
  if (sn < 90) return "az önce";
  if (sn < 3600) return `${Math.round(sn / 60)} dk önce`;
  if (sn < 86_400) return `${Math.round(sn / 3600)} sa önce`;
  return `${Math.round(sn / 86_400)} gün önce`;
}

const BOLUMLER = [
  { id: "gv-durum", ad: "Durum", simge: "kalkan" }, { id: "gv-csp", ad: "İçerik politikası", simge: "filtre" },
  { id: "gv-anahtar", ad: "Olay anahtarları", simge: "anahtar" }, { id: "gv-veri", ad: "Kişisel veri", simge: "saklama" },
  { id: "gv-kasa", ad: "Kasa yedeği", simge: "kilit" },
] as const;

const DUZEY_RENGI = { kritik: RENK.kirmizi, uyari: "#B26A00", iyi: "#2F7A12" } as const;
const KIP_SECENEK: ReadonlyArray<readonly [CspKip, string]> = [["rapor", "Yalnız raporla"], ["zorla", "Engelle"]];

function Kutucuk({ ad, deger, iyi }: { ad: string; deger: string; iyi: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "14px 16px", borderRadius: 16, background: iyi ? RENK.zemin : RENK.sariZemin }}>
      <span style={{ fontSize: 12.5, color: RENK.soluk }}>{ad}</span>
      <span style={{ fontSize: 22, fontWeight: 700, color: iyi ? RENK.yazi : RENK.sari, fontVariantNumeric: "tabular-nums" }}>{deger}</span>
    </div>
  );
}

function KucukDugme({ etiket, tikla, mesgul, koyu }: { etiket: string; tikla: () => void; mesgul?: boolean; koyu?: boolean }) {
  return (
    <button type="button" disabled={mesgul} onClick={tikla}
      style={{ height: 38, padding: "0 16px", borderRadius: 999, border: "none", cursor: mesgul ? "wait" : "pointer", fontSize: 14, fontWeight: 600,
        background: koyu ? RENK.koyu : RENK.kul, color: koyu ? "#fff" : RENK.koyu, opacity: mesgul ? 0.6 : 1, whiteSpace: "nowrap" }}>
      {etiket}
    </button>
  );
}

export default function GuvenlikAyarlari(props: { api?: unknown; db?: unknown }) {
  const api = apiOku(props.api);
  const [d, setD] = React.useState<GuvenlikDurumu | null | undefined>(undefined);
  const [csp, setCsp] = React.useState<CspOzeti[]>([]);
  const [anahtarlar, setAnahtarlar] = React.useState<OlayAnahtari[]>([]);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const [kasaAcik, setKasaAcik] = React.useState(false);
  const [parola, setParola] = React.useState("");
  const [tekrar, setTekrar] = React.useState("");
  const [kasaHata, setKasaHata] = React.useState<string | null>(null);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [a, c, k] = await Promise.all([
      sb.rpc("admin_guvenlik_durumu"), sb.rpc("admin_csp_raporlari", { p_gun: 7 }), sb.rpc("admin_olay_anahtarlari"),
    ]);
    if (a.error) { setD(null); return; }
    setD(durumOku(a.data));
    setCsp(c.error ? [] : cspOzetiOku(c.data));
    setAnahtarlar(k.error ? [] : olayAnahtarlariOku(k.data));
  }, [api]);
  React.useEffect(() => { void oku().catch(() => setD(null)); }, [oku]);

  if (!api) return null;
  if (d === undefined) return <section style={{ padding: 4 }}><Iskelet satir={5} /></section>;
  if (d === null) return <Bos baslik="Güvenlik durumu okunamadı" metin="Ayar yönetme izni gerekir." />;

  const islem = async (ad: string, is: () => PromiseLike<{ error: unknown }>, basari: string, ayrinti?: string) => {
    setMesgul(ad);
    try {
      const { error } = await is();
      if (error) throw error;
      await oku();
      api.toast("success", basari, ayrinti);
    } catch (e) {
      api.toast("error", "Kaydedilemedi", hata(e));
    } finally {
      setMesgul(null);
    }
  };
  const kipDegis = (hedef: "site" | "panel", kip: CspKip) => {
    const sb = api.sb();
    if (!sb || (hedef === "site" ? d.siteCsp : d.panelCsp) === kip) return;
    void islem(`csp-${hedef}`, () => sb.rpc("admin_csp_kip", { p_hedef: hedef, p_kip: kip }),
      kip === "zorla" ? "İhlaller artık engelleniyor" : "İhlaller yalnız raporlanıyor",
      hedef === "site" ? "Site yeni politikayı en geç 1 dakikada alır." : "Panel yeni politikayı en geç 1 dakikada uygular.");
  };
  const anahtarYenile = (amac: OlayAmaci) => {
    const sb = api.sb();
    if (!sb) return;
    void islem(`anahtar-${amac}`, () => sb.rpc("admin_olay_anahtari_yenile", { p_amac: amac }), `${AMAC_ADI[amac]} anahtarı yenilendi`,
      "Site yeni anahtarı en geç 1 dakikada alır; eskisi 10 dakika daha geçer.");
  };
  const saklamaDegis = (v: string) => {
    const sb = api.sb();
    const gun = v === "suresiz" ? null : Number(v);
    if (!sb || gun === d.hamIpSaklamaGun) return;
    void islem("saklama", () => sb.rpc("admin_ham_ip_saklama", { p_gun: gun }), "Saklama süresi kaydedildi",
      gun === null ? "Ham adresler süresiz saklanır." : `Süresi dolan yasakların ham adresi ${saklamaAdi(gun)} sonra silinir.`);
  };
  const yedekAl = async () => {
    const sorun = parolaSorunu(parola, tekrar);
    setKasaHata(sorun);
    if (sorun) return;
    setMesgul("kasa");
    try {
      const r = await fetch("/api/kasa/yedek", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ parola }) });
      const j = (await r.json().catch(() => ({}))) as { yedek?: string; kimlik?: string | null; olusturuldu?: string; error?: string };
      if (!r.ok || !j.yedek) throw new Error(j.error || "Yedek alınamadı");
      const blob = new Blob([yedekDosyasi(j.yedek, j.kimlik ?? null, j.olusturuldu ?? new Date().toISOString())], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kasa-yedegi-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setParola(""); setTekrar(""); setKasaAcik(false);
      await oku();
      api.toast("success", "Kasa yedeği indirildi", "Dosyayı ve parolayı ayrı yerlerde sakla (ör. parola yöneticisi).");
    } catch (e) {
      setKasaHata(hata(e));
    } finally {
      setMesgul(null);
    }
  };

  const b = bulgular(d);
  const saklamaSecili = d.hamIpSaklamaGun === null ? "suresiz" : String(d.hamIpSaklamaGun);
  const saklamaSecenek = [
    ...SAKLAMA_GUNLERI.map((g) => ({ deger: String(g), etiket: saklamaAdi(g), ...(g === 90 ? { rozet: "Önerilen" } : {}) })),
    ...((d.hamIpSaklamaGun !== null && !(SAKLAMA_GUNLERI as readonly number[]).includes(d.hamIpSaklamaGun))
      ? [{ deger: String(d.hamIpSaklamaGun), etiket: saklamaAdi(d.hamIpSaklamaGun) }] : []),
    { deger: "suresiz", etiket: "Süresiz" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <BolumGezgini bolumler={BOLUMLER} />

      <AyarKarti id="gv-durum" simge="kalkan" baslik="Durum" metin={`${sayi(d.tablo)} tablo · ${sayi(d.politika)} erişim kuralı · ${sayi(d.tanimlayici)} yetkili işlev`}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: 8, paddingBottom: 12 }}>
          <Kutucuk ad="Başarısız giriş · 24 sa" deger={sayi(d.girisHata24s)} iyi={d.girisHata24s < 50} />
          <Kutucuk ad="Aktif IP yasağı" deger={sayi(d.aktifYasak)} iyi />
          <Kutucuk ad="CSP ihlali · 24 sa" deger={sayi(d.csp24s)} iyi={d.csp24s === 0} />
          <Kutucuk ad="Satır güvenliği" deger={`${sayi(d.tablo - d.rlssizTablo.length)}/${sayi(d.tablo)}`} iyi={d.rlssizTablo.length === 0} />
          <Kutucuk ad="Anonim işlev" deger={sayi(d.anonSayi)} iyi={d.anonFazla.length === 0} />
        </div>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {b.map((x) => (
            <li key={x.baslik} style={{ display: "flex", gap: 12, padding: "12px 0", borderTop: `1px solid ${RENK.cizgi}` }}>
              <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: DUZEY_RENGI[x.duzey], flex: "none", marginTop: 6 }} />
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: RENK.yazi }}>{x.baslik}</span>
                <span style={{ fontSize: 13, color: RENK.soluk, lineHeight: 1.45, overflowWrap: "anywhere" }}>{x.metin}</span>
              </span>
            </li>
          ))}
        </ul>
      </AyarKarti>

      <AyarKarti id="gv-csp" simge="filtre" baslik="İçerik güvenlik politikası" metin="İzinsiz betikler">
        <AyarSatiri baslik="Web sitesi" metin={d.siteCsp === "zorla" ? "Cloudflare betikleri (Web Analytics, Rocket Loader) çalışmaz" : undefined}
          denetim={<Segment etiket="Web sitesi politikası" deger={d.siteCsp} secenekler={KIP_SECENEK} degis={(k) => kipDegis("site", k)} />} />
        <AyarSatiri baslik="Yönetim paneli"
          denetim={<Segment etiket="Panel politikası" deger={d.panelCsp} secenekler={KIP_SECENEK} degis={(k) => kipDegis("panel", k)} />} />
        <div style={{ padding: "14px 0", borderTop: `1px solid ${RENK.cizgi}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: RENK.yazi }}>Son 7 günün ihlalleri</span>
          {csp.length === 0 ? (
            <span style={{ fontSize: 13, color: RENK.soluk }}>İhlal raporu yok.</span>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {csp.slice(0, 12).map((r, i) => (
                <div key={`${r.kaynak}-${r.yonerge}-${r.engellenen}-${i}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, background: RENK.zemin, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 9px", borderRadius: 999, background: RENK.kul, color: RENK.koyu }}>{r.kaynak === "site" ? "Site" : "Panel"}</span>
                  <span style={{ flex: "1 1 200px", minWidth: 0, fontSize: 13.5, color: RENK.yazi, overflowWrap: "anywhere" }}>
                    <b>{r.yonerge}</b> · {r.engellenen}
                  </span>
                  <span style={{ fontSize: 13, color: RENK.soluk, fontVariantNumeric: "tabular-nums" }}>{sayi(r.adet)} kez · {once(r.son)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </AyarKarti>

      <AyarKarti id="gv-anahtar" simge="anahtar" baslik="Olay anahtarları"
        metin="Site sunucusunun anahtarları">
        {anahtarlar.map((k) => {
          const uyari = redUyarisi(k);
          return (
            <AyarSatiri key={k.amac} baslik={AMAC_ADI[k.amac]}
              metin={`${k.var ? k.ipucu ?? "••••" : "Anahtar yok"} · ${k.ayri ? "ayrı anahtar" : "ortak anahtar"} · ${k.donduruldu ? `yenilendi ${once(k.donduruldu)}` : "hiç yenilenmedi"} · ${k.sonKullanim ? `son kullanım ${once(k.sonKullanim)}` : "henüz kullanılmadı"}`}
              alt={uyari ? (
                <span role="status" style={{ display: "block", fontSize: 13, lineHeight: 1.45, color: "#CB272F", background: "#FBE6E7", borderRadius: 10, padding: "8px 12px" }}>
                  {uyari} (son {once(k.sonRed)}{k.redSayisi > 1 ? ` · ${k.redSayisi} kez` : ""})
                </span>
              ) : undefined}
              denetim={<KucukDugme etiket={k.ayri ? "Yenile" : "Ayır ve yenile"} mesgul={mesgul === `anahtar-${k.amac}`} tikla={() => anahtarYenile(k.amac)} />} />
          );
        })}
      </AyarKarti>

      <AyarKarti id="gv-veri" simge="saklama" baslik="Kişisel veri" metin="IP adresleri özetlenerek saklanır">
        <AyarSatiri baslik="Yasaklı IP adresini saklama"
          alt={<SecenekKartlari etiket="Ham IP saklama" deger={saklamaSecili} secenekler={saklamaSecenek} degis={saklamaDegis} enDar={104} />} />
        <AyarSatiri baslik="E-posta doğrulaması"
          denetim={<span style={{ fontSize: 14, fontWeight: 600, color: d.epostaDogrulama ? "#2F7A12" : RENK.sari }}>{d.epostaDogrulama ? "Açık" : "Kapalı"}</span>} />
        <AyarSatiri baslik="Okurun veri kopyası"
          denetim={<span style={{ fontSize: 14, fontWeight: 600, color: "#2F7A12" }}>Açık</span>} />
      </AyarKarti>

      <AyarKarti id="gv-kasa" simge="kilit" baslik="Kasa yedeği"
        metin={d.kasaYedegi ? `Son yedek ${once(d.kasaYedegi)} (${new Date(d.kasaYedegi).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })})` : "Hiç alınmadı"}
        sag={kasaAcik ? null : <KucukDugme etiket="Yedeği indir" koyu tikla={() => { setKasaAcik(true); setKasaHata(null); }} />}>
        {kasaAcik ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 0", borderTop: `1px solid ${RENK.cizgi}` }}>
            <span style={{ fontSize: 13, color: RENK.soluk, lineHeight: 1.45 }}>
              Parola saklanmaz; kaybedersen yedek açılmaz.
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 8 }}>
              <MetinGirdisi etiket="Yedek parolası" tur="password" deger={parola} degis={setParola} yerTutucu="En az 12 karakter" />
              <MetinGirdisi etiket="Parola tekrar" tur="password" deger={tekrar} degis={setTekrar} yerTutucu="Parolayı yeniden yaz" />
            </div>
            {kasaHata ? <span role="alert" style={{ fontSize: 13, color: RENK.kirmizi }}>{kasaHata}</span> : null}
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <KucukDugme etiket="Vazgeç" tikla={() => { setKasaAcik(false); setParola(""); setTekrar(""); setKasaHata(null); }} />
              <KucukDugme etiket={mesgul === "kasa" ? "Hazırlanıyor…" : "Şifrele ve indir"} koyu mesgul={mesgul === "kasa"} tikla={() => void yedekAl()} />
            </div>
          </div>
        ) : null}
      </AyarKarti>
    </div>
  );
}
