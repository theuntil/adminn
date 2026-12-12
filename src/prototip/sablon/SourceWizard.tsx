// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← SourceWizard.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function SourceWizardSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-SourceWizard" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes swIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n@keyframes swFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(3deg)}}\n@keyframes swSpin{to{transform:rotate(360deg)}}\n@keyframes swPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:50;background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:swIn .35s ease both")}>
        {"\n  "}
        <div data-step={v.stp?.key} style={S("flex:1;overflow:auto")}>
          {"\n"}
          <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:12px;min-width:170px")}>
              {"\n      "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.close} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M6 6l12 12M18 6 6 18"}></path>
                </svg>
              </button>
              {"\n      "}
              <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                {"Yeni haber kaynağı"}
              </span>
              {"\n    "}
            </div>
            {"\n    "}
            <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.stp?.total} aria-valuenow={v.stp?.now} aria-valuetext={v.stp?.text} style={S(`width:min(${a(v.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
              {"\n      "}
              <div style={S("position:relative;height:6px")}>
                <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                <span style={S(`position:absolute;left:${a(v.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
              </div>
              {"\n      "}
              <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                <div style={S(`display:flex;justify-content:space-between;width:${a(v.stp?.sw)};transform:${a(v.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                  {L(v.stp?.dots).map(($dt_1, __k1) => (
                    <F key={__k1}>
                      <span className={cx("fl-lab")} data-on={$dt_1?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_1?.lw)};color:${a($dt_1?.lc)};opacity:${a($dt_1?.op)};pointer-events:${a($dt_1?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                        {c($dt_1?.label)}
                      </span>
                    </F>
                  ))}
                </div>
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            <div style={S("justify-self:end;min-width:170px")}></div>
            {"\n  "}
          </div>
          {"\n\n    "}
          <div style={S(`max-width:640px;margin:0 auto;padding:36px 24px 60px;display:flex;flex-direction:column;gap:28px;box-sizing:border-box;min-height:${a(v.fill?.h)};justify-content:${a(v.fill?.jc)}`)}>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
              {"\n        "}
              {ok(v.head?.hasIcon) ? (
                <>
                  <img src={v.head?.icon} alt={""} style={S("width:176px;height:176px;object-fit:contain;animation:swFloat 5s ease-in-out infinite")} />
                </>
              ) : null}
              {"\n        "}
              {ok(v.s5) ? (
                <>
                  <span style={S(`width:128px;height:128px;margin-bottom:10px;border-radius:36px;background:${a(v.done?.tile)};display:grid;place-items:center;font-weight:800;font-size:38px;color:#163300;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06);animation:swPop .6s cubic-bezier(.2,.8,.2,1) both`)}>
                    {ok(v.done?.hasLogo) ? (
                      <>
                        <img src={v.done?.logo} alt={""} style={S("width:84px;height:84px;object-fit:contain")} />
                      </>
                    ) : null}
                    {ok(v.done?.noLogo) ? (
                      <>
                        {c(v.done?.ini)}
                      </>
                    ) : null}
                  </span>
                </>
              ) : null}
              {"\n        "}
              <h1 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:60px;line-height:.92;font-weight:400;text-wrap:balance")}>
                {c(v.head?.t)}
              </h1>
              {"\n        "}
              <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745;width:100%;max-width:560px;text-wrap:balance")}>
                {c(v.head?.s)}
              </p>
              {"\n      "}
            </div>
            {"\n\n      "}
            {ok(v.s1) ? (
              <>
                {"\n        "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;animation:swIn .4s ease both")}>
                  {"\n          "}
                  {L(v.providers).map(($p_2, __k2) => (
                    <F key={__k2}>
                      {"\n            "}
                      <button className={cx(H("hover", "border-color:#163300"))} onClick={$p_2?.pick} style={S(`display:flex;align-items:center;gap:16px;padding:18px;border-radius:24px;border:2px solid ${a($p_2?.ring)};background:${a($p_2?.bg)};text-align:left;cursor:pointer;transition:border-color .2s,background .2s`)}>
                        {"\n              "}
                        <span style={S(`width:60px;height:60px;border-radius:18px;background:${a($p_2?.tile)};display:grid;place-items:center;flex:none;overflow:hidden`)}>
                          {"\n                "}
                          {ok($p_2?.hasLogo) ? (
                            <>
                              <img src={$p_2?.logo} alt={""} style={S("width:40px;height:40px;object-fit:contain")} />
                            </>
                          ) : null}
                          {"\n                "}
                          {ok($p_2?.noLogo) ? (
                            <>
                              <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$p_2?.icon}></path>
                              </svg>
                            </>
                          ) : null}
                          {"\n              "}
                        </span>
                        {"\n              "}
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:3px")}>
                          <span style={S("font-size:17px;font-weight:700")}>
                            {c($p_2?.name)}
                          </span>
                        </span>
                        {"\n              "}
                        <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($p_2?.ring)};display:grid;place-items:center;flex:none`)}>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($p_2?.dot)}`)}></span>
                        </span>
                        {"\n            "}
                      </button>
                      {"\n          "}
                    </F>
                  ))}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sAg) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:12px;animation:swIn .4s ease both")}>
                  {"\n          "}
                  <button className={cx(H("hover", "border-color:#163300;background:#F6F7F4"))} onClick={v.newAgency} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:20px;border:2px dashed #C9CCC5;background:#fff;text-align:left;cursor:pointer;color:#0E0F0C;transition:border-color .2s,background .2s")}>
                    {"\n            "}
                    <span style={S("width:48px;height:48px;border-radius:14px;background:#9FE870;display:grid;place-items:center;flex:none")}>
                      <svg aria-hidden={"true"} width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M12 5v14M5 12h14"}></path>
                      </svg>
                    </span>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:700")}>
                        {"Yeni ajans hesabı oluştur"}
                      </span>
                      <span style={S("font-size:13px;line-height:1.45;color:#454745")}>
                        {c(v.newAgencyHint)}
                      </span>
                    </span>
                    {"\n            "}
                    <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#454745"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                      <path d={"M9 6l6 6-6 6"}></path>
                    </svg>
                    {"\n          "}
                  </button>
                  {"\n          "}
                  <div role={"radiogroup"} aria-label={"Ajans hesabı"} style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    {L(v.agList).map(($g_3, __k3) => (
                      <F key={__k3}>
                        {"\n              "}
                        <button className={cx(H("hover", "border-color:#163300"))} onClick={$g_3?.pick} role={"radio"} aria-checked={$g_3?.on} style={S(`display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:20px;border:2px solid ${a($g_3?.ring)};background:${a($g_3?.bg)};text-align:left;cursor:pointer;color:#0E0F0C;transition:border-color .2s,background .2s`)}>
                          {"\n                "}
                          <span style={S(`width:48px;height:48px;border-radius:14px;background:${a($g_3?.tile)};display:grid;place-items:center;font-weight:800;font-size:15px;color:#163300;flex:none;overflow:hidden`)}>
                            {ok($g_3?.hasLogo) ? (
                              <>
                                <img src={$g_3?.logo} alt={""} style={S("width:32px;height:32px;object-fit:contain")} />
                              </>
                            ) : null}
                            {ok($g_3?.noLogo) ? (
                              <>
                                {c($g_3?.initials)}
                              </>
                            ) : null}
                          </span>
                          {"\n                "}
                          <span style={S("flex:1;min-width:0;display:flex;align-items:center")}>
                            {"\n                  "}
                            <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                              <span style={S("font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0")}>
                                {c($g_3?.name)}
                              </span>
                              {ok($g_3?.isNew) ? (
                                <>
                                  <span style={S("flex:none;height:22px;padding:0 8px;border-radius:999px;background:#163300;color:#9FE870;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                    {"Yeni"}
                                  </span>
                                </>
                              ) : null}
                              {ok($g_3?.suggested) ? (
                                <>
                                  <span style={S("flex:none;height:22px;padding:0 8px;border-radius:999px;background:#9FE870;color:#163300;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                    {"Önerilen"}
                                  </span>
                                </>
                              ) : null}
                              {ok($g_3?.archived) ? (
                                <>
                                  <span style={S("flex:none;height:22px;padding:0 8px;border-radius:999px;background:#FFF1D1;color:#6B4500;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                    {"Arşivde"}
                                  </span>
                                </>
                              ) : null}
                            </span>
                            {"\n                "}
                          </span>
                          {"\n                "}
                          <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($g_3?.ring)};display:grid;place-items:center;flex:none`)}>
                            <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($g_3?.dot)}`)}></span>
                          </span>
                          {"\n              "}
                        </button>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  {ok(v.agNone) ? (
                    <>
                      <div style={S("padding:18px;border-radius:20px;background:#F6F7F4;text-align:center;font-size:14px;line-height:1.5;color:#454745")}>
                        {"Ajans hesabı yok."}
                      </div>
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.agPickErr) ? (
                    <>
                      <span role={"alert"} style={S("font-size:14px;font-weight:600;color:#CB272F")}>
                        {c(v.agPickErrTxt)}
                      </span>
                    </>
                  ) : null}
                  {"\n          "}
                  {"\n          "}
                  {ok(v.agWarn) ? (
                    <>
                      <div style={S("display:flex;gap:10px;align-items:flex-start;padding:14px 16px;border-radius:16px;background:#FFF1D1;color:#6B4500;font-size:13px;line-height:1.5")}>
                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none;margin-top:2px")}>
                          <path d={"M12 3l9.5 17h-19zM12 10v4M12 17.5h0"}></path>
                        </svg>
                        <span>
                          {c(v.agWarnTxt)}
                        </span>
                      </div>
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s2) ? (
              <>
                {"\n        "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:24px;align-items:start;animation:swIn .4s ease both")}>
                  <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      {"\n            "}
                      <span style={S("font-size:14px;font-weight:600")}>
                        {c(v.pv?.urlLabel)}
                      </span>
                      {"\n            "}
                      {ok(v.fixedUrl) ? (
                        <>
                          <div style={S("display:flex;align-items:center;gap:10px;height:56px;padding:0 16px;border-radius:10px;background:#EDF0EA;font-family:ui-monospace,Menlo,monospace;font-size:15px;color:#163300")}>
                            <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z"}></path>
                            </svg>
                            {c(v.pv?.base)}
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      {ok(v.editUrl) ? (
                        <>
                          <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.url)} onChange={v.onUrl} placeholder={v.pv?.urlPh} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.url)};font-size:16px;outline:none;font-family:ui-monospace,Menlo,monospace`)} />
                        </>
                      ) : null}
                      {"\n          "}
                    </div>
                    {"\n          "}
                    {ok(v.needsAuth) ? (
                      <>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px")}>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {c(v.pv?.userLabel)}
                            </span>
                            <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.user)} onChange={v.onUser} placeholder={v.pv?.userPh} autoComplete={"off"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.user)};font-size:16px;outline:none`)} />
                          </div>
                          {ok(v.needsUser2) ? (
                            <>
                              <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {c(v.pv?.user2Label)}
                                </span>
                                <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.user2)} onChange={v.onUser2} placeholder={v.pv?.user2Ph} autoComplete={"off"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.user2)};font-size:16px;outline:none`)} />
                              </div>
                            </>
                          ) : null}
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {c(v.pv?.passLabel)}
                            </span>
                            {"\n                "}
                            <div style={S(`display:flex;align-items:center;height:56px;border-radius:10px;border:1px solid ${a(v.err?.pass)};overflow:hidden`)}>
                              <input type={v.pwType} value={a(v.f?.pass)} onChange={v.onPass} autoComplete={"new-password"} style={S("flex:1;min-width:0;height:100%;padding:0 16px;border:none;outline:none;font-size:16px")} />
                              <button onClick={v.togglePw} style={S("height:100%;padding:0 14px;border:none;background:transparent;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                                {c(v.pwLabel)}
                              </button>
                            </div>
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </>
                    ) : null}
                    {"\n          "}
                    {ok(v.isAA) ? (
                      <>
                        {"\n            "}
                        <div style={S("display:flex;gap:14px;align-items:flex-start;padding:18px;border-radius:20px;border:1px solid #E8EAE5")}>
                          {"\n              "}
                          <span style={S("width:40px;height:40px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                            <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"}></path>
                            </svg>
                          </span>
                          {"\n              "}
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:4px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {"Sabit çıkış IP’si: "}
                              <span style={S("font-family:ui-monospace,Menlo,monospace")}>
                                {c(v.cikisIp)}
                              </span>
                            </span>
                          </div>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </>
                    ) : null}
                    {"\n        "}
                  </div>
                  <Dc ad="SaglayiciDokuman" anahtar={v.pid} notlar={v.notlar} />
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s3) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:18px;animation:swIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;border-radius:24px;border:1px solid #E8EAE5;overflow:hidden")}>
                    {"\n            "}
                    {L(v.checks).map(($k_4, __k4) => (
                      <F key={__k4}>
                        {"\n              "}
                        <div style={S(`display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid #F0F1EE;opacity:${a($k_4?.o)};transition:opacity .3s`)}>
                          {"\n                "}
                          <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($k_4?.bg)};display:grid;place-items:center;flex:none;transition:background .3s`)}>
                            {"\n                  "}
                            {ok($k_4?.done) ? (
                              <>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.8"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("animation:swPop .35s ease both")}>
                                  <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                </svg>
                              </>
                            ) : null}
                            {"\n                  "}
                            {ok($k_4?.active) ? (
                              <>
                                <span style={S("width:16px;height:16px;border-radius:999px;border:2.5px solid #C9CCC5;border-top-color:#163300;animation:swSpin .7s linear infinite")}></span>
                              </>
                            ) : null}
                            {"\n                "}
                          </span>
                          {"\n                "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {c($k_4?.label)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A;font-family:ui-monospace,Menlo,monospace;overflow-wrap:anywhere")}>
                              {c($k_4?.ep)}
                            </span>
                          </span>
                          {"\n                "}
                          <span style={S("font-size:13px;font-weight:600;color:#163300;text-align:right")}>
                            {c($k_4?.res)}
                          </span>
                          {"\n              "}
                        </div>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s4) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:24px;animation:swIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Kategori eşleme"}
                    </span>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5")}>
                      {"\n              "}
                      {L(v.maps).map(($m_5, __k5) => (
                        <F key={__k5}>
                          {"\n                "}
                          <div style={S("display:flex;align-items:center;gap:12px;padding:10px 12px 10px 18px;border-bottom:1px solid #F0F1EE;flex-wrap:wrap")}>
                            {"\n                  "}
                            <span style={S("flex:1;min-width:120px;font-size:15px;font-weight:600")}>
                              {c($m_5?.src)}
                            </span>
                            {"\n                  "}
                            <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M5 12h14M13 6l6 6-6 6"}></path>
                            </svg>
                            {"\n                  "}
                            <select value={a($m_5?.value)} onChange={$m_5?.onChange} style={S("height:44px;min-width:170px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:15px;outline:none;cursor:pointer")}>
                              {L(v.topicOpts).map(($o_6, __k6) => (
                                <F key={__k6}>
                                  <option value={a($o_6?.id)}>
                                    {c($o_6?.name)}
                                  </option>
                                </F>
                              ))}
                            </select>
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
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Alınacak içerik"}
                    </span>
                    {"\n            "}
                    <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                      {L(v.types).map(($c_7, __k7) => (
                        <F key={__k7}>
                          <button onClick={$c_7?.toggle} style={S(`height:40px;padding:0 16px;border-radius:999px;border:1px solid ${a($c_7?.bd)};background:${a($c_7?.bg)};color:#163300;font-size:14px;font-weight:600;cursor:pointer;transition:background .2s`)}>
                            {c($c_7?.label)}
                          </button>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px")}>
                    {"\n            "}
                    {L(v.segs).map(($g_8, __k8) => (
                      <F key={__k8}>
                        {"\n              "}
                        <div style={S("display:flex;flex-direction:column;gap:10px")}>
                          {"\n                "}
                          <span style={S("font-size:14px;font-weight:600")}>
                            {c($g_8?.label)}
                          </span>
                          {"\n                "}
                          <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px")}>
                            {L($g_8?.opts).map(($o_9, __k9) => (
                              <F key={__k9}>
                                <button onClick={$o_9?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($o_9?.bg)};color:${a($o_9?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                  {c($o_9?.label)}
                                </button>
                              </F>
                            ))}
                          </div>
                          {"\n                \n              "}
                        </div>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  {ok(v.hasPub) ? (
                    <>
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        {"\n            "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Gelen haberler"}
                        </span>
                        {"\n            "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px")}>
                          {"\n              "}
                          {L(v.pubOpts).map(($r_10, __k10) => (
                            <F key={__k10}>
                              {"\n                "}
                              <button onClick={$r_10?.pick} style={S(`display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:20px;border:2px solid ${a($r_10?.ring)};background:${a($r_10?.bg)};text-align:left;cursor:pointer`)}>
                                <span style={S("font-size:15px;font-weight:700;color:#0E0F0C")}>
                                  {c($r_10?.label)}
                                </span>
                              </button>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.hasToggles) ? (
                    <>
                      <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5;padding:6px")}>
                        {"\n            "}
                        {L(v.toggles).map(($t_11, __k11) => (
                          <F key={__k11}>
                            {"\n              "}
                            <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_11?.fn} style={S("display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;cursor:pointer")}>
                              {"\n                "}
                              <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($t_11?.label)}
                                </span>
                              </div>
                              {"\n                "}
                              <div style={S(`width:52px;height:32px;border-radius:999px;background:${a($t_11?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($t_11?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                              </div>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
          {"\n    "}
          <div style={S("width:100%;max-width:640px;display:flex;gap:10px")}>
            {"\n      "}
            {ok(v.canBack) ? (
              <>
                <button onClick={v.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                  {"Geri"}
                </button>
              </>
            ) : null}
            {"\n      "}
            {ok(v.canAgency) ? (
              <>
                <button onClick={v.openAgency} style={S("height:56px;padding:0 24px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                  {"Ajans hesabını aç"}
                </button>
              </>
            ) : null}
            {"\n      "}
            <button className={cx(H("hover", "filter:brightness(.96)"), H("active", "transform:scale(.98)"))} onClick={v.next} style={S(`flex:1;height:56px;border-radius:999px;border:none;background:${a(v.nextBg)};color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:background .2s`)}>
              {c(v.nextLabel)}
            </button>
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n  "}
        {ok(v.agwOpen) ? (
          <>
            <Dc ad="AgencyWizard" db={v.db} api={v.api} preset={v.agwPreset} embedded={true} onDone={v.agwDone} onClose={v.agwClose} />
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
