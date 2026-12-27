"use client";
/**
 * 74 — KONUNUN MEDYA ARŞİVİ (en çok 300 dosya). 75 · haber ekleme sayfasının medya adımıyla aynı davranış:
 *   · Ekle düğmesi ya da sürükle-bırak (aynı anda iki dosya, her biri ilerlemesiyle); görsel, video, ses ve BELGE
 *     (PDF, TXT, CSV, Word, Excel, PowerPoint, ZIP — PDF'in ilk sayfası ve metnin ilk satırları önizleme olur).
 *   · Döşemeler sürüklenerek sıralanır (ilk döşeme büyük); köşedeki × dosyayı arşivden ve depodan siler (onayla).
 *   · Döşemeye basınca TAM EKRAN GALERİ: oklar, klavye, küçük resim şeridi; başlık ve açıklama/kaynak orada yazılır;
 *     kapak ya da avatar yapma, sırada öne/arkaya alma, silme. Belgede önizleme ve indirme.
 * Uçlar: admin_konu_medya_ekle (yukleme.ts), admin_konu_medya_guncelle, admin_konu_medya_sirala, admin_konu_medya_sil.
 */
import React from "react";

import { cagir } from "@/components/admin/erisim/ortak";
import { cdn, hata, IKON, Simge } from "@/components/admin/kisi/ortak";
import { gorselAdresi } from "@/lib/kisi";
import {
  BELGE_ADI, baytMetni, belgeTuru, KONU_KABUL, konuDosyaSinifla, MEDYA_ADI, sureMetni, tasi,
  type KonuAyrinti, type KonuMedyasi, type KonuMedyaTuru,
} from "@/lib/konu";

import type { KonuApi } from "./ortak";
import { konuDosyasiYukle } from "./yukleme";

const YUKLE = "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4";
const OYNAT = "M8 5v14l11-7z";
const SES = "M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z";
const GORSEL = "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2";
const BELGE = "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4";
const INDIR = "M12 4v12M7 11l5 5 5-5M5 20h14";
const ONCEKI = "M15 18l-6-6 6-6";
const SONRAKI = "M9 6l6 6-6 6";
const ESZAMANLI = 2;

type Kuyruk = { kimlik: string; ad: string; yuzde: number; hata: string | null };
type Suzgec = "hepsi" | KonuMedyaTuru;

const adres = (key: string | null) => gorselAdresi(cdn(), key, null);
const turEtiketi = (m: KonuMedyasi) => (m.tur === "belge" ? BELGE_ADI[belgeTuru(m.mime, m.ad)] : MEDYA_ADI[m.tur]);
/** döşemedeki görsel: görselin küçük kopyası, videonun kapak karesi, belgenin önizlemesi */
const kucukAdres = (m: KonuMedyasi) => adres(m.tur === "ses" ? null : m.kucukKey ?? (m.tur === "gorsel" ? m.key : null));

export default function KonuMedya({ api, konu, degisti, kaydet }: {
  api: KonuApi; konu: KonuAyrinti; degisti: () => Promise<void>; kaydet: (d: Record<string, unknown>, b?: string) => Promise<boolean>;
}) {
  const [suzgec, setSuzgec] = React.useState<Suzgec>("hepsi");
  const [kuyruk, setKuyruk] = React.useState<Kuyruk[]>([]);
  const [sira, setSira] = React.useState<string[] | null>(null);
  const [surukle, setSurukle] = React.useState<string | null>(null);
  const [acik, setAcik] = React.useState<string | null>(null);
  const [birak, setBirak] = React.useState(false);
  const girdi = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => { setSira(null); }, [konu.medya]);
  const medya = React.useMemo(() => {
    if (!sira) return konu.medya;
    const h = new Map(konu.medya.map((m) => [m.id, m]));
    return sira.map((id) => h.get(id)).filter((m): m is KonuMedyasi => Boolean(m));
  }, [konu.medya, sira]);
  const gorunen = suzgec === "hepsi" ? medya : medya.filter((m) => m.tur === suzgec);
  const sayilar: Record<KonuMedyaTuru, number> = { gorsel: 0, video: 0, ses: 0, belge: 0 };
  for (const m of konu.medya) sayilar[m.tur] += 1;
  const turSayisi = (Object.keys(sayilar) as KonuMedyaTuru[]).filter((t) => sayilar[t] > 0).length;
  const kalan = Math.max(0, konu.medyaSinir - konu.medya.length - kuyruk.filter((k) => !k.hata).length);

  const dosyalariAl = async (liste: File[]) => {
    const sb = api.sb();
    if (!sb || !liste.length) return;
    const sorunlar: string[] = [];
    const uygun: Array<{ dosya: File; sinif: Exclude<ReturnType<typeof konuDosyaSinifla>, { sorun: string }> }> = [];
    for (const d of liste) {
      const s = konuDosyaSinifla(d);
      if ("sorun" in s) sorunlar.push(s.sorun);
      else uygun.push({ dosya: d, sinif: s });
    }
    if (uygun.length > kalan) {
      sorunlar.push(`Arşivde ${kalan} dosyalık yer var; ilk ${kalan} dosya yüklenecek.`);
      uygun.splice(kalan);
    }
    if (sorunlar.length) api.toast("error", sorunlar.length === 1 ? "Bir dosya eklenemedi" : `${sorunlar.length} uyarı`, sorunlar.slice(0, 3).join(" · "));
    if (!uygun.length) return;
    const isler = uygun.map((u) => ({ ...u, kimlik: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}` }));
    setKuyruk((k) => [...k, ...isler.map((i) => ({ kimlik: i.kimlik, ad: i.sinif.ad, yuzde: 0, hata: null }))]);
    let siradaki = 0;
    let basarili = 0;
    const calisan = async () => {
      while (siradaki < isler.length) {
        const is = isler[siradaki++]!;
        try {
          await konuDosyasiYukle(sb, is.dosya, is.sinif, konu.id, (y) => setKuyruk((k) => k.map((x) => (x.kimlik === is.kimlik ? { ...x, yuzde: y } : x))));
          basarili++;
          setKuyruk((k) => k.filter((x) => x.kimlik !== is.kimlik));
        } catch (e) {
          setKuyruk((k) => k.map((x) => (x.kimlik === is.kimlik ? { ...x, hata: hata(e) } : x)));
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(ESZAMANLI, isler.length) }, () => calisan()));
    if (basarili) api.toast("success", basarili === 1 ? "Dosya arşive eklendi" : `${basarili} dosya arşive eklendi`);
    await degisti();
  };

  const siraKaydet = async (yeni: string[]) => {
    if (yeni.join() === konu.medya.map((m) => m.id).join()) { setSira(null); return; }
    setSira(yeni);
    try {
      await cagir(api, "admin_konu_medya_sirala", { p: { konu_id: konu.id, siralama: yeni } });
    } catch (e) {
      api.toast("error", "Sıra kaydedilemedi", e as Error);
    } finally {
      await degisti();
    }
  };

  const sil = (m: KonuMedyasi, sonra?: () => void) => api.confirm("Dosya silinsin mi?", `${m.baslik ?? m.ad} arşivden ve depodan silinir.`, "Sil", () => {
    void cagir(api, "admin_konu_medya_sil", { p_id: m.id }).then(async () => {
      api.toast("success", "Dosya silindi");
      sonra?.();
      await degisti();
    }, (e) => api.toast("error", "Silinemedi", e as Error));
  }, "danger");

  const dosyaSurukleniyor = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files");
  const acikMedya = acik ? medya.find((m) => m.id === acik) ?? null : null;
  const siralanir = suzgec === "hepsi" && medya.length > 1;

  return (
    <section className="kb-kn-arsiv" aria-label="Medya arşivi"
      onDragOver={(e) => { if (dosyaSurukleniyor(e)) { e.preventDefault(); setBirak(true); } }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setBirak(false); }}
      onDrop={(e) => { if (dosyaSurukleniyor(e)) { e.preventDefault(); setBirak(false); void dosyalariAl(Array.from(e.dataTransfer.files)); } }}
      data-birak={birak ? "1" : "0"}>
      <input ref={girdi} type="file" multiple accept={KONU_KABUL} hidden aria-label="Arşive dosya seç"
        onChange={(e) => { void dosyalariAl(Array.from(e.target.files ?? [])); e.target.value = ""; }} />

      {konu.medya.length ? (
        <div className="kb-kn-arsiv-ust">
          {turSayisi > 1 ? (
            <div className="kb-vt-cipler kb-kn-suzgec" role="group" aria-label="Göster">
              {(["hepsi", "gorsel", "video", "ses", "belge"] as const).filter((k) => k === "hepsi" || sayilar[k] > 0).map((k) => (
                <button key={k} type="button" className="kb-vt-cip" aria-pressed={suzgec === k} onClick={() => setSuzgec(k)}>
                  {k === "hepsi" ? "Tümü" : MEDYA_ADI[k]}<span>{k === "hepsi" ? konu.medya.length : sayilar[k]}</span>
                </button>
              ))}
            </div>
          ) : <span className="kb-kn-arsiv-sayi">{konu.medya.length} / {konu.medyaSinir}</span>}
          <button type="button" className="kb-kn-ekle" onClick={() => girdi.current?.click()} disabled={kalan === 0}>
            <Simge d={IKON.arti} boyut={16} kalin={2.2} />Ekle
          </button>
        </div>
      ) : null}

      {kuyruk.length ? (
        <ul className="kb-kn-kuyruk" aria-label="Yüklenen dosyalar">
          {kuyruk.map((k) => (
            <li key={k.kimlik} data-hata={k.hata ? "1" : "0"}>
              <span className="kb-kn-kuyruk-ad">{k.ad}</span>
              {k.hata ? (
                <>
                  <span className="kb-vt-hata">{k.hata}</span>
                  <button type="button" className="kb-vt-ikon" onClick={() => setKuyruk((q) => q.filter((x) => x.kimlik !== k.kimlik))} aria-label="Listeden kaldır"><Simge d={IKON.kapat} boyut={14} /></button>
                </>
              ) : (
                <span className="kb-kn-kuyruk-cubuk" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(k.yuzde)} aria-label={`${k.ad} yükleniyor`}>
                  <span style={{ width: `${Math.max(4, Math.min(100, k.yuzde))}%` }} />
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {gorunen.length ? (
        <ul className="kb-kn-mozaik" aria-label="Arşiv">
          {gorunen.map((m, i) => (
            <Doseme key={m.id} m={m} sira={i + 1} konu={konu} siralanir={siralanir} surukleniyor={surukle === m.id}
              ac={() => setAcik(m.id)} kaldir={() => sil(m)}
              surukleBasla={() => { setSurukle(m.id); setSira(medya.map((x) => x.id)); }}
              surukleUstunde={() => { if (surukle && surukle !== m.id) setSira((s) => tasi(s ?? medya.map((x) => x.id), surukle, i)); }}
              surukleBitti={() => { setSurukle(null); if (sira) void siraKaydet(sira); }} />
          ))}
          {suzgec === "hepsi" && kalan > 0 ? (
            <li className="kb-kn-doseme kb-kn-doseme--ekle">
              <button type="button" className="kb-kn-doseme-ekle" onClick={() => girdi.current?.click()} aria-label="Dosya ekle">
                <Simge d={YUKLE} boyut={24} />
              </button>
            </li>
          ) : null}
        </ul>
      ) : konu.medya.length ? (
        <p className="kb-vt-yok">Bu türde dosya yok.</p>
      ) : !kuyruk.length ? (
        <div className="kb-kn-bos-alan" data-aktif={birak ? "1" : "0"}>
          <span className="kb-kn-bos-ikon" aria-hidden><Simge d={YUKLE} boyut={26} /></span>
          <b>Dosyaları buraya sürükle</b>
          <button type="button" className="kb-kn-bos-sec" onClick={() => girdi.current?.click()}>
            <Simge d={IKON.arti} boyut={16} kalin={2.2} />Dosya seç
          </button>
        </div>
      ) : null}

      {acikMedya ? (
        <Galeri api={api} m={acikMedya} konu={konu} medya={medya} kapat={() => setAcik(null)} gec={(id) => setAcik(id)}
          degisti={degisti} kaydet={kaydet} siraKaydet={siraKaydet} sil={sil} />
      ) : null}
    </section>
  );
}

function Doseme({ m, sira, konu, siralanir, surukleniyor, ac, kaldir, surukleBasla, surukleUstunde, surukleBitti }: {
  m: KonuMedyasi; sira: number; konu: KonuAyrinti; siralanir: boolean; surukleniyor: boolean; ac: () => void; kaldir: () => void;
  surukleBasla: () => void; surukleUstunde: () => void; surukleBitti: () => void;
}) {
  const kucuk = kucukAdres(m);
  const kapak = konu.kapakKey !== null && (konu.kapakKey === m.key || konu.kapakKey === m.kucukKey);
  const avatar = konu.avatarKey !== null && (konu.avatarKey === m.key || konu.avatarKey === m.kucukKey);
  const bt = m.tur === "belge" ? belgeTuru(m.mime, m.ad) : null;
  return (
    <li className="kb-kn-doseme" data-tur={m.tur} data-belge={bt ?? undefined} data-surukleniyor={surukleniyor ? "1" : "0"} draggable={siralanir}
      onDragStart={siralanir ? (e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", m.id); surukleBasla(); } : undefined}
      onDragOver={siralanir ? (e) => { if (!Array.from(e.dataTransfer.types).includes("Files")) { e.preventDefault(); surukleUstunde(); } } : undefined}
      onDragEnd={siralanir ? surukleBitti : undefined}>
      <button type="button" className="kb-kn-doseme-ac" onClick={ac} aria-label={`${turEtiketi(m)}: ${m.baslik ?? m.ad}`}>
        {kucuk ? <img src={kucuk} alt="" loading="lazy" draggable={false} /> : (
          <span className="kb-kn-doseme-ikon" aria-hidden>
            <span><Simge d={m.tur === "ses" ? SES : m.tur === "video" ? OYNAT : m.tur === "belge" ? BELGE : GORSEL} boyut={26} /></span>
            {m.tur === "ses" || m.tur === "belge" ? <b>{m.baslik ?? m.ad}</b> : null}
          </span>
        )}
        {m.tur === "video" && kucuk ? <span className="kb-kn-doseme-oynat" aria-hidden><Simge d={OYNAT} boyut={18} /></span> : null}
        <span className="kb-kn-doseme-ust" aria-hidden>
          <span className="kb-kn-doseme-no">{sira}</span>
          {m.tur !== "gorsel" ? <span className="kb-kn-doseme-tur">{turEtiketi(m)}</span> : null}
          {kapak || avatar ? <span className="kb-kn-doseme-rozet">{kapak && avatar ? "Kapak · Avatar" : kapak ? "Kapak" : "Avatar"}</span> : null}
        </span>
        {(m.tur === "video" || m.tur === "ses") && m.sure ? <span className="kb-kn-doseme-sure">{sureMetni(m.sure)}</span> : null}
        {m.tur === "belge" && kucuk ? <span className="kb-kn-doseme-alt">{m.baslik ?? m.ad}</span>
          : m.baslik && m.tur !== "ses" && m.tur !== "belge" ? <span className="kb-kn-doseme-alt">{m.baslik}</span> : null}
      </button>
      <button type="button" className="kb-kn-doseme-x" onClick={kaldir} aria-label={`${m.baslik ?? m.ad} dosyasını sil`} title="Sil">
        <Simge d={IKON.kapat} boyut={13} kalin={2.6} />
      </button>
    </li>
  );
}

function Galeri({ api, m, konu, medya, kapat, gec, degisti, kaydet, siraKaydet, sil }: {
  api: KonuApi; m: KonuMedyasi; konu: KonuAyrinti; medya: KonuMedyasi[]; kapat: () => void; gec: (id: string) => void;
  degisti: () => Promise<void>; kaydet: (d: Record<string, unknown>, b?: string) => Promise<boolean>; siraKaydet: (s: string[]) => Promise<void>;
  sil: (m: KonuMedyasi, sonra?: () => void) => void;
}) {
  const [baslik, setBaslik] = React.useState(m.baslik ?? "");
  const [aciklama, setAciklama] = React.useState(m.aciklama ?? "");
  const [mesgul, setMesgul] = React.useState(false);
  const kutu = React.useRef<HTMLDivElement>(null);
  const serit = React.useRef<HTMLDivElement>(null);
  const dokunma = React.useRef<number | null>(null);
  const i = medya.findIndex((x) => x.id === m.id);
  const onceki = i > 0 ? medya[i - 1] : null;
  const sonraki = i >= 0 && i < medya.length - 1 ? medya[i + 1] : null;
  React.useEffect(() => { setBaslik(m.baslik ?? ""); setAciklama(m.aciklama ?? ""); }, [m]);
  React.useEffect(() => {
    const once = document.activeElement as HTMLElement | null;
    kutu.current?.focus();
    const tasma = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = tasma; once?.focus?.(); };
  }, []);
  React.useEffect(() => {
    serit.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [m.id]);
  /* Tuşlar belge düzeyinde: tıklanan düğme devre dışı kalınca odak gövdeye düşse de Esc ve oklar çalışır. Üstte başka
     kipli pencere (silme onayı) varsa tuşlar onundur. */
  React.useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const k = kutu.current;
      if (!k || e.defaultPrevented) return;
      const ust = Array.from(document.querySelectorAll<HTMLElement>('[aria-modal="true"]')).pop();
      if (ust && ust !== k) return;
      const hedef = e.target;
      if (e.key === "Escape") { e.preventDefault(); kapat(); return; }
      if (e.key === "Tab") {
        const odaklar = Array.from(k.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, textarea, audio[controls], video[controls]"));
        if (!odaklar.length) { e.preventDefault(); k.focus(); return; }
        const ilk = odaklar[0], son = odaklar[odaklar.length - 1];
        const icinde = hedef instanceof Node && k.contains(hedef) && hedef !== k;
        if (!icinde) { e.preventDefault(); (e.shiftKey ? son : ilk).focus(); }
        else if (e.shiftKey && hedef === ilk) { e.preventDefault(); son.focus(); }
        else if (!e.shiftKey && hedef === son) { e.preventDefault(); ilk.focus(); }
        return;
      }
      const yazi = hedef instanceof HTMLInputElement || hedef instanceof HTMLTextAreaElement || hedef instanceof HTMLMediaElement;
      if (yazi) return;
      if (e.key === "ArrowLeft" && onceki) { e.preventDefault(); gec(onceki.id); }
      else if (e.key === "ArrowRight" && sonraki) { e.preventDefault(); gec(sonraki.id); }
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [kapat, gec, onceki, sonraki]);
  /* düğme işi bitince devre dışı kalırsa odak pencereye döner */
  const odakKoru = async (is: Promise<unknown>) => {
    await is;
    const k = kutu.current;
    if (k && !k.contains(document.activeElement)) k.focus();
  };
  const kirli = baslik.trim() !== (m.baslik ?? "") || aciklama.trim() !== (m.aciklama ?? "");

  const metniKaydet = async () => {
    if (!kirli) return;
    setMesgul(true);
    try {
      await cagir(api, "admin_konu_medya_guncelle", { p: { id: m.id, baslik: baslik.trim() || null, aciklama: aciklama.trim() || null } });
      api.toast("success", "Açıklama kaydedildi");
      await degisti();
    } catch (e) {
      api.toast("error", "Kaydedilemedi", e as Error);
    } finally {
      setMesgul(false);
    }
  };
  const tasiBir = (yon: -1 | 1) => void odakKoru(siraKaydet(tasi(medya.map((x) => x.id), m.id, i + yon)));
  const kapakMi = konu.kapakKey === m.key;
  const avatarAnahtari = m.kucukKey ?? m.key;
  const avatarMi = konu.avatarKey === avatarAnahtari || konu.avatarKey === m.key;
  const kaynak = adres(m.key);
  const bt = m.tur === "belge" ? belgeTuru(m.mime, m.ad) : null;
  const bilgi = [turEtiketi(m), m.w && m.h ? `${m.w}×${m.h}` : null, sureMetni(m.sure) || null, baytMetni(m.bayt) || null].filter(Boolean).join(" · ");

  return (
    <div className="kb-kn-galeri" role="dialog" aria-modal="true" aria-label="Medya galerisi" ref={kutu} tabIndex={-1}
      onTouchStart={(e) => { dokunma.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        const bas = dokunma.current;
        dokunma.current = null;
        const son = e.changedTouches[0]?.clientX;
        if (bas === null || son === undefined || Math.abs(son - bas) < 60) return;
        if (son < bas && sonraki) gec(sonraki.id); else if (son > bas && onceki) gec(onceki.id);
      }}>
      <div className="kb-kn-galeri-ust">
        <span className="kb-kn-galeri-sayac">{i + 1} / {medya.length}</span>
        <span className="kb-kn-galeri-ad"><span>{m.ad}</span><small>{bilgi}</small></span>
        {m.tur === "gorsel" ? (
          <>
            <button type="button" className="kb-kn-galeri-dugme" disabled={kapakMi} onClick={() => void odakKoru(kaydet({ kapak_key: m.key }, "Kapak olarak ayarlandı"))}>{kapakMi ? "Kapak bu" : "Kapak yap"}</button>
            <button type="button" className="kb-kn-galeri-dugme" disabled={avatarMi} onClick={() => void odakKoru(kaydet({ avatar_key: avatarAnahtari }, "Avatar olarak ayarlandı"))}>{avatarMi ? "Avatar bu" : "Avatar yap"}</button>
          </>
        ) : null}
        <button type="button" className="kb-kn-galeri-dugme" disabled={!onceki} onClick={() => tasiBir(-1)} aria-label="Sırada öne al" title="Öne al">Öne al</button>
        <button type="button" className="kb-kn-galeri-dugme" disabled={!sonraki} onClick={() => tasiBir(1)} aria-label="Sırada arkaya al" title="Arkaya al">Arkaya al</button>
        <button type="button" className="kb-kn-galeri-yuvarlak" data-ton="kotu" aria-label="Sil" title="Sil"
          onClick={() => sil(m, () => { if (sonraki) gec(sonraki.id); else if (onceki) gec(onceki.id); else kapat(); })}>
          <Simge d={IKON.cop} boyut={16} />
        </button>
        <button type="button" className="kb-kn-galeri-kapat" onClick={kapat} aria-label="Kapat"><Simge d={IKON.kapat} boyut={18} kalin={2.4} /></button>
      </div>

      <div className="kb-kn-galeri-sahne">
        <div key={m.id} className="kb-kn-galeri-icerik">
          {m.tur === "gorsel" && kaynak ? <img src={kaynak} alt={m.baslik ?? ""} /> : null}
          {m.tur === "video" && kaynak ? <video src={kaynak} poster={adres(m.kucukKey) ?? undefined} controls playsInline preload="metadata" /> : null}
          {m.tur === "ses" && kaynak ? (
            <div className="kb-kn-galeri-ses">
              <span aria-hidden><Simge d={SES} boyut={36} /></span>
              <b>{m.baslik ?? m.ad}</b>
              <audio src={kaynak} controls preload="metadata" />
            </div>
          ) : null}
          {m.tur === "belge" ? (
            <div className="kb-kn-galeri-belge" data-belge={bt ?? undefined}>
              {m.kucukKey ? <img src={adres(m.kucukKey) ?? undefined} alt="" /> : (
                <span className="kb-kn-galeri-belge-ikon" aria-hidden><Simge d={BELGE} boyut={44} /><b>{bt ? BELGE_ADI[bt] : "Belge"}</b></span>
              )}
              {kaynak ? (
                <a className="kb-kn-galeri-indir" href={kaynak} download={m.ad} rel="noopener">
                  <Simge d={INDIR} boyut={17} />İndir
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
        {onceki ? <button type="button" className="kb-kn-galeri-ok" data-yon="sol" onClick={() => gec(onceki.id)} aria-label="Önceki"><Simge d={ONCEKI} boyut={20} kalin={2.4} /></button> : null}
        {sonraki ? <button type="button" className="kb-kn-galeri-ok" data-yon="sag" onClick={() => gec(sonraki.id)} aria-label="Sonraki"><Simge d={SONRAKI} boyut={20} kalin={2.4} /></button> : null}
      </div>

      <div className="kb-kn-galeri-alt">
        <form className="kb-kn-galeri-metin" onSubmit={(e) => { e.preventDefault(); void odakKoru(metniKaydet()); }}>
          <input value={baslik} onChange={(e) => setBaslik(e.target.value)} maxLength={300} placeholder="Başlık" aria-label="Başlık" />
          <input value={aciklama} onChange={(e) => setAciklama(e.target.value)} maxLength={1000} placeholder="Açıklama ya da kaynak" aria-label="Açıklama ya da kaynak" />
          <button type="submit" disabled={!kirli || mesgul} aria-busy={mesgul || undefined}>
            {mesgul ? <span className="kb-donen" aria-hidden /> : null}Kaydet
          </button>
        </form>
        {medya.length > 1 ? (
          <div className="kb-kn-galeri-serit" ref={serit}>
            {medya.map((x, k) => {
              const u = kucukAdres(x);
              return (
                <button key={x.id} type="button" onClick={() => gec(x.id)} aria-label={`${k + 1}. ${turEtiketi(x)}: ${x.baslik ?? x.ad}`} aria-current={x.id === m.id ? "true" : undefined}
                  data-tur={x.tur}>
                  {u ? <img src={u} alt="" /> : <Simge d={x.tur === "ses" ? SES : x.tur === "belge" ? BELGE : x.tur === "video" ? OYNAT : GORSEL} boyut={18} />}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
