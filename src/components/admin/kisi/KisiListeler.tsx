"use client";
/**
 * Kişi sayfasının listeleri (46): haberler, etkinlik, yorumlar, beğeniler, kaydedilenler, takip ettikleri,
 * takipçiler ve şikâyetler. Hepsi sunucuda sayfalı (admin_hesap_liste, 20'şer); "Daha fazla göster" ekler.
 */
import React from "react";

import { eylemAdi } from "@/lib/kayitlar";
import {
  etkinlikMetni, gunBasligi, HABER_DURUM, SIKAYET_DURUM, SIKAYET_SEBEP, sayiMetni, TAKIP_TUR, tarihKisa, tarihSaat, YORUM_DURUM,
  zamanOnce, type EtkinlikSatiri, type ListeTuru,
} from "@/lib/kisi";
import {
  R, Bos, DahaFazla, IKON, KartBasligi, KisiAvatari, Rozet, Simge, Uyari, Yukleniyor, cagir, dugme, hata, kapakUrl, kart, useKisiListesi,
  type ListeDurumu,
} from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

export const ETKINLIK_SIMGE: Record<string, string> = {
  yorum: IKON.yorum, begeni: IKON.kalp, kayit: IKON.yer, takip: IKON.ekle, yorum_begeni: IKON.kalp, sikayet: IKON.bayrak,
  haber_olustur: IKON.belge, haber_yayin: IKON.gonder, giris: IKON.anahtar, panel: IKON.ayar,
};

function ListeKabugu<T>({ baslik, alt, l, bos, children, sag }: {
  baslik: string; alt?: string; l: ListeDurumu<T>; bos: { simge: string; baslik: string; metin?: string }; children: React.ReactNode; sag?: React.ReactNode;
}) {
  return (
    <section style={kart}>
      <KartBasligi simge={bos.simge} baslik={baslik} alt={alt ?? (l.toplam ? `${sayiMetni(l.toplam)} kayıt` : undefined)} sag={sag} />
      {l.hata ? (
        <Uyari ton="kotu">{l.hata} <button type="button" onClick={l.yenile} style={{ ...dugme("ikincil", true), marginLeft: 8 }}>Yeniden dene</button></Uyari>
      ) : l.yukleniyor && !l.satirlar.length ? <Yukleniyor /> : !l.satirlar.length ? <Bos {...bos} /> : children}
      <DahaFazla l={l} />
    </section>
  );
}

function Kapak({ url, boyut = 56 }: { url: string | null; boyut?: number }) {
  const [bozuk, setBozuk] = React.useState(false);
  return (
    <span aria-hidden="true" style={{ width: boyut, height: boyut, borderRadius: 14, background: R.kul, flex: "none", overflow: "hidden", display: "grid", placeItems: "center", color: R.soluk }}>
      {url && !bozuk ? <img src={url} alt="" loading="lazy" onError={() => setBozuk(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Simge d={IKON.belge} />}
    </span>
  );
}

const satirStili: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderTop: `1px solid ${R.cizgi}`, minWidth: 0,
};
const baglantiDugmesi: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0, border: "none", background: "transparent", padding: 0,
  textAlign: "left", cursor: "pointer", color: R.yazi, font: "inherit",
};

/* ── HABERLER (yazar) ── */
export function Haberler({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "haber", true);
  return (
    <ListeKabugu baslik="Haberler" l={l} bos={{ simge: IKON.belge, baslik: "Haberi yok", metin: "Yazdığı haberler burada görünür." }}
      alt={`${sayiMetni(b.k.sayilar.haber)} haber · ${sayiMetni(b.k.sayilar.haberYayinda)} yayında`}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {l.satirlar.map((h) => {
          const d = HABER_DURUM[h.durum] ?? { ad: h.durum, ton: "notr" as const };
          return (
            <li key={h.id} style={satirStili}>
              <button type="button" onClick={() => b.api.go("newsDetail", h.id)} style={baglantiDugmesi}>
                <Kapak url={kapakUrl(h.kapak)} />
                <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35, overflowWrap: "anywhere" }}>{h.baslik}</span>
                  <span style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", fontSize: 12.5, color: R.soluk }}>
                    {h.kategori ? <span>{h.kategori}</span> : null}
                    <span title={tarihSaat(h.yayin ?? h.olusturma)}>{h.yayin ? `Yayın ${tarihKisa(h.yayin)}` : `Oluşturma ${tarihKisa(h.olusturma)}`}</span>
                    <span>{sayiMetni(h.yorum)} yorum · {sayiMetni(h.begeni)} beğeni</span>
                  </span>
                </span>
              </button>
              <span style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                {h.bekliyor ? <Rozet ton="uyari">Değişiklik bekliyor</Rozet> : null}
                <Rozet ton={d.ton}>{d.ad}</Rozet>
              </span>
            </li>
          );
        })}
      </ul>
    </ListeKabugu>
  );
}

/* ── ETKİNLİK ── */
export function Etkinlikler({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "etkinlik", true, 30);
  const gruplar: Array<[string, EtkinlikSatiri[]]> = [];
  for (const e of l.satirlar) {
    const g = gunBasligi(e.zaman);
    const son = gruplar[gruplar.length - 1];
    if (son && son[0] === g) son[1].push(e); else gruplar.push([g, [e]]);
  }
  return (
    <ListeKabugu baslik="Etkinlik" alt={b.k.yetki.denetim ? "Yorum, beğeni, kayıt, takip, şikâyet, haber, giriş ve panel işlemleri" : "Yorum, beğeni, kayıt, takip, şikâyet, haber ve giriş"}
      l={l} bos={{ simge: IKON.saat, baslik: "Henüz bir hareket yok" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {gruplar.map(([g, liste]) => (
          <div key={g} style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: R.soluk, textTransform: "uppercase", letterSpacing: ".04em", padding: "0 4px 6px" }}>{g}</span>
            <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {liste.map((e) => (
                <li key={e.anahtar} style={{ ...satirStili, alignItems: "flex-start" }}>
                  <span style={{ width: 36, height: 36, borderRadius: 999, flex: "none", display: "grid", placeItems: "center",
                    background: e.basarili === false ? R.kirmiziZemin : e.tur === "panel" ? R.maviZemin : R.kul,
                    color: e.basarili === false ? R.kirmizi : e.tur === "panel" ? R.mavi : R.koyu }}>
                    <Simge d={ETKINLIK_SIMGE[e.tur] ?? IKON.saat} boyut={17} />
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 14.5, lineHeight: 1.45, overflowWrap: "anywhere" }}>{etkinlikMetni(e, eylemAdi)}</span>
                    {e.tur === "yorum" && e.metin ? <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.45, overflowWrap: "anywhere" }}>“{e.metin}”</span> : null}
                    <span style={{ fontSize: 12.5, color: R.soluk }}>{tarihSaat(e.zaman).split(", ")[1] ?? ""} · {zamanOnce(e.zaman)}</span>
                  </span>
                  {e.haberId ? (
                    <button type="button" onClick={() => b.api.go("newsDetail", e.haberId)} style={dugme("ikincil", true)} aria-label="Haberi aç">Haber<Simge d={IKON.ok} boyut={13} /></button>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </ListeKabugu>
  );
}

/* ── YORUMLAR ── */
export function Yorumlar({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "yorum", true);
  const [yerel, setYerel] = React.useState<Record<string, string>>({});
  const islem = (id: string, uc: "onayla" | "reddet" | "sil", yeni: string, ileti: string) =>
    cagir(b.api, "admin_yorum_toplu", { p_ids: [id], p_islem: uc })
      .then(() => { setYerel((x) => ({ ...x, [id]: yeni })); b.api.toast("success", ileti); })
      .catch((e) => b.api.toast("error", "Yapılamadı", hata(e)));
  return (
    <ListeKabugu baslik="Yorumlar" l={l} bos={{ simge: IKON.yorum, baslik: "Yorum yok", metin: "Yazdığı yorumlar haber başlığıyla burada görünür." }}
      alt={`${sayiMetni(l.toplam)} yorum${b.k.sayilar.yorumBegeni ? ` · ${sayiMetni(b.k.sayilar.yorumBegeni)} beğeni aldı` : ""}`}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {l.satirlar.map((c) => {
          const durum = yerel[c.id] ?? c.durum;
          const d = YORUM_DURUM[durum] ?? { ad: durum, ton: "notr" as const };
          return (
            <li key={c.id} style={{ ...satirStili, alignItems: "flex-start", flexWrap: "wrap" }}>
              <span style={{ display: "flex", flexDirection: "column", gap: 6, flex: "1 1 320px", minWidth: 0 }}>
                <span style={{ fontSize: 14.5, lineHeight: 1.5, overflowWrap: "anywhere", whiteSpace: "pre-wrap", color: durum === "deleted" ? R.soluk : R.yazi }}>{c.metin || "—"}</span>
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 10px", fontSize: 12.5, color: R.soluk }}>
                  <Rozet ton={d.ton}>{d.ad}</Rozet>
                  {c.yanit ? <span>Yanıt</span> : null}
                  {c.haberId ? (
                    <button type="button" onClick={() => b.api.go("newsDetail", c.haberId)} style={{ border: "none", background: "transparent", padding: 0, color: R.koyu, fontWeight: 600, cursor: "pointer", font: "inherit", fontSize: 12.5, textAlign: "left" }}>
                      {c.haberBaslik ?? "Haber"}
                    </button>
                  ) : <span>Haber silinmiş</span>}
                  <span title={tarihSaat(c.zaman)}>{zamanOnce(c.zaman)}</span>
                  {c.begeni ? <span>{sayiMetni(c.begeni)} beğeni</span> : null}
                  {c.sikayet ? <span style={{ color: R.kirmizi }}>{sayiMetni(c.sikayet)} şikâyet</span> : null}
                </span>
              </span>
              {b.k.yetki.yorum && durum !== "deleted" ? (
                <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {durum !== "approved" ? <button type="button" onClick={() => void islem(c.id, "onayla", "approved", "Yorum yayında")} style={dugme("ikincil", true)}>Yayınla</button> : null}
                  {durum !== "rejected" ? <button type="button" onClick={() => void islem(c.id, "reddet", "rejected", "Yorum gizlendi")} style={dugme("ikincil", true)}>Gizle</button> : null}
                  <button type="button" aria-label="Yorumu sil" title="Sil" style={{ ...dugme("tehlike", true), width: 34, padding: 0, justifyContent: "center" }}
                    onClick={() => b.onay("Yorum silinsin mi?", `“${c.metin.slice(0, 80)}”`, "Sil", () => void islem(c.id, "sil", "deleted", "Yorum silindi"), "danger")}>
                    <Simge d={IKON.cop} boyut={15} />
                  </button>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </ListeKabugu>
  );
}

/* ── BEĞENİLER / KAYDEDİLENLER ── */
export function HaberBaglari({ b, tur }: { b: KisiBaglami; tur: Extract<ListeTuru, "begeni" | "kayit"> }) {
  const l = useKisiListesi(b.api, b.k.id, tur, true);
  const begeni = tur === "begeni";
  return (
    <ListeKabugu baslik={begeni ? "Beğendiği haberler" : "Kaydettiği haberler"} l={l}
      bos={{ simge: begeni ? IKON.kalp : IKON.yer, baslik: begeni ? "Beğeni yok" : "Kaydedilen haber yok" }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {l.satirlar.map((h) => (
          <li key={h.haberId} style={satirStili}>
            <button type="button" onClick={() => b.api.go("newsDetail", h.haberId)} style={baglantiDugmesi} disabled={h.silindi}>
              <Kapak url={kapakUrl(h.kapak)} />
              <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35, overflowWrap: "anywhere", color: h.silindi ? R.soluk : R.yazi }}>{h.baslik}</span>
                <span style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", fontSize: 12.5, color: R.soluk }}>
                  {h.kategori ? <span>{h.kategori}</span> : null}
                  <span title={tarihSaat(h.zaman)}>{begeni ? "Beğendi" : "Kaydetti"} · {zamanOnce(h.zaman)}</span>
                  {h.silindi ? <span>Haber silinmiş</span> : h.durum !== "published" ? <span>{HABER_DURUM[h.durum]?.ad ?? h.durum}</span> : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </ListeKabugu>
  );
}

/* ── TAKİP ETTİKLERİ ── */
export function Takipler({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "takip", true);
  return (
    <ListeKabugu baslik="Takip ettikleri" l={l} bos={{ simge: IKON.ekle, baslik: "Takip yok", metin: "Takip ettiği yazar, kategori, şehir, kaynak ve konular burada görünür." }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {l.satirlar.map((t) => {
          const yazarKaydi = t.tur === "yazar" && t.hedefId;
          const ic = (
            <>
              <span style={{ width: 44, height: 44, borderRadius: 999, background: R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
                <Simge d={t.tur === "yazar" ? IKON.kisi : t.tur === "sehir" ? IKON.konum : t.tur === "kaynak" ? IKON.dunya : IKON.belge} />
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflowWrap: "anywhere" }}>{t.hedefAd ?? "Kaldırılmış"}</span>
                <span style={{ fontSize: 12.5, color: R.soluk }}>{TAKIP_TUR[t.tur] ?? t.tur} · {zamanOnce(t.zaman)}{t.bildirim ? " · bildirim açık" : ""}</span>
              </span>
            </>
          );
          return (
            <li key={t.id} style={satirStili}>
              {yazarKaydi ? <button type="button" onClick={() => b.api.go("authorDetail", t.hedefId)} style={baglantiDugmesi}>{ic}</button> : <span style={{ ...baglantiDugmesi, cursor: "default" }}>{ic}</span>}
              <Rozet ton="notr">{TAKIP_TUR[t.tur] ?? t.tur}</Rozet>
            </li>
          );
        })}
      </ul>
    </ListeKabugu>
  );
}

/* ── TAKİPÇİLER (yazar) ── */
export function Takipciler({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "takipci", true);
  return (
    <ListeKabugu baslik="Takipçiler" l={l} bos={{ simge: IKON.kisi, baslik: "Takipçi yok", metin: "Yazarı takip eden okurlar burada görünür." }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))", columnGap: 16 }}>
        {l.satirlar.map((t) => (
          <li key={t.id} style={satirStili}>
            <button type="button" onClick={() => b.api.go(t.rol === "reader" ? "userDetail" : "authorDetail", t.kisiId)} style={baglantiDugmesi}>
              <KisiAvatari ad={t.ad} avatarKey={t.avatarKey} avatarTam={t.avatarTam} boyut={44} />
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflowWrap: "anywhere", color: t.aktif ? R.yazi : R.soluk }}>{t.ad}</span>
                <span style={{ fontSize: 12.5, color: R.soluk }}>{t.kullaniciAdi ? `@${t.kullaniciAdi} · ` : ""}{zamanOnce(t.zaman)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </ListeKabugu>
  );
}

/* ── ŞİKÂYETLER ── */
export function Sikayetler({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "sikayet", true);
  const [yerel, setYerel] = React.useState<Record<string, string>>({});
  const karar = (id: string, k: string, ileti: string) =>
    cagir(b.api, "admin_sikayet_karar", { p_id: id, p_karar: k, p_not: null, p_yasak_gun: null })
      .then(() => { setYerel((x) => ({ ...x, [id]: "kapatildi" })); b.api.toast("success", ileti); return k === "kullanici_engellendi" ? b.yenile() : undefined; })
      .catch((e) => b.api.toast("error", "Karar kaydedilemedi", hata(e)));
  const incele = (id: string) =>
    cagir(b.api, "admin_sikayet_incele", { p_id: id })
      .then(() => { setYerel((x) => ({ ...x, [id]: "inceleniyor" })); b.api.toast("info", "İncelemeye alındı"); })
      .catch((e) => b.api.toast("error", "Güncellenemedi", hata(e)));
  return (
    <ListeKabugu baslik="Şikâyetler" l={l} bos={{ simge: IKON.bayrak, baslik: "Şikâyet yok", metin: "Yorumlarına gelen ve kendi yaptığı şikâyetler burada görünür." }}
      alt={`${sayiMetni(b.k.sayilar.sikayetAldi)} aldığı · ${sayiMetni(b.k.sayilar.sikayetYapti)} yaptığı`}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {l.satirlar.map((s) => {
          const durum = yerel[s.id] ?? s.durum;
          const d = SIKAYET_DURUM[durum] ?? { ad: durum, ton: "notr" as const };
          const acik = durum !== "kapatildi";
          return (
            <li key={s.id} style={{ ...satirStili, alignItems: "flex-start", flexWrap: "wrap" }}>
              <span style={{ width: 40, height: 40, borderRadius: 999, background: s.yon === "aldi" ? R.kirmiziZemin : R.kul, color: s.yon === "aldi" ? R.kirmizi : R.koyu,
                display: "grid", placeItems: "center", flex: "none" }}><Simge d={IKON.bayrak} /></span>
              <span style={{ display: "flex", flexDirection: "column", gap: 5, flex: "1 1 300px", minWidth: 0 }}>
                <span style={{ fontSize: 14.5, fontWeight: 600 }}>
                  {s.yon === "aldi" ? `${s.tur === "haber" ? "Haberi" : "Yorumu"} şikâyet edildi` : `${s.tur === "haber" ? "Bir haberi" : "Bir yorumu"} şikâyet etti`}
                  {" · "}{SIKAYET_SEBEP[s.sebep] ?? s.sebep}
                </span>
                {s.yorumMetni ? <span style={{ fontSize: 13.5, color: R.gri, lineHeight: 1.45, overflowWrap: "anywhere" }}>“{s.yorumMetni}”{s.yon === "yapti" && s.yazanAd ? ` — ${s.yazanAd}` : ""}</span> : null}
                {s.aciklama ? <span style={{ fontSize: 13, color: R.soluk, overflowWrap: "anywhere" }}>Not: {s.aciklama}</span> : null}
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 10px", fontSize: 12.5, color: R.soluk }}>
                  <Rozet ton={d.ton}>{d.ad}</Rozet>
                  {s.haberBaslik ? (
                    <button type="button" onClick={() => s.haberId && b.api.go("newsDetail", s.haberId)} style={{ border: "none", background: "transparent", padding: 0, color: R.koyu, fontWeight: 600, cursor: "pointer", font: "inherit", fontSize: 12.5 }}>
                      {s.haberBaslik}
                    </button>
                  ) : null}
                  {s.yon === "aldi" && s.bildirenAd ? <span>Bildiren: {s.bildirenAd}</span> : null}
                  <span title={tarihSaat(s.zaman)}>{zamanOnce(s.zaman)}</span>
                </span>
              </span>
              {b.k.yetki.sikayet && acik ? (
                <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => void karar(s.id, "yoksayildi", "Şikâyet yoksayıldı")} style={dugme("ikincil", true)}>Yoksay</button>
                  {durum === "yeni" ? <button type="button" onClick={() => void incele(s.id)} style={dugme("ikincil", true)}>İncele</button> : null}
                  {s.tur === "yorum" ? (
                    <button type="button" style={{ ...dugme("ikincil", true), background: R.sariZemin, color: R.sari }}
                      onClick={() => b.onay("Yorum kaldırılsın mı?", "Şikâyet edilen yorum sitede gizlenir; şikâyet kapanır.", "Kaldır", () => void karar(s.id, "icerik_silindi", "Yorum kaldırıldı"), "neutral")}>
                      Yorumu kaldır
                    </button>
                  ) : null}
                  {s.yon === "aldi" && s.tur === "yorum" && !b.k.ben && !b.k.kurucu ? (
                    <button type="button" style={dugme("tehlike", true)}
                      onClick={() => b.onay("Yorum yasağı verilsin mi?", `${b.k.ad} 7 gün yorum yazamaz; şikâyet edilen yorum kaldırılır.`, "Yasakla", () => void karar(s.id, "kullanici_engellendi", "7 günlük yorum yasağı verildi"), "danger")}>
                      Yorum yasağı
                    </button>
                  ) : null}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </ListeKabugu>
  );
}
