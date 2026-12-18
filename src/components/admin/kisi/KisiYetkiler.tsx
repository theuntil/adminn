"use client";
/**
 * Yazar › Erişim › Roller ve izinler (46; 48: bölüm adı): roller (birden çok olabilir; izinler rollerin birleşimi), rollerin verdiği izinlerin
 * tam listesi ve yazar ayarları. Rol vermek için o rolün bütün izinlerine sahip olmak gerekir (sahibi yalnız
 * sahip verir) — kural sunucuda (admin_kullanici_rolleri_yaz); verilemeyen rol kilitli görünür.
 */
import React from "react";

import { izinGruplari, rolKumesiDegisti, rollerOku, type RollerOzeti } from "@/lib/ekip";
import type { Kapsam } from "@/lib/yetki";
import { R, IKON, KartBasligi, Rozet, Simge, Uyari, Yukleniyor, cagir, dugme, hata, kart } from "./ortak";
import type { KisiBaglami } from "./KisiSayfasi";

export default function KisiYetkiler({ b }: { b: KisiBaglami }) {
  const { k, api } = b;
  const [ozet, setOzet] = React.useState<RollerOzeti | null>(null);
  const [yukHata, setYukHata] = React.useState<string | null>(null);
  const ilk = React.useMemo(() => k.roller.map((r) => r.kod), [k.roller]);
  const [secili, setSecili] = React.useState<string[]>(ilk);
  const [mesgul, setMesgul] = React.useState(false);

  React.useEffect(() => setSecili(ilk), [ilk]);
  React.useEffect(() => {
    let canli = true;
    cagir(api, "admin_roller").then((x) => { if (canli) setOzet(rollerOku(x)); }).catch((e) => { if (canli) setYukHata(hata(e)); });
    return () => { canli = false; };
  }, [api]);

  const degisti = rolKumesiDegisti(ilk, secili);
  const kaydet = () => {
    const yap = async () => {
      setMesgul(true);
      try {
        await cagir(api, "admin_kullanici_rolleri_yaz", { p_kullanici: k.id, p_roller: secili });
        api.toast("success", "Roller güncellendi", "Kişiye bildirim ve e-posta gitti.");
        await b.yenile();
      } catch (e) {
        api.toast("error", "Roller kaydedilemedi", hata(e));
      } finally {
        setMesgul(false);
      }
    };
    if (!secili.length) b.onay("Bütün roller alınsın mı?", `${k.ad} panele giremez; hesabı okur olarak kalır, haberleri silinmez.`, "Rolleri al", () => void yap(), "danger");
    else void yap();
  };

  /* seçili rollerin izinleri: "hepsi" "kendi"yi geçer */
  const etkin: Record<string, Kapsam> = {};
  for (const r of ozet?.roller ?? []) {
    if (!secili.includes(r.kod)) continue;
    for (const [kod, kapsam] of Object.entries(r.izinler)) if (etkin[kod] !== "hepsi") etkin[kod] = kapsam;
  }
  const gruplar = ozet ? izinGruplari(ozet.izinler) : [];
  const toplamIzin = Object.keys(etkin).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {k.ben ? <Uyari ton="bilgi">Kendi rollerini değiştiremezsin; başka bir yönetici değiştirir.</Uyari> : null}
      {k.kurucu ? <Uyari ton="bilgi">Kurucunun rolleri buradan değişmez (Profil › Kurucu devri).</Uyari> : null}
      <section style={kart} aria-label="Roller">
        <KartBasligi simge={IKON.kalkan} baslik="Roller" alt="Kişinin panelde yapabildikleri rollerinin birleşimidir. Değişiklik kişiye bildirilir."
          sag={degisti ? (
            <>
              <button type="button" onClick={() => setSecili(ilk)} style={dugme("ikincil", true)} disabled={mesgul}>Vazgeç</button>
              <button type="button" onClick={kaydet} style={dugme("ana", true)} disabled={mesgul}>{mesgul ? <span className="kb-donen" aria-hidden="true" /> : null}Rolleri kaydet</button>
            </>
          ) : undefined} />
        {yukHata ? <Uyari ton="kotu">{yukHata}</Uyari> : !ozet ? <Yukleniyor satir={3} /> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))", gap: 10 }}>
            {ozet.roller.map((r) => {
              const acik = secili.includes(r.kod);
              const kilitli = !r.atanabilir || k.ben || k.kurucu || mesgul;
              return (
                <label key={r.kod} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px 16px", borderRadius: 18,
                  border: `2px solid ${acik ? R.koyu : R.cizgi}`, background: acik ? "#F6FBF1" : "#fff", cursor: kilitli ? "not-allowed" : "pointer", opacity: kilitli && !acik ? 0.6 : 1 }}>
                  <input type="checkbox" checked={acik} disabled={kilitli} style={{ width: 20, height: 20, marginTop: 2, accentColor: R.koyu, flex: "none" }}
                    onChange={(e) => setSecili((x) => (e.target.checked ? [...x, r.kod] : x.filter((y) => y !== r.kod)))} />
                  <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      {r.ad}{!r.atanabilir ? <Rozet ton="notr"><Simge d={IKON.kilit} boyut={11} />veremezsin</Rozet> : null}
                    </span>
                    {r.aciklama ? <span style={{ fontSize: 13, color: R.soluk, lineHeight: 1.4 }}>{r.aciklama}</span> : null}
                    <span style={{ fontSize: 12, color: R.soluk }}>{Object.keys(r.izinler).length} izin · {r.ikiAdim === "zorunlu" ? "iki adım zorunlu" : "iki adım isteğe bağlı"}</span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      {ozet ? (
        <section style={kart} aria-label="İzinler">
          <KartBasligi simge={IKON.tamam} baslik="Yapabildikleri" alt={secili.length ? `${toplamIzin} izin${degisti ? " (kaydedilmemiş seçime göre)" : ""}` : "Rolü yok: panele giremez."} />
          {secili.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 16 }}>
              {gruplar.map((g) => (
                <div key={g.grup} style={{ display: "flex", flexDirection: "column", gap: 6, padding: 16, borderRadius: 18, background: R.zemin }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: R.gri }}>{g.grup}</span>
                  {g.izinler.map((i) => {
                    const v = etkin[i.kod];
                    return (
                      <span key={i.kod} title={i.aciklama || undefined} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: v ? R.yazi : R.soluk }}>
                        <span style={{ width: 20, height: 20, borderRadius: 999, display: "grid", placeItems: "center", flex: "none",
                          background: v ? R.koyu : "transparent", border: v ? "none" : "2px solid #C9CCC5", color: "#fff" }}>
                          {v ? <Simge d={IKON.tamam} boyut={11} kalin={3} /> : null}
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>{i.ad}</span>
                        {v === "kendi" ? <Rozet ton="bilgi">yalnız kendisi</Rozet> : null}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
