"use client";
/**
 * Bildirim önizlemesi (66): iOS kilit ekranındaki bildirimin gerçek ölçüsü — 38 px uygulama simgesi, kalın başlık ve
 * sağda "şimdi", iki satıra kadar metin, yarı saydam yüzey, 20 px köşe. Gönderim penceresi ve haber yazma aynı parçayı
 * kullanır. Platform simgesi: iOS Apple, Android Android logosu, Web küre.
 */
import React from "react";

import { GenelGlyph, MarkaGlyph } from "@/components/admin/ortak/CihazSimgesi";

export default function BildirimOnizleme(props: { baslik?: unknown; govde?: unknown; site?: unknown; simge?: unknown }) {
  const baslik = typeof props.baslik === "string" ? props.baslik : "";
  const govde = typeof props.govde === "string" ? props.govde : "";
  const site = typeof props.site === "string" ? props.site : "";
  const simge = typeof props.simge === "string" && /^https?:\/\//i.test(props.simge) ? props.simge : null;
  return (
    <div className="kb-bo-zemin" aria-label="Bildirim önizlemesi" role="img">
      <div className="kb-bo">
        <span className="kb-bo-simge" aria-hidden="true">
          {simge ? <img src={simge} alt="" /> : <span>{(site || "K").slice(0, 1).toLocaleUpperCase("tr")}</span>}
        </span>
        <span className="kb-bo-govde">
          <span className="kb-bo-ust">
            <span className="kb-bo-baslik">{baslik}</span>
            <span className="kb-bo-zaman">şimdi</span>
          </span>
          {govde ? <span className="kb-bo-metin">{govde}</span> : null}
        </span>
      </div>
    </div>
  );
}

/** "Nereye gitsin?" düğmesindeki platform simgesi */
export function BildirimPlatformu(props: { platform?: unknown }) {
  const p = props.platform;
  return (
    <span className="kb-bp" aria-hidden="true">
      {p === "ios" ? <MarkaGlyph ad="apple" boy={16} /> : p === "android" ? <MarkaGlyph ad="android" boy={16} /> : <GenelGlyph tur="kure" boy={16} />}
    </span>
  );
}
