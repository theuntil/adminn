"use client";
/**
 * 68 · BOŞ DURUM — veri olmayan sayfa ve bölümlerde tek tasarım: üstte 3B simge, başlık, isteğe bağlı kısa satır ve
 * eylem. Telefonda ve masaüstünde aynı düzen (simge küçülür). Yükleme bitmeden gösterilmez: yüklenirken iskelet,
 * liste boş gelince bu.
 *
 * Prototip şablonlarından da kullanılır (<Dc ad="BosDurum" …/>): props bilinmeyen tiple gelir, burada daraltılır.
 */
import React from "react";

export const BOS_SIMGELER = [
  "account", "briefcase", "convert", "fence", "gear", "globe", "headset", "heart", "leangue", "lock", "pay", "plane", "puzzle",
  "satellite", "search", "target",
] as const;
export type BosSimge = (typeof BOS_SIMGELER)[number];

const simgeMi = (x: unknown): x is BosSimge => typeof x === "string" && (BOS_SIMGELER as readonly string[]).includes(x);

export default function BosDurum(props: {
  simge?: unknown; baslik?: unknown; metin?: unknown; eylem?: unknown; eylemTikla?: unknown; kucuk?: unknown; cerceve?: unknown;
}) {
  const simge = simgeMi(props.simge) ? props.simge : "search";
  const baslik = typeof props.baslik === "string" ? props.baslik : "";
  const metin = typeof props.metin === "string" && props.metin.trim() ? props.metin : null;
  const eylem = typeof props.eylem === "string" && props.eylem.trim() ? props.eylem : null;
  const tikla = typeof props.eylemTikla === "function" ? (props.eylemTikla as () => void) : null;
  return (
    <div className="kb-bos" data-kucuk={props.kucuk ? "1" : undefined} data-cerceve={props.cerceve ? "1" : undefined} role="status">
      <img src={`/assets/3d/${simge}.webp`} alt="" width={112} height={112} className="kb-bos-simge" loading="lazy" decoding="async" />
      <span className="kb-bos-baslik">{baslik}</span>
      {metin ? <span className="kb-bos-metin">{metin}</span> : null}
      {eylem && tikla ? <button type="button" className="kb-bos-eylem" onClick={tikla}>{eylem}</button> : null}
    </div>
  );
}
