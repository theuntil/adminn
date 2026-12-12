// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← NewsInsight.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function NewsInsightSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-NewsInsight" precedence="dc">{"@keyframes niIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n  "}
        <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap")}>
          {"\n    "}
          <button onClick={v.openNews} style={S("flex:1;min-width:260px;display:flex;align-items:center;gap:12px;padding:10px 14px 10px 10px;border-radius:20px;border:1px solid #E8EAE5;background:#fff;cursor:pointer;text-align:left")}>
            {"\n      "}
            <span style={S(`width:56px;height:42px;border-radius:12px;background:#EDF0EA;background-image:url(${a(v.cover)});background-size:cover;background-position:center;flex:none`)}></span>
            {"\n      "}
            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
              <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                {c(v.title)}
              </span>
              <span style={S("font-size:12px;color:#6A6C6A")}>
                {c(v.sub)}
              </span>
            </span>
            {"\n    "}
          </button>
          {"\n    "}
          <div style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:#EDF0EA;overflow-x:auto;max-width:100%")}>
            {"\n      "}
            {L(v.tabs).map(($t_1, __k1) => (
              <F key={__k1}>
                <button onClick={$t_1?.pick} style={S(`flex:none;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($t_1?.bg)};color:${a($t_1?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                  {c($t_1?.label)}
                </button>
              </F>
            ))}
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        {ok(v.isStats) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              <span style={S("font-size:14px;font-weight:600;color:#454745")}>
                {"Zaman aralığı"}
              </span>
              <div style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:4px;overflow-x:auto;max-width:100%")}>
                {L(v.rngs).map(($r_2, __k2) => (
                  <F key={__k2}>
                    <button onClick={$r_2?.pick} style={S(`flex:none;height:38px;padding:0 16px;border-radius:999px;border:none;background:${a($r_2?.bg)};color:${a($r_2?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($r_2?.label)}
                    </button>
                  </F>
                ))}
              </div>
            </div>
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;animation:niIn .3s ease both")}>
              {"\n      "}
              {L(v.kpis).map(($k_3, __k3) => (
                <F key={__k3}>
                  <div style={S("background:#fff;border:1px solid #E8EAE5;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-size:13px;color:#454745")}>
                      {c($k_3?.k)}
                    </span>
                    <span style={S("font-size:26px;font-weight:800;letter-spacing:-0.03em")}>
                      {c($k_3?.v)}
                    </span>
                    <span style={S("align-self:flex-start;height:22px;padding:0 8px;border-radius:999px;background:#E2F6D5;color:#163300;font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis")}>
                      {c($k_3?.d)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n    "}
            </div>
            {"\n    "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px")}>
              {"\n      "}
              <div style={S("display:flex;align-items:center;gap:10px")}>
                <span style={S("flex:1;font-size:18px;font-weight:600")}>
                  {"Okunma"}
                </span>
                <span style={S("font-size:13px;color:#6A6C6A")}>
                  {c(v.rngLabel)}
                </span>
              </div>
              {"\n      "}
              <svg width={"100%"} height={"200"} viewBox={"0 0 600 200"} preserveAspectRatio={"none"} style={S("display:block")}>
                <path d={v.chart?.area} fill={"#E2F6D5"}></path>
                <path d={v.chart?.line} fill={"none"} stroke={"#163300"} strokeWidth={"2.5"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
              </svg>
              {"\n      "}
              <div style={S("display:flex;justify-content:space-between;font-size:12px;color:#6A6C6A")}>
                {L(v.chart?.ticks).map(($t_4, __k4) => (
                  <F key={__k4}>
                    <span>
                      {c($t_4)}
                    </span>
                  </F>
                ))}
              </div>
              {"\n    "}
            </section>
            {"\n    "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px")}>
              {"\n      "}
              {L(v.breakdowns).map(($b_5, __k5) => (
                <F key={__k5}>
                  {"\n        "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px")}>
                    {"\n          "}
                    <span style={S("font-size:16px;font-weight:600")}>
                      {c($b_5?.title)}
                    </span>
                    {"\n          "}
                    {L($b_5?.rows).map(($r_6, __k6) => (
                      <F key={__k6}>
                        <div style={S("display:flex;flex-direction:column;gap:6px")}>
                          <div style={S("display:flex;justify-content:space-between;font-size:14px")}>
                            <span style={S("font-weight:600")}>
                              {c($r_6?.k)}
                            </span>
                            <span style={S("color:#454745")}>
                              {c($r_6?.v)}
                            </span>
                          </div>
                          <div style={S("height:8px;border-radius:999px;background:#EDF0EA;overflow:hidden")}>
                            <div style={S(`height:100%;width:${a($r_6?.w)};background:${a($r_6?.c)};border-radius:999px`)}></div>
                          </div>
                        </div>
                      </F>
                    ))}
                    {"\n        "}
                  </section>
                  {"\n      "}
                </F>
              ))}
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {ok(v.isList) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n      "}
              <label style={S("flex:1;min-width:220px;display:flex;align-items:center;gap:10px;height:46px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                <input value={a(v.q)} onChange={v.onQ} placeholder={"İsim, e-posta veya şehir ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
              </label>
              {"\n      "}
              <span style={S("font-size:13px;color:#454745")}>
                {c(v.listNote)}
              </span>
              {"\n    "}
            </div>
            {"\n    "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px;animation:niIn .3s ease both")}>
              {"\n      "}
              {L(v.people).map(($p_7, __k7) => (
                <F key={__k7}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$p_7?.open} style={S(`width:100%;display:flex;align-items:center;gap:14px;padding:12px 14px;border:none;border-radius:16px;background:transparent;cursor:${a($p_7?.cur)};text-align:left`)}>
                    {"\n          "}
                    <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($p_7?.color)};display:grid;place-items:center;font-weight:800;font-size:14px;color:#163300;flex:none`)}>
                      {c($p_7?.l)}
                    </span>
                    {"\n          "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:15px;font-weight:600")}>
                        {c($p_7?.name)}
                      </span>
                      <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($p_7?.sub)}
                      </span>
                    </span>
                    {"\n          "}
                    <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap")}>
                      {c($p_7?.time)}
                    </span>
                    {"\n        "}
                  </button>
                  {"\n      "}
                </F>
              ))}
              {"\n      "}
              {ok(v.noPeople) ? (
                <>
                  <div style={S("padding:32px;text-align:center;font-size:15px;color:#6A6C6A")}>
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
        {ok(v.isComments) ? (
          <>
            {"\n    "}
            <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
              {L(v.cf).map(($f_8, __k8) => (
                <F key={__k8}>
                  <button onClick={$f_8?.pick} style={S(`height:38px;padding:0 14px;border-radius:999px;border:1px solid ${a($f_8?.bd)};background:${a($f_8?.bg)};color:${a($f_8?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                    {c($f_8?.label)}
                    {" "}
                    <span style={S("opacity:.6")}>
                      {c($f_8?.n)}
                    </span>
                  </button>
                </F>
              ))}
            </div>
            {"\n    "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px;animation:niIn .3s ease both")}>
              {"\n      "}
              {L(v.comments).map(($c_9, __k9) => (
                <F key={__k9}>
                  {"\n        "}
                  <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;gap:14px;padding:16px;border-radius:16px")}>
                    {"\n          "}
                    <button onClick={$c_9?.openUser} style={S(`width:44px;height:44px;border-radius:999px;border:none;background:${a($c_9?.color)};display:grid;place-items:center;font-weight:800;font-size:14px;color:#163300;flex:none;cursor:pointer`)}>
                      {c($c_9?.l)}
                    </button>
                    {"\n          "}
                    <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                      {"\n            "}
                      <div style={S("display:flex;align-items:center;gap:8px;flex-wrap:wrap")}>
                        <button onClick={$c_9?.openUser} style={S("border:none;background:transparent;padding:0;font-size:15px;font-weight:700;color:#0E0F0C;cursor:pointer")}>
                          {c($c_9?.name)}
                        </button>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c($c_9?.time)}
                          {" önce · ♥ "}
                          {c($c_9?.likes)}
                        </span>
                        <span style={S(`height:22px;padding:0 8px;border-radius:999px;background:${a($c_9?.sBg)};color:${a($c_9?.sFg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center`)}>
                          {c($c_9?.status)}
                        </span>
                      </div>
                      {"\n            "}
                      <span style={S("font-size:15px;line-height:1.55")}>
                        {c($c_9?.text)}
                      </span>
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;gap:6px;flex:none")}>
                      {"\n            "}
                      {ok($c_9?.canApprove) ? (
                        <>
                          <button onClick={$c_9?.approve} title={"Onayla"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:#E2F6D5;color:#163300;cursor:pointer;font-weight:800")}>
                            {"✓"}
                          </button>
                        </>
                      ) : null}
                      {"\n            "}
                      <button onClick={$c_9?.del} title={"Sil"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:#FBE6E7;color:#CB272F;display:grid;place-items:center;cursor:pointer")}>
                        <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                        </svg>
                      </button>
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </F>
              ))}
              {"\n      "}
              {ok(v.noComments) ? (
                <>
                  <div style={S("padding:32px;text-align:center;font-size:15px;color:#6A6C6A")}>
                    {"Bu filtrede yorum yok."}
                  </div>
                </>
              ) : null}
              {"\n    "}
            </section>
            {"\n  "}
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
