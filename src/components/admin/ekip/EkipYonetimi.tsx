"use client";
/**
 * Kullanıcılar › Ekip (yama 315) — panele girenler, rolleri, davetler, roller ve izinler.
 *
 * Roller ve izinler veritabanında. Bir kişinin birden çok rolü olabilir; izinleri rollerinin
 * birleşimidir. Rol verip alabilmek için o rolün bütün izinlerine sahip olmak gerekir (sahibi
 * yalnız sahip verir); kural sunucuda (kb_roller_yaz), ekran yalnız yapılamayanı göstermiyor.
 * Rolleri ve izinlerini yalnız sahip düzenler (rol.yonet).
 *
 * Uçlar: admin_ekip · admin_roller · admin_davetler · admin_kullanici_rolleri_yaz ·
 * admin_rol_kaydet · admin_rol_sil · admin_davet_olustur · admin_davet_kurumsal ·
 * admin_davet_yeniden · admin_davet_iptal · admin_set_active.
 */
import React from "react";

import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { apiOku, Iskelet, Bos } from "@/components/admin/bildirim/ortak";
import {
  davetlerOku, ekipOku, guvenlikUyarilari, IKI_ADIM_ADI, IKI_ADIM_SECENEK, ikiAdimGorunen, izinDegis, izinGruplari, izinlerEsit, rolKoduOner,
  rolKumesiDegisti, rollerOku,
  type Davet, type EkipUyesi, type IkiAdim, type RolTanimi, type RollerOzeti,
} from "@/lib/ekip";
import type { Kapsam } from "@/lib/yetki";
import DavetAkisi from "./DavetAkisi";

type Ton = "danger" | "neutral";
type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: Ton) => void;

function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}

const hata = (e: unknown): string =>
  hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

const R = { koyu: "#163300", acik: "#9FE870", gri: "#454745", soluk: "#6A6C6A", zemin: "#F6F7F4", cizgi: "#E8EAE5", kirmizi: "#A11F26", sari: "#6B4500" };

const dugme = (tur: "ana" | "ikincil" | "tehlike" = "ikincil", kucuk = false): React.CSSProperties => ({
  height: kucuk ? 36 : 42, padding: kucuk ? "0 14px" : "0 18px", borderRadius: 999, border: "none", cursor: "pointer",
  whiteSpace: "nowrap", fontSize: kucuk ? 13 : 14, fontWeight: 600,
  background: tur === "ana" ? R.acik : tur === "tehlike" ? "#FBE6E7" : "#EDF0EA",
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

function Uyari({ ton = "uyari", children }: { ton?: "uyari" | "hata" | "bilgi"; children: React.ReactNode }) {
  const renk = ton === "hata" ? ["#FBE6E7", R.kirmizi] : ton === "bilgi" ? ["#E2F6D5", R.koyu] : ["#FFF1D1", R.sari];
  return <div role={ton === "hata" ? "alert" : "status"} style={{ padding: "12px 16px", borderRadius: 16, background: renk[0], color: renk[1], fontSize: 14, lineHeight: 1.45 }}>{children}</div>;
}

function Cip({ metin, koyu = false }: { metin: string; koyu?: boolean }) {
  return (
    <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: koyu ? R.koyu : "#EDF0EA", color: koyu ? R.acik : R.koyu, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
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
  const uyarilar = roller ? guvenlikUyarilari(roller) : [];
  const davetKapat = () => { setDavetAcik(false); if (props.davet === true) api.go("team"); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 24px", borderRadius: 24, background: R.koyu, color: "#fff", flexWrap: "wrap" }}>
        <span style={{ flex: 1, minWidth: 220, fontFamily: "Wise,Inter,sans-serif", fontSize: 30, lineHeight: 1, color: R.acik }}>Ekibe yeni birini kat</span>
        <button type="button" onClick={() => setDavetAcik(true)} style={{ ...dugme("ana"), height: 48 }}>Davet gönder</button>
      </section>

      {uyarilar.map((u) => (
        <Uyari key={u.kod + (u.rol ?? "")}>
          <span style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
            <span>{u.metin}</span>
            {u.kod === "iki_adim" && u.rol && roller?.rolYonetebilir && (
              <button type="button" style={dugme("ikincil", true)} disabled={!!mesgul}
                onClick={() => void cagir("admin_rol_kaydet", { p: { kod: u.rol, iki_adim: "zorunlu" } }, ["İki adım zorunlu", "Kurmamış kişi bir sonraki girişinde kurar."])}>
                Zorunlu yap
              </button>
            )}
          </span>
        </Uyari>
      ))}

      {/* dar ekranda alt satıra kaymaz, yana kayar (30v) */}
      <div role="tablist" aria-label="Ekip bölümleri" style={{ display: "flex", gap: 2, padding: 4, borderRadius: 999, background: "#EDF0EA", alignSelf: "flex-start",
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

      {sekme === "ekip" && <EkipListesi ekip={veri.ekip} roller={roller} mesgul={mesgul} cagir={cagir} onay={onay} />}
      {sekme === "roller" && roller && <RollerVeIzinler ozet={roller} mesgul={mesgul} cagir={cagir} onay={onay} />}
      {sekme === "davetler" && <DavetListesi davetler={veri.davetler} mesgul={mesgul} cagir={cagir} onay={onay} />}

      {davetAcik && roller && <DavetAkisi api={api} roller={roller.roller} kapat={davetKapat} bitti={() => { void yukle(); setSekme("davetler"); }} />}
    </div>
  );
}

type Cagir = (ad: string, args: Record<string, unknown>, basari: [string, string?], anahtar?: string) => Promise<boolean>;

/* ── Ekip ───────────────────────────────────────────────────────────── */
function EkipListesi({ ekip, roller, mesgul, cagir, onay }: { ekip: EkipUyesi[]; roller: RollerOzeti | null; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  const [duzen, setDuzen] = React.useState<string | null>(null);
  if (!ekip.length) return <div style={kart}><Bos baslik="Ekipte kimse yok" /></div>;
  return (
    <section style={kart} aria-label="Ekip üyeleri">
      {ekip.map((u) => (
        <div key={u.id} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px", borderRadius: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span aria-hidden style={{ width: 48, height: 48, borderRadius: 999, background: u.sahip ? R.koyu : "#E2F6D5", color: u.sahip ? R.acik : R.koyu, display: "grid", placeItems: "center", fontWeight: 700, flex: "none", opacity: u.aktif ? 1 : 0.5 }}>
              {basHarf(u.ad)}
            </span>
            <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{u.ad}{u.ben ? " (sen)" : ""}{u.kurucu ? " · kurucu" : ""}</span>
              <span style={{ fontSize: 14, color: R.gri }}>{u.kullaniciAdi ? `@${u.kullaniciAdi} · ` : ""}{u.eposta} · {zamanMetni(u.sonGorulme)}</span>
            </div>
            {u.mfa && <Cip metin="2 adım" />}
            {!u.aktif && <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "#FBE6E7", color: R.kirmizi, fontSize: 13, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>Askıda</span>}
            {u.roller.map((r) => <Cip key={r.kod} metin={r.ad} koyu={r.kod === "sahip"} />)}
            {u.yonetilebilir && (
              <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" style={dugme("ikincil", true)} aria-expanded={duzen === u.id} onClick={() => setDuzen(duzen === u.id ? null : u.id)}>Rolleri düzenle</button>
                <button type="button" style={dugme(u.aktif ? "tehlike" : "ikincil", true)} disabled={!!mesgul}
                  onClick={() => onay(u.aktif ? `${u.ad} askıya alınsın mı?` : `${u.ad} yeniden açılsın mı?`,
                    u.aktif ? "Girişi hemen kapanır; rolleri ve içeriği kalır." : "Yeniden giriş yapabilir.",
                    u.aktif ? "Askıya al" : "Yeniden aç",
                    () => void cagir("admin_set_active", { p_user_id: u.id, p_active: !u.aktif }, [u.aktif ? "Hesap askıya alındı" : "Hesap yeniden açıldı"], "aktif:" + u.id),
                    u.aktif ? "danger" : "neutral")}>
                  {u.aktif ? "Askıya al" : "Yeniden aç"}
                </button>
                <button type="button" style={dugme("tehlike", true)} disabled={!!mesgul}
                  onClick={() => onay(`${u.ad} ekipten çıkarılsın mı?`, "Panel rolleri kalkar; haberleri ve yorumları kalır.",
                    "Ekipten çıkar", () => void cagir("admin_kullanici_rolleri_yaz", { p_kullanici: u.id, p_roller: [] }, ["Ekipten çıkarıldı"], "cikar:" + u.id), "danger")}>
                  Ekipten çıkar
                </button>
              </span>
            )}
          </div>
          {duzen === u.id && roller && (
            <RolSecici uye={u} roller={roller.roller} mesgul={mesgul}
              kaydet={async (liste) => { if (await cagir("admin_kullanici_rolleri_yaz", { p_kullanici: u.id, p_roller: liste }, ["Roller güncellendi", "Kişiye bildirim ve e-posta gitti."], "rol:" + u.id)) setDuzen(null); }} />
          )}
        </div>
      ))}
    </section>
  );
}

function RolSecici({ uye, roller, mesgul, kaydet }: { uye: EkipUyesi; roller: RolTanimi[]; mesgul: string | null; kaydet: (liste: string[]) => void }) {
  const ilk = React.useMemo(() => uye.roller.map((r) => r.kod), [uye.roller]);
  const [secili, setSecili] = React.useState<string[]>(ilk);
  const degisti = rolKumesiDegisti(ilk, secili);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 16, background: R.zemin }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {roller.map((r) => {
          const acik = secili.includes(r.kod);
          return (
            <label key={r.kod} style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 10px", borderRadius: 12, background: "#fff", opacity: r.atanabilir ? 1 : 0.55, cursor: r.atanabilir ? "pointer" : "not-allowed" }}>
              <input type="checkbox" checked={acik} disabled={!r.atanabilir}
                onChange={() => setSecili(acik ? secili.filter((x) => x !== r.kod) : [...secili, r.kod])}
                style={{ width: 18, height: 18, margin: 0, accentColor: R.koyu }} />
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{r.ad}{r.atanabilir ? "" : " · veremezsin"}</span>
              </span>
            </label>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" style={dugme("ana", true)} disabled={!degisti || !!mesgul} onClick={() => kaydet(secili)}>Rolleri kaydet</button>
        {!secili.length && <span style={{ fontSize: 13, color: R.kirmizi, alignSelf: "center" }}>Rol seçilmezse ekipten çıkar.</span>}
      </div>
    </div>
  );
}

/* ── Roller ve izinler ─────────────────────────────────────────────── */
function RollerVeIzinler({ ozet, mesgul, cagir, onay }: { ozet: RollerOzeti; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  const [secili, setSecili] = React.useState<string>(ozet.roller[0]?.kod ?? "");
  const [yeni, setYeni] = React.useState({ ad: "", aciklama: "" });
  const rol = ozet.roller.find((r) => r.kod === secili) ?? ozet.roller[0];
  const yeniKod = rolKoduOner(yeni.ad);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {!ozet.rolYonetebilir && (
        <Uyari ton="bilgi">Yalnız sahip değiştirebilir.</Uyari>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="listbox" aria-label="Roller">
        {ozet.roller.map((r) => (
          <button key={r.kod} type="button" role="option" aria-selected={r.kod === rol?.kod} onClick={() => setSecili(r.kod)}
            style={{ height: 40, padding: "0 16px", borderRadius: 999, border: `1px solid ${r.kod === rol?.kod ? R.koyu : R.cizgi}`, cursor: "pointer", fontSize: 14, fontWeight: 600,
                     background: r.kod === rol?.kod ? R.koyu : "#fff", color: r.kod === rol?.kod ? R.acik : R.koyu }}>
            {r.ad} · {r.kisi}
          </button>
        ))}
      </div>
      {rol && <RolDuzenleyici key={rol.kod} rol={rol} ozet={ozet} mesgul={mesgul} cagir={cagir} onay={onay} />}
      {ozet.rolYonetebilir && (
        <section style={{ ...kart, padding: 20, display: "flex", flexDirection: "column", gap: 12 }} aria-label="Yeni rol">
          <span style={{ fontSize: 16, fontWeight: 700 }}>Yeni rol</span>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input style={{ ...girdi, flex: "1 1 220px" }} placeholder="Rolün adı (ör. Muhasebe)" value={yeni.ad} maxLength={60}
              onChange={(e) => setYeni({ ...yeni, ad: e.target.value })} aria-label="Rolün adı" />
            <input style={{ ...girdi, flex: "2 1 300px" }} placeholder="Kısa açıklama (isteğe bağlı)" value={yeni.aciklama} maxLength={300}
              onChange={(e) => setYeni({ ...yeni, aciklama: e.target.value })} aria-label="Açıklama" />
            <button type="button" style={dugme("ana")} disabled={!yeniKod || !!mesgul || ozet.roller.some((r) => r.kod === yeniKod)}
              onClick={async () => {
                if (await cagir("admin_rol_kaydet", { p: { kod: yeniKod, ad: yeni.ad.trim(), aciklama: yeni.aciklama.trim(), izinler: {} } }, [`${yeni.ad.trim()} eklendi`, "İzinlerini seç ve kaydet."])) {
                  setSecili(yeniKod); setYeni({ ad: "", aciklama: "" });
                }
              }}>
              Rolü ekle
            </button>
          </div>
          {yeni.ad.trim() && !yeniKod && <span style={{ fontSize: 13, color: R.kirmizi }}>Ad en az iki harf olmalı.</span>}
          {yeniKod && ozet.roller.some((r) => r.kod === yeniKod) && <span style={{ fontSize: 13, color: R.kirmizi }}>Bu adla bir rol var.</span>}
        </section>
      )}
    </div>
  );
}

function RolDuzenleyici({ rol, ozet, mesgul, cagir, onay }: { rol: RolTanimi; ozet: RollerOzeti; mesgul: string | null; cagir: Cagir; onay: Onay }) {
  const [izinler, setIzinler] = React.useState<Record<string, Kapsam>>(rol.izinler);
  const [ikiAdim, setIkiAdim] = React.useState<IkiAdim>(ikiAdimGorunen(rol.ikiAdim));
  const duzenlenebilir = rol.duzenlenebilir;
  const ikiAdimDegisir = ozet.rolYonetebilir;
  const izinDegisti = !izinlerEsit(izinler, rol.izinler);
  const degisti = izinDegisti || ikiAdim !== ikiAdimGorunen(rol.ikiAdim);
  const kaydet = () => void cagir("admin_rol_kaydet",
    { p: { kod: rol.kod, iki_adim: ikiAdim, ...(izinDegisti ? { izinler } : {}) } },
    [`${rol.ad} kaydedildi`, rol.kisi ? `${rol.kisi} kişinin izinleri hemen değişti.` : undefined]);
  return (
    <section style={{ ...kart, padding: 20, display: "flex", flexDirection: "column", gap: 16 }} aria-label={`${rol.ad} rolü`}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 220, flex: 1 }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>{rol.ad}{rol.sistem ? "" : " · özel rol"}</span>
          {rol.aciklama && <span style={{ fontSize: 14, color: R.gri }}>{rol.aciklama}</span>}
          <span style={{ fontSize: 13, color: R.soluk }}>{rol.kisi} kişi{rol.bekleyenDavet ? ` · ${rol.bekleyenDavet} bekleyen davet` : ""}</span>
        </div>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: R.gri }}>
          İki adımlı doğrulama
          <select value={ikiAdim} disabled={!ikiAdimDegisir || ozet.ikiAdimGenel} onChange={(e) => setIkiAdim(e.target.value as IkiAdim)}
            style={{ ...girdi, width: 220, height: 40 }}>
            {IKI_ADIM_SECENEK.map((k) => <option key={k} value={k}>{IKI_ADIM_ADI[k]}</option>)}
          </select>
          {ozet.ikiAdimGenel && <span style={{ fontWeight: 400 }}>Ayarlar › Güvenlik: bütün ekipte zorunlu</span>}
        </label>
      </div>
      {rol.kod === "sahip" && <Uyari ton="bilgi">Sahip her izne sahiptir.</Uyari>}
      {izinGruplari(ozet.izinler).map((g) => (
        <div key={g.grup} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: R.soluk, textTransform: "uppercase", letterSpacing: ".04em", padding: "4px 0" }}>{g.grup}</span>
          {g.izinler.map((i) => {
            const k = izinler[i.kod];
            const kilitli = !duzenlenebilir || i.yalnizSahip;
            const secenekler: [Kapsam | null, string][] = i.kapsamli ? [[null, "Yok"], ["kendi", "Yalnız kendi"], ["hepsi", "Tümü"]] : [[null, "Yok"], ["hepsi", "Var"]];
            return (
              <div key={i.kod} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", borderRadius: 12, background: R.zemin, flexWrap: "wrap" }}>
                <span style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{i.ad}</span>
                  <span style={{ fontSize: 13, color: R.gri }}>{i.aciklama}{i.yalnizSahip ? " (yalnız sahip)" : ""}</span>
                </span>
                <span role="radiogroup" aria-label={i.ad} style={{ display: "flex", gap: 2, padding: 3, borderRadius: 999, background: "#E2E7DD" }}>
                  {secenekler.map(([d, etiket]) => {
                    const on = (k ?? null) === d;
                    return (
                      <button key={etiket} type="button" role="radio" aria-checked={on} disabled={kilitli}
                        onClick={() => setIzinler(izinDegis(izinler, i.kod, d))}
                        style={{ height: 30, padding: "0 12px", borderRadius: 999, border: "none", fontSize: 13, fontWeight: 600,
                                 cursor: kilitli ? "default" : "pointer", background: on ? (d ? R.koyu : "#fff") : "transparent",
                                 color: on && d ? R.acik : R.koyu, opacity: kilitli && !on ? 0.5 : 1 }}>
                        {etiket}
                      </button>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
      ))}
      {(duzenlenebilir || ikiAdimDegisir) && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" style={dugme("ana")} disabled={!degisti || !!mesgul} onClick={kaydet}>Değişiklikleri kaydet</button>
          {degisti && <button type="button" style={dugme()} onClick={() => { setIzinler(rol.izinler); setIkiAdim(ikiAdimGorunen(rol.ikiAdim)); }}>Vazgeç</button>}
          {!rol.sistem && duzenlenebilir && (
            <button type="button" style={dugme("tehlike")} disabled={!!mesgul || rol.kisi > 0 || rol.bekleyenDavet > 0}
              title={rol.kisi || rol.bekleyenDavet ? "Önce bu roldeki kişileri ve bekleyen davetleri başka role al" : undefined}
              onClick={() => onay(`${rol.ad} silinsin mi?`, "Rol ve izinleri kalkar.", "Rolü sil", () => void cagir("admin_rol_sil", { p_kod: rol.kod }, [`${rol.ad} silindi`]), "danger")}>
              Rolü sil
            </button>
          )}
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
            <span aria-hidden style={{ width: 40, height: 40, borderRadius: 999, background: "#FFF1D1", color: R.sari, display: "grid", placeItems: "center", fontWeight: 700, flex: "none" }}>
              {(d.eposta[0] ?? "?").toLocaleUpperCase("tr")}
            </span>
            <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{d.eposta} · {d.rolAdi}</span>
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
              onClick={() => onay("Davet iptal edilsin mi?", `${d.eposta} adresine giden bağlantı artık çalışmaz.`, "İptal et",
                () => void cagir("admin_davet_iptal", { p_id: d.id }, ["Davet iptal edildi"], "iptal:" + d.id), "danger")}>
              İptal et
            </button>
          </div>
        );
      })}
    </section>
  );
}

