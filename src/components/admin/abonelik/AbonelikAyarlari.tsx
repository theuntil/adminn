"use client";
/**
 * 68 · Abonelik › Ayarlar (/abonelik/ayarlar) — bülten aboneliğinin bütün ayarları tek sayfada.
 *
 * Abonelik sayfasındaki koyu dişli düğmeyle açılır. Eskiden yalnız gönderimin açılıp kapanması (istatistik sayfasında)
 * vardı; öteki ayarların panelde yeri yoktu. Kartlar (masaüstünde iki eşit sütun, dar ekranda tek):
 *   Gönderim (aç/kapat, son tur) · Kayıt (onay e-postası, saatlik kayıt sınırı) · Bülten içeriği (haber sayısı, en az
 *   haber, görselli haber, özet, görsel, şehir etiketi) · Görünüm (başlık, alt not) · Sınırlar (saatlik e-posta, günlük
 *   son dakika) · Deneme bülteni (bir adrese örnek).
 * Okuma: bulten_ayar (bulten.yonet) ve admin_bulten_istatistik (son tur, posta açık mı). Yazma: admin_bulten_ayar_kaydet
 * — yalnız değişen alanlar, kayıt çubuğuyla. Deneme: admin_bulten_ornek. Sunucu her alanı yeniden sınırlar.
 */
import React from "react";

import { apiOku } from "@/components/admin/bildirim/ortak";
import { AyarKarti, AyarSatiri, Dugme, KayitCubugu, MetinGirdisi, RENK, SayiGirdisi } from "@/components/admin/ayar/kit";
import { Izgara } from "@/components/admin/ortak/Bolum";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import {
  BULTEN_AYAR_ALANLARI, bultenAyarHatalari, bultenAyarOku, bultenAyarYamasi, type BultenAyari, type BultenTaslagi,
} from "@/lib/bulten-ayar";

const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));
const sayi = (n: number) => n.toLocaleString("tr-TR");

interface Durum { postaAcik: boolean; sonTur: string | null; sonTurAdet: number }

export default function AbonelikAyarlari(props: { api?: unknown }) {
  const api = React.useMemo(() => apiOku(props.api), [props.api]);
  const [kayitli, setKayitli] = React.useState<BultenAyari | null | undefined>(undefined);
  const [durum, setDurum] = React.useState<Durum | null>(null);
  const [t, setT] = React.useState<BultenTaslagi>({});
  const [mesgul, setMesgul] = React.useState(false);
  const [sunucuHatasi, setSunucuHatasi] = React.useState<string | null>(null);
  const [deneme, setDeneme] = React.useState("");
  const [denemeMesgul, setDenemeMesgul] = React.useState(false);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const [a, s] = await Promise.all([
      sb.from("bulten_ayar").select(BULTEN_AYAR_ALANLARI.join(",") + ",son_tur_at,son_tur_adet").maybeSingle(),
      sb.rpc("admin_bulten_istatistik", { p: { gun: 7 } }),
    ]);
    const ayar = a.error ? null : bultenAyarOku(a.data);
    setKayitli(ayar);
    const g = (s.data as { gonderim?: { son_tur?: unknown; son_tur_adet?: unknown }; posta_acik?: unknown } | null) ?? null;
    const satir = (a.data ?? {}) as { son_tur_at?: unknown; son_tur_adet?: unknown };
    setDurum({
      postaAcik: s.error ? true : g?.posta_acik === true,
      sonTur: typeof satir.son_tur_at === "string" ? satir.son_tur_at : null,
      sonTurAdet: Number(satir.son_tur_adet ?? 0) || 0,
    });
  }, [api]);
  React.useEffect(() => { void oku().catch(() => setKayitli(null)); }, [oku]);

  if (!api) return null;
  if (kayitli === undefined) {
    return (
      <Izgara>
        {[0, 1, 2, 3].map((i) => (
          <section key={i} aria-hidden="true" style={{ background: "#fff", border: `1px solid ${RENK.cizgi}`, borderRadius: 24, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="kb-isk" style={{ width: 160, height: 16, animationDelay: `${i * 90}ms` }} />
            {[70, 52, 60].map((w, j) => <span key={j} className="kb-isk" style={{ width: `${w}%`, height: 12, animationDelay: `${j * 80}ms` }} />)}
          </section>
        ))}
      </Izgara>
    );
  }
  if (kayitli === null) {
    return (
      <div role="alert" style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", borderRadius: 18, background: "#FBE6E7", color: "#A11F26", fontSize: 14 }}>
        <span style={{ flex: 1 }}>Abonelik ayarları okunamadı. Bu sayfa bülten yönetme izni ister.</span>
        <button type="button" onClick={() => { setKayitli(undefined); void oku().catch(() => setKayitli(null)); }}
          style={{ height: 36, padding: "0 16px", borderRadius: 999, border: "none", background: "#fff", color: "#A11F26", fontWeight: 600, cursor: "pointer" }}>Yeniden dene</button>
      </div>
    );
  }

  const k = kayitli;
  const d = <A extends keyof BultenAyari>(ad: A): BultenAyari[A] => (ad in t ? (t as Record<string, unknown>)[ad] : k[ad]) as BultenAyari[A];
  const set = (p: BultenTaslagi) => { setT((x) => ({ ...x, ...p })); setSunucuHatasi(null); };
  const yama = bultenAyarYamasi(k, t);
  const hatalar = bultenAyarHatalari({ ...k, ...t } as BultenAyari);
  const degisen = Object.keys(yama).length;

  const kaydet = async (): Promise<boolean> => {
    const sb = api.sb();
    if (!sb) return false;
    if (Object.keys(hatalar).length) { setSunucuHatasi(Object.values(hatalar)[0] ?? "Geçersiz değer"); return false; }
    setMesgul(true);
    setSunucuHatasi(null);
    try {
      const { data, error } = await sb.rpc("admin_bulten_ayar_kaydet", { p: yama });
      if (error) throw error;
      const yeni = bultenAyarOku(data);
      if (yeni) setKayitli(yeni);
      setT({});
      api.toast("success", "Abonelik ayarları kaydedildi",
        "is_enabled" in yama ? (yama.is_enabled ? "Bülten gönderimi açık." : "Bülten gönderimi kapalı.") : undefined);
      return true;
    } catch (e) {
      setSunucuHatasi(hata(e));
      return false;
    } finally {
      setMesgul(false);
    }
  };

  const denemeGonder = async () => {
    const sb = api.sb();
    const adres = deneme.trim();
    if (!sb || denemeMesgul) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adres)) { api.toast("error", "Geçerli bir e-posta adresi yaz"); return; }
    setDenemeMesgul(true);
    try {
      const { data, error } = await sb.rpc("admin_bulten_ornek", { p_email: adres });
      if (error) throw error;
      const r = (data ?? {}) as { durum?: string; adet?: number };
      const D: Record<string, [ "success" | "error" | "info", string, string ]> = {
        kuyrukta: ["success", "Deneme bülteni gönderildi", `${adres} · ${sayi(Number(r.adet ?? 0))} haber`],
        posta_kapali: ["error", "E-posta gönderimi kapalı", "Ayarlar › E-posta’dan aç."],
        haber_yok: ["info", "Deneme bülteni gönderilmedi", "Yayında haber yok."],
        sablon_kapali: ["error", "Bülten şablonu kapalı", "Ayarlar › E-posta › Şablonlar’dan aç."],
      };
      const [tur, baslik, metin] = D[r.durum ?? ""] ?? ["error", "Gönderilemedi", ""];
      api.toast(tur, baslik, metin || undefined);
    } catch (e) {
      api.toast("error", "Gönderilemedi", hata(e));
    } finally {
      setDenemeMesgul(false);
    }
  };

  const sonTur = durum?.sonTur
    ? `Son tur ${new Date(durum.sonTur).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${sayi(durum.sonTurAdet)} e-posta`
    : "Henüz tur çalışmadı";
  const acik = d("is_enabled");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Izgara enDar={420}>
        <AyarKarti id="ab-gonderim" simge="gonderim" baslik="Gönderim" bilgi={sonTur}
          uyari={durum && !durum.postaAcik ? "E-posta gönderimi kapalı (Ayarlar › E-posta): bülten kuyruğa yazılmaz." : undefined}>
          <AyarSatiri baslik="Bülten gönderimi" bilgi={acik ? "Aboneler seçtikleri saatte bülten alır." : "Abonelere bülten gitmez; onay ve hoş geldin postaları gider."}
            denetim={<Dugme acik={acik} etiket="Bülten gönderimi" degis={(v) => set({ is_enabled: v })} />} />
          <AyarSatiri baslik="İstatistikler" denetim={
            <button type="button" onClick={() => api.go("subscriptionStats")} className="kb-ab-ikincil-dugme">Aç</button>} />
        </AyarKarti>

        <AyarKarti id="ab-kayit" simge="hesap" baslik="Kayıt">
          <AyarSatiri baslik="Onay e-postası" bilgi="Üye olmadan abone olan okur adresini onaylayınca abone olur."
            denetim={<Dugme acik={d("anonim_cift_onay")} etiket="Onay e-postası" degis={(v) => set({ anonim_cift_onay: v })} />} />
          <AyarSatiri baslik="Saatte en çok yeni kayıt" uyari={hatalar.kayit_saatlik_limit}
            denetim={<SayiGirdisi etiket="Saatte en çok yeni kayıt" deger={d("kayit_saatlik_limit")} birim="kayıt" alt={1} ust={100000} adim={1}
              hata={null} degis={(v) => set({ kayit_saatlik_limit: v === "" ? 0 : Math.round(v) })} />} />
        </AyarKarti>

        <AyarKarti id="ab-icerik" simge="medya" baslik="Bülten içeriği">
          <AyarSatiri baslik="Haber sayısı" uyari={hatalar.haber_sayisi}
            denetim={<SayiGirdisi etiket="Haber sayısı" deger={d("haber_sayisi")} birim="haber" alt={1} ust={30} adim={1} hata={null}
              degis={(v) => set({ haber_sayisi: v === "" ? 0 : Math.round(v) })} />} />
          <AyarSatiri baslik="Gönderim için en az haber" uyari={hatalar.en_az_haber}
            denetim={<SayiGirdisi etiket="Gönderim için en az haber" deger={d("en_az_haber")} birim="haber" alt={0} ust={30} adim={1} hata={null}
              degis={(v) => set({ en_az_haber: v === "" ? 0 : Math.round(v) })} />} />
          <AyarSatiri baslik="Yalnız görselli haberler"
            denetim={<Dugme acik={d("yalniz_gorselli")} etiket="Yalnız görselli haberler" degis={(v) => set({ yalniz_gorselli: v })} />} />
          <AyarSatiri baslik="Haber özeti"
            denetim={<Dugme acik={d("ozet_goster")} etiket="Haber özeti" degis={(v) => set({ ozet_goster: v })} />} />
          <AyarSatiri baslik="Görseller"
            denetim={<Dugme acik={d("gorsel_goster")} etiket="Görseller" degis={(v) => set({ gorsel_goster: v })} />} />
          <AyarSatiri baslik="Şehir etiketi"
            denetim={<Dugme acik={d("sehir_rozeti")} etiket="Şehir etiketi" degis={(v) => set({ sehir_rozeti: v })} />} />
        </AyarKarti>

        <AyarKarti id="ab-gorunum" simge="yayin" baslik="Görünüm">
          <AyarSatiri baslik="Bülten başlığı" uyari={hatalar.tur_basligi}
            alt={<MetinGirdisi etiket="Bülten başlığı" deger={d("tur_basligi")} degis={(v) => set({ tur_basligi: v })} yerTutucu="Günün haberleri" />} />
          <AyarSatiri baslik="Alt not" uyari={hatalar.alt_not}
            alt={(
              <textarea aria-label="Alt not" value={d("alt_not")} onChange={(e) => set({ alt_not: e.target.value })} rows={4} maxLength={600}
                style={{ width: "100%", minWidth: 0, padding: "12px 14px", borderRadius: 12, border: `1px solid ${hatalar.alt_not ? RENK.kirmizi : RENK.kenar}`,
                  outline: "none", fontSize: 15, fontFamily: "inherit", color: RENK.yazi, background: "#fff", boxSizing: "border-box", resize: "vertical", lineHeight: 1.5 }} />
            )} />
        </AyarKarti>

        <AyarKarti id="ab-sinir" simge="kota" baslik="Sınırlar">
          <AyarSatiri baslik="Saatte en çok e-posta" uyari={hatalar.saatlik_limit}
            denetim={<SayiGirdisi etiket="Saatte en çok e-posta" deger={d("saatlik_limit")} birim="e-posta" alt={1} ust={20000} adim={1} hata={null}
              degis={(v) => set({ saatlik_limit: v === "" ? 0 : Math.round(v) })} />} />
          <AyarSatiri baslik="Günde en çok son dakika bülteni" uyari={hatalar.gunluk_sd_limit}
            denetim={<SayiGirdisi etiket="Günde en çok son dakika bülteni" deger={d("gunluk_sd_limit")} birim="bülten" alt={0} ust={200} adim={1} hata={null}
              degis={(v) => set({ gunluk_sd_limit: v === "" ? 0 : Math.round(v) })} />} />
        </AyarKarti>

        <AyarKarti id="ab-deneme" simge="gonderim" baslik="Deneme bülteni">
          <AyarSatiri baslik="Alıcı" alt={(
            <form onSubmit={(e) => { e.preventDefault(); void denemeGonder(); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span style={{ flex: "1 1 220px", minWidth: 0 }}>
                <MetinGirdisi etiket="Deneme bülteninin alıcısı" tur="email" deger={deneme} degis={setDeneme} yerTutucu="ad@ornek.com" />
              </span>
              <button type="submit" disabled={denemeMesgul || !deneme.trim()} className="kb-ab-ana-dugme" aria-busy={denemeMesgul}>
                {denemeMesgul ? "Gönderiliyor…" : "Gönder"}
              </button>
            </form>
          )} />
        </AyarKarti>
      </Izgara>

      <KayitCubugu sayi={degisen} mesgul={mesgul} hata={sunucuHatasi} kaydet={kaydet} vazgec={() => { setT({}); setSunucuHatasi(null); }} />
    </div>
  );
}
