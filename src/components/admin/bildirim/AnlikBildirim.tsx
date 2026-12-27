"use client";
/**
 * 61 — ANLIK BİLDİRİM KARTLARI (masaüstü, en az 769 px genişlik).
 *
 * Kişisel kutuya yeni bildirim düşünce sağ altta yumuşak, buzlu (yarı saydam) bir kart belirir. Karta tıklayınca
 * bildirimin yerine gidilir (zil ile aynı hedef: kutuHedefi) ve bildirim okundu sayılır. Kart 6 sn sonra kendiliğinden
 * sağa kayarak kaybolur; fare üstündeyken, klavye odağındayken ve sekme gizliyken süre durur. En çok 3 kart: yenisi
 * altta, en eskisi çıkar. Yazma penceresi (Mail) açıkken kartlar onun üstünü örtmesin diye sağ üstte belirir.
 *
 * Kaynak zil ile aynı: canlı sinyal (bildirim_sinyal) + 30 sn yoklama — zil `kontrol`ü çağırır, aynı istek zilin
 * okunmamış sayısını da verir (ayrı istek yok). İlk bakışta var olanlar kart olmaz: taban, listedeki en yeni bildirim
 * zamanıdır (sunucu saati; lib/bildirim-kutu › yeniBildirimler). Gruplanan bildirim ("3 yeni e-posta") güncellenince
 * yeniden kart olur.
 *
 * YENİ E-POSTA (posta_yeni): kart gönderen ve konuyla zenginleşir. Kişinin KENDİ kutu biletiyle köprüden yalnız özet
 * (gönderen, konu, tarih) alınır: gövde okunmaz, posta okundu işaretlenmez, özet hiçbir yere yazılmaz (yalnız bu
 * sekmenin belleğinde, kart kapanınca gider). Bildirim yalnız kutuya erişimi olana üretilir (kb_posta_kutu_alicilari);
 * bilet de her istekte erişimi yeniden denetler — erişimi kaldırılan kişi özet alamaz, kart düz metinle kalır.
 */
import React from "react";
import { createPortal } from "react-dom";
import type { SupabaseClient } from "@supabase/supabase-js";

import { enYeniZaman, postaBildirimHedefi, turRengi, turSimgesi, yeniBildirimler, type KutuSatiri } from "@/lib/bildirim-kutu";
import { biletAl, kopru, PostaHatasi, type Bilet } from "@/lib/posta-istemci";
import { kutuListesi } from "./islemler";

const SURE_MS = 6000;
const EN_COK = 3;
/* çıkış: sağa kayıp solma (.32 sn) + yerinin kapanması (temel.css › kb-anlik) */
const CIKIS_MS = 400;
const MASAUSTU = "(min-width: 769px)";

interface PostaOzeti { kimden: string; konu: string }
interface Kart { anahtar: string; s: KutuSatiri; posta: PostaOzeti | null; cikiyor: boolean }

/* ── posta özeti (bilet yalnız bellekte; süresi dolmadan yenilenir) ── */
const biletler = new Map<string, Bilet>();

async function biletGetir(adres: string, yenile = false): Promise<Bilet> {
  const b = biletler.get(adres);
  if (!yenile && b && Date.parse(b.bitis) - Date.now() > 60_000) return b;
  const y = await biletAl(adres);
  biletler.set(adres, y);
  return y;
}

async function postaOzeti(adres: string, ileti: string): Promise<PostaOzeti | null> {
  const al = async (yenile: boolean) => kopru("ozet", (await biletGetir(adres, yenile)).bilet, { id: ileti });
  let r: unknown;
  try {
    r = await al(false);
  } catch (e) {
    if (!(e instanceof PostaHatasi) || e.kod !== "bilet") throw e;
    r = await al(true);
  }
  const o = (r as { ozet?: { kimden?: { ad?: unknown; adres?: unknown } | null; konu?: unknown } } | null)?.ozet;
  if (!o) return null;
  const ad = typeof o.kimden?.ad === "string" ? o.kimden.ad.trim() : "";
  const adr = typeof o.kimden?.adres === "string" ? o.kimden.adres.trim() : "";
  return { kimden: (ad || adr).slice(0, 120), konu: (typeof o.konu === "string" ? o.konu.trim() : "").slice(0, 200) };
}

function sureli<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((coz) => {
    const z = setTimeout(() => coz(null), ms);
    p.then((x) => { clearTimeout(z); coz(x); }, () => { clearTimeout(z); coz(null); });
  });
}

/**
 * Zilin kullandığı kanca: `kontrol()` kutunun son bildirimlerini okur, yenileri kart yapar ve okunmamış sayısını
 * döner (okunamazsa null). `dugum` kart yığınıdır (document.body'ye taşınır).
 */
export function useAnlikBildirim(o: { sb: SupabaseClient | null; benId: string | null; git: (s: KutuSatiri) => void; okundu: (s: KutuSatiri) => void }) {
  const { sb, benId } = o;
  const [kartlar, setKartlar] = React.useState<Kart[]>([]);
  const taban = React.useRef<number | null>(null);
  const calisiyor = React.useRef(false);
  const tekrar = React.useRef(false);
  const kapandi = React.useRef(false);
  const ilet = React.useRef(o);
  ilet.current = o;

  React.useEffect(() => { kapandi.current = false; return () => { kapandi.current = true; }; }, []);
  /* başka hesapla giriş: taban ve kartlar sıfırlanır */
  React.useEffect(() => { taban.current = null; setKartlar([]); biletler.clear(); }, [benId]);

  /* kart çıkışa geçer; hareket bitince listeden düşer (aşağıdaki etki) */
  const kaldir = React.useCallback((anahtar: string) => {
    setKartlar((l) => l.map((k) => (k.anahtar === anahtar ? { ...k, cikiyor: true } : k)));
  }, []);
  /* aynı bildirimin eski kartı yenisiyle değişir; 3'ü aşınca en eskisi çıkar */
  const ekle = React.useCallback((yeni: Kart[]) => {
    setKartlar((l) => {
      const birlesik = [...l.filter((k) => !yeni.some((y) => y.s.id === k.s.id)), ...yeni];
      const aktif = birlesik.filter((k) => !k.cikiyor);
      const fazla = aktif.length - EN_COK;
      if (fazla <= 0) return birlesik;
      const atilacak = new Set(aktif.slice(0, fazla).map((k) => k.anahtar));
      return birlesik.map((k) => (atilacak.has(k.anahtar) ? { ...k, cikiyor: true } : k));
    });
  }, []);
  React.useEffect(() => {
    if (!kartlar.some((k) => k.cikiyor)) return;
    const z = setTimeout(() => setKartlar((l) => l.filter((k) => !k.cikiyor)), CIKIS_MS);
    return () => clearTimeout(z);
  }, [kartlar]);

  const kontrol = React.useCallback(async (): Promise<number | null> => {
    if (!sb || !benId) return null;
    if (calisiyor.current) { tekrar.current = true; return null; }
    calisiyor.current = true;
    let sayi: number | null = null;
    try {
      do {
        tekrar.current = false;
        const l = await kutuListesi(sb, { limit: 8, okunmamis: false, tur: null });
        sayi = l.okunmamis;
        if (taban.current === null) { taban.current = enYeniZaman(l.satirlar, 0); continue; }
        const yeni = yeniBildirimler(l.satirlar, taban.current, EN_COK);
        taban.current = enYeniZaman(l.satirlar, taban.current);
        if (!yeni.length || typeof window === "undefined" || !window.matchMedia(MASAUSTU).matches) continue;
        /* posta özeti en çok 1,5 sn beklenir; gelmezse kart düz metinle çıkar */
        const kartlar_ = await Promise.all([...yeni].reverse().map(async (s): Promise<Kart> => {
          const h = s.tur === "posta_yeni" ? postaBildirimHedefi(s.panel_yol) : null;
          const posta = h ? await sureli(postaOzeti(h.adres, h.ileti), 1500) : null;
          return { anahtar: `${s.id}|${s.zaman}`, s, posta, cikiyor: false };
        }));
        if (!kapandi.current) ekle(kartlar_);
      } while (tekrar.current && !kapandi.current);
    } catch {
      /* okunamadı: zil eski sayısıyla kalır, bir sonraki turda yeniden */
    } finally {
      calisiyor.current = false;
    }
    return sayi;
  }, [sb, benId, ekle]);

  const dugum = <AnlikYigin kartlar={kartlar} kaldir={kaldir}
    ac={(k) => { ilet.current.okundu(k.s); ilet.current.git(k.s); kaldir(k.anahtar); }} />;
  return { kontrol, dugum };
}

/* ── yığın ve kart ── */

function AnlikYigin({ kartlar, ac, kaldir }: { kartlar: readonly Kart[]; ac: (k: Kart) => void; kaldir: (anahtar: string) => void }) {
  const [hazir, setHazir] = React.useState(false);
  React.useEffect(() => setHazir(true), []);
  if (!hazir || typeof document === "undefined") return null;
  /* yazma penceresi (Mail) açıkken kartlar sağ üstte */
  const yukari = kartlar.length > 0 && !!document.querySelector(".ml-compose");
  return createPortal(
    <section className="kb-anlik-yigin" data-yukari={yukari ? "1" : "0"} aria-label="Anlık bildirimler" aria-live="polite" aria-relevant="additions">
      {kartlar.map((k) => <AnlikKart key={k.anahtar} k={k} ac={() => ac(k)} kapat={() => kaldir(k.anahtar)} />)}
    </section>,
    document.body,
  );
}

function AnlikKart({ k, ac, kapat }: { k: Kart; ac: () => void; kapat: () => void }) {
  const [durdu, setDurdu] = React.useState(false);
  const kalan = React.useRef(SURE_MS);
  const kapatRef = React.useRef(kapat);
  kapatRef.current = kapat;

  /* süre yalnız görünürken ve fare/odak yokken akar */
  React.useEffect(() => {
    if (k.cikiyor || durdu) return;
    let basla = 0;
    let z: ReturnType<typeof setTimeout> | null = null;
    const yurut = () => {
      if (document.visibilityState !== "visible" || z) return;
      basla = Date.now();
      z = setTimeout(() => kapatRef.current(), Math.max(0, kalan.current));
    };
    const dur = () => { if (!z) return; clearTimeout(z); z = null; kalan.current -= Date.now() - basla; };
    const gor = () => { if (document.visibilityState === "visible") yurut(); else dur(); };
    yurut();
    document.addEventListener("visibilitychange", gor);
    return () => { dur(); document.removeEventListener("visibilitychange", gor); };
  }, [k.cikiyor, durdu]);

  const s = k.s;
  const posta = s.tur === "posta_yeni";
  const renk = turRengi(s.tur);
  /* posta: özet geldiyse gönderen + konu, altında kutu; gelmediyse bildirimin kendi metni ("3 yeni e-posta" · kutu) */
  const baslik = posta && k.posta?.kimden ? k.posta.kimden : s.metin.baslik || s.tur_ad || "Bildirim";
  const metin = posta && k.posta ? (k.posta.konu || "(Konu yok)") : s.metin.metin;
  const alt = posta ? (k.posta ? (s.aktor_sayisi > 1 ? `${s.metin.baslik} · ${s.metin.metin}` : `Yeni e-posta · ${s.metin.metin}`) : null)
    : s.tur_ad && s.tur_ad !== baslik ? s.tur_ad : null;
  const harf = posta && k.posta?.kimden ? k.posta.kimden.trim()[0]?.toLocaleUpperCase("tr") ?? null : null;

  return (
    <div className="kb-anlik-sar" data-cikiyor={k.cikiyor ? "1" : "0"}>
    <div className="kb-anlik" data-cikiyor={k.cikiyor ? "1" : "0"} inert={k.cikiyor || undefined}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setDurdu(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setDurdu(false); }}
      onFocus={() => setDurdu(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDurdu(false); }}>
      <button type="button" className="kb-anlik-ac" onClick={ac} aria-label={`${baslik}. ${metin}. Aç`}>
        <span aria-hidden className="kb-anlik-simge" style={{ background: harf ? "var(--kb-yumusak, #E2F6D5)" : renk.bg, color: harf ? "var(--kb-ana, #163300)" : renk.fg }}>
          {harf ?? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={turSimgesi(s.tur)} /></svg>
          )}
        </span>
        <span className="kb-anlik-metin">
          <span className="kb-anlik-baslik">{baslik}</span>
          {metin ? <span className="kb-anlik-govde">{metin}</span> : null}
          {alt ? <span className="kb-anlik-alt">{alt}</span> : null}
        </span>
        <span aria-hidden className="kb-anlik-zaman">şimdi</span>
      </button>
      <button type="button" className="kb-anlik-kapat" onClick={kapat} aria-label="Bildirimi kapat">
        <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>
    </div>
  );
}
