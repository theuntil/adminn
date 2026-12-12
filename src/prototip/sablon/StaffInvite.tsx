// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← StaffInvite.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function StaffInviteSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-StaffInvite" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes siIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n@keyframes siFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(2deg)}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:65;background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:siIn .35s ease both")}>
        {"\n  "}
        <div data-step={v.stp?.key} style={S("flex:1;overflow:auto")}>
          {"\n"}
          <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:10px;min-width:160px")}>
              {"\n      "}
              <div style={S("width:32px;height:32px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center;font-weight:800")}>
                {c(v.siteBasHarf)}
              </div>
              {"\n      "}
              <span style={S("font-weight:700;font-size:15px;color:#454745")}>
                {c(v.topLabel)}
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
            <div style={S("justify-self:end;min-width:160px;display:flex;justify-content:flex-end")}>
              {"\n      "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.close} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-weight:600;font-size:14px;cursor:pointer")}>
                {"Kapat"}
              </button>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n\n    "}
          <div style={S("max-width:600px;margin:0 auto;padding:24px 24px 150px;display:flex;flex-direction:column;gap:28px")}>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
              {"\n        "}
              {ok(v.head?.hasIcon) ? (
                <>
                  <img src={v.head?.icon} alt={""} style={S("width:176px;height:176px;object-fit:contain;animation:siFloat 5s ease-in-out infinite")} />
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
                <div style={S("display:flex;flex-direction:column;gap:22px;animation:siIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px")}>
                    {"\n            "}
                    {L(v.whoOpts).map(($o_2, __k2) => (
                      <F key={__k2}>
                        <button onClick={$o_2?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($o_2?.bg)};color:${a($o_2?.fg)};font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                          {c($o_2?.label)}
                        </button>
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  {ok(v.isExisting) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        {"\n              "}
                        <label style={S("display:flex;align-items:center;gap:10px;height:52px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                          {"\n                "}
                          <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                            <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                          </svg>
                          {"\n                "}
                          <input value={a(v.q)} onChange={v.onQ} placeholder={"Kayıtlı kullanıcı ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:16px")} />
                          {"\n              "}
                        </label>
                        {"\n              "}
                        <div style={S(`display:flex;flex-direction:column;border-radius:20px;border:1px solid ${a(v.userBorder)};max-height:300px;overflow-y:auto`)}>
                          {"\n                "}
                          {L(v.users).map(($u_3, __k3) => (
                            <F key={__k3}>
                              {"\n                  "}
                              <button onClick={$u_3?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:12px 16px;border:none;border-bottom:1px solid #F0F1EE;background:${a($u_3?.bg)};text-align:left;cursor:pointer`)}>
                                {"\n                    "}
                                <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($u_3?.color)};display:grid;place-items:center;font-weight:700;font-size:14px;color:#163300;flex:none`)}>
                                  {c($u_3?.l)}
                                </span>
                                {"\n                    "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column")}>
                                  <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                    {c($u_3?.name)}
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A;overflow-wrap:anywhere")}>
                                    {c($u_3?.email)}
                                  </span>
                                </span>
                                {"\n                    "}
                                <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($u_3?.ring)};display:grid;place-items:center;flex:none`)}>
                                  <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($u_3?.dot)}`)}></span>
                                </span>
                                {"\n                  "}
                              </button>
                              {"\n                "}
                            </F>
                          ))}
                          {"\n                "}
                          {ok(v.noUsers) ? (
                            <>
                              <div style={S("padding:20px;text-align:center;font-size:15px;color:#6A6C6A")}>
                                {"Eşleşen kullanıcı yok."}
                              </div>
                            </>
                          ) : null}
                          {"\n              "}
                        </div>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.isEmail) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n              "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px")}>
                          {"\n                "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Ad soyad"}
                            </span>
                            <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.v?.name)} onChange={v.onName} placeholder={"Ad Soyad"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.name)};font-size:16px;outline:none`)} />
                          </div>
                          {"\n                "}
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Kişisel e-posta"}
                            </span>
                            <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.v?.email)} onChange={v.onEmail} placeholder={"E-posta adresi"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.email)};font-size:16px;outline:none`)} />
                          </div>
                          {"\n              "}
                        </div>
                        {"\n              "}
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"7 gün geçerli."}
                        </span>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Rol"}
                    </span>
                    {"\n            "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px")}>
                      {"\n              "}
                      {L(v.roles).map(($r_4, __k4) => (
                        <F key={__k4}>
                          {"\n                "}
                          <button onClick={$r_4?.pick} style={S(`display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:20px;border:2px solid ${a($r_4?.ring)};background:${a($r_4?.bg)};text-align:left;cursor:pointer`)}>
                            {"\n                  "}
                            <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                              {c($r_4?.label)}
                            </span>
                            {"\n                "}
                          </button>
                          {"\n              "}
                        </F>
                      ))}
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s2) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:14px;animation:siIn .4s ease both")}>
                  {"\n          "}
                  <span style={S("font-size:14px;font-weight:600")}>
                    {"Haber gönderdiğinde"}
                  </span>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px")}>
                    {"\n            "}
                    {L(v.pubOpts).map(($r_5, __k5) => (
                      <F key={__k5}>
                        {"\n              "}
                        <button onClick={$r_5?.pick} style={S(`display:flex;flex-direction:column;gap:6px;padding:18px;border-radius:20px;border:2px solid ${a($r_5?.ring)};background:${a($r_5?.bg)};text-align:left;cursor:pointer`)}>
                          {"\n                "}
                          <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                            {c($r_5?.label)}
                          </span>
                          {"\n              "}
                        </button>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <span style={S("font-size:14px;font-weight:600;margin-top:8px")}>
                    {"İzinler"}
                  </span>
                  {"\n          "}
                  {L(v.permToggles).map(($t_6, __k6) => (
                    <F key={__k6}>
                      {"\n            "}
                      <button onClick={$t_6?.fn} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:20px;border:1px solid #E8EAE5;background:#fff;cursor:pointer;text-align:left")}>
                        {"\n              "}
                        <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                            {c($t_6?.label)}
                          </span>
                        </span>
                        {"\n              "}
                        <span style={S(`width:44px;height:24px;border-radius:999px;background:${a($t_6?.track)};position:relative;flex:none;transition:background .2s`)}>
                          <span style={S(`position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:999px;background:#fff;transform:translateX(${a($t_6?.x)});transition:transform .25s cubic-bezier(.3,1.4,.5,1)`)}></span>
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
            {ok(v.s3) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:14px;animation:siIn .4s ease both")}>
                  {"\n          "}
                  {L(v.mailModes).map(($r_7, __k7) => (
                    <F key={__k7}>
                      {"\n            "}
                      <button onClick={$r_7?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:18px;border-radius:20px;border:2px solid ${a($r_7?.ring)};background:${a($r_7?.bg)};text-align:left;cursor:pointer`)}>
                        {"\n              "}
                        <span style={S("flex:1;display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                            {c($r_7?.label)}
                          </span>
                        </span>
                        {"\n              "}
                        <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($r_7?.ring)};display:grid;place-items:center;flex:none`)}>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($r_7?.dot)}`)}></span>
                        </span>
                        {"\n            "}
                      </button>
                      {"\n          "}
                    </F>
                  ))}
                  {"\n          "}
                  {ok(v.mailFixed) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n              "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Atanacak adres"}
                        </span>
                        {"\n              "}
                        <div style={S(`display:flex;align-items:center;height:56px;border-radius:10px;border:1px solid ${a(v.err?.fixed)};overflow:hidden;background:#fff`)}>
                          {"\n                "}
                          <input value={a(v.v?.fixed)} onChange={v.onFixed} placeholder={"kullanıcı adı"} style={S("flex:1;min-width:0;height:100%;padding:0 16px;border:none;outline:none;font-size:16px")} />
                          {"\n                "}
                          <span style={S("padding:0 16px;height:100%;display:flex;align-items:center;justify-content:center;white-space:nowrap;background:#EDF0EA;color:#454745;font-size:15px")}>
                            {"@"}
                            {c(v.domain)}
                          </span>
                          {"\n              "}
                        </div>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          \n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s4) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:16px;animation:siIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;align-items:center;gap:16px;padding:20px;border-radius:24px;background-image:url(/assets/bg/card.jpg);background-size:cover;background-position:center")}>
                    {"\n            "}
                    <span style={S("width:56px;height:56px;border-radius:999px;background:#fff;display:grid;place-items:center;font-weight:800;font-size:20px;color:#163300;flex:none")}>
                      {c(v.sum?.l)}
                    </span>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;background:rgba(255,255,255,.92);border-radius:14px;padding:10px 14px")}>
                      <span style={S("font-size:17px;font-weight:700")}>
                        {c(v.sum?.name)}
                      </span>
                      <span style={S("font-size:14px;color:#454745;overflow-wrap:anywhere")}>
                        {c(v.sum?.email)}
                      </span>
                    </span>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5")}>
                    {"\n            "}
                    {L(v.sum?.rows).map(($r_8, __k8) => (
                      <F key={__k8}>
                        {"\n              "}
                        <div style={S("display:flex;justify-content:space-between;gap:16px;padding:14px 18px;border-bottom:1px solid #F0F1EE")}>
                          <span style={S("font-size:14px;color:#454745")}>
                            {c($r_8?.k)}
                          </span>
                          <span style={S("font-size:14px;font-weight:600;text-align:right")}>
                            {c($r_8?.v)}
                          </span>
                        </div>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <button className={cx(H("hover", "background:#F6FBF1"))} onClick={v.preview} style={S("height:52px;border-radius:999px;border:1px solid #163300;background:#fff;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                    {"Davetlinin göreceği ekranı önizle"}
                  </button>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s5) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:16px;animation:siIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;align-items:center;gap:10px;height:56px;padding:0 8px 0 18px;border-radius:999px;background:#EDF0EA")}>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;font-size:15px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                      {c(v.link)}
                    </span>
                    {"\n            "}
                    <button onClick={v.copy} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#163300;color:#9FE870;font-weight:600;font-size:14px;cursor:pointer;flex:none")}>
                      {c(v.copyLabel)}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                    {"\n            "}
                    <button onClick={v.preview} style={S("flex:1;min-width:200px;height:52px;border-radius:999px;border:1px solid #163300;background:#fff;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                      {"Davet ekranını aç"}
                    </button>
                    {"\n            "}
                    <button onClick={v.again} style={S("flex:1;min-width:200px;height:52px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                      {"Başka birini davet et"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        {ok(v.hasFooter) ? (
          <>
            {"\n    "}
            <div style={S("position:absolute;left:0;right:0;bottom:0;padding:20px 24px;background:linear-gradient(rgba(255,255,255,0),#fff 40%)")}>
              {"\n      "}
              <div style={S("max-width:600px;margin:0 auto;display:flex;gap:12px")}>
                {"\n        "}
                {ok(v.canBack) ? (
                  <>
                    <button onClick={v.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Geri"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.next} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:transform .15s")}>
                  {c(v.nextLabel)}
                </button>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n  "}
        {ok(v.isDone) ? (
          <>
            {"\n    "}
            <div style={S("position:absolute;left:0;right:0;bottom:0;padding:20px 24px")}>
              {"\n      "}
              <div style={S("max-width:600px;margin:0 auto")}>
                <button onClick={v.close} style={S("width:100%;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                  {"Ekibe dön"}
                </button>
              </div>
              {"\n    "}
            </div>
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
