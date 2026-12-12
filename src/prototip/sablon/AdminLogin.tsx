// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminLogin.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminLoginSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminLogin" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes lgRoot{from{opacity:0}to{opacity:1}}\n@keyframes lgIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n@keyframes lgPulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}\n@keyframes lgScan{0%,100%{transform:translateY(-34px)}50%{transform:translateY(34px)}}\n@keyframes lgPop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}\n@keyframes lgShake{0%,100%{transform:none}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}\n.lg-otp{letter-spacing:.5em;text-indent:.5em}\n@media(max-width:900px){.lg-root{grid-template-columns:minmax(0,1fr)!important}.lg-art{display:none!important}}\n@media(max-width:560px){.lg-pad{padding:20px 20px 28px!important}.lg-h1{font-size:40px!important}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div className={cx("lg-root")} style={S("position:fixed;inset:0;z-index:200;background:#fff;animation:lgRoot .22s ease both;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n  "}
        <div className={cx("lg-pad")} style={S("display:flex;flex-direction:column;padding:28px 40px 32px;min-width:0;min-height:0;overflow-y:auto")}>
          {"\n    "}
          <div style={S("flex:1;display:flex;align-items:center;justify-content:center;padding:32px 0")}>
            {"\n      "}
            <div key={a(v.mode)} data-key={a(v.mode)} style={S("width:100%;max-width:420px;display:flex;flex-direction:column;gap:28px;animation:lgIn .4s cubic-bezier(.22,1,.36,1) both")}>
              {ok(v.kurulumVar) ? (
                <>
                  <a href={"/ilk-kurulum"} style={S("display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:20px;background:#E2F6D5;color:#163300;text-decoration:none")}>
                    <span style={S("width:44px;height:44px;flex:none;border-radius:999px;background:#9FE870;display:grid;place-items:center;font-weight:800;font-size:18px")}>
                      {"1"}
                    </span>
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:700")}>
                        {"İlk kurulum"}
                      </span>
                      <span style={S("font-size:14px;line-height:1.45;color:#2F5711")}>
                        {"Bu panelde henüz yönetici yok. Kurulum koduyla kurucu hesabını aç."}
                      </span>
                    </span>
                    <span aria-hidden={"true"} style={S("font-size:20px;font-weight:700")}>
                      {"→"}
                    </span>
                  </a>
                </>
              ) : null}
              {"\n\n        "}
              {ok(v.isPasskey) ? (
                <>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px")}>
                    {"\n            "}
                    <div style={S("position:relative;width:112px;height:112px;display:grid;place-items:center")}>
                      {"\n              "}
                      {ok(v.pk?.waiting) ? (
                        <>
                          <span style={S("position:absolute;inset:0;border-radius:999px;background:#9FE870;animation:lgPulse 1.4s ease-out infinite")}></span>
                        </>
                      ) : null}
                      {"\n              "}
                      <span style={S(`position:relative;width:112px;height:112px;border-radius:999px;background:${a(v.pk?.bg)};color:#163300;display:grid;place-items:center;overflow:hidden;transition:background .3s`)}>
                        {"\n                "}
                        {ok(v.pk?.showPrint) ? (
                          <>
                            <svg width={"54"} height={"54"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.5"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M12 10.5v3.500c0 2.400-.6 4.500-1.700 6.300M8.500 14v-3.500a3.500 3.500 0 0 1 7 0V13c0 2.800-.5 5.300-1.500 7.500M5.200 12.500v-2a6.800 6.800 0 0 1 10.600-5.600M18.800 10.500V13c0 2.200-.3 4.200-.8 6M5.500 16.500c.2-.8.300-1.600.300-2.500M7 20c.5-.9.900-1.900 1.200-3"}></path>
                            </svg>
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.pk?.waiting) ? (
                          <>
                            <span style={S("position:absolute;left:18px;right:18px;top:50%;height:3px;border-radius:999px;background:#163300;box-shadow:0 0 12px #163300;animation:lgScan 1.4s ease-in-out infinite")}></span>
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.pk?.done) ? (
                          <>
                            <svg width={"52"} height={"52"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("animation:lgPop .4s ease both")}>
                              <path d={"M5 12.500l4.500 4.500L19 7"}></path>
                            </svg>
                          </>
                        ) : null}
                        {"\n              "}
                      </span>
                      {"\n            "}
                    </div>
                    {"\n            "}
                    <h1 className={cx("lg-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.98;font-weight:400;text-wrap:balance")}>
                      {c(v.pk?.title)}
                    </h1>
                    {"\n            "}
                    <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745;text-wrap:balance")}>
                      {c(v.pk?.sub)}
                    </p>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:#F6F7F4")}>
                    <span style={S("width:44px;height:44px;border-radius:999px;background:#FFC091;color:#163300;display:grid;place-items:center;font-size:15px;font-weight:800;flex:none")}>
                      {c(v.acc?.ini)}
                    </span>
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                      <span style={S("font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c(v.acc?.name)}
                      </span>
                      <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c(v.acc?.email)}
                      </span>
                    </span>
                    <button onClick={v.otherAccount} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none")}>
                      {"Değiştir"}
                    </button>
                  </div>
                  {"\n          "}
                  {ok(v.pk?.hasErr) ? (
                    <>
                      <div role={"alert"} style={S("padding:14px 16px;border-radius:16px;background:#FBE6E7;color:#A11F26;font-size:14px;line-height:1.45")}>
                        {c(v.pk?.err)}
                      </div>
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.pk?.go} style={S(`height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:17px;font-weight:600;cursor:${a(v.pk?.cur)};opacity:${a(v.pk?.o)};transition:background .2s,opacity .2s`)}>
                      {c(v.pk?.btn)}
                    </button>
                    {"\n            "}
                    <button onClick={v.toPassword} style={S("height:52px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:15px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:4px")}>
                      {"Şifreyle giriş yap"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </>
              ) : null}
              {"\n\n        "}
              {ok(v.isPassword) ? (
                <>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:12px")}>
                    <h1 className={cx("lg-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.98;font-weight:400")}>
                      {"Giriş yap"}
                    </h1>
                  </div>
                  {"\n          "}
                  {ok(v.pw?.hasErr) ? (
                    <>
                      <div role={"alert"} style={S("padding:14px 16px;border-radius:16px;background:#FBE6E7;color:#A11F26;font-size:14px;line-height:1.45;animation:lgShake .35s ease")}>
                        {c(v.pw?.err)}
                      </div>
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:18px")}>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"E-posta"}
                      </span>
                      <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pw?.email)} onChange={v.pw?.onEmail} onKeyDown={v.pw?.key} type={"email"} autoComplete={"username"} placeholder={v.ePostaOrnek} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.pw?.emailBd)};font-size:16px;outline:none;min-width:0`)} />
                      {ok(v.pw?.emailErr) ? (
                        <>
                          <span style={S("font-size:13px;color:#CB272F")}>
                            {"Geçerli bir e-posta adresi yaz."}
                          </span>
                        </>
                      ) : null}
                    </div>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Şifre"}
                        </span>
                        <button onClick={v.toForgot} style={S("border:none;background:none;padding:0;color:#163300;font-size:14px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px")}>
                          {"Şifremi unuttum"}
                        </button>
                      </div>
                      <div style={S(`display:flex;align-items:center;height:56px;border-radius:12px;border:1px solid ${a(v.pw?.passBd)};overflow:hidden`)}>
                        <input value={a(v.pw?.pass)} onChange={v.pw?.onPass} onKeyDown={v.pw?.key} type={v.pw?.type} autoComplete={"current-password"} placeholder={"Şifren"} style={S("flex:1;min-width:0;height:100%;padding:0 16px;border:none;font-size:16px;outline:none")} />
                        <button onClick={v.pw?.toggleShow} style={S("height:100%;padding:0 16px;border:none;background:transparent;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                          {c(v.pw?.showLabel)}
                        </button>
                      </div>
                      {ok(v.pw?.passErr) ? (
                        <>
                          <span style={S("font-size:13px;color:#CB272F")}>
                            {"Şifreni yaz."}
                          </span>
                        </>
                      ) : null}
                    </div>
                    {"\n            "}
                    <button onClick={v.pw?.toggleRemember} role={"checkbox"} aria-checked={v.pw?.remember} style={S("display:flex;align-items:center;gap:12px;padding:0;border:none;background:none;cursor:pointer;text-align:left")}>
                      <span style={S(`width:24px;height:24px;border-radius:8px;border:2px solid ${a(v.pw?.cbBd)};background:${a(v.pw?.cbBg)};color:#fff;display:grid;place-items:center;flex:none`)}>
                        <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a(v.pw?.cbO)}`)}>
                          <path d={"M5 12.500l4.500 4.500L19 7"}></path>
                        </svg>
                      </span>
                      <span style={S("font-size:15px;color:#0E0F0C")}>
                        {"Bu cihazda beni hatırla"}
                      </span>
                    </button>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.pw?.submit} style={S(`height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:17px;font-weight:600;cursor:${a(v.pw?.cur)};opacity:${a(v.pw?.o)}`)}>
                      {c(v.pw?.btn)}
                    </button>
                    {"\n            "}
                    <div style={S("display:flex;align-items:center;gap:12px;color:#6A6C6A;font-size:13px")}>
                      <span style={S("flex:1;height:1px;background:#E8EAE5")}></span>
                      {"ya da"}
                      <span style={S("flex:1;height:1px;background:#E8EAE5")}></span>
                    </div>
                    {"\n            "}
                    {L(v.socials).map(($o_1, __k1) => (
                      <F key={__k1}>
                        <button className={cx(H("hover", "background:#F6F7F4;border-color:#163300"), H("active", "transform:scale(.98)"))} onClick={$o_1?.go} style={S(`height:56px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;color:#0E0F0C;font-size:16px;font-weight:600;cursor:${a($o_1?.cur)};opacity:${a($o_1?.o)};display:flex;align-items:center;justify-content:center;gap:12px`)}>
                          <span style={S(`width:22px;height:22px;background-image:url(${a($o_1?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                          {c($o_1?.label)}
                        </button>
                      </F>
                    ))}
                    {"\n            "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.toPasskey} style={S("height:56px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px")}>
                      <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.7"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M12 10.500v3.500c0 2.400-.6 4.500-1.700 6.300M8.500 14v-3.500a3.500 3.500 0 0 1 7 0V13c0 2.800-.5 5.300-1.500 7.500M5.200 12.500v-2a6.800 6.800 0 0 1 10.600-5.600M18.800 10.500V13c0 2.200-.3 4.200-.8 6"}></path>
                      </svg>
                      {"Geçiş anahtarıyla giriş yap"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </>
              ) : null}
              {"\n\n        "}
              {ok(v.isOtp) ? (
                <>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:12px")}>
                    <span style={S("width:64px;height:64px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center")}>
                      <svg width={"28"} height={"28"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M8 3h8v18H8zM11 18h2"}></path>
                      </svg>
                    </span>
                    <h1 className={cx("lg-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.98;font-weight:400")}>
                      {c(v.otpBaslik)}
                    </h1>
                    <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745")}>
                      {c(v.otpMetin)}
                    </p>
                    {ok(v.otpKurulum) ? (
                      <>
                        <div style={S("display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:14px;border-radius:20px;background:#F6F7F4")}>
                          <img src={v.otpQr} alt={"Doğrulama uygulaması için QR kodu"} width={"148"} height={"148"} style={S("width:148px;height:148px;border-radius:12px;background:#fff")} />
                          <span style={S("flex:1;min-width:160px;display:flex;flex-direction:column;gap:6px")}>
                            <span style={S("font-size:13px;color:#454745")}>
                              {"QR okutamıyorsan bu anahtarı elle yaz:"}
                            </span>
                            <code style={S("font-size:14px;font-weight:700;letter-spacing:.06em;word-break:break-all;color:#163300")}>
                              {c(v.otpGizli)}
                            </code>
                          </span>
                        </div>
                      </>
                    ) : null}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    <input className={cx("lg-otp", H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.otp?.code)} onChange={v.otp?.onCode} onKeyDown={v.otp?.key} inputMode={"numeric"} autoComplete={"one-time-code"} maxLength={"6"} placeholder={"••••••"} aria-label={"6 haneli kod"} style={S(`height:72px;border-radius:16px;border:1px solid ${a(v.otp?.bd)};font-size:32px;font-weight:700;text-align:center;outline:none;min-width:0;font-family:ui-monospace,Menlo,monospace`)} />
                    {ok(v.otp?.hasErr) ? (
                      <>
                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                          {c(v.otp?.err)}
                        </span>
                      </>
                    ) : null}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.otp?.submit} style={S(`height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:17px;font-weight:600;cursor:${a(v.otp?.cur)};opacity:${a(v.otp?.o)}`)}>
                      {c(v.otp?.btn)}
                    </button>
                    {"\n            "}
                    <button onClick={v.otp?.backup} style={S("height:52px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:15px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:4px")}>
                      {c(v.otp?.altLabel)}
                    </button>
                    {"\n            "}
                    <button onClick={v.toPassword} style={S("height:44px;border-radius:999px;border:none;background:transparent;color:#454745;font-size:14px;font-weight:600;cursor:pointer")}>
                      {"Geri dön"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </>
              ) : null}
              {"\n\n        "}
              {ok(v.isForgot) ? (
                <>
                  {"\n          "}
                  {ok(v.fg?.form) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:12px")}>
                        <h1 className={cx("lg-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.98;font-weight:400")}>
                          {"Şifreni sıfırla"}
                        </h1>
                        <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745")}>
                          {c(v.fg?.intro)}
                        </p>
                      </div>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"E-posta"}
                        </span>
                        <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pw?.email)} onChange={v.pw?.onEmail} onKeyDown={v.fg?.key} type={"email"} placeholder={v.ePostaOrnek} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.pw?.emailBd)};font-size:16px;outline:none;min-width:0`)} />
                        {ok(v.pw?.emailErr) ? (
                          <>
                            <span style={S("font-size:13px;color:#CB272F")}>
                              {"Geçerli bir e-posta adresi yaz."}
                            </span>
                          </>
                        ) : null}
                      </div>
                      {ok(v.fg?.hasErr) ? (
                        <>
                          <div role={"alert"} style={S("padding:14px 16px;border-radius:16px;background:#FBE6E7;color:#A11F26;font-size:14px;line-height:1.5")}>
                            {c(v.fg?.err)}
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        <button className={cx(H("hover", "background:#80E142"))} onClick={v.fg?.send} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:17px;font-weight:600;cursor:pointer")}>
                          {c(v.fg?.sendLabel)}
                        </button>
                        <button onClick={v.toPassword} style={S("height:52px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                          {"Girişe dön"}
                        </button>
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.fg?.sent) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px")}>
                        <span style={S("width:96px;height:96px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;animation:lgPop .4s ease both")}>
                          <svg width={"40"} height={"40"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M3 6h18v12H3zM3 7l9 6 9-6"}></path>
                          </svg>
                        </span>
                        <h1 className={cx("lg-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.98;font-weight:400")}>
                          {c(v.fg?.title)}
                        </h1>
                        <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745;overflow-wrap:anywhere")}>
                          {c(v.fg?.msg)}
                        </p>
                      </div>
                      {ok(v.fg?.kodForm) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;gap:14px;text-align:left")}>
                            <label style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Kod"}
                              </span>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.fg?.kod)} onChange={v.fg?.onKod} onKeyDown={v.fg?.key2} inputMode={"numeric"} autoComplete={"one-time-code"} maxLength={"6"} placeholder={"••••••"} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.fg?.kodBd)};font-size:20px;letter-spacing:.3em;outline:none;min-width:0`)} />
                            </label>
                            <label style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Yeni şifre"}
                              </span>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={"password"} value={a(v.fg?.yeni)} onChange={v.fg?.onYeni} autoComplete={"new-password"} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.fg?.yeniBd)};font-size:16px;outline:none;min-width:0`)} />
                              <span style={S("font-size:13px;color:#454745")}>
                                {c(v.fg?.guc)}
                              </span>
                            </label>
                            <label style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Yeni şifre tekrar"}
                              </span>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={"password"} value={a(v.fg?.yeni2)} onChange={v.fg?.onYeni2} onKeyDown={v.fg?.key2} autoComplete={"new-password"} style={S(`height:56px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.fg?.yeni2Bd)};font-size:16px;outline:none;min-width:0`)} />
                            </label>
                            {ok(v.fg?.hata) ? (
                              <>
                                <span role={"alert"} style={S("font-size:14px;color:#CB272F")}>
                                  {c(v.fg?.hata)}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        <button onClick={v.fg?.primary} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:17px;font-weight:600;cursor:pointer")}>
                          {c(v.fg?.primaryLabel)}
                        </button>
                        <button onClick={v.fg?.resend} style={S(`height:52px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:15px;font-weight:600;cursor:${a(v.fg?.rCur)};opacity:${a(v.fg?.rO)}`)}>
                          {c(v.fg?.resendLabel)}
                        </button>
                        {ok(v.fg?.kodForm) ? (
                          <>
                            <button onClick={v.toPassword} style={S("height:44px;border-radius:999px;border:none;background:transparent;color:#454745;font-size:14px;font-weight:600;cursor:pointer")}>
                              {"Girişe dön"}
                            </button>
                          </>
                        ) : null}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n        "}
                </>
              ) : null}
              {"\n\n      "}
            </div>
            {"\n    "}
          </div>
          {"\n    \n  "}
        </div>
        {"\n  "}
        <div className={cx("lg-art")} style={S("position:relative;margin:16px;border-radius:36px;background:#163300;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:44px;min-width:0")}>
          {"\n    "}
          <div style={S("position:absolute;inset:0;background-image:url(/assets/bg/t2.jpg);background-size:cover;background-position:center;opacity:.5")}></div>
          {"\n    "}
          <div style={S("position:absolute;inset:0;background:linear-gradient(180deg,rgba(22,51,0,.1) 0%,rgba(22,51,0,.92) 78%)")}></div>
          {"\n    "}
          <div style={S("position:relative;display:flex;flex-direction:column;gap:18px;color:#fff")}>
            <span style={S("font-family:Wise,Inter,sans-serif;font-size:64px;line-height:.92;color:#9FE870;text-wrap:balance")}>
              {"Haber odan tek ekranda."}
            </span>
          </div>
          {"\n  "}
        </div>
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
