"use client";
/**
 * 61 — KUTUYA BAĞLI KİŞİLER: bir posta kutusunu sahibinin yanında başka ekip üyeleri de kullanır.
 *
 * Pencere kutunun sahibini ve bağlı kişileri gösterir; her kişide erişim: "Tam erişim" (okur, yazar, gönderir,
 * taşır, siler) ya da "Yalnız okuma". Ekip üyesi aranıp eklenir, erişimi değiştirilir, kaldırılır. Yetki sunucuda
 * (admin_posta_erisim_yaz / _kaldir: posta.yonet; kurucunun kutusunu yalnız kurucu paylaşır) ve köprüde her
 * istekte denetlenir: kaldırılan kişinin açık oturumu hemen düşer. Parola yok — kutu panelin Mail sayfasından açılır.
 *
 * KisiErisimleri: kişi sayfasında o kişinin bağlı olduğu kutular (kaldır, kutuya bağla).
 */
import React from "react";

import { AdimBasligi, AdimliPencere, Pencere } from "@/components/admin/ortak/AdimliPencere";

export interface ErisimKisi { id: string; ad: string; rol: string; eposta?: string | null }
type Yetki = "tam" | "okuma";
interface Satir { id: string; ad: string; avatar: string | null; rol: string; etkin: boolean; yetki: Yetki; eklendi: string | null }
interface Liste { adres: string; tur: string; kilitli: boolean; sahip: { id: string; ad: string; avatar: string | null } | null; erisimler: Satir[] }

/** Panelin Supabase istemcisi ve tost (posta ve kişi sayfalarının api'si bu imzaya uyar) */
export interface ErisimApi {
  sb: () => { rpc: (ad: string, arg?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null }> } | null;
  toast: (tur: "success" | "error" | "info", baslik: string, metin?: string) => void;
}

const RENK = {
  ana: "var(--kb-ana, #163300)", vurgu: "var(--kb-vurgu, #9FE870)", yazi: "#0E0F0C", gri: "#454745", soluk: "#6A6C6A",
  zemin: "var(--kb-notr-acik, #F6F7F4)", kul: "var(--kb-notr, #EDF0EA)", cizgi: "#E8EAE5", kirmizi: "#A11F26", kirmiziZemin: "#FBE6E7",
};
const ROL: Record<string, string> = { admin: "Yönetici", editor: "Editör", author: "Yazar", reklam: "Reklam hesabı" };
export const YETKI_ETIKETI: Record<Yetki, string> = { tam: "Tam erişim", okuma: "Yalnız okuma" };

function hataMetni(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && typeof (e as { message?: unknown }).message === "string") return (e as { message: string }).message;
  return "İşlem tamamlanamadı";
}

async function rpc<T>(api: ErisimApi, ad: string, arg: Record<string, unknown>): Promise<T> {
  const sb = api.sb();
  if (!sb) throw new Error("Oturum yok; sayfayı yenileyip yeniden dene.");
  const { data, error } = await sb.rpc(ad, arg);
  if (error) throw new Error(error.message || "İşlem tamamlanamadı");
  return data as T;
}

function listeOku(v: unknown): Liste | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const sahip = o.sahip && typeof o.sahip === "object" ? o.sahip as Record<string, unknown> : null;
  const satirlar = Array.isArray(o.erisimler) ? (o.erisimler as Array<Record<string, unknown>>) : [];
  return {
    adres: String(o.adres ?? ""), tur: String(o.tur ?? "kisi"), kilitli: o.kilitli === true,
    sahip: sahip && typeof sahip.id === "string" ? { id: sahip.id, ad: String(sahip.ad ?? "Kullanıcı"), avatar: typeof sahip.avatar === "string" ? sahip.avatar : null } : null,
    erisimler: satirlar.filter((x) => typeof x.id === "string").map((x) => ({
      id: x.id as string, ad: String(x.ad ?? "Kullanıcı"), avatar: typeof x.avatar === "string" ? x.avatar : null, rol: String(x.rol ?? ""),
      etkin: x.etkin !== false, yetki: x.yetki === "okuma" ? "okuma" : "tam", eklendi: typeof x.eklendi === "string" ? x.eklendi : null,
    })),
  };
}

const basHarf = (s: string) => (s.trim()[0] ?? "?").toLocaleUpperCase("tr");

function Avatar({ ad }: { ad: string }) {
  return (
    <span aria-hidden style={{ width: 40, height: 40, borderRadius: 999, flex: "none", display: "grid", placeItems: "center",
      background: RENK.ana, color: RENK.vurgu, fontWeight: 800, fontSize: 15 }}>{basHarf(ad)}</span>
  );
}

/** İki seçenekli erişim düğmesi (Wise segment) */
export function YetkiSecici({ deger, degis, kapali, etiket }: { deger: Yetki; degis: (y: Yetki) => void; kapali?: boolean; etiket: string }) {
  return (
    <span role="radiogroup" aria-label={etiket} style={{ display: "inline-flex", padding: 3, borderRadius: 999, background: RENK.kul, flex: "none" }}>
      {(["tam", "okuma"] as const).map((y) => {
        const on = deger === y;
        return (
          <button key={y} type="button" role="radio" aria-checked={on} disabled={kapali} onClick={() => { if (!on) degis(y); }}
            style={{ height: 32, padding: "0 12px", borderRadius: 999, border: "none", fontFamily: "inherit", fontSize: 13, fontWeight: 600,
              cursor: kapali ? "default" : "pointer", background: on ? RENK.ana : "transparent", color: on ? "#fff" : RENK.ana,
              transition: "background-color .15s ease, color .15s ease", whiteSpace: "nowrap" }}>
            {YETKI_ETIKETI[y]}
          </button>
        );
      })}
    </span>
  );
}

export function ErisimPenceresi({ api, adres, personel, kapat, degisti }: {
  api: ErisimApi;
  adres: string;
  /** seçilebilecek ekip (admin_posta_durum.personel) */
  personel: readonly ErisimKisi[];
  kapat: () => void;
  /** liste değişince (sayılar, kutu listesi tazelensin) */
  degisti?: () => void;
}) {
  const [l, setL] = React.useState<Liste | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const [ara, setAra] = React.useState("");
  const [yeniYetki, setYeniYetki] = React.useState<Yetki>("tam");

  const yukle = React.useCallback(async () => {
    try {
      setL(listeOku(await rpc<unknown>(api, "admin_posta_erisimler", { p_adres: adres })));
      setHata(null);
    } catch (e) {
      setHata(hataMetni(e));
    }
  }, [api, adres]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  const is = async (anahtar: string, f: () => Promise<unknown>, basari: string, metin?: string) => {
    if (mesgul) return;
    setMesgul(anahtar); setHata(null);
    try {
      setL(listeOku(await f()));
      api.toast("success", basari, metin);
      degisti?.();
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      setMesgul(null);
    }
  };

  const bagli = new Set([...(l?.erisimler ?? []).map((x) => x.id), ...(l?.sahip ? [l.sahip.id] : [])]);
  const q = ara.trim().toLocaleLowerCase("tr");
  const adaylar = personel.filter((p) => !bagli.has(p.id)
    && (!q || `${p.ad} ${p.eposta ?? ""}`.toLocaleLowerCase("tr").includes(q))).slice(0, 8);
  const kilitli = !!l?.kilitli;

  return (
    <Pencere etiket="Bağlı kişiler" baslik="Kutuyu kullananlar" kapat={mesgul ? () => undefined : kapat}
      altBaslik={<span translate="no">{adres}</span>}
      birincil={{ metin: "Tamam", tikla: kapat, kapali: !!mesgul }}>
      {!l && !hata ? <div aria-busy="true" style={{ height: 120, borderRadius: 16, background: RENK.zemin }} /> : null}
      {l ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {l.sahip ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 4px" }}>
              <Avatar ad={l.sahip.ad} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.sahip.ad}</span>
                <span style={{ fontSize: 13, color: RENK.soluk }}>Kutunun sahibi</span>
              </span>
            </div>
          ) : (
            <p style={{ margin: "4px 4px 8px", fontSize: 14, color: RENK.soluk }}>
              {l.tur === "grup" ? "Ortak kutu: sahibi yok." : "Kutunun sahibi yok."}
            </p>
          )}
          {l.erisimler.map((x) => (
            <div key={x.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 4px", borderTop: `1px solid ${RENK.cizgi}`, flexWrap: "wrap" }}>
              <Avatar ad={x.ad} />
              <span style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.ad}</span>
                <span style={{ fontSize: 13, color: RENK.soluk }}>{ROL[x.rol] ?? "Ekip"}{x.etkin ? "" : " · hesap kapalı"}</span>
              </span>
              <YetkiSecici deger={x.yetki} kapali={kilitli || !!mesgul} etiket={`${x.ad} için erişim`}
                degis={(y) => void is(`y:${x.id}`, () => rpc(api, "admin_posta_erisim_yaz", { p_adres: adres, p_kullanici: x.id, p_yetki: y }),
                  "Erişim değişti", `${x.ad}: ${YETKI_ETIKETI[y]}`)} />
              {!kilitli ? (
                <button type="button" disabled={!!mesgul} aria-label={`${x.ad} kutudan kaldır`}
                  onClick={() => void is(`k:${x.id}`, () => rpc(api, "admin_posta_erisim_kaldir", { p_adres: adres, p_kullanici: x.id }),
                    "Erişim kaldırıldı", x.ad)}
                  style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kirmiziZemin, color: RENK.kirmizi,
                    fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: mesgul ? "default" : "pointer" }}>
                  {mesgul === `k:${x.id}` ? "Kaldırılıyor…" : "Kaldır"}
                </button>
              ) : null}
            </div>
          ))}
          {!l.erisimler.length ? (
            <p style={{ margin: "8px 4px", fontSize: 14, color: RENK.soluk }}>Henüz kimse bağlı değil.</p>
          ) : null}
        </div>
      ) : null}
      {kilitli ? (
        <p role="note" style={{ margin: 0, padding: "12px 14px", borderRadius: 16, background: RENK.zemin, fontSize: 14, color: RENK.gri }}>
          Kurucunun kutusunu yalnız kurucu paylaşır.
        </p>
      ) : l ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: 20, background: RENK.zemin }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Kişi ekle</span>
            <YetkiSecici deger={yeniYetki} degis={setYeniYetki} kapali={!!mesgul} etiket="Eklenecek kişinin erişimi" />
          </div>
          <input value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Ad ya da e-posta ile ara" aria-label="Ekip üyesi ara"
            className="kb-girdi" style={{ width: "100%", boxSizing: "border-box", height: 48, padding: "0 16px", borderRadius: 12, border: "1px solid #C9CCC5",
              fontSize: 16, fontFamily: "inherit", background: "#fff", color: RENK.yazi, outline: "none" }} />
          <div role="list" aria-label="Eklenebilecek kişiler" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {adaylar.map((p) => (
              <button key={p.id} type="button" role="listitem" disabled={!!mesgul}
                onClick={() => void is(`e:${p.id}`, () => rpc(api, "admin_posta_erisim_yaz", { p_adres: adres, p_kullanici: p.id, p_yetki: yeniYetki }),
                  "Kişi bağlandı", `${p.ad}: ${YETKI_ETIKETI[yeniYetki]}`)}
                className="kb-erisim-aday"
                style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "8px 10px", borderRadius: 14, border: "none",
                  background: "transparent", textAlign: "left", fontFamily: "inherit", color: RENK.yazi, cursor: mesgul ? "default" : "pointer" }}>
                <Avatar ad={p.ad} />
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.ad}</span>
                  <span style={{ fontSize: 13, color: RENK.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {ROL[p.rol] ?? "Ekip"}{p.eposta ? ` · ${p.eposta}` : ""}
                  </span>
                </span>
                <span aria-hidden style={{ fontSize: 13, fontWeight: 700, color: RENK.ana }}>{mesgul === `e:${p.id}` ? "Ekleniyor…" : "Ekle"}</span>
              </button>
            ))}
            {!adaylar.length ? <span style={{ fontSize: 14, color: RENK.soluk, padding: "6px 4px" }}>{q ? "Bu aramaya uyan ekip üyesi yok." : "Eklenecek ekip üyesi kalmadı."}</span> : null}
          </div>
        </div>
      ) : null}
      {hata ? <p role="alert" style={{ margin: 0, fontSize: 14, color: RENK.kirmizi, lineHeight: 1.45 }}>{hata}</p> : null}
    </Pencere>
  );
}

/* ── kişi sayfası: kişinin bağlı olduğu kutular ── */
interface Uyelik { adres: string; tur: string; gorunenAd: string | null; yetki: Yetki; kilitli: boolean }

function uyelikOku(v: unknown): Uyelik[] {
  return (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && typeof (x as Record<string, unknown>).adres === "string")
    .map((x) => ({ adres: x.adres as string, tur: String(x.tur ?? "kisi"), gorunenAd: typeof x.gorunen_ad === "string" ? x.gorunen_ad : null,
      yetki: x.yetki === "okuma" ? "okuma" as const : "tam" as const, kilitli: x.kilitli === true }));
}

export function KisiErisimleri({ api, kisiId, kisiAd, kutular }: {
  api: ErisimApi;
  kisiId: string;
  kisiAd: string;
  /** bağlanabilecek kutular (Stalwart; kişinin kendi kutusu hariç) */
  kutular: ReadonlyArray<{ adres: string; gorunenAd: string | null; kilitli: boolean }>;
}) {
  const [l, setL] = React.useState<Uyelik[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const [ekle, setEkle] = React.useState<{ adres: string; yetki: Yetki } | null>(null);

  const yukle = React.useCallback(async () => {
    try { setL(uyelikOku(await rpc<unknown>(api, "admin_kisi_posta_erisimleri", { p_kullanici: kisiId }))); setHata(null); }
    catch (e) { setHata(hataMetni(e)); }
  }, [api, kisiId]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  const is = async (anahtar: string, f: () => Promise<unknown>, basari: string, metin?: string) => {
    if (mesgul) return;
    setMesgul(anahtar); setHata(null);
    try { await f(); api.toast("success", basari, metin); await yukle(); return true; }
    catch (e) { setHata(hataMetni(e)); return false; }
    finally { setMesgul(null); }
  };

  const bagli = new Set((l ?? []).map((x) => x.adres));
  const secenek = kutular.filter((k) => !bagli.has(k.adres) && !k.kilitli);
  return (
    <section aria-label="Bağlı olduğu kutular" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ fontSize: 16 }}>Bağlı olduğu kutular</strong>
          <span style={{ fontSize: 13, color: RENK.soluk }}>{kisiAd} bu kutuları Mail sayfasında görür (parola gerekmez).</span>
        </span>
        {secenek.length ? (
          <button type="button" onClick={() => setEkle({ adres: secenek[0]!.adres, yetki: "tam" })}
            style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "none", background: RENK.kul, color: RENK.ana,
              fontFamily: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Kutuya bağla</button>
        ) : null}
      </div>
      {!l && !hata ? <div aria-busy="true" style={{ height: 56, borderRadius: 16, background: RENK.zemin }} /> : null}
      {l && !l.length ? <span style={{ fontSize: 14, color: RENK.soluk }}>Başka bir kutuya bağlı değil.</span> : null}
      {(l ?? []).map((x) => (
        <div key={x.adres} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 16, background: RENK.zemin, flexWrap: "wrap" }}>
          <span style={{ flex: "1 1 180px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span translate="no" style={{ fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.adres}</span>
            <span style={{ fontSize: 13, color: RENK.soluk }}>{x.gorunenAd ?? (x.tur === "grup" ? "Ortak kutu" : "Posta kutusu")}</span>
          </span>
          <YetkiSecici deger={x.yetki} kapali={x.kilitli || !!mesgul} etiket={`${x.adres} erişimi`}
            degis={(y) => void is(`y:${x.adres}`, () => rpc(api, "admin_posta_erisim_yaz", { p_adres: x.adres, p_kullanici: kisiId, p_yetki: y }),
              "Erişim değişti", `${x.adres}: ${YETKI_ETIKETI[y]}`)} />
          {!x.kilitli ? (
            <button type="button" disabled={!!mesgul} aria-label={`${x.adres} erişimini kaldır`}
              onClick={() => void is(`k:${x.adres}`, () => rpc(api, "admin_posta_erisim_kaldir", { p_adres: x.adres, p_kullanici: kisiId }), "Erişim kaldırıldı", x.adres)}
              style={{ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: RENK.kirmiziZemin, color: RENK.kirmizi,
                fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: mesgul ? "default" : "pointer" }}>Kaldır</button>
          ) : null}
        </div>
      ))}
      {hata ? <p role="alert" style={{ margin: 0, fontSize: 14, color: RENK.kirmizi }}>{hata}</p> : null}
      {ekle ? (
        <Pencere etiket="Kutuya bağla" baslik="Kutuya bağla" altBaslik={kisiAd}
          kapat={() => { if (!mesgul) setEkle(null); }} ikincil={{ metin: "Vazgeç", tikla: () => setEkle(null), kapali: !!mesgul }}
          birincil={{ metin: "Bağla", mesgul: mesgul === "ekle", kapali: !ekle.adres, tikla: () => void (async () => {
            const ok = await is("ekle", () => rpc(api, "admin_posta_erisim_yaz", { p_adres: ekle.adres, p_kullanici: kisiId, p_yetki: ekle.yetki }),
              "Kutuya bağlandı", ekle.adres);
            if (ok) setEkle(null);
          })() }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Kutu</span>
            <select value={ekle.adres} onChange={(e) => setEkle({ ...ekle, adres: e.target.value })} className="kb-girdi"
              style={{ width: "100%", height: 52, padding: "0 14px", borderRadius: 12, border: "1px solid #C9CCC5", fontSize: 16, fontFamily: "inherit", background: "#fff" }}>
              {secenek.map((k) => <option key={k.adres} value={k.adres}>{k.adres}{k.gorunenAd ? ` · ${k.gorunenAd}` : ""}</option>)}
            </select>
          </label>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Erişim</span>
            <YetkiSecici deger={ekle.yetki} degis={(y) => setEkle({ ...ekle, yetki: y })} etiket="Erişim" />
          </div>
        </Pencere>
      ) : null}
    </section>
  );
}

/* ── kutuyu sil (Mail › Hesaplar ve kişi sayfası) ── */
/**
 * 61: kutu doğrudan silinir — adres yazdırılmaz (56'daki hesap silme gibi): pencere neyin silineceğini söyler ve
 * "anladım" kutucuğu işaretlenmeden düğme açılmaz. Sunucu adresle onayı yine ister (istemci adresi kendisi yollar);
 * korunan hesap (sistem göndereni, sunucu yöneticisi) hiç silinmez.
 */
/** 68: kutu silmenin sonucu (pencerenin ikinci adımı gösterir) */
export type KutuSilSonucu = { durum: "silindi" | "sirada" } | { durum: "hata"; ileti: string };

/**
 * 68: iki adımlı silme (onboarding gibi kayarak): 1) kutu ve "geri alınamaz" — "Kutuyu sil"; 2) siliniyor → sonuç
 * (silindi / bot açılınca silinecek / hata: yeniden dene). Madde listesi ve onay kutusu yok.
 */
export function KutuSilPenceresi({ adres, ortak, kapat, sil }: {
  adres: string;
  /** ortak kutu (grup) mu */
  ortak: boolean;
  kapat: () => void;
  /** komutu yaz ve bekle */
  sil: () => Promise<KutuSilSonucu>;
}) {
  const [adim, setAdim] = React.useState<0 | 1>(0);
  const [yon, setYon] = React.useState<1 | -1>(1);
  const [sonuc, setSonuc] = React.useState<KutuSilSonucu | null>(null);
  const mesgul = adim === 1 && sonuc === null;
  const git = async () => {
    setYon(1);
    setAdim(1);
    setSonuc(null);
    try { setSonuc(await sil()); } catch (e) { setSonuc({ durum: "hata", ileti: e instanceof Error ? e.message : "Beklenmeyen hata" }); }
  };
  const hata = sonuc?.durum === "hata" ? sonuc.ileti : null;
  return (
    <AdimliPencere etiket="Kutuyu sil" adim={adim} toplam={2} yon={yon} kapat={mesgul ? () => undefined : kapat}
      geri={adim === 1 && hata ? () => { setYon(-1); setAdim(0); setSonuc(null); } : null}
      ikincil={adim === 0 ? { metin: "Vazgeç", tikla: kapat } : null}
      birincil={adim === 0 ? { metin: "Kutuyu sil", tikla: () => void git(), tehlike: true }
        : hata ? { metin: "Yeniden dene", tikla: () => void git() }
          : { metin: "Tamam", tikla: kapat, kapali: mesgul, mesgul }}>
      {adim === 0 ? (
        <>
          <AdimBasligi baslik={ortak ? "Ortak kutu silinsin mi?" : "Posta kutusu silinsin mi?"} alt="Bu işlem geri alınamaz." />
          <div className="kb-ks-kutu">
            <span className="kb-ks-simge" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
              </svg>
            </span>
            <span className="kb-ks-metin">
              <b translate="no">{adres}</b>
              <span>{ortak ? "Ortak kutu" : "Kişisel kutu"}</span>
            </span>
          </div>
        </>
      ) : (
        <div className="kb-ks-sonuc" aria-live="polite">
          {sonuc === null ? (
            <>
              <span className="kb-ks-donen" aria-hidden />
              <AdimBasligi baslik="Kutu siliniyor" alt={<span translate="no">{adres}</span>} />
            </>
          ) : hata ? (
            <>
              <span className="kb-ks-rozet" data-tur="hata" aria-hidden>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
              </span>
              <AdimBasligi baslik="Kutu silinemedi" alt={hata} />
            </>
          ) : (
            <>
              <span className="kb-ks-rozet" aria-hidden>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <AdimBasligi baslik={sonuc.durum === "sirada" ? "Silme sırada" : "Kutu silindi"}
                alt={sonuc.durum === "sirada" ? "Bot açılınca silinir." : <span translate="no">{adres}</span>} />
            </>
          )}
        </div>
      )}
    </AdimliPencere>
  );
}
