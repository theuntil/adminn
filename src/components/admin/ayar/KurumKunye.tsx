"use client";
/**
 * 55 · Ayarlar › Kurum ve künye — üstte İmtiyaz sahibi (ayrı sayfada düzenlenir), altında Künye listesi.
 *
 * Künye listesi sitedeki Künye sayfasında bu sırayla görünür. Satır ya elle yazılır (ad soyad + görev) ya da
 * hesaptan seçilir (hesap + görev): hesap satırı sitede kişinin yazar sayfasına gider; ad ve fotoğraf hesaptan
 * canlı gelir. Sıra tutamaktan sürüklenerek (fare ve dokunma) ya da tutamak odaktayken yukarı/aşağı okla değişir;
 * her bırakışta sunucuya yazılır (admin_kunye_sirala), hata olursa eski sıraya döner.
 * Eski sabit alanlar (genel yayın yönetmeni, sorumlu müdür, barındırma…) ve kişi sayfasındaki "Künyede göster"
 * işareti bu listeye taşındı (yama 335c).
 */
import React from "react";

import { apiOku, type PanelApi } from "@/components/admin/bildirim/ortak";
import { Pencere, SecimKarti } from "@/components/admin/ortak/AdimliPencere";
import { R, Avatar, IKON, Rozet, Simge, Uyari, Yukleniyor, cagir, cdn, dugme, girdi, hata, onayOku } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import {
  GOREV_ONERILERI, adSorunu, gorevSorunu, gorunenAd, hesapAdaylariOku, imtiyazOku, kunyeOku, siraTasi,
  type HesapAdayi, type Imtiyaz, type KunyeSatiri,
} from "@/lib/kunye";

const avatar = (k: string | null | undefined) => gorselAdresi(cdn(), k ?? null, null);

/* ── İmtiyaz sahibi kartı ── */
function ImtiyazKarti({ api, v }: { api: PanelApi; v: Imtiyaz | null }) {
  const ad = v?.ad.trim() ?? "";
  const yayinda = !!v && v.sayfa_acik && !!v.slug;
  return (
    <button type="button" className="kb-kk-imtiyaz" onClick={() => api.go("imtiyaz")} aria-label="İmtiyaz sahibi bilgisini düzenle">
      {ad || v?.foto_key ? <Avatar ad={ad || "?"} url={avatar(v?.foto_key)} boyut={64} /> : (
        /* henüz kişi yok: harf yerine kişi simgesi */
        <span aria-hidden="true" style={{ width: 64, height: 64, borderRadius: 999, background: R.kul, color: R.koyu, flex: "none", display: "grid", placeItems: "center" }}>
          <Simge d={IKON.kisi} boyut={26} />
        </span>
      )}
      <span className="kb-kk-imtiyaz-metin">
        <span className="kb-kk-etiket">İmtiyaz sahibi</span>
        <span className="kb-kk-imtiyaz-ad">{v === null ? "…" : ad || "Henüz eklenmedi"}</span>
        <span className="kb-kk-alt">
          {v === null ? "\u00a0" : yayinda ? `Sayfası yayında · /${v.slug}` : ad ? (v.slug ? `Sayfası kapalı · /${v.slug}` : "Sayfa adresi yok")
            : "Fotoğraf, hakkında, doğum tarihi ve sosyal hesaplar"}
        </span>
      </span>
      {v && ad ? <Rozet ton={yayinda ? "iyi" : "notr"}>{yayinda ? "Yayında" : "Kapalı"}</Rozet> : null}
      <span className="kb-kk-ok" aria-hidden="true"><Simge d={IKON.ok} boyut={18} kalin={2.2} /></span>
    </button>
  );
}

/* ── Ekle / düzenle penceresi ── */
type Kip = "elle" | "hesap";

function SatirPenceresi({ api, satir, kapat, kaydedildi }: {
  api: PanelApi; satir: KunyeSatiri | null; kapat: () => void; kaydedildi: () => Promise<void>;
}) {
  const [kip, setKip] = React.useState<Kip>(satir?.kullaniciId ? "hesap" : "elle");
  const [ad, setAd] = React.useState(satir && !satir.kullaniciId ? satir.ad : "");
  const [gorev, setGorev] = React.useState(satir?.gorev ?? "");
  const [ara, setAra] = React.useState("");
  const [adaylar, setAdaylar] = React.useState<HesapAdayi[] | null>(null);
  const [secili, setSecili] = React.useState<HesapAdayi | null>(
    satir?.kullaniciId ? { id: satir.kullaniciId, ad: gorunenAd(satir), kullaniciAdi: satir.hesap?.kullaniciAdi ?? null, gorsel: satir.hesap?.gorsel ?? null,
      unvan: satir.hesap?.unvan ?? null, rol: null, secili: true } : null);
  const [mesgul, setMesgul] = React.useState(false);
  const [hataM, setHataM] = React.useState<string | null>(null);
  const [denendi, setDenendi] = React.useState(false);

  /* hesap ara (yazdıkça, kısa gecikmeyle) */
  React.useEffect(() => {
    if (kip !== "hesap") return;
    let iptal = false;
    const t = setTimeout(() => {
      cagir<unknown>(api, "admin_kunye_hesaplari", { p_ara: ara.trim() || null })
        .then((x) => { if (!iptal) setAdaylar(hesapAdaylariOku(x)); })
        .catch((e) => { if (!iptal) { setAdaylar([]); setHataM(hata(e)); } });
    }, ara ? 220 : 0);
    return () => { iptal = true; clearTimeout(t); };
  }, [api, ara, kip]);

  const gorevH = gorevSorunu(gorev);
  const adH = kip === "elle" ? adSorunu(ad) : secili ? null : "Bir hesap seç";
  const kaydet = async () => {
    setDenendi(true);
    if (gorevH || adH || mesgul) return;
    setMesgul(true); setHataM(null);
    try {
      await cagir(api, "admin_kunye_satir_kaydet", {
        p: { ...(satir ? { id: satir.id } : {}), gorev: gorev.trim(), ...(kip === "hesap" ? { kullanici_id: secili?.id } : { ad: ad.trim() }) },
      });
      api.toast("success", satir ? "Künye satırı güncellendi" : "Künyeye eklendi", kip === "hesap" ? secili?.ad : ad.trim());
      await kaydedildi();
      kapat();
    } catch (e) {
      setHataM(hata(e));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <Pencere baslik={satir ? "Satırı düzenle" : "Künyeye ekle"}
      kapat={() => { if (!mesgul) kapat(); }}
      birincil={{ metin: mesgul ? "Kaydediliyor…" : satir ? "Kaydet" : "Ekle", tikla: () => void kaydet(), mesgul }}
      ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <div role="radiogroup" aria-label="Nasıl eklensin" className="kb-kk-kip">
        <SecimKarti secili={kip === "elle"} sec={() => { setKip("elle"); setHataM(null); }} ad="Elle yaz" simge="M4 20h4L19 9l-4-4L4 16v4z" />
        <SecimKarti secili={kip === "hesap"} sec={() => { setKip("hesap"); setHataM(null); }} ad="Hesap seç" simge={IKON.kisi} />
      </div>

      {kip === "elle" ? (
        <label className="kb-kk-alan">
          <span className="kb-kk-alan-ad">Ad soyad</span>
          <input value={ad} onChange={(e) => setAd(e.target.value)} maxLength={120} placeholder="Ör. Ayşe Yılmaz" className="kb-girdi"
            style={{ ...girdi, borderColor: denendi && adH ? R.kirmizi : "#C9CCC5" }} autoComplete="off" />
          {denendi && adH ? <span className="kb-kk-hata">{adH}</span> : null}
        </label>
      ) : (
        <div className="kb-kk-alan">
          <span className="kb-kk-alan-ad">Hesap</span>
          {secili ? (
            <div className="kb-kk-secili">
              <Avatar ad={secili.ad} url={avatar(secili.gorsel)} boyut={40} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <strong style={{ fontSize: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{secili.ad}</strong>
                <span style={{ fontSize: 13, color: R.soluk }}>{secili.kullaniciAdi ? `@${secili.kullaniciAdi}` : "Kullanıcı adı yok"}{secili.rol ? ` · ${secili.rol}` : ""}</span>
              </span>
              <button type="button" onClick={() => setSecili(null)} style={dugme("ikincil", true)}>Değiştir</button>
            </div>
          ) : (
            <>
              <div className="kb-kk-ara">
                <Simge d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" boyut={18} />
                <input value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Ad ya da kullanıcı adı" aria-label="Hesap ara"
                  autoComplete="off" spellCheck={false} />
              </div>
              <div className="kb-kk-adaylar" role="listbox" aria-label="Hesaplar">
                {adaylar === null ? <Yukleniyor satir={3} />
                  : adaylar.length === 0 ? <span className="kb-kk-bos-kucuk">Hesap bulunamadı</span>
                  : adaylar.map((h) => {
                    const kendi = satir?.kullaniciId === h.id;
                    const dolu = h.secili && !kendi;
                    return (
                      <button key={h.id} type="button" role="option" aria-selected={false} disabled={dolu} className="kb-kk-aday"
                        onClick={() => { setSecili(h); if (!gorev.trim()) setGorev(h.unvan ?? h.rol ?? ""); }}>
                        <Avatar ad={h.ad} url={avatar(h.gorsel)} boyut={36} />
                        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", textAlign: "left" }}>
                          <strong style={{ fontSize: 14.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.ad}</strong>
                          <span style={{ fontSize: 12.5, color: R.soluk, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {h.kullaniciAdi ? `@${h.kullaniciAdi}` : "Kullanıcı adı yok"}{h.rol ? ` · ${h.rol}` : ""}
                          </span>
                        </span>
                        {dolu ? <Rozet>Künyede</Rozet> : null}
                      </button>
                    );
                  })}
              </div>
              {denendi && adH ? <span className="kb-kk-hata">{adH}</span> : null}
            </>
          )}
        </div>
      )}

      <label className="kb-kk-alan">
        <span className="kb-kk-alan-ad">Görev</span>
        <input value={gorev} onChange={(e) => setGorev(e.target.value)} maxLength={80} placeholder="Ör. Genel Yayın Yönetmeni" className="kb-girdi"
          style={{ ...girdi, borderColor: denendi && gorevH ? R.kirmizi : "#C9CCC5" }} autoComplete="off" />
        {denendi && gorevH ? <span className="kb-kk-hata">{gorevH}</span> : null}
      </label>
      <div className="kb-kk-oneriler" aria-label="Görev önerileri">
        {GOREV_ONERILERI.map((g) => (
          <button key={g} type="button" className="kb-kk-oneri" aria-pressed={gorev.trim() === g} onClick={() => setGorev(g)}>{g}</button>
        ))}
      </div>
      {hataM ? <Uyari ton="kotu">{hataM}</Uyari> : null}
    </Pencere>
  );
}

/* ── Ana bileşen ── */
export default function KurumKunye(props: { api?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const onay = React.useMemo(() => onayOku(props.api), [props.api]);
  const [imtiyaz, setImtiyaz] = React.useState<Imtiyaz | null>(null);
  const [liste, setListe] = React.useState<KunyeSatiri[] | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const [pencere, setPencere] = React.useState<{ satir: KunyeSatiri | null } | null>(null);
  const [surukle, setSurukle] = React.useState<{ id: string; dy: number } | null>(null);
  const [siraKayit, setSiraKayit] = React.useState(false);
  const satirlar = React.useRef(new Map<string, HTMLLIElement>());
  const izle = React.useRef<{ id: string; y0: number; baslangic: string[] } | null>(null);
  const kayitli = React.useRef<string[]>([]);

  const yukle = React.useCallback(async () => {
    if (!api) return;
    try {
      const [i, l] = await Promise.all([cagir<unknown>(api, "admin_imtiyaz"), cagir<unknown>(api, "admin_kunye_satirlari")]);
      const ll = kunyeOku(l);
      setImtiyaz(imtiyazOku(i)); setListe(ll); kayitli.current = ll.map((x) => x.id); setYukHata(null);
    } catch (e) {
      setYukHata(hata(e));
    }
  }, [api]);
  React.useEffect(() => { void yukle(); }, [yukle]);

  if (!api) return null;

  const siraYaz = async (yeni: KunyeSatiri[]) => {
    const ids = yeni.map((x) => x.id);
    if (ids.join() === kayitli.current.join()) return;
    setSiraKayit(true);
    try {
      await cagir(api, "admin_kunye_sirala", { p_idler: ids });
      kayitli.current = ids;
    } catch (e) {
      api.toast("error", "Sıra kaydedilemedi", hata(e));
      await yukle();
    } finally {
      setSiraKayit(false);
    }
  };

  /* sürükle: tutamaktan (fare ve dokunma); satır imleçle birlikte kayar, komşuların ortasını geçince yer değiştirir */
  const basla = (e: React.PointerEvent<HTMLButtonElement>, id: string) => {
    if (!liste || siraKayit) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    izle.current = { id, y0: e.clientY, baslangic: liste.map((x) => x.id) };
    setSurukle({ id, dy: 0 });
  };
  const tasi = (e: React.PointerEvent<HTMLButtonElement>) => {
    const iz = izle.current;
    if (!iz || !liste) return;
    const dy = e.clientY - iz.y0;
    const i = liste.findIndex((x) => x.id === iz.id);
    const el = satirlar.current.get(iz.id);
    if (i < 0 || !el) return;
    const kutu = el.getBoundingClientRect();
    const orta = kutu.top + kutu.height / 2;   // dönüşüm uygulanmış konum (imleçle birlikte)
    let hedef = i;
    const sonraki = liste[i + 1] ? satirlar.current.get(liste[i + 1]!.id) : null;
    const onceki = liste[i - 1] ? satirlar.current.get(liste[i - 1]!.id) : null;
    if (sonraki) { const r = sonraki.getBoundingClientRect(); if (orta > r.top + r.height / 2) hedef = i + 1; }
    if (onceki) { const r = onceki.getBoundingClientRect(); if (orta < r.top + r.height / 2) hedef = i - 1; }
    if (hedef !== i) {
      const yer = (hedef > i ? sonraki : onceki)?.getBoundingClientRect().height ?? kutu.height;
      iz.y0 += hedef > i ? yer : -yer;
      setListe(siraTasi(liste, i, hedef));
      setSurukle({ id: iz.id, dy: e.clientY - iz.y0 });
      return;
    }
    setSurukle({ id: iz.id, dy });
  };
  const birak = () => {
    const iz = izle.current;
    izle.current = null;
    setSurukle(null);
    if (iz && liste && liste.map((x) => x.id).join() !== iz.baslangic.join()) void siraYaz(liste);
  };
  const tusla = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (!liste || siraKayit) return;
    const hedef = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
    if (hedef < 0 || hedef >= liste.length) return;
    e.preventDefault();
    const yeni = siraTasi(liste, i, hedef);
    setListe(yeni);
    void siraYaz(yeni);
    requestAnimationFrame(() => satirlar.current.get(liste[i]!.id)?.querySelector<HTMLButtonElement>(".kb-kk-tutamak")?.focus());
  };

  const sil = (s: KunyeSatiri) => onay(`“${gorunenAd(s)}” künyeden kaldırılsın mı?`,
    s.kullaniciId ? "Satır künyeden kalkar; hesap ve kişi sayfası olduğu gibi kalır." : "Satır künyeden kalkar.", "Kaldır", () => {
      void cagir(api, "admin_kunye_satir_sil", { p_id: s.id })
        .then(() => { api.toast("success", "Künyeden kaldırıldı", gorunenAd(s)); return yukle(); })
        .catch((e) => api.toast("error", "Kaldırılamadı", hata(e)));
    }, "danger");

  if (yukHata) {
    return (
      <div className="kb-kk">
        <Uyari ton="kotu">Künye okunamadı: {yukHata}</Uyari>
        <button type="button" onClick={() => void yukle()} style={{ ...dugme("ikincil"), alignSelf: "flex-start" }}>Yeniden dene</button>
      </div>
    );
  }

  return (
    <div className="kb-kk">
      <ImtiyazKarti api={api} v={imtiyaz} />

      <section className="kb-kk-bolum" aria-labelledby="kb-kk-kunye">
        <div className="kb-kk-bas">
          <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
            <h3 id="kb-kk-kunye" className="kb-kk-baslik">Künye</h3>
            <p className="kb-kk-aciklama">Sitedeki Künye sayfasında bu sırayla görünür. Sırayı değiştirmek için tutamaktan sürükle. Yazarlar sayfasında görünen yazarlar künyede ayrıca “Yazarlarımız” bölümünde listelenir.</p>
          </div>
          <button type="button" onClick={() => setPencere({ satir: null })} style={dugme("ana")}>
            <Simge d={IKON.arti} boyut={16} kalin={2.2} />Ekle
          </button>
        </div>

        {liste === null ? <Yukleniyor satir={4} /> : liste.length === 0 ? (
          <div className="kb-kk-bos">
            <span className="kb-kk-bos-simge" aria-hidden="true"><Simge d="M4 5h16M4 10h16M4 15h10M4 20h7" boyut={22} /></span>
            <strong>Künye boş</strong>
            <span>Genel yayın yönetmeni, sorumlu yazı işleri müdürü, ekip ve barındırma bilgisini ekle.</span>
          </div>
        ) : (
          <ol className="kb-kk-liste" aria-label="Künye satırları" data-surukle={surukle ? "1" : undefined}>
            {liste.map((s, i) => {
              const ad = gorunenAd(s);
              const tasinan = surukle?.id === s.id;
              return (
                <li key={s.id} ref={(el) => { if (el) satirlar.current.set(s.id, el); else satirlar.current.delete(s.id); }}
                  className="kb-kk-satir" data-tasinan={tasinan ? "1" : undefined}
                  style={tasinan ? { transform: `translateY(${surukle.dy}px)` } : undefined}>
                  <button type="button" className="kb-kk-tutamak" aria-label={`${ad}: sırayı değiştir (yukarı ve aşağı ok)`}
                    title="Sürükle ya da ok tuşlarıyla taşı" disabled={siraKayit}
                    onPointerDown={(e) => basla(e, s.id)} onPointerMove={tasi} onPointerUp={birak} onPointerCancel={birak}
                    onKeyDown={(e) => tusla(e, i)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" />
                      <circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
                    </svg>
                  </button>
                  <Avatar ad={ad} url={s.hesap?.etkin ? avatar(s.hesap.gorsel) : null} boyut={44} />
                  <span className="kb-kk-satir-metin">
                    <span className="kb-kk-satir-ad">{ad}</span>
                    <span className="kb-kk-satir-gorev">{s.gorev}</span>
                  </span>
                  {s.kullaniciId ? (
                    <span className="kb-kk-rozet">
                      <Rozet ton={s.hesap?.etkin ? "bilgi" : "notr"} title={s.hesap?.yazar ? `Sitede /yazar/${s.hesap.yazar} sayfasına gider` : "Hesabın sitede sayfası yok"}>
                        {s.hesap?.etkin ? "Hesap" : "Hesap kapalı"}
                      </Rozet>
                    </span>
                  ) : null}
                  <span className="kb-kk-eylem">
                    <button type="button" onClick={() => setPencere({ satir: s })} aria-label={`${ad}: düzenle`} title="Düzenle" className="kb-kk-ikon">
                      <Simge d={IKON.kalem} boyut={16} />
                    </button>
                    <button type="button" onClick={() => sil(s)} aria-label={`${ad}: künyeden kaldır`} title="Kaldır" className="kb-kk-ikon kb-kk-ikon-sil">
                      <Simge d={IKON.cop} boyut={16} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <h3 className="kb-kk-baslik kb-kk-kurum">Kurum bilgileri</h3>

      {pencere ? <SatirPenceresi api={api} satir={pencere.satir} kapat={() => setPencere(null)} kaydedildi={yukle} /> : null}
    </div>
  );
}
