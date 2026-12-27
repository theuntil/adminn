"use client";
/**
 * Kişi › Genel (46; 49: öncelik sırası; 51: sade ve simetrik — okur, yazar ve ekip üyesi aynı düzende) —
 *   Hesap: durum (etkin, kapalı, yorum yasağı), son giriş (→ Güvenlik), son etkinlik (→ Etkinlik), katılma, bülten
 *   Kişisel bilgiler: ad, kullanıcı adı, giriş e-postası ve doğrulaması, telefon, şehir; varsa unvan, hakkında, bağlantılar
 *   (yazar) Yazarlık: haber ve takipçi sayısı (→ Yazarlık), onaysız yayın, kendi istatistikleri
 *   (yazar ya da ekip üyesi) Sitede görünürlük: Yazarlar sayfası, Künye
 *   Hesap işlemleri: yorumları gizle, engelle ya da engeli kaldır, hesabı sil
 * Son hareketlerin listesi Etkinlik bölümünde (Genel'de yalnız son etkinliğin zamanı).
 */
import React from "react";

import { izinVar } from "@/lib/yetki";
import {
  dogrulamaSonucu, sayiMetni, tarihKisa, tarihSaat, uyelikSuresi, zamanOnce, type SosyalAnahtar,
} from "@/lib/kisi";
import { Anahtar } from "@/components/admin/bildirim/ortak";
import { R, BilgiSatiri, IKON, IslemDugmesi, KartBasligi, Rozet, Simge, cagir, dugme, hata, kart } from "./ortak";
import { EngelPenceresi, SilPenceresi } from "./KisiPencereler";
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

/** Anında kaydedilen ayar satırı (anahtar): ekip yönetimi izni yoksa kilitli */
function AyarAnahtari({ b, kod, simge, ad, alt, acik, uc, arg, ileti, mesgul, setMesgul }: {
  b: KisiBaglami; kod: string; simge: string; ad: string; alt: string; acik: boolean; uc: string;
  arg: (v: boolean) => Record<string, unknown>; ileti: (v: boolean) => string;
  mesgul: string | null; setMesgul: (v: string | null) => void;
}) {
  const degis = (v: boolean) => {
    setMesgul(kod);
    void cagir(b.api, uc, arg(v)).then(() => { b.api.toast("success", ileti(v)); return b.yenile(); })
      .catch((e) => b.api.toast("error", "Kaydedilemedi", hata(e))).finally(() => setMesgul(null));
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderTop: `1px solid ${R.cizgi}` }}>
      <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: R.kul, color: R.koyu, display: "grid", placeItems: "center", flex: "none" }}>
        <Simge d={simge} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{ad}</span>
        <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{alt}</span>
      </span>
      {mesgul === kod ? <span className="kb-donen" aria-hidden="true" /> : null}
      <Anahtar acik={acik} kilitli={!b.k.yetki.ekip || mesgul !== null} etiket={ad} degis={degis} />
    </div>
  );
}

function Yazarlik({ b }: { b: KisiBaglami }) {
  const { k } = b;
  const s = k.sayilar;
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const ortak = { b, mesgul, setMesgul };
  return (
    <section style={kart} aria-label="Yazarlık">
      <KartBasligi simge={IKON.kalem} baslik="Yazarlık" alt={k.yetki.ekip ? undefined : "Ayarlar ekip yönetimi izniyle değişir."} />
      <div>
        <BilgiSatiri simge={IKON.belge} ad="Haberler" deger={`${sayiMetni(s.haber)} haber`}
          alt={`${sayiMetni(s.haberYayinda)} yayında${s.haberTum > s.haber ? ` · ${sayiMetni(s.haberTum - s.haber)} çöpte` : ""}`}
          git={k.yetki.haber ? () => b.git("haber") : undefined} gitAd={`Haberler: ${sayiMetni(s.haber)} — Haberlerini aç`} />
        <BilgiSatiri simge={IKON.kisi} ad="Takipçiler" deger={`${sayiMetni(s.takipci)} takipçi`}
          git={() => b.git("takipci")} gitAd={`Takipçiler: ${sayiMetni(s.takipci)} — Takipçilerini aç`} />
        <AyarAnahtari {...ortak} kod="dogrudan" simge={IKON.gonder} ad="Onaysız yayın" alt="Haberleri onaya düşmeden yayımlanır." acik={k.dogrudanYayin}
          uc="admin_yazar_yetki" arg={(v) => ({ p_user_id: k.id, p_dogrudan: v })} ileti={(v) => (v ? "Onaysız yayın açıldı" : "Haberleri onaya düşecek")} />
        <AyarAnahtari {...ortak} kod="istatistik" simge={IKON.grafik} ad="Kendi istatistikleri" alt="Okunma, beğeni ve takipçi sayılarını panelde görür." acik={k.istatistikGorebilir}
          uc="admin_yazar_istatistik" arg={(v) => ({ p_user_id: k.id, p_gorebilir: v })} ileti={(v) => (v ? "İstatistikler açıldı" : "İstatistikler kapatıldı")} />
      </div>
    </section>
  );
}

/**
 * 51: sitede nerede görünür — Yazarlar sayfası (yazar).
 * 55: "Künye" anahtarı kalktı: künye Ayarlar › Kurum ve künye listesinden yönetilir (hesap seçilerek eklenir, sıralanır).
 */
function Gorunurluk({ b }: { b: KisiBaglami }) {
  const { k } = b;
  const [mesgul, setMesgul] = React.useState<string | null>(null);
  const ortak = { b, mesgul, setMesgul };
  return (
    <section style={kart} aria-label="Sitede görünürlük">
      <KartBasligi simge={IKON.goz} baslik="Sitede görünürlük" />
      <div>
        {b.yazar ? (
          <AyarAnahtari {...ortak} kod="yazarlar" simge={IKON.kalem} ad="Yazarlar sayfası" alt="Yazarlar listesinde ve ana sayfadaki yazar şeridinde yer alır."
            acik={k.yazarlarSayfasinda} uc="admin_yazar_gorunurluk" arg={(v) => ({ p_user_id: k.id, p_gorunur: v })}
            ileti={(v) => (v ? "Yazarlar sayfasında görünür" : "Yazarlar sayfasından gizlendi")} />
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

/** Hesap işlemleri satırı: sade satır, rengi düğme taşır */
function IslemSatiri({ simge, ad, alt, eylem, kotu }: { simge: string; ad: string; alt: string; eylem?: React.ReactNode; kotu?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px 14px", padding: "12px 4px", borderTop: `1px solid ${R.cizgi}`, flexWrap: "wrap" }}>
      <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: kotu ? R.kirmiziZemin : R.kul, color: kotu ? R.kirmizi : R.koyu,
        display: "grid", placeItems: "center", flex: "none" }}><Simge d={simge} /></span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: "1 1 220px", minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: R.yazi }}>{ad}</span>
        <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{alt}</span>
      </span>
      {eylem ? <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>{eylem}</span> : null}
    </div>
  );
}

export default function KisiGenel({ b }: { b: KisiBaglami }) {
  const { k, api } = b;
  const genis = useEkranSorgusu("(min-width: 1100px)");
  const [pencere, setPencere] = React.useState<"engel" | "sil" | null>(null);
  const bultenIzni = izinVar(api.ben()?.izinler, "bulten.yonet");
  const duz = k.yetki.duzenle;
  /* “Hesap işlemleri” kartı görünür mü (engelle, engeli kaldır, sil) */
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

  const siklikAdi = (s: string | null) => (s === "gunluk" ? "günlük" : s === "haftalik" ? "haftalık" : s);

  const hesap = (
    <section style={kart} aria-label="Hesap">
      <KartBasligi simge={IKON.nabiz} baslik="Hesap" />
      <div>
        <BilgiSatiri simge={!k.aktif || k.yorumYasagi ? IKON.engel : IKON.tamam} ton={!k.aktif ? "kotu" : k.yorumYasagi ? "uyari" : undefined} ad="Durum"
          deger={!k.aktif ? "Kapalı — giriş yapamaz" : k.yorumYasagi ? "Yorum yasağı" : "Etkin"}
          alt={[k.aktif && k.yorumYasagi ? `Bitiş: ${tarihSaat(k.yorumYasagi.bitis)}` : null, k.yorumYasagi?.sebep].filter(Boolean).join(" · ") || undefined}
          eylem={!kisitla && k.aktif && k.yorumYasagi && (k.yetki.engelle || k.yetki.ekip)
            ? <IslemDugmesi calis={engelKaldir}>Engeli kaldır</IslemDugmesi> : undefined} />
        <BilgiSatiri simge={IKON.anahtar} ad="Son giriş"
          deger={k.kimlikOkunamadi ? "Okunamadı" : k.sonGiris ? zamanOnce(k.sonGiris) : "Hiç giriş yapmadı"}
          alt={[k.sonGiris ? tarihSaat(k.sonGiris) : null,
            k.oturumSayisi === null ? null : k.oturumSayisi > 0 ? `${sayiMetni(k.oturumSayisi)} cihazda oturum açık` : "Açık oturum yok"].filter(Boolean).join(" · ") || undefined}
          git={() => b.git("guvenlik")} gitAd="Son giriş ve açık oturumlar — Güvenlik bölümünü aç" />
        <BilgiSatiri simge={IKON.saat} ad="Son etkinlik" deger={k.sonEtkinlik ? zamanOnce(k.sonEtkinlik) : "—"}
          alt={k.sonEtkinlik ? tarihSaat(k.sonEtkinlik) : undefined}
          git={() => b.git("etkinlik")} gitAd="Son etkinlik — Etkinlik akışını aç" />
        <BilgiSatiri simge={IKON.ekle} ad="Katıldı" deger={k.kayit ? tarihKisa(k.kayit) : "—"} alt={k.kayit ? uyelikSuresi(k.kayit) : undefined} />
        <BilgiSatiri simge={IKON.zil} ad="Bülten" deger={k.bulten?.abone ? `Abone${k.bulten.siklik ? ` · ${siklikAdi(k.bulten.siklik)}` : ""}` : "Abone değil"}
          eylem={bultenIzni && k.eposta ? (k.bulten?.abone
            ? <button type="button" onClick={bultenCikar} style={dugme("ikincil", true)}>Abonelikten çıkar</button>
            : <IslemDugmesi simge={IKON.gonder} calis={bultenDavet}>Davet gönder</IslemDugmesi>) : undefined} />
      </div>
    </section>
  );

  const sosyal = Object.entries(k.sosyal) as Array<[SosyalAnahtar, string]>;
  const kisisel = (
    <section style={kart} aria-label="Kişisel bilgiler">
      <KartBasligi simge={IKON.kisi} baslik="Kişisel bilgiler" />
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
        <BilgiSatiri simge={IKON.telefon} ad="Telefon" deger={k.telefon ?? "Girilmemiş"} alt={k.telefon ? "Yalnız panelde görünür" : undefined} />
        <BilgiSatiri simge={IKON.konum} ad="Şehir" deger={k.sehirAd ?? "Seçilmemiş"} />
        {k.unvan || b.yazar || b.ekip ? <BilgiSatiri simge={IKON.belge} ad="Unvan" deger={k.unvan || "Yazılmamış"} /> : null}
        {k.biyografi || b.yazar ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "12px 4px", borderTop: `1px solid ${R.cizgi}` }}>
            <span style={{ fontSize: 13, color: R.soluk }}>Hakkında</span>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: k.biyografi ? R.yazi : R.soluk, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {k.biyografi || "Yazılmamış."}
            </p>
          </div>
        ) : null}
        {sosyal.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "12px 4px", borderTop: `1px solid ${R.cizgi}` }}>
            {sosyal.map(([a, v]) => (
              <Rozet key={a} ton="notr"><Simge d={a === "website" ? IKON.dunya : IKON.baglanti} boyut={12} />{SOSYAL_AD[a]}: {v.replace(/^https?:\/\//, "")}</Rozet>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
  const yazarlik = b.yazar ? <Yazarlik b={b} /> : null;
  const gorunurluk = b.yazar ? <Gorunurluk b={b} /> : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Geniş ekranda iki bağımsız sütun (kart altında boşluk kalmaz); dar ekranda tek sütun öncelik sırasıyla.
          Belge sırası iki düzende de görünen sırayla aynı (ekran okuyucu, Tab). */}
      {genis ? (
        <div className="kb-kisi-genel kb-kisi-genel-iki">
          {/* yazarda: Hesap + Yazarlık | Kişisel + Görünürlük; yazar olmayan ekip üyesinde Görünürlük sol sütuna (denge) */}
          <div className="kb-kisi-kolon">{hesap}{yazarlik ?? gorunurluk}</div>
          <div className="kb-kisi-kolon">{kisisel}{yazarlik ? gorunurluk : null}</div>
        </div>
      ) : (
        <div className="kb-kisi-genel">{hesap}{kisisel}{yazarlik}{gorunurluk}</div>
      )}

      {kisitla ? (
        <section style={kart} aria-label="Hesap işlemleri">
          <KartBasligi simge={IKON.kalkan} baslik="Hesap işlemleri" alt="Kayıtlara geçer." />
          <div>
            {k.yetki.yorum && k.sayilar.yorum > 0 ? (
              <IslemSatiri simge={IKON.goz} ad="Yorumlarını gizle" alt="Görünen ve bekleyen yorumları sitede gizlenir; tek tek yeniden açılabilir."
                eylem={<button type="button" style={dugme("ikincil", true)}
                  onClick={() => b.onay("Bütün yorumları gizlensin mi?", `${k.ad} adlı kişinin görünen ve bekleyen yorumları gizlenir.`, "Gizle", () => {
                    void cagir<number>(api, "admin_hesap_yorumlari_gizle", { p_user: k.id })
                      .then((n) => { api.toast("success", "Yorumlar gizlendi", `${sayiMetni(Number(n) || 0)} yorum`); return b.yenile(); })
                      .catch((e) => api.toast("error", "Gizlenemedi", hata(e)));
                  }, "neutral")}>Gizle</button>} />
            ) : null}
            {!k.aktif || k.yorumYasagi
              ? <IslemSatiri simge={IKON.engel} ad={!k.aktif ? "Hesap kapalı" : "Yorum yasağı var"} alt="Engeli kaldırınca kişi yeniden giriş yapıp yorum yazabilir."
                  eylem={<IslemDugmesi tur="ikincil" calis={engelKaldir}>Engeli kaldır</IslemDugmesi>} />
              : <IslemSatiri simge={IKON.engel} ad="Engelle" alt="Süreli yorum yasağı ya da kalıcı kapatma. Açık oturumları kapanır."
                  eylem={<button type="button" onClick={() => setPencere("engel")} style={dugme("ikincil", true)}>Engelle</button>} />}
            {/* 55: haberi olan hesap da silinir — pencere haberleri sorar (kurum haberi olsun ya da sil); posta hesabı da silinir */}
            <IslemSatiri kotu simge={IKON.cop} ad="Hesabı sil"
              alt={k.sayilar.haber > 0
                ? `Hesap, yorumları, beğeni ve kayıtları kalıcı olarak silinir. ${sayiMetni(k.sayilar.haber)} haberi için silerken karar verirsin.`
                : "Hesap, yorumları, beğeni ve kayıtları kalıcı olarak silinir. Geri alınamaz."}
              eylem={<button type="button" onClick={() => setPencere("sil")} style={{ ...dugme("tehlike", true), background: "#CB272F", color: "#fff" }}>Hesabı sil</button>} />
          </div>
        </section>
      ) : null}

      {pencere === "engel" ? <EngelPenceresi b={b} kapat={() => setPencere(null)} /> : null}
      {pencere === "sil" ? <SilPenceresi b={b} kapat={() => setPencere(null)} /> : null}
    </div>
  );
}
