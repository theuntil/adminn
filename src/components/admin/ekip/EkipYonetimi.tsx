"use client";
/**
 * Kullanıcılar › Ekip (yama 315) — panele girenler, rolleri, davetler, roller ve izinler.
 *
 * Roller ve izinler veritabanında. Bir kişinin birden çok rolü olabilir; izinleri rollerinin
 * birleşimidir. Rol verip alabilmek için o rolün bütün izinlerine sahip olmak gerekir (sahibi
 * yalnız sahip verir); kural sunucuda (kb_roller_yaz), ekran yalnız yapılamayanı göstermiyor.
 * Rolleri ve izinlerini yalnız sahip düzenler (rol.yonet).
 *
 * 57: Ekip satırı (kendi satırın dahil) ekip üyesi sayfasını açar — profil, roller ve izinler, kurumsal e-posta,
 * güvenlik; kişinin rolleri orada (Erişim › Roller ve izinler) değişir. Listedeki kalem ve altında açılan rol
 * seçimi kalktı. Roller ve izinler: solda roller, sağda seçili rolün izinleri gruplu ve ferah; yeni rol pencerede.
 *
 * Uçlar: admin_ekip · admin_roller · admin_davetler · admin_kullanici_rolleri_yaz ·
 * admin_rol_kaydet · admin_rol_sil · admin_davet_olustur · admin_davet_kurumsal ·
 * admin_davet_yeniden · admin_davet_iptal · admin_set_active.
 */
import React from "react";

import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { apiOku, Iskelet, Bos } from "@/components/admin/bildirim/ortak";
import {
  davetlerOku, ekipOku, IKI_ADIM_ADI, IKI_ADIM_SECENEK, ikiAdimGorunen, izinDegis, izinGruplari, izinlerEsit, rolKoduOner, rollerOku,
  type Davet, type EkipUyesi, type IkiAdim, type RolTanimi, type RollerOzeti,
} from "@/lib/ekip";
import type { Kapsam } from "@/lib/yetki";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import DavetAkisi from "./DavetAkisi";
import { KisiAvatari } from "@/components/admin/kisi/ortak";

type Ton = "danger" | "neutral";
type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: Ton) => void;

function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}

const hata = (e: unknown): string =>
  hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

const R = { koyu: "var(--kb-ana, #163300)", acik: "var(--kb-vurgu, #9FE870)", gri: "#454745", soluk: "#6A6C6A", zemin: "var(--kb-notr-acik, #F6F7F4)", cizgi: "#E8EAE5", kirmizi: "#A11F26", sari: "#6B4500" };

const dugme = (tur: "ana" | "ikincil" | "tehlike" = "ikincil", kucuk = false): React.CSSProperties => ({
  height: kucuk ? 36 : 42, padding: kucuk ? "0 14px" : "0 18px", borderRadius: 999, border: "none", cursor: "pointer",
  whiteSpace: "nowrap", fontSize: kucuk ? 13 : 14, fontWeight: 600,
  background: tur === "ana" ? R.acik : tur === "tehlike" ? "#FBE6E7" : "var(--kb-notr, #EDF0EA)",
  color: tur === "tehlike" ? R.kirmizi : R.koyu,
});

const girdi: React.CSSProperties = {
  width: "100%", minWidth: 0, height: 44, padding: "0 14px", borderRadius: 12, border: `1px solid ${R.cizgi}`,
  background: "#fff", fontSize: 14, color: "#0E0F0C", outline: "none",
};

const kart: React.CSSProperties = {
  background: "#fff", border: `1px solid ${R.cizgi}`, borderRadius: 24, padding: 8,
  boxShadow: "0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04)",
  /* sekme değişince yumuşak giriş (temel.css: pageIn; hareket azaltmada durur) */
  animation: "pageIn .25s ease",
};

/** 35: yalnız simgeli küçük düğme (adı ekran okuyucuda ve ipucunda) */
const simgeDugme = (tur: "ikincil" | "tehlike"): React.CSSProperties => ({
  width: 38, height: 38, borderRadius: 999, border: "none", cursor: "pointer", flex: "none", display: "grid", placeItems: "center",
  background: tur === "tehlike" ? "#FBE6E7" : "var(--kb-notr, #EDF0EA)", color: tur === "tehlike" ? R.kirmizi : R.koyu,
});
function SimgeCiz({ yol }: { yol: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={yol} />
    </svg>
  );
}

function Uyari({ ton = "uyari", children }: { ton?: "uyari" | "hata" | "bilgi"; children: React.ReactNode }) {
  const renk = ton === "hata" ? ["#FBE6E7", R.kirmizi] : ton === "bilgi" ? ["var(--kb-yumusak, #E2F6D5)", R.koyu] : ["#FFF1D1", R.sari];
  return <div role={ton === "hata" ? "alert" : "status"} style={{ padding: "12px 16px", borderRadius: 16, background: renk[0], color: renk[1], fontSize: 14, lineHeight: 1.45 }}>{children}</div>;
}

function Cip({ metin, koyu = false }: { metin: string; koyu?: boolean }) {
  return (
    <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: koyu ? R.koyu : "var(--kb-notr, #EDF0EA)", color: koyu ? R.acik : R.koyu, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
      {metin}
    </span>
  );
}

const basHarf = (ad: string) => (ad || "?").split(/\s+/).map((x) => x[0] ?? "").slice(0, 2).join("").toLocaleUpperCase("tr");

function zamanMetni(iso: string | null): string {
  if (!iso) return "hiç girmedi";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const dk = Math.round((Date.now() - t) / 60000);
  if (dk < 2) return "şimdi";
  if (dk < 60) return `${dk} dk önce`;
  if (dk < 60 * 24) return `${Math.round(dk / 60)} sa önce`;
  return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
}

type Sekme = "ekip" | "roller" | "davetler";

interface Durum {
  ekip: EkipUyesi[];
  roller: RollerOzeti | null;
  davetler: Davet[];
}

export default function EkipYonetimi(props: { db?: unknown; api?: unknown; davet?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const onay = React.useMemo(() => onayOku(props.api), [props.api]);
  const [sekme, setSekme] = React.useState<Sekme>("ekip");
  const [veri, setVeri] = React.useState<Durum | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const [davetAcik, setDavetAcik] = React.useState(props.davet === true);

  React.useEffect(() => { if (props.davet === true) setDavetAcik(true); }, [props.davet]);

  const yukle = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    try {
      const [e, r, d] = await Promise.all([sb.rpc("admin_ekip"), sb.rpc("admin_roller"), sb.rpc("admin_davetler")]);
      if (e.error) throw e.error;
      if (r.error) throw r.error;
      if (d.error) throw d.error;
      setVeri({ ekip: ekipOku(e.data), roller: r.data ? rollerOku(r.data) : null, davetler: davetlerOku(d.data) });
      setYukHata(null);
    } catch (x) {
      setYukHata(hata(x));
    }
  }, [api]);

  React.useEffect(() => { void yukle(); }, [yukle]);

  /** Uç çağır: başarıda bildirim ve yenile; hata bildirimi */
  const cagir = React.useCallback(async (ad: string, args: Record<string, unknown>, basari: [string, string?], anahtar?: string): Promise<boolean> => {
    const sb = api?.sb();
    if (!sb || !api) return false;
    setMesgul(anahtar ?? ad);
    try {
      const { error } = await sb.rpc(ad, args);
      if (error) throw error;
      api.toast("success", basari[0], basari[1]);
      await yukle();
      return true;
    } catch (x) {
      api.toast("error", "İşlem yapılamadı", hata(x));
      return false;
    } finally {
      setMesgul(null);
    }
  }, [api, yukle]);

  if (!api) return null;
  if (yukHata && !veri) return <Uyari ton="hata">Ekip okunamadı: {yukHata}</Uyari>;
  if (!veri) return <div style={kart}><Iskelet satir={4} /></div>;

  const roller = veri.roller;
  const davetKapat = () => { setDavetAcik(false); if (props.davet === true) api.go("team"); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* 46: tek sahip ve iki adım önerileri kalktı (istek) */}

      {/* dar ekranda alt satıra kaymaz, yana kayar (30v) */}
      <div role="tablist" aria-label="Ekip bölümleri" style={{ display: "flex", gap: 2, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", alignSelf: "flex-start",
        maxWidth: "100%", overflowX: "auto", scrollbarWidth: "none", flex: "none" }}>
        {([["ekip", `Ekip (${veri.ekip.length})`], ["roller", "Roller ve izinler"], ["davetler", `Bekleyen davetler (${veri.davetler.length})`]] as const).map(([k, etiket]) => (
          <button key={k} type="button" role="tab" aria-selected={sekme === k} onClick={() => setSekme(k)}
            style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", flex: "none",
                     background: sekme === k ? "#fff" : "transparent", color: R.koyu, boxShadow: sekme === k ? "0 1px 4px rgba(0,0,0,.08)" : "none",
                     transition: "background-color .2s ease, box-shadow .2s ease" }}>
            {etiket}
          </button>
        ))}
      </div>

      {/* 57: her satır (kendi satırın dahil) ekip üyesi sayfasını açar */}
      {sekme === "ekip" && <EkipListesi ekip={veri.ekip} mesgul={mesgul} cagir={cagir} onay={onay} ac={(u) => api.go("teamMember", u.id)} />}
      {sekme === "roller" && roller && <RollerVeIzinler ozet={roller} mesgul={mesgul} cagir={cagir} onay={onay} />}
      {sekme === "davetler" && <DavetListesi davetler={veri.davetler} mesgul={mesgul} cagir={cagir} onay={onay} />}

      {davetAcik && roller && <DavetAkisi api={api} roller={roller.roller} kapat={davetKapat} bitti={() => { void yukle(); setSekme("davetler"); }} />}
    </div>
  );
}

type Cagir = (ad: string, args: Record<string, unknown>, basari: [string, string?], anahtar?: string) => Promise<boolean>;

/* ── Ekip ───────────────────────────────────────────────────────────── */
/*
 * 57: satırın tamamı ekip üyesi sayfasını açar (sağda ok); rol değişikliği üye sayfasında (Erişim › Roller ve izinler).
 * Askıya al / yeniden aç ve ekipten çıkar hızlı düğmeleri satırda kalır (üye sayfasında da var).
 */
function EkipListesi({ ekip, mesgul, cagir, onay, ac }: {
  ekip: EkipUyesi[]; mesgul: string | null; cagir: Cagir; onay: Onay;
  /** üyenin sayfası */
  ac: (u: EkipUyesi) => void;
}) {
  if (!ekip.length) return <div style={kart}><Bos baslik="Ekipte kimse yok" /></div>;
  return (
    <section style={kart} aria-label="Ekip üyeleri">
      {ekip.map((u, i) => (
        <div key={u.id} className="kb-ekip-satir" style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "14px 16px",
          borderRadius: 18, borderTop: i ? `1px solid ${R.cizgi}` : "none" }}>
          {/* düğme satırın tamamını kaplıyor (kb-ekip-kisi::after); hızlı düğmeler onun üstünde */}
          <button type="button" onClick={() => ac(u)} className="kb-ekip-kisi" aria-label={`${u.ad}${u.ben ? " (sen)" : ""} — ekip üyesi sayfasını aç`}
            style={{ flex: "1 1 260px", minWidth: 0, display: "flex", alignItems: "center", gap: 16, padding: 0, border: "none", background: "transparent",
              cursor: "pointer", textAlign: "left", font: "inherit", color: "inherit" }}>
            <span aria-hidden style={{ width: 48, height: 48, borderRadius: 999, background: u.sahip ? R.koyu : "var(--kb-yumusak, #E2F6D5)", color: u.sahip ? R.acik : R.koyu, display: "grid", placeItems: "center", fontWeight: 700, flex: "none", opacity: u.aktif ? 1 : 0.5 }}>
              {basHarf(u.ad)}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="kb-ekip-kisi-ad" style={{ fontSize: 16, fontWeight: 600 }}>{u.ad}{u.ben ? " (sen)" : ""}{u.kurucu ? " · kurucu" : ""}</span>
              <span style={{ fontSize: 14, color: R.gri, overflowWrap: "anywhere" }}>{u.kullaniciAdi ? `@${u.kullaniciAdi} · ` : ""}{u.eposta} · {zamanMetni(u.sonGorulme)}</span>
            </span>
          </button>
          <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            {u.mfa && <Cip metin="2 adım" />}
            {!u.aktif && <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "#FBE6E7", color: R.kirmizi, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>Askıda</span>}
            {u.roller.map((r) => <Cip key={r.kod} metin={r.ad} koyu={r.kod === "sahip"} />)}
          </span>
          {u.yonetilebilir && (
            <span className="kb-ekip-hizli" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" style={simgeDugme(u.aktif ? "tehlike" : "ikincil")} aria-label={u.aktif ? "Askıya al" : "Yeniden aç"} title={u.aktif ? "Askıya al" : "Yeniden aç"} disabled={!!mesgul}
                onClick={() => onay(u.aktif ? `${u.ad} askıya alınsın mı?` : `${u.ad} yeniden açılsın mı?`,
                  u.aktif ? "Girişi hemen kapanır; rolleri ve içeriği kalır." : "Yeniden giriş yapabilir.",
                  u.aktif ? "Askıya al" : "Yeniden aç",
                  () => void cagir("admin_set_active", { p_user_id: u.id, p_active: !u.aktif }, [u.aktif ? "Hesap askıya alındı" : "Hesap yeniden açıldı"], "aktif:" + u.id),
                  u.aktif ? "danger" : "neutral")}>
                <SimgeCiz yol={u.aktif ? "M9 5v14M15 5v14" : "M7 4l12 8-12 8z"} />
              </button>
              <button type="button" style={simgeDugme("tehlike")} aria-label="Ekipten çıkar" title="Ekipten çıkar" disabled={!!mesgul}
                onClick={() => onay(`${u.ad} ekipten çıkarılsın mı?`, "Panel rolleri kalkar; haberleri ve yorumları kalır.",
                  "Ekipten çıkar", () => void cagir("admin_kullanici_rolleri_yaz", { p_kullanici: u.id, p_roller: [] }, ["Ekipten çıkarıldı"], "cikar:" + u.id), "danger")}>
                <SimgeCiz yol="M15 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM3 21a8 8 0 0 1 13-6.2M16 19h6" />
              </button>
            </span>
          )}
          <span aria-hidden className="kb-ekip-ok" style={{ flex: "none", color: R.soluk, display: "grid", placeItems: "center", width: 24 }}>
            <SimgeCiz yol="M9 6l6 6-6 6" />
          </span>
        </div>
      ))}
    </section>
  );
}

/* ── Roller ve izinler (57: sade, ferah) ───────────────────────────────── */
/*
 * Geniş ekranda iki sütun: solda roller (kişi sayısıyla), sağda seçili rol — başlık, iki adımlı doğrulama (iki seçenekli
 * düğme), izinler grup grup ayrı kartlarda (satırlar ince çizgiyle ayrık; her iznin yanında Yok / Yalnız kendi / Tümü).
 * Değişince altta kayıt çubuğu. Yeni rol pencerede. Dar ekranda roller üstte yana kayan seçim.
 */
function RollerVeIzinler({ ozet, mesgul, cagir, onay }: { ozet: RollerOzeti; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  const [secili, setSecili] = React.useState<string>(ozet.roller[0]?.kod ?? "");
  const [yeniAcik, setYeniAcik] = React.useState(false);
  const rol = ozet.roller.find((r) => r.kod === secili) ?? ozet.roller[0];
  return (
    <div className="kb-roller" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {!ozet.rolYonetebilir && <Uyari ton="bilgi">Rolleri ve izinlerini yalnız sahip değiştirebilir.</Uyari>}
      <div className="kb-roller-izgara">
        <nav aria-label="Roller" className="kb-roller-liste" style={{ ...kart, padding: 8, animation: "none" }}>
          <div role="listbox" aria-label="Roller" className="kb-roller-secim">
            {ozet.roller.map((r) => {
              const on = r.kod === rol?.kod;
              return (
                <button key={r.kod} type="button" role="option" aria-selected={on} onClick={() => setSecili(r.kod)} className="kb-rol-satir"
                  style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 56, padding: "10px 14px", borderRadius: 16, border: "none",
                    cursor: "pointer", textAlign: "left", fontFamily: "inherit", background: on ? "var(--kb-yumusak, #E2F6D5)" : "transparent", color: R.koyu }}>
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#0E0F0C" }}>{r.ad}</span>
                    <span style={{ fontSize: 13, color: R.soluk }}>{r.kisi} kişi{r.sistem ? "" : " · özel rol"}</span>
                  </span>
                  <span aria-hidden style={{ color: on ? R.koyu : "#B8BBB4", display: "grid", placeItems: "center" }}><SimgeCiz yol="M9 6l6 6-6 6" /></span>
                </button>
              );
            })}
          </div>
          {ozet.rolYonetebilir && (
            <button type="button" onClick={() => setYeniAcik(true)} disabled={!!mesgul}
              style={{ ...dugme("ikincil"), width: "100%", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <SimgeCiz yol="M12 5v14M5 12h14" />Yeni rol
            </button>
          )}
        </nav>
        {rol && <RolDuzenleyici key={rol.kod} rol={rol} ozet={ozet} mesgul={mesgul} cagir={cagir} onay={onay} />}
      </div>
      {yeniAcik && (
        <YeniRolPenceresi roller={ozet.roller} mesgul={mesgul} kapat={() => setYeniAcik(false)}
          ekle={async (ad, aciklama, kod) => {
            if (await cagir("admin_rol_kaydet", { p: { kod, ad, aciklama, izinler: {} } }, [`${ad} eklendi`, "İzinlerini seç ve kaydet."])) {
              setSecili(kod); setYeniAcik(false);
            }
          }} />
      )}
    </div>
  );
}

function YeniRolPenceresi({ roller, mesgul, kapat, ekle }: {
  roller: RolTanimi[]; mesgul: string | null; kapat: () => void; ekle: (ad: string, aciklama: string, kod: string) => Promise<void>;
}) {
  const [ad, setAd] = React.useState("");
  const [aciklama, setAciklama] = React.useState("");
  const kod = rolKoduOner(ad);
  const var_ = !!kod && roller.some((r) => r.kod === kod);
  const hataM = ad.trim() && !kod ? "Ad en az iki harf olmalı." : var_ ? "Bu adla bir rol var." : null;
  return (
    <Pencere baslik="Yeni rol" kapat={kapat}
      birincil={{ metin: "Rolü ekle", tikla: () => void ekle(ad.trim(), aciklama.trim(), kod), kapali: !kod || var_, mesgul: !!mesgul }}
      ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Rolün adı</span>
          <input style={{ ...girdi, height: 52, fontSize: 16 }} placeholder="ör. Muhabir" value={ad} maxLength={60} autoFocus
            onChange={(e) => setAd(e.target.value)} aria-invalid={!!hataM} />
          {hataM ? <span role="alert" style={{ fontSize: 13, color: R.kirmizi }}>{hataM}</span> : null}
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Kısa açıklama <span style={{ fontWeight: 400, color: R.soluk }}>· isteğe bağlı</span></span>
          <input style={{ ...girdi, height: 52, fontSize: 16 }} placeholder="Bu rol ne yapar?" value={aciklama} maxLength={300}
            onChange={(e) => setAciklama(e.target.value)} />
        </label>
      </div>
    </Pencere>
  );
}

/** İki ya da üç seçenekli düğme grubu (Wise): seçili olan beyaz zeminde */
function Secenekler<T extends string | null>({ ad, secenekler, deger, sec, kilitli }: {
  ad: string; secenekler: ReadonlyArray<readonly [T, string]>; deger: T; sec: (v: T) => void; kilitli: boolean;
}) {
  return (
    <span role="radiogroup" aria-label={ad} className="kb-secenekler" style={{ display: "inline-flex", gap: 2, padding: 4, borderRadius: 999, background: "var(--kb-notr, #EDF0EA)", flex: "none" }}>
      {secenekler.map(([d, etiket]) => {
        const on = deger === d;
        return (
          <button key={etiket} type="button" role="radio" aria-checked={on} disabled={kilitli} onClick={() => sec(d)}
            style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", fontSize: 13.5, fontWeight: 600, fontFamily: "inherit", whiteSpace: "nowrap",
              cursor: kilitli ? "default" : "pointer", background: on ? (d ? R.koyu : "#fff") : "transparent", color: on && d ? R.acik : R.koyu,
              boxShadow: on && !d ? "0 1px 4px rgba(14,15,12,.08)" : "none", opacity: kilitli && !on ? 0.45 : 1, transition: "background-color .15s ease" }}>
            {etiket}
          </button>
        );
      })}
    </span>
  );
}

function RolDuzenleyici({ rol, ozet, mesgul, cagir, onay }: { rol: RolTanimi; ozet: RollerOzeti; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  const [izinler, setIzinler] = React.useState<Record<string, Kapsam>>(rol.izinler);
  const [ikiAdim, setIkiAdim] = React.useState<IkiAdim>(ikiAdimGorunen(rol.ikiAdim));
  const duzenlenebilir = rol.duzenlenebilir;
  const ikiAdimDegisir = ozet.rolYonetebilir && !ozet.ikiAdimGenel;
  const izinDegisti = !izinlerEsit(izinler, rol.izinler);
  const degisti = izinDegisti || ikiAdim !== ikiAdimGorunen(rol.ikiAdim);
  const kaydet = () => void cagir("admin_rol_kaydet",
    { p: { kod: rol.kod, iki_adim: ikiAdim, ...(izinDegisti ? { izinler } : {}) } },
    [`${rol.ad} kaydedildi`, rol.kisi ? `${rol.kisi} kişinin izinleri hemen değişti.` : undefined]);
  const silinebilir = !rol.sistem && duzenlenebilir;
  return (
    <section aria-label={`${rol.ad} rolü`} style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
      <div style={{ ...kart, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18, animation: "none" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flex: "1 1 240px" }}>
            <span style={{ fontFamily: "Wise, Inter, sans-serif", fontSize: 30, lineHeight: 1, letterSpacing: "-0.01em" }}>{rol.ad}</span>
            {rol.aciklama && <span style={{ fontSize: 15, lineHeight: 1.45, color: R.gri }}>{rol.aciklama}</span>}
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
              <Cip metin={`${rol.kisi} kişi`} />
              {rol.bekleyenDavet ? <Cip metin={`${rol.bekleyenDavet} bekleyen davet`} /> : null}
              {!rol.sistem ? <Cip metin="Özel rol" /> : null}
            </span>
          </div>
          {silinebilir && (
            <button type="button" style={{ ...dugme("tehlike", true), flex: "none" }} disabled={!!mesgul || rol.kisi > 0 || rol.bekleyenDavet > 0}
              title={rol.kisi || rol.bekleyenDavet ? "Önce bu roldeki kişileri ve bekleyen davetleri başka role al" : undefined}
              onClick={() => onay(`${rol.ad} silinsin mi?`, "Rol ve izinleri kalkar.", "Rolü sil", () => void cagir("admin_rol_sil", { p_kod: rol.kod }, [`${rol.ad} silindi`]), "danger")}>
              Rolü sil
            </button>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "space-between", paddingTop: 16, borderTop: `1px solid ${R.cizgi}` }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 220px" }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>İki adımlı doğrulama</span>
            <span style={{ fontSize: 13.5, color: R.soluk }}>
              {ozet.ikiAdimGenel ? "Ayarlar › Güvenlik: bütün ekipte zorunlu." : "Bu roldekiler panele girerken."}
            </span>
          </span>
          <Secenekler ad="İki adımlı doğrulama" secenekler={IKI_ADIM_SECENEK.map((k) => [k, IKI_ADIM_ADI[k]] as const)}
            deger={ozet.ikiAdimGenel ? "zorunlu" : ikiAdim} sec={(v) => v && setIkiAdim(v)} kilitli={!ikiAdimDegisir} />
        </div>
      </div>
      {rol.kod === "sahip" && <Uyari ton="bilgi">Sahip her izne sahiptir; izinleri değişmez.</Uyari>}
      {izinGruplari(ozet.izinler).map((g) => (
        <section key={g.grup} aria-label={g.grup} style={{ ...kart, padding: "8px 24px", animation: "none" }}>
          <h3 style={{ margin: 0, padding: "16px 0 8px", fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>{g.grup}</h3>
          {g.izinler.map((i) => {
            const k = izinler[i.kod] ?? null;
            const kilitli = !duzenlenebilir || i.yalnizSahip;
            const secenekler: ReadonlyArray<readonly [Kapsam | null, string]> = i.kapsamli
              ? [[null, "Yok"], ["kendi", "Yalnız kendi"], ["hepsi", "Tümü"]] : [[null, "Yok"], ["hepsi", "Var"]];
            return (
              <div key={i.kod} className="kb-izin-satir" style={{ display: "flex", gap: 16, alignItems: "center", padding: "16px 0", borderTop: `1px solid ${R.cizgi}`, flexWrap: "wrap" }}>
                <span style={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{i.ad}{i.yalnizSahip ? <span style={{ fontWeight: 400, color: R.soluk }}> · yalnız sahip</span> : null}</span>
                  <span style={{ fontSize: 13.5, lineHeight: 1.45, color: R.gri }}>{i.aciklama}</span>
                </span>
                <Secenekler ad={i.ad} secenekler={secenekler} deger={k} sec={(d) => setIzinler(izinDegis(izinler, i.kod, d))} kilitli={kilitli} />
              </div>
            );
          })}
          <div style={{ height: 8 }} />
        </section>
      ))}
      {(duzenlenebilir || ikiAdimDegisir) && degisti && (
        <div role="region" aria-label="Kaydedilmemiş değişiklikler" className="kb-rol-kayit"
          style={{ position: "sticky", bottom: 16, zIndex: 5, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 12px 12px 20px",
            borderRadius: 999, background: R.koyu, color: "#fff", boxShadow: "0 10px 30px rgba(14,15,12,.18)" }}>
          <span style={{ flex: 1, minWidth: 160, fontSize: 14.5, fontWeight: 600 }}>{rol.ad} · kaydedilmemiş değişiklik</span>
          <button type="button" style={{ ...dugme("ikincil"), background: "rgba(255,255,255,.14)", color: "#fff" }}
            onClick={() => { setIzinler(rol.izinler); setIkiAdim(ikiAdimGorunen(rol.ikiAdim)); }}>Vazgeç</button>
          <button type="button" style={dugme("ana")} disabled={!!mesgul} onClick={kaydet}>Değişiklikleri kaydet</button>
        </div>
      )}
    </section>
  );
}

/* ── Bekleyen davetler ─────────────────────────────────────────────── */
function DavetListesi({ davetler, mesgul, cagir, onay }: { davetler: Davet[]; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  if (!davetler.length) return <div style={kart}><Bos baslik="Bekleyen davet yok" /></div>;
  return (
    <section style={kart} aria-label="Bekleyen davetler">
      {davetler.map((d) => {
        const doldu = d.durum === "suresi_doldu";
        const postaHata = d.posta?.durum === "failed" ? d.posta.hata ?? "gönderilemedi" : null;
        return (
          <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 16, flexWrap: "wrap" }}>
            {d.kisi ? <KisiAvatari ad={d.kisi.ad} avatarKey={d.kisi.avatarKey} avatarTam={d.kisi.avatarUrl} boyut={40} /> : (
              <span aria-hidden style={{ width: 40, height: 40, borderRadius: 999, background: "#FFF1D1", color: R.sari, display: "grid", placeItems: "center", fontWeight: 700, flex: "none" }}>
                {(d.eposta[0] ?? "?").toLocaleUpperCase("tr")}
              </span>
            )}
            <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>
                {d.kisi ? `${d.kisi.ad}${d.kisi.kullaniciAdi ? ` (@${d.kisi.kullaniciAdi})` : ""}` : d.eposta} · {d.rolAdi}
                {d.mevcut ? <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: "#EDF0EA", color: "#163300" }}>Kayıtlı hesaba istek</span> : null}
              </span>
              {d.izinler.length ? <span style={{ fontSize: 13, color: R.gri }}>İzinler: {d.izinler.join(", ")}</span> : null}
              <span style={{ fontSize: 13, color: postaHata || doldu ? R.kirmizi : R.gri }}>
                {doldu ? "Süresi doldu" : d.sonGecerlilik ? `Son gün: ${new Date(d.sonGecerlilik).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}` : ""}
                {d.davetEden ? ` · Davet eden: ${d.davetEden}` : ""}
                {postaHata ? ` · E-posta gitmedi: ${postaHata}` : d.posta?.durum === "sent" ? " · E-posta gönderildi" : d.posta ? " · E-posta sırada" : ""}
              </span>
            </div>
            <button type="button" style={dugme("ikincil", true)} disabled={!!mesgul}
              onClick={() => void cagir("admin_davet_yeniden", { p_id: d.id, p_taban: window.location.origin }, ["Davet yeniden gönderildi"], "yeniden:" + d.id)}>
              Yeniden gönder
            </button>
            <button type="button" style={dugme("tehlike", true)} disabled={!!mesgul}
              onClick={() => onay("Davet iptal edilsin mi?", `${d.kisi ? d.kisi.ad : d.eposta} için gönderilen bağlantı artık çalışmaz.`, "İptal et",
                () => void cagir("admin_davet_iptal", { p_id: d.id }, ["Davet iptal edildi"], "iptal:" + d.id), "danger")}>
              İptal et
            </button>
          </div>
        );
      })}
    </section>
  );
}

