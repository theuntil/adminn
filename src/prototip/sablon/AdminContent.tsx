// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminContent.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminContentSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminContent" precedence="dc">{"\n@media(max-width:900px){.kd-2{grid-template-columns:minmax(0,1fr)!important}}\n.tp-sx{scrollbar-width:none}.tp-sx::-webkit-scrollbar{display:none}\n@media(max-width:1000px){.tp-2{grid-template-columns:minmax(0,1fr)!important}}\n@media(max-width:700px){.tp-hero{height:200px!important;border-radius:22px!important}.tp-h1{font-size:34px!important}.tp-bar{padding-left:10px!important}}\n@media(max-width:560px){.tp-hide-s{display:none!important}}\n@keyframes twFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-8px) rotate(3deg)}}\n@media(max-width:700px){.tw-body{padding:24px 18px 48px!important}.tw-h1{font-size:40px!important}}\n@media(max-width:700px){.cd-h1{font-size:28px!important}}\n@media(max-width:1000px){.sc-2{grid-template-columns:minmax(0,1fr)!important}}\n@media(max-width:560px){.sc-hide-s{display:none!important}}\n@keyframes tedIn{from{transform:translateX(100%)}to{transform:none}}\n@keyframes tedFade{from{opacity:0}to{opacity:1}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {/* 53: sayfa kökü saydamdan açılmaz — önceki sayfada görünen görsel bir an kaybolup yeniden gelmesin */}
      <div style={S("display:flex;flex-direction:column;gap:20px")}>
        {"\n\n"}
        {ok(v.v?.showcase) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px")}>
              {"\n    "}
              {L(v.sc?.kpis).map(($k_1, __k1) => (
                <F key={__k1}>
                  <div style={S(`padding:20px;border-radius:24px;background:${a($k_1?.bg)};display:flex;flex-direction:column;gap:6px;min-width:0`)}>
                    <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                      {c($k_1?.k)}
                    </span>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1;white-space:nowrap")}>
                      {c($k_1?.v)}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {c($k_1?.s)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <div className={cx("sc-2")} style={S("display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:20px;display:flex;flex-direction:column;gap:16px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                  <div style={S("flex:1;min-width:140px;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                      {"Manşet önizlemesi"}
                    </span>
                  </div>
                  <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:4px")}>
                    {L(v.sc?.devs).map(($o_2, __k2) => (
                      <F key={__k2}>
                        <button onClick={$o_2?.pick} style={S(`height:36px;padding:0 16px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_2?.bg)};color:${a($o_2?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                          {c($o_2?.label)}
                        </button>
                      </F>
                    ))}
                  </div>
                </div>
                {"\n      "}
                {ok(v.sc?.has) ? (
                  <>
                    {"\n        "}
                    <div style={S(`display:flex;justify-content:center;padding:${a(v.sc?.stagePad)};border-radius:20px;background:var(--kb-notr-acik, #F6F7F4)`)}>
                      {"\n          "}
                      <article aria-roledescription={"slide"} aria-label={v.sc?.h?.aria} style={S(`position:relative;width:100%;max-width:${a(v.sc?.heroMax)};aspect-ratio:${a(v.sc?.ratio)};border-radius:${a(v.sc?.heroR)};overflow:hidden;background-color:${a(v.sc?.h?.color)};background-image:url(${a(v.sc?.h?.img)});background-size:cover;background-position:center;transition:background-image .3s`)}>
                        {"\n            "}
                        <div style={S("position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,.06) 36%,rgba(0,0,0,.15) 50%,rgba(0,0,0,.30) 60%,rgba(0,0,0,.40) 65%,rgba(0,0,0,.62) 75%,rgba(0,0,0,.9) 100%)")}></div>
                        {"\n            "}
                        {ok(v.sc?.h?.breaking) ? (
                          <>
                            <span style={S("position:absolute;left:16px;top:16px;height:24px;padding:0 10px;border-radius:999px;background:#CB272F;color:#fff;font-size:12px;font-weight:800;letter-spacing:.04em;display:inline-flex;align-items:center")}>
                              {"SON DAKİKA"}
                            </span>
                          </>
                        ) : null}
                        {"\n            "}
                        <div role={"status"} style={S("position:absolute;right:16px;top:16px;height:24px;padding:0 8px;border-radius:16px;background:rgba(0,0,0,.35);color:#fff;font-size:13px;letter-spacing:.01625rem;display:inline-flex;align-items:center;gap:4px")}>
                          <span style={S("font-weight:700")}>
                            {c(v.sc?.h?.n)}
                          </span>
                          <span>
                            {"/ "}
                            {c(v.sc?.total)}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S(`position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column-reverse;gap:${a(v.sc?.hGap)};padding:${a(v.sc?.hPad)}`)}>
                          {"\n              "}
                          <h3 style={S(`margin:0;font-size:${a(v.sc?.hFs)};line-height:${a(v.sc?.hLh)};font-weight:${a(v.sc?.hFw)};letter-spacing:${a(v.sc?.hLs)};color:#fff;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden`)}>
                            {c(v.sc?.h?.title)}
                          </h3>
                          {"\n              "}
                          <div style={S("display:flex;align-items:center;min-width:0;color:#fff;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,.4)")}>
                            <span style={S("width:20px;height:20px;border-radius:999px;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:11px;font-weight:800;margin-right:6px;flex:none")}>
                              {c(v.sc?.h?.ini)}
                            </span>
                            <span style={S("white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c(v.sc?.h?.src)}
                            </span>
                            <span style={S("margin:0 6px;color:rgba(255,255,255,.5)")}>
                              {"/"}
                            </span>
                            <svg width={"16"} height={"16"} viewBox={"0 0 16 16"} style={S("margin-right:4px;flex:none")}>
                              <path fill={"currentColor"} d={"M9 1a6 6 0 0 1 0 12H7.688c-.877.657-1.989 1.483-2.688 2v-2.342A6.002 6.002 0 0 1 7 1zM7 2.600a4.400 4.400 0 0 0 0 8.800h2a4.400 4.400 0 0 0 0-8.800z"}></path>
                            </svg>
                            <span style={S("white-space:nowrap")}>
                              {c(v.sc?.h?.comments)}
                            </span>
                          </div>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        {ok(v.sc?.arrows) ? (
                          <>
                            <div style={S("position:absolute;right:16px;bottom:18px;display:flex;gap:8px")}>
                              <button onClick={v.sc?.prev} aria-label={"Önceki"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#0E0F0C;display:grid;place-items:center;cursor:pointer")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M15 6l-6 6 6 6"}></path>
                                </svg>
                              </button>
                              <button onClick={v.sc?.next} aria-label={"Sonraki"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#0E0F0C;display:grid;place-items:center;cursor:pointer")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M9 6l6 6-6 6"}></path>
                                </svg>
                              </button>
                            </div>
                          </>
                        ) : null}
                        {"\n          "}
                      </article>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                      <div style={S("flex:1;display:flex;gap:5px;min-width:120px;flex-wrap:wrap")}>
                        {L(v.sc?.dots).map(($d_3, __k3) => (
                          <F key={__k3}>
                            <button onClick={$d_3?.pick} aria-label={$d_3?.aria} style={S(`width:${a($d_3?.w)};height:8px;padding:0;border-radius:999px;border:none;background:${a($d_3?.c)};cursor:pointer;transition:width .25s,background .25s`)}></button>
                          </F>
                        ))}
                      </div>
                      {ok(v.sc?.isMobile) ? (
                        <>
                          <button onClick={v.sc?.prev} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                            {"Önceki"}
                          </button>
                          <button onClick={v.sc?.next} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                            {"Sonraki"}
                          </button>
                        </>
                      ) : null}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.sc?.empty) ? (
                  <>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding:48px 24px;border-radius:20px;background:var(--kb-notr-acik, #F6F7F4)")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                        {"Vitrin boş"}
                      </span>
                      <span style={S("font-size:15px;line-height:1.5;color:#454745;max-width:380px")}>
                        {"Manşette haber yok."}
                      </span>
                      <button onClick={v.sc?.openAdd} style={S("height:48px;padding:0 24px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                        {"Haber ekle"}
                      </button>
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:28px;padding:8px;display:flex;flex-direction:column;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:10px;padding:14px 12px 10px 14px")}>
                  <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.01em")}>
                      {"Vitrin sırası"}
                    </span>
                    <span style={S("font-size:14px;color:#454745")}>
                      {c(v.sc?.listSub)}
                    </span>
                  </div>
                  <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.sc?.openAdd} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                      <path d={"M12 5v14M5 12h14"}></path>
                    </svg>
                    {"Haber ekle"}
                  </button>
                </div>
                {"\n      "}
                {L(v.sc?.items).map(($i_4, __k4) => (
                  <F key={__k4}>
                    {"\n        "}
                    <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$i_4?.pick} style={S(`display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:18px;background:${a($i_4?.bg)};cursor:pointer;min-width:0`)}>
                      {"\n          "}
                      <span style={S("width:22px;font-size:15px;font-weight:800;color:var(--kb-ana, #163300);text-align:center;flex:none")}>
                        {c($i_4?.n)}
                      </span>
                      {"\n          "}
                      <span style={S(`width:64px;height:44px;border-radius:12px;background-color:${a($i_4?.color)};background-image:url(${a($i_4?.img)});background-size:cover;background-position:center;flex:none`)}></span>
                      {"\n          "}
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-size:15px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                          {c($i_4?.title)}
                        </span>
                        <div style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                          <button onClick={$i_4?.dur} title={"Vitrinde kalma süresi"} style={S(`height:26px;padding:0 10px;border-radius:999px;border:none;background:${a($i_4?.dBg)};color:${a($i_4?.dFg)};font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;flex:none`)}>
                            <svg width={"12"} height={"12"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"}></path>
                            </svg>
                            {c($i_4?.dLabel)}
                          </button>
                          <span className={cx("sc-hide-s")} style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($i_4?.cat)}
                          </span>
                        </div>
                      </div>
                      {"\n          "}
                      <button onClick={$i_4?.up} aria-label={"Öne al"} style={S(`width:36px;height:36px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a($i_4?.upO)};flex:none`)}>
                        <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M6 15l6-6 6 6"}></path>
                        </svg>
                      </button>
                      {"\n          "}
                      <button onClick={$i_4?.down} aria-label={"Arkaya al"} style={S(`width:36px;height:36px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a($i_4?.downO)};flex:none`)}>
                        <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M6 9l6 6 6-6"}></path>
                        </svg>
                      </button>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$i_4?.remove} aria-label={"Vitrinden çıkar"} title={"Vitrinden çıkar"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n      "}
                {ok(v.sc?.empty) ? (
                  <>
                    <span style={S("padding:8px 14px 16px;font-size:14px;color:#6A6C6A")}>
                      {"Henüz haber yok."}
                    </span>
                  </>
                ) : null}
                {"\n      "}
                {ok(v.sc?.hasExpired) ? (
                  <>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;margin:8px 6px 6px;padding:6px;border-radius:20px;background:#FFF1D1")}>
                      {"\n          "}
                      <span style={S("font-size:13px;font-weight:700;color:#4A3600;padding:10px 10px 4px")}>
                        {"Süresi dolanlar · vitrinden kalktı"}
                      </span>
                      {"\n          "}
                      {L(v.sc?.expired).map(($e_5, __k5) => (
                        <F key={__k5}>
                          <div style={S("display:flex;align-items:center;gap:12px;padding:8px 10px;min-width:0")}>
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($e_5?.title)}
                              </span>
                              <span style={S("font-size:12px;color:#4A3600")}>
                                {c($e_5?.meta)}
                              </span>
                            </span>
                            <button onClick={$e_5?.renew} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#fff;color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none")}>
                              {"Yeniden ekle"}
                            </button>
                            <button onClick={$e_5?.drop} aria-label={"Listeden kaldır"} style={S("width:34px;height:34px;border-radius:999px;border:none;background:transparent;color:#4A3600;cursor:pointer;flex:none;font-size:16px")}>
                              {"×"}
                            </button>
                          </div>
                        </F>
                      ))}
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </section>
              {"\n  "}
            </div>
            {"\n  "}
            {ok(v.sc?.add?.open) ? (
              <>
                {"\n    "}
                <div onClick={v.sc?.add?.close} style={S("position:fixed;inset:0;z-index:72;background:rgba(14,15,12,.5);display:grid;place-items:center;padding:16px;animation:tedFade .2s ease both")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.sc?.add?.stop} role={"dialog"} aria-label={"Vitrine haber ekle"} style={S("width:100%;max-width:560px;max-height:min(720px,calc(100dvh - 32px));background:#fff;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(14,15,12,.3)")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px;padding:20px 20px 12px 24px;flex:none")}>
                      <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1")}>
                        {"Vitrine haber ekle"}
                      </span>
                      <button onClick={v.sc?.add?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("padding:0 20px 12px;display:flex;flex-direction:column;gap:12px;flex:none")}>
                      {"\n          "}
                      <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                          <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                        </svg>
                        <input value={a(v.sc?.add?.q)} onChange={v.sc?.add?.onQ} placeholder={"Yayındaki haberlerde ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                      </label>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                          {"Vitrinde ne kadar kalsın?"}
                        </span>
                        <div className={cx("tp-sx")} style={S("display:flex;gap:6px;overflow-x:auto")}>
                          {L(v.sc?.add?.durs).map(($c_6, __k6) => (
                            <F key={__k6}>
                              <button onClick={$c_6?.pick} style={S(`flex:none;height:36px;padding:0 14px;border-radius:999px;border:1px solid ${a($c_6?.bd)};background:${a($c_6?.bg)};color:${a($c_6?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                {c($c_6?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("flex:1;min-height:0;overflow-y:auto;padding:0 12px 8px;display:flex;flex-direction:column;gap:2px")}>
                      {"\n          "}
                      {L(v.sc?.add?.rows).map(($r_7, __k7) => (
                        <F key={__k7}>
                          {"\n            "}
                          <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;min-width:0;flex:none")}>
                            {"\n              "}
                            <span style={S(`width:64px;height:44px;border-radius:12px;background-color:${a($r_7?.color)};background-image:url(${a($r_7?.img)});background-size:cover;background-position:center;flex:none`)}></span>
                            {"\n              "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_7?.title)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_7?.meta)}
                              </span>
                            </span>
                            {"\n              "}
                            <button onClick={$r_7?.add} style={S(`height:36px;padding:0 16px;border-radius:999px;border:none;background:${a($r_7?.bBg)};color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none`)}>
                              {c($r_7?.bLabel)}
                            </button>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.sc?.add?.none) ? (
                        <>
                          <span style={S("padding:28px 12px;font-size:14px;color:#6A6C6A;text-align:center")}>
                            {c(v.sc?.add?.noneTxt)}
                          </span>
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px;padding:12px 20px 20px;border-top:1px solid #F0F1EE;flex:none")}>
                      <span style={S("flex:1;font-size:13px;color:#6A6C6A")}>
                        {c(v.sc?.add?.foot)}
                      </span>
                      <button onClick={v.sc?.add?.close} style={S("height:48px;padding:0 24px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:15px;font-weight:600;cursor:pointer")}>
                        {"Bitti"}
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
        {ok(v.v?.topics) ? (
          <>
            {"\n  "}
            {ok(v.tpList) ? (
              <>
                {"\n  "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px")}>
                  {"\n    "}
                  {L(v.topics).map(($t_8, __k8) => (
                    <F key={__k8}>
                      {"\n      "}
                      <button className={cx(H("hover", "transform:translateY(-2px);background:var(--kb-notr, #EDF0EA)"), H("active", "transform:scale(.98)"))} onClick={$t_8?.edit} style={S("padding:0;text-align:left;background:var(--kb-notr-acik, #F6F7F4);border:none;border-radius:24px;overflow:hidden;display:flex;flex-direction:column;cursor:pointer;transition:transform .2s,background .2s")}>
                        {"\n        "}
                        <div data-kb-tema-yok="" style={S(`width:100%;height:140px;background:${a($t_8?.color)};background-image:url(${a($t_8?.cover)});background-size:cover;background-position:center`)}></div>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:12px;padding:18px 20px 20px;width:100%;box-sizing:border-box")}>
                          {"\n          "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                            <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.014em;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($t_8?.name)}
                            </span>
                            <span style={S("font-size:14px;color:#454745")}>
                              {c($t_8?.countLabel)}
                            </span>
                          </span>
                          {"\n          "}
                          <span style={S("width:40px;height:40px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                            <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </span>
                          {"\n        "}
                        </div>
                        {"\n      "}
                      </button>
                      {"\n    "}
                    </F>
                  ))}
                  {"\n    "}
                  <button className={cx(H("hover", "border-color:var(--kb-ana, #163300);background:var(--kb-acik, #F6FBF1)"))} onClick={v.newTopic} style={S("min-height:226px;border-radius:24px;border:1.5px dashed #C9CCC5;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:pointer;color:var(--kb-ana, #163300)")}>
                    {"\n      "}
                    <img src={"/assets/3d/target.webp"} alt={""} style={S("width:80px;height:80px;object-fit:contain")} />
                    {"\n      "}
                    <span style={S("font-size:17px;font-weight:600")}>
                      {"Yeni kategori"}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {"Kapak, renk ve menü ayarlarıyla"}
                    </span>
                    {"\n    "}
                  </button>
                  {"\n  "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.tp?.open) ? (
              <>
                {"\n  "}
                <div style={S(`display:flex;flex-direction:column;gap:20px;width:100%;max-width:1120px;padding-bottom:${a(v.tp?.padB)};animation:pageIn .3s ease both`)}>
                  {"\n    "}
                  <div className={cx("tp-hero")} style={S(`position:relative;height:240px;border-radius:28px;overflow:hidden;background:${a(v.tp?.d?.color)};background-image:url(${a(v.tp?.d?.cover)});background-size:cover;background-position:center`)}>
                    {"\n      "}
                    <div style={S("position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,15,12,0) 30%,rgba(14,15,12,.72) 100%)")}></div>
                    {"\n      "}
                    <label style={S("position:absolute;top:16px;right:16px;height:40px;padding:0 16px;border-radius:999px;background:rgba(255,255,255,.94);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap")}>
                      <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M4 7h3l2-3h6l2 3h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"}></path>
                      </svg>
                      {"Kapağı değiştir"}
                      <input type={"file"} accept={"image/jpeg,image/png,image/webp,image/avif"} onChange={v.tp?.onFile} style={S("display:none")} />
                    </label>
                    {"\n      "}
                    <div style={S("position:absolute;left:24px;right:24px;bottom:22px;display:flex;flex-direction:column;gap:10px")}>
                      {"\n        "}
                      {ok(v.tp?.isKid) ? (
                        <>
                          <button onClick={v.tp?.openParent} style={S("align-self:flex-start;height:32px;padding:0 14px;border-radius:999px;border:none;background:rgba(255,255,255,.94);color:var(--kb-ana, #163300);font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px")}>
                            {c(v.tp?.parentName)}
                            <svg width={"12"} height={"12"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </button>
                        </>
                      ) : null}
                      {"\n        "}
                      <span className={cx("tp-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:48px;line-height:1;color:#fff;overflow-wrap:anywhere")}>
                        {c(v.tp?.name)}
                      </span>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div className={cx("tp-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                    {"\n      "}
                    {L(v.tp?.quick).map(($a_9, __k9) => (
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
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px")}>
                    {"\n      "}
                    {L(v.tp?.kpis).map(($k_10, __k10) => (
                      <F key={__k10}>
                        <div style={S(`padding:20px;border-radius:20px;background:${a($k_10?.bg)};display:flex;flex-direction:column;gap:6px;min-width:0`)}>
                          <span style={S("font-size:13px;font-weight:600;color:#454745")}>
                            {c($k_10?.k)}
                          </span>
                          <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1;white-space:nowrap")}>
                            {c($k_10?.v)}
                          </span>
                          <span style={S(`font-size:13px;color:${a($k_10?.sc)};font-weight:600`)}>
                            {c($k_10?.s)}
                          </span>
                        </div>
                      </F>
                    ))}
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div className={cx("tp-2")} style={S("display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:stretch")}>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                        <div style={S("flex:1;min-width:140px;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:18px;font-weight:700")}>
                            {"Görüntülenme"}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c(v.tp?.chartSub)}
                          </span>
                        </div>
                        <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:4px")}>
                          {L(v.tp?.ranges).map(($o_11, __k11) => (
                            <F key={__k11}>
                              <button onClick={$o_11?.pick} style={S(`height:34px;padding:0 14px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_11?.bg)};color:${a($o_11?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                                {c($o_11?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                      </div>
                      {"\n        "}
                      <div style={S(`display:flex;align-items:flex-end;gap:${a(v.tp?.barGap)};height:180px`)}>
                        {"\n          "}
                        {L(v.tp?.bars).map(($b_12, __k12) => (
                          <F key={__k12}>
                            <div title={$b_12?.tip} style={S("flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:8px")}>
                              <div style={S(`width:100%;height:${a($b_12?.h)};border-radius:8px 8px 4px 4px;background:${a($b_12?.c)};transition:height .4s cubic-bezier(.22,1,.36,1)`)}></div>
                              <span style={S("font-size:11px;color:#6A6C6A;height:14px;white-space:nowrap")}>
                                {c($b_12?.l)}
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:14px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <span style={S("font-size:18px;font-weight:700")}>
                        {"Haber durumu"}
                      </span>
                      {"\n        "}
                      {L(v.tp?.states).map(($r_13, __k13) => (
                        <F key={__k13}>
                          <div style={S("display:flex;flex-direction:column;gap:6px")}>
                            <div style={S("display:flex;justify-content:space-between;gap:10px;font-size:14px")}>
                              <span style={S("font-weight:600")}>
                                {c($r_13?.k)}
                              </span>
                              <span style={S("color:#454745")}>
                                {c($r_13?.v)}
                              </span>
                            </div>
                            <div style={S("height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                              <div style={S(`width:${a($r_13?.w)};height:100%;border-radius:999px;background:${a($r_13?.c)}`)}></div>
                            </div>
                          </div>
                        </F>
                      ))}
                      {"\n        "}
                      <span style={S("font-size:13px;line-height:1.45;color:#6A6C6A;margin-top:auto")}>
                        {c(v.tp?.stateNote)}
                      </span>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  {ok(v.tp?.isTop) ? (
                    <>
                      {"\n      "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff;min-width:0")}>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 14px 8px")}>
                          <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:18px;font-weight:700")}>
                              {"Alt kategoriler"}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c(v.tp?.kidsSub)}
                            </span>
                          </div>
                          <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.tp?.moveIn} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                            {"Var olanı taşı"}
                          </button>
                          <button onClick={v.tp?.addKid} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                            {"Alt kategori ekle"}
                          </button>
                        </div>
                        {"\n        "}
                        {L(v.tp?.kids).map(($k_14, __k14) => (
                          <F key={__k14}>
                            {"\n          "}
                            <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;align-items:center;gap:12px;padding:8px 8px 8px 14px;border-radius:16px;min-width:0")}>
                              {"\n            "}
                              <button onClick={$k_14?.open} style={S("flex:1;min-width:0;display:flex;align-items:center;gap:14px;padding:0;border:none;background:transparent;cursor:pointer;text-align:left")}>
                                {"\n              "}
                                <span style={S(`width:48px;height:48px;border-radius:14px;background-color:${a($k_14?.color)};background-image:url(${a($k_14?.cover)});background-size:cover;background-position:center;flex:none`)}></span>
                                {"\n              "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                    {c($k_14?.name)}
                                  </span>
                                  <span style={S("font-size:13px;color:#6A6C6A")}>
                                    {c($k_14?.sub)}
                                  </span>
                                </span>
                                {"\n            "}
                              </button>
                              {"\n            "}
                              <button onClick={$k_14?.up} aria-label={"Öne al"} title={"Öne al"} style={S(`width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a($k_14?.upO)};flex:none`)}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M6 15l6-6 6 6"}></path>
                                </svg>
                              </button>
                              {"\n            "}
                              <button onClick={$k_14?.down} aria-label={"Arkaya al"} title={"Arkaya al"} style={S(`width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a($k_14?.downO)};flex:none`)}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M6 9l6 6 6-6"}></path>
                                </svg>
                              </button>
                              {"\n            "}
                              <button className={cx("tp-hide-s")} onClick={$k_14?.detach} style={S("height:40px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none")}>
                                {"Ana kategori yap"}
                              </button>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </F>
                        ))}
                        {"\n        "}
                        {ok(v.tp?.noKids) ? (
                          <>
                            <span style={S("padding:8px 14px 14px;font-size:14px;line-height:1.5;color:#6A6C6A")}>
                              {"Alt kategori yok."}
                            </span>
                          </>
                        ) : null}
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </>
                  ) : null}
                  {"\n    "}
                  <div className={cx("tp-2")} style={S("display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start")}>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:10px;padding:14px 14px 8px")}>
                        <span style={S("flex:1;font-size:18px;font-weight:700")}>
                          {"En çok okunanlar"}
                        </span>
                        <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.tp?.allNews} style={S("height:36px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {"Tüm haberler"}
                        </button>
                      </div>
                      {"\n        "}
                      {L(v.tp?.top).map(($n_15, __k15) => (
                        <F key={__k15}>
                          {"\n          "}
                          <button className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$n_15?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:10px 14px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left;min-width:0")}>
                            {"\n            "}
                            <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:15px;font-weight:800;flex:none")}>
                              {c($n_15?.rank)}
                            </span>
                            {"\n            "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($n_15?.title)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($n_15?.meta)}
                              </span>
                            </span>
                            {"\n            "}
                            <span style={S("display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none")}>
                              <span style={S("font-size:15px;font-weight:700")}>
                                {c($n_15?.views)}
                              </span>
                              <span style={S("font-size:12px;color:#6A6C6A")}>
                                {"okunma"}
                              </span>
                            </span>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n        "}
                      {ok(v.tp?.noTop) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:14px")}>
                            <span style={S("font-size:14px;line-height:1.5;color:#6A6C6A")}>
                              {"Yayında haber yok."}
                            </span>
                            <button onClick={v.tp?.addNews} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                              {"Haber ekle"}
                            </button>
                          </div>
                        </>
                      ) : null}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                        {"Yazarlar ve kaynaklar"}
                      </span>
                      {"\n        "}
                      {L(v.tp?.writers).map(($w_16, __k16) => (
                        <F key={__k16}>
                          {"\n          "}
                          <div style={S("display:flex;align-items:center;gap:14px;padding:10px 14px;min-width:0")}>
                            {"\n            "}
                            <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($w_16?.bg)};color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:14px;font-weight:800;flex:none`)}>
                              {c($w_16?.l)}
                            </span>
                            {"\n            "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($w_16?.name)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c($w_16?.kind)}
                              </span>
                            </span>
                            {"\n            "}
                            <span style={S("font-size:14px;font-weight:700;white-space:nowrap")}>
                              {c($w_16?.n)}
                            </span>
                            {"\n          "}
                          </div>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n        "}
                      {ok(v.tp?.noWriters) ? (
                        <>
                          <span style={S("padding:14px;font-size:14px;color:#6A6C6A")}>
                            {"Henüz bu kategoriye yazan yok."}
                          </span>
                        </>
                      ) : null}
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1;margin-top:12px")}>
                    {"Kategori ayarları"}
                  </span>
                  {"\n    "}
                  <div className={cx("tp-2")} style={S("display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start")}>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:18px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <span style={S("font-size:18px;font-weight:700")}>
                        {"Genel"}
                      </span>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Kategori adı"}
                        </span>
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.tp?.d?.name)} onChange={v.ted?.onName} maxLength={"40"} placeholder={"Ör. Ekonomi"} style={S(`height:52px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.tp?.nameBd)};font-size:16px;outline:none;min-width:0`)} />
                        {ok(v.tp?.nameErr) ? (
                          <>
                            <span style={S("font-size:13px;color:#CB272F")}>
                              {c(v.tp?.nameMsg)}
                            </span>
                          </>
                        ) : null}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Bağlantı"}
                        </span>
                        <div style={S(`display:flex;align-items:center;height:52px;border-radius:12px;border:1px solid ${a(v.tp?.slugBd)};overflow:hidden;min-width:0`)}>
                          <span className={cx("tp-hide-s")} style={S("padding:0 12px 0 16px;height:100%;display:flex;align-items:center;background:var(--kb-notr-acik, #F6F7F4);color:#6A6C6A;font-size:15px;white-space:nowrap")}>
                            {c(v.ted?.domain)}
                            {"/"}
                          </span>
                          <input value={a(v.tp?.d?.slug)} onChange={v.ted?.onSlug} placeholder={"ekonomi"} style={S("flex:1;min-width:0;height:100%;padding:0 12px;border:none;font-size:16px;outline:none")} />
                        </div>
                        <span style={S(`font-size:13px;color:${a(v.tp?.slugC)}`)}>
                          {c(v.tp?.slugMsg)}
                        </span>
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <div style={S("display:flex;justify-content:space-between")}>
                          <span style={S("font-size:14px;font-weight:600")}>
                            {"Açıklama"}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c(v.tp?.descN)}
                          </span>
                        </div>
                        <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.tp?.d?.desc)} onChange={v.ted?.onDesc} rows={"3"} maxLength={"200"} placeholder={"Kategori sayfasının üstünde ve aramada görünür."} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;min-width:0")} />
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Renk"}
                        </span>
                        <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                          {L(v.ted?.colors).map(($c_17, __k17) => (
                            <F key={__k17}>
                              <button onClick={$c_17?.pick} aria-label={"Renk"} style={S(`width:44px;height:44px;border-radius:999px;border:none;background:${a($c_17?.c)};cursor:pointer;box-shadow:0 0 0 2px #fff,0 0 0 4px ${a($c_17?.ring)}`)}></button>
                            </F>
                          ))}
                        </div>
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Menüdeki yeri"}
                        </span>
                        <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.pp?.open} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px solid #C9CCC5;background:#fff;cursor:pointer;text-align:left;min-width:0")}>
                          <span style={S(`width:48px;height:48px;border-radius:999px;background-color:${a(v.pp?.thumbBg)};background-image:url(${a(v.pp?.thumb)});background-size:cover;background-position:center;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                            {ok(v.pp?.isTop) ? (
                              <>
                                <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M4 7h16M4 12h16M4 17h10"}></path>
                                </svg>
                              </>
                            ) : null}
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:16px;font-weight:600;color:#0E0F0C;overflow-wrap:anywhere")}>
                              {c(v.pp?.val)}
                            </span>
                            <span style={S("font-size:13px;line-height:1.4;color:#6A6C6A")}>
                              {c(v.pp?.sub)}
                            </span>
                          </span>
                          <span style={S("height:36px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;display:inline-flex;align-items:center;flex:none")}>
                            {"Değiştir"}
                          </span>
                        </button>
                        <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);min-width:0")}>
                          <span style={S("font-size:12px;font-weight:600;color:#6A6C6A")}>
                            {"Site menüsünde böyle görünür"}
                          </span>
                          <div className={cx("tp-sx")} style={S("display:flex;gap:6px;overflow-x:auto")}>
                            {L(v.pp?.nav).map(($n_18, __k18) => (
                              <F key={__k18}>
                                <span style={S(`flex:none;height:36px;padding:0 14px;border-radius:999px;background:${a($n_18?.bg)};color:${a($n_18?.fg)};font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                                  {c($n_18?.name)}
                                  {ok($n_18?.hasKids) ? (
                                    <>
                                      <svg width={"12"} height={"12"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={"M6 9l6 6 6-6"}></path>
                                      </svg>
                                    </>
                                  ) : null}
                                </span>
                              </F>
                            ))}
                          </div>
                          {ok(v.pp?.hasDrop) ? (
                            <>
                              <div style={S("display:flex;flex-direction:column;gap:2px;padding:8px;border-radius:16px;background:#fff;box-shadow:0 6px 20px rgba(14,15,12,.08);width:fit-content;min-width:200px;max-width:100%")}>
                                <span style={S("font-size:12px;color:#6A6C6A;padding:4px 10px 6px")}>
                                  {c(v.pp?.dropTitle)}
                                </span>
                                {L(v.pp?.drop).map(($n_19, __k19) => (
                                  <F key={__k19}>
                                    <span style={S(`padding:9px 12px;border-radius:10px;background:${a($n_19?.bg)};color:#0E0F0C;font-size:14px;font-weight:${a($n_19?.fw)}`)}>
                                      {c($n_19?.name)}
                                    </span>
                                  </F>
                                ))}
                              </div>
                            </>
                          ) : null}
                          {ok(v.pp?.hidden) ? (
                            <>
                              <span style={S("font-size:13px;color:#6B4E00")}>
                                {"Menüde gizli."}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                        {"\n          "}
                        <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                          {"Görünürlük"}
                        </span>
                        {"\n          "}
                        {L(v.tp?.toggles).map(($t_20, __k20) => (
                          <F key={__k20}>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:12px;padding:12px 14px")}>
                              {"\n              "}
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($t_20?.label)}
                                </span>
                              </span>
                              {"\n              "}
                              <button onClick={$t_20?.fn} role={"switch"} aria-checked={$t_20?.on} aria-label={$t_20?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_20?.track)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                                <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_20?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                              </button>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:14px;border:1px solid #E8EAE5;border-radius:24px;padding:18px 22px;background:#fff")}>
                        {"\n          "}
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:18px;font-weight:700")}>
                            {"Menü sırası"}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c(v.tp?.orderTxt)}
                          </span>
                        </span>
                        {"\n          "}
                        <button onClick={v.tp?.up} aria-label={"Öne al"} title={"Öne al"} style={S(`width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a(v.tp?.upO)};flex:none`)}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M6 15l6-6 6 6"}></path>
                          </svg>
                        </button>
                        {"\n          "}
                        <button onClick={v.tp?.down} aria-label={"Arkaya al"} title={"Arkaya al"} style={S(`width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;opacity:${a(v.tp?.downO)};flex:none`)}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M6 9l6 6 6-6"}></path>
                          </svg>
                        </button>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div className={cx("tp-2")} style={S("display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start")}>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:14px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:18px;font-weight:700")}>
                          {"Kapak görseli"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"1600×600 önerilir."}
                        </span>
                      </div>
                      {"\n        "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px")}>
                        {"\n          "}
                        {L(v.ted?.gallery).map(($g_21, __k21) => (
                          <F key={__k21}>
                            <button onClick={$g_21?.pick} aria-label={"Kapak seç"} style={S(`height:64px;border-radius:14px;border:none;background-image:url(${a($g_21?.src)});background-size:cover;background-position:center;cursor:pointer;box-shadow:0 0 0 2px #fff,0 0 0 4px ${a($g_21?.ring)}`)}></button>
                          </F>
                        ))}
                        {"\n          "}
                        <label style={S("height:64px;border-radius:14px;border:1.5px dashed #A8ACA4;display:grid;place-items:center;font-size:13px;font-weight:600;color:var(--kb-ana, #163300);cursor:pointer")}>
                          {"Yükle"}
                          <input type={"file"} accept={"image/jpeg,image/png,image/webp,image/avif"} onChange={v.tp?.onFile} style={S("display:none")} />
                        </label>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:14px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff;min-width:0")}>
                      {"\n        "}
                      <span style={S("font-size:18px;font-weight:700")}>
                        {"Arama görünümü (SEO)"}
                      </span>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <div style={S("display:flex;justify-content:space-between")}>
                          <span style={S("font-size:14px;font-weight:600")}>
                            {"Başlık"}
                          </span>
                          <span style={S(`font-size:13px;color:${a(v.tp?.seoTC)}`)}>
                            {c(v.tp?.seoTN)}
                          </span>
                        </div>
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.tp?.d?.seoTitle)} onChange={v.ted?.onSeoTitle} placeholder={v.ted?.seoPh} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;outline:none;min-width:0")} />
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <div style={S("display:flex;justify-content:space-between")}>
                          <span style={S("font-size:14px;font-weight:600")}>
                            {"Açıklama"}
                          </span>
                          <span style={S(`font-size:13px;color:${a(v.tp?.seoDC)}`)}>
                            {c(v.tp?.seoDN)}
                          </span>
                        </div>
                        <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.tp?.d?.seoDesc)} onChange={v.ted?.onSeoDesc} rows={"2"} placeholder={"Boş bırakırsan kategori açıklaması kullanılır."} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;min-width:0")} />
                      </div>
                      {"\n        "}
                      <div style={S("padding:16px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;gap:3px;min-width:0")}>
                        <span style={S("font-size:12px;color:#454745;overflow-wrap:anywhere")}>
                          {c(v.tp?.url)}
                        </span>
                        <span style={S("font-size:17px;color:#1a0dab;line-height:1.3;overflow-wrap:anywhere")}>
                          {c(v.ted?.seoT)}
                        </span>
                        <span style={S("font-size:13px;line-height:1.45;color:#454745;overflow-wrap:anywhere")}>
                          {c(v.ted?.seoD)}
                        </span>
                      </div>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div style={S("display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:22px;border-radius:24px;background:#FBE6E7")}>
                    {"\n      "}
                    <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:4px")}>
                      <span style={S("font-size:18px;font-weight:700;color:#A11F26")}>
                        {"Kategoriyi sil"}
                      </span>
                      <span style={S("font-size:14px;line-height:1.5;color:#5E1217")}>
                        {c(v.tp?.delNote)}
                      </span>
                    </div>
                    {"\n      "}
                    <button onClick={v.tp?.del} style={S("height:48px;padding:0 22px;border-radius:999px;border:none;background:#A11F26;color:#fff;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                      {"Kategoriyi sil"}
                    </button>
                    {"\n    "}
                  </div>
                  {"\n  "}
                </div>
                {"\n  "}
                {ok(v.tp?.dirty) ? (
                  <>
                    {"\n    "}
                    <div className={cx("tp-bar")} style={S("position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 22px;border-radius:999px;background:var(--kb-ana, #163300);color:#fff;box-shadow:0 16px 48px rgba(14,15,12,.3);max-width:calc(100vw - 24px);animation:pageIn .3s ease both")}>
                      {"\n      "}
                      <span className={cx("tp-hide-s")} style={S("font-size:14px;font-weight:600;white-space:nowrap")}>
                        {"Kaydedilmemiş değişiklikler"}
                      </span>
                      {"\n      "}
                      <button onClick={v.tp?.reset} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Vazgeç"}
                      </button>
                      {"\n      "}
                      <button onClick={v.ted?.save} style={S("height:44px;padding:0 22px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap")}>
                        {"Kaydet"}
                      </button>
                      {"\n    "}
                    </div>
                    {"\n  "}
                  </>
                ) : null}
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.pp?.pkOpen) ? (
              <>
                {"\n    "}
                <div onClick={v.pp?.close} style={S("position:fixed;inset:0;z-index:72;background:rgba(14,15,12,.5);display:grid;place-items:center;padding:16px;animation:tedFade .2s ease both")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.pp?.stop} role={"dialog"} aria-label={"Menüdeki yeri"} style={S("width:100%;max-width:520px;max-height:min(680px,calc(100dvh - 32px));background:#fff;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(14,15,12,.3)")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px;padding:20px 20px 12px 24px;flex:none")}>
                      <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1")}>
                        {"Menüdeki yeri"}
                      </span>
                      <button onClick={v.pp?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("padding:0 20px 12px;flex:none")}>
                      <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                          <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                        </svg>
                        <input value={a(v.pp?.q)} onChange={v.pp?.onQ} placeholder={"Kategori ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                      </label>
                    </div>
                    {"\n        "}
                    {ok(v.pp?.locked) ? (
                      <>
                        <div style={S("margin:0 20px 10px;padding:14px 16px;border-radius:16px;background:#FFF1D1;color:#4A3600;font-size:14px;line-height:1.45;flex:none")}>
                          {c(v.pp?.lockMsg)}
                        </div>
                      </>
                    ) : null}
                    {"\n        "}
                    <div style={S("flex:1;min-height:0;overflow-y:auto;padding:0 12px 16px;display:flex;flex-direction:column;gap:2px")}>
                      {"\n          "}
                      {L(v.pp?.rows).map(($r_22, __k22) => (
                        <F key={__k22}>
                          {"\n            "}
                          <button className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_22?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:10px 12px;border:none;border-radius:16px;background:${a($r_22?.bg)};cursor:${a($r_22?.cur)};text-align:left;opacity:${a($r_22?.op)};min-width:0;flex:none`)}>
                            {"\n              "}
                            <span style={S(`width:48px;height:48px;border-radius:14px;background-color:${a($r_22?.color)};background-image:url(${a($r_22?.cover)});background-size:cover;background-position:center;flex:none`)}></span>
                            {"\n              "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:16px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_22?.name)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_22?.sub)}
                              </span>
                            </span>
                            {"\n              "}
                            <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($r_22?.ring)};background:${a($r_22?.dot)};box-shadow:inset 0 0 0 4px #fff;flex:none`)}></span>
                            {"\n            "}
                          </button>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.pp?.noRows) ? (
                        <>
                          <span style={S("padding:24px 12px;font-size:14px;color:#6A6C6A;text-align:center")}>
                            {"Aramana uyan kategori yok."}
                          </span>
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.ted?.open) ? (
              <>
                {"\n    "}
                <div className={cx("tw-root")} data-flow={"1"} style={S("position:fixed;inset:0;z-index:60;background:#fff;display:flex;flex-direction:column;animation:tedFade .25s ease both;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
                  {"\n      "}
                  <div data-step={v.wz?.stp?.key} style={S("flex:1;min-height:0;overflow:auto")}>
                    {"\n"}
                    <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                      {"\n    "}
                      <div style={S("display:flex;align-items:center;gap:12px;min-width:200px")}>
                        {"\n      "}
                        <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.ted?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                            <path d={"M6 6l12 12M18 6 6 18"}></path>
                          </svg>
                        </button>
                        {"\n      "}
                        <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                          {"Yeni kategori"}
                        </span>
                        {"\n    "}
                      </div>
                      {"\n    "}
                      <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.wz?.stp?.total} aria-valuenow={v.wz?.stp?.now} aria-valuetext={v.wz?.stp?.text} style={S(`width:min(${a(v.wz?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                        {"\n      "}
                        <div style={S("position:relative;height:6px")}>
                          <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.wz?.stp?.pw)};border-radius:999px;background:var(--kb-ana, #163300);transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                          <span style={S(`position:absolute;left:${a(v.wz?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                        </div>
                        {"\n      "}
                        <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                          <div style={S(`display:flex;justify-content:space-between;width:${a(v.wz?.stp?.sw)};transform:${a(v.wz?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                            {L(v.wz?.stp?.dots).map(($dt_23, __k23) => (
                              <F key={__k23}>
                                <span className={cx("fl-lab")} data-on={$dt_23?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_23?.lw)};color:${a($dt_23?.lc)};opacity:${a($dt_23?.op)};pointer-events:${a($dt_23?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                                  {c($dt_23?.label)}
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
                    {"\n\n        "}
                    <div className={cx("tw-body")} style={S("width:100%;max-width:620px;margin:0 auto;padding:36px 24px 64px;box-sizing:border-box;display:flex;flex-direction:column;gap:28px")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px")}>
                        {"\n            "}
                        <img src={v.wz?.icon} alt={""} style={S("width:148px;height:148px;object-fit:contain;animation:twFloat 5s ease-in-out infinite")} />
                        {"\n            "}
                        <h1 className={cx("tw-h1")} style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:60px;line-height:.92;font-weight:400;text-wrap:balance")}>
                          {c(v.wz?.title)}
                        </h1>
                        {"\n            \n          "}
                      </div>
                      {"\n          "}
                      {ok(v.wz?.s1) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:22px;animation:pageIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Kategori adı"}
                              </span>
                              <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.ted?.d?.name)} onChange={v.ted?.onName} maxLength={"40"} placeholder={"Ör. Sağlık"} style={S(`height:60px;padding:0 18px;border-radius:14px;border:1px solid ${a(v.wz?.nameBd)};font-size:18px;outline:none;min-width:0`)} />
                              {ok(v.wz?.nameErr) ? (
                                <>
                                  <span style={S("font-size:13px;color:#CB272F")}>
                                    {c(v.wz?.nameMsg)}
                                  </span>
                                </>
                              ) : null}
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Bağlantı"}
                              </span>
                              <div style={S(`display:flex;align-items:center;height:60px;border-radius:14px;border:1px solid ${a(v.wz?.slugBd)};overflow:hidden;min-width:0`)}>
                                <span className={cx("tp-hide-s")} style={S("padding:0 12px 0 18px;height:100%;display:flex;align-items:center;background:var(--kb-notr-acik, #F6F7F4);color:#6A6C6A;font-size:16px;white-space:nowrap")}>
                                  {c(v.ted?.domain)}
                                  {"/"}
                                </span>
                                <input value={a(v.ted?.d?.slug)} onChange={v.ted?.onSlug} placeholder={"saglik"} style={S("flex:1;min-width:0;height:100%;padding:0 14px;border:none;font-size:17px;outline:none")} />
                              </div>
                              <span style={S(`font-size:13px;color:${a(v.wz?.slugC)}`)}>
                                {c(v.wz?.slugMsg)}
                              </span>
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <div style={S("display:flex;justify-content:space-between")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {"Açıklama "}
                                  <span style={S("font-weight:400;color:#6A6C6A")}>
                                    {"· isteğe bağlı"}
                                  </span>
                                </span>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c(v.wz?.descN)}
                                </span>
                              </div>
                              <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.ted?.d?.desc)} onChange={v.ted?.onDesc} rows={"3"} maxLength={"200"} placeholder={"Kategori sayfasının üstünde ve aramada görünür."} style={S("padding:16px 18px;border-radius:14px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical;min-width:0")} />
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.wz?.s2) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:24px;animation:pageIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("border-radius:24px;overflow:hidden;background:var(--kb-notr-acik, #F6F7F4)")}>
                              <div data-kb-yukleniyor={v.ted?.yukleniyor ? "1" : undefined} style={S(`height:170px;background:${a(v.ted?.d?.color)};background-image:url(${a(v.ted?.d?.cover)});background-size:cover;background-position:center`)}></div>
                              <div style={S("padding:18px 20px 20px;display:flex;flex-direction:column;gap:4px")}>
                                <span style={S("font-size:20px;font-weight:700;letter-spacing:-0.014em")}>
                                  {c(v.wz?.nameShow)}
                                </span>
                                <span style={S("font-size:14px;color:#454745")}>
                                  {"Kategoriler listesinde böyle görünür"}
                                </span>
                              </div>
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:12px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Renk"}
                              </span>
                              <div style={S("display:flex;gap:12px;flex-wrap:wrap")}>
                                {L(v.ted?.colors).map(($c_24, __k24) => (
                                  <F key={__k24}>
                                    <button onClick={$c_24?.pick} aria-label={"Renk"} style={S(`width:52px;height:52px;border-radius:999px;border:none;background:${a($c_24?.c)};cursor:pointer;box-shadow:0 0 0 2px #fff,0 0 0 4px ${a($c_24?.ring)}`)}></button>
                                  </F>
                                ))}
                              </div>
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:12px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Kapak görseli"}
                              </span>
                              <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px")}>
                                {L(v.ted?.gallery).map(($g_25, __k25) => (
                                  <F key={__k25}>
                                    <button onClick={$g_25?.pick} aria-label={"Kapak seç"} style={S(`height:72px;border-radius:16px;border:none;background-color:var(--kb-notr, #EDF0EA);background-image:url(${a($g_25?.src)});background-size:cover;background-position:center;cursor:pointer;box-shadow:0 0 0 2px #fff,0 0 0 4px ${a($g_25?.ring)}`)}></button>
                                  </F>
                                ))}
                                <label style={S("height:72px;border-radius:16px;border:1.5px dashed #A8ACA4;display:grid;place-items:center;font-size:14px;font-weight:600;color:var(--kb-ana, #163300);cursor:pointer")}>
                                  {"Yükle"}
                                  <input type={"file"} accept={"image/jpeg,image/png,image/webp,image/avif"} onChange={v.wz?.onFile} style={S("display:none")} />
                                </label>
                              </div>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {"1600×600 · en fazla 5 MB"}
                              </span>
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.wz?.s3) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:22px;animation:pageIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Menüdeki yeri"}
                              </span>
                              <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.pp?.open} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px solid #C9CCC5;background:#fff;cursor:pointer;text-align:left;min-width:0")}>
                                <span style={S(`width:48px;height:48px;border-radius:999px;background-color:${a(v.pp?.thumbBg)};background-image:url(${a(v.pp?.thumb)});background-size:cover;background-position:center;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                                  {ok(v.pp?.isTop) ? (
                                    <>
                                      <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={"M4 7h16M4 12h16M4 17h10"}></path>
                                      </svg>
                                    </>
                                  ) : null}
                                </span>
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:16px;font-weight:600;color:#0E0F0C;overflow-wrap:anywhere")}>
                                    {c(v.pp?.val)}
                                  </span>
                                  <span style={S("font-size:13px;line-height:1.4;color:#6A6C6A")}>
                                    {c(v.pp?.sub)}
                                  </span>
                                </span>
                                <span style={S("height:36px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;display:inline-flex;align-items:center;flex:none")}>
                                  {"Değiştir"}
                                </span>
                              </button>
                              <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);min-width:0")}>
                                <span style={S("font-size:12px;font-weight:600;color:#6A6C6A")}>
                                  {"Site menüsünde böyle görünür"}
                                </span>
                                <div className={cx("tp-sx")} style={S("display:flex;gap:6px;overflow-x:auto")}>
                                  {L(v.pp?.nav).map(($n_26, __k26) => (
                                    <F key={__k26}>
                                      <span style={S(`flex:none;height:36px;padding:0 14px;border-radius:999px;background:${a($n_26?.bg)};color:${a($n_26?.fg)};font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                                        {c($n_26?.name)}
                                        {ok($n_26?.hasKids) ? (
                                          <>
                                            <svg width={"12"} height={"12"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                              <path d={"M6 9l6 6 6-6"}></path>
                                            </svg>
                                          </>
                                        ) : null}
                                      </span>
                                    </F>
                                  ))}
                                </div>
                                {ok(v.pp?.hasDrop) ? (
                                  <>
                                    <div style={S("display:flex;flex-direction:column;gap:2px;padding:8px;border-radius:16px;background:#fff;box-shadow:0 6px 20px rgba(14,15,12,.08);width:fit-content;min-width:200px;max-width:100%")}>
                                      <span style={S("font-size:12px;color:#6A6C6A;padding:4px 10px 6px")}>
                                        {c(v.pp?.dropTitle)}
                                      </span>
                                      {L(v.pp?.drop).map(($n_27, __k27) => (
                                        <F key={__k27}>
                                          <span style={S(`padding:9px 12px;border-radius:10px;background:${a($n_27?.bg)};color:#0E0F0C;font-size:14px;font-weight:${a($n_27?.fw)}`)}>
                                            {c($n_27?.name)}
                                          </span>
                                        </F>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                                {ok(v.pp?.hidden) ? (
                                  <>
                                    <span style={S("font-size:13px;color:#6B4E00")}>
                                      {"Menüde gizli."}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);padding:8px")}>
                              {"\n                "}
                              {L(v.wz?.toggles).map(($t_28, __k28) => (
                                <F key={__k28}>
                                  {"\n                  "}
                                  <div style={S("display:flex;align-items:center;gap:14px;padding:14px 16px")}>
                                    {"\n                    "}
                                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:16px;font-weight:600")}>
                                        {c($t_28?.label)}
                                      </span>
                                    </span>
                                    {"\n                    "}
                                    <button onClick={$t_28?.fn} role={"switch"} aria-checked={$t_28?.on} aria-label={$t_28?.label} style={S(`width:48px;height:28px;border-radius:999px;border:none;background:${a($t_28?.track)};padding:3px;transition:background .25s;flex:none;cursor:pointer`)}>
                                      <span style={S(`display:block;width:22px;height:22px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_28?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                                    </button>
                                    {"\n                  "}
                                  </div>
                                  {"\n                "}
                                </F>
                              ))}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.wz?.s4) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:22px;animation:pageIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("border-radius:24px;overflow:hidden;background:var(--kb-notr-acik, #F6F7F4)")}>
                              <div data-kb-yukleniyor={v.ted?.yukleniyor ? "1" : undefined} style={S(`height:120px;background:${a(v.ted?.d?.color)};background-image:url(${a(v.ted?.d?.cover)});background-size:cover;background-position:center`)}></div>
                              {"\n                "}
                              <div style={S("display:flex;flex-direction:column;padding:8px")}>
                                {"\n                  "}
                                {L(v.wz?.sum).map(($r_29, __k29) => (
                                  <F key={__k29}>
                                    <div style={S("display:flex;align-items:center;gap:14px;padding:12px 14px")}>
                                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                        <span style={S("font-size:13px;color:#6A6C6A")}>
                                          {c($r_29?.k)}
                                        </span>
                                        <span style={S("font-size:16px;font-weight:600;overflow-wrap:anywhere")}>
                                          {c($r_29?.v)}
                                        </span>
                                      </span>
                                      <button onClick={$r_29?.edit} style={S("height:36px;padding:0 16px;border-radius:999px;border:none;background:#fff;color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;flex:none")}>
                                        {"Değiştir"}
                                      </button>
                                    </div>
                                  </F>
                                ))}
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:14px")}>
                              {"\n                "}
                              <span style={S("font-size:18px;font-weight:700")}>
                                {"Arama görünümü "}
                                <span style={S("font-size:14px;font-weight:400;color:#6A6C6A")}>
                                  {"· isteğe bağlı"}
                                </span>
                              </span>
                              {"\n                "}
                              <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                <div style={S("display:flex;justify-content:space-between")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {"Başlık"}
                                  </span>
                                  <span style={S(`font-size:13px;color:${a(v.wz?.seoTC)}`)}>
                                    {c(v.wz?.seoTN)}
                                  </span>
                                </div>
                                <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.ted?.d?.seoTitle)} onChange={v.ted?.onSeoTitle} placeholder={v.ted?.seoPh} style={S("height:56px;padding:0 18px;border-radius:14px;border:1px solid #C9CCC5;font-size:16px;outline:none;min-width:0")} />
                              </div>
                              {"\n                "}
                              <div style={S("display:flex;flex-direction:column;gap:8px")}>
                                <div style={S("display:flex;justify-content:space-between")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {"Açıklama"}
                                  </span>
                                  <span style={S(`font-size:13px;color:${a(v.wz?.seoDC)}`)}>
                                    {c(v.wz?.seoDN)}
                                  </span>
                                </div>
                                <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.ted?.d?.seoDesc)} onChange={v.ted?.onSeoDesc} rows={"2"} placeholder={"Boş bırakırsan kategori açıklaması kullanılır."} style={S("padding:16px 18px;border-radius:14px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical;min-width:0")} />
                              </div>
                              {"\n                "}
                              <div style={S("padding:16px;border-radius:16px;border:1px solid #E8EAE5;display:flex;flex-direction:column;gap:3px;min-width:0")}>
                                <span style={S("font-size:12px;color:#454745;overflow-wrap:anywhere")}>
                                  {c(v.wz?.url)}
                                </span>
                                <span style={S("font-size:17px;color:#1a0dab;line-height:1.3;overflow-wrap:anywhere")}>
                                  {c(v.ted?.seoT)}
                                </span>
                                <span style={S("font-size:13px;line-height:1.45;color:#454745;overflow-wrap:anywhere")}>
                                  {c(v.ted?.seoD)}
                                </span>
                              </div>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE;flex:none")}>
                    {"\n        "}
                    <div style={S("width:100%;max-width:620px;display:flex;gap:10px")}>
                      {"\n          "}
                      {ok(v.wz?.canBack) ? (
                        <>
                          <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.wz?.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                            {"Geri"}
                          </button>
                        </>
                      ) : null}
                      {"\n          "}
                      <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"), H("active", "transform:scale(.98)"))} onClick={v.wz?.next} style={S("flex:1;height:56px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer;transition:background .2s")}>
                        {c(v.wz?.nextLabel)}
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
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.sources) ? (
          <>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
              {"\n    "}
              {L(v.sources).map(($s_30, __k30) => (
                <F key={__k30}>
                  {"\n      "}
                  <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$s_30?.open} style={S("display:flex;align-items:center;gap:16px;padding:16px;border-radius:16px;flex-wrap:wrap;cursor:pointer")}>
                    {"\n        "}
                    <span style={S(`width:48px;height:48px;border-radius:14px;background:${a($s_30?.tile)};color:var(--kb-ana, #163300);display:grid;place-items:center;font-weight:800;flex:none;overflow:hidden`)}>
                      {ok($s_30?.hasLogo) ? (
                        <>
                          <img src={$s_30?.logo} alt={""} style={S("width:32px;height:32px;object-fit:contain")} />
                        </>
                      ) : null}
                      {ok($s_30?.noLogo) ? (
                        <>
                          {c($s_30?.l)}
                        </>
                      ) : null}
                    </span>
                    {"\n        "}
                    <div style={S("flex:1;min-width:180px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:600")}>
                        {c($s_30?.name)}
                      </span>
                      <span style={S("font-size:14px;color:#454745")}>
                        {c($s_30?.kind)}
                        {" · Son çekim "}
                        {c($s_30?.last)}
                        {" · "}
                        {c($s_30?.count)}
                        {" haber · İmza: "}
                        {c($s_30?.agencyShort)}
                      </span>
                    </div>
                    {"\n        "}
                    <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a($s_30?.sBg)};color:${a($s_30?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px`)}>
                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a($s_30?.dot)}`)}></span>
                      {c($s_30?.status)}
                    </span>
                    {"\n        "}
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                      <path d={"M9 6l6 6-6 6"}></path>
                    </svg>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$s_30?.del} aria-label={"Sil"} title={"Sil"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer")}>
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
        {ok(v.v?.comments) ? (
          <>
            {"\n  "}
            {ok(v.cmList) ? (
              <>
                {"\n  "}
                <div style={S("display:flex;gap:8px;flex-wrap:wrap;align-items:center")}>
                  {"\n    "}
                  {L(v.cm?.filters).map(($f_31, __k31) => (
                    <F key={__k31}>
                      {"\n      "}
                      <button onClick={$f_31?.pick} style={S(`display:inline-flex;gap:6px;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_31?.bg)};color:${a($f_31?.fg)};font-size:14px;font-weight:600;cursor:pointer;align-items:center;transition:all .2s`)}>
                        {c($f_31?.label)}
                        <span style={S("opacity:.7")}>
                          {c($f_31?.count)}
                        </span>
                      </button>
                      {"\n    "}
                    </F>
                  ))}
                  {"\n    "}
                  <div style={S("flex:1")}></div>
                  {"\n    "}
                  {ok(v.cm?.canSettings) ? (
                    <>
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.cm?.settings} aria-label={"Yorum ayarları"} title={"Yorum ayarları ve güvenliği"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none;order:9")}>
                        <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3h.1a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.700 1.700 0 0 0-.3 1.800v.1a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"}></path>
                        </svg>
                      </button>
                    </>
                  ) : null}
                  {"\n    "}
                  {ok(v.cm?.hasSel) ? (
                    <>
                      {"\n      "}
                      <div style={S("display:flex;gap:8px;align-items:center;animation:pageIn .25s ease both")}>
                        {"\n        "}
                        <span style={S("font-size:14px;font-weight:600;color:#454745")}>
                          {c(v.cm?.selCount)}
                          {" seçili"}
                        </span>
                        {"\n        "}
                        <button onClick={v.cm?.bulkApprove} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                          {"Onayla"}
                        </button>
                        {"\n        "}
                        <button onClick={v.cm?.bulkDelete} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:14px;font-weight:600;cursor:pointer")}>
                          {"Sil"}
                        </button>
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </>
                  ) : null}
                  {"\n  "}
                </div>
                {"\n  "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow:hidden")}>
                  {"\n    "}
                  {L(v.cm?.rows).map(($c_32, __k32) => (
                    <F key={__k32}>
                      {"\n      "}
                      <div className={cx("m-wrap", H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S(`display:flex;gap:14px;padding:18px 20px;border-bottom:1px solid #F0F1EE;background:${a($c_32?.rowBg)};transition:background .15s`)}>
                        {"\n        "}
                        <button onClick={$c_32?.toggleSel} role={"checkbox"} aria-checked={!!$c_32?.ck} aria-label={"Seç: " + String($c_32?.name ?? "")} style={S(`width:24px;height:24px;border-radius:8px;border:2px solid ${a($c_32?.boxBorder)};background:${a($c_32?.boxBg)};display:grid;place-items:center;cursor:pointer;flex:none;margin-top:8px;padding:0`)}>
                          <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#9FE870"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($c_32?.ck)}`)}>
                            <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                          </svg>
                        </button>
                        {"\n        "}
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($c_32?.color)};display:grid;place-items:center;font-weight:700;font-size:14px;color:var(--kb-ana, #163300);flex:none`)}>
                          {c($c_32?.initials)}
                        </span>
                        {"\n        "}
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          {"\n          "}
                          <div style={S("display:flex;gap:8px;align-items:center;flex-wrap:wrap")}>
                            {"\n            "}
                            <button onClick={$c_32?.openUser} style={S("border:none;background:none;padding:0;font-size:15px;font-weight:600;cursor:pointer;color:#0E0F0C")}>
                              {c($c_32?.name)}
                            </button>
                            {"\n            "}
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c($c_32?.time)}
                              {" önce · ♥ "}
                              {c($c_32?.likes)}
                            </span>
                            {"\n            "}
                            <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($c_32?.sBg)};color:${a($c_32?.sFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                              {c($c_32?.status)}
                            </span>
                            {"\n          "}
                          </div>
                          {"\n          "}
                          <div onClick={$c_32?.view} style={S("cursor:pointer;font-size:15px;line-height:1.5")}>
                            {c($c_32?.text)}
                          </div>
                          {"\n          "}
                          <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={$c_32?.openNews} style={S("align-self:flex-start;display:inline-flex;align-items:center;gap:6px;max-width:100%;height:30px;padding:0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                            {"\n            "}
                            <svg style={S("flex:none")} width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M5 4h11v16H6a1 1 0 0 1-1-1zM16 8h3v11a1 1 0 0 1-1 1h-2"}></path>
                            </svg>
                            <span style={S("white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($c_32?.newsTitle)}
                            </span>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </div>
                        {"\n        "}
                        <div style={S("display:flex;gap:4px;align-items:flex-start")}>
                          {"\n          "}
                          {ok($c_32?.canApprove) ? (
                            <>
                              <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={$c_32?.approve} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                                {"Onayla"}
                              </button>
                            </>
                          ) : null}
                          {"\n          "}
                          {ok($c_32?.canSpam) ? (
                            <>
                              <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={$c_32?.spam} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                                {"Spam"}
                              </button>
                            </>
                          ) : null}
                          {"\n          "}
                          {ok($c_32?.canDel) ? (
                            <>
                              <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$c_32?.del} aria-label={"Sil"} title={"Sil"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                                </svg>
                              </button>
                            </>
                          ) : null}
                          {"\n        "}
                        </div>
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </F>
                  ))}
                  {"\n    "}
                  {ok(v.cm?.empty) ? (
                    <>
                      <Dc ad="BosDurum" simge={v.cm?.bos?.simge} baslik={v.cm?.bos?.baslik} />
                    </>
                  ) : null}
                  {"\n  "}
                </section>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.cd?.open) ? (
              <>
                {"\n  "}
                <div style={S("display:flex;flex-direction:column;gap:20px;width:100%;max-width:1080px;animation:pageIn .3s ease both")}>
                  {"\n    "}
                  <div style={S("display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:24px;border-radius:28px;background:var(--kb-notr-acik, #F6F7F4)")}>
                    {"\n      "}
                    <span style={S(`width:64px;height:64px;border-radius:999px;background:${a(v.cd?.color)};display:grid;place-items:center;font-size:22px;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                      {c(v.cd?.initials)}
                    </span>
                    {"\n      "}
                    <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px")}>
                      <span className={cx("cd-h1")} style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1;overflow-wrap:anywhere")}>
                        {c(v.cd?.name)}
                      </span>
                      <span style={S("font-size:15px;color:#454745;overflow-wrap:anywhere")}>
                        {c(v.cd?.meta)}
                      </span>
                    </div>
                    {"\n      "}
                    <span style={S(`height:32px;padding:0 14px;border-radius:999px;background:${a(v.cd?.sBg)};color:${a(v.cd?.sFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:8px;white-space:nowrap`)}>
                      <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.cd?.sFg)}`)}></span>
                      {c(v.cd?.status)}
                    </span>
                    {"\n    "}
                  </div>
                  {"\n    "}
                  <div className={cx("tp-sx")} style={S("display:flex;gap:4px;overflow-x:auto;padding:2px 0")}>
                    {"\n      "}
                    {L(v.cd?.acts).map(($a_33, __k33) => (
                      <F key={__k33}>
                        <button className={cx(H("active", "transform:scale(.96)"))} onClick={$a_33?.fn} style={S("flex:none;width:92px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 4px;border:none;background:transparent;cursor:pointer")}>
                          <span style={S(`width:56px;height:56px;border-radius:999px;background:${a($a_33?.bg)};color:${a($a_33?.fg)};display:grid;place-items:center`)}>
                            <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$a_33?.icon}></path>
                            </svg>
                          </span>
                          <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;text-align:center;line-height:1.25")}>
                            {c($a_33?.label)}
                          </span>
                        </button>
                      </F>
                    ))}
                    {"\n    "}
                  </div>
                  {"\n    "}
                  {ok(v.cd?.hasFlag) ? (
                    <>
                      <div style={S(`display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:18px 20px;border-radius:20px;background:${a(v.cd?.flagBg)};color:${a(v.cd?.flagFg)}`)}>
                        <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"}></path>
                        </svg>
                        <span style={S("flex:1;min-width:200px;font-size:15px;line-height:1.45;font-weight:600")}>
                          {c(v.cd?.flagTxt)}
                        </span>
                        {ok(v.cd?.hasComplaint) ? (
                          <>
                            <button onClick={v.cd?.openComplaint} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#fff;color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {"Şikâyeti aç"}
                            </button>
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  {"\n    "}
                  <div className={cx("tp-2")} style={S("display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start")}>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:16px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff")}>
                        {"\n          "}
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                          <span style={S("flex:1;font-size:18px;font-weight:700")}>
                            {"Yorum"}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c(v.cd?.time)}
                            {" önce · ♥ "}
                            {c(v.cd?.likes)}
                          </span>
                        </div>
                        {"\n          "}
                        <span style={S("font-size:20px;line-height:1.55;color:#0E0F0C;overflow-wrap:anywhere;white-space:pre-wrap")}>
                          {c(v.cd?.text)}
                        </span>
                        {"\n          "}
                        <button className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.cd?.openNews} style={S("display:flex;align-items:center;gap:14px;padding:12px;border:none;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer;text-align:left;min-width:0")}>
                          <span style={S("width:48px;height:48px;border-radius:14px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                            <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M5 4h11v16H6a1 1 0 0 1-1-1zM16 8h3v11a1 1 0 0 1-1 1h-2"}></path>
                            </svg>
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c(v.cd?.newsMeta)}
                            </span>
                            <span style={S("font-size:15px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c(v.cd?.newsTitle)}
                            </span>
                          </span>
                          <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                        </button>
                        {"\n          "}
                        {L(v.cd?.replies).map(($r_34, __k34) => (
                          <F key={__k34}>
                            <div style={S("display:flex;gap:12px;padding:14px 16px;border-radius:18px;background:var(--kb-yumusak, #E2F6D5)")}>
                              <span style={S("width:36px;height:36px;border-radius:999px;background:var(--kb-ana, #163300);color:var(--kb-vurgu, #9FE870);display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                                {c($r_34?.l)}
                              </span>
                              <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                                <span style={S("font-size:13px;font-weight:700;color:var(--kb-ana, #163300)")}>
                                  {c($r_34?.by)}
                                  {" "}
                                  <span style={S("font-weight:400;color:#454745")}>
                                    {"· "}
                                    {c($r_34?.time)}
                                  </span>
                                </span>
                                <span style={S("font-size:15px;line-height:1.5;overflow-wrap:anywhere;white-space:pre-wrap")}>
                                  {c($r_34?.text)}
                                </span>
                              </div>
                              <button onClick={$r_34?.del} aria-label={"Yanıtı sil"} style={S("width:32px;height:32px;border-radius:999px;border:none;background:#fff;color:#454745;cursor:pointer;flex:none;font-size:15px")}>
                                {"×"}
                              </button>
                            </div>
                          </F>
                        ))}
                        {"\n          "}
                        <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;border:1px solid #E8EAE5")}>
                          <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Editör yanıtı"}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c(v.cd?.replyN)}
                            </span>
                          </div>
                          <textarea id={"cd-reply"} value={a(v.cd?.reply)} onChange={v.cd?.onReply} rows={"3"} maxLength={"500"} placeholder={v.cd?.replyPh} style={S("border:none;outline:none;resize:vertical;font-size:15px;line-height:1.5;font-family:inherit;min-width:0")} />
                          <div style={S("display:flex;justify-content:flex-end")}>
                            <button onClick={v.cd?.sendReply} style={S("height:44px;padding:0 20px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {"Yanıtı yayınla"}
                            </button>
                          </div>
                        </div>
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                        {"\n          "}
                        <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:4px;margin:10px 10px 6px;width:fit-content;max-width:calc(100% - 20px)")}>
                          {L(v.cd?.tabs).map(($o_35, __k35) => (
                            <F key={__k35}>
                              <button onClick={$o_35?.pick} style={S(`height:38px;padding:0 16px;white-space:nowrap;border-radius:999px;border:none;background:${a($o_35?.bg)};color:${a($o_35?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                                {c($o_35?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                        {"\n          "}
                        {L(v.cd?.others).map(($o_36, __k36) => (
                          <F key={__k36}>
                            {"\n            "}
                            <button className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$o_36?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:10px 14px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left;min-width:0")}>
                              {"\n              "}
                              <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($o_36?.color)};color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:14px;font-weight:800;flex:none`)}>
                                {c($o_36?.l)}
                              </span>
                              {"\n              "}
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($o_36?.text)}
                                </span>
                                <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($o_36?.line)}
                                </span>
                              </span>
                              {"\n              "}
                              <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($o_36?.sBg)};color:${a($o_36?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap;flex:none`)}>
                                {c($o_36?.status)}
                              </span>
                              {"\n            "}
                            </button>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n          "}
                        {ok(v.cd?.noOthers) ? (
                          <>
                            <span style={S("padding:12px 14px 16px;font-size:14px;color:#6A6C6A")}>
                              {c(v.cd?.noOthersTxt)}
                            </span>
                          </>
                        ) : null}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                        {"\n          "}
                        <div style={S("display:flex;align-items:center;gap:10px;padding:14px 14px 8px")}>
                          <span style={S("flex:1;font-size:18px;font-weight:700")}>
                            {"Yazan okur"}
                          </span>
                          <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.cd?.openUser} style={S("height:36px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                            {"Profili aç"}
                          </button>
                        </div>
                        {"\n          "}
                        <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:0 8px 8px")}>
                          {L(v.cd?.ustats).map(($k_37, __k37) => (
                            <F key={__k37}>
                              <div style={S(`padding:14px 12px;border-radius:16px;background:${a($k_37?.bg)};display:flex;flex-direction:column;gap:2px;min-width:0`)}>
                                <span style={S("font-size:22px;font-weight:800;letter-spacing:-0.02em")}>
                                  {c($k_37?.v)}
                                </span>
                                <span style={S("font-size:12px;color:#454745")}>
                                  {c($k_37?.k)}
                                </span>
                              </div>
                            </F>
                          ))}
                        </div>
                        {"\n          "}
                        {L(v.cd?.urows).map(($r_38, __k38) => (
                          <F key={__k38}>
                            <div style={S("display:flex;justify-content:space-between;gap:14px;padding:10px 14px;font-size:14px")}>
                              <span style={S("color:#6A6C6A;white-space:nowrap")}>
                                {c($r_38?.k)}
                              </span>
                              <span style={S(`font-weight:600;text-align:right;overflow-wrap:anywhere;color:${a($r_38?.c)}`)}>
                                {c($r_38?.v)}
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;border:1px solid #E8EAE5;border-radius:24px;padding:8px;background:#fff")}>
                        {"\n          "}
                        <span style={S("font-size:18px;font-weight:700;padding:14px 14px 8px")}>
                          {"Yorum kaydı"}
                        </span>
                        {"\n          "}
                        {L(v.cd?.rows).map(($r_39, __k39) => (
                          <F key={__k39}>
                            <div style={S("display:flex;justify-content:space-between;gap:14px;padding:10px 14px;font-size:14px")}>
                              <span style={S("color:#6A6C6A;white-space:nowrap")}>
                                {c($r_39?.k)}
                              </span>
                              <span style={S(`font-weight:600;text-align:right;overflow-wrap:anywhere;color:${a($r_39?.c)}`)}>
                                {c($r_39?.v)}
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:12px;border:1px solid #E8EAE5;border-radius:24px;padding:22px;background:#fff")}>
                        {"\n          "}
                        <div style={S("display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:18px;font-weight:700")}>
                            {"Ekip notu"}
                          </span>
                        </div>
                        {"\n          "}
                        <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.cd?.note)} onChange={v.cd?.onNote} rows={"3"} maxLength={"300"} placeholder={"Kısa not (yalnız ekip görür)"} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit;min-width:0")} />
                        {"\n          "}
                        {ok(v.cd?.noteDirty) ? (
                          <>
                            <button onClick={v.cd?.saveNote} style={S("align-self:flex-end;height:40px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:14px;font-weight:600;cursor:pointer")}>
                              {"Notu kaydet"}
                            </button>
                          </>
                        ) : null}
                        {"\n          "}
                        {L(v.cd?.hist).map(($h_40, __k40) => (
                          <F key={__k40}>
                            <div style={S("display:flex;gap:12px;align-items:flex-start")}>
                              <span style={S("width:8px;height:8px;border-radius:999px;background:var(--kb-ana, #163300);margin-top:7px;flex:none")}></span>
                              <span style={S("flex:1;font-size:14px;line-height:1.45")}>
                                <b>
                                  {c($h_40?.who)}
                                </b>
                                {" "}
                                {c($h_40?.what)}
                                {" "}
                                <span style={S("color:#6A6C6A")}>
                                  {"· "}
                                  {c($h_40?.time)}
                                </span>
                              </span>
                            </div>
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </div>
                  {"\n  "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.complaints) ? (
          <>
            {"\n  "}
            {ok(v.kl?.show) ? (
              <>
                {"\n  "}
                {/* 55: ortak özet kartları (süzgeç) */}
                <Dc ad="OzetKartlari" kartlar={L(v.kl?.cards)} secim={true} etiket={"Şikâyet süzgeci"} />
                {"\n  "}
                <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);align-self:flex-start;max-width:100%;overflow-x:auto;scrollbar-width:none")}>
                  {L(v.kl?.types).map(($o_42, __k42) => (
                    <F key={__k42}>
                      <button onClick={$o_42?.pick} aria-pressed={$o_42?.on} style={S(`flex:none;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($o_42?.bg)};color:${a($o_42?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                        {c($o_42?.label)}
                        {" "}
                        <span style={S("opacity:.6")}>
                          {c($o_42?.n)}
                        </span>
                      </button>
                    </F>
                  ))}
                </div>
                {"\n  "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                  {"\n    "}
                  {L(v.complaints).map(($k_43, __k43) => (
                    <F key={__k43}>
                      {"\n      "}
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$k_43?.view} style={S(`display:flex;align-items:center;gap:14px 16px;padding:16px;border-radius:18px;cursor:pointer;opacity:${a($k_43?.o)};flex-wrap:wrap;transition:background .2s`)}>
                        {"\n        "}
                        <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($k_43?.ib)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                          <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$k_43?.icon}></path>
                          </svg>
                        </span>
                        {"\n        "}
                        <span style={S("flex:1;min-width:min(100%,220px);display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("display:flex;align-items:center;gap:8px;flex-wrap:wrap")}>
                            <span style={S("font-size:16px;font-weight:600")}>
                              {c($k_43?.reason)}
                            </span>
                            <span style={S(`height:22px;padding:0 8px;border-radius:999px;background:${a($k_43?.tBg)};color:var(--kb-ana, #163300);font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                              {c($k_43?.kind)}
                            </span>
                          </span>
                          <span style={S("font-size:14px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($k_43?.short)}
                          </span>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c($k_43?.line)}
                          </span>
                        </span>
                        {"\n        "}
                        <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a($k_43?.sBg)};color:${a($k_43?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                          <span style={S(`width:7px;height:7px;border-radius:999px;background:${a($k_43?.sFg)}`)}></span>
                          {c($k_43?.status)}
                        </span>
                        {"\n        "}
                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M9 6l6 6-6 6"}></path>
                        </svg>
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </F>
                  ))}
                  {"\n    "}
                  {ok(v.noComplaints) ? (
                    <>
                      <Dc ad="BosDurum" simge={v.sikBos?.simge} baslik={v.sikBos?.baslik} />
                    </>
                  ) : null}
                  {"\n  "}
                </section>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {ok(v.kd?.open) ? (
              <>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:32px;animation:pageIn .3s ease both")}>
                  {"\n      "}
                  <div style={S("display:flex")}>
                    <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.kd?.close} style={S("height:44px;padding:0 18px 0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px")}>
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M15 6l-6 6 6 6"}></path>
                      </svg>
                      {"Şikâyetler"}
                    </button>
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:24px 32px;flex-wrap:wrap")}>
                    {"\n        "}
                    <div style={S("flex:1;min-width:min(100%,320px);display:flex;align-items:center;gap:20px")}>
                      {"\n          "}
                      <span style={S(`width:88px;height:88px;border-radius:999px;background:${a(v.kd?.ib)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                        <svg aria-hidden={"true"} width={"34"} height={"34"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={v.kd?.icon}></path>
                        </svg>
                      </span>
                      {"\n          "}
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:10px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1;overflow-wrap:anywhere")}>
                          {c(v.kd?.reason)}
                        </span>
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                          <span style={S(`height:30px;padding:0 12px;border-radius:999px;background:${a(v.kd?.sBg)};color:${a(v.kd?.sFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                            <span style={S(`width:7px;height:7px;border-radius:999px;background:${a(v.kd?.sFg)}`)}></span>
                            {c(v.kd?.status)}
                          </span>
                          <span style={S("font-size:15px;color:#454745")}>
                            {c(v.kd?.meta)}
                          </span>
                        </div>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:8px 12px;flex-wrap:wrap")}>
                      {"\n          "}
                      {L(v.kd?.quick).map(($q_44, __k44) => (
                        <F key={__k44}>
                          <button onClick={$q_44?.run} style={S("width:80px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;border:none;background:transparent;cursor:pointer;font-family:inherit")}>
                            <span className={cx(H("hover", "filter:brightness(.95);transform:scale(1.04)"))} style={S(`width:56px;height:56px;border-radius:999px;background:${a($q_44?.bg)};color:${a($q_44?.fg)};display:grid;place-items:center;transition:filter .2s,transform .2s`)}>
                              <svg aria-hidden={"true"} width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$q_44?.icon}></path>
                              </svg>
                            </span>
                            <span style={S("font-size:13px;font-weight:600;line-height:1.2;color:#0E0F0C;text-align:center")}>
                              {c($q_44?.label)}
                            </span>
                          </button>
                        </F>
                      ))}
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  {ok(v.kd?.isDone) ? (
                    <>
                      <div style={S("display:flex;align-items:center;gap:12px;padding:16px 20px;border-radius:20px;background:var(--kb-yumusak, #E2F6D5);font-size:15px")}>
                        <span style={S("width:8px;height:8px;border-radius:999px;background:var(--kb-ana, #163300);flex:none")}></span>
                        <span style={S("flex:1")}>
                          {"Bu şikâyet çözüldü."}
                        </span>
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                  <div className={cx("kd-2")} style={S("display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:48px;align-items:start")}>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:36px;min-width:0")}>
                      {"\n          "}
                      <section style={S("display:flex;flex-direction:column;gap:12px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {c(v.kd?.tgTitle)}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:16px;padding:22px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4)")}>
                          {"\n              "}
                          {ok(v.kd?.isC) ? (
                            <>
                              <span style={S("font-size:20px;line-height:1.45;overflow-wrap:anywhere")}>
                                {c(v.kd?.text)}
                              </span>
                              <span style={S("font-size:14px;color:#454745")}>
                                {c(v.kd?.tgMeta)}
                              </span>
                            </>
                          ) : null}
                          {"\n              "}
                          {ok(v.kd?.isN) ? (
                            <>
                              <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.15;overflow-wrap:anywhere")}>
                                {c(v.kd?.text)}
                              </span>
                              <span style={S("font-size:14px;color:#454745")}>
                                {c(v.kd?.tgMeta)}
                              </span>
                            </>
                          ) : null}
                          {"\n              "}
                          <div className={cx(H("hover", "box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} onClick={v.kd?.openTarget} style={S("display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:#fff;cursor:pointer;transition:box-shadow .2s")}>
                            <span style={S("width:36px;height:36px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                              <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"}></path>
                              </svg>
                            </span>
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                              <span style={S("font-size:12px;color:#6A6C6A")}>
                                {c(v.kd?.linkLabel)}
                              </span>
                              <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c(v.kd?.newsTitle)}
                              </span>
                            </span>
                            <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </div>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </section>
                      {"\n          "}
                      {ok(v.kd?.detail) ? (
                      <section style={S("display:flex;flex-direction:column;gap:12px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {"Şikâyet edenin açıklaması"}
                        </span>
                        {"\n            "}
                        <span style={S("font-size:16px;line-height:1.55;color:#0E0F0C;overflow-wrap:anywhere")}>
                          {c(v.kd?.detail)}
                        </span>
                        {"\n          "}
                      </section>
                      ) : null}
                      {"\n          "}
                      <section style={S("display:flex;flex-direction:column;gap:12px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {"İnceleme notu"}
                        </span>
                        {"\n            "}
                        <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.kd?.note)} onChange={v.kd?.onNote} rows={"3"} placeholder={"Yalnızca ekip görür. Ne yaptığını ve nedenini yaz."} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                        {"\n          "}
                      </section>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:36px;min-width:0")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {c(v.kd?.by?.title)}
                        </span>
                        {"\n            "}
                        <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.kd?.by?.open} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer;transition:background .2s")}>
                          {"\n              "}
                          <span style={S(`width:48px;height:48px;border-radius:999px;background:${a(v.kd?.by?.color)};display:grid;place-items:center;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                            {c(v.kd?.by?.l)}
                          </span>
                          {"\n              "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:16px;font-weight:700")}>
                              {c(v.kd?.by?.name)}
                            </span>
                            <span style={S("font-size:13px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c(v.kd?.by?.email)}
                            </span>
                          </span>
                          <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 4px")}>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c(v.kd?.by?.meta)}
                          </span>
                          <span style={S("flex:1")}></span>
                          <button onClick={v.kd?.by?.openIp} title={"Bu IP’nin kayıtlarını aç"} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;font-family:ui-monospace,Menlo,monospace")}>
                            {c(v.kd?.by?.ip)}
                          </button>
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {c(v.kd?.to?.title)}
                        </span>
                        {"\n            "}
                        <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.kd?.to?.open} style={S("display:flex;align-items:center;gap:14px;padding:16px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer;transition:background .2s")}>
                          {"\n              "}
                          <span style={S(`width:48px;height:48px;border-radius:999px;background:${a(v.kd?.to?.color)};display:grid;place-items:center;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                            {c(v.kd?.to?.l)}
                          </span>
                          {"\n              "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:16px;font-weight:700")}>
                              {c(v.kd?.to?.name)}
                            </span>
                            <span style={S("font-size:13px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c(v.kd?.to?.email)}
                            </span>
                          </span>
                          <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 4px")}>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c(v.kd?.to?.meta)}
                          </span>
                          <span style={S("flex:1")}></span>
                          <button onClick={v.kd?.to?.openIp} title={"Bu IP’nin kayıtlarını aç"} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;font-family:ui-monospace,Menlo,monospace")}>
                            {c(v.kd?.to?.ip)}
                          </button>
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <section style={S("display:flex;flex-direction:column;gap:6px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:24px;line-height:1.1")}>
                          {"Ayrıntılar"}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          {L(v.kd?.rows).map(($r_45, __k45) => (
                            <F key={__k45}>
                              <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:14px 2px;border-bottom:1px solid #F0F1EE")}>
                                <span style={S("flex:none;font-size:14px;color:#454745")}>
                                  {c($r_45?.k)}
                                </span>
                                <span style={S("min-width:0;text-align:right;font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                                  {c($r_45?.v)}
                                </span>
                              </div>
                            </F>
                          ))}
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
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.media) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);align-self:flex-start")}>
              {"\n    "}
              {L(v.md?.tabs).map(($t_46, __k46) => (
                <F key={__k46}>
                  <button onClick={$t_46?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($t_46?.bg)};color:${a($t_46?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                    {c($t_46?.label)}
                  </button>
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n  "}
            <div style={S("display:block")}>
              {"\n    "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px")}>
                {"\n      "}
                {L(v.md?.items).map(($m_47, __k47) => (
                  <F key={__k47}>
                    {"\n        "}
                    <button className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$m_47?.pick} style={S(`text-align:left;border:3px solid ${a($m_47?.border)};border-radius:20px;padding:0;background:#fff;cursor:pointer;overflow:hidden;transition:border-color .2s,transform .2s`)}>
                      {"\n          "}
                      {/* 50: dosyanın kendisi (görsel, video ilk karesi, belge simgesi) — components/admin/medya/MedyaOnizleme */}
                      <Dc ad="MedyaOnizleme" kip="karo" tur={$m_47?.kind} url={$m_47?.url} renk={$m_47?.c} simge={$m_47?.icon} dosyaAdi={$m_47?.name} />
                      {"\n          "}
                      <div style={S("padding:10px 12px;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:13px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($m_47?.name)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c($m_47?.size)}
                        </span>
                      </div>
                      {"\n        "}
                    </button>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </div>
              {ok(v.md?.bos) ? (
                <Dc ad="BosDurum" cerceve simge={v.md?.bos?.simge} baslik={v.md?.bos?.baslik} eylem={v.md?.bos?.eylem} eylemTikla={v.md?.bos?.tikla} />
              ) : null}
              {"\n\n  "}
            </div>
            {"\n  "}
            {ok(v.md?.open) ? (
              <>
                {"\n    "}
                <div data-flow={"1"} onClick={v.md?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.55);display:grid;place-items:center;padding:24px;animation:tedFade .2s ease both")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.md?.stop} style={S("width:100%;max-width:760px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(14,15,12,.3)")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px")}>
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c(v.md?.sel?.name)}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {c(v.md?.sel?.kind)}
                          {" · "}
                          {c(v.md?.sel?.size)}
                          {" · "}
                          {c(v.md?.sel?.dim)}
                        </span>
                      </div>
                      <button onClick={v.md?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    {/* 50: dosyanın kendisi; video pencerede oynatıcıyla */}
                    <Dc ad="MedyaOnizleme" kip="buyuk" tur={v.md?.sel?.kind} url={v.md?.sel?.url} renk={v.md?.sel?.c} simge={v.md?.sel?.icon} dosyaAdi={v.md?.sel?.name} />
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:8px;height:48px;padding:0 6px 0 14px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4)")}>
                      <span style={S("flex:1;min-width:0;font-size:13px;color:#454745;font-family:ui-monospace,Menlo,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c(v.md?.url)}
                      </span>
                      <button onClick={v.md?.copy} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Bağlantıyı kopyala"}
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px")}>
                      {L(v.md?.sel?.info).map(($i_48, __k48) => (
                        <F key={__k48}>
                          <div style={S("padding:12px 14px;border-radius:14px;background:var(--kb-notr-acik, #F6F7F4);display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:12px;color:#6A6C6A")}>
                              {c($i_48?.k)}
                            </span>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {c($i_48?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                      <button onClick={v.md?.prev} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;font-size:18px")}>
                        {"‹"}
                      </button>
                      <button onClick={v.md?.next} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;font-size:18px")}>
                        {"›"}
                      </button>
                      <div style={S("flex:1")}></div>
                      <button onClick={v.md?.del} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px")}>
                        <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                        </svg>
                        {"Kaldır"}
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
        {ok(v.v?.sourceDetail) ? (
          <>
            {"\n"}
            <div style={S("display:flex;flex-direction:column;gap:20px")}>
              {"\n  "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
                {"\n    "}
                <span style={S(`width:60px;height:60px;border-radius:18px;background:${a(v.sd?.tile)};display:grid;place-items:center;font-weight:800;font-size:22px;color:var(--kb-ana, #163300);flex:none;overflow:hidden`)}>
                  {ok(v.sd?.hasLogo) ? (
                    <>
                      <img src={v.sd?.logo} alt={""} style={S("width:40px;height:40px;object-fit:contain")} />
                    </>
                  ) : null}
                  {ok(v.sd?.noLogo) ? (
                    <>
                      {c(v.sd?.l)}
                    </>
                  ) : null}
                </span>
                {"\n    "}
                <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:6px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1")}>
                    {c(v.sd?.name)}
                  </span>
                  <div style={S("display:flex;gap:8px;align-items:center;flex-wrap:wrap")}>
                    <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a(v.sd?.sBg)};color:${a(v.sd?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px`)}>
                      <span style={S(`width:7px;height:7px;border-radius:999px;background:${a(v.sd?.sFg)}`)}></span>
                      {c(v.sd?.status)}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {c(v.sd?.kind)}
                      {" · Son çekim "}
                      {c(v.sd?.last)}
                    </span>
                  </div>
                </div>
                {"\n    "}
                <div onClick={v.sd?.toggleActive} style={S("display:flex;align-items:center;gap:10px;height:44px;padding:0 8px 0 16px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer")}>
                  <span style={S("font-size:14px;font-weight:600")}>
                    {c(v.sd?.activeLabel)}
                  </span>
                  <div style={S(`width:44px;height:26px;border-radius:999px;background:${a(v.sd?.aTrack)};padding:3px;transition:background .25s;flex:none`)}>
                    <div style={S(`width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.sd?.aX)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                  </div>
                </div>
                {"\n    "}
                {/* 35: Sına, Düzenle (kimlik bilgileri, açılır pencere) ve Kaldır yalnız simge */}
                <button type={"button"} onClick={v.sd?.fetch} aria-label={"Şimdi sına"} title={v.sd?.fetchLabel} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                  <svg aria-hidden={"true"} style={S(`animation:${a(v.sd?.spin)}`)} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"}></path>
                  </svg>
                </button>
                <button type={"button"} onClick={v.sd?.editCreds} aria-label={"Düzenle"} title={"Bağlantı bilgilerini düzenle"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                  <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"}></path>
                  </svg>
                </button>
                <button type={"button"} onClick={v.sd?.remove} aria-label={"Kaynağı kaldır"} title={"Kaynağı kaldır"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;cursor:pointer;display:grid;place-items:center;flex:none")}>
                  <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"}></path>
                  </svg>
                </button>
                {"\n  "}
              </section>
              {"\n  "}
              <Dc ad="SaglayiciSekmeleri" db={v.sd?.db} api={v.sd?.api} idler={v.sd?.idler} sekme={v.sd?.sekme} sec={v.sd?.sekmeSec} duzenle={v.sd?.duzenle} />
              {"\n  "}
              {ok(v.sd?.genelSekme) ? (
                <>
                  {"\n  "}
                  {/* 68: Sağlık ve kota sekmesiyle aynı özet kartları */}
                  <Dc ad="OzetKartlari" kartlar={v.sd?.ozet} etiket="Kaynak özeti" />
                  {"\n  "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:stretch")}>
                    {"\n    "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:12px")}>
                      {"\n      "}
                      <div style={S("display:flex;justify-content:space-between;align-items:flex-end")}>
                        <span style={S("font-size:18px;font-weight:600")}>
                          {"Son 24 saatte gelen haber"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"saatlik"}
                        </span>
                      </div>
                      {"\n      "}
                      {/* 68: grafik kartın boyunu doldurur (yanındaki listeyle simetrik) */}
                      <div style={S("display:flex;align-items:flex-end;gap:4px;flex:1;min-height:130px")}>
                        {L(v.sd?.bars).map(($b_50, __k50) => (
                          <F key={__k50}>
                            <span title={$b_50?.t} style={S(`flex:1;height:${a($b_50?.h)};border-radius:4px 4px 2px 2px;background:${a($b_50?.c)}`)}></span>
                          </F>
                        ))}
                      </div>
                      {"\n      "}
                      <div style={S("display:flex;justify-content:space-between;font-size:12px;color:#6A6C6A")}>
                        <span>
                          {"00:00"}
                        </span>
                        <span>
                          {"12:00"}
                        </span>
                        <span>
                          {"Şimdi"}
                        </span>
                      </div>
                      {"\n      "}
                      <div style={S("display:flex;gap:14px;font-size:12px;color:#454745")}>
                        {/* 68: açıklama çubuklarla aynı: yükseklik gelen haber, turuncu o saatte hata */}
                        <span style={S("display:inline-flex;align-items:center;gap:6px")}>
                          <span style={S("width:10px;height:10px;border-radius:3px;background:var(--kb-vurgu, #9FE870)")}></span>
                          {"Gelen haber"}
                        </span>
                        <span style={S("display:inline-flex;align-items:center;gap:6px")}>
                          <span style={S("width:10px;height:10px;border-radius:3px;background:#FFC091")}></span>
                          {"Hata olan saat"}
                        </span>
                      </div>
                      {"\n    "}
                    </section>
                    {"\n    "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;display:flex;flex-direction:column")}>
                      {"\n      "}
                      <div style={S("padding:14px 16px 8px;font-size:18px;font-weight:600")}>
                        {"Son gelen haberler"}
                      </div>
                      {"\n      "}
                      {ok(v.sd?.itemsBos) ? (
                        <>
                          <div style={S("flex:1;display:grid;place-items:center;align-content:center;gap:10px;padding:24px 16px;text-align:center;color:#6A6C6A;font-size:14px")}>
                            <span aria-hidden={"true"} style={S("width:48px;height:48px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4);color:#868685;display:grid;place-items:center")}>
                              <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6H4v-6z"}></path>
                              </svg>
                            </span>
                            {"Henüz haber gelmedi"}
                          </div>
                        </>
                      ) : null}
                      {L(v.sd?.items).map(($n_51, __k51) => (
                        <F key={__k51}>
                          {"\n        "}
                          <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:12px")}>
                            {"\n          "}
                            <span style={S(`height:22px;padding:0 8px;border-radius:999px;background:${a($n_51?.pBg)};color:${a($n_51?.pFg)};font-size:10px;font-weight:800;display:inline-flex;align-items:center;flex:none`)}>
                              {c($n_51?.p)}
                            </span>
                            {"\n          "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                              <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($n_51?.t)}
                              </span>
                              <span style={S("font-size:12px;color:#6A6C6A")}>
                                {c($n_51?.cat)}
                                {" · "}
                                {c($n_51?.time)}
                              </span>
                            </span>
                            {"\n          "}
                            <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($n_51?.sBg)};color:${a($n_51?.sFg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                              {c($n_51?.st)}
                            </span>
                            {"\n        "}
                          </div>
                          {"\n      "}
                        </F>
                      ))}
                      {"\n    "}
                    </section>
                    {"\n  "}
                  </div>
                  {"\n  "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:start")}>
                    {"\n    "}
                    <div style={S("display:flex;flex-direction:column;gap:20px")}>
                      {"\n      "}
                      <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:14px")}>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:10px")}>
                          <span style={S("flex:1;font-size:18px;font-weight:600")}>
                            {"Ajans hesabı"}
                          </span>
                          {ok(v.sd?.ajansDegisir) ? (
                            <>
                              <button onClick={v.sd?.changeAgency} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                                {"Değiştir"}
                              </button>
                            </>
                          ) : null}
                        </div>
                        {"\n        "}
                        <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.sd?.openAgency} style={S("display:flex;align-items:center;gap:14px;padding:14px;border-radius:16px;border:1px solid #E8EAE5;background:#fff;text-align:left;cursor:pointer;color:#0E0F0C")}>
                          {"\n          "}
                          <span style={S(`width:48px;height:48px;border-radius:14px;background:${a(v.sd?.agTile)};display:grid;place-items:center;font-weight:800;font-size:15px;color:var(--kb-ana, #163300);flex:none;overflow:hidden`)}>
                            {ok(v.sd?.agHasLogo) ? (
                              <>
                                <img src={v.sd?.agLogo} alt={""} style={S("width:32px;height:32px;object-fit:contain")} />
                              </>
                            ) : null}
                            {ok(v.sd?.agNoLogo) ? (
                              <>
                                {c(v.sd?.agIni)}
                              </>
                            ) : null}
                          </span>
                          {"\n          "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:16px;font-weight:600")}>
                              {c(v.sd?.agName)}
                            </span>
                            <span style={S("font-size:13px;color:#454745")}>
                              {"İmza: "}
                              {c(v.sd?.agShort)}
                              {" · "}
                              {c(v.sd?.agCount)}
                              {" haber"}
                            </span>
                          </span>
                          {"\n          "}
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#454745"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                          {"\n        "}
                        </button>
                        {"\n        \n      "}
                      </section>
                      {"\n      "}
                      <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:12px")}>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:10px")}>
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:18px;font-weight:600")}>
                              {"Kategori eşleme"}
                            </span>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c(v.sd?.mapSummary)}
                            </span>
                          </div>
                          {ok(v.sd?.mapVar) && (
                          <button onClick={v.sd?.openMap} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:var(--kb-vurgu, #9FE870);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                            {"Eşleştir"}
                          </button>
                          )}
                        </div>
                        {"\n        "}
                        <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
                          {L(v.sd?.mapChips).map(($m_52, __k52) => (
                            <F key={__k52}>
                              <span style={S("height:28px;padding:0 10px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);font-size:12px;font-weight:600;color:#454745;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                                {c($m_52?.src)}
                                {" "}
                                <span style={S("color:#868685")}>
                                  {"→"}
                                </span>
                                {" "}
                                <span style={S("color:var(--kb-ana, #163300)")}>
                                  {c($m_52?.dst)}
                                </span>
                              </span>
                            </F>
                          ))}
                        </div>
                        {"\n      "}
                      </section>
                      {"\n      "}
                      {"\n    "}
                    </div>
                    {"\n  "}
                  </div>
                  {"\n"}
                </>
              ) : null}
              {"\n"}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.mapOpen) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} onClick={v.mp?.close} style={S("position:fixed;inset:0;z-index:62;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px;animation:tedFade .2s ease both")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.mp?.stop} role={"dialog"} aria-modal={"true"} aria-label={"Kategori eşleme"} style={S("width:100%;max-width:560px;max-height:calc(100vh - 48px);background:#fff;border-radius:32px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(14,15,12,.3)")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:12px;padding:24px 24px 8px")}>
                  <div style={S("flex:1;display:flex;flex-direction:column;gap:4px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                      {"Kategori eşleme"}
                    </span>
                  </div>
                  <button onClick={v.mp?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {"\n      "}
                <div style={S("display:grid;grid-template-columns:1fr 24px 1fr;gap:10px;padding:14px 24px 6px;font-size:12px;font-weight:700;color:#6A6C6A")}>
                  <span>
                    {"Kaynaktaki kategori"}
                  </span>
                  <span></span>
                  <span>
                    {"Sitedeki kategori"}
                  </span>
                </div>
                {"\n      "}
                <div style={S("flex:1;overflow:auto;padding:0 24px 12px")}>
                  {"\n        "}
                  {L(v.mp?.rows).map(($m_54, __k54) => (
                    <F key={__k54}>
                      {"\n          "}
                      <div style={S("display:grid;grid-template-columns:1fr 24px 1fr;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #F0F1EE")}>
                        {"\n            "}
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c($m_54?.src)}
                        </span>
                        {"\n            "}
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M5 12h14M13 6l6 6-6 6"}></path>
                        </svg>
                        {"\n            "}
                        <select value={a($m_54?.value)} onChange={$m_54?.onChange} style={S("height:44px;padding:0 10px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:14px;outline:none;cursor:pointer;min-width:0")}>
                          <option value={"__skip"}>
                            {"Alma (atla)"}
                          </option>
                          {L(v.mp?.topicOpts).map(($o_55, __k55) => (
                            <F key={__k55}>
                              <option value={a($o_55?.id)}>
                                {c($o_55?.name)}
                              </option>
                            </F>
                          ))}
                        </select>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("display:flex;gap:10px;padding:16px 24px 24px;border-top:1px solid #F0F1EE")}>
                  <button onClick={v.mp?.close} style={S("height:52px;padding:0 22px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                    {"Vazgeç"}
                  </button>
                  <button onClick={v.mp?.save} style={S("flex:1;height:52px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                    {"Eşleştirmeyi kaydet"}
                  </button>
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.sourceNew) ? (
          <>
            <Dc ad="SourceWizard" db={v.db} api={v.api} presetAgency={v.swAgency} onClose={v.swClose} onDone={v.swDone} />
          </>
        ) : null}
        {"\n\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
