"use client";
/**
 * 67 · SAYFA BÖLÜMLERİ — Bildirimler › Genel bakış ve Abonelik ile aynı görsel dil; Yapay zekâ ve Erişim sayfaları da
 * bunlarla kurulur (üstte ortak/OzetKartlari):
 *   Bolum       beyaz kart (24 px köşe, ince çizgi, 18 px başlık, sağda düğmeler); `liste` kipinde satırlar kenara yaslanır
 *   Izgara      masaüstünde iki eşit sütun, dar ekranda tek; aynı satırdaki kartlar eşit boy (simetri)
 *   SatirSimge  40 px daire simge (liste satırları)
 *   Hap         küçük durum hapı
 *   CubukGrafik günlük çubuklar (bir ya da iki seri), altta gün adları
 *   HalkaGrafik halka ve yanında renk · ad · sayı · yüzde satırları
 */
import React from "react";

import { RENK } from "@/components/admin/ayar/kit";

export function Bolum({ baslik, sag, alt, liste = false, etiket, children, sekme, stil }: {
  baslik?: string; sag?: React.ReactNode; alt?: React.ReactNode; liste?: boolean; etiket?: string; children?: React.ReactNode;
  /** bölüm bir sekme çubuğunun paneli (çubuğun aria-controls'u bu kimliği gösterir) */
  sekme?: { panel: string; sekme: string };
  stil?: React.CSSProperties;
}) {
  const ust = baslik || sag ? (
    /* liste kipinde başlık kendi iç boşluğuyla: en az yükseklik iç boşluğu da kapsar (kutu border-box), başlıklar düz kartlarınkiyle aynı hizada */
    <div className="kb-bl-ust" style={liste ? { padding: "14px 16px 6px", minHeight: 54 } : undefined}>
      <span className="kb-bl-baslik-kap">
        {baslik ? <span className="kb-bl-baslik">{baslik}</span> : null}
        {alt ? <span className="kb-bl-alt">{alt}</span> : null}
      </span>
      {sag ? <span className="kb-bl-sag">{sag}</span> : null}
    </div>
  ) : null;
  return (
    <section className={liste ? "kb-bl kb-bl--liste" : "kb-bl"} aria-label={etiket ?? baslik} style={stil}
      {...(sekme ? { id: sekme.panel, role: "tabpanel", "aria-labelledby": sekme.sekme } : {})}>
      {ust}
      {children}
    </section>
  );
}

/** Masaüstünde iki eşit sütun (en dar 400 px), aynı satırdaki kartlar eşit boy */
export function Izgara({ children, enDar = 400, hizala = "stretch" }: { children: React.ReactNode; enDar?: number; hizala?: "stretch" | "start" }) {
  return (
    <div className="kb-bl-izgara" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${enDar}px), 1fr))`, alignItems: hizala }}>
      {children}
    </div>
  );
}

export function SatirSimge({ zemin = RENK.kul, renk = RENK.koyu, yol, boyut = 40, children }: {
  zemin?: string; renk?: string; yol?: string; boyut?: number; children?: React.ReactNode;
}) {
  return (
    <span aria-hidden="true" className="kb-bl-simge" style={{ width: boyut, height: boyut, background: zemin, color: renk }}>
      {children ?? (yol ? (
        <svg width={Math.round(boyut * 0.45)} height={Math.round(boyut * 0.45)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
          strokeLinecap="round" strokeLinejoin="round"><path d={yol} /></svg>
      ) : null)}
    </span>
  );
}

export function Hap({ metin, zemin = RENK.kul, renk = RENK.koyu, baslik }: { metin: string; zemin?: string; renk?: string; baslik?: string }) {
  return <span className="kb-bl-hap" title={baslik} style={{ background: zemin, color: renk }}>{metin}</span>;
}

/** Liste satırı: simge · başlık/alt · sağ; basılabilirse düğme (klavye ve ekran okuyucu) */
export function ListeSatiri({ simge, baslik, alt, sag, tikla, etiket }: {
  simge?: React.ReactNode; baslik: React.ReactNode; alt?: React.ReactNode; sag?: React.ReactNode; tikla?: () => void; etiket?: string;
}) {
  const ic = (
    <>
      {simge}
      <span className="kb-bl-satir-metin">
        <span className="kb-bl-satir-baslik">{baslik}</span>
        {alt ? <span className="kb-bl-satir-alt">{alt}</span> : null}
      </span>
      {sag ? <span className="kb-bl-satir-sag">{sag}</span> : null}
    </>
  );
  return tikla ? (
    <button type="button" className="kb-bl-satir kb-bl-satir--dugme" onClick={tikla} aria-label={etiket}>{ic}</button>
  ) : <div className="kb-bl-satir">{ic}</div>;
}

export interface CubukGunu { anahtar: string; etiket: string; a: number; b?: number; ipucu?: string }

/** Günlük çubuklar (Bildirimler › Son 7 gün): iki seri yan yana; sayılar ipucunda ve ekran okuyucu özetinde */
export function CubukGrafik({ gunler, renkA = RENK.koyu, renkB = RENK.acik, yukseklik = 150, ozet }: {
  gunler: readonly CubukGunu[]; renkA?: string; renkB?: string; yukseklik?: number; ozet: string;
}) {
  const enCok = Math.max(1, ...gunler.map((g) => Math.max(g.a, g.b ?? 0)));
  const ikili = gunler.some((g) => g.b !== undefined);
  const boy = (n: number) => (n > 0 ? `${Math.max(3, Math.round((n / enCok) * 100))}%` : "0%");
  const sik = gunler.length > 14;
  return (
    <div className="kb-bl-cubuk">
      <div role="img" aria-label={ozet} className="kb-bl-cubuk-alan" style={{ height: yukseklik, gap: sik ? 3 : 10 }}>
        {gunler.map((g) => (
          <div key={g.anahtar} className="kb-bl-cubuk-gun" title={g.ipucu} style={{ gap: ikili ? (sik ? 1 : 3) : 0 }}>
            <span className="kb-bl-cubuk-c" style={{ height: boy(g.a), background: renkA }} />
            {ikili ? <span className="kb-bl-cubuk-c" style={{ height: boy(g.b ?? 0), background: renkB }} /> : null}
          </div>
        ))}
      </div>
      {!sik ? (
        <div className="kb-bl-cubuk-etiket" aria-hidden="true">
          {gunler.map((g) => <span key={g.anahtar}>{g.etiket}</span>)}
        </div>
      ) : (
        <div className="kb-bl-cubuk-etiket kb-bl-cubuk-etiket--uc" aria-hidden="true">
          <span>{gunler[0]?.etiket}</span><span>{gunler[gunler.length - 1]?.etiket}</span>
        </div>
      )}
    </div>
  );
}

/** Seri açıklaması (başlık satırının sağında) */
export function SeriAdi({ renk, ad }: { renk: string; ad: string }) {
  return <span className="kb-bl-seri"><span aria-hidden="true" style={{ background: renk }} />{ad}</span>;
}

export interface HalkaDilimi { anahtar: string; ad: string; deger: number; renk: string; simge?: React.ReactNode }

/** Halka (Bildirimler › Platformlar): ortada toplam, yanında satırlar; boşken gri halka */
export function HalkaGrafik({ dilimler, merkez, merkezAlt, boyut = 168 }: {
  dilimler: readonly HalkaDilimi[]; merkez: string; merkezAlt: string; boyut?: number;
}) {
  const toplam = dilimler.reduce((t, d) => t + Math.max(0, d.deger), 0);
  let once = 0;
  const yuzde = (n: number) => (toplam ? Math.round((n / toplam) * 100) : 0);
  return (
    <div className="kb-bl-halka">
      <div className="kb-bl-halka-cizim" style={{ width: boyut, height: boyut }}>
        <svg width={boyut} height={boyut} viewBox="0 0 42 42" aria-hidden="true" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="21" cy="21" r="15.915" fill="none" style={{ stroke: RENK.kul }} strokeWidth="6" />
          {toplam ? dilimler.map((d) => {
            const p = (Math.max(0, d.deger) / toplam) * 100;
            const el = p > 0 ? (
              <circle key={d.anahtar} cx="21" cy="21" r="15.915" fill="none" style={{ stroke: d.renk }} strokeWidth="6"
                strokeDasharray={`${p} ${100 - p}`} strokeDashoffset={-once} />
            ) : null;
            once += p;
            return el;
          }) : null}
        </svg>
        <div className="kb-bl-halka-merkez">
          <span className="kb-bl-halka-deger">{merkez}</span>
          <span className="kb-bl-halka-alt">{merkezAlt}</span>
        </div>
      </div>
      <ul className="kb-bl-halka-liste">
        {dilimler.map((d) => (
          <li key={d.anahtar}>
            <span aria-hidden="true" className="kb-bl-halka-renk" style={{ background: d.renk }} />
            {d.simge ?? null}
            <span className="kb-bl-halka-ad">{d.ad}</span>
            <span className="kb-bl-halka-sayi">{d.deger.toLocaleString("tr-TR")}</span>
            <span className="kb-bl-halka-yuzde">%{yuzde(d.deger)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Boş ya da hata durumu (bölüm içinde, ortada) */
export function BolumBos({ baslik, eylem }: { baslik: string; eylem?: React.ReactNode }) {
  return (
    <div className="kb-bl-bos">
      <span>{baslik}</span>
      {eylem}
    </div>
  );
}

/** Liste iskeleti (yüklenirken aynı satır yüksekliği: sayfa zıplamaz) */
export function ListeIskeleti({ satir = 4 }: { satir?: number }) {
  return (
    <div role="status" aria-label="Yükleniyor" className="kb-bl-iskelet">
      {Array.from({ length: satir }, (_, i) => (
        <div key={i} className="kb-bl-satir">
          <span className="kb-isk" style={{ width: 40, height: 40, borderRadius: 999, flex: "none", animationDelay: `${i * 80}ms` }} />
          <span className="kb-bl-satir-metin" style={{ gap: 8 }}>
            <span className="kb-isk" style={{ height: 12, width: "58%", animationDelay: `${i * 80}ms` }} />
            <span className="kb-isk" style={{ height: 10, width: "34%", animationDelay: `${i * 80}ms` }} />
          </span>
        </div>
      ))}
    </div>
  );
}
