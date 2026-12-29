"use client";
/**
 * Yazarın bekleyen değişikliği (64) — Onay bekleyenler › değişiklik kartı › bu sayfa (/onay-bekleyenler/degisiklik/:id).
 *
 * Yalnız DEĞİŞEN alanlar: başlık ve spot kelime kelime (silinen üstü çizili, eklenen vurgulu), kategori, şehir,
 * etiketler, kapak (yan yana), medya (68: haberin gerçek medyası; bekleyen sürüme yüklenen "Yeni", onayda kaldırılacak
 * dosya sayısı), konum (68), sosyal medya ve metnin TAMAMI paragraf paragraf (değişmeyen uzun bölümler
 * katlanır, açılabilir). Altta Reddet / Onayla (admin_degisiklik_karar); karar verilince Onay bekleyenler'e dönülür.
 * Veri: admin_degisiklik_ayrinti (yayınlama izni; sunucu da aynı izni ister).
 */
import React from "react";

import { apiOku, Iskelet } from "@/components/admin/bildirim/ortak";
import { goreliZaman } from "@/lib/bildirim-kutu";
import {
  degisenAlanlar, degisiklikAyrintisiOku, galeri, type DegisiklikAyrintisi as Ayrinti, type DegisiklikMedyasi, type HaberHali,
} from "@/lib/bekleyen-degisiklik";
import { kapakAdres } from "@/lib/medya-adres";
import { gomuGorunenKimlik, gomuTurAdi, type Gomu } from "@/lib/gomu";
import { hataMetni, type VeriHatasi } from "@/lib/hata";
import { katla, kelimeFarki, metinFarki, type FarkParcasi } from "@/lib/metin-farki";
import { izinVar } from "@/lib/yetki";

const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Onay = (baslik: string, metin: string, dugme: string, tamam: () => void, ton?: "danger" | "neutral") => void;
function onayOku(x: unknown): Onay {
  const c = (x as { confirm?: unknown } | null | undefined)?.confirm;
  if (typeof c === "function") return c as Onay;
  return (baslik, metin, _d, tamam) => { if (typeof window !== "undefined" && window.confirm(`${baslik}\n\n${metin}`)) tamam(); };
}
const hata = (e: unknown): string => hataMetni(e instanceof Error ? { message: e.message } : (e as VeriHatasi | null));

function medyaAdresi(x: string): string | null {
  if (!x) return null;
  if (/^https:\/\//i.test(x)) return x;
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{2,300}$/.test(x) || x.includes("..")) return null;
  const cdn = typeof window !== "undefined" ? window.__KB_CONFIG?.cdnBase : undefined;
  return cdn && /^https?:\/\//i.test(cdn) ? `${cdn.replace(/\/+$/, "")}/${x}` : null;
}
const gorselMi = (k: string) => /\.(jpe?g|png|webp|avif|gif)$/i.test(k.split("?")[0] ?? "");

/* eklenen: anlamlı yeşil (temadan bağımsız, --kb-basari-*; panel rengi pembe olsa da "eklendi" yeşil kalır) */
const EKLENEN: React.CSSProperties = {
  background: "var(--kb-basari-zemin, #E2F6D5)", color: "var(--kb-basari-yazi, #163300)", boxShadow: "inset 0 -2px 0 var(--kb-basari-vurgu, #9FE870)",
};

/** Kelime farkı: silinen üstü çizili, eklenen vurgulu (ins/del: ekran okuyucu da ayırır). Parçanın baş ve
 *  sonundaki boşluk vurgunun dışında kalır (yalnız kelime boyanır); yalnız boşluktan oluşan değişiklik olduğu gibi. */
export function Parcalar({ p }: { p: FarkParcasi[] }) {
  return (
    <>
      {p.map((x, i) => {
        if (x.tur === "ayni") return <React.Fragment key={i}>{x.metin}</React.Fragment>;
        const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(x.metin);
        const bas = m?.[2] ? m[1] : "", oz = m?.[2] ? m[2] : x.metin, son = m?.[2] ? m[3] : "";
        return (
          <React.Fragment key={i}>
            {bas}{x.tur === "silinen" ? <del className="kb-fk-sil">{oz}</del> : <ins className="kb-fk-ek" style={EKLENEN}>{oz}</ins>}{son}
          </React.Fragment>
        );
      })}
    </>
  );
}

function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <section className="kb-fk-bolum" aria-label={baslik}>
      <h3 className="kb-fk-bolum-baslik">{baslik}</h3>
      {children}
    </section>
  );
}

function EskiYeni({ eski, yeni }: { eski: string; yeni: string }) {
  return (
    <div className="kb-fk-iki">
      <span className="kb-fk-eski"><span className="kb-fk-etiket">Yayında</span>{eski ? <s>{eski}</s> : "—"}</span>
      <span aria-hidden className="kb-fk-ok">→</span>
      <span className="kb-fk-yeni"><span className="kb-fk-etiket" data-yeni="1">Yeni</span>{yeni || "—"}</span>
    </div>
  );
}

function Gorseller({ baslik, liste }: { baslik: string; liste: string[] }) {
  return (
    <div className="kb-fk-gorseller">
      <span className="kb-fk-etiket" data-yeni={baslik === "Yeni" ? "1" : undefined}>{baslik}</span>
      {liste.length ? (
        <div className="kb-fk-izgara">
          {liste.map((k) => {
            const src = medyaAdresi(k);
            return src && gorselMi(k) ? <img key={k} src={src} alt="" loading="lazy" /> : <span key={k} className="kb-fk-dosya" title={k}>{k.split("/").pop()}</span>;
          })}
        </div>
      ) : <span className="kb-fk-bos">Yok</span>}
    </div>
  );
}

/** 68: haberin gerçek medyası (kapak ya da galeri); bekleyen sürüme yüklenen "Yeni" işaretli, video afişle */
function MedyaListesi({ baslik, liste, not }: { baslik: string; liste: DegisiklikMedyasi[]; not?: string }) {
  const cdn = typeof window !== "undefined" ? window.__KB_CONFIG?.cdnBase ?? "" : "";
  return (
    <div className="kb-fk-gorseller">
      <span className="kb-fk-etiket" data-yeni={baslik === "Yeni" ? "1" : undefined}>{baslik}</span>
      {liste.length ? (
        <div className="kb-fk-izgara">
          {liste.map((m) => {
            const src = kapakAdres(cdn, m, "thumb");
            return (
              <figure key={m.id} className="kb-fk-medya" data-yeni={m.yeni ? "1" : undefined}>
                {src ? <img src={src} alt={m.caption || ""} loading="lazy" /> : <span className="kb-fk-dosya">{m.type === "video" ? "Video" : "Görsel"}</span>}
                {m.type === "video" ? <span className="kb-fk-rozet">Video</span> : null}
                {m.yeni ? <span className="kb-fk-rozet" data-yeni="1">Yeni</span> : null}
                {m.caption ? <figcaption>{m.caption}</figcaption> : null}
              </figure>
            );
          })}
        </div>
      ) : <span className="kb-fk-bos">Yok</span>}
      {not ? <span className="kb-fk-not">{not}</span> : null}
    </div>
  );
}

function GomuListesi({ baslik, liste }: { baslik: string; liste: Gomu[] }) {
  return (
    <div className="kb-fk-gorseller">
      <span className="kb-fk-etiket" data-yeni={baslik === "Yeni" ? "1" : undefined}>{baslik}</span>
      {liste.length ? (
        <ul className="kb-fk-gomu">{liste.map((g) => <li key={`${g.platform}|${g.tur}|${g.kimlik}`}><b>{gomuTurAdi(g)}</b> <span translate="no">{gomuGorunenKimlik(g)}</span></li>)}</ul>
      ) : <span className="kb-fk-bos">Yok</span>}
    </div>
  );
}

export function MetinFarki({ eski, yeni }: { eski: string; yeni: string }) {
  const fark = React.useMemo(() => metinFarki(eski, yeni), [eski, yeni]);
  const [acik, setAcik] = React.useState<Set<number>>(() => new Set());
  const ogeler = katla(fark, 1);
  return (
    <div className="kb-fk-metin">
      {ogeler.map((o) => (o.tur === "katli" && !acik.has(o.sira) ? (
        <button key={`k${o.sira}`} type="button" className="kb-fk-katli" onClick={() => setAcik((s) => new Set(s).add(o.sira))}>
          {o.adet} paragraf aynı · göster
        </button>
      ) : o.tur === "katli" ? (
        fark.slice(o.sira - o.adet + 1, o.sira + 1).map((p, i) => <p key={`a${o.sira}-${i}`} className="kb-fk-p">{p.parcalar.map((x) => x.metin).join("")}</p>)
      ) : (
        <p key={`p${o.sira}`} className="kb-fk-p" data-tur={o.p.tur}><Parcalar p={o.p.parcalar} /></p>
      )))}
    </div>
  );
}

export default function DegisiklikAyrintisi(props: { api?: unknown; haber?: unknown }) {
  const api = apiOku(props.api);
  const onay = onayOku(props.api);
  const yenile = (props.api as { yenile?: () => void } | null | undefined)?.yenile;
  const haber = typeof props.haber === "string" && KIMLIK.test(props.haber) ? props.haber : null;
  const yetkili = !!api && izinVar(api.ben()?.izinler, "haber.yayinla");
  const [d, setD] = React.useState<Ayrinti | null | undefined>(undefined);
  const [hataVar, setHataVar] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);

  const oku = React.useCallback(async () => {
    const sb = api?.sb();
    if (!sb || !haber || !yetkili) return;
    const { data, error } = await sb.rpc("admin_degisiklik_ayrinti", { p_id: haber });
    setHataVar(!!error);
    setD(error ? null : degisiklikAyrintisiOku(data));
  }, [api, haber, yetkili]);
  React.useEffect(() => { void oku(); }, [oku]);

  if (!api) return null;
  if (!yetkili) return <div className="kb-fk-bos-kutu" role="alert">Bu sayfa haber yayınlama izni ister.</div>;
  if (d === undefined) return <div className="kb-fk"><Iskelet satir={6} /></div>;
  if (!d) {
    return (
      <div className="kb-fk-bos-kutu">
        <span>{hataVar ? "Değişiklik okunamadı." : "Bu haberde bekleyen değişiklik yok."}</span>
        <button type="button" className="kb-bd-dugme" onClick={() => (hataVar ? (setD(undefined), void oku()) : api.go("pending"))}>
          {hataVar ? "Tekrar dene" : "Onay bekleyenlere dön"}
        </button>
      </div>
    );
  }

  const a: HaberHali = d.yayinda, y: HaberHali = d.yeni;
  const alanlar = degisenAlanlar(d);
  const var_ = (k: string) => alanlar.some((x) => x.alan === k);
  const karar = (kabul: boolean) => {
    const calis = async () => {
      const sb = api.sb();
      if (!sb || mesgul) return;
      setMesgul(true);
      try {
        const { data, error } = await sb.rpc("admin_degisiklik_karar", { p_id: d.id, p_onay: kabul });
        if (error) throw error;
        if (data === false) api.toast("info", "Değişiklik kalmamış", "Bu haberde bekleyen değişiklik yok.");
        else if (kabul) api.toast("success", "Değişiklik onaylandı", "Haber yazarın son hâliyle güncellendi.");
        else api.toast("success", "Değişiklik reddedildi", "Haber yayındaki hâliyle kaldı.");
        yenile?.();
        api.go("pending");
      } catch (e) {
        api.toast("error", kabul ? "Onaylanamadı" : "Reddedilemedi", hata(e));
        setMesgul(false);
      }
    };
    if (kabul) onay("Değişiklik onaylansın mı?", `“${(y.baslik || a.baslik).slice(0, 90)}” yazarın son hâliyle güncellenir.`, "Onayla", () => void calis(), "neutral");
    else onay("Değişiklik reddedilsin mi?", "Yazarın önerdiği hâl silinir; haber yayındaki hâliyle kalır.", "Reddet", () => void calis(), "danger");
  };

  return (
    <div className="kb-fk">
      <header className="kb-fk-ust">
        <span className="kb-fk-harf" aria-hidden>{(d.yazar.trim()[0] ?? "?").toLocaleUpperCase("tr")}</span>
        <span className="kb-fk-ust-metin">
          <span className="kb-fk-ust-baslik">{y.baslik || a.baslik || "Başlıksız haber"}</span>
          <span className="kb-fk-ust-alt">{[d.yazar, d.gonderim ? goreliZaman(d.gonderim) : ""].filter(Boolean).join(" · ")}</span>
          {alanlar.length ? (
            <span className="kb-fk-cipler">{alanlar.map((x) => <span key={x.alan} className="kb-fk-cip">{x.ad}</span>)}</span>
          ) : null}
        </span>
        <button type="button" className="kb-bd-dugme" onClick={() => api.go("newsDetail", d.id)}>Haberi aç</button>
      </header>

      {!alanlar.length ? <p className="kb-fk-bos">Görünür bir fark yok; yazar haberi değiştirmeden kaydetmiş.</p> : null}
      {var_("baslik") ? <Bolum baslik="Başlık"><p className="kb-fk-satir kb-fk-buyuk"><Parcalar p={kelimeFarki(a.baslik, y.baslik)} /></p></Bolum> : null}
      {var_("ozet") ? <Bolum baslik="Spot"><p className="kb-fk-satir"><Parcalar p={kelimeFarki(a.ozet, y.ozet)} /></p></Bolum> : null}
      {var_("kategori") ? <Bolum baslik="Kategori"><EskiYeni eski={a.kategori} yeni={y.kategori} /></Bolum> : null}
      {var_("sehir") ? <Bolum baslik="Şehir"><EskiYeni eski={a.sehir} yeni={y.sehir} /></Bolum> : null}
      {var_("etiket") ? <Bolum baslik="Etiketler"><EskiYeni eski={a.etiket.map((x) => "#" + x).join(" ")} yeni={y.etiket.map((x) => "#" + x).join(" ")} /></Bolum> : null}
      {var_("kapak") ? (
        <Bolum baslik="Kapak">
          {a.medyaSatirlari.length || y.medyaSatirlari.length ? (
            <div className="kb-fk-yan">
              <MedyaListesi baslik="Yayında" liste={a.medyaSatirlari.filter((m) => m.kapak)} />
              <MedyaListesi baslik="Yeni" liste={y.medyaSatirlari.filter((m) => m.kapak)} />
            </div>
          ) : (
            <div className="kb-fk-yan"><Gorseller baslik="Yayında" liste={a.kapak ? [a.kapak] : []} /><Gorseller baslik="Yeni" liste={y.kapak ? [y.kapak] : []} /></div>
          )}
        </Bolum>
      ) : null}
      {var_("medya") ? (
        <Bolum baslik="Medya">
          {a.medyaSatirlari.length || y.medyaSatirlari.length ? (
            <div className="kb-fk-yan">
              <MedyaListesi baslik="Yayında" liste={galeri(a)} />
              <MedyaListesi baslik="Yeni" liste={galeri(y)} not={y.kaldirilan ? `Onaylanınca ${y.kaldirilan} dosya haberden kaldırılır` : undefined} />
            </div>
          ) : (
            <div className="kb-fk-yan"><Gorseller baslik="Yayında" liste={a.medya} /><Gorseller baslik="Yeni" liste={y.medya} /></div>
          )}
        </Bolum>
      ) : null}
      {var_("konum") ? <Bolum baslik="Konum"><EskiYeni eski={a.konumlar.join(", ")} yeni={y.konumlar.join(", ")} /></Bolum> : null}
      {var_("gomu") ? (
        <Bolum baslik="Sosyal medya">
          <div className="kb-fk-yan"><GomuListesi baslik="Yayında" liste={a.gomuler} /><GomuListesi baslik="Yeni" liste={y.gomuler} /></div>
        </Bolum>
      ) : null}
      {var_("metin") ? <Bolum baslik="Metin"><MetinFarki eski={a.metin} yeni={y.metin} /></Bolum> : null}

      <div className="kb-fk-cubuk">
        <button type="button" className="kb-bd-dugme" data-tur="red" disabled={mesgul} onClick={() => karar(false)}>Reddet</button>
        <button type="button" className="kb-bd-dugme" data-tur="onay" disabled={mesgul} onClick={() => karar(true)}>{mesgul ? "İşleniyor…" : "Onayla"}</button>
      </div>
    </div>
  );
}
