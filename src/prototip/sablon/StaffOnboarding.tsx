// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← StaffOnboarding.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function StaffOnboardingSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-StaffOnboarding" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes obIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n@keyframes obFade{from{opacity:0}to{opacity:1}}\n@keyframes obPop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}\n@keyframes spin{to{transform:rotate(360deg)}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:70;background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n  "}
        <div data-step={v.stp?.key} style={S("flex:1;overflow:auto")}>
          {"\n"}
          <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
            {"\n    "}
            {/* 46: sol kısım boş (baş harf ve akış adı kalktı); adım çubuğu ortada kalsın diye yer tutar */}
            <div aria-hidden={"true"} style={S("width:200px")}></div>
            {"\n    "}
            <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.stp?.total} aria-valuenow={v.stp?.now} aria-valuetext={v.stp?.text} style={S(`width:min(${a(v.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
              {"\n      "}
              <div style={S("position:relative;height:6px")}>
                <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.stp?.pw)};border-radius:999px;background:var(--kb-ana, #163300);transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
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
            <div style={S("justify-self:end;width:200px;display:flex;justify-content:flex-end")}>
              {"\n      "}
              <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.close} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-weight:600;font-size:14px;cursor:pointer")}>
                {c(v.closeLabel)}
              </button>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n\n    "}
          <div style={S("max-width:560px;margin:0 auto;padding:32px 24px 150px")}>
            {"\n      "}
            {ok(v.s1) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:24px;animation:obIn .45s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                    {"\n            "}
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:58px;line-height:.92;font-weight:400;text-wrap:balance")}>
                      {"Seni biraz tanıyalım"}
                    </h2>
                    {"\n          "}
                  </div>
                  {"\n\n          "}
                  <div style={S("position:relative;padding-bottom:60px")}>
                    {"\n            "}
                    {/* 55: kapak ve fotoğrafın üstünde düğme yok — üstüne gelince hafifçe büyür, basınca önizleme penceresi (Kaldır / Değiştir ya da Yükle) */}
                    <button type={"button"} className={cx("kb-kapak-tik")} onClick={v.coverTap} aria-label={v.coverBtn} title={v.coverBtn} style={S("height:172px;border-radius:24px;background:var(--kb-yumusak, #E2F6D5)")}>
                      <span className={cx("kb-kapak-tik-ic")}>
                        {ok(v.hasCover) ? (
                          <img src={v.f?.cover} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block;animation:obFade .3s ease backwards")} />
                        ) : null}
                        {ok(v.noCover) ? (
                          <span aria-hidden={"true"} style={S("position:absolute;inset:0;background:radial-gradient(120% 160% at 0% 0%,var(--kb-vurgu, #9FE870) 0%,var(--kb-orta, #C5EDAB) 38%,var(--kb-yumusak, #E2F6D5) 62%,var(--kb-notr-acik, #F6F7F4) 100%)")}></span>
                        ) : null}
                      </span>
                    </button>
                    {"\n            "}
                    <div style={S("position:absolute;left:24px;bottom:0;width:116px;height:116px")}>
                      {"\n              "}
                      <button type={"button"} className={cx("kb-gorsel-tik")} onClick={v.photoTap} aria-label={v.photoBtn} title={v.photoBtn} style={S("width:116px;height:116px;padding:0;border-radius:999px;border:4px solid #fff;background:var(--kb-notr, #EDF0EA);overflow:hidden;display:grid;place-items:center;font-family:inherit;font-size:36px;font-weight:700;color:var(--kb-ana, #163300);box-shadow:0 6px 20px rgba(14,15,12,.14)")}>
                        {ok(v.hasPhoto) ? (
                          <img src={v.f?.photo} alt={""} style={S("width:100%;height:100%;object-fit:cover;animation:obFade .3s ease backwards")} />
                        ) : null}
                        {ok(v.noPhoto) ? (
                          <span>
                            {c(v.initials)}
                          </span>
                        ) : null}
                      </button>
                      {"\n            "}
                    </div>
                    {"\n            "}
                    <div style={S("position:absolute;left:156px;right:0;bottom:10px;display:flex;flex-direction:column;gap:2px;min-width:0")}>
                      {"\n              "}
                      <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                        {c(v.displayName)}
                      </span>
                      {"\n              "}
                      <span style={S("font-size:14px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                        {c(v.handle)}
                      </span>
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px")}>
                    {"\n            "}
                    <label style={S("display:flex;flex-direction:column;gap:8px")}>
                      {"\n              "}
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Ad"}
                      </span>
                      {"\n              "}
                      <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.f?.first)} onChange={v.onFirst} placeholder={"Adın"} autoComplete={"given-name"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.first)};font-size:16px;outline:none`)} />
                      {"\n            "}
                    </label>
                    {"\n            "}
                    <label style={S("display:flex;flex-direction:column;gap:8px")}>
                      {"\n              "}
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Soyad"}
                      </span>
                      {"\n              "}
                      <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.f?.last)} onChange={v.onLast} placeholder={"Soyadın"} autoComplete={"family-name"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.last)};font-size:16px;outline:none`)} />
                      {"\n            "}
                    </label>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <label style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Kullanıcı adı"}
                    </span>
                    {"\n            "}
                    <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.f?.user)} onChange={v.onUser} placeholder={"ad-soyad"} autoComplete={"username"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.user)};font-size:16px;outline:none`)} />
                    {"\n            "}
                    {ok(v.userHint) ? (
                      <span role={"status"} style={S(`font-size:13px;color:${a(v.userHintC)}`)}>
                        {c(v.userHint)}
                      </span>
                    ) : null}
                    {"\n          "}
                  </label>
                  {"\n          "}
                  <label style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Kısa biyografi "}
                      <span style={S("font-weight:400;color:#454745")}>
                        {"(isteğe bağlı)"}
                      </span>
                    </span>
                    {"\n            "}
                    <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.f?.bio)} onChange={v.onBio} rows={"3"} placeholder={"Ör. Yerel yönetim ve ekonomi muhabiri."} style={S("padding:14px 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical")} />
                    {"\n          "}
                  </label>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s2) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:24px;animation:obIn .45s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                    {"\n            "}
                    <img src={"/assets/3d/lock.webp"} alt={""} style={S("width:168px;height:168px;object-fit:contain")} />
                    {"\n            "}
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:58px;line-height:.92;font-weight:400")}>
                      {c(v.pwTitle)}
                    </h2>
                    {"\n            "}
                    {ok(v.pwIntro) ? (
                      <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745")}>
                        {c(v.pwIntro)}
                      </p>
                    ) : null}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <label style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Şifre"}
                    </span>
                    {"\n            "}
                    <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} type={"password"} value={a(v.f?.pw)} onChange={v.onPw} autoComplete={v.pwAuto} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.pw)};font-size:16px;outline:none`)} />
                    {"\n            "}
                    {ok(v.pwMeter) ? (
                      <>
                        <span style={S("display:flex;gap:6px")}>
                          {L(v.strength?.bars).map(($b_2, __k2) => (
                            <F key={__k2}>
                              <span style={S(`flex:1;height:4px;border-radius:999px;background:${a($b_2?.c)};transition:background .2s`)}></span>
                            </F>
                          ))}
                        </span>
                      </>
                    ) : null}
                    {"\n            "}
                    <span style={S("font-size:13px;color:#454745")}>
                      {c(v.strength?.label)}
                    </span>
                    {"\n          "}
                  </label>
                  {"\n          "}
                  {ok(v.pw2Show) ? (
                    <>
                      <label style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n            "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Şifre tekrar"}
                        </span>
                        {"\n            "}
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} type={"password"} value={a(v.f?.pw2)} onChange={v.onPw2} autoComplete={"new-password"} style={S(`height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.err?.pw2)};font-size:16px;outline:none`)} />
                        {"\n            "}
                        {ok(v.pwMismatch) ? (
                          <>
                            <span role={"alert"} style={S("font-size:14px;color:#CB272F")}>
                              {"Şifreler aynı değil."}
                            </span>
                          </>
                        ) : null}
                        {"\n          "}
                      </label>
                    </>
                  ) : null}
                  {"\n          "}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s3) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:24px;animation:obIn .45s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                    {"\n            "}
                    <img src={"/assets/3d/plane.webp"} alt={""} style={S("width:168px;height:168px;object-fit:contain")} />
                    {"\n            "}
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:58px;line-height:.92;font-weight:400;text-wrap:balance")}>
                      {"Kurumsal e-posta adresin"}
                    </h2>
                    {"\n            "}
                    {ok(v.mailIntro) ? (
                      <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745")}>
                        {c(v.mailIntro)}
                      </p>
                    ) : null}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  {ok(v.mailChoose) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:12px")}>
                        {"\n              "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Önerilenler"}
                        </span>
                        {"\n              "}
                        <div role={"radiogroup"} aria-label={"Önerilen adresler"} style={S("display:flex;flex-direction:column;border-radius:16px;border:1px solid #E8EAE5;overflow:hidden")}>
                          {"\n                "}
                          {L(v.suggestions).map(($g_3, __k3) => (
                            <F key={__k3}>
                              {"\n                  "}
                              <button onClick={$g_3?.pick} disabled={$g_3?.disabled} role={"radio"} aria-checked={$g_3?.on} style={S(`display:flex;align-items:center;gap:14px;padding:16px;border:none;border-bottom:1px solid #F0F1EE;background:${a($g_3?.bg)};text-align:left;cursor:${a($g_3?.cur)};transition:background .2s`)}>
                                {"\n                    "}
                                <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($g_3?.ring)};display:grid;place-items:center;flex:none`)}>
                                  <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($g_3?.dot)}`)}></span>
                                </span>
                                {"\n                    "}
                                <span style={S(`flex:1;font-size:16px;font-weight:600;color:${a($g_3?.fg)};min-width:0;overflow-wrap:anywhere`)}>
                                  {c($g_3?.local)}
                                  <span style={S("font-weight:400;color:#454745")}>
                                    {"@"}
                                    {c(v.domain)}
                                  </span>
                                </span>
                                {"\n                    "}
                                <span style={S(`font-size:13px;font-weight:600;color:${a($g_3?.sc)}`)}>
                                  {c($g_3?.status)}
                                </span>
                                {"\n                  "}
                              </button>
                              {"\n                "}
                            </F>
                          ))}
                          {"\n              "}
                        </div>
                        {"\n              "}
                        <span style={S("font-size:14px;font-weight:600;margin-top:8px")}>
                          {"Ya da kendin yaz"}
                        </span>
                        {"\n              "}
                        <div style={S(`display:flex;align-items:center;height:56px;border-radius:10px;border:1px solid ${a(v.custom?.border)};overflow:hidden`)}>
                          {"\n                "}
                          <input value={a(v.custom?.v)} onChange={v.onCustom} placeholder={"kullanıcı adı"} aria-label={"E-posta adresi"} style={S("flex:1;min-width:0;height:100%;padding:0 16px;border:none;outline:none;font-size:16px")} />
                          {"\n                "}
                          <span style={S("padding:0 14px;height:100%;display:flex;align-items:center;justify-content:center;white-space:nowrap;background:var(--kb-notr, #EDF0EA);color:#454745;font-size:15px")}>
                            {"@"}
                            {c(v.domain)}
                          </span>
                          {"\n              "}
                        </div>
                        {"\n              "}
                        {ok(v.custom?.show) ? (
                          <>
                            {"\n                "}
                            <span style={S(`display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:${a(v.custom?.c)}`)}>
                              {"\n                  "}
                              {ok(v.custom?.checking) ? (
                                <>
                                  <span style={S("width:14px;height:14px;border-radius:999px;border:2px solid #C9CCC5;border-top-color:var(--kb-ana, #163300);animation:spin .7s linear infinite")}></span>
                                </>
                              ) : null}
                              {"\n                  "}
                              {c(v.custom?.msg)}
                              {"\n                "}
                            </span>
                            {"\n              "}
                          </>
                        ) : null}
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.mailFixed) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;align-items:center;gap:14px;padding:18px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4)")}>
                        {"\n              "}
                        <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z"}></path>
                          </svg>
                        </span>
                        {"\n              "}
                        <span style={S("display:flex;flex-direction:column;gap:2px;min-width:0")}>
                          <span style={S("font-size:17px;font-weight:700;overflow-wrap:anywhere")}>
                            {c(v.fixedAddr)}
                          </span>
                          <span style={S("font-size:13px;color:#454745")}>
                            {"Yöneticin belirledi."}
                          </span>
                        </span>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4)")}>
                    {"\n            "}
                    <span style={S("width:32px;height:32px;border-radius:999px;background:var(--kb-yumusak, #E2F6D5);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                      <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4"}></path>
                      </svg>
                    </span>
                    {"\n            "}
                    <span style={S("display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:15px;font-weight:600")}>
                        {c(v.mailPwTitle)}
                      </span>
                      <span style={S("font-size:13px;line-height:1.5;color:#454745")}>
                        {c(v.mailPwBody)}
                      </span>
                    </span>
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
                <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:24px;padding-top:8px;animation:obIn .45s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("position:relative;width:100%;max-width:400px;padding-bottom:44px")}>
                    {"\n            "}
                    <div style={S("height:120px;border-radius:24px;overflow:hidden;background:var(--kb-yumusak, #E2F6D5)")}>
                      {"\n              "}
                      {ok(v.hasCover) ? (
                        <>
                          <img src={v.f?.cover} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block")} />
                        </>
                      ) : null}
                      {"\n              "}
                      {ok(v.noCover) ? (
                        <>
                          <div aria-hidden={"true"} style={S("width:100%;height:100%;background:radial-gradient(120% 160% at 0% 0%,var(--kb-vurgu, #9FE870) 0%,var(--kb-orta, #C5EDAB) 38%,var(--kb-yumusak, #E2F6D5) 62%,var(--kb-notr-acik, #F6F7F4) 100%)")}></div>
                        </>
                      ) : null}
                      {"\n            "}
                    </div>
                    {"\n            "}
                    <div style={S("position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:96px;height:96px")}>
                      {"\n              "}
                      {ok(v.working) ? (
                        <>
                          <div style={S("position:absolute;inset:-6px;border-radius:999px;border:4px solid var(--kb-notr-koyu, #E2E7DD);border-top-color:var(--kb-ana, #163300);animation:spin .9s linear infinite")}></div>
                        </>
                      ) : null}
                      {"\n              "}
                      <div style={S("position:absolute;inset:0;border-radius:999px;border:4px solid #fff;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);display:grid;place-items:center;overflow:hidden;font-size:26px;font-weight:800")}>
                        {"\n                "}
                        {ok(v.hasPhoto) ? (
                          <>
                            <img src={v.f?.photo} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.noPhoto) ? (
                          <>
                            <span>
                              {c(v.initials)}
                            </span>
                          </>
                        ) : null}
                        {"\n              "}
                      </div>
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.95;font-weight:400")}>
                    {c(v.doneTitle)}
                  </h2>
                  {"\n          "}
                  <div style={S("width:100%;max-width:400px;display:flex;flex-direction:column;gap:4px;text-align:left")}>
                    {"\n            "}
                    {L(v.checks).map(($c_4, __k4) => (
                      <F key={__k4}>
                        {"\n              "}
                        <div style={S(`display:flex;align-items:center;gap:14px;padding:12px 4px;opacity:${a($c_4?.o)};transition:opacity .3s`)}>
                          {"\n                "}
                          <span style={S(`width:28px;height:28px;border-radius:999px;background:${a($c_4?.bg)};display:grid;place-items:center;flex:none;transition:background .3s`)}>
                            <svg aria-hidden={"true"} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($c_4?.ck)};transition:opacity .3s`)}>
                              <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                            </svg>
                          </span>
                          {"\n                "}
                          <span style={S("font-size:16px;font-weight:500;min-width:0;overflow-wrap:anywhere")}>
                            {c($c_4?.label)}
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
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        {ok(v.hasFooter) ? (
          <>
            {"\n    "}
            <div style={S("position:absolute;left:0;right:0;bottom:0;padding:20px 24px 28px;background:linear-gradient(rgba(255,255,255,0),#fff 40%);display:flex;justify-content:center;gap:10px")}>
              {"\n      "}
              {ok(v.canBack) ? (
                <>
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:17px;font-weight:600;cursor:pointer")}>
                    {"Geri"}
                  </button>
                </>
              ) : null}
              {"\n      "}
              <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"), H("active", "transform:scale(.98)"))} onClick={v.next} style={S("height:56px;width:100%;max-width:400px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:17px;font-weight:600;cursor:pointer;transition:background .2s")}>
                {c(v.nextLabel)}
              </button>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n\n  "}
        {/* 55: görsel penceresi — önizleme; altında Kaldır / Değiştir (görsel yoksa Yükle). Seçilen dosya kırpmaya gider. */}
        {ok(v.gp?.open) ? (
          <>
            <div data-flow={"1"} onClick={v.gp?.close} style={S("position:fixed;inset:0;z-index:89;background:rgba(14,15,12,.55);backdrop-filter:blur(8px);display:grid;place-items:center;padding:24px;animation:obFade .2s ease backwards")}>
              <div className={cx("kb-pencere")} role={"dialog"} aria-modal={"true"} aria-label={v.gp?.title} onClick={v.gp?.stop} style={S("width:100%;max-width:440px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:28px;display:flex;flex-direction:column;gap:22px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:obPop .32s cubic-bezier(.2,.9,.3,1.1) backwards")}>
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                    {c(v.gp?.title)}
                  </span>
                  <button type={"button"} className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.gp?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                <div style={S("display:grid;place-items:center")}>
                  {ok(v.gp?.daire) ? (
                    <span style={S("width:200px;height:200px;border-radius:999px;overflow:hidden;background:var(--kb-notr, #EDF0EA);display:grid;place-items:center;font-size:56px;font-weight:700;color:var(--kb-ana, #163300);box-shadow:0 0 0 1px #E8EAE5")}>
                      {ok(v.gp?.src) ? (
                        <img src={v.gp?.src} alt={""} style={S("width:100%;height:100%;object-fit:cover;display:block")} />
                      ) : (
                        <span>
                          {c(v.initials)}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span style={S("position:relative;width:100%;aspect-ratio:16 / 7;border-radius:20px;overflow:hidden;background:var(--kb-yumusak, #E2F6D5);box-shadow:0 0 0 1px #E8EAE5")}>
                      {ok(v.gp?.src) ? (
                        <img src={v.gp?.src} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block")} />
                      ) : (
                        <span aria-hidden={"true"} style={S("position:absolute;inset:0;background:radial-gradient(120% 160% at 0% 0%,var(--kb-vurgu, #9FE870) 0%,var(--kb-orta, #C5EDAB) 38%,var(--kb-yumusak, #E2F6D5) 62%,var(--kb-notr-acik, #F6F7F4) 100%)")}></span>
                      )}
                    </span>
                  )}
                </div>
                <div style={S("display:flex;gap:10px")}>
                  {ok(v.gp?.src) ? (
                    <button type={"button"} className={cx(H("hover", "background:#FBE3E4"))} onClick={v.gp?.remove} style={S("height:52px;padding:0 24px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:#A11F26;font-size:16px;font-weight:600;cursor:pointer;font-family:inherit")}>
                      {"Kaldır"}
                    </button>
                  ) : null}
                  <label className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"), H("active", "transform:scale(.98)"))} style={S("flex:1;height:52px;border-radius:999px;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer;display:grid;place-items:center;transition:background .2s")}>
                    {c(v.gp?.sec)}
                    <input type={"file"} accept={"image/png,image/jpeg,image/webp"} onChange={v.gp?.onFile} style={S("display:none")} />
                  </label>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {ok(v.cropOpen) ? (
          <>
            {"\n    "}
            <div data-flow={"1"} onClick={v.crop?.cancel} style={S("position:fixed;inset:0;z-index:90;background:rgba(14,15,12,.55);backdrop-filter:blur(8px);display:grid;place-items:center;padding:24px;animation:obFade .2s ease backwards")}>
              {"\n      "}
              <div className={cx("kb-pencere")} role={"dialog"} aria-modal={"true"} aria-label={v.crop?.title} onClick={v.crop?.stop} style={S("width:100%;max-width:560px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:28px;display:flex;flex-direction:column;gap:20px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:obPop .32s cubic-bezier(.2,.9,.3,1.1) backwards")}>
                {"\n        "}
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  {"\n          "}
                  <div style={S("flex:1;display:flex;flex-direction:column;gap:4px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {c(v.crop?.title)}
                    </span>
                  </div>
                  {"\n          "}
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.crop?.cancel} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                  {"\n        "}
                </div>
                {"\n        "}
                <div style={S("display:grid;place-items:center;padding:8px 0")}>
                  {"\n          "}
                  <div onPointerDown={v.crop?.down} onPointerMove={v.crop?.move} onPointerUp={v.crop?.up} onPointerCancel={v.crop?.up} style={S(`position:relative;width:${a(v.crop?.w)};height:${a(v.crop?.h)};border-radius:${a(v.crop?.r)};overflow:hidden;background:var(--kb-notr, #EDF0EA);cursor:${a(v.crop?.cur)};touch-action:none;user-select:none;box-shadow:0 0 0 1px #E8EAE5`)}>
                    {"\n            "}
                    <img src={v.crop?.src} alt={""} draggable={"false"} style={S(`position:absolute;left:${a(v.crop?.left)};top:${a(v.crop?.top)};width:${a(v.crop?.iw)};height:${a(v.crop?.ih)};max-width:none;pointer-events:none;user-select:none`)} />
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n        "}
                <label style={S("display:flex;align-items:center;gap:12px")}>
                  {"\n          "}
                  <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                    {"Yakınlaştır"}
                  </span>
                  {"\n          "}
                  <input type={"range"} min={"1"} max={"3"} step={"0.01"} value={a(v.crop?.zoom)} onChange={v.crop?.onZoom} style={S("flex:1;accent-color:var(--kb-ana, #163300);cursor:pointer")} />
                  {"\n        "}
                </label>
                {"\n        "}
                <div style={S("display:flex;gap:10px")}>
                  {"\n          "}
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.crop?.cancel} style={S("height:52px;padding:0 24px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                    {"Vazgeç"}
                  </button>
                  {"\n          "}
                  <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"), H("active", "transform:scale(.98)"))} onClick={v.crop?.confirm} style={S("flex:1;height:52px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer;transition:background .2s")}>
                    {"Onayla"}
                  </button>
                  {"\n        "}
                </div>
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
      {"\n"}
    </>
  );
}
