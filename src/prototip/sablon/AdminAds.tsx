// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminAds.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminAdsSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminAds" precedence="dc">{"\n@keyframes adIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n@keyframes adDrawer{from{transform:translateX(100%)}to{transform:none}}\n@keyframes adFade{from{opacity:0}to{opacity:1}}\n@keyframes adRail{from{transform:translateY(0)}to{transform:translateY(-50%)}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n\n"}
        {ok(v.isMain) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
              {"\n    "}
              <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA)")}>
                {"\n      "}
                {L(v.tabs).map(($t_1, __k1) => (
                  <F key={__k1}>
                    <button onClick={$t_1?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($t_1?.bg)};color:${a($t_1?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s`)}>
                      {c($t_1?.label)}
                    </button>
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("flex:1")}></div>
              {"\n    "}
              {ok(v.showCfgBtn) ? (
                <>
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.openCfg} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:8px")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"}></path>
                    </svg>
                    {"Kayan alan ayarları"}
                  </button>
                </>
              ) : null}
              {"\n    "}
              {ok(v.tabRail) ? (
                <>
                  <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.newAd} style={S("height:44px;padding:0 20px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"+ Dikey reklam ekle"}
                  </button>
                </>
              ) : null}
              {"\n  "}
            </div>
            {"\n\n  "}
            {ok(v.tabRail) ? (
              <>
                {"\n    "}
                {/* 55: süzgeç kartları ortak özet kartı tasarımında; seçili kart koyu */}
                <Dc ad="OzetKartlari" kartlar={L(v.filtreKart)} secim={true} etiket={"Reklam süzgeci"} />
                {"\n    "}
                <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                  {"\n      "}
                  <label style={S("flex:1;min-width:220px;display:flex;align-items:center;gap:10px;height:46px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                      <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                    </svg>
                    <input aria-label={"Site, not veya hesap ara"} value={a(v.q)} onChange={v.onQ} placeholder={"Site, not veya hesap ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
                  </label>
                  {"\n      "}
                  {ok(v.isSuper) ? (
                    <>
                      <select aria-label={"Hesap"} value={a(v.ownerF)} onChange={v.onOwnerF} style={S("height:46px;padding:0 14px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;outline:none;cursor:pointer")}>
                        <option value={""}>
                          {"Tüm hesaplar"}
                        </option>
                        <option value={"__admin"}>
                          {"Yönetim"}
                        </option>
                        {L(v.accOpts).map(($a_3, __k3) => (
                          <F key={__k3}>
                            <option value={a($a_3?.id)}>
                              {c($a_3?.name)}
                            </option>
                          </F>
                        ))}
                      </select>
                    </>
                  ) : null}
                  {"\n      "}
                  <select aria-label={"Taraf"} value={a(v.sideF)} onChange={v.onSideF} style={S("height:46px;padding:0 14px;border-radius:999px;border:1px solid #C9CCC5;background:#fff;font-size:14px;outline:none;cursor:pointer")}>
                    <option value={""}>
                      {"Her iki taraf"}
                    </option>
                    <option value={"Sol"}>
                      {"Sol"}
                    </option>
                    <option value={"Sağ"}>
                      {"Sağ"}
                    </option>
                    <option value={"İkisi"}>
                      {"Sol + Sağ"}
                    </option>
                  </select>
                  {"\n    "}
                </div>
                {"\n    "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:16px")}>
                  {"\n      "}
                  {L(v.rail).map(($a_4, __k4) => (
                    <F key={__k4}>
                      {"\n        "}
                      <button className={cx(H("hover", "transform:translateY(-3px);box-shadow:0 12px 30px rgba(14,15,12,.1)"))} onClick={$a_4?.open} style={S(`padding:0;border:1px solid #E8EAE5;border-radius:20px;background:#fff;overflow:hidden;display:flex;flex-direction:column;text-align:left;cursor:pointer;opacity:${a($a_4?.op)};transition:transform .2s,box-shadow .2s`)}>
                        {"\n          "}
                        <span style={S(`display:block;width:100%;aspect-ratio:4/3;flex:none;background:var(--kb-notr, #EDF0EA);background-image:url(${a($a_4?.img)});background-size:cover;background-position:center`)}></span>
                        {"\n          "}
                        <span style={S("padding:12px 14px;display:flex;flex-direction:column;gap:6px;width:100%")}>
                          {"\n            "}
                          <span style={S("display:flex;align-items:center;gap:6px")}>
                            <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($a_4?.sFg)};flex:none`)}></span>
                            <span style={S(`font-size:12px;font-weight:700;color:${a($a_4?.sFg)}`)}>
                              {c($a_4?.status)}
                            </span>
                          </span>
                          {"\n            "}
                          <span style={S("font-size:14px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($a_4?.host)}
                          </span>
                          {"\n            "}
                          <span style={S("display:flex;align-items:center;gap:6px;min-width:0")}>
                            <span style={S(`width:20px;height:20px;border-radius:999px;background:${a($a_4?.ownerColor)};display:grid;place-items:center;font-size:9px;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                              {c($a_4?.ownerL)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($a_4?.dateTxt)}
                            </span>
                          </span>
                          {"\n          "}
                        </span>
                        {"\n        "}
                      </button>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </div>
                {"\n    "}
                {ok(v.noRail) ? (
                  <>
                    <Dc ad="BosDurum" cerceve simge={v.railBos?.simge} baslik={v.railBos?.baslik} />
                  </>
                ) : null}
                {"\n    "}
                {ok(v.hasMore) ? (
                  <>
                    <div style={S("display:flex;justify-content:center")}>
                      <button onClick={v.more} style={S("height:44px;padding:0 22px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer")}>
                        {c(v.moreLabel)}
                      </button>
                    </div>
                  </>
                ) : null}
                {"\n  "}
              </>
            ) : null}
            {"\n\n  "}
            {ok(v.tabOther) ? (
              <>
                {"\n    "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px")}>
                  {"\n      "}
                  {L(v.zones).map(($z_5, __k5) => (
                    <F key={__k5}>
                      {"\n        "}
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} style={S(`display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;opacity:${a($z_5?.op)}`)}>
                        {"\n          "}
                        <button onClick={$z_5?.open} style={S("flex:1;min-width:0;display:flex;align-items:center;gap:14px;border:none;background:transparent;padding:0;cursor:pointer;text-align:left")}>
                          {"\n            "}
                          <span style={S("width:44px;height:44px;border-radius:12px;border:2px dashed #C9CCC5;display:grid;place-items:center;font-size:9px;font-weight:800;color:#454745;flex:none")}>
                            {"AD"}
                          </span>
                          {"\n            "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                              {c($z_5?.name)}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($z_5?.size)}
                              {" · "}
                              {c($z_5?.line)}
                            </span>
                          </span>
                          {"\n          "}
                        </button>
                        {"\n          "}
                        <button type={"button"} role={"switch"} aria-checked={!!$z_5?.on} aria-label={$z_5?.name} onClick={$z_5?.toggle} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($z_5?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                          <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($z_5?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                        </button>
                        {"\n          "}
                        <button onClick={$z_5?.open} style={S("width:32px;height:32px;border-radius:999px;border:none;background:transparent;color:#868685;display:grid;place-items:center;cursor:pointer;flex:none")}>
                          <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                        </button>
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n    "}
                </section>
                {"\n    "}
                {ok(v.zs?.isOpen) ? (
                  <>
                    {"\n      "}
                    <div data-flow={"1"} onClick={v.zs?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px;animation:adFade .2s ease both;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
                      {"\n        "}
                      <div className={cx("kb-pencere")} onClick={v.zs?.stop} style={S("width:100%;max-width:620px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:26px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:adIn .3s ease both")}>
                        {"\n        "}
                        <div style={S("display:flex;align-items:center;gap:12px")}>
                          {"\n          "}
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:3px")}>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                              {c(v.zs?.name)}
                            </span>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c(v.zs?.size)}
                              {" · "}
                              {c(v.zs?.where)}
                            </span>
                          </div>
                          {"\n          "}
                          <button type={"button"} role={"switch"} aria-checked={!!v.zs?.on} aria-label={v.zs?.name} onClick={v.zs?.toggle} style={S(`width:52px;height:32px;border-radius:999px;border:none;background:${a(v.zs?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                            <span style={S(`display:block;width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a(v.zs?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                          </button>
                          {"\n        "}
                        </div>
                        {"\n        "}
                        <div style={S("display:grid;grid-template-columns:repeat(3,1fr);gap:8px")}>
                          {L(v.zs?.stats).map(($s_6, __k6) => (
                            <F key={__k6}>
                              <div style={S("background:var(--kb-notr, #EDF0EA);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:18px;font-weight:800")}>
                                  {c($s_6?.v)}
                                </span>
                                <span style={S("font-size:12px;color:#454745")}>
                                  {c($s_6?.k)}
                                </span>
                              </div>
                            </F>
                          ))}
                        </div>
                        {"\n        "}
                        {ok(v.zs?.kaynakSecimi) ? (
                        <div style={S("display:flex;flex-direction:column;gap:8px")}>
                          <span style={S("font-size:13px;font-weight:600")}>
                            {"Reklam kaynağı"}
                          </span>
                          <div style={S("display:grid;grid-template-columns:1fr 1fr;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:4px")}>
                            {L(v.zs?.srcs).map(($o_7, __k7) => (
                              <F key={__k7}>
                                <button onClick={$o_7?.pick} style={S(`height:38px;border-radius:999px;border:none;background:${a($o_7?.bg)};color:${a($o_7?.fg)};font-size:13px;font-weight:600;cursor:pointer`)}>
                                  {c($o_7?.label)}
                                </button>
                              </F>
                            ))}
                          </div>
                        </div>
                        ) : null}
                        {"\n        "}
                        {ok(v.zs?.isImg) ? (
                          <>
                            {"\n          "}
                            <div style={S("display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;align-items:start")}>
                              {"\n            "}
                              <label style={S(`height:90px;border-radius:12px;border:1.5px dashed #C9CCC5;background:var(--kb-notr-acik, #F6F7F4);background-image:url(${a(v.zs?.img)});background-size:cover;background-position:center;cursor:pointer;display:grid;place-items:center;font-size:12px;font-weight:600;color:#454745`)}>
                                {c(v.zs?.imgTxt)}
                                <input type={"file"} accept={"image/jpeg,image/png,image/webp,image/avif,image/gif"} onChange={v.zs?.onFile} style={S("display:none")} />
                              </label>
                              {"\n            "}
                              <div style={S("display:flex;flex-direction:column;gap:6px;min-width:0")}>
                                <span style={S("font-size:12px;font-weight:600;color:#454745")}>
                                  {"Tıklanınca gidilecek adres"}
                                </span>
                                <input value={a(v.zs?.link)} onChange={v.zs?.onLink} placeholder={"https://"} style={S("height:44px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;font-size:14px;outline:none;min-width:0")} />
                              </div>
                              {"\n          "}
                            </div>
                            {"\n        "}
                          </>
                        ) : null}
                        {"\n        "}
                        {ok(v.zs?.isCode) ? (
                          <>
                            <textarea value={a(v.zs?.code)} onChange={v.zs?.onCode} rows={"4"} placeholder={"<ins class=\"adsbygoogle\" …>"} style={S("padding:12px;border-radius:12px;border:1px solid #C9CCC5;font-size:13px;line-height:1.5;outline:none;resize:vertical;font-family:ui-monospace,Menlo,monospace")} />
                            {/* 32 (G-05): onay bekleyen kod — okura gitmez; ayar yönetme izni olan onaylar ya da reddeder */}
                            {ok(v.zs?.bekleyen) ? (
                              <div style={S("display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:14px;background:#FFF1D1")}>
                                <span style={S("font-size:13px;font-weight:700;color:#5C3B00")}>
                                  {"Yeni kod · "}{c(v.zs?.bekleyenAlt)}
                                </span>
                                <pre style={S("margin:0;max-height:160px;overflow:auto;white-space:pre-wrap;word-break:break-all;font-size:12px;line-height:1.45;font-family:ui-monospace,Menlo,monospace;color:#0E0F0C")}>
                                  {c(v.zs?.bekleyenKod)}
                                </pre>
                                {ok(v.zs?.onaylayabilir) ? (
                                  <div style={S("display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap")}>
                                    <button onClick={v.zs?.reddet} style={S("height:38px;padding:0 16px;border-radius:999px;border:none;background:#fff;color:#A11F26;font-size:14px;font-weight:600;cursor:pointer")}>
                                      {"Reddet"}
                                    </button>
                                    <button onClick={v.zs?.onayla} style={S("height:38px;padding:0 16px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:14px;font-weight:600;cursor:pointer")}>
                                      {"Onayla ve yayınla"}
                                    </button>
                                  </div>
                                ) : (
                                  <span style={S("font-size:12.5px;color:#5C3B00")}>
                                    {c(v.zs?.beklemeNotu)}
                                  </span>
                                )}
                              </div>
                            ) : null}
                          </>
                        ) : null}
                        {"\n        "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-size:13px;font-weight:600")}>
                            {"Nerede görünür"}
                          </span>
                          <span style={S("font-size:13px;line-height:1.5;color:#454745")}>
                            {c(v.zs?.yer)}
                          </span>
                        </div>
                        {"\n      "}
                        <button onClick={v.zs?.close} style={S("height:50px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                          {"Tamam"}
                        </button>
                      </div>
                      {"\n      "}
                    </div>
                    {"\n    "}
                  </>
                ) : null}
                {"\n  "}
              </>
            ) : null}
            {"\n\n  "}
            {ok(v.tabAcc) ? (
              <>
                {"\n    "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:14px")}>
                  {"\n      "}
                  {L(v.accounts).map(($c_8, __k8) => (
                    <F key={__k8}>
                      {"\n        "}
                      <section className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$c_8?.open} style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:14px;cursor:pointer;transition:transform .2s")}>
                        {"\n          "}
                        <div style={S("display:flex;align-items:center;gap:12px")}>
                          <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($c_8?.color)};display:grid;place-items:center;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                            {c($c_8?.l)}
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column")}>
                            <span style={S("font-size:16px;font-weight:600")}>
                              {c($c_8?.name)}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                              {c($c_8?.email)}
                            </span>
                          </span>
                        </div>
                        {"\n          "}
                        <div style={S("display:grid;grid-template-columns:repeat(3,1fr);gap:6px")}>
                          {L($c_8?.stats).map(($s_9, __k9) => (
                            <F key={__k9}>
                              <div style={S("background:var(--kb-notr, #EDF0EA);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:16px;font-weight:800")}>
                                  {c($s_9?.v)}
                                </span>
                                <span style={S("font-size:11px;color:#454745")}>
                                  {c($s_9?.k)}
                                </span>
                              </div>
                            </F>
                          ))}
                        </div>
                        {"\n        "}
                      </section>
                      {"\n      "}
                    </F>
                  ))}
                  {"\n      "}
                  <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} onClick={v.newAcc} style={S("min-height:160px;border-radius:24px;border:1.5px dashed #C9CCC5;background:var(--kb-notr-acik, #F6F7F4);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                    {"+ Reklam hesabı ekle"}
                  </button>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.isAcc) ? (
          <>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
              {"\n    "}
              <span style={S(`width:56px;height:56px;border-radius:999px;background:${a(v.ac?.color)};display:grid;place-items:center;font-weight:800;font-size:20px;color:var(--kb-ana, #163300);flex:none`)}>
                {c(v.ac?.l)}
              </span>
              {"\n    "}
              <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:3px")}>
                <span style={S("font-family:Wise,Inter,sans-serif;font-size:34px;line-height:1")}>
                  {c(v.ac?.name)}
                </span>
                <span style={S("font-size:14px;color:#454745")}>
                  {c(v.ac?.email)}
                  {" · "}
                  {c(v.ac?.contact)}
                </span>
              </div>
              {"\n    "}
              <button onClick={v.ac?.addFor} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                {"+ Bu hesaba reklam ekle"}
              </button>
              {"\n  "}
            </section>
            {"\n  "}
            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
              {"\n    "}
              <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--kb-notr, #EDF0EA);flex-wrap:wrap")}>
                {L(v.ac?.ranges).map(($r_10, __k10) => (
                  <F key={__k10}>
                    <button onClick={$r_10?.pick} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($r_10?.bg)};color:${a($r_10?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($r_10?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n    "}
              {ok(v.ac?.custom) ? (
                <>
                  <div style={S("display:flex;align-items:center;gap:8px")}>
                    <input type={"date"} value={a(v.ac?.from)} onChange={v.ac?.onFrom} style={S("height:40px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;font-size:14px;font-family:inherit")} />
                    <span style={S("color:#6A6C6A")}>
                      {"–"}
                    </span>
                    <input type={"date"} value={a(v.ac?.to)} onChange={v.ac?.onTo} style={S("height:40px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;font-size:14px;font-family:inherit")} />
                  </div>
                </>
              ) : null}
              {"\n    "}
              <span style={S("font-size:13px;color:#6A6C6A")}>
                {c(v.ac?.rangeTxt)}
              </span>
              {"\n  "}
            </div>
            {"\n  "}
            {/* 55: ortak özet kartları */}
            <Dc ad="OzetKartlari" kartlar={L(v.ac?.ozet)} etiket={"Hesap özeti"} />
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:12px")}>
              {"\n    "}
              <div style={S("display:flex;justify-content:space-between;align-items:flex-end")}>
                <span style={S("font-size:18px;font-weight:600")}>
                  {"Tıklamalar"}
                </span>
                <span style={S("font-size:13px;color:#6A6C6A")}>
                  {c(v.ac?.chartNote)}
                </span>
              </div>
              {"\n    "}
              <div style={S("display:flex;align-items:flex-end;gap:3px;height:140px")}>
                {L(v.ac?.bars).map(($b_12, __k12) => (
                  <F key={__k12}>
                    <span title={$b_12?.t} style={S(`flex:1;min-width:2px;height:${a($b_12?.h)};border-radius:4px 4px 2px 2px;background:${a($b_12?.c)}`)}></span>
                  </F>
                ))}
              </div>
              {"\n    "}
              <div style={S("display:flex;justify-content:space-between;font-size:12px;color:#6A6C6A")}>
                <span>
                  {c(v.ac?.d0)}
                </span>
                <span>
                  {c(v.ac?.d1)}
                </span>
              </div>
              {"\n  "}
            </section>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
              {"\n    "}
              <div style={S("display:flex;align-items:center;gap:10px;padding:14px 16px 8px;flex-wrap:wrap")}>
                <span style={S("flex:1;font-size:18px;font-weight:600")}>
                  {"Reklamlar"}
                </span>
                <div style={S("display:flex;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                  {L(v.ac?.listOpts).map(($o_13, __k13) => (
                    <F key={__k13}>
                      <button onClick={$o_13?.pick} style={S(`height:32px;padding:0 12px;border-radius:999px;border:none;background:${a($o_13?.bg)};color:${a($o_13?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                        {c($o_13?.label)}
                      </button>
                    </F>
                  ))}
                </div>
              </div>
              {"\n    "}
              {L(v.ac?.ads).map(($a_14, __k14) => (
                <F key={__k14}>
                  {"\n      "}
                  <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$a_14?.edit} style={S("display:flex;align-items:center;gap:14px;padding:10px 16px;border-radius:14px;cursor:pointer;flex-wrap:wrap")}>
                    {"\n        "}
                    <span style={S(`width:36px;height:72px;border-radius:8px;background-image:url(${a($a_14?.img)});background-size:cover;background-position:center;flex:none`)}></span>
                    {"\n        "}
                    <span style={S("flex:1;min-width:160px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {c($a_14?.host)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {"Eklendi "}
                        {c($a_14?.added)}
                        {" · "}
                        {c($a_14?.dateTxt)}
                      </span>
                    </span>
                    {"\n        "}
                    <span style={S("font-size:13px;color:#454745;white-space:nowrap")}>
                      {c($a_14?.clicks)}
                      {" tık"}
                    </span>
                    {"\n        "}
                    <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($a_14?.sBg)};color:${a($a_14?.sFg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                      {c($a_14?.status)}
                    </span>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.ac?.noAds) ? (
                <>
                  <div style={S("padding:28px;text-align:center;font-size:14px;color:#6A6C6A")}>
                    {"Bu aralıkta reklam yok."}
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n\n"}
      {ok(v.cfgOpen) ? (
        <>
          {"\n  "}
          <div data-flow={"1"} onClick={v.closeCfg} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px;animation:adFade .2s ease both;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.stop} style={S("width:100%;max-width:640px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:28px;display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:24px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:adIn .3s ease both")}>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:4px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                    {"Kayan alan"}
                  </span>
                </div>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:8px")}>
                  <div style={S("display:flex;justify-content:space-between")}>
                    <span style={S("font-size:13px;font-weight:600")}>
                      {"Akış hızı"}
                    </span>
                    <span style={S("font-size:13px;font-weight:700;color:var(--kb-ana, #163300)")}>
                      {c(v.cfg?.speedLabel)}
                    </span>
                  </div>
                  <input type={"range"} min={"1"} max={"10"} step={"1"} value={a(v.cfg?.speed)} onChange={v.cfg?.onSpeed} style={S("width:100%;accent-color:var(--kb-ana, #163300)")} />
                  <div style={S("display:flex;justify-content:space-between;font-size:11px;color:#6A6C6A")}>
                    <span>
                      {"Yavaş"}
                    </span>
                    <span>
                      {"Hızlı"}
                    </span>
                  </div>
                </div>
                {"\n        "}
                {L(v.cfg?.segs).map(($g_15, __k15) => (
                  <F key={__k15}>
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:13px;font-weight:600")}>
                        {c($g_15?.label)}
                      </span>
                      <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                        {L($g_15?.items).map(($i_16, __k16) => (
                          <F key={__k16}>
                            <button onClick={$i_16?.pick} style={S(`height:34px;padding:0 14px;border-radius:999px;border:none;background:${a($i_16?.bg)};color:${a($i_16?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                              {c($i_16?.label)}
                            </button>
                          </F>
                        ))}
                      </div>
                    </div>
                  </F>
                ))}
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;border-radius:16px;border:1px solid #E8EAE5;padding:4px")}>
                  {L(v.cfg?.toggles).map(($t_17, __k17) => (
                    <F key={__k17}>
                      <button type={"button"} role={"switch"} aria-checked={!!$t_17?.on} className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$t_17?.fn} style={S("display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;cursor:pointer;border:none;background:transparent;width:100%;text-align:left;font:inherit;color:inherit")}>
                        <span style={S("flex:1;font-size:14px;font-weight:600")}>
                          {c($t_17?.label)}
                        </span>
                        <span style={S(`display:block;width:44px;height:26px;border-radius:999px;background:${a($t_17?.track)};padding:3px;transition:background .25s;flex:none`)}>
                          <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($t_17?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                        </span>
                      </button>
                    </F>
                  ))}
                </div>
                {"\n        "}
                <button onClick={v.closeCfg} style={S("height:50px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer")}>
                  {"Tamam"}
                </button>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:flex;flex-direction:column;align-items:center;gap:6px")}>
                <div style={S("width:120px;height:300px;border-radius:16px;background:var(--kb-notr-acik, #F6F7F4);border:1px solid #E8EAE5;overflow:hidden;position:relative")}>
                  {c(v.railPreview)}
                </div>
                <span style={S("font-size:11px;color:#6A6C6A")}>
                  {"Canlı önizleme"}
                </span>
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </div>
          {"\n"}
        </>
      ) : null}
      {"\n\n"}
      {ok(v.ed?.open) ? (
        <>
          {"\n  "}
          <div data-flow={"1"} onClick={v.ed?.close} style={S("position:fixed;inset:0;z-index:61;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px;animation:adFade .2s ease both;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
            {"\n    "}
            <div className={cx("kb-pencere")} onClick={v.stop} style={S("width:100%;max-width:820px;max-height:calc(100vh - 48px);background:#fff;border-radius:32px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:adIn .3s cubic-bezier(.2,.9,.3,1.1) both")}>
              {"\n      "}
              <div style={S("display:flex;align-items:center;gap:12px;padding:22px 24px 14px")}>
                {"\n        "}
                <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:32px;line-height:1")}>
                    {c(v.ed?.heading)}
                  </span>
                  {ok(v.ed?.isView) ? (
                    <>
                      <span style={S(`display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:${a(v.ed?.sFg)}`)}>
                        <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.ed?.sFg)}`)}></span>
                        {c(v.ed?.status)}
                      </span>
                    </>
                  ) : null}
                </div>
                {"\n        "}
                <button onClick={v.ed?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;cursor:pointer;flex:none")}>
                  <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                    <path d={"M6 6l12 12M18 6 6 18"}></path>
                  </svg>
                </button>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("flex:1;overflow:auto;padding:6px 24px 24px;display:flex;flex-direction:column;gap:24px")}>
                {"\n        "}
                <label style={S(`position:relative;flex:none;width:100%;aspect-ratio:4/3;border-radius:20px;border:1.5px dashed ${a(v.ed?.imgBd)};background:var(--kb-notr-acik, #F6F7F4);background-image:url(${a(v.ed?.d?.img)});background-size:cover;background-position:center;cursor:${a(v.ed?.imgCur)};display:grid;place-items:center;overflow:hidden`)}>
                  {"\n          "}
                  {ok(v.ed?.noImg) ? (
                    <>
                      <span style={S("display:flex;flex-direction:column;align-items:center;gap:6px;color:#454745;font-size:13px;font-weight:600;text-align:center;padding:10px")}>
                        <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                        </svg>
                        {"Görsel yükle"}
                        <span style={S("font-weight:500;font-size:11px;color:#6A6C6A")}>
                          {"1200×900 (4:3) önerilir"}
                        </span>
                      </span>
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.ed?.canChangeImg) ? (
                    <>
                      <span style={S("position:absolute;bottom:10px;left:10px;right:10px;height:32px;border-radius:999px;background:rgba(255,255,255,.94);color:var(--kb-ana, #163300);font-size:12px;font-weight:600;display:grid;place-items:center")}>
                        {"Görseli değiştir"}
                      </span>
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.ed?.isEditing) ? (
                    <>
                      <input type={"file"} accept={"image/jpeg,image/png,image/webp,image/avif,image/gif"} onChange={v.ed?.onFile} style={S("display:none")} />
                    </>
                  ) : null}
                  {"\n        "}
                </label>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;gap:18px;min-width:0")}>
                  {"\n          "}
                  {ok(v.ed?.isView) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;background:var(--kb-notr-acik, #F6F7F4)")}>
                        {"\n              "}
                        <span style={S(`width:48px;height:48px;border-radius:999px;background:${a(v.ed?.by?.color)};display:grid;place-items:center;font-weight:800;color:var(--kb-ana, #163300);flex:none`)}>
                          {c(v.ed?.by?.l)}
                        </span>
                        {"\n              "}
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {"Ekleyen"}
                          </span>
                          <span style={S("font-size:15px;font-weight:700")}>
                            {c(v.ed?.by?.name)}
                          </span>
                          <span style={S("font-size:12px;color:#454745;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                            {c(v.ed?.by?.sub)}
                          </span>
                        </span>
                        {"\n              "}
                        {ok(v.ed?.by?.hasAcc) ? (
                          <>
                            <button onClick={v.ed?.by?.go} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#fff;color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                              {"Hesabı gör"}
                            </button>
                          </>
                        ) : null}
                        {"\n            "}
                      </div>
                      {"\n            "}
                      <a href={v.ed?.d?.link} target={"_blank"} style={S("display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;color:var(--kb-ana, #163300);text-decoration:none;overflow-wrap:anywhere")}>
                        <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                          <path d={"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"}></path>
                        </svg>
                        {c(v.ed?.d?.link)}
                      </a>
                      {"\n            "}
                      <div style={S("display:grid;grid-template-columns:repeat(3,1fr);gap:8px")}>
                        {L(v.ed?.stats).map(($s_18, __k18) => (
                          <F key={__k18}>
                            <div style={S("background:var(--kb-notr, #EDF0EA);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:20px;font-weight:800")}>
                                {c($s_18?.v)}
                              </span>
                              <span style={S("font-size:12px;color:#454745")}>
                                {c($s_18?.k)}
                              </span>
                            </div>
                          </F>
                        ))}
                      </div>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:20px;border:1px solid #E8EAE5")}>
                        {"\n              "}
                        <div style={S("display:flex;justify-content:space-between;gap:10px;font-size:13px")}>
                          <span style={S("color:#454745")}>
                            {c(v.ed?.range)}
                          </span>
                          <span style={S("font-weight:700")}>
                            {c(v.ed?.left)}
                          </span>
                        </div>
                        {"\n              "}
                        <div style={S("height:8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);overflow:hidden")}>
                          <div style={S(`height:100%;width:${a(v.ed?.pct)};background:${a(v.ed?.barC)};border-radius:999px;transition:width .4s`)}></div>
                        </div>
                        {"\n              "}
                        <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                          {L(v.ed?.exts).map(($x_19, __k19) => (
                            <F key={__k19}>
                              <button onClick={$x_19?.fn} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:var(--kb-vurgu, #9FE870);font-size:13px;font-weight:700;cursor:pointer")}>
                                {c($x_19?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                        {"\n            "}
                      </div>
                      {"\n            "}
                      <div style={S("display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:14px")}>
                        <div style={S("display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {"Taraf"}
                          </span>
                          <span style={S("font-weight:600")}>
                            {c(v.ed?.sideTxt)}
                          </span>
                        </div>
                        <div style={S("display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {"Eklenme"}
                          </span>
                          <span style={S("font-weight:600")}>
                            {c(v.ed?.addedTxt)}
                          </span>
                        </div>
                      </div>
                      {"\n            "}
                      {ok(v.ed?.hasNote) ? (
                        <>
                          <div style={S("padding:12px 14px;border-radius:14px;background:#FFF7E0;font-size:14px;line-height:1.5;color:#454745")}>
                            {c(v.ed?.d?.note)}
                          </div>
                        </>
                      ) : null}
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.ed?.isEditing) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Tıklanınca gidilecek adres"}
                        </span>
                        <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.ed?.d?.link)} onChange={v.ed?.onLink} placeholder={"Reklamın açılacağı adres (https://…)"} style={S(`height:52px;padding:0 14px;border-radius:10px;border:1px solid ${a(v.ed?.linkBd)};font-size:15px;outline:none;min-width:0`)} />
                      </div>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Hangi tarafta?"}
                        </span>
                        <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                          {L(v.ed?.sides).map(($i_20, __k20) => (
                            <F key={__k20}>
                              <button onClick={$i_20?.pick} style={S(`height:34px;padding:0 14px;border-radius:999px;border:none;background:${a($i_20?.bg)};color:${a($i_20?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                {c($i_20?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                      </div>
                      {"\n            "}
                      {ok(v.ed?.canOwner) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;gap:8px")}>
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Reklam hesabı"}
                            </span>
                            <select value={a(v.ed?.d?.owner)} onChange={v.ed?.onOwner} style={S("height:52px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:15px;outline:none;cursor:pointer")}>
                              <option value={""}>
                                {"Yönetim (hesapsız)"}
                              </option>
                              {L(v.accOpts).map(($a_21, __k21) => (
                                <F key={__k21}>
                                  <option value={a($a_21?.id)}>
                                    {c($a_21?.name)}
                                  </option>
                                </F>
                              ))}
                            </select>
                          </div>
                        </>
                      ) : null}
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Süre"}
                        </span>
                        <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:var(--kb-notr, #EDF0EA);padding:3px")}>
                          {L(v.ed?.durs).map(($i_22, __k22) => (
                            <F key={__k22}>
                              <button onClick={$i_22?.pick} style={S(`height:34px;padding:0 14px;border-radius:999px;border:none;background:${a($i_22?.bg)};color:${a($i_22?.fg)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                {c($i_22?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                        {"\n              "}
                        <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px")}>
                          <input type={"date"} value={a(v.ed?.d?.start)} onChange={v.ed?.onStart} title={"Başlangıç"} style={S("height:48px;padding:0 12px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;font-family:inherit")} />
                          {ok(v.ed?.dated) ? (
                            <>
                              <input type={"date"} value={a(v.ed?.d?.end)} onChange={v.ed?.onEnd} title={"Bitiş"} style={S(`height:48px;padding:0 12px;border-radius:10px;border:1px solid ${a(v.ed?.endBd)};font-size:15px;font-family:inherit`)} />
                            </>
                          ) : null}
                        </div>
                        {"\n              "}
                        {ok(v.ed?.dated) ? (
                          <>
                            <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                              {L(v.ed?.extsEdit).map(($x_23, __k23) => (
                                <F key={__k23}>
                                  <button onClick={$x_23?.fn} style={S("height:34px;padding:0 12px;border-radius:999px;border:none;background:var(--kb-yumusak, #E2F6D5);color:var(--kb-ana, #163300);font-size:13px;font-weight:700;cursor:pointer")}>
                                    {c($x_23?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                          </>
                        ) : null}
                        {"\n            "}
                      </div>
                      {"\n            "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Not "}
                          <span style={S("font-weight:400;color:#6A6C6A")}>
                            {"(isteğe bağlı)"}
                          </span>
                        </span>
                        <textarea value={a(v.ed?.d?.note)} onChange={v.ed?.onNote} rows={"2"} placeholder={"Örn. Kasım kampanyası"} style={S("padding:12px 14px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n      "}
              </div>
              {"\n      "}
              <div style={S("display:flex;gap:10px;padding:16px 24px;border-top:1px solid #F0F1EE;flex-wrap:wrap")}>
                {"\n        "}
                {ok(v.ed?.isView) ? (
                  <>
                    {"\n          "}
                    <button onClick={v.ed?.del} style={S("height:50px;padding:0 20px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:15px;font-weight:600;cursor:pointer")}>
                      {"Sil"}
                    </button>
                    {"\n          "}
                    <button onClick={v.ed?.pause} style={S("height:50px;padding:0 20px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                      {c(v.ed?.pauseLabel)}
                    </button>
                    {"\n          "}
                    <div style={S("flex:1")}></div>
                    {"\n          "}
                    <button onClick={v.ed?.toEdit} style={S("height:50px;padding:0 28px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                      {"Düzenle"}
                    </button>
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok(v.ed?.isEditing) ? (
                  <>
                    {"\n          "}
                    <button onClick={v.ed?.cancel} style={S("height:50px;padding:0 22px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                      {"Vazgeç"}
                    </button>
                    {"\n          "}
                    <button onClick={v.ed?.save} style={S("flex:1;height:50px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                      {c(v.ed?.saveLabel)}
                    </button>
                    {"\n        "}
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
      {"\n"}
    </>
  );
}
