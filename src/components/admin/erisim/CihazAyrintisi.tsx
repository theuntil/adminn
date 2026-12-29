"use client";
/**
 * 66 — ERİŞİM › ZİYARETÇİ AYRINTISI (/erisim/<cihaz>): cihaz (platform, tarayıcı, IP, ülke, ilk ve son görülme),
 * bağlı hesap (avatar, kullanıcı adı, son giriş, kayıt), girdiği sayfalar (güne göre), kullandığı IP'ler,
 * ilişkili girişler (aynı IP'yi ya da aynı hesabı kullanan öbür cihazlar) ve doğrudan engelleme.
 * 67: Bildirimler ve Yapay zekâ ile aynı düzen — üstte kimlik kartı ve işlemler, ortak özet kartları (ziyaret, sayfa,
 * IP, ilişkili), altında iki eşit sütun: hesap · cihaz (hesap yoksa cihaz · IP'ler), girişler · IP'ler ve ilişkili girişler.
 * Şu an sitedeyse 15 sn'de bir tazelenir. Uç: admin_erisim_cihaz; engel: admin_ip_yasakla / admin_ip_kaldir,
 * admin_set_active, admin_yorum_yasagi_koy / admin_yorum_yasagi_kaldir.
 */
import React from "react";

import CihazSimgesi from "@/components/admin/ortak/CihazSimgesi";
import { cagir, CanliNokta, CihazSatiri, HesapAvatari, ipEngelle, type ErisimApi } from "./ortak";
import { Bos, hata, IKON, IslemDugmesi, Rozet, Simge, Yukleniyor } from "@/components/admin/kisi/ortak";
import { GIRIS_OLAY, GIRIS_YONTEM } from "@/lib/kisi";
import { Bolum, Izgara } from "@/components/admin/ortak/Bolum";
import OzetKartlari from "@/components/admin/ortak/OzetKartlari";
import { ayrintiOku, cihazOf, gunlereBol, yolEtiketi, zamanMetni, type ErisimAyrinti } from "@/lib/erisim";

const TAZELEME_MS = 15_000;
const KAYNAK_ADI = { web: "Web", ios: "iOS uygulaması", android: "Android uygulaması" } as const;
const ROL_ADI: Record<string, string> = { reader: "Okur", admin: "Yönetici", author: "Yazar", editor: "Editör", reklam: "Reklam" };
const SAG = "M9 6l6 6-6 6";
/** Hesabın kişi sayfası: okur → Kullanıcılar, yazar → Yazarlar, ekip (yönetici, editör, reklam) → Ekip */
function kisiSayfasi(rol: string | null | undefined): string {
  if (!rol || rol === "reader") return "userDetail";
  if (rol === "author") return "authorDetail";
  return "teamMember";
}
const sayi = (n: number) => n.toLocaleString("tr-TR");
const SAYFA = "M7 3h7l5 5v13H7zM14 3v5h5";

const tarih = (t: string | null) => {
  if (!t) return "—";
  const d = new Date(t);
  return Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
};

const kisaTarih = (t: string) => {
  const d = new Date(t);
  return Number.isFinite(d.getTime()) ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
};

const gunTarihi = (t: string | null) => {
  if (!t) return "";
  const d = new Date(t);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "";
};

export default function CihazAyrintisi({ api, cihaz }: { api: ErisimApi; cihaz: string }) {
  const [a, setA] = React.useState<ErisimAyrinti | null>(null);
  const [sorun, setSorun] = React.useState<string | null>(null);
  const istek = React.useRef(0);

  const getir = React.useCallback(async () => {
    const n = ++istek.current;
    try {
      const r = ayrintiOku(await cagir(api, "admin_erisim_cihaz", { p_cihaz: cihaz }));
      if (n !== istek.current) return;
      if (!r) { setSorun("Kayıt okunamadı"); return; }
      setSorun(null); setA(r);
    } catch (e) {
      if (n === istek.current) setSorun(hata(e));
    }
  }, [api, cihaz]);

  React.useEffect(() => { setA(null); setSorun(null); void getir(); }, [getir]);
  const canli = !!a?.cihaz.canli;
  React.useEffect(() => {
    if (!canli) return;
    const t = window.setInterval(() => { if (document.visibilityState === "visible") void getir(); }, TAZELEME_MS);
    return () => window.clearInterval(t);
  }, [canli, getir]);

  if (!a) {
    return (
      <div className="kb-er">
        <Bolum>{sorun ? <Bos simge={IKON.dunya} baslik="Ziyaretçi bulunamadı" metin={sorun} /> : <Yukleniyor satir={4} />}</Bolum>
      </div>
    );
  }

  const c = cihazOf(a.cihaz);
  const h = a.hesap;
  const baslik = h ? h.ad : a.cihaz.ip ?? c.ad;
  const bitti = () => { void getir(); };

  /* ── engel eylemleri ── */
  const ipKaldir = () => {
    const id = a.engel.ip?.id;
    if (!id) return;
    api.confirm("IP engeli kaldırılsın mı?", a.cihaz.ip ?? "", "Engeli kaldır", () => {
      void cagir(api, "admin_ip_kaldir", { p_id: id }).then(() => { api.toast("success", "Engel kaldırıldı", a.cihaz.ip ?? ""); api.yenile?.(); bitti(); },
        (e) => api.toast("error", "Kaldırılamadı", e as Error));
    }, "neutral");
  };
  const hesapKapat = (kapat: boolean) => {
    if (!h) return;
    const yap = () => void cagir(api, "admin_set_active", { p_user_id: h.id, p_active: !kapat })
      .then(() => { api.toast("success", kapat ? "Hesap kapatıldı" : "Hesap açıldı", h.ad); api.yenile?.(); bitti(); }, (e) => api.toast("error", "Yapılamadı", e as Error));
    if (kapat) api.confirm(`${h.ad} hesabı kapatılsın mı?`, "Giriş yapamaz.", "Hesabı kapat", yap, "danger"); else yap();
  };
  const yorumYasagi = (koy: boolean) => {
    if (!h) return;
    if (!koy) {
      void cagir(api, "admin_yorum_yasagi_kaldir", { p_user: h.id }).then(() => { api.toast("success", "Yorum yasağı kalktı", h.ad); api.yenile?.(); bitti(); },
        (e) => api.toast("error", "Yapılamadı", e as Error));
      return;
    }
    const uygula = (sure: string, sebep: string) => {
      const gun = sure === "1 gün" ? 1 : sure === "7 gün" ? 7 : sure === "30 gün" ? 30 : 3650;
      void cagir(api, "admin_yorum_yasagi_koy", { p_user: h.id, p_gun: gun, p_sebep: sebep.trim() || null })
        .then(() => { api.toast("success", "Yorum yasağı kondu", h.ad); api.yenile?.(); bitti(); }, (e) => api.toast("error", "Yapılamadı", e as Error));
    };
    if (!api.modal) { api.confirm(`${h.ad} yorum yazamasın mı?`, "", "Yasakla", () => uygula("7 gün", ""), "danger"); return; }
    api.modal({
      title: `${h.ad} yorum yazamasın mı?`, confirm: "Yasakla", tone: "danger",
      fields: [{ key: "sure", label: "Süre", type: "seg", options: ["1 gün", "7 gün", "30 gün", "Süresiz"], value: "7 gün" }, { key: "sebep", label: "Sebep", type: "text", placeholder: "İsteğe bağlı" }],
      onConfirm: (v) => { uygula(String(v.sure ?? "7 gün"), String(v.sebep ?? "")); },
    });
  };

  const gunler = gunlereBol(a.ziyaretler);
  const anaIp = a.cihaz.ip;
  const engelliIp = a.ipler.filter((x) => x.engelli).length;
  const ayniHesap = a.ilgili.filter((x) => x.neden === "hesap").length;
  const eylemVar = (anaIp && a.yetki.ip) || (h && a.yetki.hesap);

  const cihazKarti = (
    <Bolum baslik="Cihaz">
      <dl className="kb-er-dl">
        <div><dt>Cihaz</dt><dd>{c.ad}</dd></div>
        <div><dt>Kaynak</dt><dd>{KAYNAK_ADI[a.cihaz.kaynak]}</dd></div>
        <div><dt>IP</dt><dd className="kb-er-mono">{anaIp ?? "—"}</dd></div>
        <div><dt>Ülke</dt><dd>{a.cihaz.ulke ?? "—"}</dd></div>
        <div><dt>İlk görülme</dt><dd>{tarih(a.cihaz.ilk)}</dd></div>
        <div><dt>Son görülme</dt><dd>{tarih(a.cihaz.son)}</dd></div>
      </dl>
    </Bolum>
  );
  const ipKarti = (
    <Bolum liste baslik="IP adresleri" sag={a.ipler.length ? <span className="kb-er-sayac">{sayi(a.ipler.length)}</span> : null}>
      <IpListesi a={a} api={api} bitti={bitti} />
    </Bolum>
  );
  const ilgiliKarti = (
    <Bolum liste baslik="İlişkili girişler" sag={a.ilgili.length ? <span className="kb-er-sayac">{sayi(a.ilgili.length)}</span> : null}>
      {!a.ilgili.length ? <Bos simge={IKON.baglanti} baslik="İlişkili giriş yok" /> : (
        <div role="list">
          {a.ilgili.map((s) => (
            <div role="listitem" key={s.cihaz}>
              <CihazSatiri s={s} ac={() => api.go("blocks", s.cihaz)}
                ek={<span className="kb-er-cip" data-ton={s.neden === "hesap" ? "bilgi" : "notr"}>{s.neden === "hesap" ? "Aynı hesap" : "Aynı IP"}</span>} />
            </div>
          ))}
        </div>
      )}
    </Bolum>
  );

  return (
    <div className="kb-er">
      <section className="kb-bl kb-er-hero" aria-label={baslik}>
        <div className="kb-er-hero-ust">
          <CihazSimgesi isletim={c.isletim} tarayici={c.tarayici} boy={60} />
          <div className="kb-er-hero-metin">
            <h1 className="kb-er-hero-ad" data-ip={h ? "0" : "1"}>{baslik}</h1>
            <span className="kb-er-hero-alt">{[c.ad, h ? anaIp : null, a.cihaz.ulke, KAYNAK_ADI[a.cihaz.kaynak]].filter(Boolean).join(" · ")}</span>
          </div>
          <div className="kb-er-hero-durum">
            {canli ? <span className="kb-er-canli kb-er-canli-buyuk"><CanliNokta boy={9} />Şu an{a.cihaz.yol ? ` · ${yolEtiketi(a.cihaz.yol)}` : ""}</span>
              : <span className="kb-er-zaman">{zamanMetni(a.cihaz.son)}</span>}
          </div>
        </div>
        {eylemVar || a.engel.ip || a.engel.hesapKapali || a.engel.yorumYasagi ? (
          <div className="kb-er-hero-alt-satir">
            <div className="kb-er-eylemler">
              {anaIp && a.yetki.ip ? (a.engel.ip
                ? <IslemDugmesi tur="ikincil" simge={IKON.engel} calis={ipKaldir}>IP engelini kaldır</IslemDugmesi>
                : <IslemDugmesi tur="tehlike" simge={IKON.engel} calis={() => ipEngelle(api, anaIp, bitti)}>IP&apos;yi engelle</IslemDugmesi>) : null}
              {h && a.yetki.hesap ? (a.engel.hesapKapali
                ? <IslemDugmesi tur="ikincil" simge={IKON.kisi} calis={() => hesapKapat(false)}>Hesabı aç</IslemDugmesi>
                : <IslemDugmesi tur="tehlike" simge={IKON.kilit} calis={() => hesapKapat(true)}>Hesabı kapat</IslemDugmesi>) : null}
              {h && a.yetki.hesap ? (a.engel.yorumYasagi
                ? <IslemDugmesi tur="ikincil" simge={IKON.yorum} calis={() => yorumYasagi(false)}>Yorum yasağını kaldır</IslemDugmesi>
                : <IslemDugmesi tur="ikincil" simge={IKON.yorum} calis={() => yorumYasagi(true)}>Yorum yasağı</IslemDugmesi>) : null}
            </div>
            {a.engel.ip || a.engel.hesapKapali || a.engel.yorumYasagi ? (
              <div className="kb-er-engel-cipleri">
                {a.engel.ip ? <Rozet ton="kotu">IP engelli{a.engel.ip.bitis ? ` · bitiş ${kisaTarih(a.engel.ip.bitis)}` : ""}</Rozet> : null}
                {a.engel.hesapKapali ? <Rozet ton="kotu">Hesap kapalı</Rozet> : null}
                {a.engel.yorumYasagi ? <Rozet ton="uyari">Yorum yasağı</Rozet> : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <OzetKartlari etiket="Ziyaretçi özeti" kartlar={[
        { anahtar: "ziyaret", etiket: "Ziyaret", deger: sayi(a.cihaz.ziyaret), vurgu: true, ikon: IKON.goz,
          aciklama: a.cihaz.ilk ? `İlk görülme ${gunTarihi(a.cihaz.ilk)}` : undefined },
        { anahtar: "sayfa", etiket: "Sayfa", deger: sayi(a.ziyaretler.length), ikon: SAYFA,
          aciklama: gunler.length ? `${sayi(gunler.length)} günde` : "Sayfa geçmişi yok" },
        { anahtar: "ip", etiket: "IP adresi", deger: sayi(a.ipler.length), ikon: IKON.dunya, ton: engelliIp ? "#FBE9EA" : undefined,
          aciklama: engelliIp ? `${sayi(engelliIp)} engelli` : "Engel yok" },
        { anahtar: "ilgili", etiket: "İlişkili", deger: sayi(a.ilgili.length), ikon: IKON.baglanti,
          aciklama: a.ilgili.length ? `${sayi(ayniHesap)} aynı hesap · ${sayi(a.ilgili.length - ayniHesap)} aynı IP` : "Başka cihaz yok" },
      ]} />

      <Izgara>
        {h ? (
          <Bolum baslik="Hesap">
            {/* 76: profil önizlemesi — solda avatar, sağda ad; basınca kişinin sayfası (okur · yazar · ekip) */}
            <button type="button" className="kb-er-profil" onClick={() => api.go(kisiSayfasi(h.rol), h.id)}
              aria-label={`${h.ad}, ${ROL_ADI[h.rol ?? "reader"] ?? "Okur"} sayfasını aç`}>
              <HesapAvatari ad={h.ad} avatarKey={h.avatarKey} boy={48} />
              <span className="kb-er-profil-metin">
                <strong>{h.ad}</strong>
                <span>{[h.kullaniciAdi ? `@${h.kullaniciAdi}` : null, ROL_ADI[h.rol ?? "reader"] ?? h.rol, h.aktif ? null : "Kapalı"].filter(Boolean).join(" · ")}</span>
              </span>
              <Simge d={SAG} boyut={18} />
            </button>
            {/* 74: bu cihazdan giriş ve kayıtlar (olay · yöntem, zaman) — profil önizlemesinin altında, en çok altı */}
            {a.girisler.length ? (
              <ul className="kb-er-girisler" aria-label="Bu cihazdan girişler">
                {a.girisler.slice(0, 6).map((g, i) => (
                  <li key={`${g.zaman}-${i}`}>
                    <span>{GIRIS_OLAY[g.olay] ?? g.olay}{g.yontem ? ` · ${GIRIS_YONTEM[g.yontem] ?? g.yontem}` : ""}</span>
                    <span className="kb-er-soluk">{tarih(g.zaman)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Bolum>
        ) : cihazKarti}
        {h ? cihazKarti : ipKarti}
      </Izgara>

      <Izgara>
        <Bolum baslik="Girişler" sag={a.ziyaretler.length ? <span className="kb-er-sayac">{sayi(a.ziyaretler.length)}</span> : null}>
          {!gunler.length ? <Bos simge={IKON.saat} baslik="Sayfa geçmişi yok" /> : (
            <div className="kb-er-gunler" tabIndex={0} aria-label="Girişler">
              {gunler.map((g) => (
                <div key={g.gun} className="kb-er-gun">
                  <h3>{g.gun}</h3>
                  <ol>
                    {g.satirlar.map((z, i) => (
                      <li key={`${z.zaman}-${i}`}>
                        <span className="kb-er-saat">{new Date(z.zaman).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</span>
                        <span className="kb-er-yol">{yolEtiketi(z.yol)}</span>
                        {z.ip && z.ip !== anaIp ? <span className="kb-er-mono kb-er-soluk">{z.ip}</span> : null}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </Bolum>
        {h ? <div className="kb-er-sutun">{ipKarti}{ilgiliKarti}</div> : ilgiliKarti}
      </Izgara>
    </div>
  );
}

function IpListesi({ a, api, bitti }: { a: ErisimAyrinti; api: ErisimApi; bitti: () => void }) {
  if (!a.ipler.length) return <Bos simge={IKON.dunya} baslik="IP kaydı yok" />;
  return (
    <ul className="kb-er-ipler">
      {a.ipler.map((x) => (
        <li key={x.ip} className="kb-bl-satir">
          <span className="kb-bl-simge kb-er-ip-simge" aria-hidden><Simge d={IKON.dunya} boyut={18} /></span>
          <span className="kb-bl-satir-metin">
            <span className="kb-bl-satir-baslik kb-er-mono">{x.ip}</span>
            <span className="kb-bl-satir-alt">{sayi(x.sayi)} giriş · {zamanMetni(x.son)}</span>
          </span>
          {x.engelli ? <Rozet ton="kotu">Engelli</Rozet>
            : a.yetki.ip ? <IslemDugmesi tur="ikincil" calis={() => ipEngelle(api, x.ip, bitti)}>Engelle</IslemDugmesi> : null}
        </li>
      ))}
    </ul>
  );
}
