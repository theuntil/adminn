// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminInsights.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminInsightsSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminInsights" precedence="dc">{"\n@keyframes lgBreath{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}\n@media(max-width:1100px){.geo-map{grid-column:1 / -1!important}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {/* 53: sayfa kökü saydamdan açılmaz — önceki sayfada görünen görsel bir an kaybolup yeniden gelmesin */}
      <div style={S("display:flex;flex-direction:column;gap:20px")}>
        {"\n\n"}
        {ok(v.isDash) ? (
          <>
            {"\n\n  "}
            {ok(v.istVar) ? (
              <>
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px")}>
                  {"\n    "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;flex-direction:column;gap:20px")}>
                    {"\n      "}
                    <div style={S("display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap")}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n          "}
                        <div style={S("font-size:16px;color:#454745")}>
                          {"Bugünkü okuyucu"}
                        </div>
                        {"\n          "}
                        <div style={S("display:flex;align-items:baseline;gap:12px;flex-wrap:wrap")}>
                          {"\n            "}
                          <span style={S("font-size:52px;font-weight:800;letter-spacing:-0.03em;line-height:.95;font-variant-numeric:tabular-nums")}>
                            {c(v.todayReaders)}
                          </span>
                          {"\n            "}
                          {ok(v.todayDeltaVar) ? (
                            <>
                              <span style={S(`height:28px;padding:0 10px;border-radius:999px;background:${a(v.todayBg)};color:${a(v.todayFg)};font-size:14px;font-weight:600;display:inline-flex;align-items:center`)}>
                                {c(v.todayDelta)}
                              </span>
                            </>
                          ) : null}
                          {"\n          "}
                        </div>
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.goStats} style={S("height:36px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Detaylı istatistik"}
                      </button>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("position:relative;height:180px")}>
                      {"\n        "}
                      <svg width={"100%"} height={"180"} viewBox={"0 0 600 180"} preserveAspectRatio={"none"} style={S("display:block")}>
                        {"\n          "}
                        <path d={v.dash?.area} fill={"#E2F6D5"}></path>
                        {"\n          "}
                        <path d={v.dash?.line} fill={"none"} stroke={"#163300"} strokeWidth={"2.5"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                        {"\n        "}
                      </svg>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <div style={S("display:flex;justify-content:space-between;font-size:13px;color:#6A6C6A")}>
                      <span>
                        {c(v.dashL1)}
                      </span>
                      <span>
                        {c(v.dashL2)}
                      </span>
                      <span>
                        {c(v.dashL3)}
                      </span>
                      <span>
                        {c(v.dashL4)}
                      </span>
                      <span>
                        {"Şimdi"}
                      </span>
                    </div>
                    {"\n    "}
                  </section>
                  {"\n    "}
                  <div style={S("display:flex;flex-direction:column;gap:20px")}>
                    {"\n      "}
                    <div style={S("flex:1;display:grid;grid-template-columns:1fr 1fr;gap:12px")}>
                      {"\n        "}
                      {L(v.yest).map(($x_1, __k1) => (
                        <F key={__k1}>
                          {"\n          "}
                          <button className={cx(H("hover", "transform:translateY(-2px);box-shadow:0 8px 28px rgba(14,15,12,.08)"))} onClick={$x_1?.go} style={S("text-align:left;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:20px 20px 0;display:flex;flex-direction:column;gap:8px;cursor:pointer;min-width:0;overflow:hidden;height:100%;transition:transform .2s,box-shadow .2s")}>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                              {ok($x_1?.hasLogo) ? (
                                <>
                                  <span style={S(`width:28px;height:28px;flex:none;background-image:url(${a($x_1?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                                </>
                              ) : null}
                              <span style={S("font-size:15px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($x_1?.k)}
                              </span>
                            </div>
                            {"\n            "}
                            <span style={S("font-size:32px;font-weight:800;letter-spacing:-0.03em;line-height:1;color:#0E0F0C;font-variant-numeric:tabular-nums")}>
                              {c($x_1?.v)}
                            </span>
                            {"\n            "}
                            {ok($x_1?.delta) ? (<span style={S(`align-self:flex-start;height:24px;padding:0 9px;border-radius:999px;background:${a($x_1?.pBg)};color:${a($x_1?.pFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap`)}>
                              {c($x_1?.delta)}
                            </span>) : null}
                            {"\n            "}
                            <svg width={"100%"} height={"56"} viewBox={"0 0 200 56"} preserveAspectRatio={"none"} style={S("display:block;margin:auto -20px 0;width:calc(100% + 40px);flex:none")}>
                              <path d={$x_1?.area} fill={$x_1?.fill} style={{ fill: $x_1?.fill }}></path>
                              <path d={$x_1?.line} fill={"none"} stroke={$x_1?.stroke} style={{ stroke: $x_1?.stroke }} strokeWidth={"2"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                            </svg>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n        "}
                      <section style={S("position:relative;overflow:hidden;background:var(--kb-ana, #163300);color:#fff;border-radius:24px;padding:20px 20px 0;display:flex;flex-direction:column;gap:10px;min-height:170px;min-width:0")}>
                        {"\n        \n        "}
                        <div style={S("display:flex;align-items:center;gap:8px;font-size:15px;color:#FFFFFF;font-weight:600")}>
                          {"Şu an sitede"}
                        </div>
                        {"\n        "}
                        <div style={S("display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap")}>
                          {c(v.liveRoll)}
                          <span style={S(`font-size:14px;font-weight:700;color:${a(v.liveDeltaC)};padding-bottom:8px;transition:color .3s`)}>
                            {c(v.liveDelta)}
                          </span>
                        </div>
                        {"\n        \n      "}
                        <svg width={"100%"} height={"56"} viewBox={"0 0 200 56"} preserveAspectRatio={"none"} style={S("display:block;margin:auto -20px 0;width:calc(100% + 40px);flex:none")}>
                          <path d={v.liveArea} style={{ ...S("transition:fill .4s"), fill: v.liveFill, fillOpacity: 0.22 }}></path>
                          <path d={v.liveLine} fill={"none"} style={{ ...S("transition:stroke .4s"), stroke: v.liveStroke }} strokeWidth={"2"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                        </svg>
                        {"\n      "}
                      </section>
                      {"\n        "}
                      {L(v.stores).map(($x_2, __k2) => (
                        <F key={__k2}>
                          {"\n          "}
                          <button className={cx(H("hover", "transform:translateY(-2px);box-shadow:0 8px 28px rgba(14,15,12,.08)"))} onClick={$x_2?.go} style={S("text-align:left;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:20px 20px 0;display:flex;flex-direction:column;gap:8px;cursor:pointer;min-width:0;overflow:hidden;height:100%;transition:transform .2s,box-shadow .2s")}>
                            {"\n            "}
                            <div style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                              {ok($x_2?.hasLogo) ? (
                                <>
                                  <span style={S(`width:28px;height:28px;flex:none;background-image:url(${a($x_2?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                                </>
                              ) : null}
                              <span style={S("font-size:15px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($x_2?.k)}
                              </span>
                            </div>
                            {"\n            "}
                            <span style={S("font-size:32px;font-weight:800;letter-spacing:-0.03em;line-height:1;color:#0E0F0C;font-variant-numeric:tabular-nums")}>
                              {c($x_2?.v)}
                            </span>
                            {"\n            "}
                            {ok($x_2?.delta) ? (<span style={S("align-self:flex-start;height:24px;padding:0 9px;border-radius:999px;background:var(--kb-yumusak, #E2F6D5);color:var(--kb-ana, #163300);font-size:12px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap")}>
                              {c($x_2?.delta)}
                            </span>) : null}
                            {"\n            "}
                            <svg width={"100%"} height={"56"} viewBox={"0 0 200 56"} preserveAspectRatio={"none"} style={S("display:block;margin:auto -20px 0;width:calc(100% + 40px);flex:none")}>
                              <path d={$x_2?.area} fill={$x_2?.fill} style={{ fill: $x_2?.fill }}></path>
                              <path d={$x_2?.line} fill={"none"} stroke={$x_2?.stroke} style={{ stroke: $x_2?.stroke }} strokeWidth={"2"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                            </svg>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n      "}
                    </div>
                    {"\n\n    "}
                  </div>
                  {"\n  "}
                </div>
              </>
            ) : null}
            {"\n\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:20px")}>
              {"\n    "}
              {L(v.kpis).map(($k_3, __k3) => (
                <F key={__k3}>
                  {"\n      "}
                  <button className={cx(H("hover", "transform:translateY(-2px);box-shadow:0 8px 28px rgba(14,15,12,.08)"))} onClick={$k_3?.go} style={S("text-align:left;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:14px;cursor:pointer;transition:transform .2s,box-shadow .2s")}>
                    {"\n        "}
                    <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($k_3?.bg)};color:var(--kb-ana, #163300);display:grid;place-items:center`)}>
                      {"\n          "}
                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={$k_3?.icon}></path>
                      </svg>
                      {"\n        "}
                    </span>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:2px")}>
                      {"\n          "}
                      <span style={S("font-size:32px;font-weight:800;letter-spacing:-0.03em;color:#0E0F0C;font-variant-numeric:tabular-nums")}>
                        {c($k_3?.value)}
                      </span>
                      {"\n          "}
                      <span style={S("font-size:15px;color:#454745")}>
                        {c($k_3?.label)}
                      </span>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </button>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px")}>
              {"\n    "}
              {ok(v.pendingVar) ? (
                <>
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                    {"\n      "}
                    <div style={S("display:flex;align-items:center;justify-content:space-between;padding:16px 16px 8px")}>
                      {"\n        "}
                      <h2 style={S("margin:0;font-size:22px;font-weight:600;letter-spacing:-0.018em")}>
                        {"Onay bekleyenler"}
                      </h2>
                      {"\n        "}
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.goPending} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Hepsini gör"}
                      </button>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    {L(v.pending).map(($p_4, __k4) => (
                      <F key={__k4}>
                        {"\n        "}
                        <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px")}>
                          {"\n          "}
                          <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($p_4?.color)};display:grid;place-items:center;font-weight:700;color:var(--kb-ana, #163300);flex:none`)}>
                            {c($p_4?.initials)}
                          </span>
                          {"\n          "}
                          <div onClick={$p_4?.open} style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;cursor:pointer")}>
                            {"\n            "}
                            <div style={S("font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($p_4?.title)}
                            </div>
                            {"\n            "}
                            <div style={S("font-size:14px;color:#454745")}>
                              {c($p_4?.sub)}
                            </div>
                            {"\n          "}
                          </div>
                          {"\n          "}
                          {ok($p_4?.onaylar) ? (
                            <>
                              <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={$p_4?.approve} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                                {"Onayla"}
                              </button>
                            </>
                          ) : null}
                          {"\n        "}
                        </div>
                        {"\n      "}
                      </F>
                    ))}
                    {"\n      "}
                    {ok(v.noPending) ? (
                      <>
                        <div style={S("padding:24px 16px;font-size:15px;color:#6A6C6A")}>
                          {"Bekleyen haber yok. Harika!"}
                        </div>
                      </>
                    ) : null}
                    {"\n    "}
                  </section>
                </>
              ) : null}
              {"\n    "}
              {ok(v.yorumVar) ? (
                <>
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                    {"\n      "}
                    <div style={S("display:flex;align-items:center;justify-content:space-between;padding:16px 16px 8px")}>
                      {"\n        "}
                      <h2 style={S("margin:0;font-size:22px;font-weight:600;letter-spacing:-0.018em")}>
                        {"Son yorumlar"}
                      </h2>
                      {"\n        "}
                      <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.goComments} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Hepsini gör"}
                      </button>
                      {"\n      "}
                    </div>
                    {"\n      "}
                    {L(v.recentComments).map(($c_5, __k5) => (
                      <F key={__k5}>
                        {"\n        "}
                        <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S("display:flex;gap:14px;padding:12px 16px;border-radius:16px")}>
                          {"\n          "}
                          <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($c_5?.color)};display:grid;place-items:center;font-weight:700;font-size:14px;color:var(--kb-ana, #163300);flex:none`)}>
                            {c($c_5?.initials)}
                          </span>
                          {"\n          "}
                          <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                            {"\n            "}
                            <div style={S("display:flex;gap:8px;align-items:baseline")}>
                              <span style={S("font-size:15px;font-weight:600")}>
                                {c($c_5?.name)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c($c_5?.time)}
                              </span>
                            </div>
                            {"\n            "}
                            <div style={S("font-size:15px;line-height:1.45;color:#0E0F0C;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                              {c($c_5?.text)}
                            </div>
                            {"\n            "}
                            <button onClick={$c_5?.openNews} style={S("align-self:flex-start;border:none;background:transparent;padding:0;font-size:13px;color:var(--kb-ana, #163300);font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-align:left")}>
                              {c($c_5?.newsTitle)}
                            </button>
                            {"\n          "}
                          </div>
                          {"\n        "}
                        </div>
                        {"\n      "}
                      </F>
                    ))}
                    {ok(v.noComments) ? (
                      <>
                        <div style={S("padding:24px 16px;font-size:15px;color:#6A6C6A")}>
                          {"Henüz yorum yok."}
                        </div>
                      </>
                    ) : null}
                    {"\n    "}
                  </section>
                </>
              ) : null}
              {"\n  "}
            </div>
            {ok(v.alt?.var) ? (
              <section aria-label={"Son 7 gün"} style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px;margin-top:20px")}>
                <div style={S("background:#fff;border:1px solid #E8EBE6;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px;min-width:0")}>
                  <div style={S("display:flex;align-items:flex-start;justify-content:space-between;gap:12px")}>
                    <div style={S("display:flex;flex-direction:column;gap:2px;min-width:0")}>
                      <h2 style={S("margin:0;font-size:18px;font-weight:600;color:#0E0F0C")}>{c(v.alt?.sehirBaslik)}</h2>
                      <span style={S("font-size:13px;color:#454745")}>{c(v.alt?.sehirAlt)}</span>
                    </div>
                    <button type={"button"} onClick={v.alt?.sehirGit} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;flex:none")}>{"Harita"}</button>
                  </div>
                  {ok(v.alt?.harita) ? (
                    <svg viewBox={v.alt?.haritaVb} role={"img"} aria-label={"Türkiye haritası: son 7 günde illere göre okuma"} onClick={v.alt?.sehirGit} style={S("display:block;width:100%;height:auto;cursor:pointer")}>
                      {L(v.alt?.haritaYollar).map(($y_a, __kya) => (
                        <F key={__kya}><path d={$y_a?.d} strokeWidth={"1.2"} strokeLinejoin={"round"} style={S(`fill:${a($y_a?.fill)};stroke:#fff`)}><title>{c($y_a?.t)}</title></path></F>
                      ))}
                    </svg>
                  ) : null}
                  {ok(v.alt?.sehirBos) ? (
                    <div style={S("padding:4px 0 0;font-size:14px;color:#6A6C6A")}>{c(v.alt?.sehirBosMetin)}</div>
                  ) : null}
                  {L(v.alt?.iskSehir).map(($i_s, __kis) => (
                    <F key={__kis}>
                      <div aria-hidden={"true"} style={S("display:grid;grid-template-columns:22px minmax(0,1fr) 40px;gap:10px;align-items:center")}>
                        <span className={"kb-isk"} style={S("display:block;height:12px;width:14px")}></span>
                        <div style={S("display:flex;flex-direction:column;gap:7px;min-width:0")}>
                          <span className={"kb-isk"} style={S(`display:block;height:12px;width:${a($i_s)}%`)}></span>
                          <span className={"kb-isk"} style={S("display:block;height:6px;width:100%")}></span>
                        </div>
                        <span className={"kb-isk"} style={S("display:block;height:12px;width:100%")}></span>
                      </div>
                    </F>
                  ))}
                  {L(v.alt?.sehirler).map(($s_a, __ksa) => (
                    <F key={__ksa}>
                      <div style={S("display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center")}>
                        <span style={S("font-size:13px;font-weight:700;color:#6A6C6A;font-variant-numeric:tabular-nums")}>{c($s_a?.r)}</span>
                        <div style={S("display:flex;flex-direction:column;gap:5px;min-width:0")}>
                          <span style={S("font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>{c($s_a?.ad)}</span>
                          <span style={S("height:6px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}><span style={S(`display:block;height:100%;width:${a($s_a?.w)};border-radius:999px;background:var(--kb-ana, #163300)`)}></span></span>
                        </div>
                        <span style={S("font-size:14px;font-weight:600;font-variant-numeric:tabular-nums")}>{c($s_a?.n)}</span>
                      </div>
                    </F>
                  ))}
                </div>
                <div style={S("background:#fff;border:1px solid #E8EBE6;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:6px;min-width:0")}>
                  <div style={S("display:flex;flex-direction:column;gap:2px;padding-bottom:8px")}>
                    <h2 style={S("margin:0;font-size:18px;font-weight:600;color:#0E0F0C")}>{"En çok okunanlar"}</h2>
                    <span style={S("font-size:13px;color:#454745")}>{"Son 7 gün"}</span>
                  </div>
                  {ok(v.alt?.haberBos) ? (
                    <div style={S("padding:18px 0;font-size:14px;color:#6A6C6A")}>{c(v.alt?.haberBosMetin)}</div>
                  ) : null}
                  {L(v.alt?.iskHaber).map(($i_h, __kih) => (
                    <F key={__kih}>
                      <div aria-hidden={"true"} style={S("display:grid;grid-template-columns:22px minmax(0,1fr) 40px;gap:10px;align-items:center;padding:12px 6px")}>
                        <span className={"kb-isk"} style={S("display:block;height:12px;width:14px")}></span>
                        <span className={"kb-isk"} style={S(`display:block;height:13px;width:${a($i_h)}%`)}></span>
                        <span className={"kb-isk"} style={S("display:block;height:12px;width:100%")}></span>
                      </div>
                    </F>
                  ))}
                  {L(v.alt?.haberler).map(($h_a, __kha) => (
                    <F key={__kha}>
                      <button type={"button"} onClick={$h_a?.ac} disabled={!$h_a?.ac} style={S("display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 6px;border:none;background:transparent;border-radius:12px;text-align:left;font:inherit;color:#0E0F0C;cursor:pointer")}>
                        <span style={S("font-size:13px;font-weight:700;color:#6A6C6A;font-variant-numeric:tabular-nums")}>{c($h_a?.r)}</span>
                        <span style={S("font-size:14.5px;font-weight:600;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>{c($h_a?.baslik)}</span>
                        <span style={S("font-size:13.5px;font-weight:600;color:#454745;font-variant-numeric:tabular-nums")}>{c($h_a?.n)}</span>
                      </button>
                    </F>
                  ))}
                </div>
                <div style={S("background:#fff;border:1px solid #E8EBE6;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px;min-width:0")}>
                  <div style={S("display:flex;flex-direction:column;gap:2px")}>
                    <h2 style={S("margin:0;font-size:18px;font-weight:600;color:#0E0F0C")}>{"Platform"}</h2>
                    <span style={S("font-size:13px;color:#454745")}>{"Son 7 günün okumaları"}</span>
                  </div>
                  <div aria-hidden={"true"} style={S("display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--kb-notr, #EDF0EA);gap:2px")}>
                    {L(v.alt?.platform).map(($p_a, __kpa) => (
                      <F key={__kpa}><span style={S(`display:block;height:100%;width:${a($p_a?.w)};background:${a($p_a?.c)}`)}></span></F>
                    ))}
                  </div>
                  {L(v.alt?.iskPlatform).map(($i_p, __kip) => (
                    <F key={__kip}>
                      <div aria-hidden={"true"} style={S("display:flex;align-items:center;gap:10px")}>
                        <span className={"kb-isk"} style={S("display:block;width:10px;height:10px;flex:none")}></span>
                        <span className={"kb-isk"} style={S(`display:block;height:12px;width:${a($i_p)}%`)}></span>
                        <span className={"kb-isk"} style={S("display:block;height:12px;width:44px;margin-left:auto")}></span>
                      </div>
                    </F>
                  ))}
                  {L(v.alt?.platform).map(($p_b, __kpb) => (
                    <F key={__kpb}>
                      <div style={S("display:flex;align-items:center;gap:10px;font-size:14.5px")}>
                        <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($p_b?.c)};flex:none`)}></span>
                        <span style={S("flex:1;font-weight:600")}>{c($p_b?.ad)}</span>
                        <span style={S("color:#454745;font-variant-numeric:tabular-nums")}>{c($p_b?.n)}</span>
                        <span style={S("width:44px;text-align:right;font-weight:600;font-variant-numeric:tabular-nums")}>{c($p_b?.p)}</span>
                      </div>
                    </F>
                  ))}
                </div>
                {ok(v.alt?.magazaVar) ? (
                  <div style={S("background:#fff;border:1px solid #E8EBE6;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:12px;min-width:0")}>
                    <div style={S("display:flex;align-items:flex-start;justify-content:space-between;gap:12px")}>
                      <div style={S("display:flex;flex-direction:column;gap:2px")}>
                        <h2 style={S("margin:0;font-size:18px;font-weight:600;color:#0E0F0C")}>{"Uygulama indirmeleri"}</h2>
                        <span style={S("font-size:13px;color:#454745")}>{"Mağazaların toplam indirmesi"}</span>
                      </div>
                      <button type={"button"} onClick={v.alt?.magazaGit} style={S("height:32px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;flex:none")}>{"Mobil uygulama"}</button>
                    </div>
                    {L(v.alt?.magaza).map(($m_a, __kma) => (
                      <F key={__kma}>
                        <div style={S("display:flex;align-items:center;gap:14px;padding:12px;border-radius:18px;background:var(--kb-notr-acik, #F6F7F4)")}>
                          <img src={$m_a?.logo} alt={""} width={40} height={40} style={S("width:40px;height:40px;border-radius:10px;object-fit:contain;flex:none")} />
                          <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:14px;color:#454745;font-weight:600")}>{c($m_a?.ad)}</span>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1;color:#0E0F0C;font-variant-numeric:tabular-nums")}>{c($m_a?.n)}</span>
                          </div>
                          {$m_a?.puan ? <span style={S("height:28px;padding:0 10px;border-radius:999px;background:#fff;font-size:13px;font-weight:700;display:inline-flex;align-items:center")}>{"★ " + c($m_a?.puan)}</span> : null}
                        </div>
                      </F>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.isStats) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n    "}
              <div style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);flex-wrap:nowrap;overflow-x:auto;max-width:100%")}>
                {"\n      "}
                {L(v.ranges).map(($r_6, __k6) => (
                  <F key={__k6}>
                    {"\n        "}
                    <button onClick={$r_6?.pick} style={S(`flex:none;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($r_6?.bg)};color:${a($r_6?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s`)}>
                      {c($r_6?.label)}
                    </button>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n    "}
              <button onClick={v.rp?.open} style={S(`height:48px;padding:0 16px;border-radius:999px;border:1px solid ${a(v.rp?.bd)};background:${a(v.rp?.bg)};color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap`)}>
                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"}></path>
                </svg>
                {c(v.rp?.label)}
              </button>
              {"\n  "}
            </div>
            {"\n  "}
            {ok(v.rp?.isOpen) ? (
              <>
                {"\n    "}
                <div data-flow={"1"} onClick={v.rp?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.rp?.stop} style={S("width:100%;max-width:460px;background:#fff;border-radius:32px;padding:26px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .3s ease both")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:12px")}>
                      <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                        {"Tarih aralığı"}
                      </span>
                      <button onClick={v.rp?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
                      {L(v.rp?.quick).map(($q_7, __k7) => (
                        <F key={__k7}>
                          <button onClick={$q_7?.pick} style={S("height:34px;padding:0 12px;border-radius:999px;border:1px solid #E8EAE5;background:#fff;color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer")}>
                            {c($q_7?.label)}
                          </button>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:6px")}>
                        <span style={S("font-size:13px;font-weight:600")}>
                          {"Başlangıç"}
                        </span>
                        <input type={"date"} value={a(v.rp?.from)} onChange={v.rp?.onFrom} style={S("width:100%;min-width:0;box-sizing:border-box;height:50px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;font-family:inherit")} />
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:6px")}>
                        <span style={S("font-size:13px;font-weight:600")}>
                          {"Bitiş"}
                        </span>
                        <input type={"date"} value={a(v.rp?.to)} onChange={v.rp?.onTo} style={S(`width:100%;min-width:0;box-sizing:border-box;height:50px;padding:0 12px;border-radius:10px;border:1px solid ${a(v.rp?.toBd)};font-size:15px;font-family:inherit`)} />
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <span style={S("font-size:13px;color:#454745")}>
                      {c(v.rp?.summary)}
                    </span>
                    {"\n        "}
                    <button onClick={v.rp?.apply} style={S("height:52px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Uygula"}
                    </button>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {/* 55: ortak özet kartları (Bildirimler tasarımı) */}
            <Dc ad="OzetKartlari" kartlar={L(v.statKpis)} etiket={"Dönem özeti"} />
            {"\n\n  "}
            {/* 76: Trafik artık tam genişlik değil — yanında mağazalar (bağlıysa) ya da trafik kaynakları */}
            <div className={cx("kb-ist-trafik")}>
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:16px;min-width:0")}>
              {"\n    "}
              <div style={S("display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap")}>
                {"\n      "}
                <h2 style={S("margin:0;font-size:22px;font-weight:600;letter-spacing:-0.018em")}>
                  {"Trafik"}
                </h2>
                {"\n      "}
                <div style={S("display:flex;gap:16px;font-size:14px;color:#454745")}>
                  {"\n        "}
                  <span style={S("display:inline-flex;align-items:center;gap:8px")}>
                    <span style={S("width:12px;height:12px;border-radius:999px;background:var(--kb-ana, #163300)")}></span>
                    {"Sayfa görüntüleme"}
                  </span>
                  {"\n        "}
                  <span style={S("display:inline-flex;align-items:center;gap:8px")}>
                    <span style={S("width:12px;height:12px;border-radius:999px;background:var(--kb-vurgu, #9FE870)")}></span>
                    {"Tekil okuyucu"}
                  </span>
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div onMouseMove={v.onChartMove} onMouseLeave={v.onChartLeave} style={S("position:relative;height:240px;cursor:crosshair")}>
                {"\n      "}
                <svg width={"100%"} height={"240"} viewBox={"0 0 800 280"} preserveAspectRatio={"none"} style={S("display:block")}>
                  {"\n        "}
                  <line x1={"0"} y1={"70"} x2={"800"} y2={"70"} stroke={"#E8EAE5"} strokeDasharray={"4 4"} vectorEffect={"non-scaling-stroke"}></line>
                  {"\n        "}
                  <line x1={"0"} y1={"140"} x2={"800"} y2={"140"} stroke={"#E8EAE5"} strokeDasharray={"4 4"} vectorEffect={"non-scaling-stroke"}></line>
                  {"\n        "}
                  <line x1={"0"} y1={"210"} x2={"800"} y2={"210"} stroke={"#E8EAE5"} strokeDasharray={"4 4"} vectorEffect={"non-scaling-stroke"}></line>
                  {"\n        "}
                  <path d={v.chart?.areaA} style={S("fill:rgba(var(--kb-ana-rgb, 22,51,0),.06)")}></path>
                  {"\n        "}
                  <path d={v.chart?.lineA} fill={"none"} stroke={"#163300"} strokeWidth={"2.5"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                  {"\n        "}
                  <path d={v.chart?.lineB} fill={"none"} stroke={"#80E142"} strokeWidth={"2.5"} vectorEffect={"non-scaling-stroke"} strokeLinejoin={"round"}></path>
                  {"\n      "}
                </svg>
                {"\n      "}
                {ok(v.hover?.on) ? (
                  <>
                    {"\n        "}
                    <div style={S(`position:absolute;top:0;bottom:0;left:${a(v.hover?.x)};width:1px;background:var(--kb-ana, #163300);pointer-events:none`)}></div>
                    {"\n        "}
                    <div style={S(`position:absolute;top:8px;left:${a(v.hover?.x)};transform:translateX(${a(v.hover?.tx)});pointer-events:none;background:#0E0F0C;color:#fff;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:4px;min-width:150px;box-shadow:0 10px 30px rgba(14,15,12,.25)`)}>
                      {"\n          "}
                      <span style={S("font-size:13px;color:#C9CCC5")}>
                        {c(v.hover?.label)}
                      </span>
                      {"\n          "}
                      <span style={S("font-size:15px;font-weight:600")}>
                        {c(v.hover?.a)}
                        {" görüntüleme"}
                      </span>
                      {"\n          "}
                      <span style={S("font-size:14px;color:var(--kb-vurgu, #9FE870);font-weight:600")}>
                        {c(v.hover?.b)}
                        {" okuyucu"}
                      </span>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;justify-content:space-between;font-size:13px;color:#6A6C6A")}>
                <span>
                  {c(v.chart?.from)}
                </span>
                <span>
                  {c(v.chart?.to)}
                </span>
              </div>
              {"\n  "}
            </section>
            {ok(v.statMagaza?.var) ? (
              <section className={cx("kb-ist-magaza")} aria-label={"Uygulama mağazaları"}>
                <div className={cx("kb-ist-magaza-ust")}>
                  <h2>{"Uygulama mağazaları"}</h2>
                  <button type={"button"} onClick={v.statMagaza?.git}>{"Mobil uygulama"}</button>
                </div>
                <div className={cx("kb-ist-magaza-toplam")}>
                  <span>{"Toplam indirme"}</span>
                  <b>{c(v.statMagaza?.toplam)}</b>
                  {v.statMagaza?.son30 ? <span>{c(v.statMagaza?.son30)}</span> : null}
                </div>
                <ul className={cx("kb-ist-magaza-liste")}>
                  {L(v.statMagaza?.items).map(($m_s, __kms) => (
                    <li key={__kms}>
                      <img src={$m_s?.logo} alt={""} width={36} height={36} />
                      <span className={cx("kb-ist-magaza-ad")}>
                        <b>{c($m_s?.ad)}</b>
                        {$m_s?.alt ? <span>{c($m_s?.alt)}</span> : null}
                      </span>
                      <span className={cx("kb-ist-magaza-sayi")}>{c($m_s?.n)}</span>
                      {$m_s?.puan ? <span className={cx("kb-ist-magaza-puan")}>{"★ " + c($m_s?.puan)}</span> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:18px")}>
                  {"\n      "}
                  <h2 style={S("margin:0;font-size:18px;font-weight:600")}>
                    {"Trafik kaynakları"}
                  </h2>
                  {"\n      "}
                  {L(v.sources).map(($s_18, __k18) => (
                    <F key={__k18}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n          "}
                        <div style={S("display:flex;justify-content:space-between;font-size:15px")}>
                          <span style={S("font-weight:500")}>
                            {c($s_18?.label)}
                          </span>
                          <span style={S("font-weight:600;font-variant-numeric:tabular-nums")}>
                            {c($s_18?.pct)}
                          </span>
                        </div>
                        {"\n          "}
                        <div style={S("height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                          <div style={S(`height:100%;width:${a($s_18?.pct)};background:${a($s_18?.c)};border-radius:999px;transition:width .6s cubic-bezier(.2,.8,.2,1)`)}></div>
                        </div>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </section>
            )}
            </div>
            {"\n\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px;align-items:stretch")}>
              {"\n    "}
              <section className={cx("geo-map")} style={S("grid-column:span 2;background:var(--kb-notr-acik, #F6F7F4);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:16px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap")}>
                  <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1;font-weight:400")}>
                      {"Şehirlere göre okunma"}
                    </h2>
                    <span style={S("font-size:14px;color:#454745")}>
                      {c(v.geo?.sub)}
                    </span>
                  </div>
                  {L(v.geo?.modlar).length ? (
                    <div role={"radiogroup"} aria-label={"İl ölçüsü"} style={S("display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgba(14,15,12,.08)")}>
                      {L(v.geo?.modlar).map(($m_g, __kg) => (
                        <F key={__kg}>
                          <button type={"button"} role={"radio"} aria-checked={$m_g?.on} onClick={$m_g?.pick} style={S(`height:32px;padding:0 14px;border-radius:999px;border:0;font:inherit;font-size:13px;font-weight:600;cursor:pointer;background:${a($m_g?.bg)};color:${a($m_g?.fg)}`)}>
                            {c($m_g?.label)}
                          </button>
                        </F>
                      ))}
                    </div>
                  ) : null}
                  <div style={S("display:flex;align-items:center;gap:6px;font-size:12px;color:#454745")}>
                    <span>
                      {"Az"}
                    </span>
                    {L(v.geo?.legend).map(($c_9, __k9) => (
                      <F key={__k9}>
                        <span style={S(`width:22px;height:10px;border-radius:999px;background:${a($c_9?.c)}`)}></span>
                      </F>
                    ))}
                    <span>
                      {"Çok"}
                    </span>
                  </div>
                </div>
                {"\n      "}
                {ok(v.geo?.ready) ? (
                  <>
                    {"\n        "}
                    <div onMouseLeave={v.geo?.leave} style={S("position:relative")}>
                      {"\n          "}
                      <svg viewBox={v.geo?.vb} role={"img"} aria-label={"Türkiye haritası: illere göre okunma"} style={S("display:block;width:100%;height:auto")}>
                        {L(v.geo?.paths).map(($p_10, __k10) => (
                          <F key={__k10}>
                            <path d={$p_10?.d} strokeWidth={"1.2"} strokeLinejoin={"round"} onClick={$p_10?.open} onMouseEnter={$p_10?.enter} style={S(`cursor:pointer;transition:fill .2s;fill:${a($p_10?.fill)};stroke:var(--kb-notr-acik, #F6F7F4)`)}></path>
                          </F>
                        ))}
                      </svg>
                      {"\n          "}
                      <div style={S(`position:absolute;left:12px;bottom:8px;min-height:44px;padding:8px 14px;border-radius:14px;background:#0E0F0C;color:#fff;display:flex;flex-direction:column;justify-content:center;pointer-events:none;opacity:${a(v.geo?.tipO)};transition:opacity .15s`)}>
                        <span style={S("font-size:14px;font-weight:700")}>
                          {c(v.geo?.tipName)}
                        </span>
                        <span style={S("font-size:13px;color:var(--kb-vurgu, #9FE870);font-weight:600")}>
                          {c(v.geo?.tipVal)}
                        </span>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.geo?.loading) ? (
                  <>
                    <div style={S("height:240px;display:grid;place-items:center;font-size:14px;color:#6A6C6A")}>
                      {"Harita yükleniyor…"}
                    </div>
                  </>
                ) : null}
                {"\n      "}
                <span style={S("font-size:13px;color:#6A6C6A")}>
                  {"Ayrıntı için bir ile tıkla."}
                </span>
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:var(--kb-notr-acik, #F6F7F4);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:14px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1;font-weight:400")}>
                    {"İlk 6 şehir"}
                  </h2>
                  <span style={S("font-size:14px;color:#454745")}>
                    {"Okunma ve toplamdaki pay"}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:4px")}>
                  {L(v.geo?.top).map(($r_11, __k11) => (
                    <F key={__k11}>
                      <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={$r_11?.open} style={S(`display:flex;align-items:center;gap:12px;padding:8px 10px;margin:0 -10px;border-radius:14px;cursor:${a($r_11?.cur)}`)}>
                        <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($r_11?.rb)};color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:13px;font-weight:800;flex:none`)}>
                          {c($r_11?.r)}
                        </span>
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          <div style={S("display:flex;justify-content:space-between;gap:8px;font-size:15px")}>
                            <span style={S("font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($r_11?.name)}
                            </span>
                            <span style={S("color:#454745;white-space:nowrap;font-variant-numeric:tabular-nums")}>
                              <b style={S("color:#0E0F0C")}>
                                {c($r_11?.n)}
                              </b>
                              {" · "}
                              {c($r_11?.p)}
                            </span>
                          </div>
                          <div style={S("height:6px;border-radius:999px;background:var(--kb-notr-koyu, #E2E7DD);overflow:hidden")}>
                            <div style={S(`height:100%;width:${a($r_11?.w)};background:var(--kb-ana, #163300);border-radius:999px;transition:width .5s ease`)}></div>
                          </div>
                        </div>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("grid-column:1 / -1;background:var(--kb-notr-acik, #F6F7F4);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:16px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:2px")}>
                  <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1.1;font-weight:400")}>
                    {"Ülkelere göre giriş"}
                  </h2>
                  <span style={S("font-size:14px;color:#454745")}>
                    {c(v.geo?.cSub)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:4px 32px")}>
                  {L(v.geo?.countries).map(($r_12, __k12) => (
                    <F key={__k12}>
                      <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={$r_12?.open} style={S(`display:flex;align-items:center;gap:12px;padding:8px 10px;margin:0 -10px;border-radius:14px;cursor:${a($r_12?.cur)}`)}>
                        <span style={S("width:32px;height:32px;border-radius:999px;background:var(--kb-notr-koyu, #E2E7DD);color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:11px;font-weight:800;flex:none;overflow:hidden")}>
                          {ok($r_12?.hasFlag) ? (
                            <>
                              <img src={$r_12?.flag} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                            </>
                          ) : null}
                          {ok($r_12?.noFlag) ? (
                            <>
                              {c($r_12?.code)}
                            </>
                          ) : null}
                        </span>
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          <div style={S("display:flex;justify-content:space-between;gap:8px;font-size:15px")}>
                            <span style={S("font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($r_12?.name)}
                            </span>
                            <span style={S("color:#454745;white-space:nowrap;font-variant-numeric:tabular-nums")}>
                              <b style={S("color:#0E0F0C")}>
                                {c($r_12?.n)}
                              </b>
                              {" · "}
                              {c($r_12?.p)}
                            </span>
                          </div>
                          <div style={S("height:6px;border-radius:999px;background:var(--kb-notr-koyu, #E2E7DD);overflow:hidden")}>
                            <div style={S(`height:100%;width:${a($r_12?.w)};background:var(--kb-ana, #163300);border-radius:999px;transition:width .5s ease`)}></div>
                          </div>
                        </div>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n    "}
              </section>
              {"\n  "}
            </div>
            {"\n  "}
            {ok(v.geo?.cd?.open) ? (
              <>
                {"\n    "}
                <div data-flow={"1"} onClick={v.geo?.cd?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:16px")}>
                  {"\n      "}
                  <div className={cx("kb-pencere")} onClick={v.geo?.cd?.stop} role={"dialog"} aria-label={v.geo?.cd?.name} style={S("width:100%;max-width:480px;max-height:calc(100dvh - 32px);overflow:auto;background:#fff;border-radius:32px;padding:24px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .2s ease both")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:flex-start;gap:12px;flex:none")}>
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1")}>
                          {c(v.geo?.cd?.name)}
                        </span>
                        <span style={S("font-size:14px;color:#454745")}>
                          {c(v.geo?.cd?.sub)}
                        </span>
                      </div>
                      <button onClick={v.geo?.cd?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                          <path d={"M6 6l12 12M18 6 6 18"}></path>
                        </svg>
                      </button>
                    </div>
                    {"\n        "}
                    <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:none")}>
                      {L(v.geo?.cd?.kpis).map(($k_13, __k13) => (
                        <F key={__k13}>
                          <div style={S(`padding:16px;border-radius:18px;background:${a($k_13?.bg)};color:${a($k_13?.fg)};display:flex;flex-direction:column;gap:2px;min-width:0`)}>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                              {c($k_13?.v)}
                            </span>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {c($k_13?.k)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:20px;background:var(--kb-notr-acik, #F6F7F4);flex:none")}>
                      <span style={S("font-size:14px;font-weight:700")}>
                        {"En çok okunan kategoriler"}
                      </span>
                      {L(v.geo?.cd?.topics).map(($t_14, __k14) => (
                        <F key={__k14}>
                          <div style={S("display:flex;flex-direction:column;gap:6px")}>
                            <div style={S("display:flex;justify-content:space-between;font-size:14px")}>
                              <span style={S("font-weight:600")}>
                                {c($t_14?.name)}
                              </span>
                              <span style={S("color:#454745")}>
                                {c($t_14?.p)}
                              </span>
                            </div>
                            <div style={S("height:6px;border-radius:999px;background:var(--kb-notr-koyu, #E2E7DD);overflow:hidden")}>
                              <div style={S(`height:100%;width:${a($t_14?.p)};background:var(--kb-ana, #163300);border-radius:999px`)}></div>
                            </div>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:20px;background:var(--kb-notr-acik, #F6F7F4);flex:none")}>
                      <span style={S("font-size:14px;font-weight:700")}>
                        {"Cihazlar"}
                      </span>
                      <div style={S("display:flex;height:10px;border-radius:999px;overflow:hidden;gap:3px")}>
                        {L(v.geo?.cd?.devices).map(($d_15, __k15) => (
                          <F key={__k15}>
                            <div style={S(`width:${a($d_15?.p)};background:${a($d_15?.c)};border-radius:999px`)}></div>
                          </F>
                        ))}
                      </div>
                      <div style={S("display:flex;gap:14px;flex-wrap:wrap")}>
                        {L(v.geo?.cd?.devices).map(($d_16, __k16) => (
                          <F key={__k16}>
                            <span style={S("display:inline-flex;align-items:center;gap:6px;font-size:13px")}>
                              <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($d_16?.c)}`)}></span>
                              {c($d_16?.label)}
                              {" "}
                              <b>
                                {c($d_16?.p)}
                              </b>
                            </span>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:4px;flex:none")}>
                      <span style={S("font-size:14px;font-weight:700;padding-bottom:4px")}>
                        {"Bu şehirde en çok okunanlar"}
                      </span>
                      {L(v.geo?.cd?.news).map(($n_17, __k17) => (
                        <F key={__k17}>
                          <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$n_17?.open} style={S("display:flex;align-items:center;gap:12px;padding:10px;margin:0 -10px;border-radius:14px;cursor:pointer")}>
                            <span style={S("width:28px;height:28px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:12px;font-weight:800;flex:none")}>
                              {c($n_17?.r)}
                            </span>
                            <span style={S("flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                              {c($n_17?.title)}
                            </span>
                            <span style={S("font-size:14px;font-weight:700;flex:none")}>
                              {c($n_17?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:20px")}>
              {"\n    "}
              {ok(v.statMagaza?.var) ? (
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:18px")}>
                  {"\n      "}
                  <h2 style={S("margin:0;font-size:18px;font-weight:600")}>
                    {"Trafik kaynakları"}
                  </h2>
                  {"\n      "}
                  {L(v.sources).map(($s_18, __k18) => (
                    <F key={__k18}>
                      {"\n        "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n          "}
                        <div style={S("display:flex;justify-content:space-between;font-size:15px")}>
                          <span style={S("font-weight:500")}>
                            {c($s_18?.label)}
                          </span>
                          <span style={S("font-weight:600;font-variant-numeric:tabular-nums")}>
                            {c($s_18?.pct)}
                          </span>
                        </div>
                        {"\n          "}
                        <div style={S("height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                          <div style={S(`height:100%;width:${a($s_18?.pct)};background:${a($s_18?.c)};border-radius:999px;transition:width .6s cubic-bezier(.2,.8,.2,1)`)}></div>
                        </div>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </section>
              ) : null}
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:18px")}>
                {"\n      "}
                <h2 style={S("margin:0;font-size:18px;font-weight:600")}>
                  {"Konulara göre okunma"}
                </h2>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:20px")}>
                  {"\n        "}
                  <svg width={"140"} height={"140"} viewBox={"0 0 42 42"} style={S("flex:none;transform:rotate(-90deg)")}>
                    {"\n          "}
                    {L(v.donut).map(($d_19, __k19) => (
                      <F key={__k19}>
                        {"\n            "}
                        <circle cx={"21"} cy={"21"} r={"15.9"} fill={"none"} style={{ stroke: $d_19?.c }} strokeWidth={"6"} strokeDasharray={$d_19?.dash} strokeDashoffset={$d_19?.off}></circle>
                        {"\n          "}
                      </F>
                    ))}
                    {"\n        "}
                  </svg>
                  {"\n        "}
                  <div style={S("flex:1;display:flex;flex-direction:column;gap:8px")}>
                    {"\n          "}
                    {L(v.donut).filter(($d) => !!$d?.label).map(($d_20, __k20) => (
                      <F key={__k20}>
                        {"\n            "}
                        <div style={S("display:flex;align-items:center;gap:8px;font-size:14px")}>
                          <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($d_20?.c)};flex:none`)}></span>
                          <span style={S("flex:1")}>
                            {c($d_20?.label)}
                          </span>
                          <span style={S("font-weight:600")}>
                            {c($d_20?.pct)}
                          </span>
                        </div>
                        {"\n          "}
                      </F>
                    ))}
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:18px")}>
                {"\n      "}
                <h2 style={S("margin:0;font-size:18px;font-weight:600")}>
                  {"Cihazlar"}
                </h2>
                {"\n      "}
                <div style={S("display:flex;height:16px;border-radius:999px;overflow:hidden;gap:3px")}>
                  {"\n        "}
                  {L(v.devices).map(($d_21, __k21) => (
                    <F key={__k21}>
                      <div style={S(`width:${a($d_21?.pct)};background:${a($d_21?.c)}`)}></div>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                {L(v.devices).map(($d_22, __k22) => (
                  <F key={__k22}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:10px;font-size:15px")}>
                      <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($d_22?.c)}`)}></span>
                      <span style={S("flex:1")}>
                        {c($d_22?.label)}
                      </span>
                      <span style={S("font-weight:600")}>
                        {c($d_22?.pct)}
                      </span>
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n      "}
                {ok(v.appKatVar) ? (
                  <>
                    <div style={S("margin-top:auto;padding:14px 16px;border-radius:16px;background:var(--kb-notr, #EDF0EA);font-size:14px;line-height:1.45;color:#454745")}>
                      {"Uygulama kullanıcıları ortalama "}
                      <b style={S("color:#0E0F0C")}>
                        {c(v.appKat)}
                      </b>
                      {" daha uzun okuyor."}
                    </div>
                  </>
                ) : null}
                {"\n    "}
              </section>

              {"\n  "}
            </div>
            {"\n\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                {"\n      "}
                <h2 style={S("margin:0;padding:16px 16px 8px;font-size:18px;font-weight:600")}>
                  {"En çok okunan haberler"}
                </h2>
                {"\n      "}
                {L(v.topNews).map(($t_23, __k23) => (
                  <F key={__k23}>
                    {"\n        "}
                    <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$t_23?.open} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;cursor:pointer")}>
                      {"\n          "}
                      <span style={S("width:32px;font-size:18px;font-weight:800;color:#6A6C6A;font-variant-numeric:tabular-nums")}>
                        {c($t_23?.rank)}
                      </span>
                      {"\n          "}
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        {"\n            "}
                        <div style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($t_23?.title)}
                        </div>
                        {"\n            "}
                        <div style={S("font-size:13px;color:#454745")}>
                          {c($t_23?.topic)}
                          {" · "}
                          {c($t_23?.author)}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("width:120px;display:flex;flex-direction:column;gap:6px;align-items:flex-end")}>
                        {"\n            "}
                        <span style={S("font-size:15px;font-weight:600;font-variant-numeric:tabular-nums")}>
                          {c($t_23?.views)}
                        </span>
                        {"\n            "}
                        <div style={S("width:100%;height:6px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                          <div style={S(`height:100%;width:${a($t_23?.w)};background:var(--kb-ana, #163300);border-radius:999px`)}></div>
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </section>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                {"\n      "}
                <h2 style={S("margin:0;padding:16px 16px 8px;font-size:18px;font-weight:600")}>
                  {"Öne çıkan yazarlar"}
                </h2>
                {"\n      "}
                {L(v.topAuthors).map(($a_24, __k24) => (
                  <F key={__k24}>
                    {"\n        "}
                    <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$a_24?.open} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;cursor:pointer")}>
                      {"\n          "}
                      <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($a_24?.color)};display:grid;place-items:center;font-weight:700;color:var(--kb-ana, #163300);flex:none`)}>
                        {c($a_24?.initials)}
                      </span>
                      {"\n          "}
                      <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c($a_24?.name)}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c($a_24?.role)}
                        </span>
                      </div>
                      {"\n          "}
                      <span style={S("font-size:15px;font-weight:600;font-variant-numeric:tabular-nums")}>
                        {c($a_24?.reads)}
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
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
