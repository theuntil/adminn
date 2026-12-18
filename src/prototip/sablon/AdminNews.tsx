// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminNews.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminNewsSablon({ v }: { v: any }) {
  return (
    <>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;animation:pageIn .4s ease backwards")}>
        {"\n\n"}
        {ok(v.isList) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;gap:12px;align-items:center;flex-wrap:wrap")}>
              {"\n    "}
              <label className={cx(H("hover", "border-color:#868685"))} style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;border:1px solid #C9CCC5;min-width:280px;flex:1;max-width:420px;color:#454745")}>
                {"\n      "}
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                {"\n      "}
                <input value={a(v.q)} onChange={v.onQ} placeholder={"Başlıkta ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:16px;color:#0E0F0C")} />
                {"\n    "}
              </label>
              {"\n    "}
              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                {"\n      "}
                {L(v.filters).map(($f_1, __k1) => (
                  <F key={__k1}>
                    {"\n        "}
                    <button onClick={$f_1?.pick} style={S(`display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_1?.bg)};color:${a($f_1?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                      {c($f_1?.label)}
                      <span style={S("opacity:.7")}>
                        {c($f_1?.count)}
                      </span>
                    </button>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow-x:auto")}>
              {"\n    "}
              <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:minmax(240px,3fr) 130px 90px 64px 110px 80px;min-width:780px;gap:16px;padding:14px 24px;border-bottom:1px solid #E8EAE5;font-size:13px;font-weight:600;color:#6A6C6A")}>
                {"\n      "}
                <span>
                  {"Haber"}
                </span>
                <span>
                  {"Durum"}
                </span>
                <span style={S("text-align:right")}>
                  {"Okunma"}
                </span>
                <span style={S("text-align:right")}>
                  {"Yorum"}
                </span>
                <span>
                  {"Tarih"}
                </span>
                <span></span>
                {"\n    "}
              </div>
              {"\n    "}
              {L(v.rows).map(($r_2, __k2) => (
                <F key={__k2}>
                  {"\n      "}
                  <div className={cx("tb-row", H("hover", "background:#F6F7F4"))} onClick={$r_2?.open} style={S("display:grid;grid-template-columns:minmax(240px,3fr) 130px 90px 64px 110px 80px;min-width:780px;gap:16px;align-items:center;padding:14px 24px;border-bottom:1px solid #F0F1EE;cursor:pointer;transition:background .15s")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;min-width:0")}>
                      {"\n          "}
                      <span style={S(`width:64px;height:48px;border-radius:12px;background:${a($r_2?.color)};flex:none;display:grid;place-items:center;color:#163300;overflow:hidden`)}>
                        {ok($r_2?.hasThumb) ? (
                          <img src={$r_2?.thumb} alt={""} loading={"lazy"} decoding={"async"} style={S("width:100%;height:100%;object-fit:cover;display:block")} />
                        ) : null}
                        {ok($r_2?.noThumb) ? (
                          <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_2?.icon}></path>
                          </svg>
                        ) : null}
                      </span>
                      {"\n          "}
                      <div style={S("min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        {"\n            "}
                        <div style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_2?.title)}
                        </div>
                        {"\n            "}
                        <div style={S("font-size:13px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_2?.meta)}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <span style={S(`justify-self:start;height:28px;padding:0 12px;border-radius:999px;background:${a($r_2?.sBg)};color:${a($r_2?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap`)}>
                      {c($r_2?.status)}
                    </span>
                    {"\n        "}
                    <span style={S("text-align:right;font-size:15px;font-variant-numeric:tabular-nums")}>
                      {c($r_2?.views)}
                    </span>
                    {"\n        "}
                    <span style={S("text-align:right;font-size:15px;font-variant-numeric:tabular-nums")}>
                      {c($r_2?.comments)}
                    </span>
                    {"\n        "}
                    <span style={S("font-size:14px;color:#454745")}>
                      {c($r_2?.date)}
                    </span>
                    {"\n        "}
                    <div style={S("display:flex;gap:4px;justify-content:flex-end")}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$r_2?.edit} title={"Düzenle"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M4 20h4L19 9l-4-4L4 16z"}></path>
                        </svg>
                      </button>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$r_2?.del} title={"Sil"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer")}>
                        <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                          <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                        </svg>
                      </button>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.noRows) ? (
                <>
                  <div style={S("padding:48px;text-align:center;font-size:16px;color:#6A6C6A")}>
                    {"Bu filtreye uyan haber yok."}
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.isPending) ? (
          <>
            {"\n  "}
            {/* 45: yazarın yayındaki habere önerdiği değişiklikler (önceden panelde onaylanamıyordu) */}
            <Dc ad="BekleyenDegisiklikler" api={v.api} />
            {ok(v.hasPending) ? (
              <>
                {"\n    "}
                <div style={S("display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 20px;border-radius:20px;background:#E2F6D5")}>
                  {"\n      "}
                  <span style={S("font-size:16px;font-weight:600;color:#163300")}>
                    {c(v.pendingCount)}
                    {" haber inceleme bekliyor"}
                  </span>
                  {"\n      "}
                  <button className={cx(H("hover", "background:#0D1F00"))} onClick={v.approveAll} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#163300;color:#fff;font-size:14px;font-weight:600;cursor:pointer")}>
                    {"Tümünü onayla"}
                  </button>
                  {"\n    "}
                </div>
                {"\n  "}
              </>
            ) : null}
            {"\n  "}
            {L(v.pendingCards).map(($p_3, __k3) => (
              <F key={__k3}>
                {"\n    "}
                <section className={cx("m-stack")} style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:20px;display:grid;grid-template-columns:160px minmax(0,1fr);gap:20px;align-items:stretch")}>
                  {"\n      "}
                  <div style={S(`position:relative;border-radius:16px;background:${a($p_3?.color)};min-height:120px;display:grid;place-items:center;color:#163300;overflow:hidden`)}>
                    {ok($p_3?.hasCover) ? (
                      <img src={$p_3?.cover} alt={""} loading={"lazy"} decoding={"async"} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block")} />
                    ) : null}
                    {ok($p_3?.noCover) ? (
                      <svg width={"28"} height={"28"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h0"}></path>
                      </svg>
                    ) : null}
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;flex-direction:column;gap:10px;min-width:0")}>
                    {"\n        "}
                    <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                      {"\n          "}
                      <span style={S("height:26px;padding:0 10px;border-radius:999px;background:#EDF0EA;font-size:13px;font-weight:600;color:#163300;display:inline-flex;align-items:center")}>
                        {c($p_3?.topic)}
                      </span>
                      {"\n          "}
                      <span style={S("height:26px;padding:0 10px;border-radius:999px;background:#EDF0EA;font-size:13px;font-weight:600;color:#163300;display:inline-flex;align-items:center")}>
                        {c($p_3?.type)}
                      </span>
                      {"\n          "}
                      <span style={S("height:26px;padding:0 10px;border-radius:999px;background:#FFF1D1;font-size:13px;font-weight:600;color:#6B4500;display:inline-flex;align-items:center")}>
                        {"Gönderildi "}
                        {c($p_3?.date)}
                      </span>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <h3 style={S("margin:0;font-size:22px;line-height:1.25;font-weight:600;letter-spacing:-0.018em")}>
                      {c($p_3?.title)}
                    </h3>
                    {"\n        "}
                    <p style={S("margin:0;font-size:15px;line-height:1.5;color:#454745")}>
                      {c($p_3?.spot)}
                    </p>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:10px;margin-top:auto;flex-wrap:wrap")}>
                      {"\n          "}
                      <span style={S(`width:32px;height:32px;border-radius:999px;background:${a($p_3?.aColor)};display:grid;place-items:center;font-size:12px;font-weight:700;color:#163300;overflow:hidden;flex:none`)}>
                        {ok($p_3?.aHasLogo) ? (
                          <>
                            <img src={$p_3?.aLogo} alt={""} style={S("width:22px;height:22px;object-fit:contain")} />
                          </>
                        ) : null}
                        {ok($p_3?.aNoLogo) ? (
                          <>
                            {c($p_3?.initials)}
                          </>
                        ) : null}
                      </span>
                      {"\n          "}
                      <span style={S("font-size:14px;font-weight:600;flex:1")}>
                        {c($p_3?.author)}
                        {" "}
                        <span style={S("font-weight:400;color:#6A6C6A")}>
                          {"· "}
                          {c($p_3?.source)}
                        </span>
                      </span>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$p_3?.view} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Ön izle"}
                      </button>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$p_3?.edit} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Düzenle"}
                      </button>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#F7D3D5"))} onClick={$p_3?.reject} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Reddet"}
                      </button>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#80E142"))} onClick={$p_3?.approve} style={S("height:40px;padding:0 18px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                        {"Onayla ve yayınla"}
                      </button>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </section>
                {"\n  "}
              </F>
            ))}
            {"\n  "}
            {ok(v.noPending) ? (
              <>
                {"\n    "}
                <section style={S("background:#EDF0EA;border-radius:24px;padding:56px 24px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center")}>
                  {"\n      "}
                  <div style={S("width:64px;height:64px;border-radius:999px;background:#9FE870;display:grid;place-items:center;animation:popIn .5s ease both")}>
                    <svg width={"28"} height={"28"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                      <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                    </svg>
                  </div>
                  {"\n      "}
                  <div style={S("font-size:22px;font-weight:600")}>
                    {"Hepsi tamam"}
                  </div>
                  {"\n      "}
                  <div style={S("font-size:16px;color:#454745")}>
                    {"Onay bekleyen haber kalmadı."}
                  </div>
                  {"\n    "}
                </section>
                {"\n  "}
              </>
            ) : null}
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.isDetail) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;flex-direction:column;gap:20px;width:100%")}>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                {"\n      "}
                {/* 45: bu haberde yazarın onay bekleyen değişikliği (yoksa çizilmez) */}
                {ok(v.d?.id) ? (
                  <Dc ad="BekleyenDegisiklikler" api={v.api} haber={v.d?.id} />
                ) : null}
                <div style={S("display:flex;flex-wrap:wrap;gap:16px;align-items:stretch")}>
                  {"\n      "}
                  <section style={S("flex:1.8 1 460px;min-width:0;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow:hidden")}>
                    {"\n        "}
                    <div role={v.d?.coverRol} tabIndex={v.d?.coverTab} aria-label={v.d?.coverAria} onClick={v.d?.coverAc} onKeyDown={v.d?.coverTus} style={S(`height:clamp(200px,26vw,320px);background:${a(v.d?.color)};display:grid;place-items:center;color:#163300;position:relative;overflow:hidden;cursor:${a(v.d?.coverCur)}`)}>
                      {/* 44: kapak <img> — inince yumuşakça belirir (arka plan görseli "pat" diye geliyordu) */}
                      {ok(v.d?.cover) ? (
                        <img src={v.d?.cover} alt={""} decoding={"async"} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block")} />
                      ) : null}
                      {ok(v.d?.coverVid) ? (
                        <>
                          {/* 43: videolu habere oynat düğmesi — basınca video büyük görünümde oynar */}
                          <span aria-hidden={"true"} style={S("position:relative;width:72px;height:72px;border-radius:999px;background:rgba(255,255,255,.92);color:#163300;display:grid;place-items:center;box-shadow:0 6px 24px rgba(14,15,12,.28)")}>
                            <svg width={"30"} height={"30"} viewBox={"0 0 24 24"} fill={"currentColor"}>
                              <path d={"M8 5v14l11-7z"}></path>
                            </svg>
                          </span>
                        </>
                      ) : null}
                      {ok(v.d?.noCover) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;align-items:center;gap:8px")}>
                            <svg width={"40"} height={"40"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h0"}></path>
                            </svg>
                            {"\n          "}
                            <span style={S("position:absolute;left:20px;bottom:16px;font-size:13px;font-weight:600;color:#163300;background:rgba(255,255,255,.8);padding:6px 10px;border-radius:999px")}>
                              {c(v.d?.coverLabel)}
                            </span>
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("padding:28px;display:flex;flex-direction:column;gap:14px")}>
                      {"\n          "}
                      <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                        {"\n            "}
                        <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a(v.d?.sBg)};color:${a(v.d?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center`)}>
                          {c(v.d?.status)}
                        </span>
                        {"\n            "}
                        <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;display:inline-flex;align-items:center")}>
                          {c(v.d?.topicName)}
                        </span>
                        {"\n            "}
                        <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;display:inline-flex;align-items:center")}>
                          {c(v.d?.type)}
                        </span>
                        {"\n            "}
                        {ok(v.d?.showcase) ? (
                          <>
                            <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#FFEB69;color:#3A341C;font-size:13px;font-weight:600;display:inline-flex;align-items:center")}>
                              {"★ Vitrinde"}
                            </span>
                          </>
                        ) : null}
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <h2 style={S("margin:0;font-size:32px;line-height:1.15;font-weight:600;letter-spacing:-0.021em")}>
                        {c(v.d?.title)}
                      </h2>
                      {"\n          "}
                      <div style={S("display:flex;gap:6px;flex-wrap:wrap")}>
                        {L(v.d?.tagList).map(($g_4, __k4) => (
                          <F key={__k4}>
                            <span style={S("height:26px;padding:0 10px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:12px;font-weight:600;display:inline-flex;align-items:center")}>
                              {"#"}
                              {c($g_4)}
                            </span>
                          </F>
                        ))}
                      </div>
                      {"\n          "}
                      {ok(v.d?.canPush) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-radius:20px;background:#F6F7F4")}>
                            {"\n              "}
                            <span style={S("width:44px;height:44px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center;flex:none")}>
                              <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"}></path>
                              </svg>
                            </span>
                            {"\n              "}
                            <span style={S("flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:700")}>
                                {"Telefonlara bildirim"}
                              </span>
                              <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                                {c(v.d?.pushInfo)}
                              </span>
                            </span>
                            {"\n              "}
                            <button className={cx(H("hover", "background:#80E142"))} type={"button"} onClick={v.d?.push} style={S("height:44px;padding:0 20px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none")}>
                              {"Bildirim gönder"}
                            </button>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      <p style={S("margin:0;font-size:17px;line-height:1.55;color:#454745")}>
                        {c(v.d?.spot)}
                      </p>
                      {"\n          "}
                      <div style={S("display:flex;align-items:center;gap:12px;padding-top:6px")}>
                        {"\n            "}
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a(v.d?.aColor)};display:grid;place-items:center;font-weight:700;font-size:14px;color:#163300;overflow:hidden;flex:none`)}>
                          {ok(v.d?.aHasLogo) ? (
                            <>
                              <img src={v.d?.aLogo} alt={""} style={S("width:28px;height:28px;object-fit:contain")} />
                            </>
                          ) : null}
                          {ok(v.d?.aNoLogo) ? (
                            <>
                              {c(v.d?.initials)}
                            </>
                          ) : null}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column")}>
                          <button onClick={v.d?.openAuthor} style={S("border:none;background:none;padding:0;text-align:left;font-size:15px;font-weight:600;cursor:pointer;color:#0E0F0C;text-decoration:underline;text-underline-offset:3px")}>
                            {c(v.d?.author)}
                          </button>
                          <span style={S("font-size:14px;color:#6A6C6A")}>
                            {c(v.d?.date)}
                            {" · "}
                            {c(v.d?.source)}
                          </span>
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </section>
                  {"\n      "}
                  <div style={S("flex:1 1 320px;max-width:100%;display:flex;flex-direction:column;gap:12px;min-width:0")}>
                    {"\n      "}
                    <div style={S("display:grid;grid-template-columns:1fr 1fr;gap:12px")}>
                      {"\n        "}
                      {L(v.d?.stats).map(($s_5, __k5) => (
                        <F key={__k5}>
                          {"\n          "}
                          <button className={cx(H("hover", "border-color:#163300;transform:translateY(-1px)"))} onClick={$s_5?.go} style={S(`text-align:left;background:#fff;border:1px solid #E8EAE5;border-radius:20px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:16px 18px;display:flex;align-items:center;gap:14px;min-width:0;cursor:${a($s_5?.cur)};transition:border-color .15s,transform .15s`)}>
                            {"\n            "}
                            <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($s_5?.tint)};color:#163300;display:grid;place-items:center;flex:none`)}>
                              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$s_5?.icon}></path>
                              </svg>
                            </span>
                            {"\n            "}
                            <span style={S("display:flex;flex-direction:column;gap:2px;min-width:0")}>
                              <span style={S("font-size:20px;line-height:1.15;font-weight:800;letter-spacing:-0.02em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:#0E0F0C")}>
                                {c($s_5?.value)}
                              </span>
                              <span style={S("font-size:13px;color:#454745")}>
                                {c($s_5?.label)}
                              </span>
                            </span>
                            {"\n          "}
                          </button>
                          {"\n        "}
                        </F>
                      ))}
                      {"\n      "}
                    </div>
                    {"\n      "}
                    <section style={S("flex:1;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:16px")}>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:10px")}>
                        <h3 style={S("margin:0;flex:1;font-size:18px;font-weight:600")}>
                          {"Son 7 gün okunma"}
                        </h3>
                        <button onClick={v.d?.goStats} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                          {"Detaylı istatistik"}
                        </button>
                      </div>
                      {"\n        "}
                      <div style={S("flex:1;min-height:140px;display:flex;align-items:stretch;gap:10px")}>
                        {"\n          "}
                        {L(v.d?.bars).map(($b_6, __k6) => (
                          <F key={__k6}>
                            {"\n            "}
                            <div style={S("flex:1;display:flex;flex-direction:column;justify-content:flex-end;min-width:0")}>
                              <div style={S(`width:100%;height:${a($b_6?.h)};background:${a($b_6?.c)};border-radius:10px;transition:height .6s cubic-bezier(.2,.8,.2,1)`)}></div>
                            </div>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n        "}
                      <div style={S("display:flex;gap:10px")}>
                        {L(v.d?.bars).map(($b_7, __k7) => (
                          <F key={__k7}>
                            <span style={S("flex:1;text-align:center;font-size:12px;color:#6A6C6A")}>
                              {c($b_7?.label)}
                            </span>
                          </F>
                        ))}
                      </div>
                      {"\n      "}
                    </section>
                    {"\n      "}
                  </div>
                  {"\n      "}
                </div>
                {"\n\n      \n\n      "}
                {/* 45: sosyal medya paylaşımları — sitedeki sırayla metnin ardında, medyanın üstünde (boşsa çizilmez) */}
                {ok(v.d?.id) ? (
                  <Dc ad="SosyalGomuListesi" liste={v.d?.gomuler} />
                ) : null}
                {ok(v.d?.hasMedia) ? (
                  <>
                    {"\n      "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:22px;display:flex;flex-direction:column;gap:14px")}>
                      {"\n        "}
                      <div style={S("display:flex;align-items:center;gap:8px")}>
                        <span style={S("flex:1;font-size:18px;font-weight:600")}>
                          {"Haber medyası"}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {c(v.d?.mediaCount)}
                        </span>
                      </div>
                      {"\n        "}
                      <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px")}>
                        {"\n          "}
                        {L(v.d?.media).map(($m_8, __k8) => (
                          <F key={__k8}>
                            {"\n            "}
                            <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$m_8?.open} style={S("border-radius:16px;border:1px solid #E8EAE5;overflow:hidden;display:flex;flex-direction:column;background:#fff;cursor:zoom-in;transition:transform .15s")}>
                              {"\n              "}
                              <div style={S(`position:relative;height:100px;background:${a($m_8?.bg)};background-image:url(${a($m_8?.thumb)});background-size:cover;background-position:center;display:grid;place-items:center;color:#163300`)}>
                                {"\n                "}
                                <span style={S(`width:38px;height:38px;border-radius:999px;background:rgba(255,255,255,.92);display:grid;place-items:center;opacity:${a($m_8?.iconOp)}`)}>
                                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"currentColor"} stroke={"none"}>
                                    <path d={$m_8?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                "}
                                <span style={S("position:absolute;left:8px;bottom:8px;height:22px;padding:0 8px;border-radius:999px;background:rgba(14,15,12,.7);color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap")}>
                                  {c($m_8?.badge)}
                                </span>
                                {"\n              "}
                              </div>
                              {"\n              "}
                              <div style={S("padding:10px 12px;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($m_8?.name)}
                                </span>
                                <span style={S("font-size:11px;color:#6A6C6A")}>
                                  {c($m_8?.meta)}
                                </span>
                              </div>
                              {"\n            "}
                            </div>
                            {"\n          "}
                          </F>
                        ))}
                        {"\n        "}
                      </div>
                      {"\n      "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {ok(v.d?.id) && (
                  <Dc ad="HaberAiGorevleri" haber={v.d?.id} api={v.api} />
                )}
                {"\n\n      \n\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  <div style={S("display:flex;justify-content:space-between;align-items:center;padding:16px 16px 8px")}>
                    {"\n          "}
                    <h3 style={S("margin:0;font-size:18px;font-weight:600")}>
                      {"Yorumlar "}
                      <span style={S("color:#6A6C6A;font-weight:500")}>
                        {c(v.d?.commentCount)}
                      </span>
                    </h3>
                    {"\n        "}
                  </div>
                  {"\n        "}
                  {L(v.d?.comments).map(($c_9, __k9) => (
                    <F key={__k9}>
                      {"\n          "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;gap:14px;padding:14px 16px;border-radius:16px")}>
                        {"\n            "}
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($c_9?.color)};display:grid;place-items:center;font-weight:700;font-size:14px;color:#163300;flex:none`)}>
                          {c($c_9?.initials)}
                        </span>
                        {"\n            "}
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:6px")}>
                          {"\n              "}
                          <div style={S("display:flex;gap:8px;align-items:center;flex-wrap:wrap")}>
                            {"\n                "}
                            <button onClick={$c_9?.openUser} style={S("border:none;background:none;padding:0;font-size:15px;font-weight:600;cursor:pointer;color:#0E0F0C")}>
                              {c($c_9?.name)}
                            </button>
                            {"\n                "}
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c($c_9?.time)}
                              {" · ♥ "}
                              {c($c_9?.likes)}
                            </span>
                            {"\n                "}
                            <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($c_9?.sBg)};color:${a($c_9?.sFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                              {c($c_9?.status)}
                            </span>
                            {"\n              "}
                          </div>
                          {"\n              "}
                          <div style={S("font-size:15px;line-height:1.5")}>
                            {c($c_9?.text)}
                          </div>
                          {"\n            "}
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;gap:4px;align-items:flex-start")}>
                          {"\n              "}
                          {ok($c_9?.canApprove) ? (
                            <>
                              <button className={cx(H("hover", "background:#C5EDAB"))} onClick={$c_9?.approve} title={"Onayla"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:#E2F6D5;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                </svg>
                              </button>
                            </>
                          ) : null}
                          {"\n              "}
                          <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$c_9?.del} title={"Sil"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer")}>
                            <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                            </svg>
                          </button>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n        "}
                  {ok(v.d?.noComments) ? (
                    <>
                      <div style={S("padding:16px 16px 24px;font-size:15px;color:#6A6C6A")}>
                        {"Bu habere henüz yorum yapılmadı."}
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n\n  "}
            </div>
            {"\n  "}
            {ok(v.lb?.open) ? (
              <>
                {"\n    "}
                <div data-flow={"1"} style={S("position:fixed;inset:0;z-index:80;background:rgba(8,9,7,.94);display:flex;flex-direction:column;animation:pageIn .2s ease both")}>
                  {"\n      "}
                  <div style={S("display:flex;align-items:center;gap:12px;padding:16px 20px;color:#fff")}>
                    {"\n        "}
                    <span style={S("flex:1;min-width:0;display:flex;flex-direction:column")}>
                      <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                        {c(v.lb?.name)}
                      </span>
                      <span style={S("font-size:12px;color:rgba(255,255,255,.6)")}>
                        {c(v.lb?.counter)}
                        {" · "}
                        {c(v.lb?.meta)}
                      </span>
                    </span>
                    {"\n        "}
                    <button onClick={v.lb?.close} style={S("width:44px;height:44px;border-radius:999px;border:none;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M6 6l12 12M18 6 6 18"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;padding:0 80px")}>
                    {"\n        "}
                    {ok(v.lb?.isImg) ? (
                      <>
                        <div style={S(`width:100%;height:100%;background-image:url(${a(v.lb?.src)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></div>
                      </>
                    ) : null}
                    {"\n        "}
                    {ok(v.lb?.oynar) ? (
                      <>
                        {/* 43: gerçek oynatıcı (önceden yalnız oynat simgesi çizilen bir kutuydu, video hiç oynamıyordu) */}
                        <video key={a(v.lb?.src)} src={v.lb?.src} poster={v.lb?.poster || undefined} controls={true} playsInline={true} preload={"metadata"} style={S("width:min(960px,100%);max-height:100%;aspect-ratio:16/9;border-radius:20px;background:#000;display:block")}></video>
                      </>
                    ) : null}
                    {ok(v.lb?.oynamaz) ? (
                      <>
                        <div style={S("position:relative;width:min(960px,100%);aspect-ratio:16/9;border-radius:20px;overflow:hidden;background:#163300;display:grid;place-items:center")}>
                          {ok(v.lb?.poster) ? (
                            <img src={v.lb?.poster} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.4")} />
                          ) : null}
                          <span role={"status"} style={S("position:relative;max-width:80%;padding:14px 20px;border-radius:16px;background:rgba(14,15,12,.66);color:#fff;font-size:15px;font-weight:600;line-height:1.45;text-align:center")}>
                            {c(v.lb?.mesaj)}
                          </span>
                        </div>
                      </>
                    ) : null}
                    {"\n        "}
                    {ok(v.lb?.isAud) ? (
                      <>
                        <div style={S("width:min(560px,100%);border-radius:24px;background:#FFD7EF;padding:28px;display:flex;align-items:center;gap:18px;color:#163300")}>
                          <span aria-hidden={"true"} style={S("width:64px;height:64px;border-radius:999px;background:#fff;display:grid;place-items:center;flex:none")}>
                            <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={"M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"}></path>
                            </svg>
                          </span>
                          <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:10px")}>
                            <span style={S("font-size:16px;font-weight:700")}>
                              {c(v.lb?.name)}
                            </span>
                            {/* 43: gerçek ses oynatıcısı (önceden süre çubuğu yalnız çizimdi) */}
                            {ok(v.lb?.sesVar) ? (
                              <audio key={a(v.lb?.src)} src={v.lb?.src} controls={true} preload={"metadata"} style={S("width:100%")}></audio>
                            ) : (
                              <span style={S("font-size:13px")}>{"Ses dosyası yok."}</span>
                            )}
                          </div>
                        </div>
                      </>
                    ) : null}
                    {"\n        "}
                    <button className={cx(H("hover", "background:rgba(255,255,255,.24)"))} onClick={v.lb?.prev} style={S("position:absolute;left:20px;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M15 6l-6 6 6 6"}></path>
                      </svg>
                    </button>
                    {"\n        "}
                    <button className={cx(H("hover", "background:rgba(255,255,255,.24)"))} onClick={v.lb?.next} style={S("position:absolute;right:20px;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M9 6l6 6-6 6"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("display:flex;justify-content:center;gap:8px;padding:16px 20px 22px;overflow-x:auto")}>
                    {"\n        "}
                    {L(v.lb?.thumbs).map(($t_10, __k10) => (
                      <F key={__k10}>
                        <button onClick={$t_10?.pick} style={S(`width:72px;height:52px;border-radius:10px;border:2px solid ${a($t_10?.ring)};background:${a($t_10?.bg)};background-image:url(${a($t_10?.src)});background-size:cover;background-position:center;opacity:${a($t_10?.op)};cursor:pointer;flex:none;color:#fff;font-size:11px;font-weight:700`)}>
                          {c($t_10?.lbl)}
                        </button>
                      </F>
                    ))}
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
        {ok(v.ncNew) ? (
          <>
            <Dc ad="NewsComposer" mode={"new"} preset={v.rid} db={v.db} api={v.api} />
          </>
        ) : null}
        {"\n"}
        {ok(v.ncEdit) ? (
          <>
            {/* 45: haberin yapay zekâ görevleri düzenleyicinin yan sütununda (NewsComposer) */}
            <Dc ad="NewsComposer" mode={"edit"} rid={v.rid} db={v.db} api={v.api} />
          </>
        ) : null}
        {"\n\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
