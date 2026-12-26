"use client";
/**
 * Haber kartı seçici (58): yayındaki haberlerde arar (başlık, metin, adres; bağlantı yapıştırılabilir). Boşken son
 * haberler gelir. Ok tuşları ve Enter ile seçilir.
 */
import React from "react";
import { Pencere } from "@/components/admin/ortak/AdimliPencere";
import type { PanelApi } from "@/components/admin/bildirim/ortak";
import { KartOnizleme, kartBilgisi, type KartBilgi } from "./dugumler";

export default function HaberSecici({ api, kapat, sec, cdn }: {
  api: PanelApi | null; kapat: () => void; sec: (k: KartBilgi) => void; cdn: string;
}) {
  const [q, setQ] = React.useState("");
  const [sonuc, setSonuc] = React.useState<KartBilgi[] | null>(null);
  const [hata, setHata] = React.useState<string | null>(null);
  const [sira, setSira] = React.useState(0);
  /* yazılan aramanın sonucu gelene dek liste eskidir: Enter eski listeden seçmez */
  const [bekliyor, setBekliyor] = React.useState(true);
  const listeId = React.useId();

  React.useEffect(() => {
    const sb = api?.sb();
    if (!sb) return;
    let iptal = false;
    setBekliyor(true);
    const t = setTimeout(() => {
      void sb.rpc("admin_haber_karti_ara", { p_q: q.trim() || null, p_sinir: 12 }).then(({ data, error }) => {
        if (iptal) return;
        setBekliyor(false);
        if (error) { setHata(error.message || "Haberler okunamadı"); setSonuc([]); return; }
        setHata(null);
        setSonuc(Array.isArray(data) ? (data as Record<string, unknown>[]).map((x) => kartBilgisi(x, cdn)).filter((x): x is KartBilgi => !!x) : []);
        setSira(0);
      });
    }, q ? 250 : 0);
    return () => { iptal = true; clearTimeout(t); };
  }, [api, q, cdn]);

  const tus = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const n = sonuc?.length ?? 0;
    if (!n) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSira((i) => (i + 1) % n); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSira((i) => (i - 1 + n) % n); }
    else if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      if (bekliyor) return;
      const k = sonuc?.[sira];
      if (k) sec(k);
    }
  };

  return (
    <Pencere baslik="Haber kartı ekle"
      kapat={kapat} ikincil={{ metin: "Vazgeç", tikla: kapat }}>
      <div className="kb-me-secici">
        <input className="kb-me-secici-ara" autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tus}
          placeholder="Başlık, adres ya da bağlantı yapıştır" aria-label="Haber ara" role="combobox" aria-expanded={!!sonuc?.length}
          aria-controls={listeId} aria-activedescendant={sonuc?.length ? `${listeId}-${sira}` : undefined} />
        <div id={listeId} role="listbox" aria-label="Haberler" aria-busy={bekliyor} className={`kb-me-secici-liste${bekliyor && sonuc ? " eski" : ""}`}>
          {sonuc === null ? (
            <div className="kb-me-secici-bos" aria-busy="true">Aranıyor…</div>
          ) : hata ? (
            <div className="kb-me-secici-bos" role="alert">{hata}</div>
          ) : sonuc.length === 0 ? (
            <div className="kb-me-secici-bos">{q.trim() ? "Yayındaki haberlerde bulunamadı" : "Yayında haber yok"}</div>
          ) : sonuc.map((k, i) => (
            <button type="button" role="option" id={`${listeId}-${i}`} aria-selected={i === sira} key={k.id}
              className={`kb-me-secici-oge${i === sira ? " secili" : ""}`} onMouseEnter={() => setSira(i)} onClick={() => sec(k)}>
              <KartOnizleme k={k} />
            </button>
          ))}
        </div>
      </div>
    </Pencere>
  );
}
