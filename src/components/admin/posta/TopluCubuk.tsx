"use client";
/**
 * 61 — MAIL › TOPLU SEÇİM ÇUBUĞU. Listede en az bir posta seçilince listenin üstünde: seçim kutusu (sayfadakilerin hepsi /
 * hiçbiri), "N posta seçildi", klasöre uygun eylemler (okundu, okunmadı, arşivle, sil; Çöp ve Spam'de geri al, kalıcı
 * sil), kapat. Yüklü postaların hepsi seçiliyken ve klasörde daha çok posta varken: "Klasördeki X postanın tümünü seç".
 * Klasördeki tümünde işlem sürerken eylemlerin yerine ilerleme (işlenen / toplam). Esc seçimi temizler (sayfanın
 * klavye kısayolu: MailSayfasi).
 */
import React from "react";

export interface TopluEylemi { ad: string; simge: string; tikla: () => void; tehlike?: boolean }

const RENK = { ana: "var(--kb-ana, #163300)", yumusak: "var(--kb-yumusak, #E2F6D5)", yazi: "#0E0F0C", soluk: "#454745", kirmizi: "#A11F26" };
const sayi = (n: number) => n.toLocaleString("tr-TR");

function Simge({ d, boyut = 17 }: { d: string; boyut?: number }) {
  return (
    <svg aria-hidden width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <path d={d} />
    </svg>
  );
}

export default function TopluCubuk({ secilen, hepsi, toplam, sayfadaHepsi, tumuSecilebilir, eylemler, sayfayiSec, tumunuSec, temizle, ilerleme, dar }: {
  /** seçilen posta sayısı (sayfadaki) */
  secilen: number;
  /** klasördeki tümü seçili */
  hepsi: boolean;
  /** klasördeki posta sayısı */
  toplam: number;
  /** yüklü postaların hepsi seçili */
  sayfadaHepsi: boolean;
  /** "klasördeki tümünü seç" sunulur (klasörde yüklenenden çok posta var; arama ve Yıldızlı değil) */
  tumuSecilebilir: boolean;
  eylemler: readonly TopluEylemi[];
  /** sayfadakilerin hepsini seç / kaldır */
  sayfayiSec: () => void;
  tumunuSec: () => void;
  temizle: () => void;
  ilerleme: { islenen: number; toplam: number } | null;
  dar: boolean;
}) {
  const durum: boolean | "mixed" = hepsi || sayfadaHepsi ? true : secilen > 0 ? "mixed" : false;
  const metin = hepsi ? `Klasördeki ${sayi(toplam)} postanın tümü seçildi` : `${sayi(secilen)} posta seçildi`;
  const yuzde = ilerleme && ilerleme.toplam > 0 ? Math.min(100, Math.round((ilerleme.islenen / ilerleme.toplam) * 100)) : 0;
  return (
    <div className="kb-toplu" role="region" aria-label="Toplu işlem" data-hepsi={hepsi ? "1" : undefined}
      style={{ flex: "none", margin: "4px 12px 6px", display: "flex", flexDirection: "column", gap: 6, containerType: "inline-size", minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 48, padding: "4px 6px 4px 10px", borderRadius: 16, background: RENK.yumusak, color: RENK.ana, minWidth: 0 }}>
        <button type="button" role="checkbox" aria-checked={durum} aria-label={sayfadaHepsi || hepsi ? "Seçimi kaldır" : "Sayfadakilerin hepsini seç"}
          disabled={!!ilerleme} onClick={sayfadaHepsi || hepsi ? temizle : sayfayiSec} className="kb-toplu-kutu"
          style={{ width: 22, height: 22, borderRadius: 7, flex: "none", border: `2px solid ${RENK.ana}`, padding: 0, display: "grid", placeItems: "center",
            background: durum === false ? "transparent" : RENK.ana, color: "#fff", cursor: ilerleme ? "default" : "pointer" }}>
          {durum === true ? <Simge d="M5 12.5l4.5 4.5L19 7" boyut={13} /> : durum === "mixed" ? <span aria-hidden style={{ width: 10, height: 2, borderRadius: 2, background: "#fff" }} /> : null}
        </button>
        {/* 74: yazı kalan yeri alır (taban 0): eylemler ve × her zaman tam görünür, uzun yazı üç noktayla kısalır; dar çubukta
            kısa biçim (bkz. temel.css "mail toplu seçim çubuğu") */}
        <span aria-live="polite" style={{ flex: "1 1 0%", minWidth: 40, fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {ilerleme ? `İşleniyor… ${sayi(ilerleme.islenen)} / ${sayi(Math.max(ilerleme.toplam, ilerleme.islenen))}` : (
            <>
              <span className="kb-toplu-uzun">{metin}</span>
              <span className="kb-toplu-kisa">{hepsi ? `Tümü · ${sayi(toplam)}` : `${sayi(secilen)} seçildi`}</span>
            </>
          )}
        </span>
        {ilerleme ? (
          <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={yuzde} aria-label="Toplu işlem ilerlemesi"
            style={{ width: dar ? 72 : 140, height: 6, borderRadius: 999, background: "rgba(14,15,12,.10)", overflow: "hidden", flex: "none", marginRight: 8 }}>
            <span style={{ display: "block", height: "100%", width: `${yuzde}%`, background: RENK.ana, borderRadius: 999, transition: "width .3s ease" }} />
          </span>
        ) : (
          <>
            {/* 74: eylemler kendi kutusunda — dar listede yazı düşer (yalnız simge), yine sığmazsa kaydırılır; kapat hep görünür */}
            <div className="kb-toplu-eylemler" style={{ display: "flex", alignItems: "center", gap: 2, flex: "0 1 auto", minWidth: 0, overflowX: "auto", scrollbarWidth: "none" }}>
              {eylemler.map((e) => (
                <button key={e.ad} type="button" onClick={e.tikla} aria-label={e.ad} title={e.ad} className="kb-toplu-eylem"
                  style={{ height: 36, borderRadius: 999, border: "none", background: "transparent", flex: "none",
                    color: e.tehlike ? RENK.kirmizi : RENK.ana, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Simge d={e.simge} />{dar ? null : <span className="kb-toplu-ad">{e.ad}</span>}
                </button>
              ))}
            </div>
            <button type="button" onClick={temizle} aria-label="Seçimi temizle" title="Seçimi temizle (Esc)" className="kb-toplu-eylem"
              style={{ width: 36, height: 36, borderRadius: 999, border: "none", background: "transparent", color: RENK.soluk, cursor: "pointer", display: "grid", placeItems: "center", flex: "none" }}>
              <Simge d="M6 6l12 12M18 6L6 18" boyut={16} />
            </button>
          </>
        )}
      </div>
      {!ilerleme && sayfadaHepsi && tumuSecilebilir && !hepsi ? (
        <div style={{ fontSize: 13, color: RENK.soluk, padding: "0 6px", lineHeight: 1.45 }}>
          Sayfadaki {sayi(secilen)} posta seçildi.{" "}
          <button type="button" onClick={tumunuSec} style={{ border: "none", background: "none", padding: 0, color: RENK.ana, fontWeight: 700, fontFamily: "inherit", fontSize: 13,
            cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>Klasördeki {sayi(toplam)} postanın tümünü seç</button>
        </div>
      ) : null}
    </div>
  );
}
