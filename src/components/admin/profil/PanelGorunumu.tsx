"use client";
/**
 * Tur 61 — PROFİL › GÖRÜNÜM: kişinin panel teması (açık/koyu) ve rengi (Yeşil, Siyah/Beyaz, Pembe, Turuncu, Sarı,
 * Mavi, Kırmızı ya da özel renk). Seçim anında bütün panele uygulanır ve hesaba kaydedilir (her girişte, her cihazda
 * aynı); kayıt olmazsa eski renge dönülür. Renk seçmeyen kurumun varsayılanını görür. Ayarları yöneten (ayar.yonet)
 * kurumun varsayılan rengini de buradan belirler. Yalnız panel: siteyle (web) ilgisi yok.
 */
import React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  GORUNUM_OLAYI, aktifRenkKodu, aktifTema, gorunumuYukle, renkKaydet, renkUygula, sonKayit, varsayilanKaydet, type PanelGorunumu,
} from "@/lib/panel-gorunum";
import { HAZIR_RENKLER, OZEL_ONTANIM, renkNormalle, renkOnizleme, type PanelTema } from "@/lib/panel-renk";

interface Api {
  sb: () => SupabaseClient | null;
  setTheme?: (t: "light" | "dark") => void;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string) => void;
}

function apiOku(x: unknown): Api | null {
  const a = x as Partial<Api> | null | undefined;
  return a && typeof a.sb === "function" && typeof a.toast === "function" ? (a as Api) : null;
}

const hata = (e: unknown) => (e instanceof Error ? e.message : "İşlem tamamlanamadı");
const renkAdi = (r: string | null | undefined) => (r ? HAZIR_RENKLER.find((x) => x.kod === r)?.ad ?? r.toUpperCase() : "Yeşil");

/** 66: sayfa — Profil › Görünüm ayrı sayfası (başlık sayfanın üstünde; bölümler alt alta) */
export default function PanelGorunumu(props: { api?: unknown; sayfa?: boolean }) {
  const api = apiOku(props.api);
  const [tema, setTema] = React.useState<PanelTema>(() => aktifTema());
  const [renk, setRenk] = React.useState<string>(() => aktifRenkKodu());
  const [kayit, setKayit] = React.useState<PanelGorunumu | null>(() => sonKayit());
  const [ozel, setOzel] = React.useState<string>(() => (aktifRenkKodu().startsWith("#") ? aktifRenkKodu() : OZEL_ONTANIM.toLowerCase()));
  const [ozelAcik, setOzelAcik] = React.useState(() => aktifRenkKodu().startsWith("#"));
  const [hexMetni, setHexMetni] = React.useState(() => ozel.toUpperCase());
  const kayitZaman = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  /* kabuk (üst menüdeki tema düğmesi) ya da başka sekme değiştirince */
  React.useEffect(() => {
    const tazele = () => { setTema(aktifTema()); setRenk(aktifRenkKodu()); setKayit(sonKayit()); };
    window.addEventListener(GORUNUM_OLAYI, tazele);
    return () => window.removeEventListener(GORUNUM_OLAYI, tazele);
  }, []);
  /* kayıt henüz okunmadıysa (kabuk yüklerken açıldı) */
  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb || sonKayit()) return;
    void gorunumuYukle(sb).then((g) => { if (g) setKayit(g); });
  }, [api]);
  React.useEffect(() => () => { if (kayitZaman.current) clearTimeout(kayitZaman.current); }, []);

  if (!api) return null;

  const temaSec = (t: PanelTema) => {
    if (t === tema) return;
    setTema(t);
    api.setTheme?.(t === "koyu" ? "dark" : "light");
  };

  const renkSec = async (r: string | null) => {
    const sb = api.sb();
    if (!sb) { api.toast("error", "Oturum yok", "Sayfayı yenileyip yeniden dene."); return; }
    if (kayitZaman.current) { clearTimeout(kayitZaman.current); kayitZaman.current = null; }
    try {
      const g = await renkKaydet(sb, r);
      setKayit(g);
    } catch (e) {
      api.toast("error", "Renk kaydedilemedi", hata(e));
    }
  };

  /* özel renk: sürüklerken anında görünür, bırakınca (0,6 sn sessizlikten sonra) kaydedilir */
  const ozelDegis = (v: string) => {
    const n = renkNormalle(v);
    if (!n || n.length !== 7) return;
    setOzel(n);
    setHexMetni(n.toUpperCase());
    renkUygula(n);
    if (kayitZaman.current) clearTimeout(kayitZaman.current);
    kayitZaman.current = setTimeout(() => { kayitZaman.current = null; void renkSec(n); }, 600);
  };

  const varsayilanSec = async (r: string) => {
    const sb = api.sb();
    if (!sb) return;
    try {
      const g = await varsayilanKaydet(sb, r);
      setKayit(g);
      api.toast("success", "Kurumun varsayılan rengi değişti", `${renkAdi(g.varsayilan)} · renk seçmeyenlerin paneli bu renkte açılır`);
    } catch (e) {
      api.toast("error", "Varsayılan renk kaydedilemedi", hata(e));
    }
  };

  const kisisel = kayit ? kayit.renk : null;
  const seciliKod = kisisel ?? kayit?.varsayilan ?? renk;
  const ozelSecili = seciliKod.startsWith("#");

  return (
    <section className={props.sayfa ? "kb-gr kb-gr-sayfa" : "kb-gr"} data-koyu={tema === "koyu" ? "1" : "0"}
      {...(props.sayfa ? { "aria-label": "Görünüm" } : { "aria-labelledby": "kb-gr-baslik" })}>
      {props.sayfa ? null : (
        <div className="kb-gr-bas">
          <h2 id="kb-gr-baslik">Görünüm</h2>
        </div>
      )}

      {/* geniş ekranda iki eşit bölüm yan yana (tema | renk); dar ekranda alt alta */}
      <div className="kb-gr-govde">
      <div className="kb-gr-bolum">
        <div className="kb-gr-etiket"><span>Tema</span></div>
        <div role="radiogroup" aria-label="Tema" className="kb-gr-temalar">
          {(["acik", "koyu"] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={tema === t} className="kb-gr-tema" onClick={() => temaSec(t)}>
              <TemaResmi koyu={t === "koyu"} />
              <span className="kb-gr-tema-ad"><span aria-hidden className="kb-gr-nokta" />{t === "acik" ? "Açık" : "Koyu"}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="kb-gr-bolum">
        <div className="kb-gr-etiket"><span>Renk</span></div>
        <div role="radiogroup" aria-label="Panel rengi" className="kb-gr-renkler">
          {HAZIR_RENKLER.map((r) => (
            <RenkDugmesi key={r.kod} ad={r.ad} kod={r.kod} secili={seciliKod === r.kod} sec={() => { setOzelAcik(false); void renkSec(r.kod); }}
              not={!kisisel && kayit?.varsayilan === r.kod ? "Kurumun varsayılanı" : undefined} />
          ))}
          <RenkDugmesi ad="Özel" kod={ozel} ozel secili={ozelSecili || ozelAcik} sec={() => { setOzelAcik(true); void renkSec(ozel); }} />
        </div>
        {ozelAcik || ozelSecili ? (
          <div className="kb-gr-ozel">
            <label className="kb-gr-ozel-renk" title="Renk seç">
              <input type="color" value={ozel} aria-label="Özel renk" onChange={(e) => ozelDegis(e.target.value)} />
              <span aria-hidden style={{ background: ozel }} />
            </label>
            <input className="kb-gr-hex" value={hexMetni} maxLength={7} spellCheck={false} aria-label="Renk kodu (#RRGGBB)"
              onChange={(e) => setHexMetni(e.target.value.toUpperCase())}
              onBlur={() => { const n = renkNormalle(hexMetni); if (n && n.startsWith("#")) ozelDegis(n); else setHexMetni(ozel.toUpperCase()); }}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
          </div>
        ) : null}
        {kisisel ? (
          <button type="button" className="kb-gr-bag" onClick={() => { setOzelAcik(false); void renkSec(null); }}>
            Kurumun varsayılan rengini kullan ({renkAdi(kayit?.varsayilan)})
          </button>
        ) : null}
      </div>
      </div>

      {kayit?.varsayilanDegistirir ? (
        <div className="kb-gr-bolum kb-gr-kurum">
          <div className="kb-gr-etiket"><span>Kurumun varsayılan rengi</span></div>
          <div role="radiogroup" aria-label="Kurumun varsayılan rengi" className="kb-gr-renkler kb-gr-kucuk">
            {HAZIR_RENKLER.map((r) => (
              <RenkDugmesi key={r.kod} ad={r.ad} kod={r.kod} kucuk secili={kayit.varsayilan === r.kod} sec={() => void varsayilanSec(r.kod)} />
            ))}
            <RenkDugmesi ad="Özel" kod={kayit.varsayilan.startsWith("#") ? kayit.varsayilan : ozel} ozel kucuk secili={kayit.varsayilan.startsWith("#")}
              sec={() => void varsayilanSec(kayit.varsayilan.startsWith("#") ? kayit.varsayilan : ozel)} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

function RenkDugmesi({ ad, kod, secili, sec, ozel = false, kucuk = false, not }: {
  ad: string; kod: string; secili: boolean; sec: () => void; ozel?: boolean; kucuk?: boolean; not?: string;
}) {
  const o = renkOnizleme(kod);
  const sb = kod === "siyahbeyaz";
  return (
    <button type="button" role="radio" aria-checked={secili} className="kb-gr-renk" data-kucuk={kucuk ? "1" : "0"} onClick={sec}
      title={not ? `${ad} · ${not}` : ad} aria-label={not ? `${ad}, ${not}` : ad}>
      <span aria-hidden className="kb-gr-daire"
        style={{ background: sb ? "linear-gradient(135deg, #0E0F0C 50%, #FFFFFF 50%)" : ozel && !secili
          ? "conic-gradient(from 210deg, #FF6B6B, #FFD93D, #6BCB77, #4D96FF, #B76BFF, #FF6B6B)"
          : `linear-gradient(135deg, ${o.vurgu} 50%, ${o.ana} 50%)` }}>
        {secili ? (
          <span className="kb-gr-tik"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg></span>
        ) : ozel ? (
          <span className="kb-gr-arti"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
        ) : null}
      </span>
      {/* "Siyah/Beyaz" dar sütunda eğik çizgiden bölünür */}
      <span className="kb-gr-renk-ad">{ad.replace("/", "/\u200B")}</span>
    </button>
  );
}

/** Temanın küçük resmi: yan menü, üst çubuk ve vurgu düğmesi (seçili renkte) */
function TemaResmi({ koyu }: { koyu: boolean }) {
  /* 62: koyu resim nötr griler (yeşile çalan koyu tonlar kaldı) */
  const zemin = koyu ? "#151515" : "#FFFFFF", yuzey = koyu ? "#242424" : "var(--kb-notr-acik, #F6F7F4)", cizgi = koyu ? "#343434" : "var(--kb-notr, #EDF0EA)";
  return (
    <span aria-hidden className="kb-gr-resim" style={{ background: zemin, borderColor: koyu ? "#2C2C2C" : "#E8EAE5" }}>
      <span style={{ position: "absolute", left: 8, top: 8, bottom: 8, width: 22, borderRadius: 8, background: yuzey }} />
      <span style={{ position: "absolute", left: 36, right: 8, top: 8, height: 10, borderRadius: 6, background: cizgi }} />
      <span style={{ position: "absolute", left: 36, top: 26, width: "46%", height: 7, borderRadius: 4, background: cizgi }} />
      <span style={{ position: "absolute", left: 36, top: 38, width: "32%", height: 7, borderRadius: 4, background: cizgi }} />
      <span style={{ position: "absolute", right: 8, bottom: 8, width: 38, height: 14, borderRadius: 999, background: "var(--kb-vurgu, #9FE870)" }} />
      <span style={{ position: "absolute", left: 36, bottom: 8, width: 22, height: 14, borderRadius: 999, background: koyu ? "#F6F7F4" : "var(--kb-ana, #163300)" }} />
    </span>
  );
}
