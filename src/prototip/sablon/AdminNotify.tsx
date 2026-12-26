// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminNotify.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminNotifySablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminNotify" precedence="dc">{"\n@keyframes nfIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n@media(max-width:900px){.nf-2{grid-template-columns:minmax(0,1fr)!important}}\n@keyframes nfFade{from{opacity:0}to{opacity:1}}\n@keyframes nfSlide{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n  "}
        {ok(v.noDetail) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n  "}
              <div style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none")}>
                {"\n    "}
                {L(v.tabs).map(($t_1, __k1) => (
                  <F key={__k1}>
                    <button onClick={$t_1?.pick} style={S(`flex:none;height:40px;padding:0 14px;border-radius:999px;border:none;background:${a($t_1?.bg)};color:${a($t_1?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s`)}>
                      {c($t_1?.label)}
                    </button>
                  </F>
                ))}
                {"\n  "}
              </div>
              {"\n  "}
              <span style={S("flex:1")}></span>
              {"\n  "}
              <button className={cx(H("hover", "filter:brightness(.96)"))} onClick={v.goSend} style={S(`height:48px;padding:0 20px 0 16px;border-radius:999px;border:none;background:${a(v.sendBg)};color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap`)}>
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M12 5v14M5 12h14"}></path>
                </svg>
                {"Bildirim gönder"}
              </button>
              {"\n  "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tOverview) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;flex-wrap:wrap;gap:12px")}>
              {"\n      "}
              <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={v.ov?.goDev} style={S("flex:2 1 340px;min-width:0;min-height:196px;padding:24px;border-radius:28px;background:var(--kb-ana, #163300);color:#fff;display:flex;flex-direction:column;justify-content:space-between;gap:20px;cursor:pointer;transition:transform .2s")}>
                {"\n        "}
                <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                  <span style={S("font-size:15px;font-weight:600;color:var(--kb-vurgu, #9FE870)")}>
                    {"Kayıtlı cihaz"}
                  </span>
                  <span style={S("width:40px;height:40px;border-radius:999px;background:rgba(var(--kb-vurgu-rgb, 159,232,112),.16);color:var(--kb-vurgu, #9FE870);display:grid;place-items:center")}>
                    <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M7 17L17 7M9 7h8v8"}></path>
                    </svg>
                  </span>
                </div>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:14px")}>
                  {"\n          "}
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(48px,7vw,68px);line-height:.9;color:var(--kb-vurgu, #9FE870)")}>
                    {c(v.ov?.devTotal)}
                  </span>
                  {"\n          "}
                  <div style={S("display:flex;gap:4px;height:8px")}>
                    {L(v.ov?.plats).map(($p_2, __k2) => (
                      <F key={__k2}>
                        <span title={$p_2?.name} style={S(`flex:${a($p_2?.pct)} 1 0;border-radius:999px;background:${a($p_2?.hc)}`)}></span>
                      </F>
                    ))}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;gap:16px;flex-wrap:wrap")}>
                    {L(v.ov?.plats).map(($p_3, __k3) => (
                      <F key={__k3}>
                        <span style={S("display:inline-flex;align-items:center;gap:6px;font-size:13px;color:rgba(255,255,255,.82)")}>
                          <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($p_3?.hc)}`)}></span>
                          <span>
                            {c($p_3?.short)}
                            {" %"}
                            {c($p_3?.pct)}
                          </span>
                        </span>
                      </F>
                    ))}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              {L(v.ov?.stats).map(($s_4, __k4) => (
                <F key={__k4}>
                  {"\n        "}
                  <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$s_4?.go} style={S(`flex:1 1 190px;min-width:0;min-height:196px;padding:22px;border-radius:28px;background:${a($s_4?.bg)};display:flex;flex-direction:column;justify-content:space-between;gap:20px;cursor:pointer;transition:transform .2s`)}>
                    {"\n          "}
                    <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                      <span style={S("font-size:15px;font-weight:600;color:var(--kb-ana, #163300)")}>
                        {c($s_4?.k)}
                      </span>
                      <span style={S("width:40px;height:40px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                        <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$s_4?.icon}></path>
                        </svg>
                      </span>
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:10px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:56px;line-height:.9;color:#0E0F0C")}>
                        {c($s_4?.v)}
                      </span>
                      <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                        {c($s_4?.d)}
                      </span>
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </F>
              ))}
              {"\n    "}
            </div>
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:20px;align-items:start")}>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:18px")}>
                {"\n        "}
                <span style={S("font-size:18px;font-weight:600")}>
                  {"Platformlar"}
                </span>
                {"\n        "}
                <div style={S("display:flex;align-items:center;gap:24px;flex-wrap:wrap")}>
                  {"\n          "}
                  <div style={S("position:relative;width:168px;height:168px;flex:none")}>
                    {"\n            "}
                    <svg width={"168"} height={"168"} viewBox={"0 0 42 42"} style={S("transform:rotate(-90deg)")}>
                      <circle cx={"21"} cy={"21"} r={"15.915"} fill={"none"} style={{ stroke: "var(--kb-notr, #EDF0EA)" }} strokeWidth={"6"}></circle>
                      <circle cx={"21"} cy={"21"} r={"15.915"} fill={"none"} stroke={v.ov?.d0?.c} style={{ stroke: v.ov?.d0?.c }} strokeWidth={"6"} strokeDasharray={v.ov?.d0?.dash} strokeDashoffset={v.ov?.d0?.off}></circle>
                      <circle cx={"21"} cy={"21"} r={"15.915"} fill={"none"} stroke={v.ov?.d1?.c} style={{ stroke: v.ov?.d1?.c }} strokeWidth={"6"} strokeDasharray={v.ov?.d1?.dash} strokeDashoffset={v.ov?.d1?.off}></circle>
                      <circle cx={"21"} cy={"21"} r={"15.915"} fill={"none"} stroke={v.ov?.d2?.c} style={{ stroke: v.ov?.d2?.c }} strokeWidth={"6"} strokeDasharray={v.ov?.d2?.dash} strokeDashoffset={v.ov?.d2?.off}></circle>
                    </svg>
                    {"\n            "}
                    <div style={S("position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center")}>
                      <span style={S("font-size:22px;font-weight:800;letter-spacing:-0.02em")}>
                        {c(v.ov?.totalDev)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {"cihaz"}
                      </span>
                    </div>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:12px")}>
                    {"\n            "}
                    {L(v.ov?.plats).map(($p_5, __k5) => (
                      <F key={__k5}>
                        {"\n              "}
                        <div style={S("display:flex;align-items:center;gap:12px")}>
                          <span style={S(`width:10px;height:10px;border-radius:3px;background:${a($p_5?.c)};flex:none`)}></span>
                          <span style={S(`width:28px;height:28px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_5?.logo)});background-size:60%;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                          <span style={S("flex:1;font-size:14px;font-weight:600")}>
                            {c($p_5?.name)}
                          </span>
                          <span style={S("font-size:14px;color:#454745;font-variant-numeric:tabular-nums")}>
                            {c($p_5?.n)}
                          </span>
                          <span style={S("min-width:42px;text-align:right;font-size:13px;font-weight:700")}>
                            {"%"}
                            {c($p_5?.pct)}
                          </span>
                        </div>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </section>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                {"\n        "}
                <div style={S("display:flex;align-items:center;padding:14px 16px 6px")}>
                  <span style={S("flex:1;font-size:18px;font-weight:600")}>
                    {"Son gönderilenler"}
                  </span>
                  <button onClick={v.ov?.allHist} style={S("height:34px;padding:0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                    {"Tümü"}
                  </button>
                </div>
                {"\n        "}
                {L(v.ov?.recent).map(($r_6, __k6) => (
                  <F key={__k6}>
                    {"\n          "}
                    <div style={S("display:flex;align-items:center;gap:12px;padding:10px 16px")}>
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_6?.title)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c($r_6?.target)}
                          {" · "}
                          {c($r_6?.time)}
                        </span>
                      </span>
                      <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                        {"%"}
                        {c($r_6?.open)}
                      </span>
                    </div>
                    {"\n        "}
                  </F>
                ))}
                {"\n      "}
              </section>
              {"\n    "}
            </div>
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:20px;align-items:start")}>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px")}>
                {"\n        "}
                <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                  <span style={S("flex:1;font-size:18px;font-weight:600")}>
                    {"Son 7 gün"}
                  </span>
                  <span style={S("display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#454745")}>
                    <span style={S("width:10px;height:10px;border-radius:3px;background:var(--kb-ana, #163300)")}></span>
                    {"Ulaşan"}
                  </span>
                  <span style={S("display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#454745")}>
                    <span style={S("width:10px;height:10px;border-radius:3px;background:var(--kb-vurgu, #9FE870)")}></span>
                    {"Ulaşmayan"}
                  </span>
                </div>
                {"\n        "}
                <div style={S("display:flex;align-items:flex-end;gap:10px;height:150px")}>
                  {L(v.ov?.week).map(($w_7, __k7) => (
                    <F key={__k7}>
                      <div style={S("flex:1;height:100%;display:flex;align-items:flex-end;gap:3px;min-width:0")}>
                        <span title={$w_7?.t1} style={S(`flex:1;height:${a($w_7?.h1)};border-radius:6px 6px 3px 3px;background:var(--kb-ana, #163300)`)}></span>
                        <span title={$w_7?.t2} style={S(`flex:1;height:${a($w_7?.h2)};border-radius:6px 6px 3px 3px;background:var(--kb-vurgu, #9FE870)`)}></span>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n        "}
                <div style={S("display:flex;gap:10px")}>
                  {L(v.ov?.week).map(($w_8, __k8) => (
                    <F key={__k8}>
                      <span style={S("flex:1;text-align:center;font-size:12px;color:#6A6C6A")}>
                        {c($w_8?.d)}
                      </span>
                    </F>
                  ))}
                </div>
                {"\n      "}
              </section>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                {"\n        "}
                <div style={S("padding:14px 16px 6px;font-size:18px;font-weight:600")}>
                  {"Sıradaki gönderimler"}
                </div>
                {"\n        "}
                {L(v.ov?.upcoming).map(($u_9, __k9) => (
                  <F key={__k9}>
                    <div style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px")}>
                      <span style={S("width:40px;height:40px;border-radius:999px;background:#FFF1D1;color:#6B4500;display:grid;place-items:center;flex:none")}>
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"}></path>
                        </svg>
                      </span>
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                        <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($u_9?.title)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c($u_9?.target)}
                          {" · "}
                          {c($u_9?.time)}
                        </span>
                      </span>
                      <span style={S("height:24px;padding:0 10px;border-radius:999px;background:var(--kb-notr, #EDF0EA);font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                        {c($u_9?.status)}
                      </span>
                    </div>
                  </F>
                ))}
                {"\n        "}
                {ok(v.ov?.noUp) ? (
                  <>
                    <div style={S("padding:20px 16px;font-size:14px;color:#6A6C6A")}>
                      {"Bekleyen gönderim yok."}
                    </div>
                  </>
                ) : null}
                {"\n        "}
                <div style={S("padding:10px 16px 14px;font-size:13px;color:#454745")}>
                  {c(v.ov?.rulesTxt)}
                </div>
                {"\n      "}
              </section>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tSend) ? (
          <>
            <Dc ad="AdminSystem" view={"notifications"} db={v.db} api={v.api} onClose={v.sendClose} />
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tHist) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n      "}
              <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
                {L(v.hi?.filters).map(($f_10, __k10) => (
                  <F key={__k10}>
                    <button onClick={$f_10?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:1px solid ${a($f_10?.bd)};background:${a($f_10?.bg)};color:${a($f_10?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($f_10?.label)}
                      {" "}
                      <span style={S("opacity:.6")}>
                        {c($f_10?.n)}
                      </span>
                    </button>
                  </F>
                ))}
              </div>
              {"\n      "}
              <label style={S("flex:1;min-width:200px;display:flex;align-items:center;gap:10px;height:42px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                <input value={a(v.hi?.q)} onChange={v.hi?.onQ} placeholder={"Başlık ya da metinde ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
              </label>
              {"\n    "}
            </div>
            {"\n    "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
              {"\n      "}
              {L(v.hi?.rows).map(($r_11, __k11) => (
                <F key={__k11}>
                  {"\n        "}
                  <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_11?.open} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:14px;flex-wrap:wrap;cursor:pointer")}>
                    {"\n          "}
                    <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($r_11?.ib)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"}></path>
                      </svg>
                    </span>
                    {"\n          "}
                    <span style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:15px;font-weight:600")}>
                        {c($r_11?.title)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {c($r_11?.sub)}
                      </span>
                    </span>
                    {"\n          "}
                    <div style={S("display:flex;gap:4px")}>
                      {L($r_11?.plats).map(($p_12, __k12) => (
                        <F key={__k12}>
                          <span style={S(`width:24px;height:24px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_12)});background-size:60%;background-repeat:no-repeat;background-position:center`)}></span>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                    <span style={S("font-size:13px;font-weight:600;color:#454745;min-width:70px;text-align:right")}>
                      {c($r_11?.reach)}
                    </span>
                    {"\n          "}
                    <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($r_11?.sBg)};color:${a($r_11?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                      {c($r_11?.status)}
                    </span>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </F>
              ))}
              {"\n      "}
              {ok(v.hi?.empty) ? (
                <>
                  <div style={S("padding:28px;text-align:center;font-size:14px;color:#6A6C6A")}>
                    {"Sonuç yok."}
                  </div>
                </>
              ) : null}
              {"\n    "}
            </section>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tDev) ? (
          <>
            {"\n    "}
            <div role={"radiogroup"} aria-label={"Duruma göre süz"} style={S("display:flex;flex-wrap:wrap;gap:12px")}>
              {"\n      "}
              {L(v.dv?.filters).map(($f_13, __k13) => (
                <F key={__k13}>
                  <button className={cx(H("hover", "transform:translateY(-2px)"))} type={"button"} role={"radio"} aria-checked={$f_13?.on} onClick={$f_13?.pick} style={S(`flex:${a($f_13?.grow)} 1 ${a($f_13?.basis)};min-width:0;min-height:148px;padding:20px;border-radius:28px;border:none;background:${a($f_13?.bg)};box-shadow:inset 0 0 0 3px ${a($f_13?.ring)};display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:pointer;text-align:left;font-family:inherit;transition:transform .2s,box-shadow .2s`)}>
                    {"\n        "}
                    <span style={S("width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                      <span style={S(`font-size:15px;font-weight:600;color:${a($f_13?.kc)}`)}>
                        {c($f_13?.label)}
                      </span>
                      <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($f_13?.ib)};color:${a($f_13?.ic)};display:grid;place-items:center;flex:none`)}>
                        {ok($f_13?.on) ? (
                          <>
                            <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                            </svg>
                          </>
                        ) : null}
                        {ok($f_13?.off) ? (
                          <>
                            <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($f_13?.dot)}`)}></span>
                          </>
                        ) : null}
                      </span>
                    </span>
                    {"\n        "}
                    <span style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S(`font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.9;color:${a($f_13?.vc)}`)}>
                        {c($f_13?.n)}
                      </span>
                      <span style={S(`font-size:13px;color:${a($f_13?.dc)}`)}>
                        {c($f_13?.sub)}
                      </span>
                    </span>
                    {"\n      "}
                  </button>
                </F>
              ))}
              {"\n    "}
            </div>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n      "}
              <label style={S("flex:1;min-width:220px;display:flex;align-items:center;gap:10px;height:44px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                <input value={a(v.dv?.q)} onChange={v.dv?.onQ} placeholder={"Hesap, e-posta, şehir, sürüm, jeton izi"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
              </label>
              {"\n      "}
              <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                {L(v.dv?.plats).map(($o_14, __k14) => (
                  <F key={__k14}>
                    <button onClick={$o_14?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($o_14?.bg)};color:${a($o_14?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                      {c($o_14?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n      "}
              <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                {L(v.dv?.who).map(($o_15, __k15) => (
                  <F key={__k15}>
                    <button onClick={$o_15?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($o_15?.bg)};color:${a($o_15?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                      {c($o_15?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px;overflow-x:auto")}>
              {"\n      "}
              <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:minmax(200px,1.4fr) minmax(170px,1.2fr) 120px 110px 120px;min-width:760px;gap:14px;padding:10px 16px;font-size:12px;font-weight:600;color:#6A6C6A")}>
                <span>
                  {"Hesap"}
                </span>
                <span>
                  {"Cihaz"}
                </span>
                <span>
                  {"Şehir"}
                </span>
                <span>
                  {"Son görülme"}
                </span>
                <span>
                  {"Durum"}
                </span>
              </div>
              {"\n      "}
              {L(v.dv?.rows).map(($d_16, __k16) => (
                <F key={__k16}>
                  {"\n        "}
                  <div className={cx("tb-row", H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$d_16?.open} style={S("display:grid;grid-template-columns:minmax(200px,1.4fr) minmax(170px,1.2fr) 120px 110px 120px;min-width:760px;gap:14px;align-items:center;padding:12px 16px;border-top:1px solid #F0F1EE;cursor:pointer")}>
                    {"\n          "}
                    <span style={S("display:flex;align-items:center;gap:10px;min-width:0")}>
                      <span style={S(`width:34px;height:34px;border-radius:999px;background:${a($d_16?.uColor)};display:grid;place-items:center;font-size:12px;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                        {c($d_16?.uL)}
                      </span>
                      <span style={S("min-width:0;display:flex;flex-direction:column")}>
                        <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($d_16?.uName)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($d_16?.uSub)}
                        </span>
                      </span>
                    </span>
                    {"\n          "}
                    <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                      <span style={S(`width:22px;height:22px;flex:none;background-image:url(${a($d_16?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                      <span style={S("font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($d_16?.client)}
                      </span>
                    </span>
                    {"\n          "}
                    <span style={S(`font-size:13px;color:${a($d_16?.cityC)}`)}>
                      {c($d_16?.cityTxt)}
                    </span>
                    {"\n          "}
                    <span style={S("font-size:13px;color:#454745")}>
                      {c($d_16?.last)}
                    </span>
                    {"\n          "}
                    <span style={S(`justify-self:start;height:26px;padding:0 10px;border-radius:999px;background:${a($d_16?.sBg)};color:${a($d_16?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a($d_16?.sFg)}`)}></span>
                      {c($d_16?.status)}
                    </span>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </F>
              ))}
              {"\n    "}
            </section>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tRules) ? (
          <>
            {"\n    "}
            <div data-step={v.rl?.key} style={S("display:flex;flex-direction:column;gap:20px")}>
              {"\n    "}
              {ok(v.rl?.list) ? (
                <>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:0 2px")}>
                    <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.rl?.toSet} aria-label={"Ayarlara dön"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M15 6l-6 6 6 6"}></path>
                      </svg>
                    </button>
                    <span style={S("display:flex;flex-direction:column;gap:4px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                        {"Otomatik kurallar"}
                      </span>
                    </span>
                  </div>
                  {"\n      "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;animation:nfFade .25s ease both")}>
                    {"\n        "}
                    {L(v.rs?.cards).map(($c_17, __k17) => (
                      <F key={__k17}>
                        <div style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:20px;display:flex;flex-direction:column;gap:14px")}>
                          <span style={S(`width:42px;height:42px;border-radius:999px;background:${a($c_17?.tint)};color:var(--kb-ana, #163300);display:grid;place-items:center`)}>
                            <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$c_17?.icon}></path>
                            </svg>
                          </span>
                          <span style={S("display:flex;flex-direction:column;gap:4px")}>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c($c_17?.k)}
                            </span>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1")}>
                              {c($c_17?.v)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A")}>
                              {c($c_17?.d)}
                            </span>
                          </span>
                        </div>
                      </F>
                    ))}
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px;animation:nfFade .25s ease both")}>
                    {"\n        "}
                    {L(v.rules).map(($r_18, __k18) => (
                      <F key={__k18}>
                        {"\n              "}
                        <div className={cx(H("hover", "border-color:var(--kb-ana, #163300);background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_18?.open} style={S("display:flex;align-items:center;gap:14px;padding:20px;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);border:1px solid #E8EAE5;background:#fff;cursor:pointer;transition:border-color .2s,background .2s")}>
                          {"\n                "}
                          <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($r_18?.tint)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                            <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$r_18?.icon}></path>
                            </svg>
                          </span>
                          {"\n                "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:3px")}>
                            <button type={"button"} style={S("align-self:flex-start;padding:0;border:none;background:none;font-family:inherit;font-size:16px;font-weight:700;color:#0E0F0C;text-align:left;cursor:pointer")}>
                              {c($r_18?.name)}
                            </button>
                          </span>
                          {"\n                "}
                          <button type={"button"} role={"switch"} aria-checked={$r_18?.on} aria-label={$r_18?.sw} onClick={$r_18?.toggle} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_18?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_18?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                          {"\n                "}
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                          {"\n              "}
                        </div>
                        {"\n        "}
                      </F>
                    ))}
                    {"\n      "}
                  </div>
                  {"\n    "}
                </>
              ) : null}
              {"\n\n    "}
              {ok(v.rl?.detail) ? (
                <>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:20px;animation:nfSlide .32s cubic-bezier(.2,.8,.2,1) both")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.rl?.back} aria-label={"Kurallara dön"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                        <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M15 6l-6 6 6 6"}></path>
                        </svg>
                      </button>
                      {"\n          "}
                      <span style={S(`width:56px;height:56px;border-radius:999px;background:${a(v.rd?.tint)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                        <svg aria-hidden={"true"} width={"24"} height={"24"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={v.rd?.icon}></path>
                        </svg>
                      </span>
                      {"\n          "}
                      <span style={S("flex:1 1 260px;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1")}>
                          {c(v.rd?.name)}
                        </span>
                      </span>
                      {"\n          "}
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.rd?.test} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Deneme gönder"}
                      </button>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:20px;align-items:start")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                        {"\n            "}
                        <div style={S(`display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:20px;background:${a(v.rd?.stBg)};transition:background .25s`)}>
                          {"\n              "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:16px;font-weight:700")}>
                              {c(v.rd?.stTitle)}
                            </span>
                            <span style={S("font-size:13px;line-height:1.45;color:#454745")}>
                              {c(v.rd?.stDesc)}
                            </span>
                          </span>
                          {"\n              "}
                          <button type={"button"} role={"switch"} aria-checked={v.rd?.on} aria-label={v.rd?.sw} onClick={v.rd?.toggle} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a(v.rd?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.rd?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <section style={S("display:flex;flex-direction:column;gap:12px")}>
                          {"\n              "}
                          <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:0 2px")}>
                            <span style={S("font-size:18px;font-weight:600")}>
                              {"İstatistikler"}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {"Son 7 gün"}
                            </span>
                          </div>
                          {"\n              "}
                          {ok(v.rd?.hasData) ? (
                            <>
                              {"\n                "}
                              <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px")}>
                                {"\n                  "}
                                {L(v.rd?.cards).map(($c_19, __k19) => (
                                  <F key={__k19}>
                                    {"\n                    "}
                                    <div style={S(`padding:18px;border-radius:24px;background:${a($c_19?.bg)};display:flex;flex-direction:column;gap:14px;min-width:0`)}>
                                      {"\n                      "}
                                      <span style={S("width:36px;height:36px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center")}>
                                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                          <path d={$c_19?.icon}></path>
                                        </svg>
                                      </span>
                                      {"\n                      "}
                                      <span style={S("display:flex;flex-direction:column;gap:6px;min-width:0")}>
                                        <span style={S("font-size:13px;color:#454745")}>
                                          {c($c_19?.k)}
                                        </span>
                                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                          {c($c_19?.v)}
                                        </span>
                                        <span style={S(`font-size:12px;line-height:1.4;color:${a($c_19?.dc)};font-weight:${a($c_19?.dw)}`)}>
                                          {c($c_19?.d)}
                                        </span>
                                      </span>
                                      {"\n                    "}
                                    </div>
                                    {"\n                  "}
                                  </F>
                                ))}
                                {"\n                "}
                              </div>
                              {"\n                "}
                              <div style={S("padding:18px 18px 14px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;gap:12px")}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {"Günlere göre"}
                                  </span>
                                  <span style={S("font-size:13px;color:#454745")}>
                                    {c(v.rd?.total)}
                                  </span>
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:flex-end;gap:10px;height:118px")}>
                                  {L(v.rd?.bars).map(($b_20, __k20) => (
                                    <F key={__k20}>
                                      <div title={$b_20?.t} style={S("flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;min-width:0")}>
                                        <span style={S("font-size:12px;font-weight:700;color:var(--kb-ana, #163300);min-height:15px")}>
                                          {c($b_20?.n)}
                                        </span>
                                        <span style={S(`display:block;width:100%;max-width:38px;height:${a($b_20?.h)};min-height:4px;border-radius:8px 8px 4px 4px;background:${a($b_20?.c)};transition:height .4s cubic-bezier(.2,.8,.2,1)`)}></span>
                                      </div>
                                    </F>
                                  ))}
                                </div>
                                {"\n                  "}
                                <div style={S("display:flex;gap:10px")}>
                                  {L(v.rd?.bars).map(($b_21, __k21) => (
                                    <F key={__k21}>
                                      <span style={S(`flex:1;text-align:center;font-size:12px;color:${a($b_21?.lc)};font-weight:${a($b_21?.lw)}`)}>
                                        {c($b_21?.d)}
                                      </span>
                                    </F>
                                  ))}
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </>
                          ) : null}
                          {"\n              "}
                          {ok(v.rd?.noData) ? (
                            <>
                              {"\n                "}
                              <div style={S("padding:28px 20px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center")}>
                                {"\n                  "}
                                <span style={S("width:48px;height:48px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center")}>
                                  <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M4 20V10M10 20V4M16 20v-7M22 20H2"}></path>
                                  </svg>
                                </span>
                                {"\n                  "}
                                <span style={S("font-size:15px;font-weight:700")}>
                                  {"Henüz gönderim yok"}
                                </span>
                                {"\n                  "}
                                <span style={S("font-size:13px;line-height:1.5;color:#454745;max-width:360px")}>
                                  {c(v.rd?.emptyTxt)}
                                </span>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </>
                          ) : null}
                          {"\n            "}
                        </section>
                        {"\n            "}
                        <section style={S("display:flex;flex-direction:column;gap:12px")}>
                          {"\n              "}
                          <span style={S("font-size:18px;font-weight:600;padding:0 2px")}>
                            {"Son gönderimler"}
                          </span>
                          {"\n              "}
                          <div style={S("border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                            {"\n                "}
                            {L(v.rd?.recent).map(($h_22, __k22) => (
                              <F key={__k22}>
                                <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$h_22?.open} style={S("display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;cursor:pointer")}>
                                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                    <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                      {c($h_22?.title)}
                                    </span>
                                    <span style={S("font-size:12px;color:#6A6C6A")}>
                                      {c($h_22?.sub)}
                                    </span>
                                  </span>
                                  <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                    <path d={"M9 6l6 6-6 6"}></path>
                                  </svg>
                                </div>
                              </F>
                            ))}
                            {"\n                "}
                            {ok(v.rd?.noRecent) ? (
                              <>
                                <div style={S("padding:18px 14px;font-size:14px;color:#6A6C6A")}>
                                  {"Bu kuralla gönderilmiş bildirim yok."}
                                </div>
                              </>
                            ) : null}
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </section>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                        {"\n            "}
                        <section style={S("display:flex;flex-direction:column;gap:12px")}>
                          {"\n              "}
                          <span style={S("font-size:18px;font-weight:600;padding:0 2px")}>
                            {"Kural ayarları"}
                          </span>
                          {"\n              "}
                          <div style={S("border:1px solid #E8EAE5;border-radius:24px;overflow:hidden")}>
                            {"\n                "}
                            {L(v.rd?.sets).map(($o_23, __k23) => (
                              <F key={__k23}>
                                {"\n                  "}
                                <div style={S("display:flex;align-items:center;gap:16px;padding:16px 18px;border-bottom:1px solid #F0F1EE;flex-wrap:wrap")}>
                                  {"\n                    "}
                                  <span style={S("flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                    <span style={S("font-size:15px;font-weight:600")}>
                                      {c($o_23?.label)}
                                    </span>
                                  </span>
                                  {"\n                    "}
                                  {ok($o_23?.isSeg) ? (
                                    <>
                                      <div role={"radiogroup"} aria-label={$o_23?.label} style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);flex:none;max-width:100%;overflow-x:auto;scrollbar-width:none")}>
                                        {L($o_23?.opts).map(($p_24, __k24) => (
                                          <F key={__k24}>
                                            <button type={"button"} role={"radio"} aria-checked={$p_24?.on} onClick={$p_24?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($p_24?.bg)};color:${a($p_24?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s`)}>
                                              {c($p_24?.label)}
                                            </button>
                                          </F>
                                        ))}
                                      </div>
                                    </>
                                  ) : null}
                                  {"\n                    "}
                                  {ok($o_23?.isChips) ? (
                                    <>
                                      <div role={"group"} aria-label={$o_23?.label} style={S("display:flex;gap:8px;flex-wrap:wrap;flex:none")}>
                                        {L($o_23?.opts).map(($p_25, __k25) => (
                                          <F key={__k25}>
                                            <button type={"button"} role={"checkbox"} aria-checked={$p_25?.on} onClick={$p_25?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:1px solid ${a($p_25?.bd)};background:${a($p_25?.bg)};color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transition:background .2s,border-color .2s`)}>
                                              {ok($p_25?.on) ? (
                                                <>
                                                  <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                                    <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                                  </svg>
                                                </>
                                              ) : null}
                                              <span>
                                                {c($p_25?.label)}
                                              </span>
                                            </button>
                                          </F>
                                        ))}
                                      </div>
                                    </>
                                  ) : null}
                                  {"\n                    "}
                                  {ok($o_23?.isStep) ? (
                                    <>
                                      <div style={S("display:flex;align-items:center;gap:8px;flex:none")}>
                                        <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} type={"button"} onClick={$o_23?.down} aria-label={$o_23?.downAria} style={S(`width:36px;height:36px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;opacity:${a($o_23?.dO)}`)}>
                                          <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"}>
                                            <path d={"M5 12h14"}></path>
                                          </svg>
                                        </button>
                                        <span style={S("min-width:84px;text-align:center;font-size:15px;font-weight:700;white-space:nowrap")}>
                                          {c($o_23?.val)}
                                        </span>
                                        <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} type={"button"} onClick={$o_23?.up} aria-label={$o_23?.upAria} style={S(`width:36px;height:36px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;opacity:${a($o_23?.uO)}`)}>
                                          <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"}>
                                            <path d={"M12 5v14M5 12h14"}></path>
                                          </svg>
                                        </button>
                                      </div>
                                    </>
                                  ) : null}
                                  {"\n                    "}
                                  {ok($o_23?.isToggle) ? (
                                    <>
                                      <button type={"button"} role={"switch"} aria-checked={$o_23?.on} aria-label={$o_23?.label} onClick={$o_23?.toggle} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($o_23?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                        <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($o_23?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                      </button>
                                    </>
                                  ) : null}
                                  {"\n                  "}
                                </div>
                                {"\n                "}
                              </F>
                            ))}
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </section>
                        {"\n            "}
                        <section style={S("display:flex;flex-direction:column;gap:12px")}>
                          {"\n              "}
                          <span style={S("font-size:18px;font-weight:600;padding:0 2px")}>
                            {"Bildirim metni"}
                          </span>
                          {"\n              "}
                          <div style={S("border:1px solid #E8EAE5;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:16px;background:#fff")}>
                            {"\n                "}
                            <div style={S("padding:14px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);display:flex;gap:12px;align-items:flex-start")}>
                              <span style={S("width:36px;height:36px;border-radius:10px;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);display:grid;place-items:center;font-weight:800;flex:none;overflow:hidden")}>
                                {ok(v.uygulamaSimgesi) ? <img src={v.uygulamaSimgesi} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block")} /> : c(v.siteBasHarf)}
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:12px;color:#6A6C6A")}>
                                  {"Önizleme"}
                                </span>
                                <span style={S("font-size:14px;font-weight:700;overflow-wrap:anywhere")}>
                                  {c(v.rd?.pvTitle)}
                                </span>
                                {ok(v.rd?.spot) ? (
                                  <>
                                    <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                                      {c(v.rd?.pvBody)}
                                    </span>
                                  </>
                                ) : null}
                              </span>
                            </div>
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </section>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </>
              ) : null}
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.hd?.open) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;flex-direction:column;gap:28px;animation:nfIn .3s ease both")}>
              {"\n      "}
              <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.hd?.close} style={S("height:44px;padding:0 18px 0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                  <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M15 6l-6 6 6 6"}></path>
                  </svg>
                  {c(v.hd?.back)}
                </button>
                <span style={S("flex:1")}></span>
                {L(v.hd?.actions).map(($a_26, __k26) => (
                  <F key={__k26}>
                    <button className={cx(H("hover", "filter:brightness(.96)"))} onClick={$a_26?.run} style={S(`height:44px;padding:0 20px;border-radius:999px;border:none;background:${a($a_26?.bg)};color:${a($a_26?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($a_26?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n      "}
              <div className={cx("nf-2")} style={S("display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:28px;align-items:center")}>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:14px;min-width:0")}>
                  {"\n          "}
                  <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                    <span style={S(`height:30px;padding:0 12px;border-radius:999px;background:${a(v.hd?.sBg)};color:${a(v.hd?.sFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a(v.hd?.sFg)}`)}></span>
                      {c(v.hd?.status)}
                    </span>
                    {ok(v.hd?.breaking) ? (
                      <>
                        <span style={S("height:30px;padding:0 12px;border-radius:999px;background:#FBE6E7;color:#A11F26;font-size:13px;font-weight:700;display:inline-flex;align-items:center")}>
                          {"Son dakika"}
                        </span>
                      </>
                    ) : null}
                  </div>
                  {"\n          "}
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:1;text-wrap:balance;overflow-wrap:anywhere")}>
                    {c(v.hd?.title)}
                  </span>
                  {"\n          "}
                  <span style={S("font-size:15px;color:#454745")}>
                    {c(v.hd?.meta)}
                  </span>
                  {"\n        "}
                </div>
                {"\n        "}
                <div style={S("padding:28px 22px;border-radius:28px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;gap:12px")}>
                  {"\n          "}
                  <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                    {"Okurun gördüğü"}
                  </span>
                  {"\n          "}
                  <div style={S("display:flex;gap:12px;padding:14px;border-radius:20px;background:#fff;box-shadow:0 2px 16px rgba(14,15,12,.06)")}>
                    {"\n            "}
                    <span style={S("width:40px;height:40px;border-radius:11px;background:var(--kb-ana, #163300);color:var(--kb-vurgu, #9FE870);display:grid;place-items:center;font-size:15px;font-weight:800;flex:none")}>
                      {c(v.hd?.siteIni)}
                    </span>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#6A6C6A")}>
                        <span>
                          {c(v.hd?.site)}
                        </span>
                        <span>
                          {c(v.hd?.pTime)}
                        </span>
                      </span>
                      <span style={S("font-size:15px;font-weight:700;line-height:1.3;overflow-wrap:anywhere")}>
                        {c(v.hd?.title)}
                      </span>
                      {ok(v.hd?.hasBody) ? (
                        <>
                          <span style={S("font-size:14px;line-height:1.4;color:#454745;overflow-wrap:anywhere")}>
                            {c(v.hd?.body)}
                          </span>
                        </>
                      ) : null}
                    </span>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px")}>
                {L(v.hd?.cards).map(($c_27, __k27) => (
                  <F key={__k27}>
                    <div style={S(`padding:22px;border-radius:28px;background:${a($c_27?.bg)};display:flex;flex-direction:column;gap:18px;min-width:0;min-height:148px;justify-content:space-between`)}>
                      <span style={S("font-size:15px;font-weight:600")}>
                        {c($c_27?.k)}
                      </span>
                      <span style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($c_27?.v)}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c($c_27?.d)}
                        </span>
                      </span>
                    </div>
                  </F>
                ))}
              </div>
              {"\n      "}
              {ok(v.hd?.hasProg) ? (
                <>
                  <div style={S("padding:20px 22px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;gap:12px")}>
                    <div style={S("display:flex;justify-content:space-between;gap:12px;font-size:15px")}>
                      <span style={S("font-weight:600")}>
                        {"Gönderim ilerlemesi"}
                      </span>
                      <span style={S("color:#454745")}>
                        {c(v.hd?.progTxt)}
                      </span>
                    </div>
                    <div style={S("height:8px;border-radius:999px;background:#E3E6E0;overflow:hidden")}>
                      <span style={S(`display:block;height:100%;width:${a(v.hd?.progW)};border-radius:999px;background:var(--kb-ana, #163300)`)}></span>
                    </div>
                  </div>
                </>
              ) : null}
              {"\n      "}
              <div className={cx("nf-2")} style={S("display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:40px;align-items:start")}>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:32px;min-width:0")}>
                  {"\n          "}
                  <section style={S("display:flex;flex-direction:column;gap:12px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                      {"Platformlar"}
                    </span>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column")}>
                      {"\n              "}
                      {L(v.hd?.plats).map(($p_28, __k28) => (
                        <F key={__k28}>
                          <div style={S("display:flex;align-items:center;gap:14px;padding:14px 2px;border-bottom:1px solid #F0F1EE")}>
                            <span style={S(`width:40px;height:40px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);background-image:url(${a($p_28?.logo)});background-size:50%;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                            <span style={S("flex:none;width:76px;font-size:15px;font-weight:600")}>
                              {c($p_28?.name)}
                            </span>
                            <span style={S("flex:1;height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                              <span style={S(`display:block;height:100%;width:${a($p_28?.w)};border-radius:999px;background:var(--kb-ana, #163300)`)}></span>
                            </span>
                            <span style={S("flex:none;min-width:72px;text-align:right;font-size:15px;font-weight:600")}>
                              {c($p_28?.n)}
                            </span>
                          </div>
                        </F>
                      ))}
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </section>
                  {"\n          "}
                  {ok(v.hd?.hasOpens) ? (
                    <>
                      {"\n          "}
                      <section style={S("display:flex;flex-direction:column;gap:12px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {"Ne zaman açıldı"}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {"\n              "}
                          {L(v.hd?.opens).map(($p_29, __k29) => (
                            <F key={__k29}>
                              <div style={S("display:flex;align-items:center;gap:14px;padding:12px 2px")}>
                                <span style={S("flex:none;width:96px;font-size:14px;color:#454745")}>
                                  {c($p_29?.k)}
                                </span>
                                <span style={S("flex:1;height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                                  <span style={S(`display:block;height:100%;width:${a($p_29?.w)};border-radius:999px;background:var(--kb-vurgu, #9FE870)`)}></span>
                                </span>
                                <span style={S("flex:none;min-width:92px;text-align:right;font-size:14px;font-weight:600")}>
                                  {c($p_29?.n)}
                                </span>
                              </div>
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </section>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:32px;min-width:0")}>
                  {"\n          "}
                  <section style={S("display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                      {"Ayrıntılar"}
                    </span>
                    <div style={S("display:flex;flex-direction:column")}>
                      {L(v.hd?.rows).map(($r_30, __k30) => (
                        <F key={__k30}>
                          <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:14px 2px;border-bottom:1px solid #F0F1EE")}>
                            <span style={S("flex:none;font-size:14px;color:#454745")}>
                              {c($r_30?.k)}
                            </span>
                            <span style={S(`min-width:0;text-align:right;font-size:15px;font-weight:600;overflow-wrap:anywhere;font-family:${a($r_30?.ff)}`)}>
                              {c($r_30?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                  </section>
                  {"\n          "}
                  <section style={S("display:flex;flex-direction:column;gap:12px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                      {c(v.hd?.byTitle)}
                    </span>
                    {"\n            "}
                    <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.hd?.byGo} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer;transition:background .2s")}>
                      {"\n              "}
                      <span style={S(`width:48px;height:48px;border-radius:999px;background:${a(v.hd?.byColor)};color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:15px;font-weight:800;flex:none`)}>
                        {ok(v.hd?.byUser) ? (
                          <>
                            <span>
                              {c(v.hd?.byIni)}
                            </span>
                          </>
                        ) : null}
                        {ok(v.hd?.byRule) ? (
                          <>
                            <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M13 2L4 14h7l-1 8 9-12h-7z"}></path>
                            </svg>
                          </>
                        ) : null}
                      </span>
                      {"\n              "}
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:16px;font-weight:700")}>
                          {c(v.hd?.byName)}
                        </span>
                        <span style={S("font-size:13px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c(v.hd?.bySub)}
                        </span>
                      </span>
                      {"\n              "}
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                        <path d={"M9 6l6 6-6 6"}></path>
                      </svg>
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </section>
                  {"\n        "}
                </div>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.tSet) ? (
          <>
            {/* 55: Bildirim kutusu türleri kendi sayfasında (giriş kartı otomatik kuralların üstünde) */}
            <div style={S("margin-bottom:20px")}>
              <Dc ad="AltyapiKartlari" grup={"push"} db={v.db} api={v.api} />
            </div>
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:start")}>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                {"\n        "}
                <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.openTypes} style={S("display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:24px;border:1px solid #E8EAE5;background:#fff;box-shadow:0 2px 12px rgba(14,15,12,.04);cursor:pointer;text-align:left")}>
                  <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                    <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M4 6h16M4 12h16M4 18h10M18 16l2 2 3-4"}></path>
                    </svg>
                  </span>
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                      {"Bildirim kutusu türleri"}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {"Her bildirimin kime ve hangi kanaldan gideceği"}
                    </span>
                  </span>
                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M9 6l6 6-6 6"}></path>
                  </svg>
                </button>
                <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.openRules} style={S("display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:24px;border:1px solid #E8EAE5;background:#fff;box-shadow:0 2px 12px rgba(14,15,12,.04);cursor:pointer;text-align:left")}>
                  {"\n          "}
                  <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-yumusak, #E2F6D5);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                    <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M13 2L4 14h7l-1 8 9-12h-7z"}></path>
                    </svg>
                  </span>
                  {"\n          "}
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                      {"Otomatik kurallar"}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {c(v.rulesSum)}
                    </span>
                  </span>
                  {"\n          "}
                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M9 6l6 6-6 6"}></path>
                  </svg>
                  {"\n        "}
                </button>
                {"\n        "}
                <section style={S("display:flex;flex-direction:column;gap:12px")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:2px;padding:0 2px")}>
                    <span style={S("font-size:18px;font-weight:600")}>
                      {"Platformlar"}
                    </span>
                  </div>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px")}>
                    {"\n            "}
                    {L(v.cf?.plats).map(($p_31, __k31) => (
                      <F key={__k31}>
                        {"\n              "}
                        <div className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={$p_31?.toggle} style={S(`display:flex;flex-direction:column;gap:18px;padding:18px;border-radius:24px;border:2px solid ${a($p_31?.bd)};background:${a($p_31?.bg)};cursor:pointer;transition:border-color .2s,background .2s`)}>
                          {"\n                "}
                          <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                            <span style={S(`width:48px;height:48px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_31?.logo)});background-size:56%;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                            <button type={"button"} role={"switch"} aria-checked={$p_31?.on} aria-label={$p_31?.name} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($p_31?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                              <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($p_31?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                            </button>
                          </div>
                          {"\n                "}
                          <span style={S("display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c($p_31?.short)}
                            </span>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1")}>
                              {c($p_31?.count)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A")}>
                              {c($p_31?.state)}
                            </span>
                          </span>
                          {"\n              "}
                        </div>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </section>
                {"\n        "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px")}>
                  {"\n          "}
                  <div style={S("padding:14px 16px 6px;font-size:18px;font-weight:600")}>
                    {"Gönderim"}
                  </div>
                  {"\n          "}
                  {L(v.cf?.send).map(($r_32, __k32) => (
                    <F key={__k32}>
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_32?.run} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                        <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_32?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600")}>
                            {c($r_32?.label)}
                          </span>
                        </span>
                        {ok($r_32?.isPick) ? (
                          <>
                            <span style={S("flex:none;max-width:46%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($r_32?.val)}
                            </span>
                            <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </>
                        ) : null}
                        {ok($r_32?.isToggle) ? (
                          <>
                            <button type={"button"} role={"switch"} aria-checked={$r_32?.on} aria-label={$r_32?.label} onClick={$r_32?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_32?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                              <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_32?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                            </button>
                          </>
                        ) : null}
                      </div>
                    </F>
                  ))}
                  {"\n        "}
                </section>
                {"\n        "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:18px 20px;display:flex;align-items:center;gap:14px;flex-wrap:wrap")}>
                  {"\n          "}
                  <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-yumusak, #E2F6D5);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M22 2L11 13M22 2l-7 20-4-9-9-4z"}></path>
                    </svg>
                  </span>
                  {"\n          "}
                  <span style={S("flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:700")}>
                      {"Deneme bildirimi"}
                    </span>
                  </span>
                  {"\n          "}
                  <button onClick={v.cf?.openTest} style={S("height:44px;padding:0 20px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Deneme gönder"}
                  </button>
                  {"\n        "}
                </section>
                {"\n      "}
              </div>
              {"\n      "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px;min-width:0")}>
                {"\n        "}
                <div style={S("padding:14px 16px 4px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:18px;font-weight:600")}>
                    {"Sitedeki izin daveti"}
                  </span>
                  <span style={S("font-size:13px;color:#454745")}>
                    {"Okura bildirim izni soran pencere."}
                  </span>
                </div>
                {"\n        "}
                <div style={S("margin:12px 16px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);padding:18px;display:flex;justify-content:center")}>
                  {"\n          "}
                  <div style={S("width:100%;max-width:320px;background:#fff;border-radius:18px;box-shadow:0 10px 30px rgba(14,15,12,.12);padding:16px;display:flex;flex-direction:column;gap:12px")}>
                    {"\n            "}
                    <div style={S("display:flex;gap:10px;align-items:center")}>
                      <span style={S("width:36px;height:36px;border-radius:10px;background:var(--kb-ana, #163300);color:var(--kb-vurgu, #9FE870);display:grid;place-items:center;font-weight:800;flex:none;overflow:hidden")}>
                        {ok(v.uygulamaSimgesi) ? <img src={v.uygulamaSimgesi} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block")} /> : c(v.siteBasHarf)}
                      </span>
                      <span style={S("display:flex;flex-direction:column")}>
                        <span style={S("font-size:14px;font-weight:700")}>
                          {"Son dakikaları kaçırma"}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {"Önemli haberlerde haber verelim"}
                        </span>
                      </span>
                    </div>
                    {"\n            "}
                    <div style={S("display:flex;gap:8px")}>
                      <span style={S("flex:1;height:36px;border-radius:999px;background:var(--kb-notr, #EDF0EA);display:grid;place-items:center;font-size:13px;font-weight:600;color:var(--kb-ana, #163300)")}>
                        {"Şimdi değil"}
                      </span>
                      <span style={S("flex:1;height:36px;border-radius:999px;background:var(--kb-vurgu, #9FE870);display:grid;place-items:center;font-size:13px;font-weight:600;color:var(--kb-ana, #163300)")}>
                        {"İzin ver"}
                      </span>
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n        "}
                {L(v.cf?.prompt).map(($r_33, __k33) => (
                  <F key={__k33}>
                    <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_33?.run} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                      <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                        <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$r_33?.icon}></path>
                        </svg>
                      </span>
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c($r_33?.label)}
                        </span>
                      </span>
                      {ok($r_33?.isPick) ? (
                        <>
                          <span style={S("flex:none;max-width:46%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($r_33?.val)}
                          </span>
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                        </>
                      ) : null}
                      {ok($r_33?.isToggle) ? (
                        <>
                          <button type={"button"} role={"switch"} aria-checked={$r_33?.on} aria-label={$r_33?.label} onClick={$r_33?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_33?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_33?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                        </>
                      ) : null}
                    </div>
                  </F>
                ))}
                {"\n      "}
              </section>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.sp?.open) ? (
          <>
            {"\n    "}
            <div data-flow={"1"} onClick={v.sp?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              {"\n      "}
              <div className={cx("kb-pencere")} onClick={v.stopR} role={"dialog"} aria-modal={"true"} aria-label={v.sp?.title} style={S("width:100%;max-width:480px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:nfIn .3s ease both")}>
                {"\n        "}
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1;text-wrap:balance")}>
                      {c(v.sp?.title)}
                    </span>
                  </span>
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.sp?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {"\n        "}
                {ok(v.sp?.isOpts) ? (
                  <>
                    {"\n          "}
                    <div role={"radiogroup"} aria-label={v.sp?.title} style={S("display:flex;flex-direction:column;gap:8px")}>
                      {"\n            "}
                      {L(v.sp?.opts).map(($o_34, __k34) => (
                        <F key={__k34}>
                          {"\n              "}
                          <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} type={"button"} role={"radio"} aria-checked={$o_34?.on} onClick={$o_34?.pick} style={S(`display:flex;align-items:center;gap:14px;min-height:60px;padding:12px 18px;border-radius:18px;border:2px solid ${a($o_34?.bd)};background:${a($o_34?.bg)};cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s`)}>
                            {"\n                "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:16px;font-weight:600;color:#0E0F0C")}>
                                {c($o_34?.label)}
                              </span>
                            </span>
                            {"\n                "}
                            <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($o_34?.rb)};display:grid;place-items:center;flex:none`)}>
                              <span style={S(`width:12px;height:12px;border-radius:999px;background:var(--kb-ana, #163300);opacity:${a($o_34?.ro)};transition:opacity .2s`)}></span>
                            </span>
                            {"\n              "}
                          </button>
                          {"\n            "}
                        </F>
                      ))}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok(v.sp?.isQuiet) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px")}>
                      {"\n            "}
                      <label style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Başlangıç"}
                        </span>
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} type={"time"} value={a(v.sp?.from)} onChange={v.sp?.onFrom} style={S("height:56px;width:100%;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;font-family:inherit;outline:none;background:#fff;color:#0E0F0C")} />
                      </label>
                      {"\n            "}
                      <label style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Bitiş"}
                        </span>
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} type={"time"} value={a(v.sp?.to)} onChange={v.sp?.onTo} style={S("height:56px;width:100%;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;font-family:inherit;outline:none;background:#fff;color:#0E0F0C")} />
                      </label>
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:13px;color:#454745")}>
                        {"Hazır aralıklar"}
                      </span>
                      <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                        {L(v.sp?.presets).map(($q_35, __k35) => (
                          <F key={__k35}>
                            <button type={"button"} onClick={$q_35?.pick} style={S(`height:38px;padding:0 14px;border-radius:999px;border:1px solid ${a($q_35?.bd)};background:${a($q_35?.bg)};color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                              {c($q_35?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n          "}
                    <div style={S("padding:14px 16px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4);font-size:13px;line-height:1.45;color:#454745")}>
                      {c(v.sp?.quietNote)}
                    </div>
                    {"\n          "}
                    <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.sp?.save} style={S("height:54px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Kaydet"}
                    </button>
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok(v.sp?.isTest) ? (
                  <>
                    {"\n          "}
                    <label style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Cihaz jetonu"}
                      </span>
                      <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.sp?.token)} onChange={v.sp?.onToken} placeholder={"FCM / APNs / Web Push jetonu"} autoComplete={"off"} style={S(`height:56px;width:100%;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;font-family:inherit;outline:none;background:#fff;color:#0E0F0C;font-family:ui-monospace,Menlo,monospace;font-size:14px;border-color:${a(v.sp?.tokBd)}`)} />
                      {ok(v.sp?.tokErr) ? (
                        <>
                          <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                            {"Geçerli bir jeton gir (en az 20 karakter)."}
                          </span>
                        </>
                      ) : null}
                    </label>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:13px;color:#454745")}>
                        {"Ya da kayıtlı bir cihaz seç"}
                      </span>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:6px")}>
                        {L(v.sp?.devs).map(($d_36, __k36) => (
                          <F key={__k36}>
                            <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} type={"button"} onClick={$d_36?.pick} style={S(`display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;border:2px solid ${a($d_36?.bd)};background:${a($d_36?.bg)};cursor:pointer;text-align:left;font-family:inherit`)}>
                              <span style={S(`width:36px;height:36px;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($d_36?.logo)});background-size:56%;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                <span style={S("font-size:14px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($d_36?.title)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($d_36?.sub)}
                                </span>
                              </span>
                            </button>
                          </F>
                        ))}
                      </div>
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div style={S("padding:14px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);display:flex;gap:12px;align-items:flex-start")}>
                      <span style={S("width:36px;height:36px;border-radius:10px;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);display:grid;place-items:center;font-weight:800;flex:none;overflow:hidden")}>
                        {ok(v.uygulamaSimgesi) ? <img src={v.uygulamaSimgesi} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block")} /> : c(v.siteBasHarf)}
                      </span>
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {"Gidecek bildirim"}
                        </span>
                        <span style={S("font-size:14px;font-weight:700")}>
                          {"Deneme bildirimi"}
                        </span>
                        <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                          {"Bunu görüyorsan bildirimler çalışıyor."}
                        </span>
                      </span>
                    </div>
                    {"\n          "}
                    <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.sp?.send} style={S("height:54px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Gönder"}
                    </button>
                    {"\n        "}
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
      {"\n\n"}
      {ok(v.dd?.open) ? (
        <>
          {"\n  "}
          <div style={S("display:flex;flex-direction:column;gap:32px;animation:nfIn .3s ease both;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
            {"\n    "}
            <div style={S("display:flex")}>
              <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.dd?.close} style={S("height:44px;padding:0 18px 0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M15 6l-6 6 6 6"}></path>
                </svg>
                {c(v.dd?.back)}
              </button>
            </div>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:24px 32px;flex-wrap:wrap")}>
              {"\n      "}
              <div style={S("flex:1;min-width:min(100%,320px);display:flex;align-items:center;gap:20px")}>
                {"\n        "}
                <span style={S("width:88px;height:88px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                  {ok(v.dd?.hero?.hasImg) ? (
                    <>
                      <img src={v.dd?.hero?.img} alt={""} style={S("width:44px;height:44px;object-fit:contain;display:block")} />
                    </>
                  ) : null}
                  {ok(v.dd?.hero?.noImg) ? (
                    <>
                      <svg aria-hidden={"true"} width={"36"} height={"36"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={v.dd?.hero?.icon}></path>
                      </svg>
                    </>
                  ) : null}
                </span>
                {"\n        "}
                <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:10px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1;overflow-wrap:anywhere")}>
                    {c(v.dd?.client)}
                  </span>
                  <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                    <span style={S(`height:30px;padding:0 12px;border-radius:999px;background:${a(v.dd?.sBg)};color:${a(v.dd?.sFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a(v.dd?.sFg)}`)}></span>
                      {c(v.dd?.status)}
                    </span>
                    <span style={S("font-size:15px;color:#454745")}>
                      {c(v.dd?.meta)}
                    </span>
                  </div>
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:flex;gap:8px 12px;flex-wrap:wrap")}>
                {"\n        "}
                {L(v.dd?.quick).map(($q_37, __k37) => (
                  <F key={__k37}>
                    <button onClick={$q_37?.run} style={S("width:76px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;border:none;background:transparent;cursor:pointer;font-family:inherit")}>
                      <span className={cx(H("hover", "filter:brightness(.95);transform:scale(1.04)"))} style={S(`width:56px;height:56px;border-radius:999px;background:${a($q_37?.bg)};color:${a($q_37?.fg)};display:grid;place-items:center;transition:filter .2s,transform .2s`)}>
                        <svg aria-hidden={"true"} width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$q_37?.icon}></path>
                        </svg>
                      </span>
                      <span style={S("font-size:13px;font-weight:600;line-height:1.2;color:#0E0F0C;text-align:center")}>
                        {c($q_37?.label)}
                      </span>
                    </button>
                  </F>
                ))}
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            {ok(v.dd?.hasNote) ? (
              <>
                <div style={S(`display:flex;align-items:center;gap:12px;padding:16px 20px;border-radius:20px;background:${a(v.dd?.sBg)};font-size:15px;line-height:1.45;color:#0E0F0C`)}>
                  <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.dd?.sFg)};flex:none`)}></span>
                </div>
              </>
            ) : null}
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px")}>
              {L(v.dd?.cards).map(($c_38, __k38) => (
                <F key={__k38}>
                  <div style={S(`padding:22px;border-radius:28px;background:${a($c_38?.bg)};display:flex;flex-direction:column;gap:18px;min-width:0;min-height:148px;justify-content:space-between`)}>
                    <span style={S("font-size:15px;font-weight:600")}>
                      {c($c_38?.k)}
                    </span>
                    <span style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($c_38?.v)}
                      </span>
                      <span style={S("font-size:13px;color:#454745")}>
                        {c($c_38?.d)}
                      </span>
                    </span>
                  </div>
                </F>
              ))}
            </div>
            {"\n    "}
            <div className={cx("nf-2")} style={S("display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:48px;align-items:start")}>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:4px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                    {"Cihaz bilgileri"}
                  </span>
                  <span style={S("font-size:14px;color:#454745")}>
                    {"Bilgiler okurun cihazından gelir."}
                  </span>
                </div>
                {"\n        "}
                {L(v.dd?.groups).map(($g_39, __k39) => (
                  <F key={__k39}>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;padding-top:16px")}>
                      {"\n            "}
                      <span style={S("font-size:14px;font-weight:600;color:#454745;padding:0 10px 4px")}>
                        {c($g_39?.title)}
                      </span>
                      {"\n            "}
                      {L($g_39?.rows).map(($r_40, __k40) => (
                        <F key={__k40}>
                          <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;align-items:center;gap:16px;padding:12px 10px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                            {"\n              "}
                            <span style={S("width:48px;height:48px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                              {ok($r_40?.hasImg) ? (
                                <>
                                  <img src={$r_40?.img} alt={""} style={S("width:24px;height:24px;object-fit:contain;display:block")} />
                                </>
                              ) : null}
                              {ok($r_40?.noImg) ? (
                                <>
                                  <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$r_40?.icon}></path>
                                  </svg>
                                </>
                              ) : null}
                            </span>
                            {"\n              "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:13px;color:#454745")}>
                                {c($r_40?.k)}
                              </span>
                              <span style={S(`font-size:16px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:${a($r_40?.ff)}`)}>
                                {c($r_40?.v)}
                              </span>
                            </span>
                            {"\n              "}
                            {ok($r_40?.canCopy) ? (
                              <>
                                <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={$r_40?.copy} aria-label={`${a($r_40?.k)} kopyala`} title={"Kopyala"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                                  <svg aria-hidden={"true"} width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M9 9h11v11H9zM5 15H4V4h11v1"}></path>
                                  </svg>
                                </button>
                              </>
                            ) : null}
                            {"\n              "}
                            <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                            {"\n            "}
                          </div>
                        </F>
                      ))}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </F>
                ))}
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:36px;min-width:0")}>
                {"\n        "}
                <section style={S("display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                    {"Bildirim ayarları"}
                  </span>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column")}>
                    {"\n            "}
                    {L(v.dd?.sets).map(($t_41, __k41) => (
                      <F key={__k41}>
                        <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$t_41?.toggle} style={S(`display:flex;align-items:center;gap:14px;padding:14px 8px;border-radius:16px;cursor:${a($t_41?.cur)};opacity:${a($t_41?.op)};transition:background .2s`)}>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {c($t_41?.label)}
                            </span>
                          </span>
                          <button type={"button"} role={"switch"} aria-checked={$t_41?.on} aria-label={$t_41?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_41?.track)};padding:3px;cursor:inherit;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_41?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                        </div>
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </section>
                {"\n        "}
                <section style={S("display:flex;flex-direction:column;gap:12px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                    {"Hesap"}
                  </span>
                  {"\n          "}
                  <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.dd?.goUser} style={S(`display:flex;align-items:center;gap:14px;padding:16px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);cursor:${a(v.dd?.uCur)};transition:background .2s`)}>
                    {"\n            "}
                    <span style={S(`width:48px;height:48px;border-radius:999px;background:${a(v.dd?.uColor)};display:grid;place-items:center;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                      {c(v.dd?.uL)}
                    </span>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:700")}>
                        {c(v.dd?.uName)}
                      </span>
                      <span style={S("font-size:13px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                        {c(v.dd?.uSub)}
                      </span>
                    </span>
                    {"\n            "}
                    {ok(v.dd?.hasUser) ? (
                      <>
                        <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M9 6l6 6-6 6"}></path>
                        </svg>
                      </>
                    ) : null}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </section>
                {"\n        "}
                <section style={S("display:flex;flex-direction:column;gap:14px")}>
                  {"\n          "}
                  <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                      {"Son 7 gün"}
                    </span>
                    <span style={S("display:flex;gap:14px;font-size:13px;color:#454745")}>
                      <span style={S("display:inline-flex;align-items:center;gap:6px")}>
                        <span style={S("width:10px;height:10px;border-radius:3px;background:var(--kb-orta, #CDE8BE)")}></span>
                        {"Ulaşan"}
                      </span>
                      <span style={S("display:inline-flex;align-items:center;gap:6px")}>
                        <span style={S("width:10px;height:10px;border-radius:3px;background:var(--kb-ana, #163300)")}></span>
                        {"Ulaşmayan"}
                      </span>
                    </span>
                  </div>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;padding:20px 16px 14px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4)")}>
                    {"\n            "}
                    {L(v.dd?.days).map(($c_42, __k42) => (
                      <F key={__k42}>
                        <div title={$c_42?.tip} style={S("display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0")}>
                          <span style={S("font-size:12px;font-weight:600;color:#454745")}>
                            {c($c_42?.r)}
                          </span>
                          <div style={S("height:120px;display:flex;align-items:flex-end;gap:4px")}>
                            <span style={S(`width:14px;height:${a($c_42?.rh)};border-radius:6px 6px 2px 2px;background:var(--kb-orta, #CDE8BE)`)}></span>
                            <span style={S(`width:14px;height:${a($c_42?.oh)};border-radius:6px 6px 2px 2px;background:var(--kb-ana, #163300)`)}></span>
                          </div>
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {c($c_42?.day)}
                          </span>
                        </div>
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </section>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            <div>
              {"\n      "}
              <section style={S("display:flex;flex-direction:column;gap:8px")}>
                <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                  {"Son bildirimler"}
                </span>
                {"\n          "}
                <div style={S("display:flex;flex-direction:column")}>
                  {"\n            "}
                  {L(v.dd?.recent).map(($r_43, __k43) => (
                    <F key={__k43}>
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_43?.open} style={S("display:flex;align-items:center;gap:14px;padding:14px 8px;border-radius:16px;cursor:pointer;transition:background .2s")}>
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($r_43?.bg)};color:${a($r_43?.c)};display:grid;place-items:center;flex:none`)}>
                          <svg aria-hidden={"true"} width={"17"} height={"17"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_43?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($r_43?.t)}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c($r_43?.time)}
                          </span>
                        </span>
                        <span style={S(`font-size:13px;font-weight:700;color:${a($r_43?.c)};white-space:nowrap`)}>
                          {c($r_43?.s)}
                        </span>
                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M9 6l6 6-6 6"}></path>
                        </svg>
                      </div>
                    </F>
                  ))}
                  {"\n          "}
                </div>
                {"\n        "}
              </section>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </>
      ) : null}
      {"\n"}
      {"\n"}
    </>
  );
}
