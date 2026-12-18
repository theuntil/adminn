// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AgencyWizard.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AgencyWizardSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AgencyWizard" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes awIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n@keyframes awStep{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}\n@keyframes awPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}\n@keyframes awFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(3deg)}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div data-flow={"1"} style={S(`position:fixed;inset:0;z-index:${a(v.z)};background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:awIn .35s ease backwards`)}>
        {"\n  "}
        <div data-step={v.stp?.key} style={S("flex:1;overflow:auto")}>
          {"\n"}
          <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
            {"\n    "}
            <div style={S("display:flex;align-items:center;gap:12px;min-width:200px")}>
              {"\n      "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M6 6l12 12M18 6 6 18"}></path>
                </svg>
              </button>
              {"\n      "}
              <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                {"Yeni ajans hesabı"}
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
            <div style={S("justify-self:end;min-width:200px")}></div>
            {"\n  "}
          </div>
          {"\n\n    "}
          <div style={S(`max-width:620px;margin:0 auto;padding:36px 24px 64px;display:flex;flex-direction:column;gap:28px;box-sizing:border-box;min-height:${a(v.fill?.h)};justify-content:${a(v.fill?.jc)}`)}>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px")}>
              {"\n        "}
              {ok(v.head?.hasIcon) ? (
                <>
                  <img src={v.head?.icon} alt={""} style={S("width:148px;height:148px;object-fit:contain;animation:awFloat 5s ease-in-out infinite")} />
                </>
              ) : null}
              {"\n        "}
              {ok(v.s4) ? (
                <>
                  <span style={S(`width:128px;height:128px;margin-bottom:10px;border-radius:36px;background:${a(v.tile?.bg)};display:grid;place-items:center;overflow:hidden;font-weight:800;font-size:38px;color:#163300;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06);animation:awPop .6s cubic-bezier(.2,.8,.2,1) backwards`)}>
                    {ok(v.tile?.hasLogo) ? (
                      <>
                        <img src={v.d?.logo} alt={""} style={S("width:84px;height:84px;object-fit:contain")} />
                      </>
                    ) : null}
                    {ok(v.tile?.noLogo) ? (
                      <>
                        {c(v.ini)}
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
              {ok(v.head?.s) ? (
                <p style={S("margin:0;font-size:17px;line-height:1.5;color:#454745;width:100%;max-width:520px;text-wrap:balance")}>
                  {c(v.head?.s)}
                </p>
              ) : null}
              {"\n      "}
            </div>
            {"\n\n      "}
            {ok(v.s1) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:20px;animation:awStep .4s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <label style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Ajans adı"}
                    </span>
                    {"\n            "}
                    <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.d?.name)} onChange={v.onName} placeholder={"Ajansın tam adı"} autoComplete={"off"} style={S(`height:56px;width:100%;padding:0 16px;border-radius:10px;font-size:16px;outline:none;border:1px solid ${a(v.eb?.name)}`)} />
                    {"\n            "}
                    {ok(v.et?.hasName) ? (
                      <>
                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                          {c(v.et?.name)}
                        </span>
                      </>
                    ) : null}
                    {"\n          "}
                  </label>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <div style={S("display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end")}>
                      {"\n              "}
                      <label style={S("flex:1 1 150px;max-width:210px;min-width:0;display:flex;flex-direction:column;gap:8px")}>
                        {"\n                "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Kısa ad"}
                        </span>
                        {"\n                "}
                        <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.d?.short)} onChange={v.onShort} placeholder={"Kısa ad (haber imzası)"} autoComplete={"off"} style={S(`height:56px;width:100%;padding:0 16px;border-radius:10px;font-size:16px;outline:none;font-weight:600;border:1px solid ${a(v.eb?.short)}`)} />
                        {"\n              "}
                      </label>
                      {"\n              "}
                      <label style={S("flex:999 1 240px;min-width:0;display:flex;flex-direction:column;gap:8px")}>
                        {"\n                "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Web sitesi "}
                          <span style={S("font-weight:400;color:#454745")}>
                            {"(isteğe bağlı)"}
                          </span>
                        </span>
                        {"\n                "}
                        <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.d?.site)} onChange={v.onSite} placeholder={"https://"} inputMode={"url"} autoComplete={"off"} style={S(`height:56px;width:100%;padding:0 16px;border-radius:10px;font-size:16px;outline:none;border:1px solid ${a(v.eb?.site)}`)} />
                        {"\n              "}
                      </label>
                      {"\n            "}
                    </div>
                    {"\n            "}
                    {ok(v.et?.hasShort) ? (
                      <>
                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                          {c(v.et?.short)}
                        </span>
                      </>
                    ) : null}
                    {"\n            "}
                    {ok(v.et?.hasSite) ? (
                      <>
                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                          {c(v.et?.site)}
                        </span>
                      </>
                    ) : null}
                    {"\n            "}
                    <span style={S("font-size:13px;line-height:1.45;color:#454745")}>
                      {c(v.shortHint)}
                    </span>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <label style={S("display:flex;flex-direction:column;gap:8px")}>
                    {"\n            "}
                    <span style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Biyografi "}
                        <span style={S("font-weight:400;color:#454745")}>
                          {"(isteğe bağlı)"}
                        </span>
                      </span>
                      <span style={S(`font-size:13px;color:${a(v.bioInfo?.c)}`)}>
                        {c(v.bioInfo?.count)}
                      </span>
                    </span>
                    {"\n            "}
                    <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.d?.bio)} onChange={v.onBio} rows={"4"} placeholder={"Ajansı birkaç cümleyle anlat. Ajans sayfasında görünür."} style={S(`min-height:116px;padding:14px 16px;border-radius:10px;border:1px solid ${a(v.eb?.bio)};font-size:16px;line-height:1.5;font-family:inherit;color:inherit;resize:vertical;outline:none`)} />
                    {"\n            "}
                    {ok(v.et?.hasBio) ? (
                      <>
                        <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                          {c(v.et?.bio)}
                        </span>
                      </>
                    ) : null}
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
                <div style={S("display:flex;flex-direction:column;gap:22px;animation:awStep .4s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px")}>
                    {"\n            "}
                    <button className={cx(H("hover", "border-color:#163300"))} onClick={v.pickLight} aria-label={"Açık zemin logosunu seç"} style={S("min-height:168px;border-radius:24px;border:1px solid #E8EAE5;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;cursor:pointer;padding:18px;color:#0E0F0C;transition:border-color .2s")}>
                      {"\n              "}
                      <span style={S("height:64px;width:100%;display:grid;place-items:center")}>
                        {"\n                "}
                        {ok(v.lg?.hasLight) ? (
                          <>
                            <img src={v.d?.logo} alt={""} style={S("max-width:70%;max-height:60px;object-fit:contain")} />
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.lg?.noLight) ? (
                          <>
                            <span style={S(`width:60px;height:60px;border-radius:18px;background:${a(v.d?.color)};display:grid;place-items:center;font-weight:800;font-size:20px;color:#163300`)}>
                              {c(v.ini)}
                            </span>
                          </>
                        ) : null}
                        {"\n              "}
                      </span>
                      {"\n              "}
                      <span style={S("display:flex;flex-direction:column;align-items:center;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:700")}>
                          {"Açık zemin"}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c(v.lg?.lightTxt)}
                        </span>
                      </span>
                      {"\n            "}
                    </button>
                    {"\n            "}
                    <button className={cx(H("hover", "box-shadow:0 0 0 2px #9FE870"))} onClick={v.pickDark} aria-label={"Koyu zemin logosunu seç"} style={S("min-height:168px;border-radius:24px;border:1px solid #121511;background:#121511;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;cursor:pointer;padding:18px;color:#F4F5F2;transition:box-shadow .2s")}>
                      {"\n              "}
                      <span style={S("height:64px;width:100%;display:grid;place-items:center")}>
                        {"\n                "}
                        {ok(v.lg?.hasDark) ? (
                          <>
                            <img src={v.d?.logoDark} alt={""} style={S("max-width:70%;max-height:60px;object-fit:contain")} />
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.lg?.darkFromLight) ? (
                          <>
                            <span style={S("padding:8px 12px;border-radius:14px;background:#fff;display:grid;place-items:center")}>
                              <img src={v.d?.logo} alt={""} style={S("max-width:120px;max-height:40px;object-fit:contain")} />
                            </span>
                          </>
                        ) : null}
                        {"\n                "}
                        {ok(v.lg?.darkIni) ? (
                          <>
                            <span style={S(`width:60px;height:60px;border-radius:18px;background:${a(v.d?.color)};display:grid;place-items:center;font-weight:800;font-size:20px;color:#163300`)}>
                              {c(v.ini)}
                            </span>
                          </>
                        ) : null}
                        {"\n              "}
                      </span>
                      {"\n              "}
                      <span style={S("display:flex;flex-direction:column;align-items:center;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:700")}>
                          {"Koyu zemin"}
                        </span>
                        <span style={S("font-size:13px;color:#C9CCC5;text-align:center")}>
                          {c(v.lg?.darkTxt)}
                        </span>
                      </span>
                      {"\n            "}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    <span style={S("font-size:14px;font-weight:600")}>
                      {"Logo yokken kullanılacak renk"}
                    </span>
                    {"\n            "}
                    <div role={"radiogroup"} aria-label={"Logo yokken kullanılacak renk"} style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                      {L(v.swatches).map(($w_2, __k2) => (
                        <F key={__k2}>
                          <button onClick={$w_2?.pick} role={"radio"} aria-checked={$w_2?.on} aria-label={$w_2?.label} style={S(`width:40px;height:40px;border-radius:999px;border:3px solid ${a($w_2?.ring)};background:${a($w_2?.c)};cursor:pointer;padding:0;box-shadow:inset 0 0 0 3px #fff`)}></button>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.s3) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:22px;animation:awStep .4s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("display:flex;align-items:center;gap:16px;padding:18px;border-radius:24px;background:#F6F7F4")}>
                    {"\n            "}
                    <span style={S(`width:72px;height:72px;border-radius:20px;background:${a(v.tile?.bg)};display:grid;place-items:center;overflow:hidden;flex:none;font-weight:800;font-size:22px;color:#163300;box-shadow:0 0 0 1px #E8EAE5`)}>
                      {ok(v.tile?.hasLogo) ? (
                        <>
                          <img src={v.d?.logo} alt={""} style={S("width:52px;height:52px;object-fit:contain")} />
                        </>
                      ) : null}
                      {ok(v.tile?.noLogo) ? (
                        <>
                          {c(v.ini)}
                        </>
                      ) : null}
                    </span>
                    {"\n            "}
                    <span style={S("width:56px;height:56px;border-radius:16px;background:#121511;display:grid;place-items:center;overflow:hidden;flex:none;font-weight:800;font-size:16px;color:#163300")}>
                      {ok(v.lg?.hasDark) ? (
                        <>
                          <img src={v.d?.logoDark} alt={""} style={S("width:40px;height:40px;object-fit:contain")} />
                        </>
                      ) : null}
                      {ok(v.lg?.darkFromLight) ? (
                        <>
                          <span style={S("padding:4px 6px;border-radius:8px;background:#fff;display:grid;place-items:center")}>
                            <img src={v.d?.logo} alt={""} style={S("width:34px;height:22px;object-fit:contain")} />
                          </span>
                        </>
                      ) : null}
                      {ok(v.lg?.darkIni) ? (
                        <>
                          <span style={S(`width:40px;height:40px;border-radius:12px;background:${a(v.d?.color)};display:grid;place-items:center`)}>
                            {c(v.ini)}
                          </span>
                        </>
                      ) : null}
                    </span>
                    {"\n            "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:700;overflow-wrap:anywhere")}>
                        {c(v.sum?.name)}
                      </span>
                      <span style={S("font-size:14px;color:#454745;overflow-wrap:anywhere")}>
                        {"Kısa ad: "}
                        {c(v.sum?.short)}
                      </span>
                      {ok(v.hasSite) ? (
                        <>
                          <span style={S("font-size:14px;color:#454745;overflow-wrap:anywhere")}>
                            {c(v.sum?.site)}
                          </span>
                        </>
                      ) : null}
                    </span>
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5;overflow:hidden")}>
                    {"\n            "}
                    {L(v.rows).map(($r_3, __k3) => (
                      <F key={__k3}>
                        {"\n              "}
                        <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_3?.go} style={S("display:flex;align-items:center;gap:12px;padding:14px 18px;border:none;border-bottom:1px solid #F0F1EE;background:#fff;text-align:left;cursor:pointer;color:#0E0F0C")}>
                          {"\n                "}
                          <span style={S("width:104px;flex:none;font-size:14px;color:#454745")}>
                            {c($r_3?.k)}
                          </span>
                          {"\n                "}
                          <span style={S("flex:1;min-width:0;font-size:15px;font-weight:600;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                            {c($r_3?.v)}
                          </span>
                          {"\n                "}
                          <span style={S("font-size:13px;font-weight:600;color:#163300")}>
                            {"Düzenle"}
                          </span>
                          {"\n              "}
                        </button>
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
                <div style={S("display:flex;flex-direction:column;align-items:center;gap:20px;animation:awStep .4s cubic-bezier(.2,.8,.2,1) backwards")}>
                  {"\n          "}
                  <div style={S("width:100%;max-width:420px;display:flex;flex-direction:column;gap:10px")}>
                    {"\n            "}
                    {L(v.tips).map(($t_4, __k4) => (
                      <F key={__k4}>
                        {"\n              "}
                        <div style={S("display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:18px;background:#F6F7F4")}>
                          <span style={S("width:24px;height:24px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                            {c($t_4?.n)}
                          </span>
                          <span style={S("font-size:14px;line-height:1.5;color:#454745")}>
                            {c($t_4?.t)}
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
              </>
            ) : null}
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
          {"\n    "}
          <div style={S("width:100%;max-width:620px;display:flex;gap:10px")}>
            {"\n      "}
            {ok(v.canBack) ? (
              <>
                <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                  {"Geri"}
                </button>
              </>
            ) : null}
            {"\n      "}
            {ok(v.hasAlt) ? (
              <>
                <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.alt} style={S("height:56px;padding:0 24px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                  {c(v.altLabel)}
                </button>
              </>
            ) : null}
            {"\n      "}
            <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.next} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:background .2s")}>
              {c(v.nextLabel)}
            </button>
            {"\n    "}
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
