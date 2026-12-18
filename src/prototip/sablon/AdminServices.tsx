// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminServices.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminServicesSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminServices" precedence="dc">{"\n@keyframes svIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n@keyframes svSpin{to{transform:rotate(360deg)}}\n@keyframes svPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}\n@media(max-width:760px){.sv-simge{width:72px!important;height:72px!important}.sv-govde{padding:24px 18px 40px!important;gap:22px!important}.sv-govde h1{font-size:40px!important}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {ok(v.isList) ? (
        <>
          {"\n"}
          <div style={S("display:flex;flex-direction:column;gap:28px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
            {"\n  "}
            {L(v.groups).map(($g_1, __k1) => (
              <F key={__k1}>
                {"\n    "}
                <div style={S("display:flex;flex-direction:column;gap:14px")}>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:12px;min-height:40px")}>
                    <span style={S("flex:1;font-size:14px;font-weight:600;color:#454745")}>
                      {c($g_1?.title)}
                    </span>
                    {ok($g_1?.hasAdd) ? (
                      <>
                        <button className={cx(H("hover", "background:#80E142"))} onClick={$g_1?.add} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {c($g_1?.addLabel)}
                        </button>
                      </>
                    ) : null}
                  </div>
                  {"\n      "}
                  {ok($g_1?.empty) ? (
                    <>
                      <div style={S("padding:28px 20px;border-radius:24px;background:#F6F7F4;text-align:center;font-size:15px;color:#454745")}>
                        {c($g_1?.emptyTxt)}
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:16px;align-items:stretch")}>
                    {"\n        "}
                    {L($g_1?.items).map(($c_2, __k2) => (
                      <F key={__k2}>
                        {"\n          "}
                        <section className={cx(H("hover", "transform:translateY(-2px);box-shadow:0 10px 30px rgba(14,15,12,.08)"))} onClick={$c_2?.open} style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:14px;min-height:232px;cursor:pointer;transition:transform .2s,box-shadow .2s")}>
                          {"\n            "}
                          <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                            {"\n              "}
                            <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($c_2?.tint)};color:#163300;display:grid;place-items:center;flex:none;overflow:hidden`)}>
                              {ok($c_2?.hasLogo) ? (
                                <>
                                  <span style={S(`width:100%;height:100%;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;border-radius:999px;background-image:url(${a($c_2?.logo)});background-size:70%;background-repeat:no-repeat;background-position:center`)}></span>
                                </>
                              ) : null}
                              {ok($c_2?.noLogo) ? (
                                <>
                                  <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$c_2?.icon}></path>
                                  </svg>
                                </>
                              ) : null}
                            </span>
                            {"\n              "}
                            <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($c_2?.sBg)};color:${a($c_2?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap`)}>
                              <span style={S(`width:7px;height:7px;border-radius:999px;background:${a($c_2?.sFg)}`)}></span>
                              {c($c_2?.status)}
                            </span>
                            {"\n            "}
                          </div>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:4px")}>
                            <span style={S("font-size:18px;font-weight:600")}>
                              {c($c_2?.name)}
                            </span>
                          </div>
                          {"\n            "}
                          <div style={S("margin-top:auto;display:flex;align-items:center;gap:10px;padding-top:14px;border-top:1px solid #F0F1EE;min-height:44px")}>
                            {"\n              "}
                            {ok($c_2?.connected) ? (
                              <>
                                {"\n                "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                    {c($c_2?.provider)}
                                  </span>
                                  <span style={S("font-size:12px;color:#6A6C6A")}>
                                    {c($c_2?.meta)}
                                  </span>
                                </span>
                                {"\n                "}
                                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#454745"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M9 6l6 6-6 6"}></path>
                                </svg>
                                {"\n              "}
                              </>
                            ) : null}
                            {"\n              "}
                            {ok($c_2?.notConnected) ? (
                              <>
                                {"\n                "}
                                <span style={S("flex:1;font-size:13px;color:#6A6C6A")}>
                                  {c($c_2?.optCount)}
                                  {" sağlayıcı seçeneği"}
                                </span>
                                {"\n                "}
                                <button className={cx(H("hover", "background:#80E142"))} onClick={$c_2?.connect} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                                  {"Bağla"}
                                </button>
                                {"\n              "}
                              </>
                            ) : null}
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </section>
                        {"\n        "}
                      </F>
                    ))}
                    {"\n      "}
                  </div>
                  {"\n    "}
                </div>
                {"\n  "}
              </F>
            ))}
            {"\n"}
          </div>
          {"\n"}
        </>
      ) : null}
      {"\n\n"}
      {ok(v.isDetail) ? (
        <>
          {"\n"}
          <div style={S("display:flex;flex-direction:column;gap:20px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
              {"\n    "}
              <span style={S(`width:56px;height:56px;border-radius:999px;background:${a(v.d?.tint)};color:#163300;display:grid;place-items:center;flex:none;overflow:hidden`)}>
                {ok(v.d?.hasLogo) ? (
                  <>
                    <span style={S(`width:100%;height:100%;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;border-radius:999px;background-image:url(${a(v.d?.logo)});background-size:70%;background-repeat:no-repeat;background-position:center`)}></span>
                  </>
                ) : null}
                {ok(v.d?.noLogo) ? (
                  <>
                    <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={v.d?.icon}></path>
                    </svg>
                  </>
                ) : null}
              </span>
              {"\n    "}
              <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px")}>
                <span style={S("font-family:Wise,Inter,sans-serif;font-size:36px;line-height:1")}>
                  {c(v.d?.name)}
                </span>
              </div>
              {"\n    "}
              {/* 38: anahtar klavyeyle de çalışır (role=switch) */}
              <button type={"button"} role={"switch"} aria-checked={!!v.d?.acik} aria-label={c(v.d?.name) + ": " + c(v.d?.activeLabel)} onClick={v.d?.toggle} style={S("display:flex;align-items:center;gap:10px;height:44px;padding:0 8px 0 16px;border-radius:999px;border:none;background:#F6F7F4;cursor:pointer;font-family:inherit;color:inherit")}>
                <span style={S("font-size:14px;font-weight:600")}>
                  {c(v.d?.activeLabel)}
                </span>
                <span style={S(`display:block;width:44px;height:26px;border-radius:999px;background:${a(v.d?.track)};padding:3px;transition:background .25s;flex:none`)}>
                  <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a(v.d?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                </span>
              </button>
              {"\n    "}
              {/* 35: Sına, Düzenle (açılır pencere) ve Kaldır yalnız simge */}
              {ok(v.d?.saglayicili) ? (
                <>
                  <button type={"button"} onClick={v.d?.test} aria-label={"Hepsini test et"} title={"Sına"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#9FE870;color:#163300;cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"}></path>
                    </svg>
                  </button>
                </>
              ) : null}
              {ok(v.d?.duzenlenir) ? (
                <>
                  <button type={"button"} onClick={v.d?.edit} aria-label={"Düzenle"} title={"Bağlantı bilgilerini düzenle"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"}></path>
                    </svg>
                  </button>
                </>
              ) : null}
              {"\n    "}
              {/* 36: yerleşik serviste "kaldır" yok (açık/kapalı anahtarı yeter) */}
              {ok(v.d?.saglayicili) ? (
                <button type={"button"} onClick={v.d?.disconnect} aria-label={"Bağlantıyı kes"} title={"Bağlantıyı kes"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;cursor:pointer;display:grid;place-items:center;flex:none")}>
                  <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"}></path>
                  </svg>
                </button>
              ) : null}
              {"\n  "}
            </section>
            {"\n  "}
            {ok(v.d?.sekmeli) ? (
              <>
                <Dc ad="SaglayiciSekmeleri" db={v.d?.db} api={v.d?.api} idler={v.d?.idler} sekme={v.d?.sekme} sec={v.d?.sekmeSec} duzenle={v.d?.duzenle} />
              </>
            ) : null}
            {"\n  "}
            {ok(v.d?.genelSekme) ? (
              <>
                {ok(v.d?.isPiyasa) ? (
                  <>
                    {/* 31: sitede gösterilen kurlar, pariteler, altın ve kripto; şerit */}
                    <Dc ad="PiyasaGosterimi" db={v.d?.db} api={v.d?.api} />
                  </>
                ) : null}
                {ok(v.d?.isAI) ? (
                  <>
                    {/* 38: tek durum satırı — çalışıyor mu, değilse neden ve tek düğme */}
                    <Dc ad="AiDurumu" api={v.d?.api} db={v.d?.db} bagla={v.d?.aiBagla} sina={v.d?.test} />
                    <Dc ad="AiGorevleri" api={v.d?.api} />
                    {"\n  "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px")}>
                      {"\n    "}
                      {L(v.d?.aiKpis).map(($k_3, __k3) => (
                        <F key={__k3}>
                          <div style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:18px;display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c($k_3?.k)}
                            </span>
                            <span style={S("font-size:24px;font-weight:800;letter-spacing:-0.02em")}>
                              {c($k_3?.v)}
                            </span>
                            {ok($k_3?.hasBar) ? (
                              <>
                                <div style={S("height:6px;border-radius:999px;background:#EDF0EA;overflow:hidden")}>
                                  <div style={S(`height:100%;width:${a($k_3?.w)};background:${a($k_3?.c)};border-radius:999px`)}></div>
                                </div>
                              </>
                            ) : null}
                            <span style={S("font-size:12px;color:#6A6C6A")}>
                              {c($k_3?.d)}
                            </span>
                          </div>
                        </F>
                      ))}
                      {"\n  "}
                    </div>
                    {"\n  "}
                    <div style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:16px 18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap")}>
                      <span style={S("width:40px;height:40px;border-radius:999px;background:#FFF1D1;color:#6B4500;display:grid;place-items:center;flex:none;font-weight:800")}>
                        {"!"}
                      </span>
                      <span style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c(v.d?.reviewTitle)}
                        </span>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c(v.d?.reviewSub)}
                        </span>
                      </span>
                      <button onClick={v.d?.reviewGo} style={S("height:38px;padding:0 16px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"İncele"}
                      </button>
                    </div>
                    {"\n  "}
                    <div style={S("display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start")}>
                      {"\n    "}
                      <section style={S("flex:2 1 460px;min-width:0;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px")}>
                        {"\n      "}
                        <div style={S("padding:16px 16px 6px;font-size:18px;font-weight:600")}>
                          {"İşlenen haberler"}
                        </div>
                        {"\n      "}
                        {L(v.d?.done).map(($p_4, __k4) => (
                          <F key={__k4}>
                            {"\n        "}
                            <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$p_4?.open} style={S("width:100%;display:flex;flex-direction:column;gap:8px;padding:14px 16px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left")}>
                              {"\n          "}
                              <div style={S("display:flex;align-items:center;gap:10px;width:100%")}>
                                <span style={S(`width:38px;height:38px;border-radius:12px;background:${a($p_4?.sBg)};color:${a($p_4?.sFg)};display:grid;place-items:center;font-size:15px;font-weight:800;flex:none`)}>
                                  {c($p_4?.score)}
                                </span>
                                <span style={S("flex:1;min-width:0;font-size:14px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($p_4?.title)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap")}>
                                  {c($p_4?.time)}
                                </span>
                              </div>
                              {"\n          "}
                              <div style={S("display:flex;gap:6px;flex-wrap:wrap;padding-left:48px")}>
                                {L($p_4?.tags).map(($t_5, __k5) => (
                                  <F key={__k5}>
                                    <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($t_5?.bg)};color:${a($t_5?.fg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                                      {c($t_5?.l)}
                                    </span>
                                  </F>
                                ))}
                              </div>
                              {"\n          "}
                              <span style={S("padding-left:48px;font-size:13px;line-height:1.45;color:#454745")}>
                                {c($p_4?.insta)}
                              </span>
                              {"\n        "}
                            </button>
                            {"\n      "}
                          </F>
                        ))}
                        {"\n    "}
                      </section>
                      {"\n    "}
                      <section style={S("flex:1 1 300px;min-width:0;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px")}>
                        {"\n      "}
                        <div style={S("padding:16px 16px 6px;display:flex;align-items:center;gap:10px")}>
                          <span style={S("flex:1;font-size:18px;font-weight:600")}>
                            {"İş kuyruğu"}
                          </span>
                          <span style={S("height:26px;padding:0 10px;border-radius:999px;background:#FFF1D1;color:#6B4500;font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap;flex:none")}>
                            {c(v.d?.qCount)}
                          </span>
                          <button onClick={v.d?.runQueue} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:13px;font-weight:600;cursor:pointer")}>
                            {"Şimdi işle"}
                          </button>
                        </div>
                        {"\n      "}
                        {L(v.d?.queue).map(($q_6, __k6) => (
                          <F key={__k6}>
                            {"\n        "}
                            <div style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px")}>
                              <span style={S(`width:36px;height:36px;border-radius:999px;background:${a($q_6?.bg)};display:grid;place-items:center;flex:none`)}>
                                {ok($q_6?.running) ? (
                                  <>
                                    <span style={S("width:14px;height:14px;border-radius:999px;border:2px solid #C9CCC5;border-top-color:#163300;animation:svSpin .7s linear infinite")}></span>
                                  </>
                                ) : null}
                                {ok($q_6?.waiting) ? (
                                  <>
                                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#6B4500"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"}></path>
                                    </svg>
                                  </>
                                ) : null}
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($q_6?.title)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A")}>
                                  {c($q_6?.meta)}
                                </span>
                              </span>
                            </div>
                            {"\n      "}
                          </F>
                        ))}
                        {"\n      "}
                        {ok(v.d?.qEmpty) ? (
                          <>
                            <div style={S("padding:24px 16px;font-size:14px;color:#6A6C6A")}>
                              {"Kuyruk boş."}
                            </div>
                          </>
                        ) : null}
                        {"\n    "}
                      </section>
                      {"\n  "}
                    </div>
                    {"\n"}
                  </>
                ) : null}
                {"\n\n  "}
                {ok(v.d?.yerlesikKey) && (
                  <Dc ad="YerlesikServis" anahtar={v.d?.yerlesikKey} api={v.d?.api} />
                )}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px")}>
                  {"\n    "}
                  {L(v.d?.stats).map(($s_7, __k7) => (
                    <F key={__k7}>
                      <div style={S("background:#fff;border:1px solid #E8EAE5;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:6px")}>
                        <span style={S("display:flex;align-items:center;gap:10px;font-size:13px;color:#454745;font-weight:600")}>
                          <span aria-hidden={"true"} style={S(`width:36px;height:36px;border-radius:12px;background:${a($s_7?.tint)};color:#163300;display:grid;place-items:center;flex:none`)}>
                            <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$s_7?.ic}></path>
                            </svg>
                          </span>
                          {c($s_7?.k)}
                        </span>
                        <span style={S("font-size:26px;font-weight:800;letter-spacing:-0.03em")}>
                          {c($s_7?.v)}
                        </span>
                        <span style={S(`font-size:12px;color:${a($s_7?.dc)}`)}>
                          {c($s_7?.d)}
                        </span>
                      </div>
                    </F>
                  ))}
                  {"\n  "}
                </div>
                {"\n  "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px;align-items:start")}>
                  {"\n    "}
                  <div style={S("display:flex;flex-direction:column;gap:16px")}>
                    {"\n    "}
                    {ok(v.d?.saglayiciListesi) ? (
                    <>
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:16px")}>
                      {"\n      "}
                      <div style={S("display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap")}>
                        <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-size:18px;font-weight:600")}>
                            {"Sağlayıcılar"}
                          </span>
                        </div>
                        {ok(v.d?.gecisVar) ? (
                          <>
                            <button type={"button"} onClick={v.d?.gecis} style={S("height:42px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {c(v.d?.gecisEtiket)}
                            </button>
                          </>
                        ) : null}
                        {ok(v.d?.yedekEklenir) ? (
                          <>
                            <button onClick={v.d?.addProv} style={S("height:42px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {"+ Yedek sağlayıcı"}
                            </button>
                          </>
                        ) : null}
                      </div>
                      {"\n      "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n        "}
                        {L(v.d?.provs).map(($p_8, __k8) => (
                          <F key={__k8}>
                            {"\n          "}
                            <div draggable={"true"} onDragStart={$p_8?.dragStart} onDragOver={$p_8?.dragOver} onDrop={$p_8?.drop} onDragEnd={$p_8?.dragEnd} style={S(`display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;border:2px solid ${a($p_8?.bd)};background:${a($p_8?.bg)};cursor:grab;opacity:${a($p_8?.op)};transition:border-color .15s,background .15s`)}>
                              {"\n            "}
                              <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"#868685"}>
                                <circle cx={"9"} cy={"6"} r={"1.6"}></circle>
                                <circle cx={"15"} cy={"6"} r={"1.6"}></circle>
                                <circle cx={"9"} cy={"12"} r={"1.6"}></circle>
                                <circle cx={"15"} cy={"12"} r={"1.6"}></circle>
                                <circle cx={"9"} cy={"18"} r={"1.6"}></circle>
                                <circle cx={"15"} cy={"18"} r={"1.6"}></circle>
                              </svg>
                              {"\n            "}
                              <span style={S(`width:26px;height:26px;border-radius:999px;background:${a($p_8?.nBg)};color:${a($p_8?.nFg)};display:grid;place-items:center;font-size:12px;font-weight:800;flex:none`)}>
                                {c($p_8?.n)}
                              </span>
                              {"\n            "}
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($p_8?.name)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A")}>
                                  {c($p_8?.meta)}
                                </span>
                              </span>
                              {"\n            "}
                              <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($p_8?.rBg)};color:${a($p_8?.rFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                                {c($p_8?.role)}
                              </span>
                              {"\n            "}
                              {ok($p_8?.duzenlenir) ? (
                                <>
                                  <button onClick={$p_8?.edit} title={"Anahtarı düzenle"} style={S("width:34px;height:34px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                                    <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M4 20h4L19 9l-4-4L4 16z"}></path>
                                    </svg>
                                  </button>
                                </>
                              ) : null}
                              {"\n            "}
                              {ok($p_8?.canRm) ? (
                                <>
                                  <button onClick={$p_8?.rm} title={"Kaldır"} style={S("width:34px;height:34px;border-radius:999px;border:none;background:transparent;color:#CB272F;cursor:pointer;flex:none;font-size:16px")}>
                                    {"×"}
                                  </button>
                                </>
                              ) : null}
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </F>
                        ))}
                        {"\n      "}
                      </div>
                      {"\n    "}
                    </section>
                    </>
                    ) : null}
                    {"\n    "}
                    {ok(v.d?.yedekGecis) ? (
                    <>
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                      {"\n      "}
                      <div style={S("padding:16px 16px 8px;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-size:18px;font-weight:600")}>
                          {"Yedeğe geçiş"}
                        </span>
                        <span style={S("font-size:14px;line-height:1.5;color:#454745")}>
                          {c(v.d?.foSummary)}
                        </span>
                      </div>
                      {"\n    "}
                    </section>
                    </>
                    ) : null}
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
      {ok(v.d?.ai?.open) ? (
        <>
          {"\n  "}
          <div data-flow={"1"} onClick={v.d?.ai?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.d?.ai?.stop} style={S("width:100%;max-width:760px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:svIn .3s ease both")}>
              {"\n      "}
              <div style={S("display:flex;align-items:flex-start;gap:14px")}>
                <span style={S(`width:56px;height:56px;border-radius:16px;background:${a(v.d?.ai?.sBg)};color:${a(v.d?.ai?.sFg)};display:grid;place-items:center;font-size:22px;font-weight:800;flex:none`)}>
                  {c(v.d?.ai?.score)}
                </span>
                <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                  <span style={S("font-size:18px;font-weight:700;line-height:1.3")}>
                    {c(v.d?.ai?.title)}
                  </span>
                  <span style={S("font-size:12px;color:#6A6C6A")}>
                    {c(v.d?.ai?.meta)}
                  </span>
                </div>
                <button onClick={v.d?.ai?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;font-size:16px;flex:none")}>
                  {"×"}
                </button>
              </div>
              {"\n      "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px")}>
                {"\n        "}
                <div style={S("background:#F6F7F4;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px")}>
                  <span style={S("font-size:12px;font-weight:700;color:#6A6C6A")}>
                    {"ÖNEM PUANI · "}
                    {c(v.d?.ai?.score)}
                    {"/10"}
                  </span>
                  <span style={S("font-size:14px;line-height:1.5")}>
                    {c(v.d?.ai?.why)}
                  </span>
                </div>
                {"\n        "}
                <div style={S("background:#F6F7F4;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px")}>
                  <span style={S(`font-size:12px;font-weight:700;color:${a(v.d?.ai?.kidC)}`)}>
                    {c(v.d?.ai?.kidT)}
                  </span>
                  <span style={S("font-size:14px;line-height:1.5")}>
                    {c(v.d?.ai?.kidWhy)}
                  </span>
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              {L(v.d?.ai?.texts).map(($t_9, __k9) => (
                <F key={__k9}>
                  {"\n        "}
                  <div style={S("background:#F6F7F4;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px")}>
                    <div style={S("display:flex;align-items:center;gap:8px")}>
                      <span style={S("flex:1;font-size:12px;font-weight:700;color:#6A6C6A")}>
                        {c($t_9?.k)}
                      </span>
                      <button onClick={$t_9?.copy} style={S("height:30px;padding:0 12px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:12px;font-weight:600;cursor:pointer")}>
                        {"Kopyala"}
                      </button>
                    </div>
                    <span style={S("font-size:14px;line-height:1.55;white-space:pre-line")}>
                      {c($t_9?.v)}
                    </span>
                  </div>
                  {"\n      "}
                </F>
              ))}
              {"\n      "}
              <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                <button onClick={v.d?.ai?.rerun} style={S("height:46px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                  {"Yeniden işle"}
                </button>
                <div style={S("flex:1")}></div>
                <button onClick={v.d?.ai?.goNews} style={S("height:46px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                  {"Habere git"}
                </button>
                <button onClick={v.d?.ai?.apply} style={S("height:46px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                  {"Habere uygula"}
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
      {ok(v.wz?.open) ? (
        <>
          {"\n  "}
          <div data-flow={"1"} role={"dialog"} aria-modal={"true"} aria-label={v.wz?.title} style={S(`position:fixed;inset:0;z-index:${a(v.wz?.z)};background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:svIn .3s ease both`)}>
            {"\n    "}
            <div data-step={v.wz?.stp?.key} style={S("flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column")}>
              {"\n"}
              <div className={cx("fl-head")} style={S("flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:12px;min-width:170px")}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.wz?.close} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                  {"\n        "}
                  <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                    {c(v.wz?.svc)}
                  </span>
                  {"\n      "}
                </div>
                {"\n      "}
                <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.wz?.stp?.total} aria-valuenow={v.wz?.stp?.now} aria-valuetext={v.wz?.stp?.text} style={S(`width:min(${a(v.wz?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                  {"\n        "}
                  <div style={S("position:relative;height:6px")}>
                    <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.wz?.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    <span style={S(`position:absolute;left:${a(v.wz?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                  </div>
                  {"\n        "}
                  <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                    <div style={S(`display:flex;justify-content:space-between;width:${a(v.wz?.stp?.sw)};transform:${a(v.wz?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                      {L(v.wz?.stp?.dots).map(($dt_10, __k10) => (
                        <F key={__k10}>
                          <span className={cx("fl-lab")} data-on={$dt_10?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_10?.lw)};color:${a($dt_10?.lc)};opacity:${a($dt_10?.op)};pointer-events:${a($dt_10?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                            {c($dt_10?.label)}
                          </span>
                        </F>
                      ))}
                    </div>
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("justify-self:end;min-width:170px")}></div>
                {"\n    "}
              </div>
              {"\n\n      "}
              <div className={cx("sv-govde")} style={S("flex:none;width:100%;box-sizing:border-box;max-width:880px;margin:auto;padding:40px 32px 60px;display:flex;flex-direction:column;gap:28px")}>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px")}>
                  {"\n          "}
                  {ok(v.wz?.icon) ? (
                    <>
                      {/* 31: adımın 3B simgesi (kurulum sihirbazıyla aynı dil) */}
                      <img className={cx("sv-simge")} src={v.wz?.icon} alt={""} width={"96"} height={"96"} style={S("width:96px;height:96px;object-fit:contain")} />
                    </>
                  ) : null}
                  <h1 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:56px;line-height:.92;font-weight:400;text-wrap:balance")}>
                    {c(v.wz?.title)}
                  </h1>
                  {ok(v.wz?.sub) ? (
                    <>
                      <p style={S("margin:0;max-width:560px;font-size:17px;line-height:1.5;color:#454745;text-wrap:balance")}>
                        {c(v.wz?.sub)}
                      </p>
                    </>
                  ) : null}
                  {"\n          \n        "}
                </div>
                {"\n\n        "}
                {ok(v.wz?.s1) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;animation:svIn .35s ease both")}>
                      {"\n            "}
                      {L(v.wz?.providers).map(($p_11, __k11) => (
                        <F key={__k11}>
                          {"\n              "}
                          <button className={cx(H("hover", "border-color:#163300"))} onClick={$p_11?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:24px;border:2px solid ${a($p_11?.ring)};background:${a($p_11?.bg)};text-align:left;cursor:pointer;transition:border-color .2s,background .2s`)}>
                            {"\n                "}
                            {ok($p_11?.hasLogo) ? (
                              <>
                                <span style={S(`width:48px;height:48px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;background-image:url(${a($p_11?.logo)});background-size:62%;background-repeat:no-repeat;background-position:center;flex:none`)}></span>
                              </>
                            ) : null}
                            {"\n                "}
                            {ok($p_11?.noLogo) ? (
                              <>
                                <span style={S("height:48px;min-width:48px;padding:0 8px;border-radius:14px;background:#F6F7F4;display:grid;place-items:center;font-size:12px;font-weight:800;color:#163300;flex:none")}>
                                  {c($p_11?.short)}
                                </span>
                              </>
                            ) : null}
                            {"\n                "}
                            <span style={S("flex:1;min-width:0;font-size:16px;font-weight:700;color:#0E0F0C")}>
                              {c($p_11?.name)}
                            </span>
                            {"\n                "}
                            <span style={S(`width:22px;height:22px;border-radius:999px;border:2px solid ${a($p_11?.ring)};display:grid;place-items:center;flex:none`)}>
                              <span style={S(`width:10px;height:10px;border-radius:999px;background:${a($p_11?.dot)}`)}></span>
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
                {"\n\n        "}
                {ok(v.wz?.s2) ? (
                  <>
                    {"\n          "}
                    {/* 35: kurulum dokümanı sütunu kalktı — form ortada, tek sütun */}
                    <div style={S("display:flex;flex-direction:column;width:100%;max-width:560px;margin:0 auto;animation:svIn .35s ease both")}>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:16px")}>
                        {"\n              \n              "}
                        {L(v.wz?.fields).map(($f_12, __k12) => (
                          <F key={__k12}>
                            {"\n                "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {c($f_12?.label)}
                              </span>
                              {"\n                  "}
                              <div style={S(`display:flex;align-items:center;height:56px;border-radius:10px;border:1px solid ${a($f_12?.bd)};overflow:hidden;background:#fff`)}>
                                <input type={$f_12?.type} value={a($f_12?.value)} onChange={$f_12?.onChange} placeholder={$f_12?.ph} aria-label={$f_12?.label} autoComplete={"off"} style={S("flex:1;min-width:0;height:100%;padding:0 16px;border:none;outline:none;font-size:16px")} />
                                {ok($f_12?.secret) ? (
                                  <>
                                    <button onClick={$f_12?.toggle} style={S("height:100%;padding:0 14px;border:none;background:transparent;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                                      {c($f_12?.eye)}
                                    </button>
                                  </>
                                ) : null}
                              </div>
                              {"\n                "}
                            </div>
                            {"\n              "}
                          </F>
                        ))}
                        {"\n              "}
                        {ok(v.wz?.noFields) ? (
                          <>
                            <div style={S("padding:18px;border-radius:20px;background:#E2F6D5;font-size:15px;color:#163300;font-weight:600")}>
                              {"Anahtar gerekmiyor."}
                            </div>
                          </>
                        ) : null}
                        {"\n            "}
                      </div>
                      {"\n            "}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </>
                ) : null}
                {"\n\n        "}
                {ok(v.wz?.s3) ? (
                  <>
                    {"\n          "}
                    <div style={S("max-width:640px;width:100%;margin:0 auto;display:flex;flex-direction:column;border-radius:24px;border:1px solid #E8EAE5;overflow:hidden;animation:svIn .35s ease both")}>
                      {"\n            "}
                      {L(v.wz?.checks).map(($k_13, __k13) => (
                        <F key={__k13}>
                          {"\n              "}
                          <div style={S(`display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid #F0F1EE;opacity:${a($k_13?.o)};transition:opacity .3s`)}>
                            {"\n                "}
                            <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($k_13?.bg)};display:grid;place-items:center;flex:none;transition:background .3s`)}>
                              {"\n                  "}
                              {ok($k_13?.done) ? (
                                <>
                                  <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.8"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("animation:svPop .35s ease both")}>
                                    <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                  </svg>
                                </>
                              ) : null}
                              {"\n                  "}
                              {ok($k_13?.active) ? (
                                <>
                                  <span style={S("width:16px;height:16px;border-radius:999px;border:2.5px solid #C9CCC5;border-top-color:#163300;animation:svSpin .7s linear infinite")}></span>
                                </>
                              ) : null}
                              {"\n                "}
                            </span>
                            {"\n                "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600")}>
                                {c($k_13?.label)}
                              </span>
                              <span style={S("font-size:12px;color:#6A6C6A;font-family:ui-monospace,Menlo,monospace;overflow-wrap:anywhere")}>
                                {c($k_13?.ep)}
                              </span>
                            </span>
                            {"\n                "}
                            <span style={S("font-size:13px;font-weight:600;color:#163300;text-align:right")}>
                              {c($k_13?.res)}
                            </span>
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </F>
                      ))}
                      {"\n          "}
                    </div>
                    {/* 38: hesabın listesinden önerilen modeller (seçilen kaydedilip yeniden sınanır) */}
                    {L(v.wz?.modelOneri).length ? (
                      <div role="group" aria-label="Önerilen modeller" style={S("max-width:640px;width:100%;margin:16px auto 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center")}>
                        {L(v.wz?.modelOneri).map(($m_38, __k38) => (
                          <button key={__k38} type="button" onClick={$m_38?.sec} className={cx(H("hover", "background:#E2F6D5"))}
                            style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit")}>
                            {c($m_38?.ad)}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {"\n        "}
                  </>
                ) : null}
                {"\n\n        "}
                {ok(v.wz?.piyasa) ? (
                  <>
                    {/* 31: piyasa sağlayıcısı eklenince "Sitede ne görünsün?" (her seçim hemen kaydedilir) */}
                    <Dc ad="PiyasaGosterimi" kip={"sihirbaz"} db={v.wz?.db} api={v.wz?.api} />
                  </>
                ) : null}
                {ok(v.wz?.s4) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:20px;align-items:start;animation:svIn .35s ease both")}>
                      {"\n            "}
                      {L(v.wz?.opts).map(($o_14, __k14) => (
                        <F key={__k14}>
                          {"\n              "}
                          <div style={S(`display:flex;flex-direction:column;gap:10px;grid-column:${a($o_14?.span)}`)}>
                            {"\n                "}
                            {ok($o_14?.isToggle) ? (
                              <>
                                {"\n                  "}
                                <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$o_14?.toggle} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;border:1px solid #E8EAE5;cursor:pointer")}>
                                  <span style={S("flex:1;font-size:15px;font-weight:600")}>
                                    {c($o_14?.label)}
                                  </span>
                                  <div style={S(`width:52px;height:32px;border-radius:999px;background:${a($o_14?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                    <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($o_14?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                                  </div>
                                </div>
                                {"\n                "}
                              </>
                            ) : null}
                            {"\n                "}
                            {ok($o_14?.isLabeled) ? (
                              <>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {c($o_14?.label)}
                                </span>
                              </>
                            ) : null}
                            {"\n                "}
                            {ok($o_14?.isSeg) ? (
                              <>
                                <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px")}>
                                  {L($o_14?.items).map(($i_15, __k15) => (
                                    <F key={__k15}>
                                      <button onClick={$i_15?.pick} style={S(`height:38px;padding:0 16px;border-radius:999px;border:none;background:${a($i_15?.bg)};color:${a($i_15?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                        {c($i_15?.label)}
                                      </button>
                                    </F>
                                  ))}
                                </div>
                              </>
                            ) : null}
                            {"\n                "}
                            {ok($o_14?.isGroups) ? (
                              <>
                                <div style={S("display:flex;flex-direction:column;gap:12px;grid-column:1 / -1")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {c($o_14?.label)}
                                  </span>
                                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px")}>
                                    {L($o_14?.groups).map(($g_16, __k16) => (
                                      <F key={__k16}>
                                        <div style={S("display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:20px;background:#F6F7F4;min-width:0")}>
                                          <div style={S("display:flex;align-items:center;gap:10px")}>
                                            <span style={S("flex:1;min-width:0;font-size:16px;font-weight:700")}>
                                              {c($g_16?.title)}
                                            </span>
                                            <span style={S("font-size:13px;color:#454745;white-space:nowrap")}>
                                              {c($g_16?.count)}
                                            </span>
                                            <button onClick={$g_16?.toggleAll} style={S("height:32px;padding:0 12px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                              {c($g_16?.allLabel)}
                                            </button>
                                          </div>
                                          <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
                                            {L($g_16?.items).map(($i_17, __k17) => (
                                              <F key={__k17}>
                                                <button onClick={$i_17?.pick} style={S(`height:38px;padding:0 14px 0 10px;border-radius:999px;border:1px solid ${a($i_17?.bd)};background:${a($i_17?.bg)};color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:8px;font-family:inherit`)}>
                                                  <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($i_17?.dot)}`)}></span>
                                                  {c($i_17?.label)}
                                                </button>
                                              </F>
                                            ))}
                                          </div>
                                        </div>
                                      </F>
                                    ))}
                                  </div>
                                </div>
                              </>
                            ) : null}
                            {ok($o_14?.isChips) ? (
                              <>
                                <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                                  {L($o_14?.items).map(($i_18, __k18) => (
                                    <F key={__k18}>
                                      <button onClick={$i_18?.pick} style={S(`height:40px;padding:0 14px;border-radius:999px;border:1px solid ${a($i_18?.bd)};background:${a($i_18?.bg)};color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                        {c($i_18?.label)}
                                      </button>
                                    </F>
                                  ))}
                                </div>
                              </>
                            ) : null}
                            {"\n                "}
                            {ok($o_14?.isCities) ? (
                              <>
                                {"\n                  "}
                                <div style={S("display:flex;gap:8px;flex-wrap:wrap;align-items:center")}>
                                  {"\n                    "}
                                  {L($o_14?.items).map(($i_19, __k19) => (
                                    <F key={__k19}>
                                      <span style={S("height:38px;padding:0 6px 0 14px;border-radius:999px;background:#E2F6D5;color:#163300;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:4px;white-space:nowrap")}>
                                        {c($i_19?.label)}
                                        <button onClick={$i_19?.rm} style={S("width:26px;height:26px;border-radius:999px;border:none;background:transparent;color:#163300;cursor:pointer;font-size:15px")}>
                                          {"×"}
                                        </button>
                                      </span>
                                    </F>
                                  ))}
                                  {"\n                    "}
                                  <select value={""} onChange={$o_14?.add} style={S("height:38px;padding:0 12px;border-radius:999px;border:1px dashed #868685;background:#fff;color:#163300;font-size:14px;font-weight:600;outline:none;cursor:pointer")}>
                                    <option value={""}>
                                      {"+ Şehir ekle"}
                                    </option>
                                    {L($o_14?.pool).map(($c_20, __k20) => (
                                      <F key={__k20}>
                                        <option value={a($c_20)}>
                                          {c($c_20)}
                                        </option>
                                      </F>
                                    ))}
                                  </select>
                                  {"\n                    "}
                                  <button onClick={$o_14?.all} style={S("height:38px;padding:0 12px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:13px;font-weight:600;cursor:pointer;text-decoration:underline;white-space:nowrap")}>
                                    {c($o_14?.allLabel)}
                                  </button>
                                  {"\n                  "}
                                </div>
                                {"\n                "}
                              </>
                            ) : null}
                            {"\n              "}
                          </div>
                          {"\n            "}
                        </F>
                      ))}
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </>
                ) : null}
                {"\n\n        "}
                {ok(v.wz?.s5) ? (
                  <>
                    {"\n          "}
                    <div style={S("max-width:560px;width:100%;margin:0 auto;display:flex;flex-direction:column;border-radius:24px;border:1px solid #E8EAE5;animation:svIn .35s ease both")}>
                      {"\n            "}
                      {L(v.wz?.summary).map(($r_21, __k21) => (
                        <F key={__k21}>
                          <div style={S("display:flex;justify-content:space-between;gap:16px;padding:14px 18px;border-bottom:1px solid #F0F1EE")}>
                            <span style={S("font-size:14px;color:#454745")}>
                              {c($r_21?.k)}
                            </span>
                            <span style={S("font-size:14px;font-weight:600;text-align:right")}>
                              {c($r_21?.v)}
                            </span>
                          </div>
                        </F>
                      ))}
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
            <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
              {"\n      "}
              <div style={S("width:100%;max-width:640px;display:flex;gap:10px")}>
                {"\n        "}
                {ok(v.wz?.canBack) ? (
                  <>
                    <button onClick={v.wz?.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Geri"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                <button className={cx(H("active", "transform:scale(.98)"))} onClick={v.wz?.next} style={S(`flex:1;height:56px;border-radius:999px;border:none;background:${a(v.wz?.nextBg)};color:#163300;font-size:16px;font-weight:600;cursor:pointer;transition:background .2s`)}>
                  {c(v.wz?.nextLabel)}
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
      {"\n"}
      {"\n"}
    </>
  );
}
