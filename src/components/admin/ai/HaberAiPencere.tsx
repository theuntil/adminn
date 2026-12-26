"use client";
/**
 * Haber ayrıntısı › "Yapay zekâ ile işle" (66 · 68): iki adımlı pencere (onboarding gibi kayarak geçer).
 *
 *   1. Görevleri seç — görevler eşit sütunlu kartlarda (simge, ad, bu haberdeki son durum ve zamanı; haber o çalıştırmadan
 *      sonra değiştiyse "Haber değişti"); "Hepsini seç"; altta katlanır geçmiş. Düğme: "Seçilenleri işle".
 *   2. İşleme kuyruğa alındı — kuyruğa giren görevler canlı durumlarıyla (4 sn'de bir tazelenir). Pencere kapansa da
 *      işlem sürer. "Geri" ile yeni görev seçilir.
 * Kapatma sağ üstteki düğmeyle (Esc de). Veri: admin_ai_haber_gorevleri; çalıştırma: admin_ai_gorev_calistir (yalnız seçilen
 * görevler; çeviri dil başına). Yapay zekâ kapalıysa seçim yok, servis sayfasına geçilir.
 */
import React from "react";

import { AdimBasligi, AdimliPencere } from "@/components/admin/ortak/AdimliPencere";
import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { SIMGE as KIT_SIMGE } from "@/components/admin/ayar/kit";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { DURUM_ADI, haberGorevleriOku, type Gorev, type GorevTuru, type HaberGorevleri } from "@/lib/ai-gorev";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const RENKLER: Record<string, [string, string]> = {
  tamamlandi: ["var(--kb-yumusak, #E2F6D5)", "var(--kb-ana, #163300)"], basarisiz: ["#FBE6E7", "#A11F26"], bekliyor: ["#FFF1D1", "#6B4500"],
  isleniyor: ["#E6F0FF", "#1A3D8F"], atlandi: ["var(--kb-notr, #EDF0EA)", "#454745"],
};
const TUR_SIMGE: Record<GorevTuru, string> = {
  cocuk: "M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 22v-7l-2-1 2-5h8l2 5-2 1v7",
  onem: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  ozet: "M4 6h16M4 12h10M4 18h13",
  sosyal: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  baslik_onerisi: "M4 7V4h16v3M9 20h6M12 4v16",
  ceviri: KIT_SIMGE.ceviri,
  alan: "M4 4h7l9 9-7 7-9-9zM8 8h.01",
};
function zaman(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
}
function durumYazisi(g: Gorev): [string, string, string] {
  if (!g.son) return ["Çalışmadı", "var(--kb-notr, #EDF0EA)", "#454745"];
  const [z, y] = RENKLER[g.son.durum] ?? RENKLER.atlandi!;
  if (g.son.durum === "tamamlandi" && g.son.guncel === false) return ["Haber değişti", "#FFF1D1", "#6B4500"];
  return [DURUM_ADI[g.son.durum], z, y];
}

function GorevKarti({ g, secili, sec, kapali, salt }: { g: Gorev; secili: boolean; sec?: () => void; kapali?: boolean; salt?: boolean }) {
  const [yazi, zemin, renk] = durumYazisi(g);
  const ic = (
    <>
      <span aria-hidden="true" className="kb-ai-gk-simge" data-secili={secili ? "1" : undefined}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={TUR_SIMGE[g.tur]} /></svg>
      </span>
      <span className="kb-ai-gk-metin">
        <span className="kb-ai-gk-ad">{g.ad}</span>
        <span className="kb-ai-gk-alt">
          <span className="kb-ai-gk-durum" style={{ background: zemin, color: renk }}>{yazi}</span>
          {g.son ? zaman(g.son.an) : g.grup === "zorunlu" ? "Her haberde" : "İsteğe bağlı"}
        </span>
      </span>
      {secili && !salt ? (
        <span aria-hidden="true" className="kb-ai-gk-onay">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
      ) : null}
    </>
  );
  if (salt) return <div className="kb-ai-gk" title={g.son?.hata ?? undefined}>{ic}</div>;
  return (
    <button type="button" role="checkbox" aria-checked={secili} disabled={kapali} onClick={sec} title={g.son?.hata ?? undefined}
      className="kb-ai-gk" data-secili={secili ? "1" : undefined}>
      {ic}
    </button>
  );
}

export default function HaberAiPencere(props: { api?: unknown; haber?: unknown; kapat?: unknown }) {
  const kapat = typeof props.kapat === "function" ? (props.kapat as () => void) : () => undefined;
  const api = apiOku(props.api);
  const haber = typeof props.haber === "string" && /^[0-9a-f-]{36}$/i.test(props.haber) ? props.haber : null;
  const [v, setV] = React.useState<HaberGorevleri | null | undefined>(undefined);
  const [secili, setSecili] = React.useState<Set<string>>(() => new Set());
  const [adim, setAdim] = React.useState<0 | 1>(0);
  const [yon, setYon] = React.useState<1 | -1>(1);
  const [kuyruk, setKuyruk] = React.useState<string[]>([]);
  const [mesgul, setMesgul] = React.useState(false);
  const [gecmisAcik, setGecmisAcik] = React.useState(false);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !haber) return;
    const { data, error } = await sb.rpc("admin_ai_haber_gorevleri", { p_haber: haber });
    setV(error ? null : haberGorevleriOku(data));
  }, [api, haber]);
  React.useEffect(() => { void oku(); }, [oku]);
  /* iş sürerken (seçim adımında herhangi bir görev; kuyruk adımında kuyruğa giren görevler) 4 sn'de bir tazelenir */
  const suruyor = !!v?.gorevler.some((g) => (adim === 0 || kuyruk.includes(g.id)) && g.son && (g.son.durum === "bekliyor" || g.son.durum === "isleniyor"));
  React.useEffect(() => {
    if (!suruyor) return;
    const z = setInterval(() => { void oku(); }, 4000);
    return () => clearInterval(z);
  }, [suruyor, oku]);

  if (!api || !haber) return null;

  const isle = async () => {
    const sb = api.sb();
    if (!sb || !secili.size || mesgul) return;
    setMesgul(true);
    try {
      const l = [...secili];
      const { error } = await sb.rpc("admin_ai_gorev_calistir", { p_haber: haber, p_gorevler: l });
      if (error) throw error;
      setKuyruk(l);
      setSecili(new Set());
      setYon(1);
      setAdim(1);
      void oku();
    } catch (e) {
      api.toast("error", "İşlenemedi", hata(e));
    } finally {
      setMesgul(false);
    }
  };
  const sec = (g: Gorev) => setSecili((s) => { const n = new Set(s); if (n.has(g.id)) n.delete(g.id); else n.add(g.id); return n; });

  const gorevler = v?.gorevler ?? [];
  const hepsi = gorevler.length > 0 && secili.size === gorevler.length;
  const degisen = gorevler.filter((g) => g.son?.durum === "tamamlandi" && g.son.guncel === false).length;
  const kuyrukGorevleri = kuyruk.map((id) => gorevler.find((g) => g.id === id)).filter((g): g is Gorev => !!g);
  const bitti = kuyrukGorevleri.length > 0 && kuyrukGorevleri.every((g) => g.son && g.son.durum !== "bekliyor" && g.son.durum !== "isleniyor");

  return (
    <AdimliPencere etiket="Yapay zekâ ile işle" adim={adim} toplam={2} yon={yon} kapat={kapat}
      geri={adim === 1 ? () => { setYon(-1); setAdim(0); } : null}
      birincil={adim === 0
        ? (v?.acik ? { metin: secili.size ? `Seçilenleri işle (${secili.size})` : "Seçilenleri işle", tikla: () => void isle(), kapali: !secili.size, mesgul } : null)
        : { metin: "Tamam", tikla: kapat }}>
      {adim === 0 ? (
        <>
          <AdimBasligi baslik="Yapay zekâ ile işle"
            alt={v ? `${gorevler.length} görev${degisen ? ` · ${degisen} görev haber değişmeden önce çalıştı` : ""}` : undefined} />
          {v === undefined ? <Iskelet satir={3} /> : v === null ? (
            <div role="alert" className="kb-ai-uyari" data-tur="hata">
              <span>Görevler okunamadı.</span>
              <button type="button" onClick={() => { setV(undefined); void oku(); }}>Yeniden dene</button>
            </div>
          ) : (
            <>
              {/* kapalıyken görevler ve son durumları salt okunur görünür; çalıştırma yok */}
              {!v.acik ? (
                <div className="kb-ai-uyari">
                  <span>Yapay zekâ kapalı.</span>
                  <button type="button" onClick={() => { kapat(); api.go("serviceDetail", "ai"); }}>Yapay zekâ ayarları</button>
                </div>
              ) : null}
              {v.acik && gorevler.length > 1 ? (
                <div className="kb-ai-gk-ust">
                  <button type="button" className="kb-ai-gk-hepsi" aria-pressed={hepsi} disabled={mesgul}
                    onClick={() => setSecili(hepsi ? new Set() : new Set(gorevler.map((g) => g.id)))}>
                    {hepsi ? "Seçimi temizle" : "Hepsini seç"}
                  </button>
                </div>
              ) : null}
              <ul aria-label="Görevler" className="kb-ai-gk-izgara">
                {gorevler.map((g) => (
                  <li key={g.id}>{v.acik ? <GorevKarti g={g} secili={secili.has(g.id)} sec={() => sec(g)} kapali={mesgul} /> : <GorevKarti g={g} secili={false} salt />}</li>
                ))}
              </ul>
              {v.gecmis.length ? (
                <div className="kb-ai-gecmis">
                  <button type="button" aria-expanded={gecmisAcik} onClick={() => setGecmisAcik((x) => !x)} className="kb-ai-gecmis-dugme">
                    Geçmiş ({v.gecmis.length})
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                      style={{ transform: gecmisAcik ? "rotate(180deg)" : "none", transition: "transform .2s" }}><path d="M6 9l6 6 6-6" /></svg>
                  </button>
                  {gecmisAcik ? (
                    <ol className="kb-ai-gecmis-liste">
                      {v.gecmis.map((h) => {
                        const [z, y] = RENKLER[h.durum] ?? RENKLER.atlandi!;
                        return (
                          <li key={h.id}>
                            <span className="kb-ai-gecmis-ad">{h.ad}</span>
                            <span className="kb-ai-gk-durum" style={{ background: z, color: y }}>{DURUM_ADI[h.durum]}</span>
                            <span className="kb-ai-gecmis-zaman">{h.tetik === "elle" ? "Elle" : h.tetik === "kural" ? "Kural" : "Otomatik"} · {zaman(h.an)}{h.sureMs ? ` · ${(h.sureMs / 1000).toFixed(1)} sn` : ""}</span>
                            {h.hata ? <span className="kb-ai-gecmis-hata">{h.hata}</span> : null}
                          </li>
                        );
                      })}
                    </ol>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </>
      ) : (
        <>
          <img src="/assets/3d/plane.webp" alt="" width={112} height={112} className="kb-ai-basari-simge" />
          <AdimBasligi baslik={bitti ? "İşlem tamamlandı" : "İşleme kuyruğa alındı"}
            alt={bitti ? `${kuyrukGorevleri.length} görev çalıştı.` : "Pencereyi kapatsan da işlem sürer."} />
          <ul aria-label="Kuyruktaki görevler" aria-live="polite" className="kb-ai-gk-izgara">
            {kuyrukGorevleri.map((g) => <li key={g.id}><GorevKarti g={g} secili={false} salt /></li>)}
          </ul>
        </>
      )}
    </AdimliPencere>
  );
}
