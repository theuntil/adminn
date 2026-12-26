"use client";
/**
 * Servisler › Yapay zekâ › İstatistik (67 · ortak özet kartları ve bölümlerle): dönem (7 / 30 / 90 gün) için çağrı
 * (başarılı/hatalı dağılımı), maliyet, token ve hata oranı; altında simetrik iki sütun: günlük çağrı çubukları ve önem
 * dağılımı (0–100 bantları), çocuğa uygunluk ve kuralların uygulanma sayısı, görev başına sonuçlar (elle ve kuralla) ve
 * model başına kullanım. Kaynak: admin_ai_istatistik, admin_ai_gorev_istatistik.
 */
import React from "react";

import { RENK, Segment } from "@/components/admin/ayar/kit";
import { apiOku } from "@/components/admin/bildirim/ortak";
import { Bolum, BolumBos, CubukGrafik, HalkaGrafik, Izgara, ListeIskeleti, SeriAdi } from "@/components/admin/ortak/Bolum";
import OzetKartlari, { OzetDagilim, OzetIskelet } from "@/components/admin/ortak/OzetKartlari";
import {
  BANT_ADI, binlik, gorevIstatistigiOku, kisaSayi, kullanimOku, kullanimToplami, para, sure,
  type GorevIstatistigi, type Kullanim,
} from "@/lib/ai-yonetim";
import { BANT_RENGI, HataKutusu } from "./ortak";

type Donem = "7" | "30" | "90";
const SIMGE = {
  maliyet: "M12 3v18M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.2-4.5 3.2c0 4.6 9 2.6 9 7.4 0 2-2 3.4-4.5 3.4s-4.5-1.2-4.5-3",
  token: "M4 7h16M4 12h10M4 17h7",
  hata: "M12 8v5M12 16.5h.01M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
} as const;

const kisaGun = (gun: string) => {
  const d = new Date(`${gun}T12:00:00`);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) : gun;
};

export default function AiIstatistik(props: { api?: unknown }) {
  const api = apiOku(props.api);
  const [donem, setDonem] = React.useState<Donem>("30");
  const [k, setK] = React.useState<Kullanim | null | undefined>(undefined);
  const [g, setG] = React.useState<GorevIstatistigi | null | undefined>(undefined);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb) return;
    const gun = Number(donem);
    const [a, b] = await Promise.all([sb.rpc("admin_ai_istatistik", { p_gun: gun }), sb.rpc("admin_ai_gorev_istatistik", { p_gun: gun })]);
    setK(a.error ? null : kullanimOku(a.data));
    setG(b.error ? null : gorevIstatistigiOku(b.data));
  }, [api, donem]);
  React.useEffect(() => { setK(undefined); setG(undefined); void oku(); }, [oku]);

  if (!api) return null;
  const t = k ? kullanimToplami(k.gunluk) : null;
  const oran = t && t.cagri ? t.hata / t.cagri : 0;
  const cocukToplam = g ? g.cocuk.uygun + g.cocuk.uygunDegil + g.cocuk.bekleyen : 0;
  const yaz = (n: number) => `%${(n * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Segment etiket="Dönem" deger={donem} secenekler={[["7", "7 gün"], ["30", "30 gün"], ["90", "90 gün"]]} degis={setDonem} />
      </div>
      {k === null || g === null ? <HataKutusu metin="İstatistik okunamadı. Ayar yönetme izni gerekir." yeniden={() => void oku()} /> : null}
      {t ? (
        <OzetKartlari etiket="Dönem özeti" kartlar={[
          { anahtar: "cagri", etiket: "Çağrı", deger: kisaSayi(t.cagri), vurgu: true,
            ek: t.cagri ? <OzetDagilim parcalar={[{ ad: "Başarılı", sayi: t.cagri - t.hata, renk: "var(--kb-vurgu, #9FE870)" }, { ad: "Hatalı", sayi: t.hata, renk: "#FF8A8F" }]} /> : undefined,
            aciklama: t.cagri ? undefined : `Son ${donem} günde çağrı yok` },
          { anahtar: "maliyet", etiket: "Maliyet", deger: para(t.maliyet), ikon: SIMGE.maliyet, ton: "var(--kb-yumusak, #E2F6D5)",
            aciklama: t.cagri ? `Çağrı başı ${para(t.maliyet / t.cagri)}` : `Son ${donem} gün` },
          { anahtar: "token", etiket: "Token", deger: kisaSayi(t.tokensIn + t.tokensOut), ikon: SIMGE.token,
            aciklama: `Giriş ${kisaSayi(t.tokensIn)} · çıkış ${kisaSayi(t.tokensOut)}` },
          { anahtar: "hata", etiket: "Hata oranı", deger: yaz(t.cagri ? oran : 0), ikon: SIMGE.hata, ton: oran > 0.05 ? "#FBE9EA" : undefined,
            aciklama: `${binlik(t.hata)} hata` },
        ]} />
      ) : k === undefined ? <OzetIskelet /> : null}

      <Izgara>
        <Bolum baslik="Günlük çağrı" alt={k && k.gunluk.length ? `${kisaGun(k.gunluk[0]!.gun)} – ${kisaGun(k.gunluk[k.gunluk.length - 1]!.gun)}` : undefined}
          sag={<><SeriAdi renk={RENK.koyu} ad="Başarılı" /><SeriAdi renk="#FFB3A1" ad="Hatalı" /></>}>
          {k === undefined ? <ListeIskeleti satir={2} /> : !k || !t?.cagri ? <BolumBos baslik="Bu dönemde çağrı yok" /> : (
            <CubukGrafik renkB="#FFB3A1" ozet={`Günlük çağrı: toplam ${binlik(t.cagri)}`}
              gunler={k.gunluk.map((x) => ({ anahtar: x.gun, etiket: kisaGun(x.gun), a: Math.max(0, x.cagri - x.hata), b: x.hata,
                ipucu: `${kisaGun(x.gun)} · ${binlik(x.cagri)} çağrı${x.hata ? ` · ${binlik(x.hata)} hata` : ""} · ${para(x.maliyet)}` }))} />
          )}
        </Bolum>
        <Bolum baslik="Önem dağılımı" alt={g && g.onem.ortalama !== null ? `Ortalama ${g.onem.ortalama}` : undefined}>
          {g === undefined ? <ListeIskeleti satir={2} /> : !g?.onem.toplam ? <BolumBos baslik="Puanlanan haber yok" /> : (
            <HalkaGrafik merkez={binlik(g.onem.toplam)} merkezAlt="haber"
              dilimler={g.onem.bantlar.slice().reverse().map((b) => ({ anahtar: b.bant, ad: `${BANT_ADI[b.bant]} · ${b.ad}`, deger: b.sayi, renk: BANT_RENGI[b.bant] }))} />
          )}
        </Bolum>
      </Izgara>

      <Izgara>
        <Bolum baslik="Çocuğa uygunluk" alt={cocukToplam ? `${binlik(cocukToplam)} haber` : undefined}>
          {g === undefined ? <ListeIskeleti satir={2} /> : !cocukToplam ? <BolumBos baslik="Karar verilen haber yok" /> : (
            <HalkaGrafik merkez={binlik(cocukToplam)} merkezAlt="haber" dilimler={[
              { anahtar: "uygun", ad: "Uygun", deger: g!.cocuk.uygun, renk: "var(--kb-vurgu, #9FE870)" },
              { anahtar: "degil", ad: "Uygun değil", deger: g!.cocuk.uygunDegil, renk: "#CB272F" },
              { anahtar: "bekliyor", ad: "Karar bekliyor", deger: g!.cocuk.bekleyen, renk: "#F0B44C" },
            ]} />
          )}
        </Bolum>
        <Bolum liste baslik="Kurallar">
          {g === undefined ? <ListeIskeleti satir={3} /> : !g?.kurallar.length ? <BolumBos baslik="Kural yok" /> : (
            <ul aria-label="Kuralların uygulanması" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {g.kurallar.map((r) => (
                <li key={r.id} className="kb-bl-satir" style={{ opacity: r.aktif ? 1 : 0.6 }}>
                  <span className="kb-bl-satir-metin">
                    <span className="kb-bl-satir-baslik">{r.ad}</span>
                    <span className="kb-bl-satir-alt">{r.aktif ? "Açık" : "Kapalı"}</span>
                  </span>
                  <span className="kb-bl-satir-sag" style={{ flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                    <strong style={{ fontSize: 14, color: RENK.yazi }}>{binlik(r.uygulama)} haber</strong>
                    <span>{binlik(r.is)} iş</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Bolum>
      </Izgara>

      <Izgara>
        <Bolum baslik="Görevler">
          {g === undefined ? <ListeIskeleti satir={3} /> : !g?.gorevler.length ? <BolumBos baslik="Bu dönemde görev çalışmadı" /> : (
            <Tablo basliklar={["Görev", "Biten", "Hata", "Elle", "Kural"]} satirlar={g.gorevler.map((x) => [x.ad, binlik(x.tamam), binlik(x.hata), binlik(x.elle), binlik(x.kural)])}
              vurgu={g.gorevler.map((x) => x.hata > 0)} />
          )}
        </Bolum>
        <Bolum baslik="Modeller">
          {k === undefined ? <ListeIskeleti satir={3} /> : !k?.modeller.length ? <BolumBos baslik="Bu dönemde çağrı yok" /> : (
            <Tablo basliklar={["Model", "Çağrı", "Başarı", "Maliyet", "Süre"]}
              satirlar={k.modeller.map((m) => [m.model, binlik(m.cagri), `%${m.cagri ? Math.round((m.basarili / m.cagri) * 100) : 0}`, para(m.maliyet), sure(m.ortMs)])}
              vurgu={k.modeller.map((m) => m.cagri > 0 && m.hata / m.cagri > 0.05)} />
          )}
        </Bolum>
      </Izgara>
    </div>
  );
}

function Tablo({ basliklar, satirlar, vurgu }: { basliklar: readonly string[]; satirlar: ReadonlyArray<readonly string[]>; vurgu?: readonly boolean[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr>
            {basliklar.map((b, i) => (
              <th key={b} scope="col" style={{ textAlign: i ? "right" : "left", padding: "6px 8px", fontSize: 12.5, fontWeight: 600, color: RENK.soluk, whiteSpace: "nowrap", borderBottom: `1px solid ${RENK.cizgi}` }}>{b}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s, j) => (
            <tr key={`${s[0]}-${j}`}>
              {s.map((h, i) => (
                <td key={i} style={{ textAlign: i ? "right" : "left", padding: "9px 8px", borderBottom: j === satirlar.length - 1 ? "none" : `1px solid ${RENK.cizgi}`, fontVariantNumeric: "tabular-nums",
                  fontWeight: i ? 500 : 600, color: i === 2 && vurgu?.[j] ? "#A11F26" : RENK.yazi, whiteSpace: i ? "nowrap" : "normal", maxWidth: i ? undefined : 220,
                  overflow: "hidden", textOverflow: "ellipsis" }}>{h}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
