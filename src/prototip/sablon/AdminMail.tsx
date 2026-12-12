// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminMail.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminMailSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminMail" precedence="dc">{"\n@keyframes mlSide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}\n@keyframes mlFade{from{opacity:0}to{opacity:1}}\n.ml-only-m{display:none}\n.ml-sx{scrollbar-width:none}.ml-sx::-webkit-scrollbar{display:none}\n.ml-read-pad{padding:28px 32px}\n@media(max-width:1100px){.ml-2{grid-template-columns:minmax(0,1fr)!important}}\n@media(max-width:900px){\n.ml-mode{display:flex!important;flex-direction:column}\n.ml-side{flex:none;border-right:none!important;border-bottom:1px solid #E8EAE5;padding:12px 14px 8px!important;overflow:visible!important;gap:2px!important}\n.ml-top{padding-bottom:8px!important}\n.ml-navs{flex-direction:row!important;overflow-x:auto;gap:6px;scrollbar-width:none;margin:0 -14px;padding:0 14px 4px}\n.ml-navs::-webkit-scrollbar{display:none}\n.ml-folders,.ml-admin{flex-direction:row!important;gap:6px!important;padding:0!important;margin:0!important;border:none!important}\n.ml-navs button{height:40px!important;padding:0 14px!important;gap:8px!important;font-size:14px!important}\n.ml-hide-m{display:none!important}.ml-only-m{display:grid!important}\n.ml-main{flex:1}\n.ml-h1{font-size:26px!important}\n.ml-read-pad{padding:20px 16px 32px}\n.ml-compose{inset:0!important;width:auto!important;max-width:none!important;max-height:none!important;border-radius:0!important}\n.ml-compose textarea{flex:1}\n}\n@media(max-width:560px){.ml-hide-s{display:none!important}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div className={cx("ml-mode")} style={S("position:fixed;inset:0;z-index:55;background:#fff;display:grid;grid-template-columns:280px minmax(0,1fr);grid-template-rows:minmax(0,1fr);font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n  "}
        <aside className={cx("ml-side")} style={S(`display:${a(v.sideDisp)};flex-direction:column;gap:8px;padding:20px 16px;border-right:1px solid #E8EAE5;background:#fff;overflow-y:auto;min-height:0;min-width:0;animation:mlSide .4s cubic-bezier(.22,1,.36,1) both`)}>
          {"\n    "}
          <div className={cx("ml-top")} style={S("display:flex;align-items:center;gap:12px;padding:0 2px 10px;flex:none")}>
            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.exitMail} aria-label={"Panele dön"} title={"Panele dön"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
              <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                <path d={"M15 6l-6 6 6 6"}></path>
              </svg>
            </button>
            <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
              {"Mail"}
            </span>
            {ok(v.notRo) ? (
              <>
                <button className={cx("ml-only-m")} onClick={v.compose} aria-label={"Yeni mail"} title={"Yeni mail"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#9FE870;color:#163300;place-items:center;cursor:pointer;flex:none")}>
                  <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 20h4L19 9l-4-4L4 16z"}></path>
                  </svg>
                </button>
              </>
            ) : null}
          </div>
          {"\n    "}
          <div className={cx("ml-acct ml-hide-m")} onClick={v.boxPick} title={v.boxPickTitle} style={S(`display:flex;align-items:center;gap:12px;padding:12px;border-radius:20px;background:#F6F7F4;min-width:0;flex:none;cursor:${a(v.boxPickCur)}`)}>
            <span style={S("width:40px;height:40px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:15px;font-weight:800;flex:none")}>
              {c(v.boxIni)}
            </span>
            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
              <span style={S("font-size:12px;color:#6A6C6A")}>
                {c(v.boxLabel)}
              </span>
              <span style={S("font-size:14px;font-weight:700;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                {c(v.boxAddr)}
              </span>
            </span>
          </div>
          {"\n    "}
          {ok(v.notRo) ? (
            <>
              <button className={cx("ml-hide-m", H("hover", "background:#80E142"), H("active", "transform:scale(.97)"))} onClick={v.compose} style={S("display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer;margin:6px 0 8px;flex:none")}>
                <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M4 20h4L19 9l-4-4L4 16z"}></path>
                </svg>
                {"Yeni mail"}
              </button>
            </>
          ) : null}
          {"\n    "}
          <div className={cx("ml-navs")} style={S("display:flex;flex-direction:column;flex:none;min-width:0")}>
            {"\n    "}
            <nav className={cx("ml-folders")} aria-label={"Klasörler"} style={S("display:flex;flex-direction:column;gap:2px;flex:none")}>
              {"\n    "}
              {L(v.folders).map(($f_1, __k1) => (
                <F key={__k1}>
                  {"\n      "}
                  <button className={cx(H("hover", "background:#EDF0EA"))} onClick={$f_1?.pick} style={S(`display:flex;align-items:center;gap:12px;flex:none;height:46px;padding:0 14px;border-radius:999px;border:none;background:${a($f_1?.bg)};color:${a($f_1?.fg)};font-size:15px;font-weight:${a($f_1?.fw)};cursor:pointer;text-align:left;white-space:nowrap`)}>
                    {"\n        "}
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                      <path d={$f_1?.icon}></path>
                    </svg>
                    {"\n        "}
                    <span style={S("flex:1")}>
                      {c($f_1?.label)}
                    </span>
                    {"\n        "}
                    {ok($f_1?.hasCount) ? (
                      <>
                        <span style={S("font-size:13px;font-weight:700")}>
                          {c($f_1?.count)}
                        </span>
                      </>
                    ) : null}
                    {"\n      "}
                  </button>
                  {"\n    "}
                </F>
              ))}
              {/* 30y: klasörler gelene dek iskelet */}
              {v.klasorIskelet}
              {"\n    "}
            </nav>
            {"\n    "}
            {ok(v.isSuper) ? (
              <>
                {"\n      "}
                <div className={cx("ml-admin")} style={S("display:flex;flex-direction:column;gap:2px;padding-top:14px;margin-top:10px;border-top:1px solid #F0F1EE;flex:none")}>
                  {"\n        "}
                  <span className={cx("ml-hide-m")} style={S("font-size:12px;font-weight:600;color:#6A6C6A;padding:4px 14px 6px")}>
                    {"Yönetim"}
                  </span>
                  {"\n        "}
                  {L(v.adminLinks).map(($a_2, __k2) => (
                    <F key={__k2}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#EDF0EA"))} onClick={$a_2?.pick} style={S(`display:flex;align-items:center;gap:12px;flex:none;height:46px;padding:0 14px;border-radius:999px;border:none;background:${a($a_2?.bg)};color:${a($a_2?.fg)};font-size:15px;font-weight:${a($a_2?.fw)};cursor:pointer;text-align:left;white-space:nowrap`)}>
                        {"\n            "}
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={$a_2?.icon}></path>
                        </svg>
                        <span style={S("flex:1")}>
                          {c($a_2?.label)}
                        </span>
                        {"\n          "}
                      </button>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n    "}
              </>
            ) : null}
            {"\n    "}
          </div>
          {"\n    "}
          <div className={cx("ml-hide-m")} style={S("margin-top:auto;padding:14px;border-radius:20px;background:#F6F7F4;display:flex;flex-direction:column;gap:8px;flex:none")}>
            <span style={S("font-size:13px;font-weight:600;color:#454745")}>
              {"Depolama"}
            </span>
            <div style={S("height:6px;border-radius:999px;background:#E2E7DD;overflow:hidden")}>
              <div style={S(`width:${a(v.stoPct)};height:100%;background:#163300;border-radius:999px`)}></div>
            </div>
            <span style={S("font-size:12px;color:#6A6C6A")}>
              {c(v.stoTxt)}
            </span>
          </div>
          {"\n    "}
          <button className={cx("ml-hide-m", H("hover", "background:#EDF0EA;color:#163300"))} onClick={v.exitMail} style={S("height:44px;border-radius:999px;border:none;background:transparent;color:#454745;font-size:14px;font-weight:600;cursor:pointer;flex:none")}>
            {"Panele dön"}
          </button>
          {"\n  "}
        </aside>
        {"\n  "}
        <div className={cx("ml-main")} style={S(`min-width:0;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding:${a(v.mainPad)};animation:mlFade .35s ease both`)}>
          {"\n"}
          {ok(v.notBox) ? (
            <>
              <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap;flex:none")}>
                {"\n  "}
                <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.hd?.back} style={S("height:44px;padding:0 18px 0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                  <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M15 6l-6 6 6 6"}></path>
                  </svg>
                  {c(v.hd?.backLabel)}
                </button>
                {"\n  "}
                {ok(v.hd?.hasTitle) ? (
                  <>
                    <span className={cx("ml-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {c(v.hd?.title)}
                    </span>
                  </>
                ) : null}
                {"\n  "}
                <span style={S("flex:1")}></span>
                {"\n  "}
                {ok(v.hd?.invite) ? (
                  <>
                    <button className={cx(H("active", "transform:scale(.97)"))} onClick={v.openInvite} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                      {"Personel davet et"}
                    </button>
                  </>
                ) : null}
                {"\n  "}
                {ok(v.hd?.csv) ? (
                  <>
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.au?.csv} style={S("height:48px;padding:0 20px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap")}>
                      <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M12 4v11M7 11l5 5 5-5M5 20h14"}></path>
                      </svg>
                      {"CSV indir"}
                    </button>
                  </>
                ) : null}
                {"\n"}
              </div>
            </>
          ) : null}
          {"\n"}
          {ok(v.ro) ? (
            <>
              {"\n  "}
              <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px 14px 20px;border-radius:20px;background:#FFF4CC;color:#4A3600")}>
                {"\n    "}
                <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M12 3l9 16H3zM12 10v4M12 17h0"}></path>
                </svg>
                {"\n    "}
                <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:15px;font-weight:700")}>
                    {"Yetkili erişim · "}
                    {c(v.va?.address)}
                    {" · salt okunur"}
                  </span>
                  <span style={S("font-size:13px")}>
                    {"Gerekçe: "}
                    {c(v.va?.reason)}
                    {" · kayda geçiyor"}
                  </span>
                </div>
                {"\n    "}
                <button onClick={v.exitView} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#4A3600;color:#FFF4CC;font-size:14px;font-weight:600;cursor:pointer")}>
                  {"Erişimi bitir"}
                </button>
                {"\n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.uyari?.var) ? (
            <>
              {"\n  "}
              <div role={"status"} style={S(`display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px 14px 20px;border-radius:20px;background:${a(v.uyari?.bg)};color:${a(v.uyari?.fg)}`)}>
                {"\n    "}
                <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M12 3l9 16H3zM12 10v4M12 17h0"}></path>
                </svg>
                {"\n    "}
                <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:2px")}>
                  <span style={S("font-size:15px;font-weight:700")}>
                    {c(v.uyari?.baslik)}
                  </span>
                  <span style={S("font-size:13px")}>
                    {c(v.uyari?.metin)}
                  </span>
                </div>
                {"\n    "}
                {ok(v.uyari?.dugmeVar) ? (
                  <>
                    <button onClick={v.uyari?.git} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a(v.uyari?.fg)};color:${a(v.uyari?.bg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                      {c(v.uyari?.dugme)}
                    </button>
                  </>
                ) : null}
                {"\n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.isBox) ? (
            <>
              {"\n"}
              <div className={cx("ml-grid")} style={S(`display:grid;grid-template-columns:${a(v.gridCols)};grid-template-rows:minmax(0,1fr);flex:1;min-height:0;background:#fff;overflow:hidden`)}>
                {"\n  "}
                <div style={S(`display:${a(v.listDisp)};flex-direction:column;border-right:1px solid #F0F1EE;min-width:0;min-height:0;animation:${a(v.listAnim)}`)}>
                  {"\n    "}
                  <div style={S("padding:14px;border-bottom:1px solid #F0F1EE")}>
                    {"\n      "}
                    <label style={S("display:flex;align-items:center;gap:10px;height:44px;padding:0 14px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                      {"\n        "}
                      <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                        <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                      </svg>
                      {"\n        "}
                      <input id={"ml-ara"} type={"search"} aria-label={"Postalarda ara"} value={a(v.q)} onChange={v.onQ} placeholder={"Postalarda ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                      {"\n      "}
                    </label>
                    {"\n      "}
                    <div style={S("display:flex;align-items:center;gap:10px;padding:12px 4px 0;min-height:32px")}>
                      <span style={S("flex:1;font-size:15px;font-weight:700")}>
                        {c(v.folderName)}
                      </span>
                      {ok(v.canEmpty) ? (
                        <>
                          <button onClick={v.emptyAll} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                            {c(v.emptyLabel)}
                          </button>
                        </>
                      ) : null}
                      <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap")}>
                        {c(v.listCount)}
                      </span>
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  {/* 30y: tipli liste (kalıcı anahtar, hareketler, kaydırma, iskelet) */}
                  {v.listNode}
                  {"\n  "}
                </div>
                {"\n\n  "}
                <div style={S(`display:${a(v.readDisp)};flex-direction:column;min-width:0;min-height:0;animation:${a(v.readAnim)}`)}>
                  {"\n    "}
                  {ok(v.hasSel) ? (
                    <>
                      {"\n      "}
                      <div className={cx("ml-sx")} style={S("display:flex;align-items:center;gap:6px;padding:12px 16px;border-bottom:1px solid #F0F1EE;overflow-x:auto;flex:none")}>
                        {"\n        "}
                        {ok(v.narrow) ? (
                          <>
                            <button onClick={v.backList} aria-label={"Listeye dön"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                              <svg width={"17"} height={"17"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M15 6l-6 6 6 6"}></path>
                              </svg>
                            </button>
                            <span style={S("flex:1;min-width:8px")}></span>
                          </>
                        ) : null}
                        {"\n        "}
                        {L(v.tools).map(($t_4, __k4) => (
                          <F key={__k4}>
                            {"\n          "}
                            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$t_4?.fn} title={$t_4?.label} style={S(`display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:${a($t_4?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none`)}>
                              <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$t_4?.icon}></path>
                              </svg>
                              {c($t_4?.label)}
                            </button>
                            {"\n        "}
                          </F>
                        ))}
                        {"\n      "}
                      </div>
                      {"\n      "}
                      <div className={cx("ml-read-pad")} style={S("flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:20px;animation:pageIn .3s ease both")}>
                        {"\n        "}
                        <h2 style={S("margin:0;font-size:26px;line-height:1.22;font-weight:600;letter-spacing:-0.02em;overflow-wrap:anywhere")}>
                          {c(v.sel?.subject)}
                        </h2>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:12px")}>
                          {"\n          "}
                          <span style={S(`width:44px;height:44px;border-radius:999px;background:${a(v.sel?.color)};display:grid;place-items:center;font-weight:700;color:#163300;flex:none`)}>
                            {c(v.sel?.l)}
                          </span>
                          {"\n          "}
                          <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                              {c(v.sel?.who)}
                              {" "}
                              <span style={S("font-weight:400;color:#6A6C6A")}>
                                {"<"}
                                {c(v.sel?.addr)}
                                {">"}
                              </span>
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A;overflow-wrap:anywhere")}>
                              {"Alıcı: "}
                              {c(v.sel?.to)}
                            </span>
                          </div>
                          {"\n          "}
                          <span className={cx("ml-hide-s")} style={S("font-size:13px;color:#6A6C6A;white-space:nowrap")}>
                            {c(v.sel?.full)}
                          </span>
                          {"\n        "}
                        </div>
                        {"\n        "}
                        <div style={S("font-size:16px;line-height:1.7;color:#0E0F0C;white-space:pre-wrap;overflow-wrap:anywhere")}>
                          {c(v.sel?.body)}
                        </div>
                        {"\n        "}
                        {ok(v.sel?.hasAtt) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                              {"\n            "}
                              {L(v.sel?.att).map(($a_5, __k5) => (
                                <F key={__k5}>
                                  {"\n              "}
                                  <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$a_5?.dl} style={S("display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:16px;border:1px solid #E8EAE5;background:#fff;cursor:pointer")}>
                                    {"\n                "}
                                    <span style={S("width:40px;height:40px;border-radius:10px;background:#EDF0EA;color:#163300;display:grid;place-items:center;font-size:11px;font-weight:800")}>
                                      {c($a_5?.ext)}
                                    </span>
                                    {"\n                "}
                                    <span style={S("display:flex;flex-direction:column;text-align:left")}>
                                      <span style={S("font-size:14px;font-weight:600;color:#0E0F0C")}>
                                        {c($a_5?.name)}
                                      </span>
                                      <span style={S("font-size:12px;color:#6A6C6A")}>
                                        {c($a_5?.size)}
                                      </span>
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
                        {ok(v.canReply) ? (
                          <>
                            <div style={S("margin-top:8px;flex:none;border-radius:20px;border:1px solid #C9CCC5;overflow:hidden")}>
                              {"\n          "}
                              <textarea value={a(v.reply)} onChange={v.onReply} rows={"4"} placeholder={v.sel?.replyPh} style={S("width:100%;padding:16px 18px;border:none;font-size:15px;line-height:1.55;outline:none;resize:vertical;display:block")} />
                              {"\n          "}
                              <div style={S("display:flex;justify-content:flex-end;gap:8px;padding:10px 12px;background:#F6F7F4")}>
                                {"\n            "}
                                <button className={cx(H("hover", "background:#80E142"))} onClick={v.sendReply} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px")}>
                                  <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={"M4 12l16-8-6 16-2-7z"}></path>
                                  </svg>
                                  {"Yanıtla"}
                                </button>
                                {"\n          "}
                              </div>
                              {"\n        "}
                            </div>
                          </>
                        ) : null}
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </>
                  ) : null}
                  {"\n    "}
                  {ok(v.noSel) ? (
                    <>
                      {"\n      "}
                      <div style={S("flex:1;display:grid;place-items:center;color:#6A6C6A;font-size:15px")}>
                        {"Okumak için bir mail seç."}
                      </div>
                      {"\n    "}
                    </>
                  ) : null}
                  {"\n  "}
                </div>
                {"\n"}
              </div>
              {"\n\n\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.acList) ? (
            <>
              {"\n  "}
              <div style={S("display:flex;flex-direction:column;gap:16px;animation:pageIn .3s ease both")}>
                {"\n    "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px")}>
                  {"\n      "}
                  {L(v.kpis).map(($k_6, __k6) => (
                    <F key={__k6}>
                      <div style={S("padding:18px 20px;border-radius:20px;background:#F6F7F4;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                          {c($k_6?.k)}
                        </span>
                        <span style={S("font-size:28px;font-weight:800;letter-spacing:-0.02em")}>
                          {c($k_6?.v)}
                        </span>
                      </div>
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    "}
                <div className={cx("ml-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                  {L(v.acQuick).map(($a_7, __k7) => (
                    <F key={__k7}>
                      <button className={cx(H("active", "transform:scale(.96)"))} onClick={$a_7?.fn} style={S("flex:none;width:96px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 4px;border:none;background:transparent;cursor:pointer")}>
                        <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_7?.bg)};color:${a($a_7?.fg)};display:grid;place-items:center`)}>
                          <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$a_7?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;text-align:center;line-height:1.25")}>
                          {c($a_7?.label)}
                        </span>
                      </button>
                    </F>
                  ))}
                </div>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;overflow:hidden;background:#fff")}>
                  {"\n      "}
                  {L(v.rows).map(($r_8, __k8) => (
                    <F key={__k8}>
                      {"\n        "}
                      <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_8?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:14px 16px;border:none;border-bottom:1px solid #F0F1EE;background:transparent;cursor:pointer;text-align:left")}>
                        {"\n          "}
                        <span style={S("width:44px;height:44px;border-radius:999px;background:#EDF0EA;display:grid;place-items:center;font-weight:800;font-size:14px;color:#163300;flex:none")}>
                          {c($r_8?.l)}
                        </span>
                        {"\n          "}
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:700;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($r_8?.name)}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($r_8?.role)}
                            {" · "}
                            {c($r_8?.addr)}
                          </span>
                        </span>
                        {"\n          "}
                        <span style={S(`display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:${a($r_8?.stFg)};white-space:nowrap;flex:none`)}>
                          <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($r_8?.stFg)}`)}></span>
                          <span className={cx("ml-hide-s")}>
                            {c($r_8?.stL)}
                          </span>
                        </span>
                        {"\n          "}
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M9 6l6 6-6 6"}></path>
                        </svg>
                        {"\n        "}
                      </button>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    \n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.ad?.open) ? (
            <>
              {"\n  "}
              <div style={S("display:flex;flex-direction:column;gap:20px;width:100%;max-width:1080px;animation:pageIn .3s ease both")}>
                {"\n    "}
                <div style={S("display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:24px;border-radius:28px;background:#F6F7F4")}>
                  {"\n      "}
                  <span style={S("width:72px;height:72px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:24px;font-weight:800;flex:none")}>
                    {c(v.ad?.l)}
                  </span>
                  {"\n      "}
                  <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px")}>
                    {"\n        "}
                    <span className={cx("ml-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1")}>
                      {c(v.ad?.name)}
                    </span>
                    {"\n        "}
                    <span style={S("font-size:15px;color:#454745;overflow-wrap:anywhere")}>
                      {c(v.ad?.role)}
                      {" · "}
                      {c(v.ad?.addr)}
                    </span>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <span style={S(`height:32px;padding:0 14px;border-radius:999px;background:${a(v.ad?.stBg)};color:${a(v.ad?.stFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:8px;white-space:nowrap`)}>
                    <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.ad?.stFg)}`)}></span>
                    {c(v.ad?.stL)}
                  </span>
                  {"\n    "}
                </div>
                {"\n    "}
                <div className={cx("ml-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                  {"\n      "}
                  {L(v.ad?.quick).map(($a_9, __k9) => (
                    <F key={__k9}>
                      <button className={cx(H("active", "transform:scale(.96)"))} onClick={$a_9?.fn} style={S("flex:none;width:96px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 4px;border:none;background:transparent;cursor:pointer")}>
                        <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_9?.bg)};color:${a($a_9?.fg)};display:grid;place-items:center`)}>
                          <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$a_9?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;text-align:center;line-height:1.25")}>
                          {c($a_9?.label)}
                        </span>
                      </button>
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    "}
                {ok(v.ad?.noBox) ? (
                  <>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:28px;border-radius:24px;border:1px solid #E8EAE5")}>
                      {"\n        "}
                      <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                        {"Bu kişinin posta kutusu yok"}
                      </span>
                      {"\n        "}
                      <span style={S("font-size:15px;line-height:1.5;color:#454745")}>
                        {c(v.ad?.noBoxDesc)}
                      </span>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n    "}
                {ok(v.ad?.hasBox) ? (
                  <>
                    {"\n      "}
                    <div className={cx("ml-2")} style={S("display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff;min-width:0")}>
                        {"\n          "}
                        <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                          {"Hesap bilgileri"}
                        </span>
                        {"\n          "}
                        {L(v.ad?.info).map(($r_10, __k10) => (
                          <F key={__k10}>
                            {"\n            "}
                            <div className={cx(H("hover", `background:${a($r_10?.hov)}`))} onClick={$r_10?.fn} style={S(`display:flex;align-items:center;gap:14px;padding:10px 14px;border-radius:16px;cursor:${a($r_10?.cur)};min-width:0`)}>
                              {"\n              "}
                              <span style={S("width:44px;height:44px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                                <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$r_10?.icon}></path>
                                </svg>
                              </span>
                              {"\n              "}
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c($r_10?.k)}
                                </span>
                                <span style={S("font-size:15px;font-weight:600;color:#0E0F0C;overflow-wrap:anywhere")}>
                                  {c($r_10?.v)}
                                </span>
                              </span>
                              {"\n              "}
                              {ok($r_10?.edit) ? (
                                <>
                                  <span style={S("height:34px;padding:0 14px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;display:inline-flex;align-items:center;flex:none")}>
                                    {"Değiştir"}
                                  </span>
                                </>
                              ) : null}
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n          "}
                        {ok(v.ad?.kutuMu) ? (
                          <>
                            <div style={S("display:flex;flex-direction:column;gap:8px;margin:8px 6px 6px;padding:16px;border-radius:18px;background:#F6F7F4")}>
                              {"\n            "}
                              <div style={S("display:flex;justify-content:space-between;gap:10px;font-size:14px")}>
                                <span style={S("font-weight:600")}>
                                  {"Kullanım"}
                                </span>
                                <span style={S("color:#454745")}>
                                  {c(v.ad?.useTxt)}
                                </span>
                              </div>
                              {"\n            "}
                              <div style={S("height:8px;border-radius:999px;background:#E2E7DD;overflow:hidden")}>
                                <div style={S(`width:${a(v.ad?.usePct)};height:100%;background:${a(v.ad?.useC)};border-radius:999px`)}></div>
                              </div>
                              {"\n          "}
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                      </div>
                      {ok(v.ad?.kutuMu) ? (
                        <>
                          {"\n        "}
                          <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                              {"\n            "}
                              <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                                {"Kutu ayarları"}
                              </span>
                              {"\n            "}
                              {L(v.ad?.sets).map(($t_11, __k11) => (
                                <F key={__k11}>
                                  {"\n              "}
                                  <div style={S("display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px")}>
                                    {"\n                "}
                                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:15px;font-weight:600")}>
                                        {c($t_11?.label)}
                                      </span>
                                      <span style={S("font-size:13px;line-height:1.4;color:#6A6C6A;overflow-wrap:anywhere")}>
                                        {c($t_11?.desc)}
                                      </span>
                                    </span>
                                    {"\n                "}
                                    {ok($t_11?.hasEdit) ? (
                                      <>
                                        <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$t_11?.edit} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;flex:none")}>
                                          {"Düzenle"}
                                        </button>
                                      </>
                                    ) : null}
                                    {"\n                "}
                                    <button onClick={$t_11?.fn} role={"switch"} aria-checked={$t_11?.on} aria-label={$t_11?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_11?.track)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                                      <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_11?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                    </button>
                                    {"\n              "}
                                  </div>
                                  {"\n            "}
                                </F>
                              ))}
                              {"\n          "}
                            </div>
                            {"\n          "}
                            <div style={S("display:flex;flex-direction:column;gap:12px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff")}>
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:18px;font-weight:700")}>
                                  {"Takma adlar"}
                                </span>
                              </div>
                              {"\n            "}
                              <div style={S("display:flex;flex-wrap:wrap;gap:8px")}>
                                {"\n              "}
                                {L(v.ad?.aliases).map(($al_12, __k12) => (
                                  <F key={__k12}>
                                    <span style={S("display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 6px 0 14px;border-radius:999px;background:#EDF0EA;font-size:14px;font-weight:600;color:#163300")}>
                                      {c($al_12?.addr)}
                                      <button onClick={$al_12?.remove} aria-label={"Kaldır"} style={S("width:28px;height:28px;border-radius:999px;border:none;background:#fff;cursor:pointer;color:#454745;font-size:15px")}>
                                        {"×"}
                                      </button>
                                    </span>
                                  </F>
                                ))}
                                {"\n              "}
                                <button className={cx(H("hover", "background:#F6F7F4"))} onClick={v.ad?.addAlias} style={S("height:40px;padding:0 16px;border-radius:999px;border:1px dashed #A8ACA4;background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                                  {"+ Takma ad ekle"}
                                </button>
                                {"\n            "}
                              </div>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </div>
                        </>
                      ) : null}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    {ok(v.ad?.kutuMu) ? (
                      <>
                        <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                          {"\n        "}
                          <div style={S("display:flex;align-items:center;gap:10px;padding:14px 14px 8px")}>
                            <span style={S("flex:1;font-size:18px;font-weight:700")}>
                              {"Son postalar"}
                            </span>
                            <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.ad?.allLog} style={S("height:36px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {"Denetim kaydında gör"}
                            </button>
                          </div>
                          {"\n        "}
                          {L(v.ad?.recent).map(($r_13, __k13) => (
                            <F key={__k13}>
                              {"\n          "}
                              <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_13?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:10px 14px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left;min-width:0")}>
                                {"\n            "}
                                <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_13?.dBg)};color:#163300;display:grid;place-items:center;flex:none`)}>
                                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$r_13?.dIcon}></path>
                                  </svg>
                                </span>
                                {"\n            "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                    {c($r_13?.subject)}
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                    {c($r_13?.line)}
                                  </span>
                                </span>
                                {"\n            "}
                                <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;flex:none")}>
                                  {c($r_13?.time)}
                                </span>
                                {"\n          "}
                              </button>
                              {"\n        "}
                            </F>
                          ))}
                          {"\n        "}
                          {ok(v.ad?.noRecent) ? (
                            <>
                              <span style={S("padding:14px;font-size:14px;color:#6A6C6A")}>
                                {"Bu kutuda henüz posta hareketi yok."}
                              </span>
                            </>
                          ) : null}
                          {"\n      "}
                        </div>
                      </>
                    ) : null}
                    {"\n    "}
                  </>
                ) : null}
                {"\n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.au?.list) ? (
            <>
              {"\n  "}
              <div style={S("display:flex;flex-direction:column;gap:16px;width:100%;max-width:1080px;animation:pageIn .3s ease both")}>
                {"\n    "}
                <div style={S("display:flex;width:fit-content;max-width:100%;border-radius:999px;background:#EDF0EA;padding:4px")}>
                  {"\n      "}
                  {L(v.au?.tabs).map(($o_14, __k14) => (
                    <F key={__k14}>
                      <button onClick={$o_14?.pick} style={S(`height:40px;padding:0 18px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_14?.bg)};color:${a($o_14?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                        {c($o_14?.label)}
                      </button>
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    "}
                {ok(v.au?.isTraffic) ? (
                  <>
                    {"\n      "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px")}>
                      {"\n        "}
                      {L(v.au?.kpis).map(($k_15, __k15) => (
                        <F key={__k15}>
                          <div style={S(`padding:18px 20px;border-radius:20px;background:${a($k_15?.bg)};display:flex;flex-direction:column;gap:4px`)}>
                            <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                              {c($k_15?.k)}
                            </span>
                            <span style={S("font-size:28px;font-weight:800;letter-spacing:-0.02em")}>
                              {c($k_15?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-wrap:wrap;gap:10px;align-items:center")}>
                      {"\n        "}
                      <label style={S("flex:1;min-width:220px;display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                        {"\n          "}
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                          <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                        </svg>
                        {"\n          "}
                        <input value={a(v.au?.q)} onChange={v.au?.onQ} placeholder={"Kişi ya da kutu ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                        {"\n        "}
                      </label>
                      {"\n        "}
                      <select value={a(v.au?.who)} onChange={v.au?.onWho} aria-label={"Personel"} style={S("height:48px;padding:0 16px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;font-weight:600;color:#163300;max-width:100%")}>
                        {L(v.au?.whoOpts).map(($o_16, __k16) => (
                          <F key={__k16}>
                            <option value={a($o_16?.v)}>
                              {c($o_16?.label)}
                            </option>
                          </F>
                        ))}
                      </select>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div className={cx("ml-sx")} style={S("display:flex;gap:8px;overflow-x:auto;padding-bottom:2px")}>
                      {"\n        "}
                      {L(v.au?.chips).map(($c_17, __k17) => (
                        <F key={__k17}>
                          <button onClick={$c_17?.pick} style={S(`flex:none;height:38px;padding:0 16px;border-radius:999px;border:1px solid ${a($c_17?.bd)};background:${a($c_17?.bg)};color:${a($c_17?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;margin-left:${a($c_17?.ml)}`)}>
                            {c($c_17?.label)}
                          </button>
                        </F>
                      ))}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;overflow:hidden;background:#fff")}>
                      {"\n        "}
                      {L(v.au?.rows).map(($r_18, __k18) => (
                        <F key={__k18}>
                          {"\n          "}
                          <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_18?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:14px 16px;border:none;border-bottom:1px solid #F0F1EE;background:transparent;cursor:pointer;text-align:left;min-width:0")}>
                            {"\n            "}
                            <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_18?.dBg)};color:#163300;display:grid;place-items:center;flex:none`)}>
                              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$r_18?.dIcon}></path>
                              </svg>
                            </span>
                            {"\n            "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:3px")}>
                              <span style={S("font-size:15px;font-weight:700;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_18?.subject)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_18?.line)}
                              </span>
                            </span>
                            {"\n            "}
                            <span className={cx("ml-hide-s")} style={S("display:flex;gap:6px;flex:none")}>
                              {L($r_18?.pills).map(($p_19, __k19) => (
                                <F key={__k19}>
                                  <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($p_19?.bg)};color:${a($p_19?.fg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                                    {c($p_19?.t)}
                                  </span>
                                </F>
                              ))}
                            </span>
                            {"\n            "}
                            <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;flex:none")}>
                              {c($r_18?.time)}
                            </span>
                            {"\n            "}
                            <svg className={cx("ml-hide-s")} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n        "}
                      {v.au?.iskelet}
                      {ok(v.au?.noRows) ? (
                        <>
                          <div style={S("padding:44px 24px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center")}>
                            <span style={S("font-size:16px;font-weight:600")}>
                              {"Bu süzgece uyan posta yok"}
                            </span>
                            <button onClick={v.au?.clear} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                              {"Süzgeçleri temizle"}
                            </button>
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                      <div style={S("padding:14px 20px;font-size:13px;line-height:1.5;color:#6A6C6A;background:#F6F7F4")}>
                        {c(v.au?.foot)}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n    "}
                {ok(v.au?.isAdmin) ? (
                  <>
                    {"\n      "}
                    <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                      {"\n        "}
                      <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                        <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                      </svg>
                      {"\n        "}
                      <input value={a(v.au?.aq)} onChange={v.au?.onAq} placeholder={"İşlem, kişi veya adres ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                      {"\n      "}
                    </label>
                    {"\n      "}
                    <div className={cx("ml-sx")} style={S("display:flex;gap:8px;overflow-x:auto;padding-bottom:2px")}>
                      {"\n        "}
                      {L(v.au?.cats).map(($c_20, __k20) => (
                        <F key={__k20}>
                          <button onClick={$c_20?.pick} style={S(`flex:none;height:38px;padding:0 16px;border-radius:999px;border:1px solid ${a($c_20?.bd)};background:${a($c_20?.bg)};color:${a($c_20?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                            {c($c_20?.label)}
                          </button>
                        </F>
                      ))}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;overflow:hidden;background:#fff")}>
                      {"\n        "}
                      {L(v.au?.acts).map(($a_21, __k21) => (
                        <F key={__k21}>
                          {"\n          "}
                          <div style={S("display:flex;gap:14px;padding:16px 20px;border-bottom:1px solid #F0F1EE")}>
                            {"\n            "}
                            <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($a_21?.dot)};margin-top:6px;flex:none`)}></span>
                            {"\n            "}
                            <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:3px")}>
                              {"\n              "}
                              <span style={S("font-size:15px;line-height:1.4")}>
                                <b>
                                  {c($a_21?.who)}
                                </b>
                                {" · "}
                                {c($a_21?.action)}
                              </span>
                              {"\n              "}
                              <span style={S("font-size:14px;color:#163300;font-weight:600;overflow-wrap:anywhere")}>
                                {c($a_21?.target)}
                              </span>
                              {"\n              "}
                              {ok($a_21?.hasReason) ? (
                                <>
                                  <span style={S("font-size:13px;color:#454745")}>
                                    {"“"}
                                    {c($a_21?.reason)}
                                    {"”"}
                                  </span>
                                </>
                              ) : null}
                              {"\n              "}
                              <span style={S("font-size:12px;color:#868685")}>
                                {c($a_21?.time)}
                                {" · IP "}
                                {c($a_21?.ip)}
                              </span>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </div>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n        "}
                      {v.au?.actsIskelet}
                      {ok(v.au?.noActs) ? (
                        <>
                          <div style={S("padding:44px 24px;text-align:center;font-size:15px;color:#6A6C6A")}>
                            {"Bu süzgece uyan işlem yok."}
                          </div>
                        </>
                      ) : null}
                      {"\n        \n      "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n"}
          {ok(v.td?.open) ? (
            <>
              {"\n  "}
              <div style={S("display:flex;flex-direction:column;gap:20px;width:100%;max-width:1080px;animation:pageIn .3s ease both")}>
                {"\n    "}
                <div style={S("display:flex;align-items:flex-start;gap:18px;flex-wrap:wrap;padding:24px;border-radius:28px;background:#F6F7F4")}>
                  {"\n      "}
                  <span style={S(`width:64px;height:64px;border-radius:999px;background:${a(v.td?.dBg)};color:#163300;display:grid;place-items:center;flex:none`)}>
                    <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={v.td?.dIcon}></path>
                    </svg>
                  </span>
                  {"\n      "}
                  <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:10px")}>
                    {"\n        "}
                    <span className={cx("ml-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1.08;overflow-wrap:anywhere")}>
                      {c(v.td?.subject)}
                    </span>
                    {"\n        "}
                    <span style={S("font-size:15px;color:#454745;overflow-wrap:anywhere")}>
                      {c(v.td?.line)}
                    </span>
                    {"\n        "}
                    <div style={S("display:flex;flex-wrap:wrap;gap:6px")}>
                      {L(v.td?.pills).map(($p_22, __k22) => (
                        <F key={__k22}>
                          <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a($p_22?.bg)};color:${a($p_22?.fg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                            {c($p_22?.t)}
                          </span>
                        </F>
                      ))}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n    "}
                <div className={cx("ml-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                  {"\n      "}
                  {L(v.td?.quick).map(($a_23, __k23) => (
                    <F key={__k23}>
                      <button className={cx(H("active", "transform:scale(.96)"))} onClick={$a_23?.fn} style={S("flex:none;width:96px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 4px;border:none;background:transparent;cursor:pointer")}>
                        <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_23?.bg)};color:${a($a_23?.fg)};display:grid;place-items:center`)}>
                          <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$a_23?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;text-align:center;line-height:1.25")}>
                          {c($a_23?.label)}
                        </span>
                      </button>
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:14px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff")}>
                  {"\n      "}
                  <span style={S("font-size:18px;font-weight:700")}>
                    {"İçerik"}
                  </span>
                  {"\n      "}
                  {ok(v.td?.locked) ? (
                    <>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:18px;border-radius:18px;background:#FFF1D1;color:#4A3600")}>
                        {"\n          "}
                        <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"}></path>
                        </svg>
                        {"\n          "}
                        <span style={S("flex:1;min-width:200px;font-size:14px;line-height:1.5")}>
                          {"Açmak için gerekçe yaz; kayda geçer."}
                        </span>
                        {"\n          "}
                        <button onClick={v.td?.unlock} style={S("height:44px;padding:0 20px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {"İçeriği göster"}
                        </button>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </>
                  ) : null}
                  {"\n      "}
                  {ok(v.td?.shown) ? (
                    <>
                      {"\n        "}
                      {ok(v.td?.hasGrant) ? (
                        <>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {"Gerekçe: “"}
                            {c(v.td?.grant)}
                            {"”"}
                          </span>
                        </>
                      ) : null}
                      {"\n        "}
                      <div style={S("font-size:16px;line-height:1.7;color:#0E0F0C;white-space:pre-wrap;overflow-wrap:anywhere;padding:18px;border-radius:18px;background:#F6F7F4")}>
                        {c(v.td?.body)}
                      </div>
                      {"\n      "}
                    </>
                  ) : null}
                  {"\n      "}
                  {ok(v.td?.hasAtt) ? (
                    <>
                      {"\n        "}
                      <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                        {"\n          "}
                        {L(v.td?.att).map(($a_24, __k24) => (
                          <F key={__k24}>
                            <span style={S("display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:16px;border:1px solid #E8EAE5;background:#fff")}>
                              <span style={S("width:40px;height:40px;border-radius:10px;background:#EDF0EA;color:#163300;display:grid;place-items:center;font-size:11px;font-weight:800")}>
                                {c($a_24?.ext)}
                              </span>
                              <span style={S("display:flex;flex-direction:column")}>
                                <span style={S("font-size:14px;font-weight:600;overflow-wrap:anywhere")}>
                                  {c($a_24?.name)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A")}>
                                  {c($a_24?.size)}
                                </span>
                              </span>
                            </span>
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </>
                  ) : null}
                  {"\n    "}
                </div>
                {"\n    "}
                <div className={cx("ml-2")} style={S("display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start")}>
                  {"\n      "}
                  {L(v.td?.groups).map(($g_25, __k25) => (
                    <F key={__k25}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff;min-width:0")}>
                        {"\n          "}
                        <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                          {c($g_25?.title)}
                        </span>
                        {"\n          "}
                        {L($g_25?.rows).map(($r_26, __k26) => (
                          <F key={__k26}>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:14px;padding:10px 14px;min-width:0")}>
                              {"\n              "}
                              <span style={S("width:44px;height:44px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                                <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$r_26?.icon}></path>
                                </svg>
                              </span>
                              {"\n              "}
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c($r_26?.k)}
                                </span>
                                <span style={S(`font-size:15px;font-weight:600;color:${a($r_26?.c)};overflow-wrap:anywhere`)}>
                                  {c($r_26?.v)}
                                </span>
                              </span>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n  "}
              </div>
              {"\n"}
            </>
          ) : null}
          {"\n  "}
        </div>
        {"\n"}
      </div>
      {"\n"}
      {ok(v.permOpen) ? (
        <>
          <div data-flow={"1"} onClick={v.closePerm} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px;animation:fadeIn .2s ease both")}>
            <div className={cx("kb-pencere")} onClick={v.stopP} style={S("width:100%;max-width:480px;max-height:calc(100vh - 48px);background:#fff;border-radius:32px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .3s ease both")}>
              <div style={S("display:flex;align-items:center;gap:12px;padding:22px 24px;border-bottom:1px solid #F0F1EE")}>
                <h3 style={S("margin:0;flex:1;font-size:22px;font-weight:700;letter-spacing:-0.02em")}>
                  {"E-posta yetkisi · "}
                  {c(v.p?.name)}
                </h3>
                <button onClick={v.closePerm} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;font-size:18px")}>
                  {"×"}
                </button>
              </div>
              <div style={S("flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:18px")}>
                <button onClick={v.togglePerm} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;border:1px solid #E8EAE5;background:#fff;cursor:pointer;text-align:left")}>
                  <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                      {"Kurumsal e-posta açabilsin"}
                    </span>
                  </span>
                  <span style={S(`width:44px;height:24px;border-radius:999px;background:${a(v.p?.track)};position:relative;flex:none;transition:background .2s`)}>
                    <span style={S(`position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:999px;background:#fff;transform:translateX(${a(v.p?.x)});transition:transform .2s`)}></span>
                  </span>
                </button>
                {ok(v.p?.showMode) ? (
                  <>
                    <div style={S("display:flex;flex-direction:column;gap:10px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Adres"}
                      </span>
                      <div style={S("display:flex;flex-wrap:wrap;width:fit-content;max-width:100%;border-radius:999px;background:#EDF0EA;padding:4px;align-self:flex-start")}>
                        {L(v.permModes).map(($o_27, __k27) => (
                          <F key={__k27}>
                            <button onClick={$o_27?.pick} style={S(`height:36px;padding:0 16px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_27?.bg)};color:${a($o_27?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                              {c($o_27?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                      {ok(v.p?.isFixed) ? (
                        <>
                          <div style={S("display:flex;align-items:center;height:52px;border-radius:10px;border:1px solid #C9CCC5;overflow:hidden")}>
                            <input value={a(v.p?.fixed)} onChange={v.onPermFixed} placeholder={"kullanıcı adı"} style={S("flex:1;min-width:0;height:100%;padding:0 14px;border:none;outline:none;font-size:16px")} />
                            <span style={S("padding:0 14px;height:100%;display:flex;align-items:center;justify-content:center;white-space:nowrap;background:#EDF0EA;color:#454745;font-size:15px")}>
                              {"@"}
                              {c(v.dom)}
                            </span>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
              <div style={S("display:flex;gap:10px;padding:16px 24px;border-top:1px solid #F0F1EE")}>
                <button className={cx(H("active", "transform:scale(.97)"))} onClick={v.savePerm} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                  {"Kaydet"}
                </button>
                <button className={cx(H("active", "transform:scale(.97)"))} onClick={v.closePerm} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                  {"Vazgeç"}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {"\n"}
      {/* 30y: personel daveti tek akış (tipli DavetAkisi; Ekip › Davet ile aynı pencere) */}
      {v.davetNode}
      {"\n"}
      {ok(v.reasonOpen) ? (
        <>
          {"\n  "}
          <div data-flow={"1"} onClick={v.cancelReason} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.4);display:grid;place-items:center;padding:24px;animation:fadeIn .2s ease both")}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.stopP} style={S("width:min(460px,100%);background:#fff;border-radius:28px;padding:28px;display:flex;flex-direction:column;gap:16px;animation:pageIn .3s ease both")}>
              {"\n      "}
              <h3 style={S("margin:0;font-size:24px;font-weight:700;letter-spacing:-0.02em")}>
                {c(v.rf?.name)}
                {" kutusunu aç"}
              </h3>
              {"\n      "}
              <p style={S("margin:0;font-size:15px;line-height:1.5;color:#454745")}>
                {c(v.rf?.address)}
                {" salt okunur açılır; kayda geçer."}
              </p>
              {"\n      "}
              <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.reasonTxt)} onChange={v.onReason} rows={"3"} placeholder={"Gerekçe (en az 10 karakter)"} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:none")} />
              {"\n      "}
              <div style={S("display:flex;gap:10px;justify-content:flex-end")}>
                <button className={cx(H("active", "transform:scale(.97)"))} onClick={v.cancelReason} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                  {"Vazgeç"}
                </button>
                <button className={cx(H("active", "transform:scale(.97)"))} onClick={v.confirmReason} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:15px;font-weight:600;cursor:pointer")}>
                  {"Gerekçeyle aç"}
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
      {ok(v.obOpen) ? (
        <>
          <Dc ad="StaffOnboarding" invite={v.obInvite} domain={v.dom} taken={v.obTaken} api={v.api} onDone={v.obDone} onClose={v.obClose} />
        </>
      ) : null}
      {"\n"}
      {/* 30y: tipli yazma penceresi ve Mail'in alt bildirimi */}
      {v.yazmaNode}
      {v.bildirimNode}
      {"\n"}
      {"\n"}
    </>
  );
}
