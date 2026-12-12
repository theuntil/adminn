// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminSystem.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminSystemSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminSystem" precedence="dc">{"\n@media(max-width:900px){.mt-grid{grid-template-columns:minmax(0,1fr)!important}}\n.so-f:focus-within{border-color:#163300!important;box-shadow:0 0 0 1px #163300}\n.st-tabs::-webkit-scrollbar{display:none}\n.pe-sx{scrollbar-width:none}.pe-sx::-webkit-scrollbar{display:none}\n@media(max-width:1000px){.pe-2{grid-template-columns:minmax(0,1fr)!important}}\n@media(max-width:700px){.sw-h1{font-size:40px!important}.pe-h1{font-size:28px!important}.pe-bar{padding-left:10px!important}}\n@media(max-width:560px){.pe-hide-s{display:none!important}}\n.st-fade{position:absolute;top:0;bottom:0;width:64px;pointer-events:none;transition:opacity .25s}\n@media(max-width:760px){.st-fade{width:40px}}\n@media(max-width:760px){.st-tabs{display:flex!important;flex-wrap:nowrap;overflow-x:auto;gap:8px!important;padding:2px 2px 6px;scrollbar-width:none;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}.st-tabs::-webkit-scrollbar{display:none}.st-tabs button{flex:none!important;width:auto!important;min-height:0!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;padding:6px 16px 6px 6px!important;border-radius:999px!important;gap:10px!important;scroll-snap-align:start;transform:none!important;box-shadow:none!important}.st-tabs button>span:first-child{width:36px!important;height:36px!important;flex:none}.st-tabs .st-td{display:none!important}.st-tabs button span{white-space:nowrap}}\n@keyframes stA{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}\n@keyframes stB{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}\n@keyframes npIn{0%{opacity:0;transform:translateY(-40px) scale(.92)}60%{opacity:1}100%{opacity:1;transform:none}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;animation:pageIn .4s ease backwards")}>
        {"\n\n"}
        {ok(v.v?.qr) ? (
          <>
            {"\n  "}
            {ok(v.qv?.empty) ? (
              <>
                <div style={S("display:flex;flex-direction:column;align-items:center;gap:8px;padding:56px 20px;border-radius:24px;background:#F6F7F4;text-align:center")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px")}>
                    {"Henüz QR kod yok"}
                  </span>
                </div>
              </>
            ) : null}
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px")}>
              {"\n    "}
              {L(v.qrs).map(($q_1, __k1) => (
                <F key={__k1}>
                  {"\n      "}
                  <button className={cx(H("hover", "background:#EDF0EA"), H("active", "transform:scale(.985)"))} onClick={$q_1?.open} aria-label={$q_1?.aria} style={S("text-align:left;background:#F6F7F4;border:none;border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:14px;cursor:pointer;min-width:0;font-family:inherit;color:#0E0F0C;transition:background .2s,transform .2s")}>
                    {"\n        "}
                    <span style={S("background:#fff;border-radius:18px;padding:18px;display:grid;place-items:center")}>
                      <svg width={"148"} height={"148"} viewBox={$q_1?.vb} shapeRendering={"crispEdges"} aria-hidden={"true"}>
                        <path d={$q_1?.path} fill={$q_1?.color}></path>
                      </svg>
                    </span>
                    {"\n        "}
                    <span style={S("display:flex;flex-direction:column;gap:2px;min-width:0;padding:0 4px")}>
                      <span style={S("font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($q_1?.name)}
                      </span>
                      <span style={S("font-size:14px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($q_1?.url)}
                      </span>
                    </span>
                    {"\n        "}
                    <span style={S("display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px;color:#454745;padding:0 4px 4px")}>
                      <span>
                        <b style={S("color:#0E0F0C;font-size:18px")}>
                          {c($q_1?.scansF)}
                        </b>
                        {" tarama"}
                      </span>
                      <span>
                        {c($q_1?.created)}
                      </span>
                    </span>
                    {"\n      "}
                  </button>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            {ok(v.qv?.open) ? (
              <>
                {"\n    "}
                <div onClick={v.qv?.close} style={S("position:fixed;inset:0;z-index:58;background:rgba(14,15,12,.5);display:grid;place-items:center;padding:16px;animation:pageIn .2s ease both")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.qv?.stop} role={"dialog"} aria-label={v.qv?.name} style={S("width:100%;max-width:440px;max-height:calc(100dvh - 32px);overflow:auto;background:#fff;border-radius:32px;padding:24px;display:flex;flex-direction:column;gap:20px;box-shadow:0 24px 80px rgba(14,15,12,.3)")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:flex-start;gap:12px;flex:none")}>
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1.05;overflow-wrap:anywhere")}>
                          {c(v.qv?.name)}
                        </span>
                        <span style={S("font-size:14px;color:#454745")}>
                          {c(v.qv?.meta)}
                        </span>
                      </div>
                      <button onClick={v.qv?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("background:#F6F7F4;border-radius:24px;padding:24px;display:grid;place-items:center;flex:none")}>
                      <div style={S("background:#fff;border-radius:18px;padding:14px")}>
                        <svg width={"196"} height={"196"} viewBox={v.qv?.vb} shapeRendering={"crispEdges"} role={"img"} aria-label={"QR kod"} style={S("display:block")}>
                          <path d={v.qv?.path} fill={v.qv?.color}></path>
                        </svg>
                      </div>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;justify-content:center;gap:8px;flex-wrap:wrap;flex:none")}>
                      {L(v.qv?.acts).map(($a_2, __k2) => (
                        <F key={__k2}>
                          <button onClick={$a_2?.run} style={S("width:84px;display:flex;flex-direction:column;align-items:center;gap:8px;border:none;background:transparent;cursor:pointer;font-family:inherit;padding:0")}>
                            <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_2?.bg)};color:${a($a_2?.fg)};display:grid;place-items:center`)}>
                              <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$a_2?.icon}></path>
                              </svg>
                            </span>
                            <span style={S(`font-size:13px;font-weight:600;color:${a($a_2?.tc)};text-align:center;line-height:1.25`)}>
                              {c($a_2?.label)}
                            </span>
                          </button>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;border-radius:20px;background:#F6F7F4;padding:4px 16px;flex:none")}>
                      {L(v.qv?.rows).map(($r_3, __k3) => (
                        <F key={__k3}>
                          <div style={S(`display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid ${a($r_3?.bd)}`)}>
                            <span style={S("font-size:14px;color:#454745;flex:none")}>
                              {c($r_3?.k)}
                            </span>
                            <span style={S("flex:1;min-width:0;text-align:right;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($r_3?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <button onClick={v.qv?.del} style={S("flex:none;min-height:52px;height:52px;border-radius:999px;border:none;background:#FBE6E7;color:#CB272F;font-size:15px;font-weight:600;cursor:pointer")}>
                      {"QR kodu sil"}
                    </button>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.ads) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px")}>
              {"\n    "}
              {L(v.adKpis).map(($k_4, __k4) => (
                <F key={__k4}>
                  <div style={S("background:#EDF0EA;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:4px")}>
                    <span style={S("font-size:14px;color:#454745")}>
                      {c($k_4?.label)}
                    </span>
                    <span style={S("font-size:28px;font-weight:800;letter-spacing:-0.03em")}>
                      {c($k_4?.value)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
              {"\n    "}
              {L(v.ads).map(($a_5, __k5) => (
                <F key={__k5}>
                  {"\n      "}
                  <div className={cx(H("hover", "background:#F6F7F4"))} style={S(`display:flex;align-items:center;gap:16px;padding:16px;border-radius:16px;opacity:${a($a_5?.o)};transition:opacity .3s;flex-wrap:wrap`)}>
                    {"\n        "}
                    <span style={S("width:48px;height:48px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M3 10v4h3l7 4V6L6 10zM16 9a3 3 0 0 1 0 6"}></path>
                      </svg>
                    </span>
                    {"\n        "}
                    <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:600")}>
                        {c($a_5?.name)}
                      </span>
                      <span style={S("font-size:14px;color:#454745")}>
                        {c($a_5?.place)}
                      </span>
                    </div>
                    {"\n        "}
                    <div style={S("width:110px;display:flex;flex-direction:column;text-align:right")}>
                      <span style={S("font-size:16px;font-weight:600")}>
                        {c($a_5?.imp)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {"gösterim"}
                      </span>
                    </div>
                    {"\n        "}
                    <div style={S("width:80px;display:flex;flex-direction:column;text-align:right")}>
                      <span style={S("font-size:16px;font-weight:600")}>
                        {c($a_5?.ctr)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {"tıklanma"}
                      </span>
                    </div>
                    {"\n        "}
                    <div onClick={$a_5?.toggle} style={S(`width:52px;height:32px;border-radius:999px;background:${a($a_5?.track)};padding:3px;cursor:pointer;transition:background .25s`)}>
                      <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($a_5?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                    </div>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$a_5?.del} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.notifications) ? (
          <>
            {"\n"}
            <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:55;background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:pageIn .3s ease both")}>
              {"\n  "}
              <div data-step={v.nf?.stp?.key} style={S("flex:1;overflow:auto")}>
                {"\n    "}
                <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:12px;min-width:0")}>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.nf?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M6 6l12 12M18 6 6 18"}></path>
                      </svg>
                    </button>
                    {"\n        "}
                    <span style={S("font-size:15px;font-weight:600;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                      {"Yeni bildirim"}
                    </span>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.nf?.stp?.total} aria-valuenow={v.nf?.stp?.now} aria-valuetext={v.nf?.stp?.text} style={S(`width:min(${a(v.nf?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                    {"\n        "}
                    <div style={S("position:relative;height:6px")}>
                      <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.nf?.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                      <span style={S(`position:absolute;left:${a(v.nf?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    </div>
                    {"\n        "}
                    <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                      <div style={S(`display:flex;justify-content:space-between;width:${a(v.nf?.stp?.sw)};transform:${a(v.nf?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                        {L(v.nf?.stp?.dots).map(($dt_6, __k6) => (
                          <F key={__k6}>
                            <span className={cx("fl-lab")} data-on={$dt_6?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_6?.lw)};color:${a($dt_6?.lc)};opacity:${a($dt_6?.op)};pointer-events:${a($dt_6?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                              {c($dt_6?.label)}
                            </span>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <span></span>
                  {"\n    "}
                </div>
                {"\n\n    "}
                {ok(v.nf?.form) ? (
                  <>
                    {"\n    "}
                    <div style={S("max-width:1040px;margin:0 auto;padding:40px 24px 64px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:48px;align-items:start")}>
                      {"\n      "}
                      <div style={S("display:flex;flex-direction:column;gap:28px;min-width:0")}>
                        {"\n        "}
                        <div style={S("display:flex;flex-direction:column;gap:12px")}>
                          {"\n          "}
                          <h1 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-weight:400;font-size:clamp(34px,5vw,48px);line-height:.95;text-wrap:balance")}>
                            {c(v.nf?.head?.t)}
                          </h1>
                          {"\n          "}
                          <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745;text-wrap:pretty")}>
                            {c(v.nf?.head?.s)}
                          </p>
                          {"\n        "}
                        </div>
                        {"\n        "}
                        {ok(v.nf?.s1) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;gap:22px;animation:pageIn .35s ease both")}>
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:12px")}>
                                {"\n              "}
                                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
                                  <span style={S("display:flex;flex-direction:column;gap:2px")}>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Dokununca ne açılsın?"}
                                    </span>
                                  </span>
                                  {"\n                "}
                                  <div role={"radiogroup"} aria-label={"Dokununca ne açılsın?"} style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                                    {L(v.lk?.modes).map(($m_7, __k7) => (
                                      <F key={__k7}>
                                        <button type={"button"} role={"radio"} aria-checked={$m_7?.on} onClick={$m_7?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($m_7?.bg)};color:${a($m_7?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s`)}>
                                          {c($m_7?.label)}
                                        </button>
                                      </F>
                                    ))}
                                  </div>
                                  {"\n              "}
                                </div>
                                {"\n              "}
                                {ok(v.lk?.pickNews) ? (
                                  <>
                                    {"\n                "}
                                    <button className={cx(H("hover", "border-color:#163300;background:#F6F7F4"))} type={"button"} onClick={v.lk?.open} style={S("display:flex;align-items:center;gap:14px;padding:18px;border-radius:20px;border:1.5px dashed #C9CCC5;background:#fff;cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s")}>
                                      {"\n                  "}
                                      <span style={S("width:48px;height:48px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                                        <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                                          <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                                        </svg>
                                      </span>
                                      {"\n                  "}
                                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                        <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                                          {"Haber seç"}
                                        </span>
                                      </span>
                                      {"\n                  "}
                                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                        <path d={"M9 6l6 6-6 6"}></path>
                                      </svg>
                                      {"\n                "}
                                    </button>
                                    {"\n              "}
                                  </>
                                ) : null}
                                {"\n              "}
                                {ok(v.lk?.hasNews) ? (
                                  <>
                                    {"\n                "}
                                    <div style={S("display:flex;align-items:center;gap:14px;padding:12px;border-radius:20px;border:1px solid #E8EAE5;background:#fff;flex-wrap:wrap")}>
                                      {"\n                  "}
                                      <span style={S(`width:96px;height:72px;border-radius:14px;background:${a(v.lk?.color)};background-image:url(${a(v.lk?.cover)});background-size:cover;background-position:center;flex:none`)}></span>
                                      {"\n                  "}
                                      <span style={S("flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                                        <span style={S("align-self:flex-start;height:22px;padding:0 8px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:6px")}>
                                          <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.lk?.color)}`)}></span>
                                          {c(v.lk?.topic)}
                                        </span>
                                        <span style={S("font-size:15px;font-weight:700;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                                          {c(v.lk?.title)}
                                        </span>
                                      </span>
                                      {"\n                  "}
                                      <span style={S("display:flex;gap:6px;flex:none")}>
                                        <button className={cx(H("hover", "background:#E2E7DD"))} type={"button"} onClick={v.lk?.open} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                                          {"Değiştir"}
                                        </button>
                                        <button className={cx(H("hover", "background:#E2E7DD"))} type={"button"} onClick={v.lk?.clear} aria-label={"Haberi kaldır"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;display:grid;place-items:center")}>
                                          <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                                            <path d={"M6 6l12 12M18 6 6 18"}></path>
                                          </svg>
                                        </button>
                                      </span>
                                      {"\n                "}
                                    </div>
                                    {"\n              "}
                                  </>
                                ) : null}
                                {"\n              "}
                                {ok(v.lk?.isUrl) ? (
                                  <>
                                    {"\n                "}
                                    <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.lk?.url)} onChange={v.lk?.onUrl} placeholder={"https://… ya da /sayfa-yolu"} inputMode={"url"} autoComplete={"off"} style={S(`width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.lk?.urlBd)};font-size:16px;outline:none`)} />
                                    {"\n                "}
                                    {ok(v.lk?.urlErr) ? (
                                      <>
                                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                                          {"https:// ile başlayan bir adres ya da / ile başlayan bir sayfa yolu gir."}
                                        </span>
                                      </>
                                    ) : null}
                                    {"\n              "}
                                  </>
                                ) : null}
                                {"\n            "}
                              </div>
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                <div style={S("display:flex;justify-content:space-between")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {"Başlık"}
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A")}>
                                    {c(v.nt?.tc)}
                                    {"/50"}
                                  </span>
                                </div>
                                <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.nt?.title)} onChange={v.nt?.onTitle} placeholder={"Son dakika: …"} style={S(`width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.nt?.tBorder)};font-size:16px;outline:none`)} />
                              </div>
                              {"\n            "}
                              {ok(v.nf?.titleErr) ? (
                                <>
                                  <span role={"alert"} style={S("font-size:13px;color:#CB272F;margin-top:-14px")}>
                                    {"Başlık zorunlu."}
                                  </span>
                                </>
                              ) : null}
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                <div style={S("display:flex;justify-content:space-between")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {"Mesaj"}
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A")}>
                                    {c(v.nt?.bc)}
                                    {"/140"}
                                  </span>
                                </div>
                                <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.nt?.body)} onChange={v.nt?.onBody} rows={"3"} placeholder={"Bildirimde görünecek kısa metin"} style={S("padding:14px 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical")} />
                              </div>
                              {"\n            "}
                              <div onClick={v.nt?.toggleImg} style={S("display:flex;align-items:center;gap:16px;padding:14px 18px;border-radius:16px;background:#F6F7F4;cursor:pointer")}>
                                <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:15px;font-weight:600")}>
                                    {"Haber görselini ekle"}
                                  </span>
                                  <span style={S("font-size:13px;color:#454745")}>
                                    {"Android ve web’de büyük görsel olarak görünür"}
                                  </span>
                                </div>
                                <div style={S(`width:52px;height:32px;border-radius:999px;background:${a(v.nt?.img?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                  <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a(v.nt?.img?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                                </div>
                              </div>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.nf?.s2) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;gap:26px;animation:pageIn .35s ease both")}>
                              {"\n            "}
                              {ok(v.au?.showPlats) ? (
                                <>
                                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                    {"\n            "}
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Nereye gönderilsin?"}
                                    </span>
                                    {"\n            "}
                                    <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px")}>
                                      {"\n            "}
                                      {L(v.nt?.plats).map(($p_8, __k8) => (
                                        <F key={__k8}>
                                          {"\n            "}
                                          <button className={cx(H("hover", "border-color:#163300"))} onClick={$p_8?.toggle} style={S(`position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:16px;border-radius:20px;border:2px solid ${a($p_8?.border)};background:${a($p_8?.bg)};cursor:pointer;text-align:left;transition:all .2s`)}>
                                            {"\n            "}
                                            <span style={S(`width:44px;height:44px;border-radius:14px;background:${a($p_8?.iconBg)};box-shadow:inset 0 0 0 1px #E8EAE5;color:#163300;display:grid;place-items:center;transition:background .2s;overflow:hidden`)}>
                                              {ok($p_8?.hasLogo) ? (
                                                <>
                                                  <img src={$p_8?.logo} alt={""} style={S("width:26px;height:26px;object-fit:contain")} />
                                                </>
                                              ) : null}
                                              {ok($p_8?.noLogo) ? (
                                                <>
                                                  <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                                    <path d={$p_8?.icon}></path>
                                                  </svg>
                                                </>
                                              ) : null}
                                            </span>
                                            {"\n            "}
                                            <span style={S("display:flex;flex-direction:column;gap:2px")}>
                                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                                {c($p_8?.label)}
                                              </span>
                                              <span style={S("font-size:13px;color:#454745")}>
                                                {c($p_8?.count)}
                                                {" cihaz"}
                                              </span>
                                            </span>
                                            {"\n            "}
                                            <span style={S(`position:absolute;top:12px;right:12px;width:24px;height:24px;border-radius:8px;border:2px solid ${a($p_8?.boxB)};background:${a($p_8?.boxBg)};display:grid;place-items:center;transition:all .2s`)}>
                                              <svg width={"13"} height={"13"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#9FE870"} strokeWidth={"3.4"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($p_8?.ck)}`)}>
                                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                              </svg>
                                            </span>
                                            {"\n            "}
                                          </button>
                                          {"\n            "}
                                        </F>
                                      ))}
                                      {"\n            "}
                                    </div>
                                    {"\n            "}
                                    {ok(v.nt?.platErr) ? (
                                      <>
                                        <span style={S("font-size:14px;color:#CB272F")}>
                                          {"En az bir platform seç."}
                                        </span>
                                      </>
                                    ) : null}
                                    {"\n            "}
                                  </div>
                                </>
                              ) : null}
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:12px")}>
                                {"\n              "}
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {"Hedef kitle"}
                                </span>
                                {"\n              "}
                                <div role={"radiogroup"} aria-label={"Hedef kitle"} style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                                  {L(v.au?.modes).map(($m_9, __k9) => (
                                    <F key={__k9}>
                                      <button type={"button"} role={"radio"} aria-checked={$m_9?.on} onClick={$m_9?.pick} style={S(`flex:1;height:44px;padding:0 10px;border-radius:999px;border:none;background:${a($m_9?.bg)};color:${a($m_9?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s`)}>
                                        {c($m_9?.label)}
                                      </button>
                                    </F>
                                  ))}
                                </div>
                                {"\n              \n              "}
                                <div style={S("border:1px solid #E8EAE5;border-radius:24px;overflow:hidden;background:#fff")}>
                                  {"\n                "}
                                  {L(v.au?.rows).map(($r_10, __k10) => (
                                    <F key={__k10}>
                                      {"\n                  "}
                                      <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_10?.open} style={S("display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid #F0F1EE;cursor:pointer;transition:background .2s")}>
                                        {"\n                    "}
                                        <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($r_10?.ib)};color:#163300;display:grid;place-items:center;flex:none`)}>
                                          <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                            <path d={$r_10?.icon}></path>
                                          </svg>
                                        </span>
                                        {"\n                    "}
                                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                          <button type={"button"} style={S("align-self:flex-start;padding:0;border:none;background:none;font-family:inherit;font-size:13px;color:#454745;cursor:pointer;text-align:left")}>
                                            {c($r_10?.label)}
                                          </button>
                                          <span style={S("font-size:16px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                            {c($r_10?.val)}
                                          </span>
                                        </span>
                                        {"\n                    "}
                                        {ok($r_10?.set) ? (
                                          <>
                                            <button className={cx(H("hover", "background:#E2E7DD"))} type={"button"} onClick={$r_10?.clear} aria-label={$r_10?.clearAria} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;flex:none")}>
                                              {"Temizle"}
                                            </button>
                                          </>
                                        ) : null}
                                        {"\n                    "}
                                        <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                          <path d={"M9 6l6 6-6 6"}></path>
                                        </svg>
                                        {"\n                  "}
                                      </div>
                                      {"\n                "}
                                    </F>
                                  ))}
                                  {"\n              "}
                                </div>
                                {"\n            "}
                              </div>
                              {"\n            "}
                              <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px solid #E8EAE5;background:#fff")}>
                                {"\n            "}
                                <span style={S("width:42px;height:42px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0"}></path>
                                  </svg>
                                </span>
                                {"\n            "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                  <span style={S("font-size:20px;font-weight:800;letter-spacing:-0.02em")}>
                                    {"≈ "}
                                    {c(v.nt?.reach)}
                                  </span>
                                  <span style={S("font-size:12px;color:#6A6C6A")}>
                                    {"cihaza ulaşacak"}
                                  </span>
                                </span>
                                {"\n            "}
                                <div style={S("display:flex;gap:4px")}>
                                  {L(v.nt?.reachPlats).map(($p_11, __k11) => (
                                    <F key={__k11}>
                                      <span style={S(`width:28px;height:28px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_11)});background-size:60%;background-repeat:no-repeat;background-position:center`)}></span>
                                    </F>
                                  ))}
                                </div>
                                {"\n            "}
                              </div>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.nf?.s3) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;gap:14px;animation:pageIn .35s ease both")}>
                              {"\n            "}
                              {L(v.nf?.whenCards).map(($w_12, __k12) => (
                                <F key={__k12}>
                                  {"\n              "}
                                  <button className={cx(H("hover", "border-color:#163300"))} type={"button"} role={"radio"} aria-checked={$w_12?.on} onClick={$w_12?.pick} style={S(`display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:20px;border:2px solid ${a($w_12?.bd)};background:${a($w_12?.bg)};cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s`)}>
                                    {"\n                "}
                                    <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($w_12?.ib)};color:#163300;display:grid;place-items:center;flex:none`)}>
                                      <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={$w_12?.icon}></path>
                                      </svg>
                                    </span>
                                    {"\n                "}
                                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                                        {c($w_12?.label)}
                                      </span>
                                    </span>
                                    {"\n                "}
                                    <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($w_12?.rb)};display:grid;place-items:center;flex:none`)}>
                                      <span style={S(`width:12px;height:12px;border-radius:999px;background:#163300;opacity:${a($w_12?.ro)};transition:opacity .2s`)}></span>
                                    </span>
                                    {"\n              "}
                                  </button>
                                  {"\n            "}
                                </F>
                              ))}
                              {"\n            "}
                              {ok(v.nt?.scheduled) ? (
                                <>
                                  {"\n              "}
                                  <label style={S("display:flex;flex-direction:column;gap:8px;margin-top:6px")}>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Tarih ve saat"}
                                    </span>
                                    <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={"datetime-local"} value={a(v.nt?.at)} onChange={v.nt?.onAt} style={S(`width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.nf?.atBorder)};background:#fff;font-size:16px;color:#0E0F0C;outline:none`)} />
                                  </label>
                                  {"\n              "}
                                  {ok(v.nf?.atErr) ? (
                                    <>
                                      <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                                        {"Planlamak için tarih ve saat seç."}
                                      </span>
                                    </>
                                  ) : null}
                                  {"\n            "}
                                </>
                              ) : null}
                              {"\n            "}
                              {ok(v.nt?.quietWarn) ? (
                                <>
                                  <span style={S("font-size:13px;line-height:1.45;color:#6B4500;background:#FFF1D1;padding:12px 16px;border-radius:14px")}>
                                    {"Sessiz saatler açık ("}
                                    {c(v.nt?.quiet)}
                                    {")."}
                                  </span>
                                </>
                              ) : null}
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.nf?.s4) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;gap:16px;animation:pageIn .35s ease both")}>
                              {"\n            "}
                              <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px solid #E8EAE5;background:#fff")}>
                                {"\n            "}
                                <span style={S("width:42px;height:42px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0"}></path>
                                  </svg>
                                </span>
                                {"\n            "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                  <span style={S("font-size:20px;font-weight:800;letter-spacing:-0.02em")}>
                                    {"≈ "}
                                    {c(v.nt?.reach)}
                                  </span>
                                  <span style={S("font-size:12px;color:#6A6C6A")}>
                                    {"cihaza ulaşacak"}
                                  </span>
                                </span>
                                {"\n            "}
                                <div style={S("display:flex;gap:4px")}>
                                  {L(v.nt?.reachPlats).map(($p_13, __k13) => (
                                    <F key={__k13}>
                                      <span style={S(`width:28px;height:28px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_13)});background-size:60%;background-repeat:no-repeat;background-position:center`)}></span>
                                    </F>
                                  ))}
                                </div>
                                {"\n            "}
                              </div>
                              {"\n            "}
                              <div style={S("border:1px solid #E8EAE5;border-radius:24px;overflow:hidden")}>
                                {"\n              "}
                                {L(v.nf?.rows).map(($r_14, __k14) => (
                                  <F key={__k14}>
                                    {"\n                "}
                                    <div style={S("display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid #F0F1EE")}>
                                      {"\n                  "}
                                      <span style={S("flex:none;width:96px;font-size:13px;color:#454745")}>
                                        {c($r_14?.k)}
                                      </span>
                                      {"\n                  "}
                                      <span style={S("flex:1;min-width:0;font-size:15px;font-weight:600;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                                        {c($r_14?.v)}
                                      </span>
                                      {"\n                  "}
                                      <button className={cx(H("hover", "background:#E2E7DD"))} type={"button"} onClick={$r_14?.go} style={S("flex:none;height:36px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                                        {"Düzenle"}
                                      </button>
                                      {"\n                "}
                                    </div>
                                    {"\n              "}
                                  </F>
                                ))}
                                {"\n            "}
                              </div>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </>
                        ) : null}
                        {"\n      "}
                      </div>
                      {"\n    "}
                      <div style={S("position:sticky;top:24px;display:flex;flex-direction:column;align-items:center;gap:16px")}>
                        {"\n      "}
                        <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA;width:100%;max-width:320px")}>
                          {L(v.nt?.pvTabs).map(($t_15, __k15) => (
                            <F key={__k15}>
                              <button onClick={$t_15?.pick} style={S(`flex:1;height:40px;border-radius:999px;border:none;background:${a($t_15?.bg)};color:${a($t_15?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                                {c($t_15?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                        {"\n      "}
                        {ok(v.nt?.pvPhone) ? (
                          <>
                            {"\n        "}
                            <div style={S("width:300px;height:620px;border-radius:54px;background:#0E0F0C;padding:11px;box-shadow:0 30px 70px rgba(14,15,12,.28),inset 0 0 0 2px #2A2C27;animation:pageIn .4s ease both")}>
                              {"\n          "}
                              <div style={S(`position:relative;width:100%;height:100%;border-radius:44px;overflow:hidden;background:${a(v.nt?.wall)};display:flex;flex-direction:column;align-items:center`)}>
                                {"\n            "}
                                <div style={S(`width:100%;display:flex;justify-content:space-between;align-items:center;padding:16px 26px 0;color:#fff;visibility:${a(v.nt?.sbVis)};font-size:13px;font-weight:600`)}>
                                  <span>
                                    {"9:41"}
                                  </span>
                                  <span style={S("display:flex;gap:5px;align-items:center")}>
                                    <span style={S("width:16px;height:9px;border-radius:2px;border:1.5px solid #fff")}></span>
                                  </span>
                                </div>
                                {"\n            "}
                                {ok(v.nt?.isIos) ? (
                                  <>
                                    <div style={S("position:absolute;top:10px;left:50%;transform:translateX(-50%);width:96px;height:28px;border-radius:999px;background:#0E0F0C;z-index:2")}></div>
                                    {"\n        "}
                                    <div style={S("position:absolute;top:14px;left:26px;right:22px;display:flex;align-items:center;justify-content:space-between;color:#fff;font-size:13px;font-weight:600;z-index:1")}>
                                      <span>
                                        {c(v.nt?.clock)}
                                      </span>
                                      <span style={S("display:flex;align-items:center;gap:5px")}>
                                        <svg width={"16"} height={"10"} viewBox={"0 0 16 10"} fill={"#fff"}>
                                          <rect x={"0"} y={"6"} width={"3"} height={"4"} rx={"1"}></rect>
                                          <rect x={"4.3"} y={"4"} width={"3"} height={"6"} rx={"1"}></rect>
                                          <rect x={"8.6"} y={"2"} width={"3"} height={"8"} rx={"1"}></rect>
                                          <rect x={"12.9"} y={"0"} width={"3"} height={"10"} rx={"1"}></rect>
                                        </svg>
                                        <svg width={"22"} height={"11"} viewBox={"0 0 22 11"} fill={"none"}>
                                          <rect x={".5"} y={".5"} width={"19"} height={"10"} rx={"3"} stroke={"#fff"} opacity={".5"}></rect>
                                          <rect x={"2"} y={"2"} width={"14"} height={"7"} rx={"1.6"} fill={"#fff"}></rect>
                                          <rect x={"20.5"} y={"3.5"} width={"1.5"} height={"4"} rx={".7"} fill={"#fff"} opacity={".5"}></rect>
                                        </svg>
                                      </span>
                                    </div>
                                    {"\n        "}
                                    <div style={S("position:absolute;bottom:22px;left:26px;right:26px;display:flex;justify-content:space-between;z-index:1")}>
                                      <span style={S("width:46px;height:46px;border-radius:999px;background:rgba(255,255,255,.18);backdrop-filter:blur(10px);display:grid;place-items:center")}>
                                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#fff"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                          <path d={"M9 2h6l-1 6h3l-7 14 1-9H8z"}></path>
                                        </svg>
                                      </span>
                                      <span style={S("width:46px;height:46px;border-radius:999px;background:rgba(255,255,255,.18);backdrop-filter:blur(10px);display:grid;place-items:center")}>
                                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#fff"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                          <path d={"M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"}></path>
                                        </svg>
                                      </span>
                                    </div>
                                    {"\n        "}
                                    <div style={S("position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:120px;height:5px;border-radius:999px;background:rgba(255,255,255,.85);z-index:1")}></div>
                                  </>
                                ) : null}
                                {"\n            "}
                                {ok(v.nt?.isAndroid) ? (
                                  <>
                                    <div style={S("position:absolute;top:14px;left:50%;transform:translateX(-50%);width:12px;height:12px;border-radius:999px;background:#0E0F0C")}></div>
                                  </>
                                ) : null}
                                {"\n            "}
                                <div style={S("margin-top:52px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff")}>
                                  <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#fff"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("margin-bottom:6px;opacity:.9")}>
                                    <path d={"M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z"}></path>
                                  </svg>
                                  {"\n              "}
                                  <span style={S("font-size:15px;font-weight:500;opacity:.9")}>
                                    {c(v.nt?.dateStr)}
                                  </span>
                                  {"\n              "}
                                  <span style={S(`font-size:${a(v.nt?.clockFs)};font-weight:${a(v.nt?.clockFw)};letter-spacing:-0.03em;line-height:1`)}>
                                    {c(v.nt?.clock)}
                                  </span>
                                  {"\n            "}
                                </div>
                                {"\n            "}
                                <div style={S("width:100%;padding:0 12px;margin-top:auto;margin-bottom:64px;display:flex;flex-direction:column;gap:8px")}>
                                  {"\n              "}
                                  <div style={S(`border-radius:${a(v.nt?.cardR)};background:${a(v.nt?.cardBg)};backdrop-filter:blur(20px);padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);animation:npIn .6s cubic-bezier(.2,.9,.25,1.15) both`)}>
                                    {"\n                "}
                                    <div style={S("display:flex;align-items:center;gap:8px")}>
                                      {"\n                  "}
                                      <span style={S(`width:${a(v.nt?.iconS)};height:${a(v.nt?.iconS)};border-radius:${a(v.nt?.iconR)};background:#9FE870;color:#163300;display:grid;place-items:center;font-weight:800;font-size:12px;flex:none`)}>
                                        {c(v.siteBasHarf)}
                                      </span>
                                      {"\n                  "}
                                      <span style={S(`flex:1;font-size:12px;font-weight:600;color:#454745;letter-spacing:${a(v.nt?.appLs)}`)}>
                                        {c(v.nt?.appName)}
                                      </span>
                                      {"\n                  "}
                                      <span style={S("font-size:12px;color:#6A6C6A")}>
                                        {"şimdi"}
                                      </span>
                                      {"\n                "}
                                    </div>
                                    {"\n                "}
                                    <div style={S("display:flex;gap:10px")}>
                                      {"\n                  "}
                                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                        <span style={S("font-size:14px;font-weight:700;color:#0E0F0C;line-height:1.3")}>
                                          {c(v.nt?.pvTitle)}
                                        </span>
                                        <span style={S("font-size:13px;line-height:1.35;color:#0E0F0C")}>
                                          {c(v.nt?.pvBody)}
                                        </span>
                                      </div>
                                      {"\n                  "}
                                      {ok(v.nt?.thumbSmall) ? (
                                        <>
                                          <span style={S(`width:44px;height:44px;border-radius:10px;background:${a(v.nt?.imgC)};flex:none`)}></span>
                                        </>
                                      ) : null}
                                      {"\n                "}
                                    </div>
                                    {"\n                "}
                                    {ok(v.nt?.thumbBig) ? (
                                      <>
                                        <div style={S(`height:120px;border-radius:14px;background:${a(v.nt?.imgC)}`)}></div>
                                      </>
                                    ) : null}
                                    {"\n                "}
                                    {ok(v.nt?.isAndroid) ? (
                                      <>
                                        <div style={S("display:flex;gap:18px;padding-top:2px")}>
                                          <span style={S("font-size:13px;font-weight:600;color:#163300")}>
                                            {"Oku"}
                                          </span>
                                          <span style={S("font-size:13px;font-weight:600;color:#163300")}>
                                            {"Paylaş"}
                                          </span>
                                        </div>
                                      </>
                                    ) : null}
                                    {"\n              "}
                                  </div>
                                  {"\n              "}
                                  <div style={S(`height:44px;margin:0 10px;border-radius:${a(v.nt?.cardR)};background:rgba(255,255,255,.35)`)}></div>
                                  {"\n            "}
                                </div>
                                {"\n            "}
                                <div style={S("position:absolute;bottom:10px;width:120px;height:5px;border-radius:999px;background:rgba(255,255,255,.85)")}></div>
                                {"\n          "}
                              </div>
                              {"\n        "}
                            </div>
                            {"\n      "}
                          </>
                        ) : null}
                        {"\n      "}
                        {ok(v.nt?.isWeb) ? (
                          <>
                            {"\n        "}
                            <div style={S("width:100%;max-width:440px;border-radius:20px;background:#fff;border:1px solid #E8EAE5;box-shadow:0 20px 50px rgba(14,15,12,.14);overflow:hidden;animation:pageIn .4s ease both")}>
                              {"\n          "}
                              <div style={S("display:flex;align-items:center;gap:8px;padding:12px 14px;background:#F6F7F4;border-bottom:1px solid #E8EAE5")}>
                                <span style={S("width:10px;height:10px;border-radius:999px;background:#FF5F57")}></span>
                                <span style={S("width:10px;height:10px;border-radius:999px;background:#FEBC2E")}></span>
                                <span style={S("width:10px;height:10px;border-radius:999px;background:#28C840")}></span>
                                <span style={S("flex:1;margin-left:8px;height:26px;border-radius:999px;background:#fff;font-size:12px;color:#454745;display:flex;align-items:center;padding:0 12px")}>
                                  {c(v.nt?.domain)}
                                </span>
                              </div>
                              {"\n          "}
                              <div style={S("position:relative;height:520px;background:#fff;padding:20px;display:flex;flex-direction:column;gap:12px")}>
                                {"\n            "}
                                <div style={S("height:14px;width:40%;border-radius:6px;background:#EDF0EA")}></div>
                                <div style={S("height:120px;border-radius:14px;background:#F6F7F4")}></div>
                                <div style={S("height:10px;width:90%;border-radius:6px;background:#EDF0EA")}></div>
                                <div style={S("height:10px;width:75%;border-radius:6px;background:#EDF0EA")}></div>
                                {"\n            "}
                                <div style={S("position:absolute;top:16px;right:16px;width:300px;border-radius:14px;background:#fff;box-shadow:0 12px 40px rgba(14,15,12,.22);padding:14px;display:flex;flex-direction:column;gap:10px;animation:toastIn .5s cubic-bezier(.2,.9,.3,1.2) both")}>
                                  {"\n              "}
                                  <div style={S("display:flex;gap:10px")}>
                                    <span style={S("width:40px;height:40px;border-radius:10px;background:#9FE870;color:#163300;display:grid;place-items:center;font-weight:800;flex:none")}>
                                      {c(v.siteBasHarf)}
                                    </span>
                                    <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:14px;font-weight:700")}>
                                        {c(v.nt?.pvTitle)}
                                      </span>
                                      <span style={S("font-size:13px;line-height:1.35;color:#454745")}>
                                        {c(v.nt?.pvBody)}
                                      </span>
                                      <span style={S("font-size:12px;color:#6A6C6A")}>
                                        {c(v.nt?.domain)}
                                      </span>
                                    </div>
                                  </div>
                                  {"\n              "}
                                  {ok(v.nt?.img?.on) ? (
                                    <>
                                      <div style={S(`height:110px;border-radius:10px;background:${a(v.nt?.imgC)}`)}></div>
                                    </>
                                  ) : null}
                                  {"\n            "}
                                </div>
                                {"\n          "}
                              </div>
                              {"\n        "}
                            </div>
                            {"\n      "}
                          </>
                        ) : null}
                        {"\n    "}
                      </div>
                      {"\n    "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n\n    "}
                {ok(v.nf?.done) ? (
                  <>
                    {"\n      "}
                    <div style={S("max-width:560px;margin:0 auto;padding:36px 24px 64px;min-height:calc(100% - 90px);box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;animation:pageIn .4s ease both")}>
                      {"\n        "}
                      <span style={S("width:112px;height:112px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center;margin-bottom:10px")}>
                        <svg aria-hidden={"true"} width={"48"} height={"48"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                        </svg>
                      </span>
                      {"\n        "}
                      <h1 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-weight:400;font-size:clamp(34px,5vw,52px);line-height:.95;text-wrap:balance")}>
                        {c(v.nf?.doneT)}
                      </h1>
                      {"\n        "}
                      <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745;text-wrap:pretty")}>
                        {c(v.nf?.doneS)}
                      </p>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n  "}
              </div>
              {"\n  "}
              <div style={S("border-top:1px solid #F0F1EE;padding:16px 24px;display:flex;justify-content:center;gap:10px;background:#fff")}>
                {"\n    "}
                {ok(v.nf?.canBack) ? (
                  <>
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.nf?.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {c(v.nf?.backLabel)}
                    </button>
                  </>
                ) : null}
                {"\n    "}
                <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.nf?.next} style={S("height:56px;flex:1;max-width:440px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                  {c(v.nf?.nextLabel)}
                </button>
                {"\n  "}
              </div>
              {"\n"}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.cp?.open) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} onClick={v.cp?.close} style={S("position:fixed;inset:0;z-index:80;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.cp?.stop} style={S("width:100%;max-width:500px;height:min(620px,calc(100vh - 48px));background:#fff;border-radius:32px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(14,15,12,.3)")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:14px;padding:22px 22px 14px;border-bottom:1px solid #F0F1EE")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:12px")}>
                    <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {"Şehir seç"}
                    </span>
                    <button onClick={v.cp?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;font-size:16px")}>
                      {"×"}
                    </button>
                  </div>
                  {"\n        "}
                  <div style={S("display:grid;grid-template-columns:1fr 1fr;border-radius:999px;background:#EDF0EA;padding:4px")}>
                    {L(v.cp?.tabs).map(($o_16, __k16) => (
                      <F key={__k16}>
                        <button onClick={$o_16?.pick} style={S(`height:40px;border-radius:999px;border:none;background:${a($o_16?.bg)};color:${a($o_16?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                          {c($o_16?.label)}
                        </button>
                      </F>
                    ))}
                  </div>
                  {"\n        "}
                  <input value={a(v.cp?.q)} onChange={v.cp?.onQ} placeholder={v.cp?.ph} style={S("height:46px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;outline:none")} />
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("flex:1;overflow-y:auto;padding:8px 12px")}>
                  {"\n        "}
                  {L(v.cp?.items).map(($i_17, __k17) => (
                    <F key={__k17}>
                      <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$i_17?.pick} style={S(`width:100%;display:flex;align-items:center;gap:12px;height:50px;padding:0 14px;border:none;border-radius:14px;background:${a($i_17?.bg)};cursor:pointer;text-align:left`)}>
                        <span style={S(`flex:1;font-size:15px;font-weight:${a($i_17?.fw)};color:#0E0F0C`)}>
                          {c($i_17?.name)}
                        </span>
                        <span style={S("font-size:13px;font-weight:800;color:#163300")}>
                          {c($i_17?.ck)}
                        </span>
                      </button>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:10px;padding:14px 22px 20px;border-top:1px solid #F0F1EE")}>
                  <span style={S("flex:1;font-size:13px;color:#454745")}>
                    {c(v.cp?.count)}
                    {" şehir seçili"}
                  </span>
                  <button onClick={v.cp?.clear} style={S("height:44px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                    {"Temizle"}
                  </button>
                  <button onClick={v.cp?.close} style={S("height:44px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                    {"Tamam"}
                  </button>
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n"}
        {ok(v.fp?.open) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} onClick={v.fp?.close} style={S("position:fixed;inset:0;z-index:80;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.fp?.stop} role={"dialog"} aria-modal={"true"} aria-label={v.fp?.title} style={S("width:100%;max-width:520px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .25s ease both")}>
                {"\n      "}
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                      {c(v.fp?.title)}
                    </span>
                  </span>
                  <button onClick={v.fp?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {"\n      "}
                <div role={"radiogroup"} aria-label={v.fp?.title} style={S("display:flex;flex-direction:column;gap:8px")}>
                  {"\n        "}
                  {L(v.fp?.opts).map(($o_18, __k18) => (
                    <F key={__k18}>
                      <button className={cx(H("hover", "border-color:#163300"))} type={"button"} role={"radio"} aria-checked={$o_18?.on} onClick={$o_18?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:18px;border:2px solid ${a($o_18?.bd)};background:${a($o_18?.bg)};cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s`)}>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                          <span style={S(`font-family:${a($o_18?.css)};font-size:${a(v.fp?.size)};line-height:1.15;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`)}>
                            {c(v.fp?.sample)}
                          </span>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c($o_18?.name)}
                          </span>
                        </span>
                        <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($o_18?.rb)};display:grid;place-items:center;flex:none`)}>
                          <span style={S(`width:12px;height:12px;border-radius:999px;background:#163300;opacity:${a($o_18?.ro)}`)}></span>
                        </span>
                      </button>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n"}
        {ok(v.catp?.open) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} onClick={v.catp?.close} style={S("position:fixed;inset:0;z-index:80;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.catp?.stop} role={"dialog"} aria-modal={"true"} aria-label={"Kategori seç"} style={S("width:100%;max-width:620px;max-height:calc(100vh - 48px);background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .25s ease both")}>
                {"\n      "}
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {"Kategori seç"}
                    </span>
                  </span>
                  <button onClick={v.catp?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {"\n      "}
                <div className={cx("m-g2")} style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;overflow:auto;padding:2px")}>
                  {"\n        "}
                  {L(v.catp?.items).map(($c_19, __k19) => (
                    <F key={__k19}>
                      {"\n          "}
                      <button className={cx(H("hover", "transform:translateY(-2px)"))} type={"button"} role={"checkbox"} aria-checked={$c_19?.on} onClick={$c_19?.pick} style={S(`position:relative;height:120px;border-radius:20px;border:3px solid ${a($c_19?.ring)};background:${a($c_19?.color)};background-image:url(${a($c_19?.cover)});background-size:cover;background-position:center;cursor:pointer;overflow:hidden;padding:0;transition:transform .15s,border-color .2s`)}>
                        {"\n            "}
                        <span style={S("position:absolute;left:8px;bottom:8px;max-width:calc(100% - 16px);height:30px;padding:0 12px;border-radius:999px;background:#fff;color:#163300;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px")}>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($c_19?.color)};flex:none`)}></span>
                          <span style={S("white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($c_19?.name)}
                          </span>
                        </span>
                        {"\n            "}
                        {ok($c_19?.on) ? (
                          <>
                            <span style={S("position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center")}>
                              <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                              </svg>
                            </span>
                          </>
                        ) : null}
                        {"\n          "}
                      </button>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                <button className={cx(H("hover", "background:#80E142"))} onClick={v.catp?.close} style={S("height:52px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer;flex:none")}>
                  {c(v.catp?.done)}
                </button>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n"}
        {ok(v.pk?.open) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} onClick={v.pk?.close} style={S("position:fixed;inset:0;z-index:80;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.pk?.stop} role={"dialog"} aria-modal={"true"} aria-label={v.pk?.title} style={S("width:100%;max-width:560px;height:min(680px,calc(100vh - 48px));background:#fff;border-radius:32px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .25s ease both")}>
                {"\n      "}
                <div style={S("padding:22px 22px 14px;display:flex;flex-direction:column;gap:14px")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:12px")}>
                    <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {c(v.pk?.title)}
                    </span>
                    <button onClick={v.pk?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;display:grid;place-items:center;flex:none")}>
                      <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M6 6l12 12M18 6 6 18"}></path>
                      </svg>
                    </button>
                  </div>
                  {"\n        "}
                  <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                      <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                    </svg>
                    <input value={a(v.pk?.q)} onChange={v.pk?.onQ} placeholder={v.pk?.ph} aria-label={v.pk?.ph} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
                  </label>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("flex:1;overflow:auto;padding:0 12px 12px")}>
                  {"\n        "}
                  {L(v.pk?.items).map(($i_20, __k20) => (
                    <F key={__k20}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#F6F7F4"))} type={"button"} onClick={$i_20?.pick} aria-pressed={$i_20?.on} style={S(`width:100%;display:flex;align-items:center;gap:14px;padding:10px;border-radius:18px;border:none;background:${a($i_20?.bg)};cursor:pointer;text-align:left;font-family:inherit`)}>
                        {"\n            "}
                        <span style={S(`width:${a(v.pk?.tw)};height:56px;border-radius:${a(v.pk?.tr)};background:${a($i_20?.color)};background-image:url(${a($i_20?.img)});background-size:${a(v.pk?.ts)};background-repeat:no-repeat;background-position:center;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06);color:#163300;display:grid;place-items:center;font-size:14px;font-weight:800;flex:none`)}>
                          {c($i_20?.ini)}
                        </span>
                        {"\n            "}
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:3px")}>
                          <span style={S("font-size:15px;font-weight:600;color:#0E0F0C;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                            {c($i_20?.title)}
                          </span>
                          <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($i_20?.sub)}
                          </span>
                        </span>
                        {"\n            "}
                        <span style={S(`width:26px;height:26px;border-radius:999px;border:2px solid ${a($i_20?.cb)};background:${a($i_20?.cbg)};color:#9FE870;display:grid;place-items:center;flex:none`)}>
                          {ok($i_20?.on) ? (
                            <>
                              <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                              </svg>
                            </>
                          ) : null}
                        </span>
                        {"\n          "}
                      </button>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n        "}
                  {ok(v.pk?.empty) ? (
                    <>
                      <div style={S("padding:36px 16px;text-align:center;font-size:14px;color:#6A6C6A")}>
                        {"Sonuç bulunamadı."}
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n      "}
                {ok(v.pk?.multi) ? (
                  <>
                    <div style={S("padding:14px 22px;border-top:1px solid #F0F1EE;display:flex;align-items:center;gap:12px")}>
                      <span style={S("flex:1;font-size:14px;color:#454745")}>
                        {c(v.pk?.count)}
                      </span>
                      <button className={cx(H("hover", "background:#80E142"))} onClick={v.pk?.close} style={S("height:48px;padding:0 28px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                        {"Tamam"}
                      </button>
                    </div>
                  </>
                ) : null}
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n"}
        {ok(v.v?.subscription) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px")}>
              {"\n    "}
              {L(v.sub?.kpis).map(($k_21, __k21) => (
                <F key={__k21}>
                  <div style={S(`background:${a($k_21?.bg)};border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:4px`)}>
                    <span style={S(`font-size:14px;color:${a($k_21?.sub)}`)}>
                      {c($k_21?.label)}
                    </span>
                    <span style={S(`font-size:30px;font-weight:800;letter-spacing:-0.03em;color:${a($k_21?.fg)}`)}>
                      {c($k_21?.value)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px")}>
              {"\n    "}
              <section style={S("background:#F6F7F4;border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:18px;min-width:0")}>
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <h3 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1;font-weight:400")}>
                    {"Sıklık"}
                  </h3>
                  <span style={S("font-size:14px;color:#454745")}>
                    {c(v.sub?.freqSub)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px")}>
                  {L(v.sub?.freq).map(($f_22, __k22) => (
                    <F key={__k22}>
                      <div style={S(`padding:16px;border-radius:18px;background:${a($f_22?.bg)};color:${a($f_22?.fg)};display:flex;flex-direction:column;gap:2px;min-width:0`)}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1")}>
                          {c($f_22?.n)}
                        </span>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c($f_22?.label)}
                        </span>
                        <span style={S("font-size:13px;opacity:.75")}>
                          {c($f_22?.pct)}
                        </span>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n      "}
                <div style={S("display:flex;height:10px;border-radius:999px;overflow:hidden;gap:3px;background:#E2E7DD")}>
                  {L(v.sub?.freq).map(($f_23, __k23) => (
                    <F key={__k23}>
                      <div style={S(`width:${a($f_23?.pct)};background:${a($f_23?.c)};border-radius:999px;transition:width .4s ease`)}></div>
                    </F>
                  ))}
                </div>
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:#F6F7F4;border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:18px;min-width:0")}>
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <h3 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1;font-weight:400")}>
                    {"Kategoriler"}
                  </h3>
                  <span style={S("font-size:14px;color:#454745")}>
                    {"En çok seçilenler"}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:14px")}>
                  {L(v.sub?.topTopics).map(($t_24, __k24) => (
                    <F key={__k24}>
                      <div style={S("display:flex;align-items:center;gap:12px")}>
                        <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($t_24?.rb)};color:#163300;display:grid;place-items:center;font-size:13px;font-weight:800;flex:none`)}>
                          {c($t_24?.r)}
                        </span>
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          <div style={S("display:flex;justify-content:space-between;gap:8px;font-size:15px")}>
                            <span style={S("font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($t_24?.name)}
                            </span>
                            <span style={S("color:#454745;white-space:nowrap")}>
                              <b style={S("color:#0E0F0C")}>
                                {c($t_24?.n)}
                              </b>
                              {" · "}
                              {c($t_24?.p)}
                            </span>
                          </div>
                          <div style={S("height:6px;border-radius:999px;background:#E2E7DD;overflow:hidden")}>
                            <div style={S(`height:100%;width:${a($t_24?.w)};background:#163300;border-radius:999px;transition:width .4s ease`)}></div>
                          </div>
                        </div>
                      </div>
                    </F>
                  ))}
                </div>
                {ok(v.sub?.topTopicsNone) ? (
                  <>
                    <span style={S("font-size:14px;color:#6A6C6A")}>
                      {"Henüz veri yok."}
                    </span>
                  </>
                ) : null}
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:#F6F7F4;border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:18px;min-width:0")}>
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <h3 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1;font-weight:400")}>
                    {"Şehirler"}
                  </h3>
                  <span style={S("font-size:14px;color:#454745")}>
                    {c(v.sub?.citySub)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:14px")}>
                  {L(v.sub?.cities).map(($t_25, __k25) => (
                    <F key={__k25}>
                      <div style={S("display:flex;align-items:center;gap:12px")}>
                        <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($t_25?.rb)};color:#163300;display:grid;place-items:center;font-size:13px;font-weight:800;flex:none`)}>
                          {c($t_25?.r)}
                        </span>
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          <div style={S("display:flex;justify-content:space-between;gap:8px;font-size:15px")}>
                            <span style={S("font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($t_25?.name)}
                            </span>
                            <span style={S("color:#454745;white-space:nowrap")}>
                              <b style={S("color:#0E0F0C")}>
                                {c($t_25?.n)}
                              </b>
                              {" · "}
                              {c($t_25?.p)}
                            </span>
                          </div>
                          <div style={S("height:6px;border-radius:999px;background:#E2E7DD;overflow:hidden")}>
                            <div style={S(`height:100%;width:${a($t_25?.w)};background:#163300;border-radius:999px;transition:width .4s ease`)}></div>
                          </div>
                        </div>
                      </div>
                    </F>
                  ))}
                </div>
                {ok(v.sub?.citiesNone) ? (
                  <>
                    <span style={S("font-size:14px;color:#6A6C6A")}>
                      {"Henüz veri yok."}
                    </span>
                  </>
                ) : null}
                {"\n    "}
              </section>
              {"\n  "}
            </div>
            {"\n  "}
            <div style={S("display:flex;gap:12px;align-items:center;flex-wrap:wrap")}>
              {"\n    "}
              <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;border:1px solid #C9CCC5;flex:1;min-width:240px;max-width:400px;color:#454745")}>
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                <input value={a(v.sub?.q)} onChange={v.sub?.onQ} placeholder={"E-posta ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:16px")} />
              </label>
              {"\n    "}
              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                {L(v.sub?.filters).map(($f_26, __k26) => (
                  <F key={__k26}>
                    <button onClick={$f_26?.pick} style={S(`display:inline-flex;gap:6px;align-items:center;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_26?.bg)};color:${a($f_26?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($f_26?.label)}
                      <span style={S("opacity:.7")}>
                        {c($f_26?.count)}
                      </span>
                    </button>
                  </F>
                ))}
              </div>
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow-x:auto")}>
              {"\n    "}
              <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:minmax(260px,2fr) 110px minmax(160px,1.2fr) 110px 90px 40px;gap:16px;padding:14px 24px;border-bottom:1px solid #E8EAE5;font-size:13px;font-weight:600;color:#6A6C6A;min-width:820px")}>
                <span>
                  {"Abone"}
                </span>
                <span>
                  {"Şehir"}
                </span>
                <span>
                  {"Kategoriler"}
                </span>
                <span>
                  {"Sıklık"}
                </span>
                <span>
                  {"Gönderilen"}
                </span>
                <span></span>
              </div>
              {"\n    "}
              {L(v.sub?.rows).map(($r_27, __k27) => (
                <F key={__k27}>
                  {"\n      "}
                  <div className={cx("tb-row", H("hover", "background:#F6F7F4"))} onClick={$r_27?.open} style={S(`display:grid;grid-template-columns:minmax(260px,2fr) 110px minmax(160px,1.2fr) 110px 90px 40px;gap:16px;align-items:center;padding:14px 24px;border-bottom:1px solid #F0F1EE;cursor:pointer;opacity:${a($r_27?.o)};min-width:820px;transition:background .15s`)}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px;min-width:0")}>
                      {"\n          "}
                      <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_27?.av)};display:grid;place-items:center;font-weight:700;font-size:15px;color:#163300;flex:none`)}>
                        {c($r_27?.l)}
                      </span>
                      {"\n          "}
                      <div style={S("min-width:0;display:flex;flex-direction:column;gap:3px")}>
                        <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_27?.email)}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;gap:6px;align-items:center")}>
                          {ok($r_27?.isUser) ? (
                            <>
                              <span style={S("height:22px;padding:0 8px;border-radius:999px;background:#E2F6D5;color:#163300;font-size:12px;font-weight:600;display:inline-flex;align-items:center")}>
                                {"● "}
                                {c($r_27?.userName)}
                              </span>
                            </>
                          ) : null}
                          {ok($r_27?.out) ? (
                            <>
                              <span style={S("height:22px;padding:0 8px;border-radius:999px;background:#FBE6E7;color:#A11F26;font-size:12px;font-weight:600;display:inline-flex;align-items:center")}>
                                {"Abonelikten çıktı"}
                              </span>
                            </>
                          ) : null}
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {c($r_27?.joined)}
                          </span>
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <span style={S("font-size:14px")}>
                      {c($r_27?.city)}
                    </span>
                    {"\n        "}
                    <div style={S("display:flex;gap:4px;flex-wrap:wrap")}>
                      {L($r_27?.tags).map(($t_28, __k28) => (
                        <F key={__k28}>
                          <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($t_28?.c)};color:#163300;font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                            {c($t_28?.name)}
                          </span>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <span style={S(`justify-self:start;height:28px;padding:0 12px;border-radius:999px;background:${a($r_27?.fBg)};color:${a($r_27?.fFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center`)}>
                      {c($r_27?.freq)}
                    </span>
                    {"\n        "}
                    <span style={S("font-size:15px;font-weight:600")}>
                      {c($r_27?.sentF)}
                    </span>
                    {"\n        "}
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#6A6C6A"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M9 6l6 6-6 6"}></path>
                    </svg>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.sub?.empty) ? (
                <>
                  <div style={S("padding:48px;text-align:center;font-size:16px;color:#6A6C6A")}>
                    {"Abone bulunamadı."}
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.subscriberDetail) ? (
          <>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;align-items:center;gap:20px;flex-wrap:wrap")}>
              {"\n    "}
              <span style={S(`width:80px;height:80px;border-radius:999px;background:${a(v.sd?.av)};display:grid;place-items:center;font-weight:800;font-size:30px;color:#163300;flex:none`)}>
                {c(v.sd?.l)}
              </span>
              {"\n    "}
              <div style={S("flex:1;min-width:240px;display:flex;flex-direction:column;gap:8px")}>
                {"\n      "}
                <h2 style={S("margin:0;font-size:28px;font-weight:600;letter-spacing:-0.021em;word-break:break-all")}>
                  {c(v.sd?.email)}
                </h2>
                {"\n      "}
                <div style={S("display:flex;gap:8px;flex-wrap:wrap;align-items:center")}>
                  <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a(v.sd?.sBg)};color:${a(v.sd?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center`)}>
                    {c(v.sd?.status)}
                  </span>
                  <span style={S("font-size:14px;color:#454745")}>
                    {c(v.sd?.joined)}
                    {" · "}
                    {c(v.sd?.source)}
                  </span>
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.sd?.sendTest} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                {"Örnek bülten gönder"}
              </button>
              {"\n  "}
            </section>
            {"\n  "}
            {ok(v.sd?.isUser) ? (
              <>
                {"\n    "}
                <button className={cx(H("hover", "transform:translateY(-2px)"))} onClick={v.sd?.openUser} style={S("display:flex;align-items:center;gap:16px;padding:18px 22px;border-radius:24px;border:none;background:#163300;color:#fff;cursor:pointer;text-align:left;transition:transform .2s")}>
                  {"\n      "}
                  <span style={S(`width:56px;height:56px;border-radius:999px;background:${a(v.sd?.user?.color)};display:grid;place-items:center;font-weight:800;font-size:20px;color:#163300;flex:none`)}>
                    {c(v.sd?.user?.initials)}
                  </span>
                  {"\n      "}
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:4px")}>
                    <span style={S("font-size:13px;color:#C5EDAB;font-weight:600")}>
                      {"Bu e-posta sitede kayıtlı bir kullanıcıya ait"}
                    </span>
                    <span style={S("font-size:20px;font-weight:600")}>
                      {c(v.sd?.user?.name)}
                    </span>
                    <span style={S("font-size:14px;color:#C5EDAB")}>
                      {c(v.sd?.user?.plan)}
                      {" · "}
                      {c(v.sd?.user?.status)}
                      {" · "}
                      {c(v.sd?.user?.city)}
                    </span>
                  </span>
                  {"\n      "}
                  <span style={S("display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 18px;border-radius:999px;background:#9FE870;color:#163300;font-size:15px;font-weight:600;white-space:nowrap")}>
                    {"Kullanıcı sayfası"}
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M9 6l6 6-6 6"}></path>
                    </svg>
                  </span>
                  {"\n    "}
                </button>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.sd?.notUser) ? (
              <>
                {"\n    "}
                <div style={S("display:flex;align-items:center;gap:14px;padding:16px 20px;border-radius:20px;background:#F6F7F4")}>
                  <span style={S("width:44px;height:44px;border-radius:999px;background:#fff;color:#454745;display:grid;place-items:center")}>
                    <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"}></path>
                    </svg>
                  </span>
                  <span style={S("flex:1;font-size:15px;color:#454745")}>
                    {"Yalnız bülten abonesi."}
                  </span>
                  <button onClick={v.sd?.invite} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Üyeliğe davet et"}
                  </button>
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px")}>
              {"\n    "}
              {L(v.sd?.stats).map(($s_29, __k29) => (
                <F key={__k29}>
                  <div style={S("background:#EDF0EA;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:4px")}>
                    <span style={S("font-size:14px;color:#454745")}>
                      {c($s_29?.k)}
                    </span>
                    <span style={S("font-size:24px;font-weight:800;letter-spacing:-0.02em")}>
                      {c($s_29?.v)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:20px;align-items:start")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;flex-direction:column;gap:20px")}>
                {"\n      "}
                <h3 style={S("margin:0;font-size:20px;font-weight:600")}>
                  {"Tercihler"}
                </h3>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Şehir"}
                  </span>
                  <select className={cx(H("hover", "border-color:#868685"), H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300;cursor:pointer"))} value={a(v.sd?.d?.city)} onChange={v.sd?.onCity} style={S("width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:16px;color:#0E0F0C;outline:none")}>
                    {L(v.sd?.cityOpts).map(($o_30, __k30) => (
                      <F key={__k30}>
                        <option value={a($o_30)}>
                          {c($o_30)}
                        </option>
                      </F>
                    ))}
                  </select>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:10px")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Kategoriler"}
                  </span>
                  <div style={S("display:flex;flex-wrap:wrap;gap:8px")}>
                    {L(v.sd?.topics).map(($t_31, __k31) => (
                      <F key={__k31}>
                        <button onClick={$t_31?.pick} style={S(`display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:999px;border:none;background:${a($t_31?.bg)};color:${a($t_31?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($t_31?.color)}`)}></span>
                          {c($t_31?.name)}
                        </button>
                      </F>
                    ))}
                  </div>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Sıklık"}
                  </span>
                  <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                    {L(v.sd?.freqs).map(($o_32, __k32) => (
                      <F key={__k32}>
                        <button onClick={$o_32?.pick} style={S(`flex:1;height:42px;border-radius:999px;border:none;background:${a($o_32?.bg)};color:${a($o_32?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;white-space:nowrap`)}>
                          {c($o_32?.label)}
                        </button>
                      </F>
                    ))}
                  </div>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Gönderim zamanı"}
                  </span>
                  <select className={cx(H("hover", "border-color:#868685"), H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300;cursor:pointer"))} value={a(v.sd?.d?.time)} onChange={v.sd?.onTime} style={S("width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:16px;color:#0E0F0C;outline:none")}>
                    {L(v.sd?.timeOpts).map(($o_33, __k33) => (
                      <F key={__k33}>
                        <option value={a($o_33)}>
                          {c($o_33)}
                        </option>
                      </F>
                    ))}
                  </select>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Biçim"}
                  </span>
                  <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                    {L(v.sd?.formats).map(($o_34, __k34) => (
                      <F key={__k34}>
                        <button onClick={$o_34?.pick} style={S(`flex:1;height:42px;border-radius:999px;border:none;background:${a($o_34?.bg)};color:${a($o_34?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;white-space:nowrap`)}>
                          {c($o_34?.label)}
                        </button>
                      </F>
                    ))}
                  </div>
                </div>
                {"\n    "}
              </section>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:20px")}>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  <h3 style={S("margin:0;padding:16px 16px 8px;font-size:18px;font-weight:600")}>
                    {"Son gönderimler"}
                  </h3>
                  {"\n        "}
                  {L(v.sd?.sends).map(($m_35, __k35) => (
                    <F key={__k35}>
                      {"\n          "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px")}>
                        <span style={S("width:40px;height:40px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M3 6h18v12H3zM3 7l9 6 9-6"}></path>
                          </svg>
                        </span>
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600")}>
                            {c($m_35?.t)}
                          </span>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c($m_35?.d)}
                          </span>
                        </div>
                        <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($m_35?.bg)};color:${a($m_35?.fg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                          {c($m_35?.s)}
                        </span>
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n      "}
                </section>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  {L(v.sd?.danger).map(($x_36, __k36) => (
                    <F key={__k36}>
                      {"\n          "}
                      <div style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:16px;flex-wrap:wrap")}>
                        <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:16px;font-weight:600")}>
                            {c($x_36?.t)}
                          </span>
                          <span style={S("font-size:14px;color:#454745")}>
                            {c($x_36?.d)}
                          </span>
                        </div>
                        <button onClick={$x_36?.fn} style={S(`height:42px;padding:0 18px;border-radius:999px;border:none;background:${a($x_36?.bg)};color:${a($x_36?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                          {c($x_36?.btn)}
                        </button>
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.blocks) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
              {L(v.bf).map(($f_37, __k37) => (
                <F key={__k37}>
                  <button onClick={$f_37?.pick} style={S(`display:inline-flex;gap:6px;align-items:center;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_37?.bg)};color:${a($f_37?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                    {c($f_37?.label)}
                    <span style={S("opacity:.7")}>
                      {c($f_37?.count)}
                    </span>
                  </button>
                </F>
              ))}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
              {"\n    "}
              {L(v.blocks).map(($b_38, __k38) => (
                <F key={__k38}>
                  {"\n      "}
                  <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:16px;padding:16px;border-radius:16px;flex-wrap:wrap")}>
                    {"\n        "}
                    <span style={S("width:48px;height:48px;border-radius:999px;background:#FBE6E7;color:#CB272F;display:grid;place-items:center;flex:none")}>
                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"}>
                        <path d={"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8"}></path>
                      </svg>
                    </span>
                    {"\n        "}
                    <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:600;font-family:ui-monospace,Menlo,monospace")}>
                        {c($b_38?.value)}
                      </span>
                      <span style={S("font-size:14px;color:#454745")}>
                        {c($b_38?.reason)}
                        {" · "}
                        {c($b_38?.by)}
                        {" · "}
                        {c($b_38?.time)}
                      </span>
                    </div>
                    {"\n        "}
                    <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;display:inline-flex;align-items:center")}>
                      {c($b_38?.kind)}
                    </span>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$b_38?.remove} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                      {"Engeli kaldır"}
                    </button>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.noBlocks) ? (
                <>
                  <div style={S("padding:40px;text-align:center;font-size:15px;color:#6A6C6A")}>
                    {"Engel yok."}
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.sw?.open) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:60;background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:pageIn .3s ease both")}>
              {"\n    "}
              <div data-step={v.sw?.stp?.key} style={S("flex:1;min-height:0;overflow:auto")}>
                {"\n"}
                <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                  {"\n    "}
                  <div style={S("display:flex;align-items:center;gap:12px;min-width:200px")}>
                    {"\n      "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.sw?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M6 6l12 12M18 6 6 18"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                    <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                      {"Mağaza bağlantısı"}
                    </span>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.sw?.stp?.total} aria-valuenow={v.sw?.stp?.now} aria-valuetext={v.sw?.stp?.text} style={S(`width:min(${a(v.sw?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                    {"\n      "}
                    <div style={S("position:relative;height:6px")}>
                      <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.sw?.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                      <span style={S(`position:absolute;left:${a(v.sw?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    </div>
                    {"\n      "}
                    <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                      <div style={S(`display:flex;justify-content:space-between;width:${a(v.sw?.stp?.sw)};transform:${a(v.sw?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                        {L(v.sw?.stp?.dots).map(($dt_39, __k39) => (
                          <F key={__k39}>
                            <span className={cx("fl-lab")} data-on={$dt_39?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_39?.lw)};color:${a($dt_39?.lc)};opacity:${a($dt_39?.op)};pointer-events:${a($dt_39?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                              {c($dt_39?.label)}
                            </span>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div style={S("justify-self:end;min-width:200px")}></div>
                  {"\n  "}
                </div>
                {"\n\n      "}
                <div style={S("width:100%;max-width:620px;margin:0 auto;padding:36px 24px 64px;box-sizing:border-box;display:flex;flex-direction:column;gap:28px")}>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px")}>
                    <span style={S("width:96px;height:96px;border-radius:28px;background:#F6F7F4;display:grid;place-items:center;margin-bottom:8px")}>
                      <span style={S(`width:56px;height:56px;background-image:url(${a(v.sw?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                    </span>
                    <h1 className={cx("sw-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:60px;line-height:.92;font-weight:400;text-wrap:balance")}>
                      {c(v.sw?.title)}
                    </h1>
                  </div>
                  {"\n        "}
                  {ok(v.sw?.s1) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:24px;background:#F6F7F4")}>
                        {"\n            "}
                        {L(v.sw?.guide).map(($g_40, __k40) => (
                          <F key={__k40}>
                            <div style={S("display:flex;gap:12px;align-items:flex-start")}>
                              <span style={S("width:26px;height:26px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                                {c($g_40?.n)}
                              </span>
                              <span style={S("font-size:14px;line-height:1.55;color:#454745")}>
                                {c($g_40?.t)}
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.sw?.s2) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px")}>
                        {"\n            "}
                        {L(v.sw?.fields).map(($f_41, __k41) => (
                          <F key={__k41}>
                            {"\n              "}
                            <div style={S(`display:flex;flex-direction:column;gap:6px;grid-column:${a($f_41?.span)}`)}>
                              <span style={S("font-size:13px;font-weight:600")}>
                                {c($f_41?.label)}
                              </span>
                              {"\n                "}
                              {ok($f_41?.isFile) ? (
                                <>
                                  <label style={S(`display:flex;align-items:center;gap:10px;height:52px;padding:0 14px;border-radius:10px;border:1.5px dashed ${a($f_41?.bd)};background:#F6F7F4;cursor:pointer`)}>
                                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                                    </svg>
                                    <span style={S(`flex:1;font-size:14px;font-weight:600;color:${a($f_41?.fc)};overflow:hidden;text-overflow:ellipsis;white-space:nowrap`)}>
                                      {c($f_41?.fileTxt)}
                                    </span>
                                    <input type={"file"} accept={$f_41?.accept} onChange={$f_41?.onFile} style={S("display:none")} />
                                  </label>
                                </>
                              ) : null}
                              {"\n                "}
                              {ok($f_41?.isText) ? (
                                <>
                                  <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_41?.value)} onChange={$f_41?.onChange} placeholder={$f_41?.ph} autoComplete={"off"} style={S(`height:52px;padding:0 14px;border-radius:10px;border:1px solid ${a($f_41?.bd)};font-size:15px;outline:none;font-family:ui-monospace,Menlo,monospace;min-width:0`)} />
                                </>
                              ) : null}
                              {"\n                \n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.sw?.s3) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5;overflow:hidden")}>
                        {"\n            "}
                        {L(v.sw?.checks).map(($k_42, __k42) => (
                          <F key={__k42}>
                            <div style={S(`display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #F0F1EE;opacity:${a($k_42?.o)}`)}>
                              <span style={S(`width:28px;height:28px;border-radius:999px;background:${a($k_42?.bg)};display:grid;place-items:center;flex:none;font-size:13px;font-weight:800;color:#163300`)}>
                                {c($k_42?.ic)}
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {c($k_42?.label)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A;font-family:ui-monospace,Menlo,monospace;overflow-wrap:anywhere")}>
                                  {c($k_42?.ep)}
                                </span>
                              </span>
                              <span style={S("font-size:12px;font-weight:700;color:#163300")}>
                                {c($k_42?.res)}
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.sw?.s4) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px")}>
                        {L(v.sw?.result).map(($x_43, __k43) => (
                          <F key={__k43}>
                            <div style={S("background:#F6FBF1;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:24px;font-weight:800")}>
                                {c($x_43?.v)}
                              </span>
                              <span style={S("font-size:12px;color:#454745")}>
                                {c($x_43?.k)}
                              </span>
                            </div>
                          </F>
                        ))}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE;flex:none")}>
                {"\n      "}
                <div style={S("width:100%;max-width:620px;display:flex;gap:10px;flex-wrap:wrap")}>
                  {"\n        "}
                  {ok(v.sw?.canBack) ? (
                    <>
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.sw?.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                        {"Geri"}
                      </button>
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.sw?.canDisc) ? (
                    <>
                      <button onClick={v.sw?.disconnect} style={S("height:56px;padding:0 24px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Bağlantıyı kes"}
                      </button>
                    </>
                  ) : null}
                  {"\n        "}
                  <button className={cx(H("active", "transform:scale(.98)"))} onClick={v.sw?.next} style={S(`flex:1;min-width:160px;height:56px;border-radius:999px;border:none;background:${a(v.sw?.nextBg)};color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:background .2s`)}>
                    {c(v.sw?.nextLabel)}
                  </button>
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.settings) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;flex-direction:column;gap:20px")}>
              {"\n    "}
              <div style={S(`position:relative;min-width:0;display:${a(v.st?.navDisp)}`)}>
                {"\n    "}
                <nav className={cx("st-tabs")} aria-label={"Ayar bölümleri"} onScroll={v.st?.tabScroll} style={S("display:flex;flex-wrap:nowrap;overflow-x:auto;gap:12px;padding:4px 2px 8px;scrollbar-width:none;scroll-snap-type:x proximity")}>
                  {"\n      "}
                  {L(v.st?.tabs).map(($t_44, __k44) => (
                    <F key={__k44}>
                      {"\n        "}
                      <button className={cx(H("hover", "border-color:#163300;transform:translateY(-2px);box-shadow:0 8px 24px rgba(14,15,12,.06)"))} onClick={$t_44?.pick} style={S(`position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:14px;flex:none;width:164px;min-height:132px;padding:20px;border-radius:24px;scroll-snap-align:start;font-family:inherit;border:2px solid ${a($t_44?.bd)};background:${a($t_44?.bg)};color:#163300;cursor:pointer;text-align:left;transition:border-color .15s,transform .15s,box-shadow .15s`)}>
                        {"\n          "}
                        <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($t_44?.ib)};display:grid;place-items:center;transition:background .15s`)}>
                          <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$t_44?.icon}></path>
                          </svg>
                        </span>
                        {"\n          "}
                        <span style={S("display:flex;flex-direction:column;gap:3px")}>
                          <span style={S("font-size:15px;font-weight:700;color:#0E0F0C;line-height:1.2")}>
                            {c($t_44?.label)}
                          </span>
                        </span>
                        {"\n          "}
                        {ok($t_44?.dot) ? (
                          <>
                            <span style={S("position:absolute;top:12px;right:12px;width:9px;height:9px;border-radius:999px;background:#DF8700")}></span>
                          </>
                        ) : null}
                        {"\n        "}
                      </button>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </nav>
                {"\n    "}
                <span className={cx("st-fade")} aria-hidden={"true"} style={S(`left:0;background:linear-gradient(to left,rgba(255,255,255,0),#fff 80%);opacity:${a(v.st?.fadeL)}`)}></span>
                <span className={cx("st-fade")} aria-hidden={"true"} style={S(`right:0;background:linear-gradient(to right,rgba(255,255,255,0),#fff 80%);opacity:${a(v.st?.fadeR)}`)}></span>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:20px;width:100%")}>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:32px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:clamp(20px,4vw,40px);display:flex;flex-direction:column;gap:28px;animation:pageIn .3s ease both")}>
                  {"\n        "}
                  <div style={S(`display:${a(v.st?.headDisp)};flex-direction:column;gap:8px;max-width:640px`)}>
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.95;font-weight:400")}>
                      {c(v.st?.sec?.title)}
                    </h2>
                  </div>
                  {"\n\n        "}
                  {ok(v.st?.sec?.hasInputs) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px")}>
                        {"\n            "}
                        {L(v.st?.sec?.inputs).map(($f_45, __k45) => (
                          <F key={__k45}>
                            {"\n              "}
                            <div style={S(`display:flex;flex-direction:column;gap:8px;grid-column:${a($f_45?.span)};min-width:0`)}>
                              {"\n                "}
                              <span style={S("font-size:14px;font-weight:600")}>
                                {c($f_45?.label)}
                              </span>
                              {"\n                "}
                              {ok($f_45?.isInput) ? (
                                <>
                                  <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_45?.value)} onChange={$f_45?.onChange} placeholder={$f_45?.ph} type={$f_45?.type} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:16px;font-family:inherit;min-width:0;outline:none")} />
                                </>
                              ) : null}
                              {"\n                "}
                              {ok($f_45?.isArea) ? (
                                <>
                                  <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_45?.value)} onChange={$f_45?.onChange} placeholder={$f_45?.ph} rows={"3"} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                                </>
                              ) : null}
                              {"\n                "}
                              {ok($f_45?.isSelect) ? (
                                <>
                                  <select className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_45?.value)} onChange={$f_45?.onChange} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:16px;font-family:inherit;min-width:0;outline:none;cursor:pointer")}>
                                    {L($f_45?.opts).map(($o_46, __k46) => (
                                      <F key={__k46}>
                                        <option value={a($o_46)}>
                                          {c($o_46)}
                                        </option>
                                      </F>
                                    ))}
                                  </select>
                                </>
                              ) : null}
                              {"\n                "}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.isBrand) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                          {"Logolar"}
                        </span>
                      </div>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:14px")}>
                        {"\n            "}
                        {L(v.st?.logos).map(($lg_47, __k47) => (
                          <F key={__k47}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              {"\n                "}
                              <div style={S("display:flex;align-items:center;justify-content:space-between;gap:8px")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {c($lg_47?.label)}
                                </span>
                                {ok($lg_47?.has) ? (
                                  <>
                                    <button onClick={$lg_47?.remove} style={S("height:26px;padding:0 10px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:12px;font-weight:600;cursor:pointer")}>
                                      {"Kaldır"}
                                    </button>
                                  </>
                                ) : null}
                              </div>
                              {"\n                "}
                              <label className={cx(H("hover", "border-color:#163300"))} style={S(`height:112px;border-radius:20px;border:1.5px dashed #C9CCC5;background:${a($lg_47?.bg)};display:grid;place-items:center;overflow:hidden;cursor:pointer`)}>
                                {"\n                  "}
                                {ok($lg_47?.has) ? (
                                  <>
                                    <img src={$lg_47?.src} alt={""} style={S("max-width:70%;max-height:64%;object-fit:contain")} />
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($lg_47?.empty) ? (
                                  <>
                                    <span style={S(`display:flex;align-items:center;gap:6px;color:${a($lg_47?.fg)};font-size:13px;font-weight:600`)}>
                                      <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                                      </svg>
                                      {"Yükle"}
                                    </span>
                                  </>
                                ) : null}
                                {"\n                  "}
                                <input type={"file"} accept={"image/*"} onChange={$lg_47?.onFile} style={S("display:none")} />
                                {"\n                "}
                              </label>
                              {"\n                \n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:10px;padding-top:12px")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Yazı tipleri"}
                          </span>
                          <span style={S("font-size:14px;line-height:1.45;color:#454745")}>
                            {"Değiştirmek için satıra bas."}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {"\n              "}
                          {L(v.st?.fontRows).map(($r_48, __k48) => (
                            <F key={__k48}>
                              {"\n                "}
                              <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_48?.open} style={S("display:flex;align-items:center;gap:16px;padding:14px 10px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                                {"\n                  "}
                                <span style={S(`width:56px;height:56px;border-radius:999px;background:#F6F7F4;color:#163300;display:grid;place-items:center;font-family:${a($r_48?.css)};font-size:26px;line-height:1;flex:none`)}>
                                  {"Aa"}
                                </span>
                                {"\n                  "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:13px;color:#454745")}>
                                    {c($r_48?.label)}
                                  </span>
                                  <span style={S(`font-family:${a($r_48?.css)};font-size:20px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`)}>
                                    {c($r_48?.sample)}
                                  </span>
                                </span>
                                {"\n                  "}
                                <span style={S("flex:none;font-size:15px;font-weight:700;color:#163300")}>
                                  {c($r_48?.name)}
                                </span>
                                <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                  <path d={"M9 6l6 6-6 6"}></path>
                                </svg>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;padding-top:12px")}>
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Vurgu rengi"}
                          </span>
                        </div>
                        <div style={S("display:flex;gap:8px")}>
                          {L(v.st?.accents).map(($a_49, __k49) => (
                            <F key={__k49}>
                              <button onClick={$a_49?.pick} style={S(`width:36px;height:36px;border-radius:999px;border:3px solid ${a($a_49?.ring)};background:${a($a_49?.c)};cursor:pointer;box-shadow:inset 0 0 0 3px #fff`)}></button>
                            </F>
                          ))}
                        </div>
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.isRegion) ? (
                    <>
                      {"\n          "}
                      <Dc ad="AdminGuard" view={"locale"} db={v.db} api={v.api} />
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.isSocial) ? (
                    <>
                      {"\n          "}
                      <span style={S("font-size:14px;color:#454745")}>
                        <b style={S("color:#0E0F0C")}>
                          {c(v.st?.socialN)}
                        </b>
                        {" hesap bağlı."}
                      </span>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px 16px")}>
                        {"\n            "}
                        {L(v.st?.social).map(($r_50, __k50) => (
                          <F key={__k50}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:6px;min-width:0")}>
                              {"\n                "}
                              <label className={cx("so-f")} style={S(`display:flex;align-items:center;gap:14px;height:72px;padding:0 16px;border-radius:18px;border:1px solid ${a($r_50?.bd)};background:#fff;cursor:text;transition:border-color .2s,box-shadow .2s`)}>
                                {"\n                  "}
                                <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_50?.ib)};color:${a($r_50?.ic)};display:grid;place-items:center;flex:none;transition:background .25s,color .25s`)}>
                                  <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$r_50?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                  "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:12px;font-weight:600;color:#454745")}>
                                    {c($r_50?.label)}
                                  </span>
                                  <input value={a($r_50?.value)} onChange={$r_50?.onChange} placeholder={$r_50?.ph} aria-label={$r_50?.label} autoComplete={"off"} spellCheck={"false"} style={S("width:100%;min-width:0;border:none;outline:none;padding:0;background:transparent;font-size:16px;font-family:inherit;color:#0E0F0C")} />
                                </span>
                                {"\n                  "}
                                {ok($r_50?.ok) ? (
                                  <>
                                    <span title={"Bağlı"} style={S("width:26px;height:26px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                                      <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                      </svg>
                                    </span>
                                  </>
                                ) : null}
                                {"\n                "}
                              </label>
                              {"\n                "}
                              {ok($r_50?.bad) ? (
                                <>
                                  <span style={S("font-size:13px;color:#A8200D;padding:0 4px")}>
                                    {"Adres geçerli görünmüyor. Örnek: "}
                                    {c($r_50?.ph)}
                                  </span>
                                </>
                              ) : null}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.isMember) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;padding-top:12px")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Üyelik"}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px")}>
                          {"\n              "}
                          {L(v.st?.mb?.masters).map(($t_51, __k51) => (
                            <F key={__k51}>
                              {"\n                "}
                              <div onClick={$t_51?.toggle} style={S(`display:flex;flex-direction:column;gap:20px;padding:20px;border-radius:24px;background:${a($t_51?.bg)};cursor:${a($t_51?.cur)};opacity:${a($t_51?.op)};transition:background .25s,opacity .2s`)}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                                  <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                    <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={$t_51?.icon}></path>
                                    </svg>
                                  </span>
                                  <button type={"button"} role={"switch"} aria-checked={$t_51?.on} aria-label={$t_51?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_51?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                    <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_51?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                  </button>
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;flex-direction:column;gap:3px")}>
                                  <span style={S("font-size:17px;font-weight:600")}>
                                    {c($t_51?.label)}
                                  </span>
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {"\n              "}
                          {L(v.st?.mb?.acct).map(($t_52, __k52) => (
                            <F key={__k52}>
                              {"\n                "}
                              <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_52?.toggle} style={S(`display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;cursor:${a($t_52?.cur)};opacity:${a($t_52?.op)};transition:background .2s,opacity .2s`)}>
                                {"\n                  "}
                                <span style={S("width:44px;height:44px;border-radius:999px;background:#F6F7F4;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$t_52?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                  "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600")}>
                                    {c($t_52?.label)}
                                  </span>
                                </span>
                                {"\n                  "}
                                <button type={"button"} role={"switch"} aria-checked={$t_52?.on} aria-label={$t_52?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_52?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                  <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_52?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                </button>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;padding-top:12px")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Giriş yöntemleri"}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px")}>
                          {"\n              "}
                          {L(v.st?.mb?.methods).map(($t_53, __k53) => (
                            <F key={__k53}>
                              {"\n                "}
                              <div onClick={$t_53?.toggle} style={S(`display:flex;flex-direction:column;gap:20px;padding:20px;border-radius:24px;background:${a($t_53?.bg)};cursor:${a($t_53?.cur)};opacity:${a($t_53?.op)};transition:background .25s,opacity .2s`)}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                                  <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                    {ok($t_53?.hasImg) ? (
                                      <>
                                        <img src={$t_53?.img} alt={""} style={S("width:22px;height:22px;object-fit:contain;display:block")} />
                                      </>
                                    ) : null}
                                    {ok($t_53?.noImg) ? (
                                      <>
                                        <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                          <path d={$t_53?.icon}></path>
                                        </svg>
                                      </>
                                    ) : null}
                                  </span>
                                  <button type={"button"} role={"switch"} aria-checked={$t_53?.on} aria-label={$t_53?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_53?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                    <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_53?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                  </button>
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;flex-direction:column;gap:3px")}>
                                  <span style={S("font-size:17px;font-weight:600")}>
                                    {c($t_53?.label)}
                                  </span>
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;padding-top:12px")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Yorumlar"}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px")}>
                          {"\n              "}
                          {L(v.st?.mb?.comMaster).map(($t_54, __k54) => (
                            <F key={__k54}>
                              {"\n                "}
                              <div onClick={$t_54?.toggle} style={S(`display:flex;flex-direction:column;gap:20px;padding:20px;border-radius:24px;background:${a($t_54?.bg)};cursor:${a($t_54?.cur)};opacity:${a($t_54?.op)};transition:background .25s,opacity .2s`)}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                                  <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                    <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={$t_54?.icon}></path>
                                    </svg>
                                  </span>
                                  <button type={"button"} role={"switch"} aria-checked={$t_54?.on} aria-label={$t_54?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_54?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                    <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_54?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                  </button>
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;flex-direction:column;gap:3px")}>
                                  <span style={S("font-size:17px;font-weight:600")}>
                                    {c($t_54?.label)}
                                  </span>
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {"\n              "}
                          {L(v.st?.mb?.comRows).map(($t_55, __k55) => (
                            <F key={__k55}>
                              {"\n                "}
                              <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_55?.toggle} style={S(`display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;cursor:${a($t_55?.cur)};opacity:${a($t_55?.op)};transition:background .2s,opacity .2s`)}>
                                {"\n                  "}
                                <span style={S("width:44px;height:44px;border-radius:999px;background:#F6F7F4;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$t_55?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                  "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600")}>
                                    {c($t_55?.label)}
                                  </span>
                                </span>
                                {"\n                  "}
                                <button type={"button"} role={"switch"} aria-checked={$t_55?.on} aria-label={$t_55?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_55?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                  <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_55?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                </button>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;padding-top:12px")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                            {"Haber etkileşimi"}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px")}>
                          {"\n              "}
                          {L(v.st?.mb?.tiles).map(($t_56, __k56) => (
                            <F key={__k56}>
                              {"\n                "}
                              <div onClick={$t_56?.toggle} style={S(`display:flex;flex-direction:column;gap:20px;padding:20px;border-radius:24px;background:${a($t_56?.bg)};cursor:${a($t_56?.cur)};opacity:${a($t_56?.op)};transition:background .25s,opacity .2s`)}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                                  <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                    <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={$t_56?.icon}></path>
                                    </svg>
                                  </span>
                                  <button type={"button"} role={"switch"} aria-checked={$t_56?.on} aria-label={$t_56?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_56?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                    <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_56?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                  </button>
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;flex-direction:column;gap:3px")}>
                                  <span style={S("font-size:17px;font-weight:600")}>
                                    {c($t_56?.label)}
                                  </span>
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {"\n              "}
                          {L(v.st?.mb?.gate).map(($t_57, __k57) => (
                            <F key={__k57}>
                              {"\n                "}
                              <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_57?.toggle} style={S(`display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;cursor:${a($t_57?.cur)};opacity:${a($t_57?.op)};transition:background .2s,opacity .2s`)}>
                                {"\n                  "}
                                <span style={S("width:44px;height:44px;border-radius:999px;background:#F6F7F4;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$t_57?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                  "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600")}>
                                    {c($t_57?.label)}
                                  </span>
                                </span>
                                {"\n                  "}
                                <button type={"button"} role={"switch"} aria-checked={$t_57?.on} aria-label={$t_57?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_57?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                  <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_57?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                </button>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.isMail) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA;align-self:flex-start;flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none")}>
                        {L(v.st?.ml?.subs).map(($o_58, __k58) => (
                          <F key={__k58}>
                            <button onClick={$o_58?.pick} style={S(`flex:none;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($o_58?.bg)};color:${a($o_58?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                              {c($o_58?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                      {"\n          "}
                      {ok(v.st?.ml?.sub_conn) ? (
                        <>
                          {/* 30x: ilk sekme tipli (sunucu kartı, gönderim özeti, ana ayarlar, deneme postası) */}
                          <Dc ad="EpostaGenel" db={v.db} api={v.api} />
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.st?.ml?.sub_digest) ? (
                        <>
                          {"\n          "}
                          <div className={cx("dg-grid")} style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:28px;align-items:start")}>
                            {"\n            "}
                            <div style={S("display:flex;flex-direction:column;gap:22px;min-width:0")}>
                              {"\n              "}
                              <div style={S("display:flex;flex-direction:column;gap:4px")}>
                                <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                                  {"Günlük özet"}
                                </span>
                              </div>
                              {"\n              "}
                              <div style={S(`display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:24px;background:${a(v.st?.ml?.dg?.cardBg)};transition:background .25s`)}>
                                <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                  <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6"}></path>
                                  </svg>
                                </span>
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600")}>
                                    {"Günlük özeti gönder"}
                                  </span>
                                  <span style={S("font-size:14px;color:#454745")}>
                                    {c(v.st?.ml?.dg?.next)}
                                  </span>
                                </span>
                                <button type={"button"} role={"switch"} aria-checked={v.st?.ml?.dg?.on} aria-label={"Günlük özeti gönder"} onClick={v.st?.ml?.dg?.toggle} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a(v.st?.ml?.dg?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                  <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.st?.ml?.dg?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                </button>
                              </div>
                              {"\n              "}
                              {ok(v.st?.ml?.dg?.on) ? (
                                <>
                                  {"\n              "}
                                  <div style={S("display:flex;gap:16px;flex-wrap:wrap")}>
                                    {"\n                "}
                                    <label style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                                      <span style={S("font-size:14px;font-weight:600")}>
                                        {"Gönderim saati"}
                                      </span>
                                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={"time"} value={a(v.st?.ml?.dg?.time)} onChange={v.st?.ml?.dg?.onTime} style={S("height:52px;width:150px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:17px;font-weight:600;outline:none;font-family:inherit")} />
                                    </label>
                                    {"\n                "}
                                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                      <span style={S("font-size:14px;font-weight:600")}>
                                        {"Günler"}
                                      </span>
                                      <div style={S("display:flex;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px;height:52px;align-items:center")}>
                                        {L(v.st?.ml?.dg?.days).map(($o_62, __k62) => (
                                          <F key={__k62}>
                                            <button onClick={$o_62?.pick} style={S(`height:44px;padding:0 18px;border-radius:999px;border:none;background:${a($o_62?.bg)};color:${a($o_62?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                              {c($o_62?.label)}
                                            </button>
                                          </F>
                                        ))}
                                      </div>
                                    </div>
                                    {"\n              "}
                                  </div>
                                  {"\n              "}
                                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                    {"\n                "}
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Alıcılar"}
                                    </span>
                                    {"\n                "}
                                    <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                                      {L(v.st?.ml?.dg?.to).map(($r_63, __k63) => (
                                        <F key={__k63}>
                                          <span style={S("height:40px;padding:0 6px 0 6px;border-radius:999px;background:#F6F7F4;display:inline-flex;align-items:center;gap:8px;max-width:100%")}>
                                            <span style={S("width:28px;height:28px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                                              {c($r_63?.l)}
                                            </span>
                                            <span style={S("font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                                              {c($r_63?.addr)}
                                            </span>
                                            <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$r_63?.rm} aria-label={$r_63?.aria} style={S("width:28px;height:28px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer;flex:none")}>
                                              <svg width={"12"} height={"12"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.8"} strokeLinecap={"round"}>
                                                <path d={"M6 6l12 12M18 6 6 18"}></path>
                                              </svg>
                                            </button>
                                          </span>
                                        </F>
                                      ))}
                                    </div>
                                    {"\n                "}
                                    <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={"email"} value={a(v.st?.ml?.dg?.input)} onChange={v.st?.ml?.dg?.onInput} onKeyDown={v.st?.ml?.dg?.onKey} placeholder={"E-posta adresi"} aria-label={"Alıcı e-posta adresi"} style={S(`flex:1;min-width:min(100%,220px);height:52px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.st?.ml?.dg?.inBd)};font-size:16px;outline:none;font-family:inherit`)} />
                                      <button onClick={v.st?.ml?.dg?.add} style={S("height:52px;padding:0 22px;border-radius:999px;border:none;background:#163300;color:#9FE870;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                        {"Ekle"}
                                      </button>
                                    </div>
                                    {"\n                "}
                                    {ok(v.st?.ml?.dg?.hasErr) ? (
                                      <>
                                        <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#A8200D")}>
                                          {c(v.st?.ml?.dg?.err)}
                                        </span>
                                      </>
                                    ) : null}
                                    {"\n                "}
                                    <span style={S("font-size:13px;color:#6A6C6A")}>
                                      {"En fazla 10 alıcı."}
                                    </span>
                                    {"\n              "}
                                  </div>
                                  {"\n              "}
                                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                    {"\n                "}
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Raporda yer alsın"}
                                    </span>
                                    {"\n                "}
                                    <div style={S("display:flex;flex-direction:column;border-radius:20px;background:#F6F7F4;padding:4px 16px")}>
                                      {L(v.st?.ml?.dg?.parts).map(($t_64, __k64) => (
                                        <F key={__k64}>
                                          <div style={S(`display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid ${a($t_64?.bd)}`)}>
                                            <span style={S("flex:1;min-width:0;font-size:15px;font-weight:600")}>
                                              {c($t_64?.label)}
                                            </span>
                                            <button type={"button"} role={"switch"} aria-checked={$t_64?.on} aria-label={$t_64?.label} onClick={$t_64?.toggle} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_64?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                              <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_64?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                            </button>
                                          </div>
                                        </F>
                                      ))}
                                    </div>
                                    {"\n              "}
                                  </div>
                                  {"\n              "}
                                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.st?.ml?.dg?.test} style={S("align-self:flex-start;height:48px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                                    {"Şimdi deneme gönder"}
                                  </button>
                                  {"\n              "}
                                </>
                              ) : null}
                              {"\n            "}
                            </div>
                            {"\n            "}
                            <div style={S("display:flex;flex-direction:column;gap:10px;min-width:0")}>
                              {"\n              "}
                              <span style={S("font-size:14px;font-weight:600;color:#454745")}>
                                {"Önizleme"}
                              </span>
                              {"\n              "}
                              <div style={S(`border-radius:24px;border:1px solid #E8EAE5;overflow:hidden;background:#fff;opacity:${a(v.st?.ml?.dg?.pvO)};transition:opacity .25s`)}>
                                {"\n                "}
                                <div style={S("display:flex;align-items:center;gap:12px;padding:14px 18px;background:#F6F7F4")}>
                                  <span style={S("width:40px;height:40px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:15px;font-weight:800;flex:none")}>
                                    {c(v.st?.ml?.dg?.sl)}
                                  </span>
                                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                    <span style={S("font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                                      {c(v.st?.ml?.dg?.from)}
                                    </span>
                                    <span style={S("font-size:13px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                                      {c(v.st?.ml?.dg?.toLine)}
                                    </span>
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A;flex:none")}>
                                    {c(v.st?.ml?.dg?.time)}
                                  </span>
                                </div>
                                {"\n                "}
                                <div style={S("display:flex;flex-direction:column;gap:20px;padding:22px 20px 24px")}>
                                  {"\n                  "}
                                  <div style={S("display:flex;flex-direction:column;gap:4px")}>
                                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1.05")}>
                                      {"Günlük istatistik raporu"}
                                    </span>
                                    <span style={S("font-size:14px;color:#454745")}>
                                      {c(v.st?.ml?.dg?.stamp)}
                                    </span>
                                  </div>
                                  {"\n                  "}
                                  {L(v.st?.ml?.dg?.tileGroups).map(($g_65, __k65) => (
                                    <F key={__k65}>
                                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                        <span style={S("font-size:13px;font-weight:700;color:#454745")}>
                                          {c($g_65?.title)}
                                        </span>
                                        <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px")}>
                                          {L($g_65?.tiles).map(($t_66, __k66) => (
                                            <F key={__k66}>
                                              <div style={S(`padding:14px;border-radius:16px;background:${a($t_66?.bg)};display:flex;flex-direction:column;gap:2px;min-width:0`)}>
                                                <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1")}>
                                                  {c($t_66?.v)}
                                                </span>
                                                <span style={S("font-size:14px;font-weight:600")}>
                                                  {c($t_66?.k)}
                                                </span>
                                              </div>
                                            </F>
                                          ))}
                                        </div>
                                      </div>
                                    </F>
                                  ))}
                                  {"\n                  "}
                                  {L(v.st?.ml?.dg?.lists).map(($g_67, __k67) => (
                                    <F key={__k67}>
                                      <div style={S("display:flex;flex-direction:column;gap:4px")}>
                                        <span style={S("font-size:13px;font-weight:700;color:#454745;padding-bottom:4px")}>
                                          {c($g_67?.title)}
                                        </span>
                                        {L($g_67?.rows).map(($r_68, __k68) => (
                                          <F key={__k68}>
                                            <div style={S("display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid #F0F1EE")}>
                                              <span style={S("width:24px;height:24px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                                                {c($r_68?.n)}
                                              </span>
                                              <span style={S("flex:1;min-width:0;font-size:14px;line-height:1.35;font-weight:600;color:#163300;text-decoration:underline;text-decoration-color:#C9E9B4;text-underline-offset:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                                                {c($r_68?.t)}
                                              </span>
                                              <span style={S("font-size:14px;font-weight:700;flex:none")}>
                                                {c($r_68?.c)}
                                              </span>
                                            </div>
                                          </F>
                                        ))}
                                      </div>
                                    </F>
                                  ))}
                                  {"\n                  "}
                                  {ok(v.st?.ml?.dg?.nothing) ? (
                                    <>
                                      <span style={S("font-size:14px;color:#6A6C6A")}>
                                        {"Raporda gösterilecek bölüm seçilmedi."}
                                      </span>
                                    </>
                                  ) : null}
                                  {"\n                "}
                                </div>
                                {"\n              "}
                              </div>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.st?.ml?.sub_types) ? (
                        <>
                          {"\n          "}
                          <div style={S("display:flex;flex-direction:column;gap:16px")}>
                            <div style={S("display:flex;flex-direction:column;gap:4px")}>
                              <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                                {"Otomatik e-postalar"}
                              </span>
                              <span style={S("font-size:14px;line-height:1.45;color:#454745")}>
                                {c(v.st?.ml?.typeSum)}
                              </span>
                            </div>
                            {"\n            "}
                            <div style={S("display:flex;flex-direction:column")}>
                              {"\n              "}
                              {L(v.st?.ml?.types).map(($t_69, __k69) => (
                                <F key={__k69}>
                                  {"\n                "}
                                  <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px 16px;padding:16px 10px;border-radius:18px;flex-wrap:wrap;transition:background .2s")}>
                                    {"\n                  "}
                                    <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($t_69?.tint)};color:#163300;display:grid;place-items:center;flex:none;opacity:${a($t_69?.op)}`)}>
                                      <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={$t_69?.icon}></path>
                                      </svg>
                                    </span>
                                    {"\n                  "}
                                    <span style={S(`flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px;opacity:${a($t_69?.op)}`)}>
                                      <span style={S("font-size:16px;font-weight:600")}>
                                        {c($t_69?.name)}
                                      </span>
                                    </span>
                                    {"\n                  "}
                                    <span style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                                      {"\n                    "}
                                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$t_69?.edit} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                        {"Şablonu düzenle"}
                                      </button>
                                      {"\n                    "}
                                      {ok($t_69?.canOff) ? (
                                        <>
                                          <button type={"button"} role={"switch"} aria-checked={$t_69?.on} aria-label={$t_69?.name} onClick={$t_69?.toggle} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_69?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                            <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_69?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                          </button>
                                        </>
                                      ) : null}
                                      {"\n                    "}
                                      {ok($t_69?.required) ? (
                                        <>
                                          <span title={"Bu e-posta kapatılamaz"} style={S("width:48px;text-align:center;font-size:12px;font-weight:700;color:#6A6C6A")}>
                                            {"Zorunlu"}
                                          </span>
                                        </>
                                      ) : null}
                                      {"\n                  "}
                                    </span>
                                    {"\n                "}
                                  </div>
                                  {"\n              "}
                                </F>
                              ))}
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.st?.ml?.sub_rules) ? (
                        <>
                          {"\n          "}
                          <div style={S("display:flex;flex-direction:column;gap:16px")}>
                            <div style={S("display:flex;flex-direction:column;gap:4px")}>
                              <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                                {"Gönderim hızı"}
                              </span>
                            </div>
                            {"\n            "}
                            {L(v.st?.ml?.limits).map(($r_70, __k70) => (
                              <F key={__k70}>
                                <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                  <span style={S("display:flex;flex-direction:column;gap:2px")}>
                                    <span style={S("font-size:16px;font-weight:600")}>
                                      {c($r_70?.label)}
                                    </span>
                                  </span>
                                  <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                                    {L($r_70?.chips).map(($o_71, __k71) => (
                                      <F key={__k71}>
                                        <button onClick={$o_71?.pick} aria-pressed={$o_71?.on} style={S(`height:40px;padding:0 16px;border-radius:999px;border:1px solid ${a($o_71?.bd)};background:${a($o_71?.bg)};color:#0E0F0C;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                          {c($o_71?.label)}
                                        </button>
                                      </F>
                                    ))}
                                  </div>
                                </div>
                              </F>
                            ))}
                            {"\n          "}
                          </div>
                          {"\n          "}
                          <div style={S("display:flex;flex-direction:column;gap:16px")}>
                            <div style={S("display:flex;flex-direction:column;gap:4px")}>
                              <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1")}>
                                {"Liste sağlığı ve takip"}
                              </span>
                            </div>
                            {"\n            "}
                            <div style={S("display:flex;flex-direction:column")}>
                              {"\n              "}
                              {L(v.st?.ml?.rules).map(($t_72, __k72) => (
                                <F key={__k72}>
                                  <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;transition:background .2s")}>
                                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:16px;font-weight:600")}>
                                        {c($t_72?.label)}
                                      </span>
                                    </span>
                                    <button type={"button"} role={"switch"} aria-checked={$t_72?.on} aria-label={$t_72?.label} onClick={$t_72?.toggle} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_72?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                      <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_72?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                    </button>
                                  </div>
                                </F>
                              ))}
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </div>
                          {"\n          "}
                          <Dc ad="EpostaDns" db={v.db} api={v.api} />
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.st?.isPol) ? (
                    <>
                      {"\n          "}
                      {ok(v.st?.pol?.isList) ? (
                        <>
                          {"\n          "}
                          <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:12px")}>
                            {"\n            "}
                            {L(v.st?.pol?.list).map(($p_73, __k73) => (
                              <F key={__k73}>
                                {"\n              "}
                                <button className={cx(H("hover", "background:#EDF0EA;transform:translateY(-2px)"))} onClick={$p_73?.edit} style={S("display:flex;flex-direction:column;align-items:flex-start;gap:14px;min-height:148px;padding:20px;border-radius:24px;border:none;background:#F6F7F4;cursor:pointer;text-align:left;font-family:inherit;transition:background .2s,transform .15s")}>
                                  {"\n                "}
                                  <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center")}>
                                    <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"}></path>
                                    </svg>
                                  </span>
                                  {"\n                "}
                                  <span style={S("display:flex;flex-direction:column;gap:4px;margin-top:auto")}>
                                    <span style={S("font-size:17px;font-weight:600;color:#0E0F0C;line-height:1.25")}>
                                      {c($p_73?.title)}
                                    </span>
                                    <span style={S("display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#6A6C6A")}>
                                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a($p_73?.dot)}`)}></span>
                                      {c($p_73?.line)}
                                    </span>
                                  </span>
                                  {"\n              "}
                                </button>
                                {"\n            "}
                              </F>
                            ))}
                            {"\n            "}
                            <button className={cx(H("hover", "border-color:#163300"))} onClick={v.st?.pol?.add} style={S("min-height:148px;border-radius:24px;border:1.5px dashed #C9CCC5;background:#fff;font-family:inherit;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                              {"+ Politika ekle"}
                            </button>
                            {"\n          "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.pe?.open) ? (
                        <>
                          {"\n          "}
                          <div style={S(`display:flex;flex-direction:column;gap:20px;width:100%;max-width:1080px;padding-bottom:${a(v.pe?.padB)};animation:pageIn .3s ease both`)}>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.pe?.close} style={S("height:44px;padding:0 18px 0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M15 6l-6 6 6 6"}></path>
                                </svg>
                                {"Politikalar"}
                              </button>
                            </div>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:24px;border-radius:28px;background:#F6F7F4")}>
                              {"\n              "}
                              <span style={S("width:64px;height:64px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;flex:none")}>
                                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"}></path>
                                </svg>
                              </span>
                              {"\n              "}
                              <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px")}>
                                <span className={cx("pe-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1.02;overflow-wrap:anywhere")}>
                                  {c(v.pe?.heading)}
                                </span>
                                <span style={S("font-size:15px;color:#454745;overflow-wrap:anywhere")}>
                                  {c(v.pe?.meta)}
                                </span>
                              </div>
                              {"\n              "}
                              <span style={S(`height:32px;padding:0 14px;border-radius:999px;background:${a(v.pe?.stBg)};color:${a(v.pe?.stFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:8px;white-space:nowrap`)}>
                                <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.pe?.stFg)}`)}></span>
                                {c(v.pe?.stL)}
                              </span>
                              {"\n            "}
                            </div>
                            {"\n            "}
                            <div className={cx("pe-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                              {"\n              "}
                              {L(v.pe?.quick).map(($a_74, __k74) => (
                                <F key={__k74}>
                                  <button className={cx(H("active", "transform:scale(.96)"))} onClick={$a_74?.fn} style={S("flex:none;width:96px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 4px;border:none;background:transparent;cursor:pointer;font-family:inherit")}>
                                    <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_74?.bg)};color:${a($a_74?.fg)};display:grid;place-items:center`)}>
                                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={$a_74?.icon}></path>
                                      </svg>
                                    </span>
                                    <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;text-align:center;line-height:1.25")}>
                                      {c($a_74?.label)}
                                    </span>
                                  </button>
                                </F>
                              ))}
                              {"\n            "}
                            </div>
                            {"\n            "}
                            <div className={cx("pe-2")} style={S("display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start")}>
                              {"\n              "}
                              <div style={S("display:flex;flex-direction:column;gap:18px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                                {"\n                "}
                                <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                                  <span style={S("flex:1;font-size:18px;font-weight:700")}>
                                    {"Metin"}
                                  </span>
                                  <div style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:4px")}>
                                    {L(v.pe?.modes).map(($o_75, __k75) => (
                                      <F key={__k75}>
                                        <button onClick={$o_75?.pick} style={S(`height:36px;padding:0 16px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_75?.bg)};color:${a($o_75?.fg)};font-size:13px;font-weight:600;cursor:pointer;font-family:inherit`)}>
                                          {c($o_75?.label)}
                                        </button>
                                      </F>
                                    ))}
                                  </div>
                                </div>
                                {"\n                "}
                                {ok(v.pe?.isEditMode) ? (
                                  <>
                                    {"\n                  "}
                                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                      <span style={S("font-size:14px;font-weight:600")}>
                                        {"Başlık"}
                                      </span>
                                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pe?.d?.title)} onChange={v.pe?.onTitle} maxLength={"80"} placeholder={"Ör. Gizlilik politikası"} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.pe?.titleBd)};font-size:18px;font-weight:600;outline:none;min-width:0;font-family:inherit`)} />
                                      {ok(v.pe?.titleErr) ? (
                                        <>
                                          <span style={S("font-size:13px;color:#CB272F")}>
                                            {c(v.pe?.titleMsg)}
                                          </span>
                                        </>
                                      ) : null}
                                    </div>
                                    {"\n                  "}
                                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                      <span style={S("font-size:14px;font-weight:600")}>
                                        {"Bağlantı"}
                                      </span>
                                      <div style={S(`display:flex;align-items:center;height:52px;border-radius:12px;border:1px solid ${a(v.pe?.slugBd)};overflow:hidden;min-width:0`)}>
                                        <span className={cx("pe-hide-s")} style={S("padding:0 12px 0 16px;height:100%;display:flex;align-items:center;background:#F6F7F4;color:#6A6C6A;font-size:15px;white-space:nowrap")}>
                                          {c(v.pe?.domain)}
                                          {"/"}
                                        </span>
                                        <input value={a(v.pe?.d?.slug)} onChange={v.pe?.onSlug} placeholder={"gizlilik-politikasi"} style={S("flex:1;min-width:0;height:100%;padding:0 12px;border:none;outline:none;font-size:16px;font-family:inherit")} />
                                      </div>
                                      <span style={S(`font-size:13px;color:${a(v.pe?.slugC)}`)}>
                                        {c(v.pe?.slugMsg)}
                                      </span>
                                    </div>
                                    {"\n                  "}
                                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                      <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                                        <span style={S("font-size:14px;font-weight:600")}>
                                          {"Politika metni"}
                                        </span>
                                        <span style={S("font-size:13px;color:#6A6C6A")}>
                                          {c(v.pe?.stats)}
                                        </span>
                                      </div>
                                      <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pe?.d?.body)} onChange={v.pe?.onBody} rows={"18"} placeholder={"Metni buraya yaz ya da yapıştır. Boş satır yeni paragraf açar; “1. Başlık” gibi kısa satırlar ara başlık olur."} style={S(`padding:18px;border-radius:14px;border:1px solid ${a(v.pe?.bodyBd)};font-size:16px;line-height:1.7;outline:none;resize:vertical;font-family:inherit;min-width:0`)} />
                                      {ok(v.pe?.bodyErr) ? (
                                        <>
                                          <span style={S("font-size:13px;color:#CB272F")}>
                                            {"Yayın için en az 50 karakter."}
                                          </span>
                                        </>
                                      ) : null}
                                    </div>
                                    {"\n                  "}
                                    {ok(v.pe?.canTpl) ? (
                                      <>
                                        <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px;border-radius:16px;background:#E2F6D5")}>
                                          <button onClick={v.pe?.tpl} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit")}>
                                            {"İskelet ekle"}
                                          </button>
                                        </div>
                                      </>
                                    ) : null}
                                    {"\n                "}
                                  </>
                                ) : null}
                                {"\n                "}
                                {ok(v.pe?.isPreview) ? (
                                  <>
                                    {"\n                  "}
                                    <div style={S("border-radius:18px;background:#F6F7F4;padding:8px")}>
                                      <div style={S("background:#fff;border-radius:12px;padding:28px 24px;display:flex;flex-direction:column;gap:14px;max-width:640px;margin:0 auto;box-sizing:border-box")}>
                                        {"\n                    "}
                                        <span style={S("font-size:12px;color:#6A6C6A")}>
                                          {c(v.pe?.domain)}
                                          {"/"}
                                          {c(v.pe?.d?.slug)}
                                        </span>
                                        {"\n                    "}
                                        <span style={S("font-size:28px;font-weight:700;letter-spacing:-0.02em;line-height:1.15;overflow-wrap:anywhere")}>
                                          {c(v.pe?.heading)}
                                        </span>
                                        {"\n                    "}
                                        <span style={S("font-size:13px;color:#6A6C6A")}>
                                          {c(v.pe?.prevMeta)}
                                        </span>
                                        {"\n                    "}
                                        {L(v.pe?.paras).map(($p_76, __k76) => (
                                          <F key={__k76}>
                                            <span style={S(`font-size:${a($p_76?.fs)};font-weight:${a($p_76?.fw)};line-height:1.7;color:#0E0F0C;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:${a($p_76?.mt)}`)}>
                                              {c($p_76?.t)}
                                            </span>
                                          </F>
                                        ))}
                                        {"\n                    "}
                                        {ok(v.pe?.noBody) ? (
                                          <>
                                            <span style={S("font-size:15px;color:#6A6C6A")}>
                                              {"Henüz metin yok."}
                                            </span>
                                          </>
                                        ) : null}
                                        {"\n                  "}
                                      </div>
                                    </div>
                                    {"\n                "}
                                  </>
                                ) : null}
                                {"\n              "}
                              </div>
                              {"\n              "}
                              <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                                {"\n                "}
                                <div style={S("display:flex;flex-direction:column;gap:18px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff")}>
                                  {"\n                  "}
                                  <span style={S("font-size:18px;font-weight:700")}>
                                    {"Yayın"}
                                  </span>
                                  {"\n                  "}
                                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Durum"}
                                    </span>
                                    <div style={S("display:grid;grid-template-columns:1fr 1fr;border-radius:999px;background:#EDF0EA;padding:4px")}>
                                      {L(v.pe?.status).map(($i_77, __k77) => (
                                        <F key={__k77}>
                                          <button onClick={$i_77?.pick} style={S(`height:40px;border-radius:999px;border:none;background:${a($i_77?.bg)};color:${a($i_77?.fg)};font-size:14px;font-weight:600;cursor:pointer;font-family:inherit`)}>
                                            {c($i_77?.label)}
                                          </button>
                                        </F>
                                      ))}
                                    </div>
                                  </div>
                                  {"\n                  "}
                                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Nerede görünsün?"}
                                    </span>
                                    <div style={S("display:grid;grid-template-columns:repeat(3,1fr);border-radius:999px;background:#EDF0EA;padding:4px")}>
                                      {L(v.pe?.vis).map(($i_78, __k78) => (
                                        <F key={__k78}>
                                          <button onClick={$i_78?.pick} style={S(`height:40px;border-radius:999px;border:none;background:${a($i_78?.bg)};color:${a($i_78?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit`)}>
                                            {c($i_78?.label)}
                                          </button>
                                        </F>
                                      ))}
                                    </div>
                                  </div>
                                  {"\n                  "}
                                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {"Yürürlük tarihi"}
                                    </span>
                                    <input type={"date"} value={a(v.pe?.d?.effective)} onChange={v.pe?.onEff} style={S("height:52px;padding:0 14px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;outline:none;font-family:inherit;min-width:0;background:#fff")} />
                                  </div>
                                  {"\n                "}
                                </div>
                                {"\n                "}
                                <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                                  {"\n                  "}
                                  <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                                    {"Davranış"}
                                  </span>
                                  {"\n                  "}
                                  {L(v.pe?.toggles).map(($t_79, __k79) => (
                                    <F key={__k79}>
                                      <div style={S("display:flex;align-items:center;gap:12px;padding:12px 14px")}>
                                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                          <span style={S("font-size:15px;font-weight:600")}>
                                            {c($t_79?.label)}
                                          </span>
                                        </span>
                                        <button onClick={$t_79?.fn} role={"switch"} aria-checked={$t_79?.on} aria-label={$t_79?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_79?.track)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                                          <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_79?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                        </button>
                                      </div>
                                    </F>
                                  ))}
                                  {"\n                "}
                                </div>
                                {"\n                "}
                                <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                                  {"\n                  "}
                                  <span style={S("font-size:18px;font-weight:700;padding:14px 14px 4px")}>
                                    {"Sürümler"}
                                  </span>
                                  {"\n                  "}
                                  <span style={S("font-size:13px;line-height:1.45;color:#6A6C6A;padding:0 14px 8px")}>
                                    {c(v.pe?.verNote)}
                                  </span>
                                  {"\n                  "}
                                  {L(v.pe?.vers).map(($v_80, __k80) => (
                                    <F key={__k80}>
                                      <div style={S("display:flex;align-items:center;gap:12px;padding:10px 14px")}>
                                        <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($v_80?.bg)};color:#163300;display:grid;place-items:center;font-size:13px;font-weight:800;flex:none`)}>
                                          {c($v_80?.v)}
                                        </span>
                                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                          <span style={S("font-size:15px;font-weight:600")}>
                                            {c($v_80?.l)}
                                          </span>
                                          <span style={S("font-size:13px;color:#6A6C6A")}>
                                            {c($v_80?.s)}
                                          </span>
                                        </span>
                                      </div>
                                    </F>
                                  ))}
                                  {"\n                "}
                                </div>
                                {"\n              "}
                              </div>
                              {"\n            "}
                            </div>
                            {"\n            "}
                            {ok(v.pe?.isEdit) ? (
                              <>
                                <div style={S("display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:22px;border-radius:24px;background:#FBE6E7")}>
                                  <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:4px")}>
                                    <span style={S("font-size:18px;font-weight:700;color:#A11F26")}>
                                      {"Politikayı sil"}
                                    </span>
                                    <span style={S("font-size:14px;line-height:1.5;color:#5E1217")}>
                                      {c(v.pe?.delNote)}
                                    </span>
                                  </div>
                                  <button onClick={v.pe?.del} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#A11F26;color:#fff;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit")}>
                                    {"Politikayı sil"}
                                  </button>
                                </div>
                              </>
                            ) : null}
                            {"\n          "}
                          </div>
                          {"\n          "}
                          {ok(v.pe?.bar) ? (
                            <>
                              {"\n            "}
                              <div className={cx("pe-bar")} style={S("position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 22px;border-radius:999px;background:#163300;color:#fff;box-shadow:0 16px 48px rgba(14,15,12,.3);max-width:calc(100vw - 24px)")}>
                                {"\n              "}
                                <span className={cx("pe-hide-s")} style={S("font-size:14px;font-weight:600;white-space:nowrap")}>
                                  {c(v.pe?.barTxt)}
                                </span>
                                {"\n              "}
                                <button onClick={v.pe?.cancel} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit")}>
                                  {"Vazgeç"}
                                </button>
                                {"\n              "}
                                <button onClick={v.pe?.save} style={S("height:44px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit")}>
                                  {c(v.pe?.saveLabel)}
                                </button>
                                {"\n            "}
                              </div>
                              {"\n          "}
                            </>
                          ) : null}
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.st?.isAltyapi) ? (
                    <>
                      {L(v.st?.alt?.kartlar).map(($k_81, __k81) => (
                        <F key={__k81}>
                          <div style={S(`display:flex;flex-direction:column;gap:14px;padding:24px;border-radius:24px;background:${a($k_81?.bg)}`)}>
                            <div style={S("display:flex;align-items:center;gap:18px;flex-wrap:wrap")}>
                              <span style={S("width:56px;height:56px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                                <svg aria-hidden={"true"} width={"24"} height={"24"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$k_81?.icon}></path>
                                </svg>
                              </span>
                              <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px")}>
                                <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1.05")}>
                                  {c($k_81?.title)}
                                </span>
                                <span style={S("font-size:14px;line-height:1.45;color:#454745;overflow-wrap:anywhere")}>
                                  {c($k_81?.meta)}
                                </span>
                              </div>
                              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                                {L($k_81?.btns).map(($b_82, __k82) => (
                                  <F key={__k82}>
                                    <button onClick={$b_82?.fn} style={S(`height:48px;padding:0 22px;border-radius:999px;border:none;background:${a($b_82?.bg)};color:${a($b_82?.fg)};font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                      {c($b_82?.label)}
                                    </button>
                                  </F>
                                ))}
                              </div>
                            </div>
                            {ok($k_81?.hasRows) ? (
                              <>
                                <div style={S("display:flex;flex-direction:column;border-radius:18px;background:#fff;overflow:hidden")}>
                                  {L($k_81?.rows).map(($r_83, __k83) => (
                                    <F key={__k83}>
                                      <div style={S(`display:flex;align-items:center;gap:14px;padding:14px 16px;border-top:1px solid ${a($r_83?.ust)};flex-wrap:wrap`)}>
                                        <span style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                                          <span style={S("font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                                            {c($r_83?.label)}
                                          </span>
                                        </span>
                                        <span style={S(`font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px;background:${a($r_83?.tbg)};color:${a($r_83?.tfg)};white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis`)}>
                                          {c($r_83?.tag)}
                                        </span>
                                        {ok($r_83?.hasBtn) ? (
                                          <>
                                            <button onClick={$r_83?.fn} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($r_83?.bbg)};color:${a($r_83?.bfg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                              {c($r_83?.btn)}
                                            </button>
                                          </>
                                        ) : null}
                                      </div>
                                    </F>
                                  ))}
                                </div>
                              </>
                            ) : null}
                          </div>
                        </F>
                      ))}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.st?.isStorage) ? (
                    <>
                      {"\n          "}
                      <div style={S(`display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:24px;border-radius:24px;background:${a(v.st?.stor?.bg)}`)}>
                        {"\n            "}
                        <span style={S("width:56px;height:56px;border-radius:999px;background:#fff;display:grid;place-items:center;flex:none;overflow:hidden")}>
                          <img src={"/assets/logos/cf.png"} alt={""} style={S("width:36px;height:36px;object-fit:contain;display:block")} />
                        </span>
                        {"\n            "}
                        <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1.05")}>
                            {c(v.st?.stor?.title)}
                          </span>
                          <span style={S("font-size:14px;line-height:1.45;color:#454745")}>
                            {c(v.st?.stor?.meta)}
                          </span>
                        </div>
                        {"\n            "}
                        <button onClick={v.st?.stor?.open} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#163300;color:#9FE870;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {c(v.st?.stor?.btn)}
                        </button>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      {ok(v.st?.stor?.on) ? (
                        <>
                          {"\n          "}
                          <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px")}>
                            {L(v.st?.stor?.stats).map(($c_84, __k84) => (
                              <F key={__k84}>
                                <div style={S("padding:20px;border-radius:24px;background:#F6F7F4;display:flex;flex-direction:column;gap:16px;min-width:0")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {c($c_84?.k)}
                                  </span>
                                  <span style={S("display:flex;flex-direction:column;gap:6px")}>
                                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:.9;white-space:nowrap")}>
                                      {c($c_84?.v)}
                                    </span>
                                    <span style={S("font-size:13px;color:#454745")}>
                                      {c($c_84?.d)}
                                    </span>
                                  </span>
                                </div>
                              </F>
                            ))}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.st?.isMaint) ? (
                    <>
                      {"\n          "}
                      <div style={S(`display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:24px;border-radius:24px;background:${a(v.st?.mt?.bg)};transition:background .25s`)}>
                        {"\n            "}
                        <span style={S("width:56px;height:56px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"24"} height={"24"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={v.st?.mt?.icon}></path>
                          </svg>
                        </span>
                        {"\n            "}
                        <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1.05")}>
                            {c(v.st?.mt?.title)}
                          </span>
                          <span style={S("font-size:14px;line-height:1.45;color:#454745")}>
                            {c(v.st?.mt?.text)}
                          </span>
                        </div>
                        {"\n            "}
                        <button onClick={v.st?.mt?.toggle} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#163300;color:#9FE870;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {c(v.st?.mt?.btn)}
                        </button>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div className={cx("mt-grid")} style={S("display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:32px;align-items:start")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:22px;min-width:0")}>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Başlık"}
                            </span>
                            <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.st?.mt?.titleVal)} onChange={v.st?.mt?.onTitle} placeholder={"Kısa bir ara"} maxLength={"60"} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:16px;outline:none;font-family:inherit;min-width:0")} />
                          </div>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <div style={S("display:flex;justify-content:space-between;gap:12px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Ziyaretçi notu"}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c(v.st?.mt?.count)}
                              </span>
                            </div>
                            <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.st?.mt?.noteVal)} onChange={v.st?.mt?.onNote} rows={"3"} maxLength={"200"} placeholder={"Ziyaretçiye ne olduğunu kısaca anlat."} style={S(`padding:14px 16px;border-radius:12px;border:1px solid ${a(v.st?.mt?.noteBd)};font-size:16px;line-height:1.5;outline:none;resize:vertical;font-family:inherit`)} />
                            {ok(v.st?.mt?.noteEmpty) ? (
                              <>
                                <span style={S("font-size:13px;color:#A8200D")}>
                                  {"Not boşken bakım modu açılamaz."}
                                </span>
                              </>
                            ) : null}
                          </div>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:10px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Tahmini dönüş"}
                            </span>
                            <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                              {L(v.st?.mt?.etas).map(($o_85, __k85) => (
                                <F key={__k85}>
                                  <button onClick={$o_85?.pick} aria-pressed={$o_85?.on} style={S(`height:40px;padding:0 16px;border-radius:999px;border:1px solid ${a($o_85?.bd)};background:${a($o_85?.bg)};color:#0E0F0C;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s,border-color .2s`)}>
                                    {c($o_85?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                          </div>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column")}>
                            {"\n              "}
                            {L(v.st?.mt?.rows).map(($t_86, __k86) => (
                              <F key={__k86}>
                                {"\n                "}
                                <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_86?.toggle} style={S(`display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;cursor:${a($t_86?.cur)};opacity:${a($t_86?.op)};transition:background .2s,opacity .2s`)}>
                                  {"\n                  "}
                                  <span style={S("width:44px;height:44px;border-radius:999px;background:#F6F7F4;color:#163300;display:grid;place-items:center;flex:none")}>
                                    <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={$t_86?.icon}></path>
                                    </svg>
                                  </span>
                                  {"\n                  "}
                                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                    <span style={S("font-size:16px;font-weight:600")}>
                                      {c($t_86?.label)}
                                    </span>
                                  </span>
                                  {"\n                  "}
                                  <button type={"button"} role={"switch"} aria-checked={$t_86?.on} aria-label={$t_86?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_86?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                                    <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_86?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                  </button>
                                  {"\n                "}
                                </div>
                                {"\n              "}
                              </F>
                            ))}
                            {"\n            "}
                          </div>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                          {"\n              "}
                          <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Önizleme"}
                            </span>
                            <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                              {L(v.st?.mt?.views).map(($o_87, __k87) => (
                                <F key={__k87}>
                                  <button onClick={$o_87?.pick} aria-pressed={$o_87?.on} style={S(`height:32px;padding:0 14px;border-radius:999px;border:none;background:${a($o_87?.bg)};color:${a($o_87?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                    {c($o_87?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                          </div>
                          {"\n              "}
                          <div style={S("display:grid;place-items:center;padding:24px 16px;border-radius:24px;background:#F6F7F4")}>
                            {"\n                "}
                            <div style={S(`width:${a(v.st?.mt?.pw)};max-width:100%;border-radius:${a(v.st?.mt?.pr)};background:#fff;border:1px solid #E8EAE5;overflow:hidden;box-shadow:0 2px 24px rgba(14,15,12,.06);transition:width .35s ease,border-radius .35s ease`)}>
                              {"\n                  "}
                              <div style={S("display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #F0F1EE")}>
                                <span style={S("display:flex;gap:5px;flex:none")}>
                                  <span style={S("width:8px;height:8px;border-radius:999px;background:#E8EAE5")}></span>
                                  <span style={S("width:8px;height:8px;border-radius:999px;background:#E8EAE5")}></span>
                                  <span style={S("width:8px;height:8px;border-radius:999px;background:#E8EAE5")}></span>
                                </span>
                                <span style={S("flex:1;min-width:0;height:24px;border-radius:999px;background:#F6F7F4;font-size:12px;color:#6A6C6A;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden")}>
                                  {c(v.st?.mt?.domain)}
                                </span>
                              </div>
                              {"\n                  "}
                              <div style={S("min-height:340px;padding:36px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center")}>
                                {"\n                    "}
                                <span style={S("font-size:14px;font-weight:700;letter-spacing:-.01em")}>
                                  {c(v.st?.mt?.site)}
                                </span>
                                {"\n                    "}
                                <span style={S("width:60px;height:60px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;margin-top:6px")}>
                                  <svg aria-hidden={"true"} width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M14.5 4a5 5 0 0 0 5.5 5.5L11 18.5 6.5 14 15.5 5M7 15l-4 4 2 2 4-4"}></path>
                                  </svg>
                                </span>
                                {"\n                    "}
                                <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1.05;max-width:340px;overflow-wrap:anywhere")}>
                                  {c(v.st?.mt?.pTitle)}
                                </span>
                                {"\n                    "}
                                <span style={S("font-size:14px;line-height:1.5;color:#454745;max-width:340px;overflow-wrap:anywhere")}>
                                  {c(v.st?.mt?.pNote)}
                                </span>
                                {"\n                    "}
                                {ok(v.st?.mt?.hasEta) ? (
                                  <>
                                    <span style={S("padding:8px 14px;border-radius:999px;background:#F6F7F4;font-size:13px;font-weight:600")}>
                                      {c(v.st?.mt?.pEta)}
                                    </span>
                                  </>
                                ) : null}
                                {"\n                    "}
                                {ok(v.st?.mt?.showMail) ? (
                                  <>
                                    <span style={S("font-size:13px;color:#6A6C6A;overflow-wrap:anywhere")}>
                                      {"Bize ulaş: "}
                                      {c(v.st?.mt?.mail)}
                                    </span>
                                  </>
                                ) : null}
                                {"\n                  "}
                              </div>
                              {"\n                "}
                            </div>
                            {"\n              "}
                          </div>
                          {"\n              "}
                          <span style={S("font-size:13px;line-height:1.45;color:#6A6C6A")}>
                            {c(v.st?.mt?.foot)}
                          </span>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.sec?.hasToggles) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column")}>
                        {"\n            "}
                        {L(v.st?.sec?.toggles).map(($t_88, __k88) => (
                          <F key={__k88}>
                            {"\n              "}
                            <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_88?.toggle} style={S("display:flex;align-items:center;gap:16px;padding:16px 10px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                              {"\n                "}
                              <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:16px;font-weight:600")}>
                                  {c($t_88?.label)}
                                </span>
                              </div>
                              {"\n                "}
                              <div style={S(`width:48px;height:28px;border-radius:999px;background:${a($t_88?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                <div style={S(`width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_88?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                              </div>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n\n        "}
                  {ok(v.st?.sec?.hasActions) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                        {L(v.st?.sec?.actions).map(($a_89, __k89) => (
                          <F key={__k89}>
                            <button onClick={$a_89?.fn} style={S(`height:44px;padding:0 18px;border-radius:999px;border:none;background:${a($a_89?.bg)};color:${a($a_89?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                              {c($a_89?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {ok(v.st?.ekKart) ? (
                    <>
                      <Dc ad="AltyapiKartlari" grup={v.st?.ekGrup} db={v.db} api={v.api} />
                    </>
                  ) : null}
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n  "}
            {ok(v.me?.open) ? (
              <>
                {"\n    "}
                <div data-flow={"1"} onClick={v.me?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.me?.stop} style={S("width:100%;max-width:720px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:24px;display:flex;flex-direction:column;gap:14px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .3s ease both")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px")}>
                      <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                          {c(v.me?.name)}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c(v.me?.from)}
                        </span>
                      </div>
                      <button onClick={v.me?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:6px")}>
                      <span style={S("font-size:13px;font-weight:600")}>
                        {"Konu"}
                      </span>
                      <input value={a(v.me?.subject)} onChange={v.me?.onSubject} style={S("height:50px;padding:0 14px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;outline:none")} />
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:6px")}>
                      <span style={S("font-size:13px;font-weight:600")}>
                        {"İçerik"}
                      </span>
                      <textarea value={a(v.me?.body)} onChange={v.me?.onBody} rows={"9"} style={S("padding:14px;border-radius:12px;border:1px solid #C9CCC5;font-size:14px;line-height:1.6;outline:none;resize:vertical;font-family:inherit")} />
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:6px;flex-wrap:wrap;align-items:center")}>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {"Değişkenler:"}
                      </span>
                      {L(v.me?.vars).map(($v_90, __k90) => (
                        <F key={__k90}>
                          <button onClick={$v_90?.add} style={S("height:28px;padding:0 10px;border-radius:999px;border:none;background:#E2F6D5;color:#163300;font-size:12px;font-weight:600;cursor:pointer;font-family:ui-monospace,Menlo,monospace")}>
                            {c($v_90?.t)}
                          </button>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                      <button onClick={v.me?.test} style={S("height:48px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Bana deneme gönder"}
                      </button>
                      <div style={S("flex:1")}></div>
                      <button onClick={v.me?.close} style={S("height:48px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Vazgeç"}
                      </button>
                      <button onClick={v.me?.save} style={S("height:48px;padding:0 24px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Kaydet"}
                      </button>
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.mobile) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px")}>
              {"\n    "}
              {L(v.mb?.ms?.kpis).map(($k_91, __k91) => (
                <F key={__k91}>
                  <div style={S(`padding:20px;border-radius:24px;background:${a($k_91?.bg)};display:flex;flex-direction:column;gap:6px;min-width:0`)}>
                    <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                      {c($k_91?.k)}
                    </span>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1;white-space:nowrap")}>
                      {c($k_91?.v)}
                    </span>
                    <span style={S(`font-size:13px;font-weight:600;color:${a($k_91?.sc)}`)}>
                      {c($k_91?.s)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px;align-items:stretch")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:22px;display:flex;flex-direction:column;gap:18px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                    {"Platform dağılımı"}
                  </span>
                  <span style={S("font-size:14px;color:#454745")}>
                    {c(v.mb?.pd?.sub)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;height:16px;border-radius:999px;overflow:hidden;background:#EDF0EA;gap:3px")}>
                  <div style={S(`flex:${a(v.mb?.pd?.ios)};background:#163300;border-radius:999px`)}></div>
                  <div style={S(`flex:${a(v.mb?.pd?.and)};background:#9FE870;border-radius:999px`)}></div>
                </div>
                {"\n      "}
                <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px")}>
                  {"\n        "}
                  {L(v.mb?.pd?.rows).map(($r_92, __k92) => (
                    <F key={__k92}>
                      <div style={S("display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:20px;background:#F6F7F4;min-width:0")}>
                        <div style={S("display:flex;align-items:center;gap:10px")}>
                          <span style={S("width:40px;height:40px;border-radius:12px;background:#fff;display:grid;place-items:center;flex:none")}>
                            <span style={S(`width:24px;height:24px;background-image:url(${a($r_92?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column")}>
                            <span style={S("font-size:15px;font-weight:700")}>
                              {c($r_92?.name)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($r_92?.store)}
                            </span>
                          </span>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($r_92?.dot)};flex:none`)}></span>
                        </div>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1")}>
                          {c($r_92?.pct)}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c($r_92?.n)}
                        </span>
                      </div>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n    "}
              </section>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:22px;display:flex;flex-direction:column;gap:14px;min-width:0")}>
                {"\n        "}
                <div style={S("display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap")}>
                  <div style={S("flex:1;min-width:140px;display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-size:14px;font-weight:600;color:#454745")}>
                      {"Günlük aktif kullanıcı · bu hafta ortalaması"}
                    </span>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1")}>
                      {c(v.mb?.ch?.big)}
                    </span>
                  </div>
                  <span style={S(`height:30px;padding:0 12px;border-radius:999px;background:${a(v.mb?.ch?.tBg)};color:${a(v.mb?.ch?.tFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                    {c(v.mb?.ch?.trend)}
                  </span>
                </div>
                {"\n        "}
                <div style={S("position:relative;flex:1;min-height:120px")}>
                  <svg viewBox={"0 0 300 100"} preserveAspectRatio={"none"} style={S("position:absolute;inset:0;width:100%;height:100%;overflow:visible")}>
                    <path d={v.mb?.ch?.area} fill={"#E2F6D5"}></path>
                    <path d={v.mb?.ch?.line} fill={"none"} stroke={"#163300"} strokeWidth={"2.5"} strokeLinecap={"round"} strokeLinejoin={"round"} vectorEffect={"non-scaling-stroke"}></path>
                  </svg>
                  <span style={S(`position:absolute;right:-5px;top:${a(v.mb?.ch?.dotY)};width:12px;height:12px;margin-top:-6px;border-radius:999px;background:#163300;box-shadow:0 0 0 4px #9FE870`)}></span>
                </div>
                {"\n        "}
                <div style={S("display:flex;justify-content:space-between;font-size:12px;color:#6A6C6A")}>
                  {L(v.mb?.ch?.days).map(($x_93, __k93) => (
                    <F key={__k93}>
                      <span>
                        {c($x_93?.l)}
                      </span>
                    </F>
                  ))}
                </div>
                {"\n      "}
              </section>
              {"\n  "}
            </div>
            {"\n  "}
            <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1;margin-top:12px")}>
              {"Uygulama içi ekranlar"}
            </span>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px;align-items:start")}>
              {"\n  "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:20px;display:flex;flex-direction:column;gap:22px;min-width:0")}>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px 16px;border-radius:20px;background:#F6F7F4;order:-1")}>
                  <span style={S("min-height:44px;display:flex;align-items:center;font-size:13px;font-weight:600;color:#6A6C6A;text-align:center")}>
                    {c(v.mb?.am?.pvLabel)}
                  </span>
                  <div style={S(`opacity:${a(v.mb?.am?.pvO)};transition:opacity .3s`)}>
                    <div style={S("zoom:.78;width:250px;height:500px;border-radius:40px;background:#0E0F0C;padding:9px;box-sizing:border-box;flex:none;box-shadow:0 20px 48px rgba(14,15,12,.18)")}>
                      <div style={S("position:relative;width:100%;height:100%;border-radius:32px;overflow:hidden;background:#fff;display:flex;flex-direction:column")}>
                        <div style={S("position:absolute;top:8px;left:50%;transform:translateX(-50%);width:76px;height:22px;border-radius:999px;background:#0E0F0C;z-index:3")}></div>
                        <div style={S("flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px 20px;text-align:center;background:#F6F7F4")}>
                          <span style={S("width:72px;height:72px;border-radius:999px;background:#FFF1D1;color:#6B4E00;display:grid;place-items:center")}>
                            <svg width={"30"} height={"30"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M14.7 6.3a4 4 0 0 0-5.400 5.400L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.700 2.700-2.300-.7-.7-2.300z"}></path>
                            </svg>
                          </span>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.05;color:#0E0F0C;overflow-wrap:anywhere")}>
                            {c(v.mb?.am?.title)}
                          </span>
                          {ok(v.mb?.am?.hasEta) ? (
                            <>
                              <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#fff;color:#163300;font-size:12px;font-weight:700;display:inline-flex;align-items:center")}>
                                {c(v.mb?.am?.etaTxt)}
                              </span>
                            </>
                          ) : null}
                          <span style={S("margin-top:8px;height:40px;padding:0 18px;border-radius:999px;background:#9FE870;color:#163300;font-size:13px;font-weight:700;display:inline-flex;align-items:center")}>
                            {"Siteden oku"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:18px;min-width:0")}>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:14px")}>
                    <span style={S("flex:1;font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                      {"Uygulama bakım modu"}
                    </span>
                    <button onClick={v.mb?.toggleAppMaint} role={"switch"} aria-checked={v.mb?.showMaint} aria-label={"Uygulama bakım modu"} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a(v.mb?.amTrack)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                      <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.mb?.amX)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                    </button>
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Başlık"}
                    </span>
                    <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.mb?.am?.titleV)} onChange={v.mb?.am?.onTitle} maxLength={"40"} placeholder={"Kısa bir ara"} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:15px;outline:none;font-family:inherit;min-width:0")} />
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Okura not"}
                    </span>
                    <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.mb?.d?.appMaintNote)} onChange={v.mb?.onAppMaintNote} rows={"2"} maxLength={"160"} placeholder={"Uygulamada bakım çalışması var. Birazdan tekrar deneyebilirsin."} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit;min-width:0")} />
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Tahmini dönüş"}
                    </span>
                    <div style={S("display:flex;flex-wrap:wrap;gap:8px")}>
                      {L(v.mb?.am?.etas).map(($c_94, __k94) => (
                        <F key={__k94}>
                          <button onClick={$c_94?.pick} style={S(`height:40px;padding:0 16px;border-radius:999px;border:1px solid ${a($c_94?.bd)};background:${a($c_94?.bg)};color:${a($c_94?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit`)}>
                            {c($c_94?.label)}
                          </button>
                        </F>
                      ))}
                    </div>
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </section>
              {"\n  "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:20px;display:flex;flex-direction:column;gap:22px;min-width:0")}>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px 16px;border-radius:20px;background:#F6F7F4;order:-1")}>
                  <div style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:4px")}>
                    {L(v.mb?.rl?.tabs).map(($o_95, __k95) => (
                      <F key={__k95}>
                        <button onClick={$o_95?.pick} style={S(`height:36px;padding:0 14px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_95?.bg)};color:${a($o_95?.fg)};font-size:13px;font-weight:600;cursor:pointer;font-family:inherit`)}>
                          {c($o_95?.label)}
                        </button>
                      </F>
                    ))}
                  </div>
                  <div style={S("zoom:.78;width:250px;height:500px;border-radius:40px;background:#0E0F0C;padding:9px;box-sizing:border-box;flex:none;box-shadow:0 20px 48px rgba(14,15,12,.18)")}>
                    <div style={S("position:relative;width:100%;height:100%;border-radius:32px;overflow:hidden;background:#fff;display:flex;flex-direction:column")}>
                      <div style={S("position:absolute;top:8px;left:50%;transform:translateX(-50%);width:76px;height:22px;border-radius:999px;background:#0E0F0C;z-index:3")}></div>
                      {ok(v.mb?.rl?.isUpd) ? (
                        <>
                          <div style={S("flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px 20px;text-align:center;background:#F6F7F4")}>
                            <span style={S("width:72px;height:72px;border-radius:20px;background:#163300;color:#9FE870;display:grid;place-items:center")}>
                              <svg width={"30"} height={"30"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M12 4v11M7 11l5 5 5-5M5 20h14"}></path>
                              </svg>
                            </span>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.05;color:#0E0F0C")}>
                              {"Güncelleme gerekli"}
                            </span>
                            <span style={S("font-size:13px;line-height:1.5;color:#454745")}>
                              {c(v.mb?.rl?.updTxt)}
                            </span>
                            <span style={S("margin-top:6px;height:42px;width:100%;border-radius:999px;background:#9FE870;color:#163300;font-size:14px;font-weight:700;display:grid;place-items:center")}>
                              {"Şimdi güncelle"}
                            </span>
                            <span style={S("font-size:11px;color:#6A6C6A")}>
                              {c(v.mb?.rl?.updFoot)}
                            </span>
                          </div>
                        </>
                      ) : null}
                      {"\n"}
                      {ok(v.mb?.rl?.isSplash) ? (
                        <>
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:8px;padding:44px 12px 12px;background:#fff")}>
                            <div style={S("height:10px;width:70px;border-radius:999px;background:#E2E7DD")}></div>
                            <div style={S("height:96px;border-radius:14px;background:#EDF0EA")}></div>
                            <div style={S("height:9px;width:90%;border-radius:999px;background:#EDF0EA")}></div>
                            <div style={S("height:9px;width:60%;border-radius:999px;background:#EDF0EA")}></div>
                            <div style={S("height:64px;border-radius:14px;background:#F6F7F4;margin-top:6px")}></div>
                            <div style={S("height:64px;border-radius:14px;background:#F6F7F4")}></div>
                          </div>
                          <div style={S("position:absolute;left:10px;right:10px;top:40px;z-index:2;display:flex;align-items:flex-start;gap:10px;padding:12px;border-radius:16px;background:#163300;color:#fff;box-shadow:0 10px 24px rgba(14,15,12,.25)")}>
                            <span style={S("width:28px;height:28px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center;flex:none")}>
                              <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6"}></path>
                              </svg>
                            </span>
                            <span style={S("flex:1;min-width:0;font-size:12.500px;line-height:1.4;font-weight:600;overflow-wrap:anywhere")}>
                              {c(v.mb?.rl?.splash)}
                            </span>
                            <span style={S("font-size:14px;opacity:.7")}>
                              {"×"}
                            </span>
                          </div>
                        </>
                      ) : null}
                      {"\n"}
                      {ok(v.mb?.rl?.isNotes) ? (
                        <>
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:8px;padding:44px 12px 12px;background:#fff")}>
                            <div style={S("height:10px;width:70px;border-radius:999px;background:#E2E7DD")}></div>
                            <div style={S("height:96px;border-radius:14px;background:#EDF0EA")}></div>
                            <div style={S("height:9px;width:90%;border-radius:999px;background:#EDF0EA")}></div>
                            <div style={S("height:9px;width:60%;border-radius:999px;background:#EDF0EA")}></div>
                            <div style={S("height:64px;border-radius:14px;background:#F6F7F4;margin-top:6px")}></div>
                            <div style={S("height:64px;border-radius:14px;background:#F6F7F4")}></div>
                          </div>
                          <div style={S("position:absolute;inset:0;background:rgba(14,15,12,.45);z-index:1")}></div>
                          <div style={S("position:absolute;left:0;right:0;bottom:0;z-index:2;background:#fff;border-radius:24px 24px 0 0;padding:18px 16px 16px;display:flex;flex-direction:column;gap:10px;max-height:78%;overflow:hidden")}>
                            <span style={S("align-self:center;width:36px;height:4px;border-radius:999px;background:#E2E7DD")}></span>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:22px;line-height:1;color:#0E0F0C")}>
                              {"Yenilikler"}
                            </span>
                            <span style={S("font-size:11px;color:#6A6C6A")}>
                              {c(v.mb?.rl?.ver)}
                            </span>
                            {L(v.mb?.rl?.notes).map(($n_96, __k96) => (
                              <F key={__k96}>
                                <div style={S("display:flex;gap:8px;align-items:flex-start")}>
                                  <span style={S("width:18px;height:18px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none;margin-top:1px")}>
                                    <svg width={"10"} height={"10"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M5 12l5 5 9-10"}></path>
                                    </svg>
                                  </span>
                                  <span style={S("flex:1;min-width:0;font-size:12.500px;line-height:1.4;color:#0E0F0C;overflow-wrap:anywhere")}>
                                    {c($n_96?.t)}
                                  </span>
                                </div>
                              </F>
                            ))}
                            <span style={S("margin-top:4px;height:40px;border-radius:999px;background:#9FE870;color:#163300;font-size:13px;font-weight:700;display:grid;place-items:center;flex:none")}>
                              {"Harika"}
                            </span>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                  {"\n      "}
                  <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                    {"Sürüm ve duyurular"}
                  </span>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;border-radius:20px;background:#F6F7F4;padding:6px 18px")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;min-height:60px")}>
                      <span style={S("flex:1;font-size:16px;font-weight:600")}>
                        {"Zorunlu güncelleme"}
                      </span>
                      <button onClick={v.mb?.rl?.toggleForce} role={"switch"} aria-checked={v.mb?.rl?.force} aria-label={"Zorunlu güncelleme"} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a(v.mb?.fTrack)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                        <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.mb?.fX)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;min-height:68px;border-top:1px solid #E8EAE5")}>
                      <span style={S("flex:1;font-size:16px;font-weight:600")}>
                        {"Minimum sürüm"}
                      </span>
                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.mb?.d?.minVersion)} onChange={v.mb?.rl?.onMin} onFocus={v.mb?.rl?.fUpd} placeholder={"3.2.0"} aria-label={"Minimum sürüm"} style={S(`width:120px;height:44px;padding:0 14px;border-radius:12px;border:1px solid ${a(v.mb?.rl?.minBd)};background:#fff;font-size:15px;outline:none;text-align:center;font-family:ui-monospace,Menlo,monospace`)} />
                    </div>
                    {"\n        "}
                    {ok(v.mb?.rl?.minErr) ? (
                      <>
                        <span style={S("font-size:13px;color:#CB272F;padding:0 0 12px")}>
                          {"Sürüm 3.2.0 biçiminde olmalı."}
                        </span>
                      </>
                    ) : null}
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Açılış duyurusu"}
                    </span>
                    <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.mb?.d?.splash)} onChange={v.mb?.rl?.onSplash} onFocus={v.mb?.rl?.fSplash} maxLength={"90"} placeholder={"Boşsa gösterilmez"} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:15px;outline:none;font-family:inherit;min-width:0")} />
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Sürüm notları"}
                    </span>
                    <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.mb?.d?.notes)} onChange={v.mb?.rl?.onNotes} onFocus={v.mb?.rl?.fNotes} rows={"4"} maxLength={"400"} placeholder={"Her satıra bir yenilik"} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.6;outline:none;resize:vertical;font-family:inherit;min-width:0")} />
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </section>
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px;align-items:stretch;min-width:0")}>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px 20px;border-radius:20px;background:#E2F6D5;min-width:0")}>
                {"\n      "}
                <div style={S("width:100%;max-width:360px;display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:22px;background:rgba(255,255,255,.92);box-shadow:0 12px 32px rgba(22,51,0,.14);box-sizing:border-box")}>
                  {"\n        "}
                  <span style={S(`width:40px;height:40px;border-radius:10px;background-color:#163300;background-image:url(${a(v.mb?.nt?.icon)});background-size:cover;background-position:center;color:#9FE870;display:grid;place-items:center;font-size:17px;font-weight:800;flex:none`)}>
                    {c(v.mb?.nt?.ini)}
                  </span>
                  {"\n        "}
                  <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                    <div style={S("display:flex;justify-content:space-between;gap:8px")}>
                      <span style={S("font-size:13px;font-weight:700;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c(v.mb?.siteName)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap")}>
                        {c(v.mb?.nt?.when)}
                      </span>
                    </div>
                    <span style={S("font-size:14px;font-weight:600;line-height:1.35;color:#0E0F0C;overflow-wrap:anywhere")}>
                      {c(v.mb?.nt?.lastTitle)}
                    </span>
                    <span style={S("font-size:13px;line-height:1.35;color:#454745")}>
                      {c(v.mb?.nt?.body)}
                    </span>
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("width:86%;max-width:320px;height:14px;border-radius:0 0 18px 18px;background:rgba(255,255,255,.55)")}></div>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;justify-content:center;gap:16px;padding:8px 6px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:6px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                    {"Bildirimler"}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                  <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.mb?.nt?.go} style={S("height:52px;padding:0 26px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap")}>
                    {"Bildirim gönder"}
                  </button>
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.mb?.nt?.go} style={S("height:52px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap")}>
                    {"Geçmiş"}
                  </button>
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </section>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:20px;min-width:0")}>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:6px")}>
                <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                  {"Mağaza bağlantıları"}
                </span>
              </div>
              {"\n    "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px")}>
                {"\n      "}
                {L(v.mb?.pr?.links).map(($l_97, __k97) => (
                  <F key={__k97}>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;padding:20px;border-radius:24px;background:#F6F7F4;min-width:0")}>
                      {"\n          "}
                      <div style={S("display:flex;align-items:center;gap:12px")}>
                        <img src={$l_97?.logo} alt={""} style={S("width:48px;height:48px;border-radius:12px;object-fit:contain;flex:none")} />
                        <span style={S("flex:1;min-width:0;font-size:18px;font-weight:700")}>
                          {c($l_97?.name)}
                        </span>
                        <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($l_97?.stBg)};color:${a($l_97?.stFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                          {c($l_97?.st)}
                        </span>
                      </div>
                      {"\n          "}
                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($l_97?.value)} onChange={$l_97?.onChange} placeholder={$l_97?.ph} aria-label={`${a($l_97?.name)} bağlantısı`} inputMode={"url"} style={S(`height:52px;padding:0 16px;border-radius:12px;border:1px solid ${a($l_97?.bd)};background:#fff;font-size:15px;outline:none;min-width:0;width:100%;box-sizing:border-box;font-family:inherit`)} />
                      {"\n          "}
                      {ok($l_97?.bad) ? (
                        <>
                          <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#A8200D;margin-top:-8px")}>
                            {c($l_97?.err)}
                          </span>
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n  "}
            </section>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:24px;display:flex;flex-direction:column;gap:24px;min-width:0")}>
              {"\n    "}
              <div style={S("display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap")}>
                <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:6px")}>
                  <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {"Web tanıtımı"}
                    </span>
                    <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a(v.mb?.pr?.stBg)};color:${a(v.mb?.pr?.stFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center`)}>
                      {c(v.mb?.pr?.st)}
                    </span>
                  </div>
                  <span style={S("font-size:15px;line-height:1.45;color:#454745")}>
                    {c(v.mb?.pr?.where)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:4px")}>
                  {L(v.mb?.pr?.tabs).map(($o_98, __k98) => (
                    <F key={__k98}>
                      <button onClick={$o_98?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($o_98?.bg)};color:${a($o_98?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit`)}>
                        {c($o_98?.label)}
                      </button>
                    </F>
                  ))}
                </div>
              </div>
              {"\n    "}
              <div style={S("border-radius:24px;background:#F6F7F4;padding:clamp(16px,3vw,36px);display:grid;place-items:center;min-width:0")}>
                {"\n      "}
                {ok(v.mb?.pr?.isSite) ? (
                  <>
                    {"\n        "}
                    <div style={S(`width:100%;max-width:880px;border-radius:28px;background:#163300;color:#fff;padding:clamp(20px,3vw,36px);display:flex;align-items:center;gap:28px;flex-wrap:wrap;justify-content:center;opacity:${a(v.mb?.pr?.siteO)};transition:opacity .25s;box-sizing:border-box;animation:pageIn .3s ease both`)}>
                      {"\n          "}
                      <div style={S("flex:1;min-width:min(100%,280px);display:flex;flex-direction:column;gap:16px;justify-content:flex-start")}>
                        {"\n            "}
                        <span style={S("font-size:13px;font-weight:700;color:#9FE870;letter-spacing:.02em")}>
                          {c(v.mb?.pr?.title)}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;align-items:center;gap:14px")}>
                          <span style={S(`width:64px;height:64px;border-radius:16px;background:${a(v.mb?.pr?.icBg)};color:${a(v.mb?.pr?.icFg)};display:grid;place-items:center;font-family:Wise,Inter,sans-serif;font-size:28px;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.18)`)}>
                            {ok(v.mb?.pr?.hasIcon) ? (
                              <>
                                <img src={v.mb?.pr?.icon} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                              </>
                            ) : null}
                            {ok(v.mb?.pr?.noIcon) ? (
                              <>
                                {c(v.mb?.pr?.ini)}
                              </>
                            ) : null}
                          </span>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(28px,4vw,48px);line-height:1;min-width:0;overflow-wrap:break-word")}>
                            {c(v.mb?.pr?.name)}
                          </span>
                        </div>
                        {"\n            \n            "}
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                          <span style={S("height:48px;padding:0 24px;border-radius:999px;background:#9FE870;color:#163300;font-size:15px;font-weight:700;display:inline-flex;align-items:center")}>
                            {"Şimdi indir"}
                          </span>
                          {ok(v.mb?.pr?.badgesOn) ? (
                            <>
                              <div style={S("display:flex;gap:8px;flex-wrap:wrap;justify-content:inherit")}>
                                {L(v.mb?.pr?.badges).map(($b_99, __k99) => (
                                  <F key={__k99}>
                                    <span style={S("height:40px;padding:0 14px 0 8px;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:8px;white-space:nowrap")}>
                                      <img src={$b_99?.logo} alt={""} style={S("width:24px;height:24px;border-radius:7px;object-fit:contain;background:#fff")} />
                                      {c($b_99?.name)}
                                    </span>
                                  </F>
                                ))}
                              </div>
                            </>
                          ) : null}
                        </div>
                        {"\n            "}
                        {ok(v.mb?.pr?.statsOn) ? (
                          <>
                            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;width:100%")}>
                              {L(v.mb?.pr?.stats).map(($t_100, __k100) => (
                                <F key={__k100}>
                                  <div style={S("display:flex;flex-direction:column;gap:2px;min-width:0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.08)")}>
                                    <span style={S("font-size:10px;font-weight:700;letter-spacing:.04em;color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                      {c($t_100?.k)}
                                    </span>
                                    <span style={S("font-size:18px;font-weight:800;color:#fff;line-height:1.1")}>
                                      {c($t_100?.v)}
                                    </span>
                                  </div>
                                </F>
                              ))}
                            </div>
                          </>
                        ) : null}
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("width:190px;height:380px;border-radius:32px;background:#0E0F0C;padding:6px;flex:none;box-shadow:0 20px 50px rgba(0,0,0,.35)")}>
                        <div style={S("width:100%;height:100%;border-radius:26px;overflow:hidden;background:linear-gradient(160deg,#9FE870,#E2F6D5);display:grid;place-items:center;position:relative")}>
                          {ok(v.mb?.pr?.hasShot) ? (
                            <>
                              <img src={v.mb?.pr?.shot} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover")} />
                            </>
                          ) : null}
                          {ok(v.mb?.pr?.noShot) ? (
                            <>
                              <div style={S("display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px;text-align:center")}>
                                <span style={S(`width:64px;height:64px;border-radius:16px;background:${a(v.mb?.pr?.icBg)};color:${a(v.mb?.pr?.icFg)};display:grid;place-items:center;font-family:Wise,Inter,sans-serif;font-size:28px;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.18)`)}>
                                  {ok(v.mb?.pr?.hasIcon) ? (
                                    <>
                                      <img src={v.mb?.pr?.icon} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                                    </>
                                  ) : null}
                                  {ok(v.mb?.pr?.noIcon) ? (
                                    <>
                                      {c(v.mb?.pr?.ini)}
                                    </>
                                  ) : null}
                                </span>
                                <span style={S("font-size:12px;font-weight:600;color:#163300")}>
                                  {"Ekran görüntüsü ekleyince burada görünür"}
                                </span>
                              </div>
                            </>
                          ) : null}
                        </div>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.mb?.pr?.isReels) ? (
                  <>
                    {"\n        "}
                    <div style={S(`width:320px;max-width:100%;aspect-ratio:9 / 16;border-radius:40px;background:#0E0F0C;padding:8px;box-sizing:border-box;box-shadow:0 24px 60px rgba(14,15,12,.25);opacity:${a(v.mb?.pr?.reelsO)};transition:opacity .25s;animation:pageIn .3s ease both`)}>
                      {"\n          "}
                      <div style={S("position:relative;width:100%;height:100%;border-radius:32px;overflow:hidden;background:linear-gradient(170deg,#163300,#0E0F0C);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:14px;padding:24px 18px;box-sizing:border-box;text-align:center")}>
                        {"\n            "}
                        {ok(v.mb?.pr?.hasArt) ? (
                          <>
                            <img src={v.mb?.pr?.art} alt={""} style={S("position:absolute;inset:0;width:100%;height:62%;object-fit:contain;object-position:center top;padding-top:28px;box-sizing:border-box")} />
                          </>
                        ) : null}
                        {"\n            "}
                        <span style={S("position:absolute;left:16px;top:16px;height:26px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.16);font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                          {"Tanıtım"}
                        </span>
                        {"\n            "}
                        <div style={S("position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;justify-content:center")}>
                          {"\n              "}
                          <span style={S(`width:72px;height:72px;border-radius:18px;background:${a(v.mb?.pr?.icBg)};color:${a(v.mb?.pr?.icFg)};display:grid;place-items:center;font-family:Wise,Inter,sans-serif;font-size:32px;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.18)`)}>
                            {ok(v.mb?.pr?.hasIcon) ? (
                              <>
                                <img src={v.mb?.pr?.icon} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                              </>
                            ) : null}
                            {ok(v.mb?.pr?.noIcon) ? (
                              <>
                                {c(v.mb?.pr?.ini)}
                              </>
                            ) : null}
                          </span>
                          {"\n              "}
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                            {c(v.mb?.pr?.name)}
                          </span>
                          {"\n              \n              "}
                          {ok(v.mb?.pr?.statsOn) ? (
                            <>
                              <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%")}>
                                {L(v.mb?.pr?.stats).map(($t_101, __k101) => (
                                  <F key={__k101}>
                                    <div style={S("display:flex;flex-direction:column;gap:2px;min-width:0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.1)")}>
                                      <span style={S("font-size:10px;font-weight:700;letter-spacing:.04em;color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                        {c($t_101?.k)}
                                      </span>
                                      <span style={S("font-size:18px;font-weight:800;color:#fff;line-height:1.1")}>
                                        {c($t_101?.v)}
                                      </span>
                                    </div>
                                  </F>
                                ))}
                              </div>
                            </>
                          ) : null}
                          {"\n              "}
                          <span style={S("height:48px;width:100%;border-radius:999px;background:#9FE870;color:#163300;font-size:15px;font-weight:700;display:grid;place-items:center")}>
                            {"Şimdi indir"}
                          </span>
                          {"\n              "}
                          {ok(v.mb?.pr?.badgesOn) ? (
                            <>
                              <div style={S("display:flex;gap:8px;flex-wrap:wrap;justify-content:inherit")}>
                                {L(v.mb?.pr?.badges).map(($b_102, __k102) => (
                                  <F key={__k102}>
                                    <span style={S("height:40px;padding:0 14px 0 8px;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:8px;white-space:nowrap")}>
                                      <img src={$b_102?.logo} alt={""} style={S("width:24px;height:24px;border-radius:7px;object-fit:contain;background:#fff")} />
                                      {c($b_102?.name)}
                                    </span>
                                  </F>
                                ))}
                              </div>
                            </>
                          ) : null}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:28px;align-items:start")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:10px;min-width:0")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Nerede ve nasıl görünsün"}
                  </span>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;border-radius:20px;background:#F6F7F4;padding:4px 16px")}>
                    {L(v.mb?.pr?.toggles).map(($t_103, __k103) => (
                      <F key={__k103}>
                        <div style={S(`display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid ${a($t_103?.bd)}`)}>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {c($t_103?.label)}
                            </span>
                          </span>
                          <button type={"button"} role={"switch"} aria-checked={$t_103?.on} aria-label={$t_103?.label} onClick={$t_103?.toggle} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_103?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_103?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                        </div>
                      </F>
                    ))}
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:22px;min-width:0")}>
                  {"\n        "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:16px")}>
                    {L(v.mb?.pr?.fields).map(($f_104, __k104) => (
                      <F key={__k104}>
                        <label style={S(`display:flex;flex-direction:column;gap:8px;min-width:0;grid-column:${a($f_104?.col)}`)}>
                          <span style={S("display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:600")}>
                            <span>
                              {c($f_104?.label)}
                            </span>
                            <span style={S("font-weight:500;color:#6A6C6A")}>
                              {c($f_104?.count)}
                            </span>
                          </span>
                          <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_104?.value)} onChange={$f_104?.onChange} placeholder={$f_104?.ph} maxLength={$f_104?.max} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:16px;outline:none;min-width:0;font-family:inherit")} />
                        </label>
                      </F>
                    ))}
                  </div>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Görseller"}
                    </span>
                    {"\n          "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px")}>
                      {L(v.mb?.pr?.ups).map(($u_105, __k105) => (
                        <F key={__k105}>
                          <label className={cx(H("hover", "border-color:#163300"))} style={S("display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;border:1.500px dashed #C9CCC5;background:#F6F7F4;cursor:pointer;min-width:0")}>
                            <span style={S("width:48px;height:48px;border-radius:12px;background:#fff;color:#163300;display:grid;place-items:center;overflow:hidden;flex:none")}>
                              {ok($u_105?.has) ? (
                                <>
                                  <img src={$u_105?.src} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                                </>
                              ) : null}
                              {ok($u_105?.none) ? (
                                <>
                                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                                  </svg>
                                </>
                              ) : null}
                            </span>
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {c($u_105?.label)}
                              </span>
                            </span>
                            <input type={"file"} accept={"image/*"} onChange={$u_105?.onFile} style={S("display:none")} />
                          </label>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;align-items:center;gap:8px;flex-wrap:wrap")}>
                      {L(v.mb?.pr?.shotList).map(($t_106, __k106) => (
                        <F key={__k106}>
                          <span style={S("position:relative;width:60px;height:106px;border-radius:12px;overflow:hidden;background:#EDF0EA;flex:none")}>
                            <img src={$t_106?.src} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                            <button onClick={$t_106?.rm} aria-label={"Ekran görüntüsünü kaldır"} style={S("position:absolute;right:4px;top:4px;width:22px;height:22px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#CB272F;display:grid;place-items:center;cursor:pointer;font-size:14px;line-height:1")}>
                              {"×"}
                            </button>
                          </span>
                        </F>
                      ))}
                      {ok(v.mb?.pr?.canShot) ? (
                        <>
                          <label className={cx(H("hover", "border-color:#163300"))} style={S("width:60px;height:106px;border-radius:12px;border:1.500px dashed #C9CCC5;background:#F6F7F4;color:#163300;display:grid;place-items:center;cursor:pointer;font-size:22px;flex:none")}>
                            {"+"}
                            <input type={"file"} accept={"image/*"} multiple={true} onChange={v.mb?.pr?.onShots} style={S("display:none")} />
                          </label>
                        </>
                      ) : null}
                      <span style={S("font-size:13px;color:#6A6C6A")}>
                        {c(v.mb?.pr?.shotInfo)}
                      </span>
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.presentation) ? (
          <>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px;margin-bottom:20px")}>
              {"\n    "}
              <div onClick={v.dm?.toggle} style={S(`display:flex;align-items:center;gap:14px;padding:18px 16px;border-radius:18px;background:${a(v.dm?.bg)};cursor:pointer;transition:background .25s`)}>
                {"\n      "}
                <div style={S("flex:1;display:flex;flex-direction:column;gap:3px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                    {"Sunum modu"}
                  </span>
                </div>
                {"\n      "}
                <div style={S(`width:52px;height:32px;border-radius:999px;background:${a(v.dm?.track)};padding:3px;transition:background .25s;flex:none`)}>
                  <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a(v.dm?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:15px;font-weight:600")}>
                    {"Günlük okuyucu"}
                  </span>
                  <span style={S("font-size:13px;color:#6A6C6A")}>
                    {"Gösterilecek ortalama günlük okuyucu"}
                  </span>
                </div>
                <select value={a(v.dm?.target)} onChange={v.dm?.onTarget} style={S("height:40px;padding:0 12px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;font-weight:600;color:#163300;outline:none;cursor:pointer")}>
                  {L(v.dm?.targetOpts).map(($o_107, __k107) => (
                    <F key={__k107}>
                      <option value={a($o_107)}>
                        {c($o_107)}
                      </option>
                    </F>
                  ))}
                </select>
              </div>
              {"\n    "}
              <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:15px;font-weight:600")}>
                    {"Eğilim"}
                  </span>
                  <span style={S("font-size:13px;color:#6A6C6A")}>
                    {"Grafiklerin genel yönü"}
                  </span>
                </div>
                <select value={a(v.dm?.trend)} onChange={v.dm?.onTrend} style={S("height:40px;padding:0 12px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;font-weight:600;color:#163300;outline:none;cursor:pointer")}>
                  {L(v.dm?.trendOpts).map(($o_108, __k108) => (
                    <F key={__k108}>
                      <option value={a($o_108)}>
                        {c($o_108)}
                      </option>
                    </F>
                  ))}
                </select>
              </div>
              {"\n    "}
              <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:15px;font-weight:600")}>
                    {"Anlık ziyaretçi"}
                  </span>
                  <span style={S("font-size:13px;color:#6A6C6A")}>
                    {"“Şu an sitede” aralığı"}
                  </span>
                </div>
                <select value={a(v.dm?.live)} onChange={v.dm?.onLive} style={S("height:40px;padding:0 12px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;font-weight:600;color:#163300;outline:none;cursor:pointer")}>
                  {L(v.dm?.liveOpts).map(($o_109, __k109) => (
                    <F key={__k109}>
                      <option value={a($o_109)}>
                        {c($o_109)}
                      </option>
                    </F>
                  ))}
                </select>
              </div>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:10px;padding:14px 16px")}>
                <span style={S("font-size:15px;font-weight:600")}>
                  {"Nerede uygulansın"}
                </span>
                <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                  {L(v.dm?.scopes).map(($c_110, __k110) => (
                    <F key={__k110}>
                      <button onClick={$c_110?.pick} style={S(`height:38px;padding:0 14px;border-radius:999px;border:1px solid ${a($c_110?.bd)};background:${a($c_110?.bg)};color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                        {c($c_110?.label)}
                      </button>
                    </F>
                  ))}
                </div>
              </div>
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.bots) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px")}>
              {"\n    "}
              {L(v.bots).map(($b_111, __k111) => (
                <F key={__k111}>
                  {"\n      "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:14px")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px")}>
                      {"\n          "}
                      <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($b_111?.iconBg)};color:#163300;display:grid;place-items:center;transition:background .3s`)}>
                        <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M5 9h14v10H5zM12 5v4M9 13h0M15 13h0M9 16.5h6"}></path>
                        </svg>
                      </span>
                      {"\n          "}
                      <span style={S("flex:1;font-size:17px;font-weight:600")}>
                        {c($b_111?.name)}
                      </span>
                      {"\n          "}
                      {ok($b_111?.degisir) ? (
                        <>
                          <div onClick={$b_111?.toggle} style={S(`width:52px;height:32px;border-radius:999px;background:${a($b_111?.track)};padding:3px;cursor:pointer;transition:background .25s`)}>
                            <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($b_111?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n        \n        "}
                    <div style={S("display:flex;justify-content:space-between;font-size:14px;color:#454745;padding-top:12px;border-top:1px solid #F0F1EE")}>
                      <span>
                        {"Son çalışma: "}
                        <b style={S("color:#0E0F0C")}>
                          {c($b_111?.last)}
                        </b>
                      </span>
                      <span>
                        {c($b_111?.runs)}
                        {" kez"}
                      </span>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:8px")}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$b_111?.run} style={S("flex:1;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px")}>
                        <svg style={S(`animation:${a($b_111?.spin)}`)} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$b_111?.runIcon}></path>
                        </svg>
                        {c($b_111?.runLabel)}
                      </button>
                      {"\n          \n        "}
                    </div>
                    {"\n      "}
                  </section>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.logs) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;gap:12px;align-items:center;flex-wrap:wrap")}>
              {"\n    "}
              <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;border:1px solid #C9CCC5;flex:1;min-width:260px;max-width:400px;color:#454745")}>
                {"\n      "}
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                {"\n      "}
                <input value={a(v.lq)} onChange={v.onLq} placeholder={"Kişi, işlem veya IP ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:16px")} />
                {"\n    "}
              </label>
              {"\n    "}
              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                {L(v.lf).map(($f_112, __k112) => (
                  <F key={__k112}>
                    <button onClick={$f_112?.pick} style={S(`height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_112?.bg)};color:${a($f_112?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                      {c($f_112?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow-x:auto")}>
              {"\n    "}
              <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:180px minmax(240px,1fr) 130px 100px;min-width:700px;gap:16px;padding:14px 24px;border-bottom:1px solid #E8EAE5;font-size:13px;font-weight:600;color:#6A6C6A")}>
                <span>
                  {"Kişi"}
                </span>
                <span>
                  {"İşlem"}
                </span>
                <span>
                  {"IP"}
                </span>
                <span style={S("text-align:right")}>
                  {"Zaman"}
                </span>
              </div>
              {"\n    "}
              {L(v.logs).map(($l_113, __k113) => (
                <F key={__k113}>
                  {"\n      "}
                  <div className={cx("tb-row", H("hover", "background:#F6F7F4"))} style={S("display:grid;grid-template-columns:180px minmax(240px,1fr) 130px 100px;min-width:700px;gap:16px;align-items:center;padding:14px 24px;border-bottom:1px solid #F0F1EE")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:10px;min-width:0")}>
                      <span style={S(`width:36px;height:36px;border-radius:999px;background:${a($l_113?.av)};display:grid;place-items:center;font-size:12px;font-weight:700;color:#163300;flex:none`)}>
                        {c($l_113?.initials)}
                      </span>
                      <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($l_113?.who)}
                      </span>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:10px;min-width:0")}>
                      <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($l_113?.dot)};flex:none`)}></span>
                      <span style={S("font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        <b style={S("font-weight:600")}>
                          {c($l_113?.action)}
                        </b>
                        {" "}
                        <span style={S("color:#454745")}>
                          {"· "}
                          {c($l_113?.target)}
                        </span>
                      </span>
                    </div>
                    {"\n        "}
                    <span style={S("font-size:14px;color:#454745;font-family:ui-monospace,Menlo,monospace")}>
                      {c($l_113?.ip)}
                    </span>
                    {"\n        "}
                    <span style={S("text-align:right;font-size:14px;color:#454745")}>
                      {c($l_113?.time)}
                    </span>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.profile) ? (
          <>
            {"\n"}
            <div style={S("display:flex;flex-direction:column;gap:20px")}>
              {"\n  "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap")}>
                {"\n    "}
                <button onClick={v.pf?.editAvatar} title={"Fotoğrafı değiştir"} style={S(`width:96px;height:96px;border-radius:999px;border:none;padding:0;background:#FFC091;background-image:url(${a(v.pf?.avatar)});background-size:cover;background-position:center;display:grid;place-items:center;font-size:32px;font-weight:800;color:#163300;cursor:pointer;flex:none`)}>
                  {c(v.pf?.ini)}
                </button>
                {"\n    "}
                <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:6px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1")}>
                    {c(v.pf?.d?.name)}
                  </span>
                  <span style={S("font-size:15px;color:#454745")}>
                    {"@"}
                    {c(v.pf?.d?.username)}
                    {" · "}
                    {c(v.pf?.d?.title)}
                  </span>
                </div>
                {"\n    "}
                <button onClick={v.pf?.editAvatar} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                  {"Fotoğrafı değiştir"}
                </button>
                {"\n  "}
              </section>
              {"\n  "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:20px;align-items:start")}>
                {"\n    "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n      "}
                  <div style={S("padding:16px 16px 6px;font-size:18px;font-weight:600")}>
                    {"Hesap bilgileri"}
                  </div>
                  {"\n      "}
                  {L(v.pf?.rows).map(($r_114, __k114) => (
                    <F key={__k114}>
                      {"\n        "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                        {"\n          "}
                        <span style={S("flex:1;min-width:160px;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c($r_114?.k)}
                          </span>
                          <span style={S("font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                            {c($r_114?.v)}
                          </span>
                        </span>
                        {"\n          "}
                        <button onClick={$r_114?.fn} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {"Değiştir"}
                        </button>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </section>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:20px")}>
                  {"\n      "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                    {"\n        "}
                    <div style={S("padding:16px 16px 6px;font-size:18px;font-weight:600")}>
                      {"Güvenlik"}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px")}>
                      <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {"Şifre"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {c(v.pf?.pwSon)}
                        </span>
                      </span>
                      <button onClick={v.pf?.pwStart} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:13px;font-weight:600;cursor:pointer")}>
                        {"Şifreyi değiştir"}
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px")}>
                      <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {"Doğrulama uygulaması"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {c(v.pf?.authSub)}
                        </span>
                      </span>
                      <button onClick={v.pf?.authStart} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a(v.pf?.authBg)};color:${a(v.pf?.authFg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                        {c(v.pf?.authBtn)}
                      </button>
                    </div>
                    {ok(v.pf?.pkVar) ? (
                      <>
                        <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                          <span style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {"Geçiş anahtarı"}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c(v.pf?.pkSub)}
                            </span>
                          </span>
                          {ok(v.pf?.pkKaldirVar) ? (
                            <>
                              <button onClick={v.pf?.pkKaldir} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                {"Kaldır"}
                              </button>
                            </>
                          ) : null}
                          <button onClick={v.pf?.pkStart} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a(v.pf?.pkBg)};color:${a(v.pf?.pkFg)};font-size:13px;font-weight:600;cursor:${a(v.pf?.pkCur)};white-space:nowrap;opacity:${a(v.pf?.pkO)}`)}>
                            {c(v.pf?.pkBtn)}
                          </button>
                        </div>
                      </>
                    ) : null}
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                      <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {"Görünüm"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"Panel teması"}
                        </span>
                      </span>
                      <div style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:3px")}>
                        {L(v.pf?.themes).map(($o_115, __k115) => (
                          <F key={__k115}>
                            <button onClick={$o_115?.pick} style={S(`height:32px;padding:0 14px;border-radius:999px;border:none;background:${a($o_115?.bg)};color:${a($o_115?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                              {c($o_115?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n      "}
                  </section>
                  {"\n      \n      "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                    {"\n        "}
                    <div style={S("padding:16px 16px 6px;font-size:18px;font-weight:600")}>
                      {"Oturumlar"}
                    </div>
                    {"\n        "}
                    {L(v.pf?.sessions).map(($x_116, __k116) => (
                      <F key={__k116}>
                        {"\n          "}
                        <div style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px")}>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {c($x_116?.device)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A")}>
                              {c($x_116?.meta)}
                            </span>
                          </span>
                          {ok($x_116?.canEnd) ? (
                            <>
                              <button onClick={$x_116?.end} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:12px;font-weight:600;cursor:pointer")}>
                                {"Sonlandır"}
                              </button>
                            </>
                          ) : null}
                        </div>
                        {"\n        "}
                      </F>
                    ))}
                    {"\n      "}
                  </section>
                  {"\n    "}
                </div>
                {"\n  "}
              </div>
              {"\n  "}
              {ok(v.pf?.flowOpen) ? (
                <>
                  {"\n    "}
                  <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
                    {"\n      "}
                    <div className={cx("kb-pencere", "kb-pencere-adimli")} style={S("width:100%;max-width:560px;max-height:calc(100vh - 48px);overflow-y:auto;background:#fff;border-radius:32px;padding:clamp(20px,4vh,30px) clamp(20px,4vw,32px);display:flex;flex-direction:column;gap:22px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .3s ease both")}>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:10px")}>
                        <div style={S("flex:1;display:flex;gap:6px")}>
                          {L(v.pf?.fl?.bar).map(($b_117, __k117) => (
                            <F key={__k117}>
                              <span style={S(`flex:1;height:4px;border-radius:999px;background:${a($b_117?.c)};transition:background .3s`)}></span>
                            </F>
                          ))}
                        </div>
                        <button onClick={v.pf?.fl?.close} style={S("width:38px;height:38px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;font-size:16px")}>
                          {"×"}
                        </button>
                      </div>
                      {"\n        "}
                      <div style={S(`flex:1 0 auto;display:flex;flex-direction:column;gap:22px;animation:${a(v.pf?.fl?.anim)}`)}>
                        <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding-top:6px")}>
                          <span style={S("width:64px;height:64px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;margin-bottom:4px")}>
                            <svg width={"28"} height={"28"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={v.pf?.fl?.icon}></path>
                            </svg>
                          </span>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1.05;text-wrap:balance")}>
                            {c(v.pf?.fl?.title)}
                          </span>
                        </div>
                        {"\n        "}
                        {ok(v.pf?.fl?.isInput) ? (
                          <>
                            <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={v.pf?.fl?.type} value={a(v.pf?.fl?.value)} onChange={v.pf?.fl?.onChange} placeholder={v.pf?.fl?.ph} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.pf?.fl?.bd)};font-size:17px;outline:none`)} />
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isCode) ? (
                          <>
                            <input value={a(v.pf?.fl?.value)} onChange={v.pf?.fl?.onChange} inputMode={"numeric"} maxLength={"6"} placeholder={"••••••"} style={S(`height:64px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.pf?.fl?.bd)};font-size:30px;letter-spacing:.5em;text-align:center;font-family:ui-monospace,Menlo,monospace;outline:none`)} />
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isPw) ? (
                          <>
                            <div style={S("display:flex;gap:4px")}>
                              {L(v.pf?.fl?.meter).map(($m_118, __k118) => (
                                <F key={__k118}>
                                  <span style={S(`flex:1;height:6px;border-radius:999px;background:${a($m_118)}`)}></span>
                                </F>
                              ))}
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isIntro) ? (
                          <>
                            <div style={S("display:flex;gap:10px;justify-content:center;flex-wrap:wrap")}>
                              {L(v.pf?.fl?.apps).map(($a_119, __k119) => (
                                <F key={__k119}>
                                  <span style={S("height:36px;padding:0 14px;border-radius:999px;background:#F6F7F4;font-size:13px;font-weight:600;display:inline-flex;align-items:center")}>
                                    {c($a_119)}
                                  </span>
                                </F>
                              ))}
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isQr) ? (
                          <>
                            <div style={S("display:flex;flex-direction:column;align-items:center;gap:14px")}>
                              <div style={S(`width:184px;height:184px;padding:12px;border-radius:20px;background:#fff;border:1px solid #E8EAE5;display:grid;grid-template-columns:repeat(${a(v.pf?.fl?.qrN)},1fr);gap:0`)}>
                                {L(v.pf?.fl?.qr).map(($q_120, __k120) => (
                                  <F key={__k120}>
                                    <span style={S(`background:${a($q_120)};aspect-ratio:1/1`)}></span>
                                  </F>
                                ))}
                              </div>
                              <div style={S("display:flex;align-items:center;gap:8px;height:44px;padding:0 6px 0 14px;border-radius:999px;background:#F6F7F4;max-width:100%")}>
                                <span style={S("font-size:13px;font-family:ui-monospace,Menlo,monospace;letter-spacing:.08em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c(v.pf?.fl?.secret)}
                                </span>
                                <button onClick={v.pf?.fl?.copySecret} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:12px;font-weight:600;cursor:pointer;flex:none")}>
                                  {"Kopyala"}
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isBackup) ? (
                          <>
                            <div style={S("display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:16px;border-radius:18px;background:#F6F7F4")}>
                              {L(v.pf?.fl?.codes).map(($c_121, __k121) => (
                                <F key={__k121}>
                                  <span style={S("font-size:15px;font-family:ui-monospace,Menlo,monospace;font-weight:600;text-align:center;padding:6px 0")}>
                                    {c($c_121)}
                                  </span>
                                </F>
                              ))}
                            </div>
                            <button onClick={v.pf?.fl?.copyCodes} style={S("height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                              {"Kodları kopyala"}
                            </button>
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.pf?.fl?.isDone) ? (
                          <>
                            <div style={S("width:72px;height:72px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center;font-size:32px;font-weight:800;align-self:center")}>
                              {"✓"}
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <button onClick={v.pf?.fl?.next} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                        {c(v.pf?.fl?.nextLabel)}
                      </button>
                      {"\n        "}
                      {ok(v.pf?.fl?.isCode) ? (
                        <>
                          <button onClick={v.pf?.fl?.resend} style={S("height:36px;border:none;background:transparent;color:#163300;font-size:13px;font-weight:600;cursor:pointer;text-decoration:underline")}>
                            {"Kodu tekrar gönder"}
                          </button>
                        </>
                      ) : null}
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n  "}
                </>
              ) : null}
              {"\n"}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n"}
    </>
  );
}
