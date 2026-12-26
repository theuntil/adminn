"use client";
/**
 * 66 — PROFİL › OTURUMLAR: kişinin hesabının açık olduğu cihazlar (kimlik servisinin oturumları).
 * Her satırda cihaz, tarayıcı, IP ve son etkinlik; bu cihaz işaretli. Başka bir cihazı tek tek ya da hepsini birden
 * kapatabilir. Kapanan cihazın yenileme jetonu silinir: o cihaz en geç erişim jetonunun süresi dolunca (≤ 1 saat)
 * çıkış yapar, panelin bir sonraki isteğinde hemen.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import CihazSimgesi from "@/components/admin/ortak/CihazSimgesi";
import { uaCoz } from "@/lib/cihaz";
import { onceMetni } from "@/prototip/veri/canli";

interface Api {
  sb: () => SupabaseClient | null;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string) => void;
  confirm: (baslik: string, metin: string, etiket: string, onay: () => void, ton?: "danger" | "neutral") => void;
}

function apiOku(x: unknown): Api | null {
  const a = x as Partial<Api> | null | undefined;
  return a && typeof a.sb === "function" && typeof a.toast === "function" && typeof a.confirm === "function" ? (a as Api) : null;
}

export interface Oturum {
  id: string;
  ua: string;
  ip: string | null;
  baslangic: string | null;
  son: string | null;
  bu: boolean;
}

/** profil_oturumlarim yanıtı → satırlar (bozuk satırlar atlanır) */
export function oturumlariOku(x: unknown): { liste: Oturum[]; okunamadi: boolean } {
  const o = (x ?? {}) as { oturumlar?: unknown; okunamadi?: unknown };
  const ham = Array.isArray(o.oturumlar) ? o.oturumlar : [];
  const liste: Oturum[] = [];
  for (const s of ham) {
    const r = (s ?? {}) as Record<string, unknown>;
    if (typeof r.id !== "string" || !r.id) continue;
    liste.push({
      id: r.id, ua: typeof r.ua === "string" ? r.ua : "", ip: typeof r.ip === "string" && r.ip ? r.ip : null,
      baslangic: typeof r.baslangic === "string" ? r.baslangic : null, son: typeof r.son === "string" ? r.son : null, bu: r.bu === true,
    });
  }
  return { liste, okunamadi: o.okunamadi === true };
}

const hataMetni = (e: unknown) => {
  const m = e && typeof e === "object" && "message" in e ? String((e as { message?: unknown }).message ?? "") : "";
  return m || "İşlem tamamlanamadı";
};

function etkinlik(son: string | null): string {
  if (!son) return "";
  const ms = Date.now() - new Date(son).getTime();
  if (Number.isFinite(ms) && ms < 5 * 60_000) return "Şimdi etkin";
  const o = onceMetni(son);
  return o ? `Son etkinlik ${o.toLocaleLowerCase("tr-TR")}` : "";
}

function acilis(t: string | null): string {
  if (!t) return "";
  try {
    return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + " tarihinde açıldı";
  } catch {
    return "";
  }
}

export default function ProfilOturumlari(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [liste, setListe] = React.useState<Oturum[] | null>(null);
  const [okunamadi, setOkunamadi] = React.useState(false);
  const [hata, setHata] = React.useState("");
  const [kapanan, setKapanan] = React.useState<string | null>(null);
  const istek = React.useRef(0);

  const yukle = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const n = ++istek.current;
    const { data, error } = await sb.rpc("profil_oturumlarim");
    if (n !== istek.current) return;
    if (error) { setHata(hataMetni(error)); setListe((l) => l ?? []); return; }
    const o = oturumlariOku(data);
    setHata(""); setOkunamadi(o.okunamadi); setListe(o.liste);
  }, [api]);

  React.useEffect(() => { void yukle(); }, [yukle]);

  if (!api) return null;

  const kapat = (o: Oturum) => {
    const c = uaCoz(o.ua);
    api.confirm(`${c.ad} oturumu kapatılsın mı?`, "O cihazda yeniden giriş gerekir.", "Kapat", () => {
      const sb = api.sb();
      if (!sb) return;
      setKapanan(o.id);
      void sb.rpc("profil_oturum_kapat", { p_oturum: o.id }).then(({ error }) => {
        setKapanan(null);
        if (error) { api.toast("error", "Oturum kapatılamadı", hataMetni(error)); return; }
        api.toast("success", "Oturum kapatıldı", c.ad);
        void yukle();
      });
    }, "neutral");
  };

  const hepsiniKapat = () => {
    api.confirm("Diğer bütün oturumlar kapatılsın mı?", "Bu cihaz dışındaki her yerde yeniden giriş gerekir.", "Hepsini kapat", () => {
      const sb = api.sb();
      if (!sb) return;
      setKapanan("*");
      void sb.auth.signOut({ scope: "others" }).then(({ error }) => {
        setKapanan(null);
        if (error) { api.toast("error", "Oturumlar kapatılamadı", hataMetni(error)); return; }
        api.toast("success", "Diğer oturumlar kapatıldı");
        void yukle();
      });
    }, "neutral");
  };

  const digerSayisi = (liste ?? []).filter((o) => !o.bu).length;

  return (
    <section className="kb-po" aria-labelledby="kb-po-baslik">
      <div className="kb-po-bas">
        <h2 id="kb-po-baslik">Oturumlar</h2>
        {digerSayisi > 0 ? (
          <button type="button" className="kb-po-hepsi" onClick={hepsiniKapat} disabled={kapanan !== null}>
            {kapanan === "*" ? "Kapatılıyor…" : "Diğerlerini kapat"}
          </button>
        ) : null}
      </div>
      {liste === null ? (
        <ul className="kb-po-liste" aria-busy="true">
          {[0, 1].map((i) => <li key={i} className="kb-po-satir kb-po-iskelet"><span className="kb-po-iskelet-simge" /><span className="kb-po-iskelet-metin" /></li>)}
        </ul>
      ) : hata || okunamadi ? (
        <p className="kb-po-bos">{hata ? "Oturumlar alınamadı." : "Oturum bilgisine erişilemiyor."}</p>
      ) : !liste.length ? (
        <p className="kb-po-bos">Açık oturum yok.</p>
      ) : (
        <ul className="kb-po-liste">
          {liste.map((o) => {
            const c = uaCoz(o.ua);
            const meta = [etkinlik(o.son), o.ip, acilis(o.baslangic)].filter(Boolean).join(" · ");
            return (
              <li key={o.id} className="kb-po-satir" data-bu={o.bu ? "1" : "0"}>
                <CihazSimgesi isletim={c.isletim} tarayici={c.tarayici} boy={44} />
                <span className="kb-po-ana">
                  <span className="kb-po-ad">
                    {c.ad}
                    {o.bu ? <span className="kb-po-rozet">Bu cihaz</span> : null}
                  </span>
                  {meta ? <span className="kb-po-meta">{meta}</span> : null}
                </span>
                {!o.bu ? (
                  <button type="button" className="kb-po-kapat" onClick={() => kapat(o)} disabled={kapanan !== null}
                    aria-label={`${c.ad} oturumunu kapat`}>
                    {kapanan === o.id ? "Kapatılıyor…" : "Kapat"}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
