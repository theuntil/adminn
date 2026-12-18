"use client";
/**
 * Kişi › Genel (46; 49: öncelik sırası) —
 *   1 Durum: hesap (etkin, kapalı, yorum yasağı), son giriş ve açık oturumlar (→ Güvenlik), son etkinlik (→ Etkinlik), bülten
 *   2 Hesap bilgileri: ad, kullanıcı adı, giriş e-postası ve doğrulaması, telefon, şehir, katıldığı tarih
 *   3 (yazar) Yazarlık: haber ve takipçi sayısı (→ Yazarlık), yazar ayarları, biyografi
 *   4 Son etkinlik: sayılar ve son altı hareket
 *   5 Hesabı kısıtla
 */
import React from "react";

import { izinVar } from "@/lib/yetki";
import { eylemAdi } from "@/lib/kayitlar";
import {
  dogrulamaSonucu, etkinlikMetni, sayiMetni, tarihKisa, tarihSaat, uyelikSuresi, zamanOnce, type SosyalAnahtar,
} from "@/lib/kisi";
import { Anahtar } from "@/components/admin/bildirim/ortak";
import {
  R, BilgiSatiri, IKON, IslemDugmesi, KartBasligi, Rozet, Simge, Yukleniyor, cagir, dugme, hata, kart, useKisiListesi,
} from "./ortak";
import { EngelPenceresi, SilPenceresi } from "./KisiPencereler";
import { ETKINLIK_SIMGE } from "./KisiListeler";
import type { KisiBaglami } from "./KisiSayfasi";

const SOSYAL_AD: Record<SosyalAnahtar, string> = {
  x: "X", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok", linkedin: "LinkedIn", website: "Web sitesi",
};

export function dogrulamaGonder(b: KisiBaglami): Promise<void> {
  return cagir(b.api, "admin_eposta_dogrulama_gonder", { p_user: b.k.id })
    .then((r) => { const d = dogrulamaSonucu(r); b.api.toast(d.tamam ? "success" : "info", d.baslik, d.metin); return b.yenile(); })
    .catch((e) => b.api.toast("error", "Gönderilemedi", hata(e)));
}

export function dogrulanmisSay(b: KisiBaglami): void {
  b.onay("E-posta doğrulanmış sayılsın mı?", `${b.k.eposta ?? ""} adresinin kişiye ait olduğundan eminsen onayla. Kayıtlara geçer.`, "Doğrulanmış say", () => {
    void cagir(b.api, "admin_eposta_dogrula", { p_user: b.k.id })
      .then(() => { b.api.toast("success", "E-posta doğrulandı"); return b.yenile(); })
      .catch((e) => b.api.toast("error", "Doğrulanamadı", hata(e)));
  }, "neutral");
}

export function mfaSifirla(b: KisiBaglami): void {
  b.onay("İki adımlı doğrulama sıfırlansın mı?", "Telefonunu kaybetmişse kullanılır. Bir sonraki girişte doğrulamayı yeniden kurar.", "Sıfırla", () => {
    void cagir(b.api, "admin_mfa_sifirla", { p_user: b.k.id })
      .then(() => { b.api.toast("success", "İki adımlı doğrulama sıfırlandı"); return b.yenile(); })
      .catch((e) => b.api.toast("error", "Sıfırlanamadı", hata(e)));
  }, "danger");
}

function adSoyadAlt(gorunen: string, isim: string | null, soyad: string | null): string | undefined {
  const tam = [isim, soyad].filter(Boolean).join(" ");
  return tam && tam.toLocaleLowerCase("tr") !== gorunen.toLocaleLowerCase("tr") ? `Ad soyad: ${tam}` : undefined;
}

function SonEtkinlik({ b }: { b: KisiBaglami }) {
  const l = useKisiListesi(b.api, b.k.id, "etkinlik", true, 6);
  const s = b.k.sayilar;
  const sayilar = ([[s.yorum, "yorum"], [s.begeni, "beğeni"], [s.kayit, "kayıt"], [s.takip, "takip"]] as const)
    .filter(([n]) => n > 0).map(([n, ad]) => `${sayiMetni(n)} ${ad}`);
  return (
    <section style={kart} aria-label="Son etkinlik">
      <KartBasligi simge={IKON.saat} baslik="Son etkinlik"
        alt={sayilar.length ? sayilar.join(" · ") : "Yorum, beğeni, kayıt, takip, giriş ve panel işlemleri"}
        sag={<button type="button" onClick={() => b.git("etkinlik")} style={dugme("ikincil", true)}>Tümü<Simge d={IKON.ok} boyut={14} /></button>} />
      {l.yukleniyor && !l.satirlar.length ? <Yukleniyor satir={3} /> : l.hata ? <span style={{ color: R.kirmizi, fontSize: 14 }}>{l.hata}</span>
        : !l.satirlar.length ? <span style={{ color: R.soluk, fontSize: 14 }}>Henüz bir hareket yok.</span> : (
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
          {l.satirlar.map((e) => (
            <li key={e.anahtar} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderTop: `1px solid ${R.cizgi}` }}>
              <span style={{ width: 34, height: 34, borderRadius: 999, background: e.basarili === false ? R.kirmiziZemin : R.kul, color: e.basarili === false ? R.kirmizi : R.koyu,
                display: "grid", placeItems: "center", flex: "none" }}><Simge d={ETKINLIK_SIMGE[e.tur] ?? IKON.saat} boyut={16} /></span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 14, lineHeight: 1.4, overflowWrap: "anywhere" }}>{etkinlikMetni(e, eylemAdi)}</span>
                <span style={{ fontSize: 12.5, color: R.soluk }} title={tarihSaat(e.zaman)}>{zamanOnce(e.zaman)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Yazarlik({ b }: { b: KisiBaglami }) {
  const { k, api } = b;
  const s = k.sayilar;
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const degis = (kod: string, uc: string, arg: Record<string, unknown>, ileti: string) => {
    setMesgul(kod);
    void cagir(api, uc, arg).then(() => { api.toast("success", ileti); return b.yenile(); })
      .catch((e) => api.toast("error", "Kaydedilemedi", hata(e))).finally(() => setMesgul(null));
  };
  const satir = (kod: string, simge: string, ad: string, alt: string, acik: boolean, uc: string, arg: (v: boolean) => Record<string, unknown>, ileti: (v: boolean) => string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderTop: `1px solid ${R.cizgi}` }}>
      <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
        <Simge d={simge} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{ad}</span>
        <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{alt}</span>
      </span>
      {mesgul === kod ? <span className="kb-donen" aria-hidden="true" /> : null}
      <Anahtar acik={acik} kilitli={!k.yetki.ekip || mesgul !== null} etiket={ad} degis={(v) => degis(kod, uc, arg(v), ileti(v))} />
    </div>
  );
  return (
    <section style={kart} aria-label="Yazarlık">
      <KartBasligi simge={IKON.kalem} baslik="Yazarlık" alt={k.yetki.ekip ? "Ayar değişikliği hemen geçerli olur." : "Ayarları değiştirmek için ekip yönetimi izni gerekir."}
        sag={k.yetki.ekip ? <button type="button" onClick={() => b.git("yetki")} style={dugme("ikincil", true)}>Roller ve izinler<Simge d={IKON.ok} boyut={14} /></button> : undefined} />
      <div>
        <BilgiSatiri simge={IKON.belge} ad="Haberler" deger={`${sayiMetni(s.haber)} haber`}
          alt={`${sayiMetni(s.haberYayinda)} yayında${s.haberTum > s.haber ? ` · ${sayiMetni(s.haberTum - s.haber)} çöpte` : ""}`}
          git={k.yetki.haber ? () => b.git("haber") : undefined} gitAd={`Haberler: ${sayiMetni(s.haber)} — Haberlerini aç`} />
        <BilgiSatiri simge={IKON.kisi} ad="Takipçiler" deger={`${sayiMetni(s.takipci)} takipçi`}
          git={() => b.git("takipci")} gitAd={`Takipçiler: ${sayiMetni(s.takipci)} — Takipçilerini aç`} />
        {satir("gorunur", IKON.goz, "Yazarlar sayfasında görünür", "Sitedeki yazarlar listesinde ve ana sayfa yazar şeridinde yer alır.", k.yazarlarSayfasinda,
          "admin_yazar_gorunurluk", (v) => ({ p_user_id: k.id, p_gorunur: v }), (v) => v ? "Yazarlar sayfasında görünür" : "Yazarlar sayfasından gizlendi")}
        {satir("dogrudan", IKON.gonder, "Onaysız yayın", "Haberleri onaya düşmeden yayımlanır.", k.dogrudanYayin,
          "admin_yazar_yetki", (v) => ({ p_user_id: k.id, p_dogrudan: v }), (v) => v ? "Onaysız yayın açıldı" : "Haberleri onaya düşecek")}
        {satir("istatistik", IKON.grafik, "Kendi istatistiklerini görür", "Okunma, beğeni ve takipçi sayılarını panelde görür.", k.istatistikGorebilir,
          "admin_yazar_istatistik", (v) => ({ p_user_id: k.id, p_gorebilir: v }), (v) => v ? "İstatistikler açıldı" : "İstatistikler kapatıldı")}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}>
        <span style={{ fontSize: 13, color: R.soluk, fontWeight: 600 }}>Biyografi</span>
        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: k.biyografi ? R.yazi : R.soluk, whiteSpace: "pre-wrap" }}>{k.biyografi || "Biyografi yazılmamış."}</p>
        {Object.keys(k.sosyal).length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {(Object.entries(k.sosyal) as Array<[SosyalAnahtar, string]>).map(([a, v]) => (
              <Rozet key={a} ton="notr"><Simge d={a === "website" ? IKON.dunya : IKON.baglanti} boyut={12} />{SOSYAL_AD[a]}: {v.replace(/^https?:\/\//, "")}</Rozet>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Ekran genişliği sorgusu (pencere boyutu değişince yeniden çizer) */
function useEkranSorgusu(sorgu: string): boolean {
  return React.useSyncExternalStore(
    (bildir) => {
      const m = window.matchMedia(sorgu);
      m.addEventListener("change", bildir);
      return () => m.removeEventListener("change", bildir);
    },
    () => window.matchMedia(sorgu).matches,
    () => false,
  );
}

export default function KisiGenel({ b }: { b: KisiBaglami }) {
  const { k, api } = b;
  const genis = useEkranSorgusu("(min-width: 1100px)");
  const [pencere, setPencere] = React.useState<"engel" | "sil" | null>(null);
  const bultenIzni = izinVar(api.ben()?.izinler, "bulten.yonet");
  const duz = k.yetki.duzenle;
  /* “Hesabı kısıtla” kartı görünür mü (engelle, engeli kaldır, sil) */
  const kisitla = duz && !k.ben && !k.kurucu;

  const engelKaldir = () => {
    const isler: Array<Promise<unknown>> = [];
    if (!k.aktif) isler.push(cagir(api, "admin_set_active", { p_user_id: k.id, p_active: true }));
    if (k.yorumYasagi) isler.push(cagir(api, "admin_yorum_yasagi_kaldir", { p_user: k.id }));
    return Promise.all(isler).then(() => { api.toast("success", "Engel kaldırıldı"); return b.yenile(); })
      .catch((e) => api.toast("error", "Engel kaldırılamadı", hata(e)));
  };
  const bultenCikar = () => {
    if (!k.bulten) return;
    b.onay("Bülten aboneliği bitirilsin mi?", "Kişiye bir daha bülten gitmez; isterse kendisi yeniden abone olur.", "Abonelikten çıkar", () => {
      void cagir(api, "admin_abone_guncelle", { p_id: k.bulten?.id, p: { cikti: true } })
        .then(() => { api.toast("success", "Abonelikten çıkarıldı"); return b.yenile(); })
        .catch((e) => api.toast("error", "Çıkarılamadı", hata(e)));
    }, "neutral");
  };
  const bultenDavet = () => cagir<{ durum?: string; ileti?: string }>(api, "admin_abone_davet", { p: { eposta: k.eposta, ad: k.gorunenAd || null } })
    .then((r) => {
      if (r?.durum === "cikmis") api.toast("info", "Davet gönderilmedi", r.ileti || "Bu adres aboneliğini bırakmış.");
      else api.toast("success", "Bülten daveti gönderildi", "Kişi e-postadaki bağlantıyla onaylayınca abone olur.");
      return b.yenile();
    }).catch((e) => api.toast("error", "Davet gönderilemedi", hata(e)));

  const tehlikeSatiri = (simge: string, ad: string, alt: string, eylem: React.ReactNode, renk: [string, string]) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 18, background: renk[0], flexWrap: "wrap" }}>
      <span style={{ width: 40, height: 40, borderRadius: 999, background: "#fff", color: renk[1], display: "grid", placeItems: "center", flex: "none" }}><Simge d={simge} /></span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: "1 1 220px", minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: R.yazi }}>{ad}</span>
        <span style={{ fontSize: 13, color: R.gri, lineHeight: 1.4 }}>{alt}</span>
      </span>
      {eylem}
    </div>
  );

  const durum = (
    <>
      {/* 1 — Durum (önce bakılan): hesap, son giriş ve oturumlar, son etkinlik, bülten */}
      <section style={kart} aria-label="Durum">
        <KartBasligi simge={IKON.nabiz} baslik="Durum" />
        <div>
          <BilgiSatiri simge={!k.aktif || k.yorumYasagi ? IKON.engel : IKON.tamam} ton={!k.aktif ? "kotu" : k.yorumYasagi ? "uyari" : undefined} ad="Hesap"
            deger={!k.aktif ? "Kapalı — giriş yapamaz" : k.yorumYasagi ? "Yorum yasağı" : "Etkin"}
            alt={[k.aktif && k.yorumYasagi ? `Bitiş: ${tarihSaat(k.yorumYasagi.bitis)}` : null, k.yorumYasagi?.sebep,
              kisitla && (!k.aktif || k.yorumYasagi) ? "Engel aşağıda, “Hesabı kısıtla”dan kaldırılır." : null].filter(Boolean).join(" · ") || undefined}
            eylem={!kisitla && k.aktif && k.yorumYasagi && (k.yetki.engelle || k.yetki.ekip) ? <IslemDugmesi calis={engelKaldir}>Engeli kaldır</IslemDugmesi> : undefined} />
          <BilgiSatiri simge={IKON.anahtar} ad="Son giriş"
            deger={k.kimlikOkunamadi ? "Okunamadı" : k.sonGiris ? zamanOnce(k.sonGiris) : "Hiç giriş yapmadı"}
            alt={[k.sonGiris ? tarihSaat(k.sonGiris) : null,
              k.oturumSayisi === null ? null : k.oturumSayisi > 0 ? `${sayiMetni(k.oturumSayisi)} cihazda oturum açık` : "Açık oturum yok"].filter(Boolean).join(" · ") || undefined}
            git={() => b.git("guvenlik")} gitAd="Son giriş ve açık oturumlar — Güvenlik bölümünü aç" />
          <BilgiSatiri simge={IKON.saat} ad="Son etkinlik" deger={k.sonEtkinlik ? zamanOnce(k.sonEtkinlik) : "Henüz yok"}
            alt={k.sonEtkinlik ? tarihSaat(k.sonEtkinlik) : undefined}
            git={() => b.git("etkinlik")} gitAd="Son etkinlik — Etkinlik akışını aç" />
          <BilgiSatiri simge={IKON.zil} ad="Bülten" deger={k.bulten?.abone ? `Abone${k.bulten.siklik ? ` · ${k.bulten.siklik === "gunluk" ? "günlük" : k.bulten.siklik === "haftalik" ? "haftalık" : k.bulten.siklik}` : ""}` : "Abone değil"}
            eylem={bultenIzni && k.eposta ? (k.bulten?.abone
              ? <button type="button" onClick={bultenCikar} style={dugme("ikincil", true)}>Abonelikten çıkar</button>
              : <IslemDugmesi simge={IKON.gonder} calis={bultenDavet}>Davet gönder</IslemDugmesi>) : undefined} />
        </div>
      </section>
    </>
  );
  const bilgi = (
    <>
      {/* 2 — Hesap bilgileri */}
      <section style={kart} aria-label="Hesap bilgileri">
        <KartBasligi simge={IKON.kisi} baslik="Hesap bilgileri" alt={duz ? "Ad, kullanıcı adı, şehir ve telefon “Profili düzenle”den değişir." : undefined} />
        <div>
          <BilgiSatiri simge={IKON.kisi} ad="Ad" deger={k.gorunenAd || "—"} alt={adSoyadAlt(k.gorunenAd, k.isim, k.soyad)} />
          <BilgiSatiri simge={IKON.at} ad="Kullanıcı adı" deger={k.kullaniciAdi ? <span translate="no">@{k.kullaniciAdi}</span> : "Belirlenmemiş"} />
          <BilgiSatiri simge={IKON.posta} ad="Giriş e-postası" deger={k.eposta ? <span translate="no">{k.eposta}</span> : "Yok"}
            ton={k.eposta && !k.epostaDogrulandi ? "uyari" : undefined}
            alt={k.epostaDogrulandi ? `Doğrulandı · ${tarihKisa(k.epostaDogrulandi)}`
              : k.sonDogrulamaPostasi ? `Doğrulanmadı · son bağlantı ${zamanOnce(k.sonDogrulamaPostasi)} gönderildi`
              : k.eposta && !k.dogrulamaPostasiAcik ? "Doğrulanmadı · doğrulama postası kapalı (Ayarlar › E-posta)" : "Doğrulanmadı"}
            eylem={duz && !k.epostaDogrulandi && k.eposta ? (
              <>
                {k.dogrulamaPostasiAcik ? <IslemDugmesi simge={IKON.gonder} calis={() => dogrulamaGonder(b)}>Bağlantı gönder</IslemDugmesi> : null}
                <button type="button" onClick={() => dogrulanmisSay(b)} style={dugme("ikincil", true)}>Doğrulanmış say</button>
              </>
            ) : undefined} />
          <BilgiSatiri simge={IKON.telefon} ad="Telefon" deger={k.telefon ?? "Girilmemiş"} alt="Yalnız panelde görünür" />
          <BilgiSatiri simge={IKON.konum} ad="Şehir" deger={k.sehirAd ?? "Seçilmemiş"} />
          <BilgiSatiri simge={IKON.ekle} ad="Katıldı" deger={k.kayit ? tarihSaat(k.kayit) : "—"} alt={k.kayit ? uyelikSuresi(k.kayit) : undefined} />
        </div>
      </section>
    </>
  );
  const yazarlik = b.yazar ? <Yazarlik b={b} /> : null;
  const etkinlik = <SonEtkinlik b={b} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Geniş ekranda iki bağımsız sütun (kart altında boşluk kalmaz); dar ekranda tek sütun öncelik sırasıyla:
          Durum, Hesap bilgileri, Yazarlık, Son etkinlik. Belge sırası iki düzende de görünen sırayla aynı (ekran okuyucu, Tab). */}
      {genis ? (
        <div className="kb-kisi-genel kb-kisi-genel-iki">
          <div className="kb-kisi-kolon">{durum}{b.yazar ? yazarlik : etkinlik}</div>
          <div className="kb-kisi-kolon">{bilgi}{b.yazar ? etkinlik : null}</div>
        </div>
      ) : (
        <div className="kb-kisi-genel">{durum}{bilgi}{yazarlik}{etkinlik}</div>
      )}

      {kisitla ? (
        <section style={kart} aria-label="Hesabı kısıtla">
          <KartBasligi simge={IKON.engel} baslik="Hesabı kısıtla" alt="Bu işlemler kayıtlara geçer." />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {k.yetki.yorum && k.sayilar.yorum > 0 ? tehlikeSatiri(IKON.goz, "Yorumlarını gizle", "Görünen ve bekleyen yorumları sitede gizlenir; tek tek yeniden açılabilir.",
              <button type="button" style={{ ...dugme("ikincil", true), background: "#fff", color: R.sari }}
                onClick={() => b.onay("Bütün yorumları gizlensin mi?", `${k.ad} adlı kişinin görünen ve bekleyen yorumları gizlenir.`, "Gizle", () => {
                  void cagir<number>(api, "admin_hesap_yorumlari_gizle", { p_user: k.id })
                    .then((n) => { api.toast("success", "Yorumlar gizlendi", `${sayiMetni(Number(n) || 0)} yorum`); return b.yenile(); })
                    .catch((e) => api.toast("error", "Gizlenemedi", hata(e)));
                }, "neutral")}>Gizle</button>, [R.sariZemin, R.sari]) : null}
            {!k.aktif || k.yorumYasagi
              ? tehlikeSatiri(IKON.engel, !k.aktif ? "Hesap kapalı" : "Yorum yasağı var", "Engeli kaldırınca kişi yeniden giriş yapıp yorum yazabilir.",
                  <IslemDugmesi tur="ikincil" calis={engelKaldir}>Engeli kaldır</IslemDugmesi>, ["#FFF7F2", "#B4471C"])
              : tehlikeSatiri(IKON.engel, "Engelle", "Süreli yorum yasağı ya da kalıcı kapatma. Açık oturumları kapanır.",
                  <button type="button" onClick={() => setPencere("engel")} style={{ ...dugme("ikincil", true), background: "#fff", color: "#B4471C" }}>Engelle</button>, ["#FFF7F2", "#B4471C"])}
            {k.sayilar.haberTum > 0
              ? tehlikeSatiri(IKON.cop, "Hesap silinemez", `${sayiMetni(k.sayilar.haberTum)} haberi var${k.sayilar.haberTum > k.sayilar.haber ? " (çöptekiler dahil)" : ""}; haberler korunsun diye hesap silinmez. ${b.yazar && k.yetki.ekip ? "Engelleyebilir ya da Erişim › Roller ve izinler’den yazarlığı kaldırabilirsin." : "Engelleyebilirsin."}`,
                  null, [R.kul, R.gri])
              : tehlikeSatiri(IKON.cop, "Hesabı sil", "Hesap, yorumları, beğeni ve kayıtları kalıcı olarak silinir. Geri alınamaz.",
                  <button type="button" onClick={() => setPencere("sil")} style={{ ...dugme("tehlike", true), background: "#CB272F", color: "#fff" }}>Hesabı sil</button>, [R.kirmiziZemin, R.kirmizi])}
          </div>
        </section>
      ) : null}

      {pencere === "engel" ? <EngelPenceresi b={b} kapat={() => setPencere(null)} /> : null}
      {pencere === "sil" ? <SilPenceresi b={b} kapat={() => setPencere(null)} /> : null}
    </div>
  );
}
