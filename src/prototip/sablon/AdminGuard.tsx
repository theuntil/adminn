// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminGuard.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminGuardSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-AdminGuard" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes gdIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n@keyframes gdFade{from{opacity:0}to{opacity:1}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:24px;width:100%;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
        {"\n\n"}
        {ok(v.v?.blocks) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;flex-wrap:wrap;gap:12px")}>
              <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={v.bl?.hero?.go} style={S(`flex:2 1 340px;min-width:0;min-height:156px;padding:22px;border-radius:28px;background:var(--kb-ana, #163300);color:#fff;box-shadow:inset 0 0 0 3px ${a(v.bl?.hero?.ring)};display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:pointer;transition:transform .2s`)}>
                <span style={S("font-size:15px;font-weight:600;color:var(--kb-vurgu, #9FE870)")}>
                  {c(v.bl?.hero?.k)}
                </span>
                <div style={S("display:flex;align-items:flex-end;justify-content:space-between;gap:16px")}>
                  <span style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(48px,7vw,64px);line-height:.9;color:var(--kb-vurgu, #9FE870)")}>
                      {c(v.bl?.hero?.v)}
                    </span>
                    <span style={S("font-size:13px;color:rgba(255,255,255,.82)")}>
                      {c(v.bl?.hero?.d)}
                    </span>
                  </span>
                </div>
              </div>
              {L(v.bl?.cards).map(($c_1, __k1) => (
                <F key={__k1}>
                  <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$c_1?.go} style={S(`flex:1 1 170px;min-width:0;min-height:156px;padding:20px;border-radius:28px;background:${a($c_1?.bg)};box-shadow:inset 0 0 0 3px ${a($c_1?.ring)};display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:${a($c_1?.cur)};transition:transform .2s,box-shadow .2s`)}>
                    <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                      <span style={S("font-size:15px;font-weight:600;color:var(--kb-ana, #163300)")}>
                        {c($c_1?.k)}
                      </span>
                      <span style={S("width:36px;height:36px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$c_1?.icon}></path>
                        </svg>
                      </span>
                    </div>
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($c_1?.v)}
                      </span>
                      <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                        {c($c_1?.d)}
                      </span>
                    </div>
                  </div>
                </F>
              ))}
            </div>
            {"\n  "}
            <div style={S("display:flex;gap:10px;flex-wrap:wrap;align-items:center")}>
              <label style={S("flex:1 1 240px;max-width:420px;display:flex;align-items:center;gap:10px;height:48px;padding:0 18px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                <input value={a(v.bl?.q)} onChange={v.bl?.onQ} placeholder={"IP, cihaz, e-posta ya da sebep ara"} aria-label={"IP, cihaz, e-posta ya da sebep ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
              </label>
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px;animation:gdFade .25s ease both")}>
              {"\n    "}
              {L(v.bl?.rows).map(($b_2, __k2) => (
                <F key={__k2}>
                  {"\n      "}
                  <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$b_2?.open} style={S("display:flex;align-items:center;gap:16px;padding:16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                    {"\n        "}
                    <span style={S(`width:52px;height:52px;border-radius:999px;background:${a($b_2?.tint)};color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none`)}>
                      <svg aria-hidden={"true"} width={"21"} height={"21"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={$b_2?.icon}></path>
                      </svg>
                    </span>
                    {"\n        "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                      <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                        <span style={S(`font-size:16px;font-weight:700;font-family:${a($b_2?.ff)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis`)}>
                          {c($b_2?.value)}
                        </span>
                        <span style={S("flex:none;height:22px;padding:0 8px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                          {c($b_2?.kind)}
                        </span>
                      </span>
                      <span style={S("font-size:13px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($b_2?.line)}
                      </span>
                    </span>
                    {"\n        "}
                    <span className={cx("sh-hide-m")} style={S("flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:96px")}>
                      <span style={S("font-size:15px;font-weight:700")}>
                        {c($b_2?.dur)}
                      </span>
                      <span style={S("font-size:12px;color:#6A6C6A")}>
                        {c($b_2?.scope)}
                      </span>
                    </span>
                    {"\n        "}
                    <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                      <path d={"M9 6l6 6-6 6"}></path>
                    </svg>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.bl?.empty) ? (
                <>
                  <div style={S("padding:44px 16px;text-align:center;display:flex;flex-direction:column;gap:6px")}>
                    <span style={S("font-size:16px;font-weight:700")}>
                      {c(v.bl?.emptyT)}
                    </span>
                    <span style={S("font-size:14px;color:#6A6C6A")}>
                      {c(v.bl?.emptyS)}
                    </span>
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n  "}
            <div className={cx(H("hover", "background:var(--kb-notr, #EDF0EA)"))} onClick={v.bl?.toGuard} style={S("display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:24px;background:var(--kb-notr-acik, #F6F7F4);cursor:pointer")}>
              {"\n    "}
              <span style={S("width:44px;height:44px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M4 5h16v11H9l-5 4z"}></path>
                </svg>
              </span>
              {"\n    "}
              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                <span style={S("font-size:15px;font-weight:700")}>
                  {"Yorum engelleri ayrı bir sayfada"}
                </span>
              </span>
              <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                <path d={"M9 6l6 6-6 6"}></path>
              </svg>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.guard) ? (
          <>
            {"\n  "}
{ok(v.cg?.ana) ? (<>
            <div style={S("display:flex;flex-wrap:wrap;gap:12px")}>
              <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={v.cg?.hero?.go} style={S(`flex:2 1 340px;min-width:0;min-height:156px;padding:22px;border-radius:28px;background:var(--kb-ana, #163300);color:#fff;box-shadow:inset 0 0 0 3px ${a(v.cg?.hero?.ring)};display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:pointer;transition:transform .2s`)}>
                <span style={S("font-size:15px;font-weight:600;color:var(--kb-vurgu, #9FE870)")}>
                  {c(v.cg?.hero?.k)}
                </span>
                <div style={S("display:flex;align-items:flex-end;justify-content:space-between;gap:16px")}>
                  <span style={S("display:flex;flex-direction:column;gap:8px;min-width:0")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(48px,7vw,64px);line-height:.9;color:var(--kb-vurgu, #9FE870)")}>
                      {c(v.cg?.hero?.v)}
                    </span>
                    <span style={S("font-size:13px;color:rgba(255,255,255,.82)")}>
                      {c(v.cg?.hero?.d)}
                    </span>
                  </span>
                  <div aria-hidden={"true"} style={S("display:flex;align-items:flex-end;gap:5px;height:64px;flex:none")}>
                    {L(v.cg?.bars).map(($b_3, __k3) => (
                      <F key={__k3}>
                        <span title={$b_3?.t} style={S(`width:12px;height:${a($b_3?.h)};min-height:4px;border-radius:6px;background:${a($b_3?.hc)}`)}></span>
                      </F>
                    ))}
                  </div>
                </div>
              </div>
              {L(v.cg?.cards).map(($c_4, __k4) => (
                <F key={__k4}>
                  <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$c_4?.go} style={S(`flex:1 1 170px;min-width:0;min-height:156px;padding:20px;border-radius:28px;background:${a($c_4?.bg)};box-shadow:inset 0 0 0 3px ${a($c_4?.ring)};display:flex;flex-direction:column;justify-content:space-between;gap:16px;cursor:${a($c_4?.cur)};transition:transform .2s,box-shadow .2s`)}>
                    <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                      <span style={S("font-size:15px;font-weight:600;color:var(--kb-ana, #163300)")}>
                        {c($c_4?.k)}
                      </span>
                      <span style={S("width:36px;height:36px;border-radius:999px;background:#fff;color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                        <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$c_4?.icon}></path>
                        </svg>
                      </span>
                    </div>
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c($c_4?.v)}
                      </span>
                      <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                        {c($c_4?.d)}
                      </span>
                    </div>
                  </div>
                </F>
              ))}
            </div>
            {"\n  "}
            <section style={S("display:flex;flex-direction:column;gap:12px")}>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:2px;padding:0 2px")}>
                <span style={S("font-size:18px;font-weight:600")}>
                  {"Koruma düzeyi"}
                </span>
              </div>
              {"\n    "}
              <div role={"radiogroup"} aria-label={"Koruma düzeyi"} style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px")}>
                {"\n      "}
                {L(v.cg?.levels).map(($l_5, __k5) => (
                  <F key={__k5}>
                    <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} type={"button"} role={"radio"} aria-checked={$l_5?.on} onClick={$l_5?.pick} style={S(`display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:24px;border:2px solid ${a($l_5?.bd)};background:${a($l_5?.bg)};cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s`)}>
                      <span style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                        <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($l_5?.ib)};color:var(--kb-ana, #163300);display:grid;place-items:center`)}>
                          <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$l_5?.icon}></path>
                          </svg>
                        </span>
                        <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($l_5?.rb)};display:grid;place-items:center`)}>
                          <span style={S(`width:12px;height:12px;border-radius:999px;background:var(--kb-ana, #163300);opacity:${a($l_5?.ro)}`)}></span>
                        </span>
                      </span>
                      <span style={S("display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-size:16px;font-weight:700;color:#0E0F0C")}>
                          {c($l_5?.label)}
                        </span>
                        {/* 62: düzey kartında anlatım yok (yalnız ad) */}
                        {ok($l_5?.desc) ? (
                        <span style={S("font-size:13px;line-height:1.45;color:#454745")}>
                          {c($l_5?.desc)}
                        </span>
                        ) : null}
                      </span>
                    </button>
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n  "}
            </section>
            {/* 43: kurallar ayrı bölümlerde — burada yalnız özet satırları; basınca kendi bölümü açılır */}
            <section style={S("display:flex;flex-direction:column;gap:12px")}>
              <div style={S("display:flex;flex-direction:column;gap:2px;padding:0 2px")}>
                <span style={S("font-size:18px;font-weight:600")}>
                  {"Kurallar"}
                </span>
              </div>
              <div className="kb-yg-liste">
                {L(v.cg?.girisler).map(($g, __kg) => (
                  <F key={__kg}>
                    <button type={"button"} className="kb-yg-satir" onClick={$g?.ac} aria-label={$g?.aria}>
                      <span className="kb-yg-simge" aria-hidden={"true"}>
                        <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={$g?.icon}></path>
                        </svg>
                      </span>
                      <span className="kb-yg-metin">
                        <span className="kb-yg-ad">{c($g?.label)}</span>
                        <span className="kb-yg-ozet">{c($g?.ozet)}</span>
                      </span>
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                        <path d={"M9 6l6 6-6 6"}></path>
                      </svg>
                    </button>
                  </F>
                ))}
              </div>
            </section>
</>) : null}
            {"\n  "}
{ok(v.cg?.detay) ? (<>
            <div className="kb-yg-detay">
              <button type={"button"} className="kb-yg-geri" onClick={v.cg?.geri}>
                <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M15 6l-6 6 6 6"}></path>
                </svg>
                {"Tüm yorum ayarları"}
              </button>
              {"\n    "}
              <>
                {"\n      "}
{ok(v.cg?.b?.words) ? (<>
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:16px")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                    <span style={S("flex:1 1 180px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Yasaklı kelimeler"}
                      </span>
                      <span style={S("font-size:13px;color:#454745")}>
                        {c(v.cg?.wordSub)}
                      </span>
                    </span>
                    <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.cg?.bulk} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                      {"Toplu ekle"}
                    </button>
                  </div>
                  {"\n        "}
                  <div style={S("display:flex;gap:8px")}>
                    <input className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.cg?.w)} onChange={v.cg?.onW} onKeyDown={v.cg?.wKey} placeholder={"Kelime ya da ifade yaz, Enter’a bas"} aria-label={"Yasaklı kelime ekle"} style={S("flex:1;min-width:0;height:52px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;outline:none")} />
                    <button onClick={v.cg?.addW} style={S("height:52px;padding:0 22px;border-radius:999px;border:none;background:var(--kb-ana, #163300);color:#fff;font-size:15px;font-weight:600;cursor:pointer;flex:none")}>
                      {"Ekle"}
                    </button>
                  </div>
                  {"\n        "}
                  <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                    {"\n          "}
                    {L(v.cg?.words).map(($w_6, __k6) => (
                      <F key={__k6}>
                        <span style={S("height:38px;padding:0 6px 0 14px;border-radius:999px;background:var(--kb-notr-acik, #F6F7F4);display:inline-flex;align-items:center;gap:8px;max-width:100%")}>
                          <span style={S("font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($w_6?.w)}
                          </span>
                          <span title={"Son 30 günde yakalanan yorum"} style={S("font-size:12px;color:#6A6C6A")}>
                            {c($w_6?.hits)}
                          </span>
                          <button type={"button"} onClick={$w_6?.del} aria-label={$w_6?.aria} style={S("width:26px;height:26px;border-radius:999px;border:none;background:#fff;color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                            <svg aria-hidden={"true"} width={"11"} height={"11"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"}>
                              <path d={"M6 6l12 12M18 6 6 18"}></path>
                            </svg>
                          </button>
                        </span>
                      </F>
                    ))}
                    {"\n          "}
                    {ok(v.cg?.noWords) ? (
                      <>
                        <span style={S("font-size:14px;color:#6A6C6A;padding:8px 2px")}>
                          {"Henüz yasaklı kelime yok."}
                        </span>
                      </>
                    ) : null}
                    {"\n        "}
                  </div>
                  {"\n        "}
                  <div style={S("margin:0 -12px -12px")}>
                    {L(v.cg?.wordRows).map(($r_7, __k7) => (
                      <F key={__k7}>
                        <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_7?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                          <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                            <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$r_7?.icon}></path>
                            </svg>
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600")}>
                              {c($r_7?.label)}
                            </span>
                          </span>
                          {ok($r_7?.isPick) ? (
                            <>
                              <span style={S("flex:none;max-width:44%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_7?.val)}
                              </span>
                              <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                <path d={"M9 6l6 6-6 6"}></path>
                              </svg>
                            </>
                          ) : null}
                          {ok($r_7?.isToggle) ? (
                            <>
                              <button type={"button"} role={"switch"} aria-checked={$r_7?.on} aria-label={$r_7?.label} onClick={$r_7?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_7?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                                <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_7?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                              </button>
                            </>
                          ) : null}
                        </div>
                      </F>
                    ))}
                  </div>
                  {"\n      "}
                </section>
</>) : null}
                {"\n      "}
{ok(v.cg?.b?.content) ? (<>
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                  <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px 6px")}>
                    <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"İçerik kuralları"}
                      </span>
                    </span>
                  </div>
                  {L(v.cg?.content).map(($r_8, __k8) => (
                    <F key={__k8}>
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_8?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                        <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_8?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600")}>
                            {c($r_8?.label)}
                          </span>
                        </span>
                        {ok($r_8?.isPick) ? (
                          <>
                            <span style={S("flex:none;max-width:44%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($r_8?.val)}
                            </span>
                            <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </>
                        ) : null}
                        {ok($r_8?.isToggle) ? (
                          <>
                            <button type={"button"} role={"switch"} aria-checked={$r_8?.on} aria-label={$r_8?.label} onClick={$r_8?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_8?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                              <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_8?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                            </button>
                          </>
                        ) : null}
                      </div>
                    </F>
                  ))}
                </section>
</>) : null}
                {"\n    "}
              </>
              {"\n    "}
              <>
                {"\n      "}
{ok(v.cg?.b?.bot) ? (<>
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                  <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px 6px")}>
                    <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Bot ve spam koruması"}
                      </span>
                    </span>
                  </div>
                  {L(v.cg?.bot).map(($r_9, __k9) => (
                    <F key={__k9}>
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_9?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                        <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_9?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600")}>
                            {c($r_9?.label)}
                          </span>
                        </span>
                        {ok($r_9?.isPick) ? (
                          <>
                            <span style={S("flex:none;max-width:44%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($r_9?.val)}
                            </span>
                            <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </>
                        ) : null}
                        {ok($r_9?.isToggle) ? (
                          <>
                            <button type={"button"} role={"switch"} aria-checked={$r_9?.on} aria-label={$r_9?.label} onClick={$r_9?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_9?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                              <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_9?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                            </button>
                          </>
                        ) : null}
                      </div>
                    </F>
                  ))}
                </section>
</>) : null}
                {"\n      "}
{ok(v.cg?.b?.auto) ? (<>
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                  <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px 6px")}>
                    <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Otomatik işlemler"}
                      </span>
                    </span>
                  </div>
                  {L(v.cg?.auto).map(($r_10, __k10) => (
                    <F key={__k10}>
                      <div className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} onClick={$r_10?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                        <span style={S("width:44px;height:44px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_10?.icon}></path>
                          </svg>
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600")}>
                            {c($r_10?.label)}
                          </span>
                        </span>
                        {ok($r_10?.isPick) ? (
                          <>
                            <span style={S("flex:none;max-width:44%;font-size:15px;font-weight:700;color:var(--kb-ana, #163300);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($r_10?.val)}
                            </span>
                            <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </>
                        ) : null}
                        {ok($r_10?.isToggle) ? (
                          <>
                            <button type={"button"} role={"switch"} aria-checked={$r_10?.on} aria-label={$r_10?.label} onClick={$r_10?.run} style={S(`width:44px;height:26px;border-radius:999px;border:none;background:${a($r_10?.track)};padding:3px;cursor:pointer;transition:background .25s;flex:none`)}>
                              <span style={S(`display:block;width:20px;height:20px;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transform:translateX(${a($r_10?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></span>
                            </button>
                          </>
                        ) : null}
                      </div>
                    </F>
                  ))}
                </section>
</>) : null}
                {"\n      "}
{ok(v.cg?.b?.muted) ? (<>
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px 6px")}>
                    <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Susturulan okurlar"}
                      </span>
                      <span style={S("font-size:13px;color:#454745")}>
                        {"Siteyi okuyabilir ama yorum yazamaz."}
                      </span>
                    </span>
                    <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.cg?.mute} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                      {"Okur sustur"}
                    </button>
                  </div>
                  {"\n        "}
                  {L(v.cg?.muted).map(($m_11, __k11) => (
                    <F key={__k11}>
                      <div style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px")}>
                        <span style={S("width:44px;height:44px;border-radius:999px;background:#FFD7EF;color:var(--kb-ana, #163300);display:grid;place-items:center;font-size:14px;font-weight:800;flex:none")}>
                          {c($m_11?.ini)}
                        </span>
                        <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($m_11?.name)}
                          </span>
                          <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($m_11?.line)}
                          </span>
                        </span>
                        <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={$m_11?.lift} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                          {"Kaldır"}
                        </button>
                      </div>
                    </F>
                  ))}
                  {"\n        "}
                  {ok(v.cg?.noMuted) ? (
                    <>
                      <div style={S("padding:20px 16px;font-size:14px;color:#6A6C6A")}>
                        {"Susturulan okur yok."}
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                </section>
</>) : null}
                {"\n    "}
              </>
              {"\n  "}
            </div>
</>) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.locale) ? (
          <>
            {"\n  "}
            <Dc ad="DilYonetimi" db={v.db} api={v.api} />
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.bd?.open) ? (
          <>
            <div data-flow={"1"} onClick={v.bd?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              <div className={cx("kb-pencere")} onClick={v.stop} role={"dialog"} aria-modal={"true"} aria-label={v.bd?.title} style={S("width:100%;max-width:520px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:gdIn .3s ease both")}>
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1;text-wrap:balance;overflow-wrap:anywhere")}>
                      {c(v.bd?.title)}
                    </span>
                  </span>
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.bd?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                <div style={S("display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px")}>
                  {L(v.bd?.cards).map(($c_12, __k12) => (
                    <F key={__k12}>
                      <div style={S(`padding:16px 18px;border-radius:22px;background:${a($c_12?.bg)};display:flex;flex-direction:column;gap:6px;min-width:0`)}>
                        <span style={S("font-size:13px;color:#454745")}>
                          {c($c_12?.k)}
                        </span>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($c_12?.v)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {c($c_12?.d)}
                        </span>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n        "}
                <div style={S("border:1px solid #E8EAE5;border-radius:22px;overflow:hidden")}>
                  {L(v.bd?.rows).map(($r_13, __k13) => (
                    <F key={__k13}>
                      <div style={S("display:flex;align-items:baseline;gap:14px;padding:14px 16px;border-bottom:1px solid #F0F1EE")}>
                        <span style={S("flex:none;width:96px;font-size:13px;color:#454745")}>
                          {c($r_13?.k)}
                        </span>
                        <span style={S("flex:1;min-width:0;font-size:14px;font-weight:600;overflow-wrap:anywhere")}>
                          {c($r_13?.v)}
                        </span>
                      </div>
                    </F>
                  ))}
                </div>
                {"\n        "}
                <div style={S("display:flex;gap:10px;flex-wrap:wrap")}>
                  <button onClick={v.bd?.changeDur} style={S("flex:1 1 150px;height:52px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);font-size:15px;font-weight:600;cursor:pointer")}>
                    {"Süreyi değiştir"}
                  </button>
                  <button onClick={v.bd?.remove} style={S("flex:1 1 150px;height:52px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:15px;font-weight:600;cursor:pointer")}>
                    {"Engeli kaldır"}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {"\n\n"}
        {ok(v.gp?.open) ? (
          <>
            <div data-flow={"1"} onClick={v.gp?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
              <div className={cx("kb-pencere")} onClick={v.stop} role={"dialog"} aria-modal={"true"} aria-label={v.gp?.title} style={S("width:100%;max-width:480px;max-height:calc(100vh - 48px);overflow:auto;background:#fff;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:18px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:gdIn .3s ease both")}>
                <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:8px")}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1;text-wrap:balance;overflow-wrap:anywhere")}>
                      {c(v.gp?.title)}
                    </span>
                  </span>
                  <button className={cx(H("hover", "background:var(--kb-notr-koyu, #E2E7DD)"))} onClick={v.gp?.close} aria-label={"Kapat"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:var(--kb-notr, #EDF0EA);color:var(--kb-ana, #163300);cursor:pointer;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {ok(v.gp?.isOpts) ? (
                  <>
                    <div role={"radiogroup"} style={S("display:flex;flex-direction:column;gap:8px")}>
                      {L(v.gp?.opts).map(($o_14, __k14) => (
                        <F key={__k14}>
                          <button className={cx(H("hover", "border-color:var(--kb-ana, #163300)"))} type={"button"} role={"radio"} aria-checked={$o_14?.on} onClick={$o_14?.pick} style={S(`display:flex;align-items:center;gap:14px;min-height:60px;padding:12px 18px;border-radius:18px;border:2px solid ${a($o_14?.bd)};background:${a($o_14?.bg)};cursor:pointer;text-align:left;font-family:inherit;transition:border-color .2s,background .2s`)}>
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:16px;font-weight:600;color:#0E0F0C")}>
                                {c($o_14?.label)}
                              </span>
                            </span>
                            <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($o_14?.rb)};display:grid;place-items:center;flex:none`)}>
                              <span style={S(`width:12px;height:12px;border-radius:999px;background:var(--kb-ana, #163300);opacity:${a($o_14?.ro)}`)}></span>
                            </span>
                          </button>
                        </F>
                      ))}
                    </div>
                  </>
                ) : null}
                {"\n        "}
                {ok(v.gp?.isBulk) ? (
                  <>
                    <textarea className={cx(H("focus", "border-color:var(--kb-ana, #163300);box-shadow:0 0 0 1px var(--kb-ana, #163300)"))} value={a(v.gp?.text)} onChange={v.gp?.onText} rows={"7"} placeholder={"Her satıra bir kelime ya da ifade yaz. Virgülle de ayırabilirsin."} aria-label={"Kelimeler"} style={S("min-height:160px;padding:14px 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;font-family:inherit;color:inherit;resize:vertical;outline:none")} />
                    <span style={S("font-size:13px;color:#454745")}>
                      {c(v.gp?.count)}
                    </span>
                    <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.gp?.save} style={S("height:54px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer;flex:none")}>
                      {"Kelimeleri ekle"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                {ok(v.gp?.isList) ? (
                  <>
                    {"\n          "}
                    <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:var(--kb-notr, #EDF0EA);color:#454745")}>
                      <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                        <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                      </svg>
                      <input value={a(v.gp?.q)} onChange={v.gp?.onQ} placeholder={v.gp?.ph} aria-label={v.gp?.ph} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
                    </label>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:2px;max-height:340px;overflow:auto;margin:0 -8px")}>
                      {L(v.gp?.items).map(($i_15, __k15) => (
                        <F key={__k15}>
                          <button className={cx(H("hover", "background:var(--kb-notr-acik, #F6F7F4)"))} type={"button"} onClick={$i_15?.pick} style={S("display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:16px;border:none;background:none;cursor:pointer;text-align:left;font-family:inherit")}>
                            <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($i_15?.fbg)};background-image:url(${a($i_15?.flag)});background-size:cover;background-position:center;display:grid;place-items:center;font-size:14px;font-weight:800;color:var(--kb-ana, #163300);flex:none;box-shadow:inset 0 0 0 1px rgba(14,15,12,.08)`)}>
                              {c($i_15?.fini)}
                            </span>
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                {c($i_15?.title)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($i_15?.sub)}
                              </span>
                            </span>
                            <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                              <path d={"M9 6l6 6-6 6"}></path>
                            </svg>
                          </button>
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.gp?.empty) ? (
                        <>
                          <div style={S("padding:28px 12px;text-align:center;font-size:14px;color:#6A6C6A")}>
                            {"Sonuç bulunamadı."}
                          </div>
                        </>
                      ) : null}
                    </div>
                    {"\n        "}
                  </>
                ) : null}
                {"\n        "}
                {ok(v.gp?.isImport) ? (
                  <>
                    {"\n          "}
                    <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px")}>
                      {L(v.gp?.cards).map(($c_16, __k16) => (
                        <F key={__k16}>
                          <div style={S(`padding:14px;border-radius:18px;background:${a($c_16?.bg)};display:flex;flex-direction:column;gap:4px;min-width:0`)}>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                              {c($c_16?.v)}
                            </span>
                            <span style={S("font-size:12px;line-height:1.35;color:#454745")}>
                              {c($c_16?.k)}
                            </span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                    {"\n          "}
                    <button className={cx(H("hover", "background:var(--kb-vurgu-hover, #80E142)"))} onClick={v.gp?.save} style={S("height:54px;border-radius:999px;border:none;background:var(--kb-vurgu, #9FE870);color:var(--kb-ana, #163300);font-size:16px;font-weight:600;cursor:pointer;flex:none")}>
                      {c(v.gp?.saveLabel)}
                    </button>
                    {"\n        "}
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
