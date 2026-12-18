"use client";
/**
 * Yayındaki haberlerde bekleyen değişiklikler (45) — "Onay bekleyenler" sayfası ve haber ayrıntısı.
 *
 * Yazar yayındaki haberini değiştirince (onaysız yayın yetkisi yoksa) değişiklik bekleyen sürüme
 * yazılır; haber onaylanana dek eski hâliyle yayında kalır. Panelde bu sürümleri gösteren ve
 * onaylatan ekran yoktu: yazarın değişikliği (sosyal medya paylaşımları dahil) hiç uygulanamıyordu.
 *
 *   • Liste ve farklar: admin_degisiklik_bekleyenler() · paylaşımlar: admin_degisiklik_gomuleri()
 *   • Karar: admin_degisiklik_karar(id, onay) — onay haberi günceller, ret bekleyen sürümü siler
 *   • Yalnız yayınlama izni olan görür (sunucu da aynı izni ister)
 *   • `haber` verilirse yalnız o haberin değişikliği (haber ayrıntısı)
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { degisiklikleriOku, type Degisiklik } from "@/lib/bekleyen-degisiklik";
import { gomuGorunenKimlik, gomuTurAdi, type Gomu } from "@/lib/gomu";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { izinVar } from "@/lib/yetki";

type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: "danger" | "neutral") => void;
function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}
const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

function once(iso: string | null): string {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const dk = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (dk < 1) return "az önce";
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

function GomuSatirlari({ liste }: { liste: Gomu[] }) {
  if (!liste.length) return <span className="kb-bd-bos">Paylaşım yok</span>;
  return (
    <ul className="kb-bd-gomu">
      {liste.map((g) => (
        <li key={`${g.platform}|${g.tur}|${g.kimlik}`}>
          <span className="kb-bd-gomu-tur">{gomuTurAdi(g)}</span>
          <span className="kb-bd-gomu-kimlik" translate="no">{gomuGorunenKimlik(g)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function BekleyenDegisiklikler(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const onay = onayOku(props.api);
  const yenile = (props.api as { yenile?: () => void } | null | undefined)?.yenile;
  const haber = typeof props.haber === "string" && props.haber ? props.haber : null;
  const yetkili = !!api && izinVar(api.ben()?.izinler, "haber.yayinla");
  const [liste, setListe] = React.useState<Degisiklik[] | null | undefined>(undefined);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const baslikId = React.useId();

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !yetkili) return;
    const [a, g] = await Promise.all([sb.rpc("admin_degisiklik_bekleyenler"), sb.rpc("admin_degisiklik_gomuleri")]);
    if (a.error) { setListe(null); return; }
    setListe(degisiklikleriOku(a.data, g.error ? [] : g.data));
  }, [api, yetkili]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api || !yetkili) return null;
  if (liste === undefined) return haber ? null : <Iskelet satir={2} />;
  if (liste === null) {
    return haber ? null : (
      <section className="kb-bd" aria-labelledby={baslikId}>
        <h2 className="kb-bd-baslik" id={baslikId}>Yayındaki haberlerde değişiklik</h2>
        <p className="kb-bd-hata" role="alert">Bekleyen değişiklikler okunamadı.
          <button type="button" className="kb-bd-dugme" onClick={() => { setListe(undefined); void oku(); }}>Tekrar dene</button></p>
      </section>
    );
  }
  const gorunen = haber ? liste.filter((d) => d.id === haber) : liste;
  if (!gorunen.length) return null;

  const karar = (d: Degisiklik, kabul: boolean) => {
    const calis = async () => {
      const sb = api.sb();
      if (!sb || mesgul) return;
      setMesgul(d.id);
      try {
        const { data, error } = await sb.rpc("admin_degisiklik_karar", { p_id: d.id, p_onay: kabul });
        if (error) throw error;
        if (data === false) api.toast("info", "Değişiklik kalmamış", "Bu haberde bekleyen değişiklik yok; liste yenilendi.");
        else if (kabul) api.toast("success", "Değişiklik onaylandı", "Haber yazarın son hâliyle güncellendi.");
        else api.toast("success", "Değişiklik reddedildi", "Haber yayındaki hâliyle kaldı.");
        setListe((l) => (l ? l.filter((x) => x.id !== d.id) : l));
        yenile?.();
      } catch (e) {
        api.toast("error", kabul ? "Onaylanamadı" : "Reddedilemedi", hata(e));
      } finally {
        setMesgul(null);
      }
    };
    if (kabul) onay("Değişiklik onaylansın mı?", `“${d.baslik.slice(0, 90)}” yazarın son hâliyle güncellenir; okur hemen yeni hâli görür.`, "Onayla", () => void calis(), "neutral");
    else onay("Değişiklik reddedilsin mi?", "Yazarın önerdiği hâl silinir; haber yayındaki hâliyle kalır.", "Reddet", () => void calis(), "danger");
  };

  return (
    <section className="kb-bd" aria-labelledby={baslikId}>
      <div className="kb-bd-bas">
        <h2 className="kb-bd-baslik" id={baslikId}>{haber ? "Yazarın değişikliği onay bekliyor" : "Yayındaki haberlerde değişiklik"}</h2>
        {!haber ? <span className="kb-bd-sayac" aria-label={`${gorunen.length} değişiklik`}>{gorunen.length}</span> : null}
      </div>
      <p className="kb-bd-alt">Yazar yayındaki haberini değiştirdi. Onaylayana dek okur haberin eski hâlini görür.</p>
      <ul className="kb-bd-liste">
        {gorunen.map((d) => (
          <li key={d.id} className="kb-bd-kart" aria-busy={mesgul === d.id || undefined}>
            <div className="kb-bd-kart-bas">
              <span className="kb-bd-kart-ad">
                <span className="kb-bd-kart-baslik">{d.baslik}</span>
                <span className="kb-bd-kart-meta">{d.yazar}{d.gonderim ? ` · ${once(d.gonderim)}` : ""}</span>
              </span>
              <span className="kb-bd-eylem">
                {!haber ? <button type="button" className="kb-bd-dugme" onClick={() => api.go("newsDetail", d.id)}>Haberi aç</button> : null}
                <button type="button" className="kb-bd-dugme" data-tur="red" disabled={!!mesgul} onClick={() => karar(d, false)}>Reddet</button>
                <button type="button" className="kb-bd-dugme" data-tur="onay" disabled={!!mesgul} onClick={() => karar(d, true)}>
                  {mesgul === d.id ? "İşleniyor…" : "Onayla"}
                </button>
              </span>
            </div>
            {d.farklar.length || d.gomu ? (
              <dl className="kb-bd-farklar">
                {d.farklar.map((f) => (
                  <div key={f.alan} className="kb-bd-fark">
                    <dt>{f.ad}</dt>
                    <dd>
                      <span className="kb-bd-eski"><span className="kb-bd-etiket">Yayında</span>{f.eski || "—"}</span>
                      <span className="kb-bd-yeni"><span className="kb-bd-etiket">Yeni</span>{f.yeni || "—"}</span>
                      {f.not ? <span className="kb-bd-not">{f.not}</span> : null}
                    </dd>
                  </div>
                ))}
                {d.gomu ? (
                  <div className="kb-bd-fark">
                    <dt>Sosyal medya</dt>
                    <dd>
                      <span className="kb-bd-eski"><span className="kb-bd-etiket">Yayında</span><GomuSatirlari liste={d.gomu.eski} /></span>
                      <span className="kb-bd-yeni"><span className="kb-bd-etiket">Yeni</span><GomuSatirlari liste={d.gomu.yeni} /></span>
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : <p className="kb-bd-bos">Görünür bir fark yok (yalnız kaydedilmiş).</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
