// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← NewsComposer.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function NewsComposerSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-NewsComposer" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes ncFade{from{opacity:0}to{opacity:1}}\n@keyframes ncBar{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}\n@keyframes ncSpin{to{transform:rotate(360deg)}}\n@keyframes ncSk{0%{background-position:200% 0}100%{background-position:-200% 0}}\n.nc-sk{background:linear-gradient(90deg,#E8EAE5 25%,#F6F7F4 45%,#E8EAE5 65%);background-size:200% 100%;animation:ncSk 1.4s ease-in-out infinite}\n@keyframes ncLb{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}\n.nc-sx{scrollbar-width:none}.nc-sx::-webkit-scrollbar{display:none}\n.nc-tile-x{opacity:0;transition:opacity .15s}.nc-tile:hover .nc-tile-x,.nc-tile-x:focus-visible{opacity:1}\n.nc-tile:active{cursor:grabbing}\n@media(hover:none){.nc-tile-x{opacity:1}}\n@media(max-width:860px){.nc-lang2{grid-template-columns:minmax(0,1fr)!important}.nc-langs{order:-1}.nc-langlist{flex-direction:row!important;overflow-x:auto}.nc-hide-m{display:none!important}}\n@media(max-width:640px){.nc-mos{grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-rows:150px!important}.nc-mos .nc-tile{grid-column:span 1!important;grid-row:span 1!important}.nc-mos .nc-tile:first-child{grid-column:span 2!important}.nc-mos .nc-tile:nth-child(even):last-child{grid-column:span 2!important}.nc-hide-s{display:none!important}}\n@keyframes ncIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n@keyframes ncFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-10px) rotate(3deg)}}\n@keyframes ncPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div data-flow={v.ui?.flowAttr} style={S(`position:${a(v.ui?.pos)};inset:0;z-index:${a(v.ui?.z)};background:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:ncIn .35s ease backwards`)}>
        {"\n  "}
        <div data-step={v.stp?.key} style={S(`flex:1;overflow:${a(v.ui?.ov)}`)}>
          {"\n"}
          {ok(v.ui?.flow) ? (
            <>
              {"\n    "}
              <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:12px;min-width:150px")}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.close} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                  {"\n        "}
                  <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                    {"Yeni haber"}
                  </span>
                  {"\n      "}
                </div>
                {"\n      "}
                <div className={cx("fl-step")} role={"group"} aria-label={"Adımlar"} style={S(`width:min(${a(v.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                  {"\n        "}
                  <div style={S("position:relative;height:6px")}>
                    <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    <span style={S(`position:absolute;left:${a(v.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                  </div>
                  {"\n        "}
                  <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                    <div style={S(`display:flex;justify-content:space-between;width:${a(v.stp?.sw)};transform:${a(v.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                      {L(v.stp?.dots).map(($dt_1, __k1) => (
                        <F key={__k1}>
                          <button className={cx("fl-lab")} data-on={$dt_1?.on} onClick={$dt_1?.go} aria-label={$dt_1?.aria} aria-current={$dt_1?.ac} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_1?.lw)};color:${a($dt_1?.lc)};opacity:${a($dt_1?.op)};pointer-events:${a($dt_1?.pe)};transition:color .25s ease,opacity .3s ease;padding:0;border:none;background:none;font-family:inherit;cursor:${a($dt_1?.cur)}`)}>
                            {c($dt_1?.label)}
                          </button>
                        </F>
                      ))}
                    </div>
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("justify-self:end;min-width:150px;display:flex;justify-content:flex-end")}>
                  {"\n        "}
                  {ok(v.notDone) ? (
                    <>
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.saveDraft} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Taslak kaydet"}
                      </button>
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </>
          ) : null}
          {"\n\n    "}
          <div className={cx("nc-sayfa")} style={S(`max-width:${a(v.ui?.max)};margin:0 auto;padding:${a(v.ui?.pagePad)};display:flex;flex-direction:column;gap:${a(v.ui?.gap)}`)}>
            {"\n\n      "}
            {ok(v.ui?.flow) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                  {"\n          "}
                  {ok(v.head?.hasIcon) ? (
                    <>
                      <img src={v.head?.icon} alt={""} style={S("width:150px;height:150px;object-fit:contain;animation:ncFloat 5s ease-in-out infinite")} />
                    </>
                  ) : null}
                  {"\n          "}
                  <h1 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:60px;line-height:.92;font-weight:400;text-wrap:balance")}>
                    {c(v.head?.t)}
                  </h1>
                  {"\n          \n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.ui?.edit) ? (
              <>
                {"\n        "}
                <div className={cx("nc-ust")} style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                  {"\n          "}
                  <span style={S(`height:30px;padding:0 12px;border-radius:999px;background:${a(v.stBg)};color:${a(v.stFg)};font-size:13px;font-weight:700;display:inline-flex;align-items:center`)}>
                    {c(v.f?.status)}
                  </span>
                  {/* 45: yazarın bu haberde onay bekleyen değişikliği var; form o hâlle açıldı */}
                  {ok(v.bekleyenNot) ? (
                    <span style={S("height:30px;padding:0 12px;border-radius:999px;background:#FFF1D1;color:#6B4500;font-size:13px;font-weight:700;display:inline-flex;align-items:center")}>
                      {"Değişikliğin onay bekliyor"}
                    </span>
                  ) : null}
                  {"\n          "}
                  <span style={S("font-size:14px;color:#6A6C6A")}>
                    {c(v.editMeta)}
                  </span>
                  {"\n          "}
                  <div style={S("flex:1")}></div>
                  {"\n          "}
                  <button onClick={v.back2list} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Vazgeç"}
                  </button>
                  {"\n          "}
                  <button className={cx(H("hover", "background:#80E142"))} onClick={v.saveEdit} style={S("height:44px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Kaydet"}
                  </button>
                  {"\n        "}
                </div>
                {"\n        "}
                <nav className={cx("nc-atla nc-sx")} aria-label={"Bölümler"} style={S("display:flex;gap:8px;flex-wrap:wrap;position:sticky;top:72px;z-index:5;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);padding:8px 0")}>
                  {"\n          "}
                  {L(v.jumps).map(($j_2, __k2) => (
                    <F key={__k2}>
                      <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$j_2?.go} style={S("height:36px;padding:0 14px;border-radius:999px;border:1px solid #E8EAE5;background:#fff;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {c($j_2?.label)}
                      </button>
                    </F>
                  ))}
                  {"\n        "}
                </nav>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {/* 45: düzenlemede iki sütun — solda içerik, sağda yayın ayarları; akışta sarmalayıcılar görünmez (display:contents) */}
            <div className={cx("nc-duzen")} data-duzen={v.ui?.duzen}>
            <div className={cx("nc-duzen-ana")}>
            {ok(v.sh?.type) ? (
              <>
                {"\n        "}
                <div id={"nc-type"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:16px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Tür"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;max-width:760px;width:100%;margin:0 auto")}>
                    {"\n            "}
                    {L(v.types).map(($t_3, __k3) => (
                      <F key={__k3}>
                        {"\n              "}
                        <button className={cx(H("hover", "border-color:#163300"))} onClick={$t_3?.pick} style={S(`display:flex;flex-direction:column;align-items:center;gap:10px;padding:32px 24px;border-radius:28px;border:2px solid ${a($t_3?.ring)};background:${a($t_3?.bg)};cursor:pointer;text-align:center;transition:border-color .2s,background .2s`)}>
                          {"\n                "}
                          <span style={S(`width:64px;height:64px;border-radius:999px;background:${a($t_3?.ib)};color:#163300;display:grid;place-items:center;transition:background .2s`)}>
                            <svg width={"30"} height={"30"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$t_3?.icon}></path>
                            </svg>
                          </span>
                          {"\n                "}
                          <span style={S("font-size:18px;font-weight:700;color:#0E0F0C")}>
                            {c($t_3?.label)}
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
            {ok(v.sh?.catGrid) ? (
              <>
                {"\n        "}
                <div id={"nc-cat"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:16px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Kategori"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px")}>
                    {"\n            "}
                    {L(v.cats).map(($c_4, __k4) => (
                      <F key={__k4}>
                        {"\n              "}
                        <button className={cx(H("hover", "transform:translateY(-2px)"))} onClick={$c_4?.pick} style={S(`position:relative;height:120px;border-radius:20px;border:3px solid ${a($c_4?.ring)};background:${a($c_4?.color)};background-image:url(${a($c_4?.cover)});background-size:cover;background-position:center;cursor:pointer;overflow:hidden;padding:0;transition:transform .15s`)}>
                          {"\n                "}
                          <span style={S("position:absolute;left:10px;bottom:10px;height:30px;padding:0 12px;border-radius:999px;background:#fff;color:#163300;font-size:14px;font-weight:700;display:inline-flex;align-items:center;gap:6px")}>
                            {c($c_4?.name)}
                          </span>
                          {"\n                "}
                          {ok($c_4?.on) ? (
                            <>
                              <span style={S("position:absolute;top:10px;right:10px;width:28px;height:28px;border-radius:999px;background:#163300;color:#9FE870;display:grid;place-items:center;animation:ncPop .3s ease both")}>
                                <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                                </svg>
                              </span>
                            </>
                          ) : null}
                          {"\n              "}
                        </button>
                        {"\n            "}
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  {ok(v.err?.cat) ? (
                    <>
                      <span style={S("font-size:14px;color:#CB272F;text-align:center")}>
                        {"Bir kategori seç."}
                      </span>
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.title) ? (
              <>
                {"\n        "}
                <div id={"nc-title"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:18px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Başlık ve spot"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div className={cx("nc-ic-izgara")} style={S(`display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${a(v.ui?.kol)}),1fr));gap:24px;align-items:start`)}>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:18px")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n            "}
                        <div style={S("display:flex;justify-content:space-between")}>
                          <span style={S("font-size:14px;font-weight:600")}>
                            {"Başlık"}
                          </span>
                          <span style={S(`font-size:13px;color:${a(v.titleCountC)}`)}>
                            {c(v.titleCount)}
                            {"/110"}
                          </span>
                        </div>
                        {"\n            "}
                        <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.title)} onChange={v.on?.title} rows={"2"} placeholder={"Okuru ilk cümlede yakala"} style={S(`padding:14px 16px;border-radius:10px;border:1px solid ${a(v.bd?.title)};font-size:22px;font-weight:600;line-height:1.3;outline:none;resize:none;font-family:inherit`)} />
                        {"\n            "}
                        {ok(v.err?.title) ? (
                          <>
                            <span style={S("font-size:14px;color:#CB272F")}>
                              {"Başlık en az 10 karakter olmalı."}
                            </span>
                          </>
                        ) : null}
                        {"\n          "}
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Spot"}
                        </span>
                        <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.spot)} onChange={v.on?.spot} rows={"3"} placeholder={"Haberin özeti, bir iki cümle"} style={S("padding:14px 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Etiketler"}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:52px;padding:8px 10px;border-radius:10px;border:1px solid #C9CCC5")}>
                          {"\n              "}
                          {L(v.tags).map(($t_5, __k5) => (
                            <F key={__k5}>
                              <span style={S("height:32px;padding:0 6px 0 12px;border-radius:999px;background:#E2F6D5;color:#163300;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:4px")}>
                                {"#"}
                                {c($t_5?.t)}
                                <button onClick={$t_5?.rm} style={S("width:22px;height:22px;border-radius:999px;border:none;background:transparent;color:#163300;cursor:pointer;font-size:14px")}>
                                  {"×"}
                                </button>
                              </span>
                            </F>
                          ))}
                          {"\n              "}
                          <input value={a(v.f?.tagInput)} onChange={v.on?.tagInput} onKeyDown={v.on?.tagKey} placeholder={"Yaz ve Enter’a bas"} style={S("flex:1;min-width:140px;height:34px;border:none;outline:none;font-size:15px")} />
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:10px;position:sticky;top:0")}>
                      {"\n            "}
                      <span style={S("font-size:14px;font-weight:600")}>
                        {"Sitede böyle görünecek"}
                      </span>
                      {"\n            "}
                      <div style={S("border-radius:24px;overflow:hidden;border:1px solid #E8EAE5;box-shadow:0 8px 30px rgba(14,15,12,.06)")}>
                        {"\n              "}
                        <div style={S(`position:relative;height:240px;background:#EDF0EA;background-image:url(${a(v.f?.cover)});background-size:cover;background-position:center`)}>
                          {"\n                "}
                          {ok(v.f?.breaking) ? (
                            <>
                              <span style={S("position:absolute;left:0;right:0;top:0;height:32px;background:#CB272F;color:#fff;font-size:12px;font-weight:800;letter-spacing:.06em;display:flex;align-items:center;padding:0 16px")}>
                                {"SON DAKİKA"}
                              </span>
                            </>
                          ) : null}
                          {"\n                "}
                          <span style={S("position:absolute;left:14px;bottom:14px;height:28px;padding:0 12px;border-radius:999px;background:#fff;color:#163300;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px")}>
                            {c(v.rv?.cat)}
                          </span>
                          {"\n              "}
                        </div>
                        {"\n              "}
                        <div style={S("padding:22px;display:flex;flex-direction:column;gap:10px")}>
                          {"\n                "}
                          <span style={S(`font-size:26px;font-weight:700;line-height:1.2;color:${a(v.rv?.titleC)};overflow-wrap:anywhere`)}>
                            {c(v.rv?.title)}
                          </span>
                          {"\n                "}
                          <span style={S(`font-size:16px;line-height:1.55;color:${a(v.rv?.spotC)};overflow-wrap:anywhere`)}>
                            {c(v.rv?.spotLong)}
                          </span>
                          {"\n                "}
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c(v.rv?.byline)}
                          </span>
                          {"\n              "}
                        </div>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.body) ? (
              <>
                {"\n        "}
                <div id={"nc-body"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:12px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Haber metni"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div style={S("display:flex;gap:6px;flex-wrap:wrap;padding:6px;border-radius:999px;background:#EDF0EA;width:fit-content")}>
                    {"\n            "}
                    {L(v.tools).map(($t_6, __k6) => (
                      <F key={__k6}>
                        <button className={cx(H("hover", "background:#E2F6D5"))} onClick={$t_6?.fn} title={$t_6?.tip} style={S("min-width:36px;height:36px;padding:0 10px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:14px;font-weight:700;cursor:pointer")}>
                          {c($t_6?.label)}
                        </button>
                      </F>
                    ))}
                    {"\n          "}
                  </div>
                  {"\n          "}
                  <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.body)} onChange={v.on?.body} rows={"14"} placeholder={"Haberi buraya yaz…"} style={S(`padding:18px;border-radius:16px;border:1px solid ${a(v.bd?.body)};font-size:17px;line-height:1.7;outline:none;resize:vertical;font-family:inherit`)} />
                  {"\n          "}
                  <div style={S("display:flex;justify-content:space-between;font-size:13px;color:#6A6C6A")}>
                    <span>
                      {c(v.words)}
                      {" kelime · "}
                      {c(v.readMin)}
                      {" dk okuma"}
                    </span>
                    {ok(v.err?.body) ? (
                      <>
                        <span style={S("color:#CB272F")}>
                          {"Metin en az 30 kelime olmalı."}
                        </span>
                      </>
                    ) : null}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {/* 45: sosyal medya paylaşımları — metnin altında, medyanın üstünde (sitede de bu sırada) */}
            {ok(v.sh?.body) ? (
              <div id={"nc-gomu"} style={S("animation:ncIn .4s ease both;min-width:0")}>
                <Dc ad="SosyalGomuler" api={v.api} liste={v.gomu?.liste} degis={v.gomu?.degis} taslak={v.gomu?.taslak} taslakDegis={v.gomu?.taslakDegis} bekleyen={v.err?.gomu} />
              </div>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.media) ? (
              <>
                {"\n        "}
                <div id={"nc-media"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:16px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Haber medyası"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.md?.has) ? (
                    <>
                      {"\n            "}
                      <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                        <span style={S("flex:1;min-width:160px;font-size:14px;color:#454745")}>
                          {c(v.md?.info)}
                        </span>
                        {L(v.mediaAdd).map(($m_8, __k8) => (
                          <F key={__k8}>
                            <label className={cx(H("hover", "background:#E2E7DD"))} style={S("height:40px;padding:0 14px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap")}>
                              <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$m_8?.icon}></path>
                              </svg>
                              {c($m_8?.label)}
                              <input type={"file"} accept={$m_8?.accept} multiple={true} onChange={$m_8?.onFile} style={S("display:none")} />
                            </label>
                          </F>
                        ))}
                      </div>
                      {"\n            "}
                      <div className={cx("nc-mos")} onDragOver={v.md?.zoneOver} onDrop={v.md?.zoneDrop} style={S(`display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:${a(v.md?.rowH)};gap:10px`)}>
                        {"\n              "}
                        {L(v.md?.tiles).map(($t_9, __k9) => (
                          <F key={__k9}>
                            {"\n                "}
                            <div className={cx("nc-tile")} draggable={"true"} onDragStart={$t_9?.dragStart} onDragOver={$t_9?.dragOver} onDrop={$t_9?.drop} onDragEnd={$t_9?.dragEnd} onClick={$t_9?.open} role={"button"} aria-label={$t_9?.aria} style={S(`position:relative;grid-column:span ${a($t_9?.cs)};grid-row:span ${a($t_9?.rs)};border-radius:20px;overflow:hidden;background-color:${a($t_9?.bg)};cursor:grab;opacity:${a($t_9?.o)};outline:${a($t_9?.ol)};outline-offset:-3px;transform:${a($t_9?.tf)};transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .2s,outline-color .15s;min-width:0`)}>
                              {"\n                  "}
                              {ok($t_9?.hasImg) ? (
                                <>
                                  <img src={$t_9?.src} alt={""} draggable={"false"} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none")} />
                                </>
                              ) : null}
                              {"\n                  "}
                              {ok($t_9?.noImg) ? (
                                <>
                                  <div style={S(`position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;color:${a($t_9?.fg)}`)}>
                                    <span style={S("width:56px;height:56px;border-radius:999px;background:rgba(255,255,255,.9);color:#163300;display:grid;place-items:center")}>
                                      <svg width={"24"} height={"24"} viewBox={"0 0 24 24"} fill={$t_9?.icFill} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={$t_9?.icon}></path>
                                      </svg>
                                    </span>
                                    <span style={S("font-size:14px;font-weight:600;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                      {c($t_9?.name)}
                                    </span>
                                  </div>
                                </>
                              ) : null}
                              {"\n                  "}
                              <div style={S("position:absolute;left:10px;top:10px;display:flex;gap:6px;pointer-events:none")}>
                                <span style={S("min-width:28px;height:28px;padding:0 8px;border-radius:999px;background:rgba(14,15,12,.6);color:#fff;font-size:13px;font-weight:700;display:grid;place-items:center")}>
                                  {c($t_9?.n)}
                                </span>
                                {ok($t_9?.hasKind) ? (
                                  <>
                                    <span style={S("height:28px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.92);color:#163300;font-size:12px;font-weight:700;display:inline-flex;align-items:center")}>
                                      {c($t_9?.kind)}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                              {"\n                  "}
                              <button className={cx("nc-tile-x")} onClick={$t_9?.rm} aria-label={"Kaldır"} title={"Kaldır"} style={S("position:absolute;right:10px;top:10px;width:32px;height:32px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#CB272F;display:grid;place-items:center;cursor:pointer")}>
                                <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.6"} strokeLinecap={"round"}>
                                  <path d={"M6 6l12 12M18 6 6 18"}></path>
                                </svg>
                              </button>
                              {"\n                  "}
                              {ok($t_9?.hasCap) ? (
                                <>
                                  <div style={S("position:absolute;left:0;right:0;bottom:0;padding:28px 14px 12px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.7));color:#fff;font-size:13px;line-height:1.35;pointer-events:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                                    {c($t_9?.cap)}
                                  </div>
                                </>
                              ) : null}
                              {"\n                  "}
                              {ok($t_9?.more) ? (
                                <>
                                  <div style={S("position:absolute;inset:0;background:rgba(14,15,12,.62);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;pointer-events:none")}>
                                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:1")}>
                                      {c($t_9?.moreTxt)}
                                    </span>
                                    <span style={S("font-size:13px;font-weight:600")}>
                                      {"Tümünü gör"}
                                    </span>
                                  </div>
                                </>
                              ) : null}
                              {"\n                "}
                            </div>
                            {"\n              "}
                          </F>
                        ))}
                        {"\n            "}
                      </div>
                      {"\n            \n          "}
                    </>
                  ) : null}
                  {"\n          "}
                  {ok(v.md?.empty) ? (
                    <>
                      {"\n            "}
                      <div className={cx("nc-bos-alan")} onDragOver={v.md?.zoneOver} onDragLeave={v.md?.zoneLeave} onDrop={v.md?.zoneDrop} style={S(`display:flex;flex-direction:column;align-items:center;gap:16px;padding:44px 20px;border-radius:24px;border:2px dashed ${a(v.md?.zBd)};background:${a(v.md?.zBg)};text-align:center;transition:background .2s,border-color .2s`)}>
                        {"\n              "}
                        <span style={S("width:64px;height:64px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center")}>
                          <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                          </svg>
                        </span>
                        {"\n              "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          <span style={S("font-size:18px;font-weight:700")}>
                            {"Dosyaları buraya sürükle"}
                          </span>
                        </div>
                        {"\n              "}
                        <div style={S("display:flex;gap:8px;flex-wrap:wrap;justify-content:center")}>
                          {L(v.mediaAdd).map(($m_10, __k10) => (
                            <F key={__k10}>
                              <label className={cx(H("hover", "border-color:#163300"))} style={S("height:44px;padding:0 18px;border-radius:999px;background:#fff;border:1px solid #C9CCC5;color:#163300;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$m_10?.icon}></path>
                                </svg>
                                {c($m_10?.label)}
                                {" seç"}
                                <input type={"file"} accept={$m_10?.accept} multiple={true} onChange={$m_10?.onFile} style={S("display:none")} />
                              </label>
                            </F>
                          ))}
                        </div>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.lang) ? (
              <>
                {"\n        "}
                <div id={"nc-lang"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:16px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Diller"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div className={cx("nc-lang2")} style={S("display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:20px;align-items:start")}>
                    {"\n          "}
                    <div style={S("min-width:0;display:flex;flex-direction:column;gap:14px")}>
                      {"\n          "}
                      {ok(v.trOpen) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:14px;padding:20px;border-radius:24px;background:#F6F7F4;animation:ncIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                              <span style={S("flex:1;min-width:140px;font-size:16px;font-weight:700")}>
                                {c(v.tr?.name)}
                                {" çevirisi"}
                              </span>
                              {ok(v.tr?.canAuto) ? (
                                <>
                                  <button onClick={v.tr?.auto} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#163300;color:#9FE870;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap")}>
                                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                      <path d={"M12 3l1.800 4.700L18.500 9.500l-4.700 1.800L12 16l-1.800-4.700L5.500 9.500l4.700-1.800zM19 15l.9 2.100L22 18l-2.100.9L19 21l-.9-2.100L16 18l2.100-.9z"}></path>
                                    </svg>
                                    {"Otomatik doldur"}
                                  </button>
                                </>
                              ) : null}
                              {ok(v.tr?.busy) ? (
                                <>
                                  <button onClick={v.tr?.cancel} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                                    {"Vazgeç"}
                                  </button>
                                </>
                              ) : null}
                              {ok(v.tr?.canClear) ? (
                                <>
                                  <button onClick={v.tr?.clear} style={S("height:40px;padding:0 16px;border-radius:999px;border:none;background:#fff;color:#CB272F;font-size:14px;font-weight:600;cursor:pointer")}>
                                    {"Sil"}
                                  </button>
                                </>
                              ) : null}
                            </div>
                            {"\n              "}
                            {ok(v.tr?.busy) ? (
                              <>
                                <div role={"status"} style={S("display:flex;flex-direction:column;gap:8px")}>
                                  <div style={S("display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#163300")}>
                                    <span style={S("width:18px;height:18px;border-radius:999px;border:2.500px solid #C9E9B4;border-top-color:#163300;animation:ncSpin .8s linear infinite;flex:none")}></span>
                                    <span style={S("flex:1;min-width:0")}>
                                      {c(v.tr?.busyTitle)}
                                    </span>
                                  </div>
                                  <div style={S("height:4px;border-radius:999px;background:#E2E7DD;overflow:hidden")}>
                                    <div style={S("height:100%;width:40%;border-radius:999px;background:#163300;animation:ncBar 1.3s ease-in-out infinite")}></div>
                                  </div>
                                </div>
                              </>
                            ) : null}
                            {"\n              "}
                            <div style={S("position:relative;display:flex")}>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.tr?.title)} onChange={v.tr?.onTitle} placeholder={v.tr?.phT} dir={v.tr?.dir} style={S("flex:1;min-width:0;height:52px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:17px;font-weight:600;outline:none")} />
                              {ok(v.tr?.busy) ? (
                                <>
                                  <div aria-hidden={"true"} style={S("position:absolute;inset:1px;border-radius:9px;background:#fff;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:0 16px;animation:ncFade .2s ease both")}>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:58%")}></div>
                                  </div>
                                </>
                              ) : null}
                            </div>
                            {"\n              "}
                            <div style={S("position:relative;display:flex")}>
                              <textarea value={a(v.tr?.spot)} onChange={v.tr?.onSpot} rows={"2"} placeholder={"Spot"} dir={v.tr?.dir} style={S("flex:1;min-width:0;padding:12px 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                              {ok(v.tr?.busy) ? (
                                <>
                                  <div aria-hidden={"true"} style={S("position:absolute;inset:1px;border-radius:9px;background:#fff;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:0 16px;animation:ncFade .2s ease both")}>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:92%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:61%")}></div>
                                  </div>
                                </>
                              ) : null}
                            </div>
                            {"\n              "}
                            <div style={S("position:relative;display:flex")}>
                              <textarea value={a(v.tr?.body)} onChange={v.tr?.onBody} rows={"6"} placeholder={"Metin"} dir={v.tr?.dir} style={S("flex:1;min-width:0;padding:12px 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:15px;line-height:1.6;outline:none;resize:vertical;font-family:inherit")} />
                              {ok(v.tr?.busy) ? (
                                <>
                                  <div aria-hidden={"true"} style={S("position:absolute;inset:1px;border-radius:9px;background:#fff;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:0 16px;animation:ncFade .2s ease both")}>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:96%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:88%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:93%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:72%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:84%")}></div>
                                    <div className={cx("nc-sk")} style={S("height:10px;border-radius:999px;width:45%")}></div>
                                  </div>
                                </>
                              ) : null}
                            </div>
                            {"\n              "}
                            {ok(v.tr?.aiNote) ? (
                              <>
                                <span style={S("font-size:13px;color:#454745")}>
                                  {c(v.tr?.aiNoteTxt)}
                                </span>
                              </>
                            ) : null}
                            {"\n              "}
                            {ok(v.tr?.noAi) ? (
                              <>
                                <div style={S("display:flex;align-items:center;gap:12px;flex-wrap:wrap")}>
                                  <span style={S("flex:1;min-width:200px;font-size:13px;line-height:1.45;color:#6A6C6A")}>
                                    {c(v.tr?.noAiTxt)}
                                  </span>
                                  {ok(v.isSuper) ? (
                                    <>
                                      <button onClick={v.tr?.goAi} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#fff;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                        {"Servislere git"}
                                      </button>
                                    </>
                                  ) : null}
                                </div>
                              </>
                            ) : null}
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.trNone) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;align-items:center;gap:8px;padding:48px 20px;border-radius:24px;background:#F6F7F4;text-align:center")}>
                            <span style={S("font-size:18px;font-weight:700")}>
                              {c(v.dilBos?.t)}
                            </span>
                            {ok(v.dilBos?.s) ? (
                              <span style={S("font-size:14px;line-height:1.5;color:#6A6C6A;max-width:420px")}>
                                {c(v.dilBos?.s)}
                              </span>
                            ) : null}
                          </div>
                        </>
                      ) : null}
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div className={cx("nc-langs")} style={S(`display:${v.dilYok ? "none" : "flex"};flex-direction:column;gap:8px;min-width:0`)}>
                      {"\n            "}
                      <span className={cx("nc-hide-m")} style={S("font-size:14px;font-weight:600;padding:0 4px 2px")}>
                        {"Diller"}
                      </span>
                      {"\n            "}
                      <div className={cx("nc-langlist nc-sx")} style={S("display:flex;flex-direction:column;gap:8px")}>
                        {"\n            "}
                        {L(v.langs).map(($l_21, __k21) => (
                          <F key={__k21}>
                            <button onClick={$l_21?.pick} style={S(`flex:none;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;border:2px solid ${a($l_21?.ring)};background:${a($l_21?.bg)};cursor:pointer;text-align:left;min-width:0`)}>
                              <span style={S(`position:relative;width:40px;height:40px;border-radius:999px;background:${a($l_21?.codeBg)};color:#163300;display:grid;place-items:center;font-size:12px;font-weight:800;flex:none`)}>
                                {ok($l_21?.hasFlag) ? (
                                  <>
                                    <img src={$l_21?.flag} alt={""} style={S("width:40px;height:40px;border-radius:999px;object-fit:cover;display:block")} />
                                  </>
                                ) : null}
                                {ok($l_21?.noFlag) ? (
                                  <>
                                    {c($l_21?.code)}
                                  </>
                                ) : null}
                                {ok($l_21?.done) ? (
                                  <>
                                    <span style={S("position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;border-radius:999px;background:#9FE870;border:2px solid #fff;display:grid;place-items:center")}>
                                      <svg width={"9"} height={"9"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={"M5 12.500l4.500 4.500L19 7"}></path>
                                      </svg>
                                    </span>
                                  </>
                                ) : null}
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                <span style={S("font-size:15px;font-weight:700;color:#0E0F0C;white-space:nowrap")}>
                                  {c($l_21?.name)}
                                </span>
                                <span style={S(`font-size:13px;font-weight:600;color:${a($l_21?.stC)};white-space:nowrap`)}>
                                  {c($l_21?.st)}
                                </span>
                              </span>
                            </button>
                          </F>
                        ))}
                        {"\n            "}
                      </div>
                      {"\n            \n          "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.review) ? (
              <>
                {"\n        "}
                <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:24px;align-items:start;animation:ncIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                  <div style={S("border-radius:24px;overflow:hidden;border:1px solid #E8EAE5")}>
                    {"\n            "}
                    <div style={S(`position:relative;height:220px;background:#EDF0EA;background-image:url(${a(v.f?.cover)});background-size:cover;background-position:center`)}>
                      {"\n              "}
                      {ok(v.f?.breaking) ? (
                        <>
                          <span style={S("position:absolute;left:0;right:0;top:0;height:34px;background:#CB272F;color:#fff;font-size:13px;font-weight:800;letter-spacing:.06em;display:flex;align-items:center;padding:0 16px")}>
                            {"SON DAKİKA"}
                          </span>
                        </>
                      ) : null}
                      {"\n            "}
                    </div>
                    {"\n            "}
                    <div style={S("padding:20px;display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6A6C6A")}>
                        {c(v.rv?.cat)}
                        {" · "}
                        {c(v.rv?.loc)}
                      </span>
                      <span style={S("font-size:24px;font-weight:700;line-height:1.2")}>
                        {c(v.rv?.title)}
                      </span>
                      <span style={S("font-size:15px;line-height:1.5;color:#454745")}>
                        {c(v.rv?.spot)}
                      </span>
                    </div>
                    {"\n          "}
                  </div>
                  {/* 45: habere eklenen sosyal medya paylaşımları (boşsa çizilmez) */}
                  <Dc ad="SosyalGomuListesi" liste={v.f?.gomuler} />
                  </div>
                  {"\n          "}
                  <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                    {"\n            "}
                    {L(v.rv?.groups).map(($g_22, __k22) => (
                      <F key={__k22}>
                        {"\n              "}
                        <div style={S("display:flex;flex-direction:column;border-radius:24px;background:#F6F7F4;padding:8px")}>
                          {"\n                "}
                          <span style={S("font-size:13px;font-weight:700;color:#454745;padding:10px 12px 4px")}>
                            {c($g_22?.title)}
                          </span>
                          {"\n                "}
                          {L($g_22?.rows).map(($r_23, __k23) => (
                            <F key={__k23}>
                              {"\n                  "}
                              <button className={cx(H("hover", "background:#fff"))} onClick={$r_23?.go} style={S("display:flex;align-items:center;gap:14px;padding:10px 12px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left;min-width:0")}>
                                {"\n                    "}
                                <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_23?.ib)};color:${a($r_23?.ic)};display:grid;place-items:center;flex:none`)}>
                                  <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$r_23?.icon}></path>
                                  </svg>
                                </span>
                                {"\n                    "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <span style={S("font-size:13px;color:#6A6C6A")}>
                                    {c($r_23?.k)}
                                  </span>
                                  <span style={S(`font-size:15px;font-weight:600;color:${a($r_23?.c)};overflow-wrap:anywhere`)}>
                                    {c($r_23?.v)}
                                  </span>
                                </span>
                                {"\n                    "}
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                  <path d={"M9 6l6 6-6 6"}></path>
                                </svg>
                                {"\n                  "}
                              </button>
                              {"\n                "}
                            </F>
                          ))}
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
            {"\n\n      "}
            {ok(v.sh?.done) ? (
              <>
                {"\n        "}
                <div style={S("display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;animation:ncIn .4s ease both")}>
                  {"\n          "}
                  <div style={S("display:flex;gap:10px;flex-wrap:wrap;justify-content:center")}>
                    {"\n            "}
                    <button onClick={v.openNews} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Habere git"}
                    </button>
                    {"\n            "}
                    <button onClick={v.another} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Yeni haber"}
                    </button>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            </div>
            <div className={cx("nc-duzen-yan")} role={v.ui?.yanRol} aria-label={v.ui?.yanAd}>
            {ok(v.sh?.catSel) ? (
              <div id={"nc-cat"} className={cx("nc-kart")} style={S("animation:ncIn .4s ease both")}>
                <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>{"Kategori"}</h2>
                <Dc ad="KategoriSecimi" kategoriler={v.katlar} deger={v.f?.topic} degis={v.catPick} hata={v.err?.cat} />
              </div>
            ) : null}
            {"\n\n      "}
            {/* 45: düzenlemede kapak yan sütunda (öne çıkan görsel); akışta kendi adımı */}
            {ok(v.sh?.cover) ? (
              <>
                {"\n        "}
                <div id={"nc-cover"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:14px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Kapak görseli"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div className={cx("nc-ic-izgara")} style={S(`display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${a(v.ui?.kol)}),1fr));gap:24px;align-items:start`)}>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column;gap:12px;min-width:0")}>
                      {"\n              "}
                      {ok(v.cv?.has) ? (
                        <>
                          {"\n                "}
                          <div style={S("position:relative;aspect-ratio:16 / 9;border-radius:24px;overflow:hidden;background:#EDF0EA")}>
                            {ok(v.cv?.img) ? (
                              <img src={v.f?.cover} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block")} />
                            ) : null}
                            {/* 43: kapak videoysa oynatılır (önceden yalnız afişi görünüyordu) */}
                            {ok(v.cv?.vidOynar) ? (
                              <video key={a(v.cv?.vidUrl)} src={v.cv?.vidUrl} poster={v.f?.cover || undefined} controls={true} playsInline={true} preload={"metadata"} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:block")}></video>
                            ) : null}
                            {ok(v.cv?.vidYok) ? (
                              <>
                                {ok(v.f?.cover) ? (
                                  <img src={v.f?.cover} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;opacity:.45")} />
                                ) : null}
                                <span role={"status"} style={S("position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:80%;padding:12px 16px;border-radius:14px;background:rgba(14,15,12,.66);color:#fff;font-size:14px;font-weight:600;line-height:1.45;text-align:center")}>
                                  {c(v.cv?.vidMesaj)}
                                </span>
                              </>
                            ) : null}
                            {"\n                  "}
                            <div style={S(`position:absolute;right:14px;${a(v.cv?.dugmeYer)};display:flex;gap:8px`)}>
                              <label style={S("height:40px;padding:0 16px;border-radius:999px;background:#fff;color:#163300;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 16px rgba(14,15,12,.16);cursor:pointer")}>
                                {c(v.cv?.degistir)}
                                <input type={"file"} accept={"image/*"} onChange={v.on?.coverFile} style={S("display:none")} />
                              </label>
                              <button onClick={v.cv?.remove} aria-label={a(v.cv?.silAd)} title={a(v.cv?.silAd)} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#fff;color:#CB272F;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 16px rgba(14,15,12,.16)")}>
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                                </svg>
                              </button>
                            </div>
                            {"\n                "}
                          </div>
                          {"\n              "}
                        </>
                      ) : null}
                      {"\n              "}
                      {ok(v.cv?.empty) ? (
                        <>
                          {"\n                "}
                          <label className={cx(H("hover", "border-color:#163300;background:#F2FAEC"))} onDragOver={v.cv?.over} onDragLeave={v.cv?.leave} onDrop={v.cv?.drop} style={S(`aspect-ratio:16 / 9;border-radius:24px;border:2px dashed ${a(v.cv?.bd)};background:${a(v.cv?.bg)};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;cursor:pointer;transition:background .2s,border-color .2s`)}>
                            {"\n                  "}
                            <span style={S("width:64px;height:64px;border-radius:999px;background:#E2F6D5;color:#163300;display:grid;place-items:center")}>
                              <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"}></path>
                              </svg>
                            </span>
                            {"\n                  "}
                            <span style={S("font-size:18px;font-weight:700")}>
                              {"Kapak görseli yükle"}
                            </span>
                            <span style={S("font-size:14px;line-height:1.45;color:#454745")}>
                              {"Görseli buraya sürükle ya da seçmek için tıkla"}
                            </span>
                            {"\n                  "}
                            <input type={"file"} accept={"image/*"} onChange={v.on?.coverFile} style={S("display:none")} />
                            {"\n                "}
                          </label>
                          {"\n              "}
                        </>
                      ) : null}
                      {"\n            "}
                    </div>
                    {"\n            "}
                    <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                      {"\n              "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Görsel altı yazısı"}
                        </span>
                        <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.caption)} onChange={v.on?.caption} placeholder={"Açıklama ve kaynak"} style={S("height:52px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;outline:none;min-width:0")} />
                      </div>
                      {"\n            "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            {ok(v.sh?.pub) ? (
              <>
                {"\n        "}
                <div id={"nc-pub"} className={cx("nc-bolum")} style={S(`display:flex;flex-direction:column;gap:22px;border-radius:24px;border:1px solid ${a(v.ui?.bd)};padding:${a(v.ui?.pad)};animation:ncIn .4s ease both`)}>
                  {"\n          "}
                  {ok(v.ui?.edit) ? (
                    <>
                      <h2 className={cx("nc-bolum-baslik")} tabIndex={-1}>
                        {"Yayın"}
                      </h2>
                    </>
                  ) : null}
                  {"\n          "}
                  <div className={cx("nc-ic-izgara")} style={S(`display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${a(v.ui?.kol)}),1fr));gap:24px;align-items:start`)}>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:22px;min-width:0")}>
                      {"\n          "}
                      {ok(v.isSuper) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:10px")}>
                            {"\n              "}
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Haberin sahibi"}
                            </span>
                            {"\n              "}
                            <div style={S("display:flex;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px")}>
                              {L(v.byOpts).map(($o_11, __k11) => (
                                <F key={__k11}>
                                  <button onClick={$o_11?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($o_11?.bg)};color:${a($o_11?.fg)};font-size:14px;font-weight:600;cursor:${a($o_11?.cur)};opacity:${a($o_11?.op)};white-space:nowrap`)}>
                                    {c($o_11?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                            {"\n              "}
                            {"\n              "}
                            <div style={S("display:flex;gap:8px;overflow-x:auto;padding-bottom:4px")}>
                              {"\n                "}
                              {L(v.owners).map(($w_12, __k12) => (
                                <F key={__k12}>
                                  {"\n                  "}
                                  <button onClick={$w_12?.pick} style={S(`display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;border:2px solid ${a($w_12?.ring)};background:${a($w_12?.bg)};cursor:pointer;flex:none`)}>
                                    {"\n                    "}
                                    <span style={S(`width:36px;height:36px;border-radius:999px;background:${a($w_12?.color)};display:grid;place-items:center;font-size:13px;font-weight:800;color:#163300;overflow:hidden;flex:none`)}>
                                      {ok($w_12?.hasLogo) ? (
                                        <>
                                          <img src={$w_12?.logo} alt={""} style={S("width:24px;height:24px;object-fit:contain")} />
                                        </>
                                      ) : null}
                                      {ok($w_12?.noLogo) ? (
                                        <>
                                          {c($w_12?.l)}
                                        </>
                                      ) : null}
                                    </span>
                                    {"\n                    "}
                                    <span style={S("font-size:14px;font-weight:600;color:#0E0F0C;white-space:nowrap")}>
                                      {c($w_12?.name)}
                                    </span>
                                    {"\n                    "}
                                    {ok($w_12?.hasTag) ? (
                                      <>
                                        <span style={S("height:22px;padding:0 8px;border-radius:999px;background:#163300;color:#9FE870;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                          {c($w_12?.tag)}
                                        </span>
                                      </>
                                    ) : null}
                                    {"\n                  "}
                                  </button>
                                  {"\n                "}
                                </F>
                              ))}
                              {"\n              "}
                            </div>
                            {"\n              "}
                            {ok(v.ownerErr) ? (
                              <>
                                <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#CB272F")}>
                                  {"Haberin sahibini seç."}
                                </span>
                              </>
                            ) : null}
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.isAuthorRole) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:20px;background:#F6F7F4")}>
                            <span style={S("width:40px;height:40px;border-radius:999px;background:#A0E1E1;display:grid;place-items:center;font-weight:800;color:#163300")}>
                              {"HY"}
                            </span>
                            <span style={S("flex:1;font-size:14px;color:#454745")}>
                              {"Editör onayına gider."}
                            </span>
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;border-radius:20px;border:1px solid #E8EAE5;padding:6px")}>
                        {"\n            "}
                        {L(v.pubToggles).map(($t_13, __k13) => (
                          <F key={__k13}>
                            {"\n              "}
                            <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$t_13?.fn} style={S("display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;cursor:pointer")}>
                              {"\n                "}
                              <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($t_13?.ib)};color:${a($t_13?.ic)};display:grid;place-items:center;flex:none`)}>
                                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$t_13?.icon}></path>
                                </svg>
                              </span>
                              {"\n                "}
                              <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($t_13?.label)}
                                </span>
                              </div>
                              {"\n                "}
                              <div style={S(`width:52px;height:32px;border-radius:999px;background:${a($t_13?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($t_13?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                              </div>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n          "}
                      </div>
                      {"\n          "}
                      {ok(v.f?.showcase) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:20px;background:#F6F7F4;animation:ncIn .3s ease both")}>
                            {"\n              "}
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Vitrinde ne kadar kalsın?"}
                            </span>
                            {"\n              "}
                            <div style={S("display:flex;flex-wrap:wrap;width:fit-content;border-radius:999px;background:#fff;padding:4px")}>
                              {L(v.scOpts).map(($o_14, __k14) => (
                                <F key={__k14}>
                                  <button onClick={$o_14?.pick} style={S(`height:36px;padding:0 16px;border-radius:999px;border:none;background:${a($o_14?.bg)};color:${a($o_14?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                    {c($o_14?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                            {"\n              "}
                            {ok(v.scDated) ? (
                              <>
                                <input type={"datetime-local"} value={a(v.f?.showcaseUntil)} onChange={v.on?.showcaseUntil} style={S("height:52px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;font-size:15px;outline:none;font-family:inherit")} />
                              </>
                            ) : null}
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                      {ok(v.f?.push) ? (
                        <>
                          {"\n            "}
                          <div style={S("display:flex;flex-direction:column;gap:18px;padding:20px;border-radius:24px;border:1px solid #E8EAE5;animation:ncIn .3s ease both")}>
                            {"\n              "}
                            <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                              <span style={S("flex:1;font-size:18px;font-weight:700")}>
                                {"Bildirim"}
                              </span>
                              <span style={S("height:28px;padding:0 12px;border-radius:999px;background:#EDF0EA;color:#163300;font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap")}>
                                {c(v.pushWhen)}
                              </span>
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;justify-content:center;padding:22px 14px;border-radius:20px;background:#F6F7F4")}>
                              {"\n                "}
                              <div style={S("width:100%;max-width:360px;display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:22px;background:#fff;box-shadow:0 10px 28px rgba(14,15,12,.1);box-sizing:border-box")}>
                                {"\n                  "}
                                <span style={S("width:40px;height:40px;border-radius:10px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:17px;font-weight:800;flex:none")}>
                                  {c(v.pn?.ini)}
                                </span>
                                {"\n                  "}
                                <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                  <div style={S("display:flex;justify-content:space-between;gap:8px")}>
                                    <span style={S("font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                      {c(v.pn?.site)}
                                    </span>
                                    <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap")}>
                                      {"şimdi"}
                                    </span>
                                  </div>
                                  <span style={S("font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere")}>
                                    {c(v.pn?.title)}
                                  </span>
                                  <span style={S("font-size:13px;line-height:1.35;color:#454745;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden")}>
                                    {c(v.pn?.body)}
                                  </span>
                                </div>
                                {"\n                "}
                              </div>
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px")}>
                              {"\n                "}
                              {L(v.pn?.stats).map(($k_15, __k15) => (
                                <F key={__k15}>
                                  <div style={S(`padding:14px;border-radius:18px;background:${a($k_15?.bg)};display:flex;flex-direction:column;gap:4px;min-width:0`)}>
                                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                      {c($k_15?.v)}
                                    </span>
                                    <span style={S("font-size:12px;line-height:1.3;color:#454745")}>
                                      {c($k_15?.k)}
                                    </span>
                                  </div>
                                </F>
                              ))}
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {"Başlık"}
                                </span>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c(v.pn?.titleN)}
                                </span>
                              </div>
                              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pn?.titleV)} onChange={v.pn?.onTitle} maxLength={"65"} placeholder={v.pn?.titlePh} style={S("height:52px;padding:0 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:15px;font-weight:600;outline:none;min-width:0")} />
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                                <span style={S("font-size:14px;font-weight:600")}>
                                  {"Mesaj"}
                                </span>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c(v.pn?.bodyN)}
                                </span>
                              </div>
                              <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.pn?.bodyV)} onChange={v.pn?.onBody} rows={"2"} maxLength={"140"} placeholder={v.pn?.bodyPh} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit;min-width:0")} />
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:10px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Kime gitsin?"}
                              </span>
                              {"\n                "}
                              <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:999px;background:#EDF0EA;padding:4px")}>
                                {L(v.pn?.auds).map(($o_16, __k16) => (
                                  <F key={__k16}>
                                    <button onClick={$o_16?.pick} style={S(`height:40px;border-radius:999px;border:none;background:${a($o_16?.bg)};color:${a($o_16?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                                      {c($o_16?.label)}
                                    </button>
                                  </F>
                                ))}
                              </div>
                              {"\n                "}
                              {ok(v.pn?.hasPick) ? (
                                <>
                                  {"\n                  "}
                                  <div style={S("display:flex;flex-wrap:wrap;gap:8px;align-items:center")}>
                                    {L(v.pn?.chips).map(($c_17, __k17) => (
                                      <F key={__k17}>
                                        <span style={S("display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 6px 0 14px;border-radius:999px;background:#E2F6D5;font-size:14px;font-weight:600;color:#163300")}>
                                          {c($c_17?.name)}
                                          <button onClick={$c_17?.remove} aria-label={"Kaldır"} style={S("width:28px;height:28px;border-radius:999px;border:none;background:#fff;cursor:pointer;color:#454745;font-size:15px")}>
                                            {"×"}
                                          </button>
                                        </span>
                                      </F>
                                    ))}
                                    <button onClick={v.pn?.openPick} style={S("height:40px;padding:0 16px;border-radius:999px;border:1px dashed #A8ACA4;background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                                      {c(v.pn?.pickLabel)}
                                    </button>
                                  </div>
                                  {"\n                  "}
                                  {ok(v.pn?.pickErr) ? (
                                    <>
                                      <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#CB272F")}>
                                        {c(v.pn?.pickErrTxt)}
                                      </span>
                                    </>
                                  ) : null}
                                  {"\n                "}
                                </>
                              ) : null}
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:10px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {"Nereye gitsin?"}
                              </span>
                              {"\n              "}
                              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                                {"\n                "}
                                {L(v.pushPlats).map(($p_18, __k18) => (
                                  <F key={__k18}>
                                    <button onClick={$p_18?.toggle} style={S(`height:44px;padding:0 14px 0 6px;border-radius:999px;border:2px solid ${a($p_18?.ring)};background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;opacity:${a($p_18?.op)};transition:all .2s`)}>
                                      <span style={S("width:30px;height:30px;border-radius:999px;background:#F6F7F4;display:grid;place-items:center;overflow:hidden")}>
                                        {ok($p_18?.hasLogo) ? (
                                          <>
                                            <span style={S(`width:18px;height:18px;background-image:url(${a($p_18?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                                          </>
                                        ) : null}
                                        {ok($p_18?.noLogo) ? (
                                          <>
                                            <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                              <path d={"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.500 2.600 3.800 5.600 3.800 9s-1.300 6.400-3.800 9c-2.500-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3z"}></path>
                                            </svg>
                                          </>
                                        ) : null}
                                      </span>
                                      {c($p_18?.label)}
                                    </button>
                                  </F>
                                ))}
                                {"\n              "}
                              </div>
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </>
                      ) : null}
                      {"\n          "}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;flex-direction:column;gap:22px;min-width:0")}>
                      {"\n          "}
                      {/* 32: çocuk kararı editörün (yazar kaydında gönderilmiyordu — yazara gösterilmez) */}
                      <div style={S(`display:${v.kidOn ? "flex" : "none"};flex-direction:column;gap:10px`)}>
                        {"\n            "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Çocuklar için uygun mu?"}
                        </span>
                        {"\n            "}
                        {/* 45: dar sütunda (yan sütun, telefon) seçenekler alt alta — yan yana iken metin taşıyordu */}
                        <div className={cx("nc-cocuk")} style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px")}>
                          {"\n              "}
                          {L(v.kidOpts).map(($k_19, __k19) => (
                            <F key={__k19}>
                              <button onClick={$k_19?.pick} style={S(`display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:20px;border:2px solid ${a($k_19?.ring)};background:${a($k_19?.bg)};cursor:pointer;text-align:left`)}>
                                <span style={S(`width:34px;height:34px;border-radius:999px;background:${a($k_19?.ib)};color:${a($k_19?.ic)};display:grid;place-items:center;flex:none`)}>
                                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                    <path d={$k_19?.icon}></path>
                                  </svg>
                                </span>
                                <span style={S("display:flex;flex-direction:column;gap:2px;min-width:0")}>
                                  <span style={S("font-size:15px;font-weight:700;color:#0E0F0C")}>
                                    {c($k_19?.label)}
                                  </span>
                                  {/* 32: seçeneğin alt satırı (otomatikte yapay zekânın kararı) */}
                                  <span style={S("font-size:12.5px;line-height:1.35;color:#454745")}>
                                    {c($k_19?.sub)}
                                  </span>
                                </span>
                              </button>
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n            "}
                        {ok(v.kidNo) ? (
                          <>
                            <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.kidsReason)} onChange={v.on?.kidsReason} rows={"2"} placeholder={"Neden uygun değil? (ör. şiddet içeren görüntüler)"} style={S(`padding:14px 16px;border-radius:10px;border:1px solid ${a(v.bd?.kids)};font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit;animation:ncIn .3s ease both`)} />
                          </>
                        ) : null}
                        {"\n          "}
                      </div>
                      {/* 32 (M-02): okura görünen düzeltme notu (yalnız yayındaki haber) */}
                      {ok(v.duzOn) ? (
                        <div style={S("display:flex;flex-direction:column;gap:10px")}>
                          <span style={S("font-size:14px;font-weight:600")}>
                            {"Düzeltme notu"}
                          </span>
                          <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.f?.duzeltme)} onChange={v.on?.duzeltme} rows={"2"} maxLength={600} placeholder={"Ör. Haberin ilk hâlinde yaralı sayısı yanlış yazılmıştı; düzeltildi."} style={S("padding:14px 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit")} />
                          <span style={S("font-size:12.5px;line-height:1.4;color:#454745")}>
                            {c(v.duzHint)}
                          </span>
                        </div>
                      ) : null}
                      {ok(v.surumOn) ? (
                        <Dc ad="HaberSurumleri" api={v.api} haberId={v.f?.id} baslik={v.f?.title} ozet={v.f?.spot} metin={v.f?.body} />
                      ) : null}
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:10px")}>
                        {"\n            "}
                        <span style={S("font-size:14px;font-weight:600")}>
                          {"Konum"}
                        </span>
                        {"\n            "}
                        <button className={cx(H("hover", "border-color:#163300"))} onClick={v.loc?.open} style={S("display:flex;align-items:center;gap:12px;height:56px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;background:#fff;cursor:pointer;text-align:left")}>
                          {"\n              "}
                          <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"}></path>
                          </svg>
                          {"\n              "}
                          <span style={S(`flex:1;font-size:16px;color:${a(v.loc?.c)}`)}>
                            {c(v.loc?.label)}
                          </span>
                          {"\n              "}
                          <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#454745"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M6 9l6 6 6-6"}></path>
                          </svg>
                          {"\n            "}
                        </button>
                        {"\n          "}
                      </div>
                      {"\n          "}
                      {ok(v.zamanVar) ? (
                        <>
                          <div style={S("display:flex;flex-direction:column;gap:10px")}>
                            {"\n            "}
                            <span style={S("font-size:14px;font-weight:600")}>
                              {"Yayın zamanı"}
                            </span>
                            {"\n            "}
                            <div style={S("display:flex;width:fit-content;border-radius:999px;background:#EDF0EA;padding:4px")}>
                              {L(v.whenOpts).map(($o_20, __k20) => (
                                <F key={__k20}>
                                  <button onClick={$o_20?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($o_20?.bg)};color:${a($o_20?.fg)};font-size:14px;font-weight:600;cursor:pointer`)}>
                                    {c($o_20?.label)}
                                  </button>
                                </F>
                              ))}
                            </div>
                            {"\n            "}
                            {ok(v.scheduled) ? (
                              <>
                                <input type={"datetime-local"} value={a(v.f?.date)} onChange={v.on?.date} style={S(`height:52px;padding:0 16px;border-radius:10px;border:1px solid ${a(v.bd?.date)};background:#fff;font-size:15px;outline:none;font-family:inherit`)} />
                                {ok(v.dateNote?.has) ? (
                                  <>
                                    <span style={S(`font-size:13px;line-height:1.45;font-weight:600;color:${a(v.dateNote?.c)}`)}>
                                      {c(v.dateNote?.t)}
                                    </span>
                                  </>
                                ) : null}
                              </>
                            ) : null}
                            {"\n          "}
                          </div>
                        </>
                      ) : null}
                      {"\n          "}
                    </div>
                    {"\n          "}
                  </div>
                  {"\n        "}
                </div>
                {"\n      "}
              </>
            ) : null}
            {"\n\n      "}
            
            </div>
            </div>
            {"\n    "}
          </div>
          {"\n  "}
        </div>
        {"\n\n  "}
        {ok(v.hasFooter) ? (
          <>
            {"\n    "}
            <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
              {"\n      "}
              <div style={S("width:100%;max-width:680px;display:flex;gap:10px")}>
                {"\n        "}
                {ok(v.canBack) ? (
                  <>
                    <button onClick={v.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                      {"Geri"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                {ok(v.canSkip) ? (
                  <>
                    <button onClick={v.skip} style={S("height:56px;padding:0 24px;border-radius:999px;border:none;background:transparent;color:#163300;font-size:16px;font-weight:600;cursor:pointer;text-decoration:underline")}>
                      {"Atla"}
                    </button>
                  </>
                ) : null}
                {"\n        "}
                <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.next} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                  {c(v.nextLabel)}
                </button>
                {"\n      "}
              </div>
              {"\n    "}
            </div>
            {"\n  "}
          </>
        ) : null}
        {"\n"}
        {ok(v.lb?.open) ? (
          <>
            {"\n  "}
            <div onTouchStart={v.lb?.ts} onTouchEnd={v.lb?.te} role={"dialog"} aria-label={"Medya galerisi"} style={S("position:fixed;inset:0;z-index:95;background:#0E0F0C;color:#fff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;animation:ncFade .2s ease both")}>
              {"\n    "}
              <div style={S("display:flex;align-items:center;gap:12px;padding:16px 20px;flex:none")}>
                <span style={S("height:32px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.14);font-size:14px;font-weight:700;display:inline-flex;align-items:center")}>
                  {c(v.lb?.counter)}
                </span>
                <span style={S("flex:1;min-width:0;font-size:14px;color:rgba(255,255,255,.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                  <span className={cx("nc-hide-s")}>
                    {c(v.lb?.name)}
                  </span>
                </span>
                {"\n      "}
                <button onClick={v.lb?.left} title={"Öne al"} aria-label={"Sırada öne al"} style={S(`height:40px;padding:0 12px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:600;cursor:pointer;opacity:${a(v.lb?.leftO)};white-space:nowrap`)}>
                  {"Öne al"}
                </button>
                {"\n      "}
                <button onClick={v.lb?.right} title={"Arkaya al"} aria-label={"Sırada arkaya al"} style={S(`height:40px;padding:0 12px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:600;cursor:pointer;opacity:${a(v.lb?.rightO)};white-space:nowrap`)}>
                  {"Arkaya al"}
                </button>
                {"\n      "}
                <button onClick={v.lb?.rm} title={"Kaldır"} aria-label={"Kaldır"} style={S("width:40px;height:40px;border-radius:999px;border:none;background:rgba(255,255,255,.14);color:#FF9A9F;display:grid;place-items:center;cursor:pointer;flex:none")}>
                  <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                  </svg>
                </button>
                {"\n      "}
                <button onClick={v.lb?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#fff;color:#0E0F0C;display:grid;place-items:center;cursor:pointer;flex:none")}>
                  <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"}>
                    <path d={"M6 6l12 12M18 6 6 18"}></path>
                  </svg>
                </button>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 12px")}>
                {"\n      "}
                <div key={a(v.lb?.key)} data-key={a(v.lb?.key)} style={S("width:100%;height:100%;display:flex;align-items:center;justify-content:center;animation:ncLb .28s cubic-bezier(.22,1,.36,1) both")}>
                  {"\n        "}
                  {ok(v.lb?.isImg) ? (
                    <>
                      <img src={v.lb?.src} alt={v.lb?.alt} style={S("max-width:100%;max-height:100%;object-fit:contain;border-radius:16px")} />
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.lb?.isVid) ? (
                    <>
                      <video key={a(v.lb?.src)} src={v.lb?.src} poster={v.lb?.poster || undefined} controls={true} playsInline={true} preload={"metadata"} style={S("max-width:100%;max-height:100%;border-radius:16px;background:#000")}></video>
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.lb?.isAud) ? (
                    <>
                      <div style={S("display:flex;flex-direction:column;align-items:center;gap:20px;padding:40px 32px;border-radius:28px;background:rgba(255,255,255,.08);max-width:92%")}>
                        <span style={S("width:88px;height:88px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center")}>
                          <svg width={"36"} height={"36"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"}></path>
                          </svg>
                        </span>
                        <audio src={v.lb?.src} controls={true} style={S("width:min(420px,80vw)")}></audio>
                      </div>
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.lb?.noSrc) ? (
                    <>
                      <div style={S("display:flex;flex-direction:column;align-items:center;gap:14px;color:rgba(255,255,255,.72)")}>
                        <span style={S("font-size:16px;font-weight:600")}>
                          {c(v.lb?.name)}
                        </span>
                        <span role={"status"} style={S("font-size:14px;max-width:420px;text-align:center;line-height:1.5")}>
                          {c(v.lb?.yokMetni)}
                        </span>
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n      "}
                {ok(v.lb?.multi) ? (
                  <>
                    {"\n        "}
                    <button onClick={v.lb?.prev} aria-label={"Önceki"} style={S("position:absolute;left:16px;top:50%;margin-top:-26px;width:52px;height:52px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#0E0F0C;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M15 6l-6 6 6 6"}></path>
                      </svg>
                    </button>
                    {"\n        "}
                    <button onClick={v.lb?.next} aria-label={"Sonraki"} style={S("position:absolute;right:16px;top:50%;margin-top:-26px;width:52px;height:52px;border-radius:999px;border:none;background:rgba(255,255,255,.92);color:#0E0F0C;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M9 6l6 6-6 6"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:12px;padding:16px 20px 20px;flex:none")}>
                {"\n      "}
                <div style={S("width:100%;max-width:720px;margin:0 auto;display:flex;align-items:center;gap:10px;height:52px;padding:0 8px 0 18px;border-radius:999px;background:rgba(255,255,255,.12)")}>
                  <input value={a(v.lb?.cap)} onChange={v.lb?.onCap} maxLength={"160"} placeholder={"Altyazı ekle · açıklama ve kaynak"} aria-label={"Altyazı"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;color:#fff;font-size:15px")} />
                  <span style={S("font-size:12px;color:rgba(255,255,255,.6);white-space:nowrap;padding-right:10px")}>
                    {c(v.lb?.capN)}
                  </span>
                </div>
                {"\n      "}
                <div className={cx("nc-sx")} style={S(`display:flex;gap:8px;overflow-x:auto;justify-content:${a(v.lb?.jc)};padding:2px`)}>
                  {"\n        "}
                  {L(v.lb?.thumbs).map(($t_24, __k24) => (
                    <F key={__k24}>
                      <button onClick={$t_24?.pick} aria-label={$t_24?.aria} style={S(`flex:none;width:72px;height:52px;border-radius:12px;border:none;padding:0;background-color:${a($t_24?.bg)};overflow:hidden;position:relative;cursor:pointer;opacity:${a($t_24?.o)};box-shadow:0 0 0 2px ${a($t_24?.ring)};color:#163300;display:grid;place-items:center;transition:opacity .2s`)}>
                        {ok($t_24?.hasImg) ? (
                          <>
                            <img src={$t_24?.src} alt={""} style={S("position:absolute;inset:0;width:100%;height:100%;object-fit:cover")} />
                          </>
                        ) : null}
                        {ok($t_24?.noImg) ? (
                          <>
                            <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$t_24?.icon}></path>
                            </svg>
                          </>
                        ) : null}
                      </button>
                    </F>
                  ))}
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
        {ok(v.pa?.open) ? (
          <>
            {"\n  "}
            <div onClick={v.pa?.close} style={S("position:fixed;inset:0;z-index:90;background:rgba(14,15,12,.5);display:grid;place-items:center;padding:16px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C")}>
              {"\n    "}
              <div className={cx("kb-pencere")} onClick={v.pa?.stop} role={"dialog"} aria-label={v.pa?.title} style={S("width:100%;max-width:480px;max-height:min(640px,calc(100dvh - 32px));background:#fff;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(14,15,12,.3);animation:ncIn .25s ease both")}>
                {"\n      "}
                <div style={S("display:flex;align-items:center;gap:12px;padding:20px 20px 12px 24px;flex:none")}>
                  <span style={S("flex:1;font-family:Wise,Inter,sans-serif;font-size:28px;line-height:1")}>
                    {c(v.pa?.title)}
                  </span>
                  <button onClick={v.pa?.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
                    <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M6 6l12 12M18 6 6 18"}></path>
                    </svg>
                  </button>
                </div>
                {"\n      "}
                <div style={S("padding:0 20px 12px;flex:none")}>
                  <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                      <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                    </svg>
                    <input value={a(v.pa?.q)} onChange={v.pa?.onQ} placeholder={v.pa?.ph} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                  </label>
                </div>
                {"\n      "}
                <div style={S("flex:1;min-height:0;overflow-y:auto;padding:0 12px 8px;display:flex;flex-direction:column;gap:2px")}>
                  {"\n        "}
                  {L(v.pa?.rows).map(($r_25, __k25) => (
                    <F key={__k25}>
                      {"\n          "}
                      <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_25?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:12px;border:none;border-radius:16px;background:${a($r_25?.bg)};cursor:pointer;text-align:left;min-width:0;flex:none`)}>
                        <span style={S("flex:1;min-width:0;font-size:16px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_25?.name)}
                        </span>
                        <span style={S(`width:24px;height:24px;border-radius:8px;border:2px solid ${a($r_25?.bd)};background:${a($r_25?.cb)};color:#fff;display:grid;place-items:center;flex:none`)}>
                          <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($r_25?.o)}`)}>
                            <path d={"M5 12.500l4.500 4.500L19 7"}></path>
                          </svg>
                        </span>
                      </button>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n        "}
                  {ok(v.pa?.none) ? (
                    <>
                      <span style={S("padding:24px 12px;font-size:14px;color:#6A6C6A;text-align:center")}>
                        {"Aramana uyan sonuç yok."}
                      </span>
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("padding:12px 20px 20px;border-top:1px solid #F0F1EE;flex:none")}>
                  <button onClick={v.pa?.close} style={S("width:100%;height:52px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                    {c(v.pa?.done)}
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
        {ok(v.loc?.isOpen) ? (
          <>
            <Dc ad="KonumSecici" api={v.api} deger={v.f?.konumlar} degis={v.on?.konumlar} kapat={v.loc?.close} />
            {"\n  "}
          </>
        ) : null}
        {"\n  "}
        {ok(v.agwOpen) ? (
          <>
            <Dc ad="AgencyWizard" db={v.db} api={v.api} embedded={true} onDone={v.agwDone} onClose={v.agwClose} />
          </>
        ) : null}
        {"\n"}
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
