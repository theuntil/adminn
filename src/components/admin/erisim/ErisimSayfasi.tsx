"use client";
/**
 * 66 — ERİŞİM (eski Engellemeler): sitenin ve uygulamanın ziyaretçileri, şu an sitede olanlar, engeller, otomatik
 * engel önerileri ve kayıt ayarları tek sayfada. 67: Bildirimler ve Yapay zekâ ile aynı düzen — üstte sayfa sekmeleri,
 * altında ortak özet kartları (bugün · platform dağılımı, şu an, hesaplı, engel), bölümler beyaz kartlarda (ortak/Bolum),
 * ayarlar iki eşit sütunda.
 *   /erisim            Ziyaretçiler (şu an sitede olan en üstte, canlı tazelenir)
 *   /erisim/engeller   IP, hesap ve e-posta engelleri (ekle, süre, kaldır)
 *   /erisim/oneriler   otomatik engelin işaretlediği adresler (engelle / yoksay)
 *   /erisim/ayarlar    ziyaret kaydı, otomatik engel, saklama süreleri (ayar yetkisi)
 *   /erisim/<cihaz>    ziyaretçinin ayrıntısı (CihazAyrintisi)
 * Uçlar: admin_erisim_ozet, admin_erisim_liste, admin_erisim_cihaz, admin_ip_oneriler, admin_ip_oneri_karar,
 * admin_ip_ayar_yaz, admin_ip_seviye_yaz, admin_erisim_ayar_yaz; engeller kabuğun yükleyicisinden (db.blocks).
 */
import React from "react";
import BosDurum from "@/components/admin/ortak/BosDurum";

import CihazAyrintisi from "./CihazAyrintisi";
import { apiOku, cagir, CihazSatiri, type ErisimApi } from "./ortak";
import { AyarKarti, AyarSatiri, Dugme, SecenekKartlari } from "@/components/admin/ayar/kit";
import { Bos, hata, IKON, IslemDugmesi, Rozet, SekmeCubugu, Simge, Uyari, Yukleniyor } from "@/components/admin/kisi/ortak";
import { Bolum } from "@/components/admin/ortak/Bolum";
import OzetKartlari, { OzetDagilim, OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import {
  CIHAZ_SURE, cihazKimligiMi, GECMIS_SURE, listeOku, OTO_SEVIYE, ozetOku, SUZGECLER, zamanMetni,
  type ErisimOzet, type ErisimSatiri, type Suzgec,
} from "@/lib/erisim";

type Sekme = "ziyaretciler" | "engeller" | "oneriler" | "ayarlar";
const SEKME_KODU = new Set<string>(["engeller", "oneriler", "ayarlar"]);
const TAZELEME_MS = 15_000;
const sayi = (n: number) => n.toLocaleString("tr-TR");
/* özet kartı simgeleri (24×24 çizgi) */
const NABIZ = "M3 12h4l3-8 4 16 3-8h4";

export default function ErisimSayfasi(props: { api?: unknown; rid?: unknown; db?: unknown }) {
  const api = apiOku(props.api);
  const rid = typeof props.rid === "string" && props.rid ? props.rid : null;
  if (!api) return null;
  if (rid && !SEKME_KODU.has(rid) && cihazKimligiMi(rid)) return <CihazAyrintisi api={api} cihaz={rid} />;
  return <AnaSayfa api={api} sekme={rid && SEKME_KODU.has(rid) ? (rid as Sekme) : "ziyaretciler"} db={props.db} />;
}

function AnaSayfa({ api, sekme, db }: { api: ErisimApi; sekme: Sekme; db: unknown }) {
  const [ozet, setOzet] = React.useState<ErisimOzet | null>(null);
  const [suzgec, setSuzgec] = React.useState<Suzgec>("hepsi");
  const istek = React.useRef(0);

  const ozetiTazele = React.useCallback(async () => {
    const n = ++istek.current;
    try {
      const o = ozetOku(await cagir(api, "admin_erisim_ozet"));
      if (n === istek.current) setOzet(o);
    } catch (e) {
      if (n === istek.current) api.toast("error", "Erişim özeti alınamadı", e as Error);
    }
  }, [api]);

  React.useEffect(() => {
    void ozetiTazele();
    const t = window.setInterval(() => { if (document.visibilityState === "visible") void ozetiTazele(); }, TAZELEME_MS);
    return () => window.clearInterval(t);
  }, [ozetiTazele]);

  const git = (k: Sekme) => api.go("blocks", k === "ziyaretciler" ? null : k);
  const suz = (s: Suzgec) => { setSuzgec(s); if (sekme !== "ziyaretciler") git("ziyaretciler"); };
  const sekmeler: Array<{ kod: Sekme; ad: string; sayi?: number | null }> = [
    { kod: "ziyaretciler", ad: "Ziyaretçiler" },
    { kod: "engeller", ad: "Engeller" },
    /* öneriye karar ayar yetkisiyle (admin_ip_oneri_karar) */
    ...(ozet?.ayar && ozet.oneri > 0 ? [{ kod: "oneriler" as Sekme, ad: "Öneriler", sayi: ozet.oneri }] : []),
    ...(ozet?.ayar ? [{ kod: "ayarlar" as Sekme, ad: "Ayarlar" }] : []),
  ];
  const gorunen = sekmeler.some((s) => s.kod === sekme) ? sekme : "ziyaretciler";

  return (
    <div className="kb-er">
      <SekmeCubugu kimlik="kb-er-sekme" etiket="Erişim bölümleri" tur="sayfa" secili={gorunen} sec={git} secenekler={sekmeler} />

      {gorunen === "ziyaretciler" || gorunen === "engeller" ? <Ozet ozet={ozet} suz={suz} engellere={() => git("engeller")} /> : null}

      <div id="kb-er-sekme-panel" role="tabpanel" aria-labelledby={`kb-er-sekme-${gorunen}`} className="kb-er-panel">
        {gorunen === "ziyaretciler" ? <Ziyaretciler api={api} ozet={ozet} suzgec={suzgec} setSuzgec={setSuzgec} ayarlaraGit={() => git("ayarlar")} /> : null}
        {gorunen === "engeller" ? <Engeller api={api} db={db} /> : null}
        {gorunen === "oneriler" ? <Oneriler api={api} tazele={ozetiTazele} /> : null}
        {gorunen === "ayarlar" && ozet?.ayar ? <Ayarlar api={api} ozet={ozet} tazele={ozetiTazele} /> : null}
      </div>
    </div>
  );
}

/* ── Özet kartları (Bildirimler › Genel bakış tasarımı); kart basılınca listeyi süzer ── */

function Ozet({ ozet, suz, engellere }: { ozet: ErisimOzet | null; suz: (s: Suzgec) => void; engellere: () => void }) {
  if (!ozet) return <OzetIskelet adet={4} />;
  const k = ozet.kaynak;
  return (
    <OzetKartlari etiket="Erişim özeti" kartlar={[
      {
        anahtar: "bugun", etiket: "Bugün", deger: sayi(ozet.bugun), vurgu: true, ikon: IKON.dunya, tikla: () => suz("hepsi"),
        ek: ozet.bugun ? (
          <OzetDagilim parcalar={[
            { ad: "Web", sayi: k.web, renk: "#A0E1E1" },
            { ad: "iOS", sayi: k.ios, renk: "var(--kb-vurgu, #9FE870)" },
            { ad: "Android", sayi: k.android, renk: "#FFD66B" },
          ]} />
        ) : undefined,
        aciklama: ozet.bugun ? undefined : "Bugün ziyaret yok",
      },
      {
        anahtar: "canli", etiket: "Şu an", deger: sayi(ozet.canli), ikon: NABIZ, ton: ozet.canli ? "var(--kb-yumusak, #E2F6D5)" : undefined,
        aciklama: ozet.canli ? "Sitede ve uygulamada" : "Şu an kimse yok", tikla: () => suz("canli"),
      },
      {
        anahtar: "hesapli", etiket: "Hesaplı", deger: sayi(ozet.hesapli), ikon: IKON.kisi,
        aciklama: "Bugün hesapla giren", tikla: () => suz("hesapli"),
      },
      {
        anahtar: "engel", etiket: "Engel", deger: sayi(ozet.engel), ikon: IKON.engel, ton: ozet.engel ? "#FBE9EA" : undefined,
        aciklama: ozet.ayar && ozet.oneri ? `${sayi(ozet.oneri)} öneri bekliyor` : ozet.engel ? "Etkin engel" : "Engel yok", tikla: engellere,
      },
    ]} />
  );
}

/** Bölüm başlığındaki arama kutusu */
function Arama({ deger, degis, yer, etiket }: { deger: string; degis: (v: string) => void; yer: string; etiket: string }) {
  return (
    <label className="kb-er-ara">
      <Simge d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" boyut={17} />
      <input type="search" value={deger} onChange={(e) => degis(e.target.value)} placeholder={yer} aria-label={etiket} spellCheck={false} />
    </label>
  );
}

/* ── Ziyaretçiler ─────────────────────────────────────────────── */

function Ziyaretciler({ api, ozet, suzgec, setSuzgec, ayarlaraGit }: {
  api: ErisimApi; ozet: ErisimOzet | null; suzgec: Suzgec; setSuzgec: (s: Suzgec) => void; ayarlaraGit: () => void;
}) {
  const [ara, setAra] = React.useState("");
  const [aranan, setAranan] = React.useState("");
  const [satirlar, setSatirlar] = React.useState<ErisimSatiri[] | null>(null);
  const [devami, setDevami] = React.useState(false);
  const [daha, setDaha] = React.useState(false);
  const [sorun, setSorun] = React.useState<string | null>(null);
  const istek = React.useRef(0);
  const sayfaSayisi = React.useRef(1);

  /* aramada yazmayı bitirince */
  React.useEffect(() => {
    const t = window.setTimeout(() => setAranan(ara.trim()), 300);
    return () => window.clearTimeout(t);
  }, [ara]);

  const getir = React.useCallback(async (once: string | null) => {
    const n = ++istek.current;
    try {
      const r = listeOku(await cagir(api, "admin_erisim_liste", { p_ara: aranan || null, p_suzgec: suzgec, p_sinir: 50, p_once: once }));
      if (n !== istek.current) return;
      setSorun(null);
      setDevami(r.devami);
      if (once) { setSatirlar((l) => [...(l ?? []), ...r.satirlar.filter((x) => !(l ?? []).some((y) => y.cihaz === x.cihaz))]); sayfaSayisi.current += 1; }
      else { setSatirlar(r.satirlar); sayfaSayisi.current = 1; }
    } catch (e) {
      if (n !== istek.current) return;
      setSorun(hata(e));
      setSatirlar((l) => l ?? []);
    }
  }, [api, aranan, suzgec]);

  React.useEffect(() => { setSatirlar(null); void getir(null); }, [getir]);

  /* canlı: ilk sayfa 15 sn'de bir tazelenir (daha fazlası yüklenmemişse ve sayfa görünürken) */
  React.useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible" && sayfaSayisi.current === 1) void getir(null);
    }, TAZELEME_MS);
    return () => window.clearInterval(t);
  }, [getir]);

  const dahaGetir = () => {
    const son = satirlar?.[satirlar.length - 1];
    if (!son?.son || daha) return;
    setDaha(true);
    void getir(son.son).finally(() => setDaha(false));
  };

  const kayitKapali = ozet !== null && !ozet.kayitAcik;
  return (
    <Bolum liste baslik="Ziyaretçiler" sag={<Arama deger={ara} degis={setAra} yer="IP, kişi ya da sayfa ara" etiket="Ziyaretçilerde ara" />}>
      <div className="kb-er-suzgec">
        <SekmeCubugu kimlik="kb-er-suz" etiket="Süzgeç" tur="alt" secili={suzgec} sec={setSuzgec} secenekler={SUZGECLER.map((s) => ({ kod: s.kod, ad: s.ad }))} />
      </div>
      {kayitKapali ? (
        <div className="kb-er-icuyari">
          <Uyari>
            <span style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "space-between" }}>
              Ziyaret kaydı kapalı.
              {ozet?.ayar ? <button type="button" onClick={ayarlaraGit} className="kb-er-bag">Aç</button> : null}
            </span>
          </Uyari>
        </div>
      ) : null}
      <div id="kb-er-suz-panel" role="tabpanel" aria-labelledby={`kb-er-suz-${suzgec}`}>
        {satirlar === null ? <Yukleniyor satir={6} />
          : sorun && !satirlar.length ? <Bos simge={IKON.dunya} baslik="Ziyaretçiler alınamadı" metin={sorun} />
            : !satirlar.length ? <BosDurum simge={aranan ? "search" : "globe"} baslik={aranan ? "Sonuç yok" : suzgec === "canli" ? "Şu an kimse yok" : "Kayıt yok"} />
              : (
                <div role="list">
                  {satirlar.map((s) => (
                    <div role="listitem" key={s.cihaz}><CihazSatiri s={s} ac={() => api.go("blocks", s.cihaz)} /></div>
                  ))}
                </div>
              )}
        {devami && satirlar?.length ? (
          <div className="kb-er-daha">
            <button type="button" onClick={dahaGetir} disabled={daha} className="kb-er-daha-dugme">
              {daha ? <span className="kb-donen" aria-hidden /> : null}Daha fazla
            </button>
          </div>
        ) : null}
      </div>
    </Bolum>
  );
}

/* ── Engeller ─────────────────────────────────────────────────── */

interface Engel {
  id: string; dbId: string; kind: string; value: string; note: string; reason: string; by: string; time: string; dur: string;
  scope: string; closed: boolean; muted: boolean; eposta: boolean; expired: boolean; vpc: string;
  /** IP: 24h | 7d | kalici */
  sure: string;
}
type EngelTur = "hepsi" | "ip" | "hesap" | "eposta";

function engelleriOku(db: unknown): Engel[] {
  const b = (db as { blocks?: unknown } | null | undefined)?.blocks;
  if (!Array.isArray(b)) return [];
  const m = (x: unknown) => (typeof x === "string" ? x : "");
  return b.map((r) => {
    const o = (r ?? {}) as Record<string, unknown>;
    return { id: m(o.id), dbId: m(o.dbId), kind: m(o.kind), value: m(o.value), note: m(o.note), reason: m(o.reason), by: m(o.by), time: m(o.time),
      dur: m(o.dur), scope: m(o.scope), closed: o.closed === true, muted: o.muted === true, eposta: o.eposta === true, expired: o.expired === true, vpc: m(o.vpc),
      sure: m(o.sure) };
  }).filter((x) => x.id && x.dbId);
}
const turu = (e: Engel): EngelTur => (e.kind === "IP" ? "ip" : e.eposta ? "eposta" : "hesap");

function Engeller({ api, db }: { api: ErisimApi; db: unknown }) {
  const liste = engelleriOku(db);
  const [tur, setTur] = React.useState<EngelTur>("hepsi");
  const [ara, setAra] = React.useState("");
  const [acik, setAcik] = React.useState<string | null>(null);
  const q = ara.trim().toLocaleLowerCase("tr-TR");
  const say = (t: EngelTur) => liste.filter((e) => t === "hepsi" || turu(e) === t).length;
  const gorunen = liste.filter((e) => (tur === "hepsi" || turu(e) === tur) && (!q || [e.value, e.note, e.reason, e.by].join(" ").toLocaleLowerCase("tr-TR").includes(q)));

  const kaldir = (e: Engel) => api.confirm("Engel kaldırılsın mı?", e.value, "Engeli kaldır", () => {
    const is = e.kind === "IP" ? cagir(api, "admin_ip_kaldir", { p_id: e.dbId })
      : e.eposta ? cagir(api, "admin_eposta_engel_kaldir", { p_id: e.dbId })
        : (async () => {
          if (e.closed) await cagir(api, "admin_set_active", { p_user_id: e.dbId, p_active: true });
          if (e.muted) await cagir(api, "admin_yorum_yasagi_kaldir", { p_user: e.dbId });
        })();
    void is.then(() => { api.toast("success", "Engel kaldırıldı", e.value); setAcik(null); api.yenile?.(); }, (x) => api.toast("error", "Kaldırılamadı", x as Error));
  });
  const sure = (e: Engel, s: string) => cagir(api, "admin_ip_yasakla", { p_ip: e.value, p_sebep: e.reason || null, p_sure: s === "24 saat" ? "24h" : s === "7 gün" ? "7d" : "", p_not: e.note || null })
    .then(() => { api.toast("success", "Süre güncellendi", s); api.yenile?.(); }, (x) => api.toast("error", "Güncellenemedi", x as Error));

  const SIMGE: Record<Exclude<EngelTur, "hepsi">, string> = { ip: IKON.dunya, hesap: IKON.kisi, eposta: IKON.posta };
  return (
    <Bolum liste baslik="Engeller" sag={<Arama deger={ara} degis={setAra} yer="Engellerde ara" etiket="Engellerde ara" />}>
      <div className="kb-er-suzgec">
        <SekmeCubugu kimlik="kb-er-eng" etiket="Engel türü" tur="alt" secili={tur} sec={setTur}
          secenekler={[{ kod: "hepsi", ad: "Tümü", sayi: say("hepsi") }, { kod: "ip", ad: "IP", sayi: say("ip") }, { kod: "hesap", ad: "Hesap", sayi: say("hesap") }, { kod: "eposta", ad: "E-posta", sayi: say("eposta") }]} />
      </div>
      <div id="kb-er-eng-panel" role="tabpanel" aria-labelledby={`kb-er-eng-${tur}`}>
        {!gorunen.length ? <Bos simge={IKON.engel} baslik={liste.length ? "Bu süzgece uyan engel yok" : "Engel yok"} /> : (
          <div role="list">
            {gorunen.map((e) => {
              const t = turu(e) as Exclude<EngelTur, "hepsi">;
              const durum = e.kind === "IP" ? (e.vpc === "kaldirilacak" ? ["uyari", "Kaldırılıyor"] : ["kotu", "Etkin"])
                : e.eposta ? (e.expired ? ["notr", "Süresi doldu"] : ["kotu", "Etkin"]) : (e.closed ? ["kotu", "Hesap kapalı"] : ["uyari", "Yorum yasağı"]);
              const ac = acik === e.id;
              return (
                <div role="listitem" key={e.id} className="kb-er-engel" data-acik={ac ? "1" : "0"}>
                  <button type="button" className="kb-er-satir" aria-expanded={ac} onClick={() => setAcik(ac ? null : e.id)}>
                    <span className="kb-er-engel-simge" data-tur={t}><Simge d={SIMGE[t]} boyut={19} /></span>
                    <span className="kb-er-ana">
                      <span className="kb-er-baslik"><span className="kb-er-ad" data-ip={t === "ip" ? "1" : "0"}>{e.value}</span></span>
                      <span className="kb-er-alt">{[e.kind === "Kullanıcı" && e.note ? e.note : null, e.reason, e.dur].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="kb-er-sag"><Rozet ton={durum[0] as "kotu" | "uyari" | "notr"}>{durum[1]}</Rozet></span>
                  </button>
                  {ac ? (
                    <div className="kb-er-engel-ayrinti">
                      <dl>
                        {[["Kapsam", e.scope], ["Sebep", e.reason || "—"], ["Ekleyen", e.by || "—"], ["Eklendi", e.time || "—"]].map(([k, v]) => (
                          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                        ))}
                      </dl>
                      <div className="kb-er-eylemler">
                        {e.kind === "IP" ? ([["24 saat", "24h"], ["7 gün", "7d"], ["Kalıcı", "kalici"]] as const).map(([s, k]) => (
                          <IslemDugmesi key={s} tur={e.sure === k ? "ana" : "ikincil"} kapali={e.sure === k} calis={() => sure(e, s)}>{s}</IslemDugmesi>
                        )) : null}
                        <IslemDugmesi tur="tehlike" simge={IKON.cop} calis={() => kaldir(e)}>Engeli kaldır</IslemDugmesi>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Bolum>
  );
}

/* ── Öneriler (otomatik engelin işaretledikleri) ──────────────── */

interface Oneri { id: string; ip: string; sebep: string; skor: number; son: string | null; kullanici: string | null; korunuyor: boolean }

function Oneriler({ api, tazele }: { api: ErisimApi; tazele: () => Promise<void> }) {
  const [liste, setListe] = React.useState<Oneri[] | null>(null);
  const getir = React.useCallback(async () => {
    try {
      const d = await cagir<unknown[]>(api, "admin_ip_oneriler", { p_durum: "bekliyor", p_limit: 100 });
      setListe((Array.isArray(d) ? d : []).map((x) => {
        const o = (x ?? {}) as Record<string, unknown>;
        return { id: String(o.id ?? ""), ip: String(o.ip ?? ""), sebep: String(o.sebep ?? ""), skor: Number(o.skor) || 0,
          son: typeof o.son_at === "string" ? o.son_at : null, kullanici: typeof o.kullanici === "string" && o.kullanici ? o.kullanici : null, korunuyor: o.korunuyor === true };
      }).filter((o) => o.id && o.ip));
    } catch (e) {
      api.toast("error", "Öneriler alınamadı", e as Error);
      setListe([]);
    }
  }, [api]);
  React.useEffect(() => { void getir(); }, [getir]);
  const karar = (o: Oneri, k: "engelle" | "yoksay") => cagir(api, "admin_ip_oneri_karar", { p_id: o.id, p_karar: k }).then(() => {
    api.toast("success", k === "engelle" ? "IP engellendi" : "Yoksayıldı", o.ip);
    setListe((l) => (l ?? []).filter((x) => x.id !== o.id));
    void tazele();
    if (k === "engelle") api.yenile?.();
  }, (e) => api.toast("error", "Yapılamadı", e as Error));
  return (
    <Bolum liste baslik="Öneriler" alt={liste?.length ? `${sayi(liste.length)} adres` : undefined}>
      {liste === null ? <Yukleniyor satir={3} /> : !liste.length ? <Bos simge={IKON.kalkan} baslik="Bekleyen öneri yok" /> : (
        <div role="list">
          {liste.map((o) => (
            <div role="listitem" key={o.id} className="kb-er-oneri">
              <span className="kb-er-engel-simge" data-tur="ip"><Simge d={IKON.kalkan} boyut={19} /></span>
              <span className="kb-er-ana">
                <span className="kb-er-baslik"><span className="kb-er-ad" data-ip="1">{o.ip}</span>{o.korunuyor ? <Rozet ton="bilgi">Korunan</Rozet> : null}</span>
                <span className="kb-er-alt">{[o.sebep, o.kullanici, zamanMetni(o.son)].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="kb-er-eylemler">
                <IslemDugmesi tur="ikincil" calis={() => karar(o, "yoksay")}>Yoksay</IslemDugmesi>
                <IslemDugmesi tur="tehlike" calis={() => karar(o, "engelle")} kapali={o.korunuyor}>Engelle</IslemDugmesi>
              </span>
            </div>
          ))}
        </div>
      )}
    </Bolum>
  );
}

/* ── Ayarlar (iki eşit sütun: kayıt · koruma) ─────────────────── */

/* 74: Wise kartları — kayıt anahtarı kartın başında, seçimler açıklamalı seçenek kartları (seçim anında kaydedilir) */
const OTO_ACIKLAMA: Record<string, { alt: string; rozet?: string }> = {
  kapali: { alt: "Hiçbir adres kendiliğinden engellenmez" },
  dusuk: { alt: "Yalnız açık saldırı izi bırakanlar" },
  orta: { alt: "Tarama ve aşırı istek yapanlar", rozet: "Önerilen" },
  yuksek: { alt: "Sıkı; şüpheli her adres" },
};

function Ayarlar({ api, ozet, tazele }: { api: ErisimApi; ozet: ErisimOzet; tazele: () => Promise<void> }) {
  const a = ozet.ayar!;
  const [kayitMesgul, setKayitMesgul] = React.useState(false);
  const [oto, setOto] = React.useState<string>(a.otoSeviye);
  const [gecmis, setGecmis] = React.useState<string>(String(a.gecmisSaat));
  const [cihaz, setCihaz] = React.useState<string>(String(a.saklamaGun));
  React.useEffect(() => { setOto(a.otoSeviye); setGecmis(String(a.gecmisSaat)); setCihaz(String(a.saklamaGun)); }, [a.otoSeviye, a.gecmisSaat, a.saklamaGun]);
  const yaz = (ad: string, arg: Record<string, unknown>) => cagir(api, ad, arg).then(() => { api.toast("success", "Kaydedildi"); return tazele(); },
    (e) => { api.toast("error", "Kaydedilemedi", e as Error); return tazele(); });
  const ozel = !OTO_SEVIYE.some((s) => s.kod === a.otoSeviye);
  const kayit = (v: boolean) => {
    if (kayitMesgul) return;
    setKayitMesgul(true);
    void yaz("admin_ip_ayar_yaz", { p_canli_aktif: v }).finally(() => setKayitMesgul(false));
  };
  const durum = a.kayitAcik
    ? (ozet.sonKayit ? `Açık · son kayıt ${zamanMetni(ozet.sonKayit).toLocaleLowerCase("tr-TR")} · ${sayi(ozet.toplam)} cihaz` : "Açık")
    : "Kapalı — ziyaretler ve uygulama girişleri yazılmaz";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <AyarKarti simge="kalkan" baslik="Ziyaret kaydı" bilgi={durum}
        sag={<Dugme acik={a.kayitAcik} etiket="Ziyaret kaydı" kilitli={kayitMesgul} degis={kayit} />} />
      <AyarKarti simge="kalkan" baslik="Otomatik engel" bilgi={ozel ? "Özel ayar kullanılıyor; bir seviye seçince değişir." : "Şüpheli adresler kendiliğinden engellenir."}>
        <div style={{ padding: "4px 0 16px" }}>
          <SecenekKartlari etiket="Otomatik engel" deger={ozel ? "" : oto} enDar={150}
            secenekler={OTO_SEVIYE.map((o) => ({ deger: o.kod, etiket: o.ad, alt: OTO_ACIKLAMA[o.kod]?.alt, rozet: OTO_ACIKLAMA[o.kod]?.rozet }))}
            degis={(k) => { if (k === oto && !ozel) return; setOto(k); void yaz("admin_ip_seviye_yaz", { p_seviye: k }); }} />
        </div>
      </AyarKarti>
      <AyarKarti simge="saklama" baslik="Saklama" bilgi="Süre dolan kayıtlar kendiliğinden silinir.">
        <AyarSatiri baslik="Sayfa geçmişi" alt={
          <SecenekKartlari etiket="Sayfa geçmişi" deger={gecmis} enDar={110}
            secenekler={GECMIS_SURE.map((x) => ({ deger: String(x.saat), etiket: x.ad }))}
            degis={(k) => { if (k === gecmis) return; setGecmis(k); void yaz("admin_ip_ayar_yaz", { p_canli_saklama_sa: Number(k) }); }} />
        } />
        <AyarSatiri baslik="Cihaz kayıtları" alt={
          <SecenekKartlari etiket="Cihaz kayıtları" deger={CIHAZ_SURE.some((x) => String(x.gun) === cihaz) ? cihaz : ""} enDar={110}
            secenekler={CIHAZ_SURE.map((x) => ({ deger: String(x.gun), etiket: x.ad }))}
            degis={(k) => { if (k === cihaz) return; setCihaz(k); void yaz("admin_erisim_ayar_yaz", { p_saklama_gun: Number(k) }); }} />
        } />
      </AyarKarti>
    </div>
  );
}
