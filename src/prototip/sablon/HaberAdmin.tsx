// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← Haber Admin.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function HaberAdminSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-HaberAdmin" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\nbody{margin:0;background:#fff;color:#0E0F0C;font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;font-feature-settings:\"calt\"}\n*{box-sizing:border-box}\na{color:#163300;text-decoration:underline;text-underline-offset:3px}\na:hover{color:#0D1F00}\ninput,select,button,textarea{font-family:inherit}\n@keyframes fadeIn{from{opacity:0}to{opacity:1}}\n@keyframes fadeOut{from{opacity:1}to{opacity:0}}\n@keyframes flowIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}\n@keyframes flowOut{from{opacity:1}to{opacity:0;transform:translateY(16px)}}\n@keyframes modalIn{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}\n@keyframes modalOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(10px) scale(.97)}}\n@keyframes stepIn{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:none}}\n@keyframes pageIn{from{opacity:0}to{opacity:1}}\n@media(max-width:760px){.fl-lab[data-on=\"0\"]{visibility:hidden}}\n.sh-burger{display:none}.sh-only-m{display:none}.sh-scrim{display:none}\n@media(max-width:900px){\n.sh-root{grid-template-columns:minmax(0,1fr)!important}\n.sh-aside{position:fixed!important;left:0;top:0;bottom:0;width:min(304px,86vw);height:100dvh!important;z-index:70;transform:translateX(-105%);transition:transform .32s cubic-bezier(.22,1,.36,1);border-right:none!important;border-radius:0 28px 28px 0}\n.sh-root[data-nav=\"1\"] .sh-aside{transform:none;box-shadow:0 0 80px rgba(14,15,12,.3)}\n.sh-root[data-nav=\"1\"] .sh-scrim{display:block;position:fixed;inset:0;z-index:69;background:rgba(14,15,12,.45);animation:pageIn .25s ease both}\n.sh-burger{display:grid}.sh-only-m{display:flex}.sh-hide-m{display:none!important}\n.sh-head{padding:10px 12px!important;gap:8px!important}\n.sh-content{padding:20px 16px 120px!important;gap:22px!important}\n}\n@media(max-width:760px){\n.fl-head{grid-template-columns:auto minmax(0,1fr)!important;padding:10px 14px 12px!important;gap:6px 10px!important}\n.fl-head>:first-child{grid-column:1;grid-row:1}.fl-head>:last-child{grid-column:2;grid-row:1}\n.fl-step{grid-column:1/-1!important;grid-row:2!important;width:auto!important;max-width:none!important;justify-self:stretch!important;margin:2px 40px 0!important}\n.m-stack{grid-template-columns:minmax(0,1fr)!important}\n.ml-grid{height:auto!important;min-height:0!important}\n.m-wrap{flex-wrap:wrap!important}.m-wrap>div{flex:1 1 100%!important}\n:has(>.tb-row){overflow-x:auto!important;-webkit-overflow-scrolling:touch}\n.tb-row{min-width:680px}\n[data-flow][style*=\"place-items\"]{padding:12px!important}\n[role=\"dialog\"]{border-radius:28px!important;max-height:calc(100dvh - 24px)!important}\n}\n@media(max-width:520px){.m-g2{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n[data-flow]>div>*{flex-shrink:0}\n@keyframes toastIn{from{opacity:0;transform:translateY(-16px) scale(.94)}to{opacity:1;transform:none}}\n@keyframes toastOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-12px) scale(.96)}}\n@keyframes spin{to{transform:rotate(360deg)}}\n@keyframes popIn{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.08)}100%{transform:scale(1)}}\n@keyframes draw{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}\n@keyframes ring{from{transform:scale(.8);opacity:.7}to{transform:scale(1.9);opacity:0}}\n@keyframes drawerIn{from{transform:translateX(100%)}to{transform:none}}\n@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}\nbody:has([data-flow]) main>header{z-index:0!important}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n\n"}
      <div className={cx("sh-root")} data-nav={v.nav?.attr} style={S("display:grid;grid-template-columns:264px minmax(0,1fr);min-height:100vh;background:#fff")}>
        {"\n\n  "}
        <aside className={cx("sh-aside")} style={S("position:sticky;top:0;height:100vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:24px 16px;border-right:1px solid #E8EAE5;background:#fff")}>
          {"\n    "}
          {L(v.groups).map(($g_1, __k1) => (
            <F key={__k1}>
              {"\n      "}
              <div style={S(`display:flex;flex-direction:column;gap:2px;padding-top:${a($g_1?.pt)}`)}>
                {"\n        "}
                {ok($g_1?.hasTitle) ? (
                  <>
                    {"\n          "}
                    <button className={cx(H("hover", "color:#0E0F0C"))} onClick={$g_1?.toggle} style={S("display:flex;align-items:center;justify-content:space-between;height:32px;padding:0 12px;border:none;background:transparent;font-size:13px;font-weight:600;color:#6A6C6A;cursor:pointer;border-radius:8px")}>
                      {"\n            "}
                      <span>
                        {c($g_1?.title)}
                      </span>
                      {"\n            "}
                      <svg style={S(`transform:rotate(${a($g_1?.rot)});transition:transform .2s`)} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M6 9l6 6 6-6"}></path>
                      </svg>
                      {"\n          "}
                    </button>
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok($g_1?.open) ? (
                  <>
                    {"\n          "}
                    {L($g_1?.items).map(($n_2, __k2) => (
                      <F key={__k2}>
                        {"\n            "}
                        <button className={cx(H("hover", "background:#EDF0EA"))} onClick={$n_2?.go} style={S(`display:flex;align-items:center;gap:12px;height:44px;padding:0 12px;border:none;border-radius:999px;background:${a($n_2?.bg)};color:${a($n_2?.fg)};font-size:15px;font-weight:${a($n_2?.fw)};cursor:pointer;text-align:left;transition:background .15s`)}>
                          {"\n              "}
                          <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={$n_2?.icon}></path>
                          </svg>
                          {"\n              "}
                          <span style={S("flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($n_2?.label)}
                          </span>
                          {"\n              "}
                          {ok($n_2?.hasBadge) ? (
                            <>
                              <span style={S("min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:#9FE870;color:#0E0F0C;font-size:12px;font-weight:700;display:grid;place-items:center")}>
                                {c($n_2?.badge)}
                              </span>
                            </>
                          ) : null}
                          {"\n            "}
                        </button>
                        {"\n          "}
                      </F>
                    ))}
                    {"\n        "}
                  </>
                ) : null}
                {"\n      "}
              </div>
              {"\n    "}
            </F>
          ))}
          {"\n    "}
          {ok(v.rolDegistir) ? (
            <>
              <div className={cx("sh-only-m")} title={"Paneli bu rolle gör"} style={S("margin-top:16px;border-radius:999px;background:#EDF0EA;padding:3px;flex:none")}>
                {"\n      "}
                {L(v.roleOpts).map(($o_3, __k3) => (
                  <F key={__k3}>
                    <button onClick={$o_3?.pick} style={S(`flex:1;height:38px;padding:0 8px;border-radius:999px;border:none;background:${a($o_3?.bg)};color:${a($o_3?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($o_3?.label)}
                    </button>
                  </F>
                ))}
                {"\n    "}
              </div>
            </>
          ) : null}
          {"\n  "}
        </aside>
        {"\n  "}
        <div className={cx("sh-scrim")} onClick={v.nav?.close}></div>
        {"\n\n  "}
        <main style={S("min-width:0;display:flex;flex-direction:column")}>
          {"\n    "}
          <header className={cx("sh-head")} style={S("position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;padding:14px 20px;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);border-bottom:1px solid #F0F1EE")}>
            {"\n      "}
            <button className={cx("sh-burger")} onClick={v.nav?.toggle} aria-label={"Menüyü aç"} aria-expanded={v.nav?.open} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;place-items:center;cursor:pointer;flex:none")}>
              <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                <path d={"M4 7h16M4 12h16M4 17h16"}></path>
              </svg>
            </button>
            {"\n      "}
            <button className={cx("sh-search", H("hover", "background:#E2E7DD"))} onClick={v.cmd?.open} style={S("flex:1 1 200px;min-width:44px;max-width:440px;display:flex;align-items:center;gap:10px;height:44px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#6A6C6A;cursor:pointer;text-align:left")}>
              {"\n        "}
              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
              </svg>
              {"\n        "}
              <span style={S("flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                {"Ara…"}
              </span>
              {"\n      "}
            </button>
            {"\n      "}
            <div style={S("flex:1")}></div>
            {"\n      "}
            {ok(v.rolDegistir) ? (
              <>
                <div className={cx("sh-hide-m")} title={"Paneli bu rolle gör"} style={S("display:flex;border-radius:999px;background:#EDF0EA;padding:3px;flex:none")}>
                  {"\n        "}
                  {L(v.roleOpts).map(($o_4, __k4) => (
                    <F key={__k4}>
                      <button onClick={$o_4?.pick} style={S(`height:34px;padding:0 12px;border-radius:999px;border:none;background:${a($o_4?.bg)};color:${a($o_4?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .2s`)}>
                        {c($o_4?.label)}
                      </button>
                    </F>
                  ))}
                  {"\n      "}
                </div>
              </>
            ) : null}
            {"\n      "}
            {ok(v.demoOn) ? (
              <>
                <button onClick={v.goDemo} style={S("display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;border:none;background:#E6F0FF;color:#1A3D8F;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;flex:none")}>
                  <span style={S("width:8px;height:8px;border-radius:999px;background:#1A3D8F")}></span>
                  {"Sunum modu"}
                </button>
              </>
            ) : null}
            {"\n      "}
            {ok(v.maint) ? (
              <>
                {"\n        "}
                <button onClick={v.goSettings} style={S("display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;border:none;background:#FFF1D1;color:#6B4500;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;flex:none")}>
                  {"\n          "}
                  <span style={S("width:8px;height:8px;border-radius:999px;background:#DF8700;animation:pulse 1.4s ease infinite")}></span>
                  {"Bakım modu açık\n        "}
                </button>
                {"\n      "}
              </>
            ) : null}
            {"\n      "}
            {ok(v.notAdv) ? (
              <>
                <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.97)"))} onClick={v.goNewsNew} style={S("display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 18px 0 14px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none;transition:background .15s,transform .15s")}>
                  {"\n        "}
                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                    <path d={"M12 5v14M5 12h14"}></path>
                  </svg>
                  <span className={cx("sh-hide-m")}>
                    {"Haber ekle"}
                  </span>
                  {"\n      "}
                </button>
              </>
            ) : null}
            {"\n      "}
            <Dc ad="KutuZili" api={v.api} />
            {"\n      "}
            <div style={S("position:relative;flex:none")}>
              {"\n        "}
              <button className={cx(H("hover", "background:#EDF0EA"))} onClick={v.pm?.toggle} title={`${a(v.me?.n)} · ${a(v.me?.r)}`} style={S("display:flex;align-items:center;gap:6px;height:44px;padding:0 10px 0 2px;border-radius:999px;border:none;background:transparent;cursor:pointer;color:#0E0F0C;flex:none")}>
                {"\n        "}
                <span style={S(`width:40px;height:40px;border-radius:999px;background:${a(v.me?.bg)};display:grid;place-items:center;font-weight:700;font-size:14px;color:#163300`)}>
                  {c(v.me?.i)}
                </span>
                {"\n        \n        "}
                <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M6 9l6 6 6-6"}></path>
                </svg>
                {"\n      "}
              </button>
              {"\n        "}
              {ok(v.pm?.open) ? (
                <>
                  {"\n          "}
                  <div onClick={v.pm?.close} style={S("position:fixed;inset:0;z-index:40")}></div>
                  {"\n          "}
                  <div style={S("position:absolute;right:0;top:52px;z-index:41;width:260px;background:#fff;border:1px solid #E8EAE5;border-radius:20px;box-shadow:0 20px 50px rgba(14,15,12,.16);padding:8px;display:flex;flex-direction:column;gap:2px;animation:pageIn .2s ease both")}>
                    {"\n            "}
                    <div style={S("display:flex;align-items:center;gap:10px;padding:10px 10px 12px;border-bottom:1px solid #F0F1EE;margin-bottom:4px")}>
                      <span style={S(`width:40px;height:40px;border-radius:999px;background:${a(v.me?.bg)};display:grid;place-items:center;font-weight:700;font-size:14px;color:#163300;flex:none`)}>
                        {c(v.me?.i)}
                      </span>
                      <span style={S("display:flex;flex-direction:column;min-width:0")}>
                        <span style={S("font-size:14px;font-weight:700")}>
                          {c(v.me?.n)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c(v.me?.r)}
                        </span>
                      </span>
                    </div>
                    {"\n            "}
                    <button className={cx(H("hover", "background:#F6F7F4"))} onClick={v.pm?.profile} style={S("display:flex;align-items:center;gap:10px;height:42px;padding:0 10px;border:none;border-radius:12px;background:transparent;color:#0E0F0C;font-size:14px;font-weight:600;cursor:pointer;text-align:left")}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"}></path>
                      </svg>
                      {"Profilim"}
                    </button>
                    {"\n            "}
                    {ok(v.pm?.temaVar) ? (
                      <>
                        <button className={cx(H("hover", "background:#F6F7F4"))} onClick={v.pm?.theme} style={S("display:flex;align-items:center;gap:10px;height:42px;padding:0 10px;border:none;border-radius:12px;background:transparent;color:#0E0F0C;font-size:14px;font-weight:600;cursor:pointer;text-align:left")}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"}></path>
                          </svg>
                          <span style={S("flex:1")}>
                            {"Koyu mod"}
                          </span>
                          <div style={S(`width:40px;height:24px;border-radius:999px;background:${a(v.pm?.track)};padding:2px;transition:background .25s;flex:none`)}>
                            <div style={S(`width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.pm?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                          </div>
                        </button>
                      </>
                    ) : null}
                    {"\n            "}
                    <button className={cx(H("hover", "background:#FBE6E7"))} onClick={v.pm?.logout} style={S("display:flex;align-items:center;gap:10px;height:42px;padding:0 10px;border:none;border-radius:12px;background:transparent;color:#CB272F;font-size:14px;font-weight:600;cursor:pointer;text-align:left")}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"}></path>
                      </svg>
                      {"Çıkış yap"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </>
              ) : null}
              {"\n      "}
            </div>
            {"\n    "}
          </header>
          {"\n\n    "}
          <div className={cx("sh-content")} style={S("width:100%;max-width:1240px;margin:0 auto;padding:32px 24px 160px;display:flex;flex-direction:column;gap:28px")}>
            {ok(v.sunumUyari) ? (
              <>
                <div role={"status"} style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px;background:#FFF1D1;color:#4A3600;font-size:14px;line-height:1.45")}>
                  <span aria-hidden={"true"} style={S("width:10px;height:10px;flex:none;border-radius:999px;background:#DF8700")}></span>
                  <span style={S("flex:1;min-width:0")}>
                    <strong>
                      {"Sunum modu açık."}
                    </strong>
                    {" Panel istatistikleri ölçeklenmiş gösteriliyor; gerçek sayılar değil."}
                  </span>
                  <button onClick={v.sunumKapat} style={S("flex:none;height:32px;padding:0 12px;border-radius:999px;border:1px solid #DF8700;background:transparent;color:#4A3600;font-size:13px;font-weight:600;cursor:pointer")}>
                    {"Ayarlar"}
                  </button>
                </div>
              </>
            ) : null}
            {"\n      "}
            {ok(v.showWrap) ? (
              <>
                <div style={S("display:flex;flex-direction:column;gap:14px")}>
                  {"\n        "}
                  {ok(v.meta?.hasBack) ? (
                    <>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.meta?.back} style={S("align-self:flex-start;display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 14px 0 8px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"\n            "}
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M15 6l-6 6 6 6"}></path>
                        </svg>
                        {c(v.meta?.backLabel)}
                        {"\n          "}
                      </button>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n"}
                  {ok(v.showHead) ? (
                    <>
                      {"\n        "}
                      <div style={S("display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap")}>
                        {"\n          "}
                        <div style={S("flex:1;min-width:260px;display:flex;flex-direction:column;gap:6px")}>
                          {"\n            "}
                          <h1 style={S("margin:0;font-size:30px;line-height:1.15;font-weight:600;letter-spacing:-0.021em")}>
                            {c(v.meta?.title)}
                          </h1>
                          {"\n            \n          "}
                        </div>
                        {"\n          "}
                        {ok(v.isDashPage) ? (
                          <>
                            {"\n            "}
                            <div onClick={v.toggleMaintMini} title={"Bakım modu"} style={S(`flex:none;display:flex;align-items:center;gap:10px;height:48px;padding:0 6px 0 16px;border-radius:999px;background:${a(v.mm?.bg)};border:1px solid ${a(v.mm?.bd)};cursor:pointer;transition:background .3s`)}>
                              {"\n              "}
                              <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.mm?.dot)}`)}></span>
                              <span style={S("display:flex;flex-direction:column;line-height:1.15;flex:none")}>
                                <span style={S("font-size:11px;font-weight:600;color:#6A6C6A;white-space:nowrap")}>
                                  {"Bakım modu"}
                                </span>
                                <span style={S("font-size:13px;font-weight:700;color:#0E0F0C;white-space:nowrap")}>
                                  {c(v.mm?.label)}
                                </span>
                              </span>
                              {"\n              "}
                              <div style={S(`width:40px;height:24px;border-radius:999px;background:${a(v.mm?.track)};padding:2px;transition:background .25s;flex:none;margin-left:4px`)}>
                                <div style={S(`width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18);transform:translateX(${a(v.mm?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                              </div>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </>
                        ) : null}
                        {"\n          "}
                        <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                          {"\n            "}
                          {L(v.meta?.actions).map(($a_5, __k5) => (
                            <F key={__k5}>
                              {"\n              "}
                              <button className={cx(H("hover", "filter:brightness(.95)"), H("active", "transform:scale(.97)"))} onClick={$a_5?.fn} title={$a_5?.title} style={S(`display:inline-flex;align-items:center;justify-content:center;gap:6px;height:48px;min-width:48px;padding:${a($a_5?.pad)};border-radius:999px;border:none;background:${a($a_5?.bg)};color:${a($a_5?.fg)};font-size:16px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none;transition:filter .15s,transform .15s`)}>
                                {ok($a_5?.hasIcon) ? (
                                  <>
                                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={$a_5?.icon}></path>
                                    </svg>
                                  </>
                                ) : null}
                                {c($a_5?.label)}
                              </button>
                              {"\n            "}
                            </F>
                          ))}
                          {"\n          "}
                        </div>
                        {"\n        "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n      "}
                </div>
              </>
            ) : null}
            {"\n      "}
            {ok(v.yukleniyor) ? (
              <>
                <div className={cx("kb-iskelet")} role={"status"} aria-live={"polite"} aria-label={"Yükleniyor"} style={S("display:flex;flex-direction:column;gap:16px")}>
                  <div style={S("height:40px;width:min(420px,60%);border-radius:12px;background:#EDF0EA")}></div>
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px")}>
                    <div style={S("height:118px;border-radius:24px;background:#F0F1EE")}></div>
                    <div style={S("height:118px;border-radius:24px;background:#F0F1EE")}></div>
                    <div style={S("height:118px;border-radius:24px;background:#F0F1EE")}></div>
                    <div style={S("height:118px;border-radius:24px;background:#F0F1EE")}></div>
                  </div>
                  <div style={S("display:flex;flex-direction:column;gap:14px;padding:22px;border-radius:24px;background:#fff;border:1px solid #F0F1EE")}>
                    <div style={S("height:18px;width:38%;border-radius:8px;background:#EDF0EA")}></div>
                    <div style={S("height:14px;border-radius:7px;background:#F0F1EE")}></div>
                    <div style={S("height:14px;border-radius:7px;background:#F0F1EE")}></div>
                    <div style={S("height:14px;width:82%;border-radius:7px;background:#F0F1EE")}></div>
                    <div style={S("height:14px;border-radius:7px;background:#F0F1EE")}></div>
                    <div style={S("height:14px;width:64%;border-radius:7px;background:#F0F1EE")}></div>
                  </div>
                </div>
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.show?.insights) ? (
              <>
                <Dc ad="AdminInsights" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.news) ? (
              <>
                <Dc ad="AdminNews" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.content) ? (
              <>
                <Dc ad="AdminContent" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.people) ? (
              <>
                <Dc ad="AdminPeople" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.system) ? (
              <>
                <Dc ad="AdminSystem" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.ninsight) ? (
              <>
                <Dc ad="NewsInsight" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.notify) ? (
              <>
                <Dc ad="AdminNotify" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {ok(v.show?.kutu) ? (
              <>
                <Dc ad="BildirimKutusu" view={v.route?.page} rid={v.route?.id} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.ads) ? (
              <>
                <Dc ad="AdminAds" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.services) ? (
              <>
                <Dc ad="AdminServices" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {ok(v.show?.servisler) ? (
              <>
                <Dc ad="ServislerSayfasi" db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.guard) ? (
              <>
                <Dc ad="AdminGuard" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n      "}
            {ok(v.show?.mail) ? (
              <>
                <Dc ad="AdminMail" view={v.route?.page} rid={v.route?.id} db={v.db} api={v.api} />
              </>
            ) : null}
            {"\n    "}
          </div>
          {"\n  "}
        </main>
        {"\n"}
      </div>
      {"\n\n"}
      <div style={S(`position:fixed;left:calc(50% + 132px);bottom:24px;z-index:40;transform:translate(-50%,${a(v.bar?.y)});opacity:${a(v.bar?.o)};pointer-events:${a(v.bar?.pe)};visibility:${a(v.bar?.vis)};transition:transform .5s cubic-bezier(.2,1.2,.3,1),opacity .3s,visibility 0s linear ${a(v.bar?.visGec)};display:flex;align-items:center;gap:12px;padding:10px 10px 10px 24px;border-radius:999px;background:#163300;color:#fff;box-shadow:0 18px 50px rgba(14,15,12,.28);min-width:480px`)}>
        {"\n  "}
        <span style={S("width:8px;height:8px;border-radius:999px;background:#9FE870")}></span>
        {"\n  "}
        <div style={S("flex:1;font-size:15px;font-weight:600")}>
          {c(v.bar?.label)}
        </div>
        {"\n  "}
        <button className={cx(H("hover", "background:rgba(255,255,255,.1)"))} onClick={v.discard} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:transparent;color:#fff;font-weight:600;font-size:15px;cursor:pointer")}>
          {"Vazgeç"}
        </button>
        {"\n  "}
        <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.97)"))} onClick={v.doSave} style={S("height:44px;min-width:112px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-weight:600;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px")}>
          {"\n    "}
          {ok(v.saving) ? (
            <>
              <span style={S("width:16px;height:16px;border-radius:999px;border:2px solid rgba(22,51,0,.25);border-top-color:#163300;animation:spin .7s linear infinite")}></span>
            </>
          ) : null}
          {"\n    "}
          {c(v.bar?.btn)}
          {"\n  "}
        </button>
        {"\n"}
      </div>
      {"\n\n"}
      {ok(v.pdOpen) ? (
        <>
          <Dc ad="PushDialog" n={v.pdNews} db={v.db} onSend={v.pdSend} onClose={v.pdClose} />
        </>
      ) : null}
      {"\n"}
      {ok(v.loggedOut) ? (
        <>
          <Dc ad="AdminLogin" site={v.lgSite} onDone={v.loginDone} />
        </>
      ) : null}
      {"\n"}
      {ok(v.obOpen) ? (
        <>
          <Dc ad="SiteSetup" api={v.api} db={v.db} onDone={v.obFinish} onClose={v.obClose} />
        </>
      ) : null}
      {"\n\n"}
      {ok(v.gfOpen) ? (
        <>
          {"\n  "}
          <div style={S(`position:fixed;inset:0;z-index:55;background:#fff;display:flex;flex-direction:column;animation:${a(v.gf?.anim)}`)}>
            {"\n    "}
            <div data-step={v.gf?.stp?.key} style={S("flex:1;overflow:auto")}>
              {"\n"}
              <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                {"\n      "}
                <div style={S("width:220px;display:flex;align-items:center;gap:12px")}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gfClose} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                  {"\n        "}
                  <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                    {c(v.gf?.heading)}
                  </span>
                  {"\n      "}
                </div>
                {"\n      "}
                <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.gf?.stp?.total} aria-valuenow={v.gf?.stp?.now} aria-valuetext={v.gf?.stp?.text} style={S(`width:min(${a(v.gf?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                  {"\n        "}
                  <div style={S("position:relative;height:6px")}>
                    <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.gf?.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    <span style={S(`position:absolute;left:${a(v.gf?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                  </div>
                  {"\n        "}
                  <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                    <div style={S(`display:flex;justify-content:space-between;width:${a(v.gf?.stp?.sw)};transform:${a(v.gf?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                      {L(v.gf?.stp?.dots).map(($dt_6, __k6) => (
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
                <div style={S("justify-self:end;width:220px")}></div>
                {"\n    "}
              </div>
              {"\n\n      "}
              <div style={S("max-width:600px;margin:0 auto;padding:48px 24px")}>
                {"\n        "}
                {L(v.gf?.steps).map(($st_7, __k7) => (
                  <F key={__k7}>
                    {"\n          "}
                    {ok($st_7?.active) ? (
                      <>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:24px;animation:stepIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                            {"\n                "}
                            {ok($st_7?.hasIcon) ? (
                              <>
                                <div style={S(`width:168px;height:168px;background-image:url(${a($st_7?.icon)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></div>
                              </>
                            ) : null}
                            {"\n                "}
                            <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:58px;line-height:.92;font-weight:400")}>
                              {c($st_7?.title)}
                            </h2>
                            {"\n                "}
                            {"\n              "}
                          </div>
                          {"\n              "}
                          {L($st_7?.fields).map(($f_8, __k8) => (
                            <F key={__k8}>
                              {"\n                "}
                              <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                {"\n                  "}
                                {ok($f_8?.hasLabel) ? (
                                  <>
                                    <span style={S("font-size:14px;font-weight:600")}>
                                      {c($f_8?.label)}
                                    </span>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isInput) ? (
                                  <>
                                    <input className={cx(H("hover", "border-color:#868685"), H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={$f_8?.inputType} value={a($f_8?.value)} onChange={$f_8?.onChange} placeholder={$f_8?.placeholder} style={S(`width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a($f_8?.border)};background:#fff;font-size:16px;color:#0E0F0C;outline:none;transition:border-color .15s,box-shadow .15s`)} />
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isArea) ? (
                                  <>
                                    <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_8?.value)} onChange={$f_8?.onChange} placeholder={$f_8?.placeholder} rows={"4"} style={S(`width:100%;padding:14px 16px;border-radius:10px;border:1px solid ${a($f_8?.border)};font-size:16px;line-height:1.5;outline:none;resize:vertical`)} />
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isSelect) ? (
                                  <>
                                    <select className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_8?.value)} onChange={$f_8?.onChange} style={S("width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:16px;outline:none;cursor:pointer")}>
                                      {L($f_8?.options).map(($o_9, __k9) => (
                                        <F key={__k9}>
                                          <option value={a($o_9)}>
                                            {c($o_9)}
                                          </option>
                                        </F>
                                      ))}
                                    </select>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isSeg) ? (
                                  <>
                                    <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                                      {L($f_8?.opts).map(($o_10, __k10) => (
                                        <F key={__k10}>
                                          <button onClick={$o_10?.pick} style={S(`flex:1;height:44px;border-radius:999px;border:none;background:${a($o_10?.bg)};color:${a($o_10?.fg)};font-size:15px;font-weight:600;cursor:pointer;transition:all .2s;white-space:nowrap`)}>
                                            {c($o_10?.label)}
                                          </button>
                                        </F>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isCards) ? (
                                  <>
                                    {"\n                    "}
                                    <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                      {"\n                      "}
                                      {L($f_8?.opts).map(($o_11, __k11) => (
                                        <F key={__k11}>
                                          {"\n                        "}
                                          <button className={cx(H("hover", "border-color:#163300"))} onClick={$o_11?.pick} style={S(`display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:20px;border:2px solid ${a($o_11?.border)};background:${a($o_11?.bg)};cursor:pointer;text-align:left;transition:all .2s`)}>
                                            {"\n                          "}
                                            <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($o_11?.iconBg)};color:#163300;display:grid;place-items:center;flex:none;transition:background .2s`)}>
                                              <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                                <path d={$o_11?.icon}></path>
                                              </svg>
                                            </span>
                                            {"\n                          "}
                                            <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                              <span style={S("font-size:17px;font-weight:600;color:#0E0F0C")}>
                                                {c($o_11?.label)}
                                              </span>
                                            </span>
                                            {"\n                          "}
                                            <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($o_11?.radio)};display:grid;place-items:center;flex:none`)}>
                                              <span style={S(`width:12px;height:12px;border-radius:999px;background:#163300;transform:scale(${a($o_11?.on)});transition:transform .2s cubic-bezier(.3,1.5,.5,1)`)}></span>
                                            </span>
                                            {"\n                        "}
                                          </button>
                                          {"\n                      "}
                                        </F>
                                      ))}
                                      {"\n                    "}
                                    </div>
                                    {"\n                  "}
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isChips) ? (
                                  <>
                                    <div style={S("display:flex;flex-wrap:wrap;gap:8px")}>
                                      {L($f_8?.opts).map(($o_12, __k12) => (
                                        <F key={__k12}>
                                          <button onClick={$o_12?.pick} style={S(`display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:999px;border:none;background:${a($o_12?.bg)};color:${a($o_12?.fg)};font-size:15px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                                            <span style={S(`width:18px;height:18px;border-radius:999px;background:${a($o_12?.dot)};display:grid;place-items:center`)}>
                                              <svg width={"11"} height={"11"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"3.4"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($o_12?.ck)}`)}>
                                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                              </svg>
                                            </span>
                                            {c($o_12?.label)}
                                          </button>
                                        </F>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isSwatch) ? (
                                  <>
                                    <div style={S("display:flex;gap:12px;flex-wrap:wrap")}>
                                      {L($f_8?.opts).map(($o_13, __k13) => (
                                        <F key={__k13}>
                                          <button onClick={$o_13?.pick} style={S(`width:56px;height:56px;border-radius:999px;border:3px solid ${a($o_13?.ring)};padding:4px;background:#fff;cursor:pointer;transition:border-color .2s`)}>
                                            <span style={S(`display:block;width:100%;height:100%;border-radius:999px;background:${a($o_13?.c)}`)}></span>
                                          </button>
                                        </F>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isToggle) ? (
                                  <>
                                    {"\n                    "}
                                    <div onClick={$f_8?.toggle} style={S("display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:20px;background:#F6F7F4;cursor:pointer")}>
                                      {"\n                      "}
                                      <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                        <span style={S("font-size:16px;font-weight:600")}>
                                          {c($f_8?.tLabel)}
                                        </span>
                                      </div>
                                      {"\n                      "}
                                      <div style={S(`width:52px;height:32px;border-radius:999px;background:${a($f_8?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                        <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($f_8?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                                      </div>
                                      {"\n                    "}
                                    </div>
                                    {"\n                  "}
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isRange) ? (
                                  <>
                                    <div style={S("display:flex;align-items:center;gap:16px")}>
                                      <input type={"range"} min={$f_8?.min} max={$f_8?.max} step={$f_8?.step} value={a($f_8?.value)} onChange={$f_8?.onChange} style={S("flex:1;accent-color:#163300")} />
                                      <span style={S("min-width:90px;text-align:right;font-size:18px;font-weight:700")}>
                                        {c($f_8?.display)}
                                      </span>
                                    </div>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isUpload) ? (
                                  <>
                                    {"\n                    "}
                                    <div style={S("display:flex;flex-direction:column;gap:10px")}>
                                      {"\n                      "}
                                      <button className={cx(H("hover", "border-color:#163300;background:#EDF0EA"))} onClick={$f_8?.pickFiles} style={S(`display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:160px;border-radius:24px;border:2px dashed ${a($f_8?.border)};background:#F6F7F4;color:#163300;cursor:pointer;transition:all .2s`)}>
                                        {"\n                        "}
                                        <span style={S("width:52px;height:52px;border-radius:999px;background:#9FE870;display:grid;place-items:center")}>
                                          <svg width={"24"} height={"24"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                            <path d={"M12 16V4M7 9l5-5 5 5M5 20h14"}></path>
                                          </svg>
                                        </span>
                                        {"\n                        "}
                                        <span style={S("font-size:16px;font-weight:600")}>
                                          {"Dosyaları sürükle ya da seç"}
                                        </span>
                                        <span style={S("font-size:13px;color:#454745")}>
                                          {"JPG, PNG, MP4, PDF · dosya başına en fazla 200 MB"}
                                        </span>
                                        {"\n                      "}
                                      </button>
                                      {"\n                      "}
                                      {L($f_8?.files).map(($u_14, __k14) => (
                                        <F key={__k14}>
                                          {"\n                        "}
                                          <div style={S("display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid #E8EAE5;animation:pageIn .3s ease both")}>
                                            {"\n                          "}
                                            <span style={S(`width:44px;height:44px;border-radius:12px;background:${a($u_14?.c)};display:grid;place-items:center;font-size:11px;font-weight:800;color:#163300;flex:none`)}>
                                              {c($u_14?.ext)}
                                            </span>
                                            {"\n                          "}
                                            <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                                              <div style={S("display:flex;justify-content:space-between;gap:8px")}>
                                                <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                                  {c($u_14?.name)}
                                                </span>
                                                <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap")}>
                                                  {c($u_14?.status)}
                                                </span>
                                              </div>
                                              <div style={S("height:6px;border-radius:999px;background:#EDF0EA;overflow:hidden")}>
                                                <div style={S(`height:100%;width:${a($u_14?.w)};background:${a($u_14?.barC)};border-radius:999px;transition:width .2s linear`)}></div>
                                              </div>
                                            </div>
                                            {"\n                          "}
                                            <button className={cx(H("hover", "background:#EDF0EA"))} onClick={$u_14?.remove} style={S("width:32px;height:32px;border-radius:999px;border:none;background:transparent;color:#454745;cursor:pointer;display:grid;place-items:center")}>
                                              <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                                                <path d={"M6 6l12 12M18 6 6 18"}></path>
                                              </svg>
                                            </button>
                                            {"\n                        "}
                                          </div>
                                          {"\n                      "}
                                        </F>
                                      ))}
                                      {"\n                    "}
                                    </div>
                                    {"\n                  "}
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isSummary) ? (
                                  <>
                                    {"\n                    "}
                                    <div style={S("border-radius:20px;border:1px solid #E8EAE5;overflow:hidden")}>
                                      {"\n                      "}
                                      {L($f_8?.rows).map(($r_15, __k15) => (
                                        <F key={__k15}>
                                          {"\n                        "}
                                          <div style={S("display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid #F0F1EE")}>
                                            <span style={S("width:150px;font-size:14px;color:#454745;flex:none")}>
                                              {c($r_15?.k)}
                                            </span>
                                            <span style={S("flex:1;font-size:15px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                                              {c($r_15?.v)}
                                            </span>
                                            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$r_15?.edit} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                                              {"Değiştir"}
                                            </button>
                                          </div>
                                          {"\n                      "}
                                        </F>
                                      ))}
                                      {"\n                    "}
                                    </div>
                                    {"\n                  "}
                                  </>
                                ) : null}
                                {"\n                  "}
                                {ok($f_8?.isChecks) ? (
                                  <>
                                    {"\n                "}
                                    <div style={S("display:flex;flex-direction:column;border-radius:16px;border:1px solid #E8EAE5;padding:4px")}>
                                      {"\n                  "}
                                      {L($f_8?.checks).map(($ck_16, __k16) => (
                                        <F key={__k16}>
                                          {"\n                    "}
                                          <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$ck_16?.toggle} style={S("display:flex;align-items:center;gap:12px;padding:12px;border:none;background:transparent;border-radius:12px;cursor:pointer;text-align:left")}>
                                            {"\n                      "}
                                            <span style={S(`width:22px;height:22px;border-radius:7px;border:2px solid ${a($ck_16?.bd)};background:${a($ck_16?.bg)};display:grid;place-items:center;flex:none;transition:all .15s`)}>
                                              <svg width={"13"} height={"13"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#fff"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($ck_16?.o)}`)}>
                                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                              </svg>
                                            </span>
                                            {"\n                      "}
                                            <span style={S("flex:1;font-size:15px;color:#0E0F0C")}>
                                              {c($ck_16?.label)}
                                            </span>
                                            {"\n                    "}
                                          </button>
                                          {"\n                  "}
                                        </F>
                                      ))}
                                      {"\n                "}
                                    </div>
                                    {"\n              "}
                                  </>
                                ) : null}
                                {"\n              "}
                                {ok($f_8?.hasErr) ? (
                                  <>
                                    <span style={S("font-size:14px;color:#CB272F")}>
                                      {c($f_8?.err)}
                                    </span>
                                  </>
                                ) : null}
                                {"\n                  "}
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </>
                    ) : null}
                    {"\n        "}
                  </F>
                ))}
                {"\n        "}
                {ok(v.gf?.isProc) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;align-items:center;gap:28px;padding-top:24px;animation:stepIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                      {"\n            "}
                      <div style={S("position:relative;width:96px;height:96px")}>
                        <div style={S("position:absolute;inset:0;border-radius:999px;border:4px solid #E2E7DD")}></div>
                        <div style={S("position:absolute;inset:0;border-radius:999px;border:4px solid transparent;border-top-color:#163300;animation:spin .9s linear infinite")}></div>
                      </div>
                      {"\n            "}
                      <h2 style={S("margin:0;font-size:32px;font-weight:800;letter-spacing:-0.03em")}>
                        {"Hazırlanıyor…"}
                      </h2>
                      {"\n            "}
                      <div style={S("width:100%;max-width:380px;display:flex;flex-direction:column;gap:4px")}>
                        {"\n              "}
                        {L(v.gf?.checks).map(($c_17, __k17) => (
                          <F key={__k17}>
                            {"\n                "}
                            <div style={S(`display:flex;align-items:center;gap:14px;padding:12px 4px;opacity:${a($c_17?.o)};transition:opacity .3s`)}>
                              {"\n                  "}
                              <span style={S(`width:28px;height:28px;border-radius:999px;background:${a($c_17?.bg)};display:grid;place-items:center;flex:none;transition:background .3s`)}>
                                {"\n                    "}
                                {ok($c_17?.done) ? (
                                  <>
                                    <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("stroke-dasharray:40;animation:draw .35s ease both")}>
                                      <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                    </svg>
                                  </>
                                ) : null}
                                {"\n                    "}
                                {ok($c_17?.active) ? (
                                  <>
                                    <span style={S("width:14px;height:14px;border-radius:999px;border:2px solid #C9CCC5;border-top-color:#163300;animation:spin .7s linear infinite")}></span>
                                  </>
                                ) : null}
                                {"\n                  "}
                              </span>
                              {"\n                  "}
                              <span style={S("font-size:16px;font-weight:500")}>
                                {c($c_17?.label)}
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
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok(v.gf?.isDone) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;align-items:center;gap:24px;padding-top:24px;text-align:center;animation:stepIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                      {"\n            "}
                      {ok(v.gf?.noQr) ? (
                        <>
                          <div style={S("position:relative;width:120px;height:120px")}>
                            <div style={S("position:absolute;inset:0;border-radius:999px;background:#9FE870;animation:ring 1.2s ease-out .3s both")}></div>
                            <div style={S("position:absolute;inset:0;border-radius:999px;background:#9FE870;display:grid;place-items:center;animation:popIn .6s cubic-bezier(.2,.8,.2,1) both")}>
                              <svg width={"56"} height={"56"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("stroke-dasharray:40;animation:draw .45s ease .35s both")}>
                                <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                              </svg>
                            </div>
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      {ok(v.gf?.hasQr) ? (
                        <>
                          <div style={S("padding:16px;border-radius:28px;background:#fff;border:1px solid #E8EAE5;box-shadow:0 8px 32px rgba(14,15,12,.08);animation:popIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                            <svg width={"200"} height={"200"} viewBox={v.gf?.qr?.vb} shapeRendering={"crispEdges"} role={"img"} aria-label={"QR kod"} style={S("display:block")}>
                              <path d={v.gf?.qr?.d} fill={v.gf?.qr?.color}></path>
                            </svg>
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.95;font-weight:400")}>
                        {c(v.gf?.doneTitle)}
                      </h2>
                      {"\n            "}
                      <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745;max-width:440px")}>
                        {c(v.gf?.doneSub)}
                      </p>
                      {"\n            "}
                      {ok(v.gf?.hasQr) ? (
                        <>
                          {"\n              "}
                          <span style={S("max-width:100%;height:40px;padding:0 16px;border-radius:999px;background:#F6F7F4;font-size:14px;font-weight:600;color:#163300;display:inline-flex;align-items:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                            {c(v.gf?.qr?.link)}
                          </span>
                          {"\n              "}
                          <div style={S("display:flex;flex-direction:column;gap:10px;width:100%;max-width:400px")}>
                            {"\n                "}
                            <button className={cx(H("hover", "background:#80E142"))} onClick={v.gf?.qr?.download} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:10px")}>
                              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M12 4v12M7 11l5 5 5-5M4 20h16"}></path>
                              </svg>
                              {"İndir"}
                            </button>
                            {"\n                "}
                            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gf?.qr?.copy} style={S("height:56px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:10px")}>
                              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M9 9h11v11H9zM5 15V4h11"}></path>
                              </svg>
                              {"Bağlantıyı kopyala"}
                            </button>
                            {"\n                "}
                            <button onClick={v.gfFinish} style={S("height:44px;border:none;background:transparent;color:#163300;font-size:15px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px")}>
                              {"Tamam"}
                            </button>
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </>
                      ) : null}
                      {"\n            "}
                      {ok(v.gf?.noQr) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:10px;width:100%;max-width:400px")}>
                            {"\n              "}
                            <button className={cx(H("hover", "background:#80E142"))} onClick={v.gfFinish} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                              {"Tamam"}
                            </button>
                            {"\n              "}
                            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gfAgain} style={S("height:56px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                              {"Bir tane daha ekle"}
                            </button>
                            {"\n            "}
                          </div>
                          {"\n            "}
                        </>
                      ) : null}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </>
                ) : null}
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n    "}
            {ok(v.gf?.isForm) ? (
              <>
                {"\n      "}
                <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
                  {"\n        "}
                  <div style={S("width:100%;max-width:600px;display:flex;gap:10px")}>
                    {"\n          "}
                    {ok(v.gf?.canBack) ? (
                      <>
                        <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gfBack} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                          {"Geri"}
                        </button>
                      </>
                    ) : null}
                    {"\n          "}
                    <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.gfNext} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:background .15s,transform .15s")}>
                      {c(v.gf?.nextLabel)}
                    </button>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n    "}
              </>
            ) : null}
            {"\n  "}
          </div>
          {"\n"}
        </>
      ) : null}
      {"\n\n"}
      {ok(v.cmd?.isOpen) ? (
        <>
          {"\n  "}
          <div onClick={v.cmd?.close} style={S("position:fixed;inset:0;z-index:70;background:rgba(14,15,12,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;justify-content:center;align-items:flex-start;padding:clamp(12px,8vh,96px) 12px 12px;animation:fadeIn .18s ease both")}>
            {"\n    "}
            <div onClick={v.stop} style={S("width:100%;max-width:680px;max-height:min(72vh,640px);background:rgba(255,255,255,.82);backdrop-filter:blur(24px) saturate(1.4);-webkit-backdrop-filter:blur(24px) saturate(1.4);border:1px solid rgba(255,255,255,.6);border-radius:28px;box-shadow:0 30px 80px rgba(14,15,12,.28);display:flex;flex-direction:column;overflow:hidden;animation:modalIn .28s cubic-bezier(.2,.9,.3,1.1) both")}>
              {"\n      "}
              <div style={S("display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #F0F1EE")}>
                {"\n        "}
                <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                {"\n        "}
                <input id={"g24-cmd"} autoFocus={true} value={a(v.cmd?.q)} onChange={v.cmd?.onQ} onKeyDown={v.cmd?.onKey} placeholder={"Ne arıyorsun? Haber, kişi, yorum, ayar…"} autoComplete={"off"} style={S("flex:1;min-width:0;height:44px;border:none;outline:none;font-size:20px;font-weight:500;background:transparent;color:#0E0F0C")} />
                {"\n        "}
                <span style={S("height:26px;padding:0 8px;border-radius:8px;background:#EDF0EA;font-size:12px;font-weight:700;color:#454745;display:inline-flex;align-items:center")}>
                  {"Esc"}
                </span>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("flex:1;overflow-y:auto;padding:8px 10px 12px")}>
                {"\n        "}
                {L(v.cmd?.groups).map(($g_18, __k18) => (
                  <F key={__k18}>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:2px;padding:6px 0")}>
                      {"\n            "}
                      <span style={S("font-size:12px;font-weight:700;color:#6A6C6A;padding:6px 12px;text-transform:uppercase;letter-spacing:.04em")}>
                        {c($g_18?.title)}
                      </span>
                      {"\n            "}
                      {L($g_18?.items).map(($r_19, __k19) => (
                        <F key={__k19}>
                          {"\n              "}
                          <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_19?.go} style={S(`display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 12px;border:none;border-radius:14px;background:${a($r_19?.bg)};cursor:pointer;text-align:left`)}>
                            {"\n                "}
                            <span style={S(`width:36px;height:36px;border-radius:999px;background:${a($r_19?.tint)};color:#163300;display:grid;place-items:center;flex:none;font-size:13px;font-weight:800`)}>
                              <svg width={"17"} height={"17"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$r_19?.icon}></path>
                              </svg>
                            </span>
                            {"\n                "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_19?.t)}
                              </span>
                              <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_19?.s)}
                              </span>
                            </span>
                            {"\n                "}
                            <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                            {"\n              "}
                          </button>
                          {"\n            "}
                        </F>
                      ))}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </F>
                ))}
                {"\n        "}
                {ok(v.cmd?.empty) ? (
                  <>
                    <div style={S("padding:40px 20px;text-align:center;font-size:15px;color:#6A6C6A")}>
                      {"“"}
                      {c(v.cmd?.q)}
                      {"” için sonuç yok."}
                    </div>
                  </>
                ) : null}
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
      {ok(v.imgOpen) ? (
        <>
          {"\n  "}
          <div onClick={v.closeImg} style={S(`position:fixed;inset:0;z-index:62;background:rgba(14,15,12,.55);backdrop-filter:blur(8px);display:grid;place-items:center;padding:24px;animation:${a(v.im?.anim)}`)}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.stop} style={S(`position:relative;width:100%;max-width:520px;background:#fff;border-radius:32px;padding:28px;display:flex;flex-direction:column;align-items:center;gap:20px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:${a(v.im?.card)}`)}>
              {"\n      "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.closeImg} style={S("position:absolute;top:18px;right:18px;width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;display:grid;place-items:center;cursor:pointer;color:#163300")}>
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M6 6l12 12M18 6 6 18"}></path>
                </svg>
              </button>
              {"\n      "}
              <div style={S("align-self:stretch;display:flex;flex-direction:column;gap:4px;padding-right:48px")}>
                <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                  {c(v.im?.title)}
                </span>
              </div>
              {"\n      "}
              <div style={S(`width:${a(v.im?.w)};height:${a(v.im?.h)};border-radius:${a(v.im?.r)};background:${a(v.im?.color)};overflow:hidden;display:grid;place-items:center;flex:none;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06)`)}>
                {"\n        "}
                {ok(v.im?.has) ? (
                  <>
                    <div style={S(`width:100%;height:100%;background-image:url(${a(v.im?.src)});background-size:cover;background-position:center;animation:fadeIn .3s ease both`)}></div>
                  </>
                ) : null}
                {"\n        "}
                {ok(v.im?.empty) ? (
                  <>
                    <span style={S("font-size:72px;font-weight:800;color:#163300")}>
                      {c(v.im?.initials)}
                    </span>
                  </>
                ) : null}
                {"\n      "}
              </div>
              {"\n      "}
              {ok(v.im?.hasGallery) ? (
                <>
                  {"\n        "}
                  <div style={S("display:flex;gap:8px;flex-wrap:wrap;justify-content:center")}>
                    {L(v.im?.gallery).map(($g_20, __k20) => (
                      <F key={__k20}>
                        <button onClick={$g_20?.pick} style={S(`width:60px;height:44px;border-radius:12px;border:3px solid ${a($g_20?.ring)};background-image:url(${a($g_20?.src)});background-size:cover;background-position:center;cursor:pointer`)}></button>
                      </F>
                    ))}
                  </div>
                  {"\n      "}
                </>
              ) : null}
              {"\n      "}
              <div style={S("align-self:stretch;display:flex;gap:10px")}>
                {"\n        "}
                {ok(v.im?.canRemove) ? (
                  <>
                    <button className={cx(H("hover", "background:#F7D3D5"))} onClick={v.im?.remove} style={S("height:52px;padding:0 22px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Kaldır"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                <label className={cx(H("hover", "background:#80E142"))} style={S("flex:1;height:52px;border-radius:999px;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px")}>
                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                  </svg>
                  {c(v.im?.changeLabel)}
                  <input type={"file"} accept={"image/*"} onChange={v.im?.onFile} style={S("display:none")} />
                </label>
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
      {ok(v.modalOpen) ? (
        <>
          {"\n  "}
          <div onClick={v.closeModal} style={S(`position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);backdrop-filter:blur(6px);display:grid;place-items:center;padding:24px;animation:${a(v.md?.overlayAnim)}`)}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.stop} role={"dialog"} aria-modal={"true"} aria-label={v.md?.title} style={S(`position:relative;width:100%;max-width:480px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:32px;display:flex;flex-direction:column;gap:22px;box-shadow:0 30px 80px rgba(14,15,12,.25);animation:${a(v.md?.cardAnim)}`)}>
              {"\n      "}
              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.closeModal} style={S("position:absolute;top:20px;right:20px;width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;display:grid;place-items:center;cursor:pointer;color:#163300")}>
                {"\n        "}
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                  <path d={"M6 6l12 12M18 6 6 18"}></path>
                </svg>
                {"\n      "}
              </button>
              {"\n      "}
              <div style={S(`width:56px;height:56px;border-radius:999px;background:${a(v.md?.iconBg)};color:${a(v.md?.iconFg)};display:grid;place-items:center`)}>
                {"\n        "}
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={v.md?.icon}></path>
                </svg>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:8px;padding-right:40px")}>
                {"\n        "}
                <h3 style={S("margin:0;font-size:26px;line-height:1.22;font-weight:600;letter-spacing:-0.02em")}>
                  {c(v.md?.title)}
                </h3>
                {"\n        "}
                {ok(v.md?.hasBody) ? (
                  <>
                    <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745")}>
                      {c(v.md?.body)}
                    </p>
                  </>
                ) : null}
                {"\n      "}
              </div>
              {"\n      "}
              {ok(v.md?.hasFields) ? (
                <>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;gap:18px")}>
                    {"\n          "}
                    {L(v.md?.fields).map(($f_21, __k21) => (
                      <F key={__k21}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:8px")}>
                          {"\n              "}
                          <span style={S("font-size:14px;font-weight:600")}>
                            {c($f_21?.label)}
                          </span>
                          {"\n              "}
                          {ok($f_21?.isText) ? (
                            <>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} type={$f_21?.inputType} autoComplete={$f_21?.autoComplete} value={a($f_21?.value)} onChange={$f_21?.onChange} placeholder={$f_21?.placeholder} style={S(`width:100%;height:52px;padding:0 16px;border-radius:10px;border:1px solid ${a($f_21?.border)};background:#fff;font-size:16px;color:#0E0F0C;outline:none;transition:border-color .15s,box-shadow .15s`)} />
                            </>
                          ) : null}
                          {"\n              "}
                          {ok($f_21?.isArea) ? (
                            <>
                              <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_21?.value)} onChange={$f_21?.onChange} placeholder={$f_21?.placeholder} rows={"4"} style={S(`width:100%;padding:14px 16px;border-radius:10px;border:1px solid ${a($f_21?.border)};background:#fff;font-size:16px;line-height:1.5;color:#0E0F0C;outline:none;resize:vertical`)} />
                            </>
                          ) : null}
                          {"\n              "}
                          {ok($f_21?.isSelect) ? (
                            <>
                              {"\n                "}
                              <select className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_21?.value)} onChange={$f_21?.onChange} style={S("width:100%;height:52px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:16px;color:#0E0F0C;outline:none;cursor:pointer")}>
                                {L($f_21?.options).map(($o_22, __k22) => (
                                  <F key={__k22}>
                                    <option value={a($o_22)}>
                                      {c($o_22)}
                                    </option>
                                  </F>
                                ))}
                              </select>
                              {"\n              "}
                            </>
                          ) : null}
                          {"\n              "}
                          {ok($f_21?.isSeg) ? (
                            <>
                              {"\n                "}
                              <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                                {"\n                  "}
                                {L($f_21?.segs).map(($sg_23, __k23) => (
                                  <F key={__k23}>
                                    {"\n                    "}
                                    <button onClick={$sg_23?.pick} style={S(`flex:1;height:40px;border-radius:999px;border:none;background:${a($sg_23?.bg)};color:${a($sg_23?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                                      {c($sg_23?.label)}
                                    </button>
                                    {"\n                  "}
                                  </F>
                                ))}
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </>
                          ) : null}
                          {"\n              "}
                          {ok($f_21?.isChecks) ? (
                            <>
                              <div style={S("display:flex;flex-direction:column;border-radius:16px;border:1px solid #E8EAE5;padding:4px;max-height:280px;overflow-y:auto")}>
                                {L($f_21?.checks).map(($ck_24, __k24) => (
                                  <F key={__k24}>
                                    <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$ck_24?.toggle} role={"checkbox"} aria-checked={$ck_24?.on} style={S("display:flex;align-items:center;gap:12px;padding:12px;border:none;background:transparent;border-radius:12px;cursor:pointer;text-align:left")}>
                                      <span style={S(`width:22px;height:22px;border-radius:7px;border:2px solid ${a($ck_24?.bd)};background:${a($ck_24?.bg)};display:grid;place-items:center;flex:none;transition:all .15s`)}>
                                        <svg width={"13"} height={"13"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#fff"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($ck_24?.o)}`)}>
                                          <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                        </svg>
                                      </span>
                                      <span style={S("flex:1;font-size:15px;color:#0E0F0C")}>
                                        {c($ck_24?.label)}
                                      </span>
                                    </button>
                                  </F>
                                ))}
                              </div>
                            </>
                          ) : null}
                          {"\n              "}
                          {ok($f_21?.hasErr) ? (
                            <>
                              <span style={S("font-size:14px;color:#CB272F")}>
                                {c($f_21?.err)}
                              </span>
                            </>
                          ) : null}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </F>
                    ))}
                    {"\n        "}
                  </div>
                  {"\n      "}
                </>
              ) : null}
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:10px;margin-top:4px")}>
                {"\n        "}
                <button className={cx(H("hover", "filter:brightness(.95)"), H("active", "transform:scale(.98)"))} onClick={v.confirmModal} style={S(`height:52px;border-radius:999px;border:none;background:${a(v.md?.btnBg)};color:${a(v.md?.btnFg)};font-weight:600;font-size:16px;cursor:pointer;transition:transform .15s,filter .15s`)}>
                  {c(v.md?.confirm)}
                </button>
                {"\n        "}
                <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.closeModal} style={S("height:52px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-weight:600;font-size:16px;cursor:pointer")}>
                  {"Vazgeç"}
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
      <div role={"status"} aria-live={"polite"} style={S("position:fixed;top:20px;left:0;right:0;z-index:90;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 16px;box-sizing:border-box;pointer-events:none")}>
        {"\n  "}
        <Dc ad="Tostlar" tostlar={v.toasts} />
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
