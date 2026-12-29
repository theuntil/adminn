"use client";
/**
 * Yayındaki haberlerde bekleyen değişiklikler (45) — "Onay bekleyenler" sayfası ve haber ayrıntısı.
 *
 * Yazar yayındaki haberini değiştirince (onaysız yayın yetkisi yoksa) değişiklik bekleyen sürüme
 * yazılır; haber onaylanana dek eski hâliyle yayında kalır. Panelde bu sürümleri gösteren ve
 * onaylatan ekran yoktu: yazarın değişikliği (sosyal medya paylaşımları dahil) hiç uygulanamıyordu.
 *
 *   • Liste: admin_degisiklik_bekleyenler() · paylaşımlar: admin_degisiklik_gomuleri()
 *   • 64: kartlar sade (başlık, yazar, zaman, değişen alanlar); karta basınca değişikliğin sayfası
 *     (DegisiklikAyrintisi: kelime kelime fark, Onayla / Reddet — admin_degisiklik_karar)
 *   • Yalnız yayınlama izni olan görür (sunucu da aynı izni ister)
 *   • `haber` verilirse yalnız o haberin değişikliği: haber ayrıntısında ince şerit ve "İncele"
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { degisiklikleriOku, type Degisiklik } from "@/lib/bekleyen-degisiklik";
import { izinVar } from "@/lib/yetki";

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

export default function BekleyenDegisiklikler(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const haber = typeof props.haber === "string" && props.haber ? props.haber : null;
  const yetkili = !!api && izinVar(api.ben()?.izinler, "haber.yayinla");
  const [liste, setListe] = React.useState<Degisiklik[] | null | undefined>(undefined);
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

  /* 64: kartlar sade — başlık, yazar, zaman ve değişen alanlar; karta basınca değişikliğin sayfası (farklar,
     Onayla / Reddet orada). "X karakter" ve uzun fark kutuları listede yok. */
  const alanlar = (d: Degisiklik) => [...d.farklar.map((f) => f.ad), ...(d.gomu ? ["Sosyal medya"] : [])];
  const ac = (d: Degisiklik) => api.go("pendingChange", d.id);

  if (haber) {
    const d = gorunen[0]!;
    const l = alanlar(d);
    return (
      <section className="kb-bd-serit" aria-labelledby={baslikId}>
        <span className="kb-bd-serit-simge" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3" /></svg>
        </span>
        <span className="kb-bd-serit-metin">
          <span className="kb-bd-serit-baslik" id={baslikId}>Yazarın değişikliği onay bekliyor</span>
          <span className="kb-bd-serit-alt">{[d.yazar, once(d.gonderim), l.join(", ")].filter(Boolean).join(" · ")}</span>
        </span>
        <button type="button" className="kb-bd-dugme" data-tur="onay" onClick={() => ac(d)}>İncele</button>
      </section>
    );
  }

  return (
    <section className="kb-bd" aria-labelledby={baslikId}>
      <div className="kb-bd-bas">
        <h2 className="kb-bd-baslik" id={baslikId}>Yayındaki haberlerde değişiklik</h2>
        <span className="kb-bd-sayac" aria-label={`${gorunen.length} değişiklik`}>{gorunen.length}</span>
      </div>
      <ul className="kb-bd-liste">
        {gorunen.map((d) => {
          const l = alanlar(d);
          return (
            <li key={d.id}>
              <button type="button" className="kb-bd-mini" onClick={() => ac(d)} aria-label={`${d.baslik}: değişikliği incele`}>
                <span className="kb-bd-mini-harf" aria-hidden>{(d.yazar.trim()[0] ?? "?").toLocaleUpperCase("tr")}</span>
                <span className="kb-bd-mini-metin">
                  <span className="kb-bd-mini-baslik">{d.baslik}</span>
                  <span className="kb-bd-mini-alt">{[d.yazar, once(d.gonderim)].filter(Boolean).join(" · ")}{l.length ? <span className="kb-bd-mini-alan"> · {l.join(", ")}</span> : null}</span>
                </span>
                <svg className="kb-bd-mini-ok" aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
