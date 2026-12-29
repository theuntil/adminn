"use client";
/**
 * 74 — KONUNUN HABERLERİ: bağlı haberler (sabitlenenler üstte, sonra en yeniler), sabitleme, çıkarma; yayındaki
 * haberlerde arayıp bağlama (başlık, adres ya da haber kodu). Haberin kendisi hiçbir adımda değişmez.
 * Uçlar: admin_konu_haberleri, admin_konu_haber_bagla, admin_konu_haber_kopar, admin_konu_haber_sabitle,
 * admin_haber_karti_ara.
 */
import React from "react";

import { cagir } from "@/components/admin/erisim/ortak";
import { Bolum } from "@/components/admin/ortak/Bolum";
import { Bos, cdn, hata, IKON, Simge, Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { haberleriOku, type KonuHaberi } from "@/lib/konu";
import { kapakAdres, type MedyaSatiri } from "@/lib/medya-adres";
import { adaylariOku, type VitrinKarti } from "@/lib/vitrin";

import type { KonuApi } from "./ortak";

const ARA = "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3";
const IGNE = "M12 17v5M8 3h8l-1 6 3 3H6l3-3z";
const HABER = "M4 5h12v14H4zM16 8h4v9a2 2 0 0 1-2 2M7 9h6M7 12h6M7 15h4";
const SAYFA = 50;

const tarih = (v: string | null) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
};
const DURUM: Record<string, string> = { draft: "Taslak", pending_review: "Onay bekliyor", scheduled: "Planlandı", rejected: "Reddedildi" };

export default function KonuHaberleri({ api, konuId, degisti }: { api: KonuApi; konuId: string; degisti: () => Promise<void> }) {
  const [liste, setListe] = React.useState<{ satirlar: KonuHaberi[]; toplam: number } | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const istek = React.useRef(0);

  const yukle = React.useCallback(async (offset = 0) => {
    const n = ++istek.current;
    try {
      const v = haberleriOku(await cagir(api, "admin_konu_haberleri", { p: { konu_id: konuId, limit: SAYFA, offset } }));
      if (n !== istek.current) return;
      setListe((once) => (offset && once ? { toplam: v.toplam, satirlar: [...once.satirlar, ...v.satirlar] } : v));
      setHata(null);
    } catch (e) {
      if (n === istek.current) setHata(hata(e));
    }
  }, [api, konuId]);
  React.useEffect(() => { void yukle(0); }, [yukle]);

  const islem = async (kimlik: string, ad: string, arg: Record<string, unknown>, basari: string, hataBasligi: string) => {
    setMesgul(kimlik);
    try {
      await cagir(api, ad, { p: { konu_id: konuId, article_id: kimlik, ...arg } });
      api.toast("success", basari);
      await Promise.all([yukle(0), degisti()]);
    } catch (e) {
      api.toast("error", hataBasligi, e as Error);
    } finally {
      setMesgul(null);
    }
  };

  const bagli = React.useMemo(() => new Set((liste?.satirlar ?? []).map((h) => h.id)), [liste]);

  return (
    <>
      <Bolum liste baslik="Bağlı haberler">
        {hataMetni && !liste ? <div className="kb-vt-ic"><Uyari ton="kotu">{hataMetni}</Uyari></div> : null}
        {!liste && !hataMetni ? <div className="kb-vt-ic"><Yukleniyor satir={3} /></div> : null}
        {liste ? (
          liste.satirlar.length ? (
            <ul className="kb-vt-liste">
              {liste.satirlar.map((h) => {
                const kapak = h.kapak ? kapakAdres(cdn(), h.kapak as unknown as MedyaSatiri, "thumb") : "";
                return (
                  <li key={h.id} className="kb-vt-oge">
                    <div className="kb-vt-oge-ana kb-vt-oge-ana--tek">
                      <span className="kb-vt-kapak" aria-hidden>{kapak ? <img src={kapak} alt="" loading="lazy" /> : <Simge d={HABER} boyut={18} />}</span>
                      <span className="kb-vt-metin">
                        <button type="button" className="kb-vt-baslik" onClick={() => api.go("newsDetail", h.id)} title={h.baslik}>{h.baslik}</button>
                        <span className="kb-vt-alt">
                          {[h.kategori, tarih(h.yayin)].filter(Boolean).join(" · ")}
                          {h.sabit ? <span className="kb-vt-hap" data-ton="uyari">Sabit</span> : null}
                          {h.durum && h.durum !== "published" ? <span className="kb-vt-hap">{DURUM[h.durum] ?? "Yayında değil"}</span> : null}
                        </span>
                      </span>
                      <span className="kb-vt-eylemler">
                        <button type="button" className="kb-vt-ikon" aria-pressed={h.sabit} disabled={mesgul !== null}
                          aria-label={h.sabit ? "Sabitlemeyi kaldır" : "Konuda en üste sabitle"} title={h.sabit ? "Sabitlemeyi kaldır" : "En üste sabitle"}
                          onClick={() => void islem(h.id, "admin_konu_haber_sabitle", { sabit: !h.sabit }, h.sabit ? "Sabitleme kaldırıldı" : "En üste sabitlendi", "Sabitlenemedi")}
                          data-ton={h.sabit ? "secili" : undefined}>
                          <Simge d={IGNE} boyut={16} />
                        </button>
                        <button type="button" className="kb-vt-ikon" data-ton="kotu" disabled={mesgul !== null} aria-label="Konudan çıkar" title="Konudan çıkar"
                          onClick={() => void islem(h.id, "admin_konu_haber_kopar", {}, "Haber konudan çıkarıldı", "Çıkarılamadı")}>
                          <Simge d={IKON.kapat} boyut={16} />
                        </button>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Bos simge={HABER} baslik="Bağlı haber yok" />
          )
        ) : null}
        {liste && liste.satirlar.length < liste.toplam ? (
          <div className="kb-kn-daha"><button type="button" className="kb-vt-dugme" onClick={() => void yukle(liste.satirlar.length)}>Daha fazla göster · {liste.satirlar.length}/{liste.toplam}</button></div>
        ) : null}
      </Bolum>
      <Bagla api={api} bagli={bagli} bagla={(k) => islem(k.id, "admin_konu_haber_bagla", {}, "Haber konuya bağlandı", "Bağlanamadı")} />
    </>
  );
}

function Bagla({ api, bagli, bagla }: { api: KonuApi; bagli: Set<string>; bagla: (k: VitrinKarti) => Promise<void> }) {
  const [ara, setAra] = React.useState("");
  const [sonuc, setSonuc] = React.useState<VitrinKarti[] | null>(null);
  const [hataMetni, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const istek = React.useRef(0);
  React.useEffect(() => {
    const n = ++istek.current;
    const t = window.setTimeout(async () => {
      try {
        const v = adaylariOku(await cagir(api, "admin_haber_karti_ara", { p_q: ara.trim() || null, p_sinir: 12 }), cdn());
        if (n === istek.current) { setSonuc(v); setHata(null); }
      } catch (e) {
        if (n === istek.current) setHata(hata(e));
      }
    }, ara ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [api, ara]);
  return (
    <Bolum liste baslik="Haber bağla">
      <div className="kb-vt-ekle-ust">
        <label className="kb-vt-ara kb-vt-ara--genis">
          <Simge d={ARA} boyut={16} />
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Haber ara" aria-label="Bağlanacak haberi ara" />
        </label>
      </div>
      {hataMetni ? <div className="kb-vt-ic"><Uyari ton="kotu">{hataMetni}</Uyari></div> : null}
      {!sonuc && !hataMetni ? <div className="kb-vt-ic"><Yukleniyor satir={2} /></div> : null}
      {sonuc ? (
        sonuc.length ? (
          <ul className="kb-vt-liste">
            {sonuc.map((k) => (
              <li key={k.id} className="kb-vt-oge">
                <div className="kb-vt-oge-ana kb-vt-oge-ana--tek">
                  <span className="kb-vt-kapak" aria-hidden>{k.kapak ? <img src={k.kapak} alt="" loading="lazy" /> : <Simge d={HABER} boyut={18} />}</span>
                  <span className="kb-vt-metin">
                    <span className="kb-vt-baslik kb-vt-baslik--duz" title={k.baslik}>{k.baslik}</span>
                    <span className="kb-vt-alt">{[k.kategori, tarih(k.yayin)].filter(Boolean).join(" · ")}</span>
                  </span>
                  {bagli.has(k.id) ? <span className="kb-vt-hap">Bağlı</span> : (
                    <button type="button" className="kb-vt-dugme" data-tur="ana" disabled={mesgul !== null} aria-busy={mesgul === k.id || undefined}
                      onClick={async () => { setMesgul(k.id); try { await bagla(k); } finally { setMesgul(null); } }}>
                      {mesgul === k.id ? <span className="kb-donen" aria-hidden /> : <Simge d={IKON.arti} boyut={15} kalin={2.2} />}Bağla
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="kb-vt-yok">Eşleşen yayında haber yok.</p>
      ) : null}
    </Bolum>
  );
}
