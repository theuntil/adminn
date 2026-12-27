"use client";
/**
 * 73 — Ekibe davet: kişi ve izin parçaları (DavetAkisi).
 *   • KipSecici: "E-posta ile" | "Kayıtlı kullanıcı" (eski davet ekranındaki seçim geri geldi).
 *   • KisiKarti: kayıtlı hesabın önizlemesi (avatar, ad, kullanıcı adı, maskeli e-posta) ve durumu: istek gidecek /
 *     zaten ekipte / askıda / kendi hesabın. E-posta panele dönmez; istek sunucuda kişinin kimliğiyle gider.
 *   • KisiArama: kayıtlı kullanıcılar arasında arama (admin_davet_kisi_ara, en çok 8 kişi).
 *   • IzinAdimi: yazarın ayrıntılı izinleri — Wise düzeninde, simetrik iki sütunlu sade kartlar: yayın (onaya gönder /
 *     doğrudan), istatistik (kendi / tüm site / göremez), ek izinler. Davet edende olmayan izin kapalı (sunucu da reddeder).
 */
import React from "react";

import { KisiAvatari } from "@/components/admin/kisi/ortak";
import {
  davetKisiDurumu, davetKisiMetni, verilebilirMi,
  type DavetIstatistik, type DavetIzinSecimi, type DavetKisisi, type DavetYayin,
} from "@/lib/davet-akisi";

const R = {
  koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", kul: "var(--kb-notr, #EDF0EA)", gri: "#454745",
  soluk: "#6A6C6A", cizgi: "#C9CCC5", kirmizi: "#A11F26", zemin: "var(--kb-notr-acik, #F6F7F4)", cerceve: "#E8EAE5",
};

/** İki seçenekli segment (Wise): seçili olan koyu zemin */
export function KipSecici<T extends string>({ deger, secenekler, degis, etiket }: {
  deger: T; secenekler: ReadonlyArray<{ k: T; ad: string }>; degis: (k: T) => void; etiket: string;
}) {
  return (
    <div role="radiogroup" aria-label={etiket}
      style={{ display: "grid", gridTemplateColumns: `repeat(${secenekler.length}, 1fr)`, gap: 4, padding: 4, borderRadius: 999, background: R.kul }}>
      {secenekler.map((o) => {
        const secili = o.k === deger;
        return (
          <button key={o.k} type="button" role="radio" aria-checked={secili} tabIndex={secili ? 0 : -1} onClick={() => degis(o.k)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const i = secenekler.findIndex((x) => x.k === deger);
              const y = secenekler[(i + (e.key === "ArrowRight" ? 1 : secenekler.length - 1)) % secenekler.length];
              if (y) degis(y.k);
            }}
            style={{ height: 44, borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 15, fontWeight: 600,
              background: secili ? R.koyu : "transparent", color: secili ? "#fff" : R.koyu, transition: "background-color .15s, color .15s" }}>
            {o.ad}
          </button>
        );
      })}
    </div>
  );
}

/** Kayıtlı hesabın kartı ve davet durumu */
export function KisiKarti({ kisi, secili, sec, yukleniyor }: {
  kisi: DavetKisisi; secili?: boolean; sec?: () => void; yukleniyor?: boolean;
}) {
  const durum = davetKisiDurumu(kisi);
  const uygun = durum === "istek";
  const icerik = (
    <>
      <KisiAvatari ad={kisi.ad} avatarKey={kisi.avatarKey} avatarTam={kisi.avatarUrl} boyut={48} />
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: "#0E0F0C", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{kisi.ad}</span>
          {kisi.roller.length ? (
            <span style={{ flex: "none", height: 22, padding: "0 9px", borderRadius: 999, background: R.kul, color: R.koyu, fontSize: 12, fontWeight: 600,
              display: "inline-flex", alignItems: "center" }}>Ekipte</span>
          ) : null}
        </span>
        <span style={{ fontSize: 13, color: R.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {[kisi.kullaniciAdi ? `@${kisi.kullaniciAdi}` : null, kisi.epostaMaske].filter(Boolean).join(" · ") || "Kayıtlı hesap"}
        </span>
      </span>
      {sec ? (
        <span aria-hidden style={{ width: 22, height: 22, borderRadius: 999, flex: "none", display: "grid", placeItems: "center",
          background: secili ? R.koyu : "transparent", border: secili ? "none" : `2px solid ${R.cizgi}` }}>
          {secili ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}
        </span>
      ) : null}
    </>
  );
  const kutu: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 20, width: "100%", boxSizing: "border-box",
    border: `2px solid ${secili ? R.koyu : R.cerceve}`, background: secili ? "var(--kb-acik, #F6FBF1)" : "#fff", textAlign: "left",
    fontFamily: "inherit", opacity: yukleniyor ? 0.6 : 1, transition: "border-color .15s, background-color .15s",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {sec ? (
        <button type="button" role="radio" aria-checked={!!secili} aria-disabled={!uygun || undefined} onClick={() => { if (uygun) sec(); }}
          style={{ ...kutu, cursor: uygun ? "pointer" : "not-allowed", opacity: uygun ? kutu.opacity : 0.6 }}>{icerik}</button>
      ) : (
        <div style={kutu}>{icerik}</div>
      )}
      {!sec || secili || !uygun ? (
        <span role={uygun ? undefined : "alert"} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 14, lineHeight: 1.45,
          color: uygun ? R.gri : R.kirmizi, padding: "0 4px" }}>
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: 1 }}>
            {uygun ? <path d="M4 12l5 5L20 6" /> : <path d="M12 8v5M12 16.5v.5M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />}
          </svg>
          {davetKisiMetni(kisi)}
        </span>
      ) : null}
    </div>
  );
}

/** Kayıtlı kullanıcı arama: yazdıkça (250 ms) sunucuya sorar; seçilen kişi kartla işaretlenir */
export function KisiArama({ q, setQ, sonuclar, yukleniyor, secili, sec, hata }: {
  q: string; setQ: (q: string) => void; sonuclar: readonly DavetKisisi[]; yukleniyor: boolean;
  secili: DavetKisisi | null; sec: (k: DavetKisisi) => void; hata: string | null;
}) {
  const kisaMi = q.trim().length < 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14, fontWeight: 600 }}>
        Ad, kullanıcı adı ya da e-posta
        <span style={{ position: "relative", display: "block" }}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={R.soluk} strokeWidth="2" strokeLinecap="round"
            style={{ position: "absolute", left: 18, top: 18 }}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} maxLength={80} autoComplete="off" spellCheck={false} placeholder="Kişi ara"
            onChange={(e) => setQ(e.target.value)}
            style={{ height: 56, padding: "0 18px 0 48px", borderRadius: 16, border: `1.5px solid ${R.cizgi}`, fontSize: 17, outline: "none",
              width: "100%", boxSizing: "border-box", fontFamily: "inherit", color: "#0E0F0C", background: "#fff" }} />
        </span>
      </label>
      {hata ? <span role="alert" style={{ fontSize: 14, color: R.kirmizi }}>{hata}</span> : null}
      {secili && !sonuclar.some((s) => s.id === secili.id) ? <KisiKarti kisi={secili} secili sec={() => sec(secili)} /> : null}
      <div role="radiogroup" aria-label="Kayıtlı kullanıcılar" aria-busy={yukleniyor} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sonuclar.map((k) => <KisiKarti key={k.id} kisi={k} secili={secili?.id === k.id} sec={() => sec(k)} yukleniyor={yukleniyor} />)}
      </div>
      {!kisaMi && !yukleniyor && !sonuclar.length && !hata ? (
        <span style={{ fontSize: 14, color: R.soluk, textAlign: "center", padding: "8px 0" }}>Eşleşen kayıtlı kullanıcı yok. E-posta ile davet edebilirsin.</span>
      ) : null}
      {kisaMi && !secili ? (
        <span style={{ fontSize: 14, color: R.soluk, textAlign: "center", padding: "8px 0" }}>En az iki harf yaz.</span>
      ) : null}
    </div>
  );
}

/* ── izinler ───────────────────────────────────────────────────────────────────────────────────────────────── */

function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: R.gri }}>{baslik}</h3>
      {children}
    </section>
  );
}

/** Kart: başlık, açıklama (her zaman görünür), sağda işaret (radyo: daire, onay: kare). Kapalıysa nedeni. */
function IzinKarti({ tur, secili, degis, ad, aciklama, simge, kapali }: {
  tur: "radio" | "checkbox"; secili: boolean; degis: () => void; ad: string; aciklama: string; simge: string; kapali?: string | null;
}) {
  return (
    <button type="button" role={tur} aria-checked={secili} aria-disabled={kapali ? true : undefined} tabIndex={tur === "radio" && !secili ? -1 : 0}
      onClick={() => { if (!kapali) degis(); }} className="kb-secim-karti"
      style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 12, padding: "16px 16px 16px", borderRadius: 20, textAlign: "left",
        border: `2px solid ${secili ? R.koyu : R.cerceve}`, background: secili ? "var(--kb-acik, #F6FBF1)" : "#fff", cursor: kapali ? "not-allowed" : "pointer",
        opacity: kapali ? 0.55 : 1, fontFamily: "inherit", color: "#0E0F0C", minWidth: 0, height: "100%", boxSizing: "border-box",
        transition: "border-color .15s, background-color .15s" }}>
      <span aria-hidden style={{ width: 36, height: 36, borderRadius: 999, background: secili ? R.acik : R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={simge} /></svg>
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4, paddingRight: 26 }}>
        <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3 }}>{ad}</span>
        <span style={{ fontSize: 13, lineHeight: 1.45, color: R.soluk }}>{kapali ?? aciklama}</span>
      </span>
      <span aria-hidden style={{ position: "absolute", top: 18, right: 14, width: 22, height: 22, borderRadius: tur === "radio" ? 999 : 7, display: "grid", placeItems: "center",
        background: secili ? R.koyu : "#fff", border: secili ? "none" : `2px solid ${R.cizgi}` }}>
        {secili ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg> : null}
      </span>
    </button>
  );
}

const IZGARA: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 12, alignItems: "stretch" };
const YOK = "Bu izin sende yok; veremezsin.";

const SIMGE = {
  onay: "M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  dogrudan: "M5 12h12M13 6l6 6-6 6",
  kendi: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  hepsi: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  yok: "M4 4l16 16M9.9 4.2A9 9 0 0 1 21 12a9 9 0 0 1-1.6 5.1M6.1 6.1A9 9 0 0 0 12 21a9 9 0 0 0 5.9-2.2",
  baskalari: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  yorum: "M4 5h16v11H9l-5 4z",
  medya: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5",
};

/** Yazarın ayrıntılı izinleri. `benim`: davet edenin izinleri (kod → 'hepsi' | 'kendi'); null ise henüz bilinmiyor. */
export function IzinAdimi({ secim, degis, benim }: {
  secim: DavetIzinSecimi; degis: (s: DavetIzinSecimi) => void; benim: Readonly<Record<string, string>> | null;
}) {
  const kapali = (izin: string, kapsam: "hepsi" | "kendi") => (benim && !verilebilirMi(benim, izin, kapsam) ? YOK : null);
  const yayin = (y: DavetYayin) => degis({ ...secim, yayin: y });
  const ist = (i: DavetIstatistik) => degis({ ...secim, istatistik: i });
  const ok = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    const l = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]:not([aria-disabled="true"])')];
    const i = l.indexOf(document.activeElement as HTMLElement);
    if (i < 0 || !l.length) return;
    e.preventDefault();
    const h = l[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length]!;
    h.focus(); h.click();
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <Bolum baslik="Yayın">
        <div role="radiogroup" aria-label="Yayın" onKeyDown={ok} style={IZGARA}>
          <IzinKarti tur="radio" secili={secim.yayin === "onay"} degis={() => yayin("onay")} ad="Onaya gönder" simge={SIMGE.onay}
            aciklama="Editör ya da yönetici onaylayınca yayınlanır." />
          <IzinKarti tur="radio" secili={secim.yayin === "dogrudan"} degis={() => yayin("dogrudan")} ad="Doğrudan yayınla" simge={SIMGE.dogrudan}
            aciklama="Kendi haberini beklemeden yayına alır." kapali={kapali("haber.yayinla", "kendi")} />
        </div>
      </Bolum>
      <Bolum baslik="İstatistik">
        <div role="radiogroup" aria-label="İstatistik" onKeyDown={ok} style={{ ...IZGARA, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))" }}>
          <IzinKarti tur="radio" secili={secim.istatistik === "kendi"} degis={() => ist("kendi")} ad="Kendi haberleri" simge={SIMGE.kendi}
            aciklama="Haberlerinin okunma ve yorum sayılarını görür." />
          <IzinKarti tur="radio" secili={secim.istatistik === "hepsi"} degis={() => ist("hepsi")} ad="Tüm site" simge={SIMGE.hepsi}
            aciklama="Sitenin bütün istatistiklerini görür." kapali={kapali("istatistik.gor", "hepsi")} />
          <IzinKarti tur="radio" secili={secim.istatistik === "yok"} degis={() => ist("yok")} ad="Göremez" simge={SIMGE.yok}
            aciklama="İstatistik ekranları kapalı." />
        </div>
      </Bolum>
      <Bolum baslik="Ek izinler">
        <div style={IZGARA}>
          <IzinKarti tur="checkbox" secili={secim.baskalari} degis={() => degis({ ...secim, baskalari: !secim.baskalari })} ad="Başkalarının haberleri"
            simge={SIMGE.baskalari} aciklama="Öteki yazarların haberlerini de düzenler." kapali={kapali("haber.yaz", "hepsi")} />
          <IzinKarti tur="checkbox" secili={secim.yorum} degis={() => degis({ ...secim, yorum: !secim.yorum })} ad="Yorum yönetimi"
            simge={SIMGE.yorum} aciklama="Kendi haberlerine gelen yorumları onaylar ve gizler." />
          <IzinKarti tur="checkbox" secili={secim.medya} degis={() => degis({ ...secim, medya: !secim.medya })} ad="Medya kitaplığı"
            simge={SIMGE.medya} aciklama="Ortak kitaplığa görsel yükler ve düzenler." kapali={kapali("medya.yonet", "hepsi")} />
        </div>
      </Bolum>
    </div>
  );
}
