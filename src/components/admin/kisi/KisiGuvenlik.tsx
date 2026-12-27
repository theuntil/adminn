"use client";
/**
 * Kişi › Güvenlik (46): şifre (sıfırlama kodu ya da yeni şifre), giriş e-postası, e-posta doğrulaması, iki adım;
 * açık oturumlar (kimlik servisinin oturum tablosu: tek tek ya da hepsi kapatılır), giriş geçmişi, siteyi
 * kullandığı cihazlar (IP engeli) ve bildirim cihazları.
 */
import React from "react";

import {
  bayrak, cihazAdi, GIRIS_OLAY, GIRIS_YONTEM, KIMLIK_YONTEM, PLATFORM_ADI, sayiMetni, tarihSaat, zamanOnce, type Platform,
} from "@/lib/kisi";
import CihazSimgesi from "@/components/admin/ortak/CihazSimgesi";
import { cihazYap, uaCoz, type Cihaz } from "@/lib/cihaz";
import {
  R, BilgiSatiri, Bos, DahaFazla, IKON, IslemDugmesi, KartBasligi, Rozet, Simge, Uyari, Yukleniyor, cagir, dugme, hata, kart,
  useKisiListesi,
} from "./ortak";
import { EpostaPenceresi, ParolaPenceresi, sifreKoduGonder } from "./KisiPencereler";
import { dogrulamaGonder, dogrulanmisSay, mfaSifirla } from "./KisiGenel";
import type { KisiBaglami } from "./KisiSayfasi";

function ipEngelle(b: KisiBaglami, ip: string, yenile: () => void) {
  b.onay(`${ip} engellensin mi?`, "Bu adresten siteye ve panele erişim kapanır (Erişim › Engeller'den kaldırılır).", "IP'yi engelle", () => {
    void cagir(b.api, "admin_ip_yasakla", { p_ip: ip, p_sebep: `${b.k.ad} hesabı`, p_sure: "", p_not: null })
      .then(() => { b.api.toast("success", "IP engellendi", ip); yenile(); })
      .catch((e) => b.api.toast("error", "IP engellenemedi", hata(e)));
  }, "danger");
}

/* 74: satırlar sade (Wise): platform işareti · ad · tek satır ayrıntı; ilgili Erişim kaydı varsa satır oraya açılır */
const satirStili: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 14, padding: "12px 6px", width: "100%", border: "none", background: "transparent",
  textAlign: "left", font: "inherit", color: R.yazi, borderRadius: 14,
};
const Ok = () => <Simge d="M9 6l6 6-6 6" boyut={16} />;

/** Oturumun ya da girişin cihazı: uygulamada platform (Apple · Android simgesi), sitede tarayıcı ve işletim sistemi */
function cihazBul(kaynak: Platform | null, ua: string | null): Cihaz {
  if (kaynak === "ios" || kaynak === "android") return cihazYap(kaynak, "uygulama");
  return uaCoz(ua);
}

function Oturumlar({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "oturum", true, 50);
  const kapatabilir = b.k.yetki.duzenle && !b.k.ben && !b.k.kurucu;
  const tekKapat = (id: string) => cagir(b.api, "admin_hesap_oturum_kapat", { p_user: b.k.id, p_oturum: id })
    .then(() => { b.api.toast("success", "Oturum kapatıldı", "Cihaz en geç bir saat içinde çıkış yapar."); l.yenile(); return b.yenile(); })
    .catch((e) => b.api.toast("error", "Kapatılamadı", hata(e)));
  const hepsi = () => b.onay("Bütün oturumlar kapatılsın mı?", "Kişi bütün cihazlarda yeniden giriş yapmak zorunda kalır.", "Hepsini kapat", () => {
    void cagir<number>(b.api, "admin_oturumlari_kapat", { p_user: b.k.id })
      .then(() => { b.api.toast("success", "Bütün oturumlar kapatıldı"); l.yenile(); return b.yenile(); })
      .catch((e) => b.api.toast("error", "Kapatılamadı", hata(e)));
  }, "danger");
  return (
    <section style={kart} aria-label="Açık oturumlar">
      <KartBasligi simge={IKON.cihaz} baslik="Açık oturumlar"
        sag={kapatabilir && l.satirlar.length ? <button type="button" onClick={hepsi} style={dugme("tehlike", true)}><Simge d={IKON.cikis} boyut={15} />Hepsini kapat</button> : undefined} />
      {l.okunamadi ? <Uyari ton="uyari">Oturumlar okunamadı.</Uyari> : null}
      {l.hata ? <Uyari ton="kotu">{l.hata}</Uyari> : l.yukleniyor && !l.satirlar.length ? <Yukleniyor satir={2} />
        : !l.satirlar.length && !l.okunamadi ? <Bos simge={IKON.cihaz} baslik="Açık oturum yok" /> : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {l.satirlar.map((o) => {
            const c = cihazBul(o.kaynak, o.ua);
            const ad = o.kaynak !== "web" ? PLATFORM_ADI[o.kaynak] : cihazAdi(o.ua).ad;
            const ic = (
              <>
                <CihazSimgesi isletim={c.isletim} tarayici={c.tarayici} boy={44} />
                <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: "1 1 200px", minWidth: 0 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    {ad}{o.aal === "aal2" ? <Rozet ton="iyi">İki adımla</Rozet> : null}
                  </span>
                  <span style={{ fontSize: 12.5, color: R.soluk }}>
                    {o.ip ? <span translate="no">{o.ip}</span> : "IP yok"} · Giriş {tarihSaat(o.baslangic)} · Son etkinlik {zamanOnce(o.son)}
                  </span>
                </span>
              </>
            );
            return (
              <li key={o.id} style={{ display: "flex", alignItems: "center", gap: 8, borderTop: `1px solid ${R.cizgi}`, flexWrap: "wrap", padding: "2px 0" }}>
                {o.erisim ? (
                  <button type="button" onClick={() => b.api.go("blocks", o.erisim)} style={{ ...satirStili, cursor: "pointer", flex: "1 1 300px" }}
                    aria-label={`${ad} — Erişim kaydını aç`}>
                    {ic}<span style={{ color: R.soluk, flex: "none" }}><Ok /></span>
                  </button>
                ) : <span style={{ ...satirStili, flex: "1 1 300px" }}>{ic}</span>}
                <span style={{ display: "flex", gap: 6, paddingRight: 4 }}>
                  {b.k.yetki.ip && o.ip ? <button type="button" onClick={() => ipEngelle(b, o.ip as string, l.yenile)} style={dugme("ikincil", true)}>IP'yi engelle</button> : null}
                  {kapatabilir ? <IslemDugmesi tur="tehlike" calis={() => tekKapat(o.id)}>Kapat</IslemDugmesi> : null}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <DahaFazla l={l} />
    </section>
  );
}

function GirisGecmisi({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "giris", true, 20);
  return (
    <section style={kart} aria-label="Giriş geçmişi">
      <KartBasligi simge={IKON.anahtar} baslik="Giriş geçmişi" />
      {l.hata ? <Uyari ton="kotu">{l.hata}</Uyari> : l.yukleniyor && !l.satirlar.length ? <Yukleniyor satir={3} />
        : !l.satirlar.length ? <Bos simge={IKON.anahtar} baslik="Henüz giriş kaydı yok" /> : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {l.satirlar.map((g) => {
            const baslik = `${GIRIS_OLAY[g.olay] ?? g.olay}${g.yontem ? ` · ${GIRIS_YONTEM[g.yontem] ?? g.yontem}` : ""}`;
            const ic = (
              <>
                {g.kaynak ? <CihazSimgesi isletim={cihazBul(g.kaynak, null).isletim} tarayici={null} boy={36} /> : (
                  <span style={{ width: 36, height: 36, borderRadius: 999, background: g.basarili ? R.yesilZemin : R.kirmiziZemin, color: g.basarili ? R.koyu : R.kirmizi,
                    display: "grid", placeItems: "center", flex: "none" }}><Simge d={g.basarili ? IKON.tamam : IKON.kapat} boyut={16} kalin={2.2} /></span>
                )}
                <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 14.5, fontWeight: 600, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    {baslik}{!g.basarili ? <Rozet ton="kotu">Başarısız</Rozet> : null}
                  </span>
                  <span style={{ fontSize: 12.5, color: R.soluk }}>
                    {[g.kaynak ? PLATFORM_ADI[g.kaynak] : null, tarihSaat(g.zaman), g.ag].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </>
            );
            return (
              <li key={g.id} style={{ borderTop: `1px solid ${R.cizgi}`, padding: "2px 0" }}>
                {g.erisim ? (
                  <button type="button" onClick={() => b.api.go("blocks", g.erisim)} style={{ ...satirStili, cursor: "pointer" }} aria-label={`${baslik} — Erişim kaydını aç`}>
                    {ic}<span style={{ color: R.soluk, flex: "none" }}><Ok /></span>
                  </button>
                ) : <span style={satirStili}>{ic}</span>}
              </li>
            );
          })}
        </ul>
      )}
      <DahaFazla l={l} />
    </section>
  );
}

function Cihazlar({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "cihaz", true, 20);
  return (
    <section style={kart} aria-label="Kullandığı cihazlar">
      <KartBasligi simge={IKON.dunya} baslik="Kullandığı cihazlar" />
      {l.hata ? <Uyari ton="kotu">{l.hata}</Uyari> : l.yukleniyor && !l.satirlar.length ? <Yukleniyor satir={2} />
        : !l.satirlar.length ? <Bos simge={IKON.dunya} baslik="Henüz kayıt yok" /> : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {l.satirlar.map((c) => {
            const ad = [c.tarayici, c.isletim].filter(Boolean).join(" · ") || cihazAdi(c.ua).ad;
            return (
              <li key={c.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 6px", borderTop: `1px solid ${R.cizgi}`, flexWrap: "wrap" }}>
                <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 14, background: R.kul, display: "grid", placeItems: "center", flex: "none", fontSize: 20 }}>
                  {bayrak(c.ulke) || <Simge d={IKON.dunya} />}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: "1 1 220px", minWidth: 0 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    {ad}{c.engelli ? <Rozet ton="kotu">IP engelli</Rozet> : null}
                  </span>
                  <span style={{ fontSize: 12.5, color: R.soluk }}>
                    {c.ip ? <span translate="no">{c.ip}</span> : "IP yok"} · {sayiMetni(c.ziyaret)} ziyaret · Son {zamanOnce(c.son)}
                  </span>
                </span>
                {b.k.yetki.ip && c.ip && !c.engelli ? <button type="button" onClick={() => ipEngelle(b, c.ip as string, l.yenile)} style={dugme("ikincil", true)}>IP'yi engelle</button> : null}
              </li>
            );
          })}
        </ul>
      )}
      <DahaFazla l={l} />
    </section>
  );
}

function BildirimCihazlari({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "bildirim_cihaz", true, 20);
  if (!l.yukleniyor && !l.satirlar.length && !l.hata) return null;
  return (
    <section style={kart} aria-label="Bildirim cihazları">
      <KartBasligi simge={IKON.zil} baslik="Bildirim cihazları" />
      {l.hata ? <Uyari ton="kotu">{l.hata}</Uyari> : l.yukleniyor && !l.satirlar.length ? <Yukleniyor satir={1} /> : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {l.satirlar.map((d) => {
            const durum = d.durduruldu ? ["Durduruldu", "uyari"] as const : !d.aktif ? ["Jeton geçersiz", "kotu"] as const : !d.bildirimAcik ? ["Kapalı", "notr"] as const : ["Açık", "iyi"] as const;
            return (
              <li key={d.id} style={{ borderTop: `1px solid ${R.cizgi}` }}>
                <button type="button" onClick={() => b.api.go("notifications", `device:${d.id}`)}
                  style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", width: "100%", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", font: "inherit", color: R.yazi }}>
                  {d.platform === "ios" || d.platform === "android"
                    ? <CihazSimgesi isletim={d.platform} tarayici="uygulama" boy={44} />
                    : <span style={{ width: 44, height: 44, borderRadius: 14, background: R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}><Simge d={IKON.cihaz} /></span>}
                  <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{d.platform === "ios" ? "iOS uygulaması" : d.platform === "android" ? "Android uygulaması" : "Web tarayıcısı"}{d.surum ? ` · ${d.surum}` : ""}</span>
                    <span style={{ fontSize: 12.5, color: R.soluk }}>{d.sehir ?? "Şehir seçilmedi"} · Son görülme {zamanOnce(d.son)}</span>
                  </span>
                  <Rozet ton={durum[1]}>{durum[0]}</Rozet>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <DahaFazla l={l} />
    </section>
  );
}

export default function KisiGuvenlik({ b }: { b: KisiBaglami }) {
  const { k } = b;
  const [pencere, setPencere] = React.useState<"parola" | "eposta" | null>(null);
  const yonet = k.yetki.duzenle && !k.ben && !k.kurucu;
  /* 47: şifre ve giriş e-postası — ekip üyesinde yalnız sahip (veritabanı da aynı kuralı uygular) */
  const kimlik = yonet && k.yetki.kimlik;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {k.ben ? <Uyari ton="bilgi">Bu senin hesabın: şifre, e-posta ve oturumlar Profil › Güvenlik'ten yönetilir.</Uyari> : null}
      {k.kurucu && !k.ben ? <Uyari ton="bilgi">Kurucunun şifresini, e-postasını ve oturumlarını yalnız kendisi değiştirir.</Uyari> : null}
      <section style={kart} aria-label="Giriş ve kimlik">
        <KartBasligi simge={IKON.kalkan} baslik="Giriş ve kimlik" alt={`Son giriş: ${k.kimlikOkunamadi ? "okunamadı" : k.sonGiris ? `${tarihSaat(k.sonGiris)} (${zamanOnce(k.sonGiris)})` : "hiç giriş yapmadı"}`} />
        <div>
          <BilgiSatiri simge={IKON.anahtar} ad="Şifre" deger="Gizli"
            alt={yonet && !kimlik ? "Ekip üyesinin şifresini yalnız sahip belirler; sıfırlama kodu kişinin kendi e-postasına gider."
              : k.postaAcik ? "Sıfırlama kodu kişinin e-postasına gider; kod 10 dakika geçerli." : "E-posta gönderimi kapalı: sıfırlama kodu gitmez, yeni şifre belirleyebilirsin."}
            eylem={yonet ? (
              <>
                {k.postaAcik && k.eposta ? <IslemDugmesi simge={IKON.gonder} calis={() => sifreKoduGonder(b)}>Sıfırlama kodu gönder</IslemDugmesi> : null}
                {kimlik ? <button type="button" onClick={() => setPencere("parola")} style={dugme("ikincil", true)}><Simge d={IKON.kilit} boyut={15} />Yeni şifre belirle</button> : null}
              </>
            ) : undefined} />
          <BilgiSatiri simge={IKON.posta} ad="Giriş e-postası" deger={k.eposta ? <span translate="no">{k.eposta}</span> : "Yok"}
            alt={k.epostaDogrulandi ? `Doğrulandı · ${tarihSaat(k.epostaDogrulandi)}` : k.sonDogrulamaPostasi ? `Doğrulanmadı · son bağlantı ${zamanOnce(k.sonDogrulamaPostasi)}` : "Doğrulanmadı"}
            eylem={k.yetki.duzenle ? (
              <>
                {!k.epostaDogrulandi && k.eposta && k.dogrulamaPostasiAcik ? <IslemDugmesi simge={IKON.gonder} calis={() => dogrulamaGonder(b)}>Doğrulama bağlantısı</IslemDugmesi> : null}
                {!k.epostaDogrulandi && k.eposta ? <button type="button" onClick={() => dogrulanmisSay(b)} style={dugme("ikincil", true)}>Doğrulanmış say</button> : null}
                {kimlik ? <button type="button" onClick={() => setPencere("eposta")} style={dugme("ikincil", true)} aria-label="Giriş e-postasını değiştir">Değiştir</button> : null}
              </>
            ) : undefined} />
          <BilgiSatiri simge={IKON.kalkan} ad="İki adımlı doğrulama" deger={k.mfa ? "Açık" : "Kapalı"}
            alt={k.mfa ? "Girişte doğrulama uygulamasının kodu istenir. Telefonunu kaybettiyse sıfırla." : "Kişi kendi hesabından açar; yönetici açamaz."}
            eylem={k.yetki.duzenle && k.mfa && !k.ben ? <button type="button" onClick={() => mfaSifirla(b)} style={dugme("ikincil", true)}>Sıfırla</button> : undefined} />
          <BilgiSatiri simge={IKON.baglanti} ad="Giriş yöntemleri"
            deger={k.yontemler.length ? k.yontemler.map((y) => KIMLIK_YONTEM[y] ?? y).join(" · ") : k.kimlikOkunamadi ? "Okunamadı" : "Kayıtlı yöntem yok"}
            alt={k.sonBasariliGiris ? `Kayıtlı son başarılı giriş ${zamanOnce(k.sonBasariliGiris)}` : undefined} />
        </div>
      </section>
      <Oturumlar b={b} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: 20, alignItems: "start" }}>
        <GirisGecmisi b={b} />
        <Cihazlar b={b} />
      </div>
      <BildirimCihazlari b={b} />
      {pencere === "parola" ? <ParolaPenceresi b={b} kapat={() => setPencere(null)} /> : null}
      {pencere === "eposta" ? <EpostaPenceresi b={b} kapat={() => setPencere(null)} /> : null}
    </div>
  );
}
