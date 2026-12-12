// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← AdminPeople.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function AdminPeopleSablon({ v }: { v: any }) {
  return (
    <>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div style={S("display:flex;flex-direction:column;gap:20px;animation:pageIn .4s ease both")}>
        {"\n\n"}
        {ok(v.v?.users) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;gap:12px;align-items:center;flex-wrap:wrap")}>
              {"\n    "}
              <label className={cx(H("hover", "border-color:#868685"))} style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;border:1px solid #C9CCC5;flex:1;min-width:260px;max-width:400px;color:#454745")}>
                {"\n      "}
                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                  <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                </svg>
                {"\n      "}
                <input value={a(v.q)} onChange={v.onQ} placeholder={"Ad veya e-posta ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:16px;color:#0E0F0C")} />
                {"\n    "}
              </label>
              {"\n    "}
              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                {"\n      "}
                {L(v.uf).map(($f_1, __k1) => (
                  <F key={__k1}>
                    <button onClick={$f_1?.pick} style={S(`display:inline-flex;gap:6px;align-items:center;height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_1?.bg)};color:${a($f_1?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                      {c($f_1?.label)}
                      <span style={S("opacity:.7")}>
                        {c($f_1?.count)}
                      </span>
                    </button>
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow-x:auto")}>
              {"\n    "}
              <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:minmax(240px,2.4fr) 110px 130px 70px 110px 44px;min-width:760px;gap:16px;padding:14px 24px;border-bottom:1px solid #E8EAE5;font-size:13px;font-weight:600;color:#6A6C6A")}>
                <span>
                  {"Kullanıcı"}
                </span>
                <span>
                  {"Son giriş"}
                </span>
                <span>
                  {"Durum"}
                </span>
                <span style={S("text-align:right")}>
                  {"Yorum"}
                </span>
                <span>
                  {"Katılım"}
                </span>
                <span></span>
              </div>
              {"\n    "}
              {L(v.users).map(($u_2, __k2) => (
                <F key={__k2}>
                  {"\n      "}
                  <div className={cx("tb-row", H("hover", "background:#F6F7F4"))} onClick={$u_2?.open} style={S("display:grid;grid-template-columns:minmax(240px,2.4fr) 110px 130px 70px 110px 44px;min-width:760px;gap:16px;align-items:center;padding:14px 24px;border-bottom:1px solid #F0F1EE;cursor:pointer;transition:background .15s")}>
                    {"\n        "}
                    <div style={S("display:flex;align-items:center;gap:14px;min-width:0")}>
                      {"\n          "}
                      <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($u_2?.color)};display:grid;place-items:center;font-weight:700;font-size:15px;color:#163300;flex:none`)}>
                        {c($u_2?.initials)}
                      </span>
                      {"\n          "}
                      <div style={S("min-width:0;display:flex;flex-direction:column;gap:2px")}>
                        <span style={S("font-size:15px;font-weight:600")}>
                          {c($u_2?.name)}
                        </span>
                        <span style={S("font-size:13px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {"@"}
                          {c($u_2?.uname)}
                          {" · "}
                          {c($u_2?.email)}
                        </span>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <span style={S("font-size:13px;color:#454745;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                      {c($u_2?.lastSeen)}
                    </span>
                    {"\n        "}
                    <span style={S(`justify-self:start;height:28px;padding:0 12px;border-radius:999px;background:${a($u_2?.sBg)};color:${a($u_2?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap`)}>
                      {c($u_2?.status)}
                    </span>
                    {"\n        "}
                    <span style={S("text-align:right;font-size:15px;font-variant-numeric:tabular-nums")}>
                      {c($u_2?.cc)}
                    </span>
                    {"\n        "}
                    <span style={S("font-size:14px;color:#454745")}>
                      {c($u_2?.joined)}
                    </span>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$u_2?.edit} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                        <path d={"M4 20h4L19 9l-4-4L4 16z"}></path>
                      </svg>
                    </button>
                    {"\n      "}
                  </div>
                  {"\n    "}
                </F>
              ))}
              {"\n    "}
              {ok(v.noUsers) ? (
                <>
                  <div style={S("padding:48px;text-align:center;font-size:16px;color:#6A6C6A")}>
                    {"Kullanıcı bulunamadı."}
                  </div>
                </>
              ) : null}
              {"\n  "}
            </section>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.userDetail) ? (
          <>
            {"\n  "}
            <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);overflow:hidden")}>
              {"\n    "}
              <div style={S(`position:relative;height:180px;background:#163300;background-image:url(${a(v.ud?.cover)});background-size:cover;background-position:center`)}>
                {"\n      "}
                <button className={cx(H("hover", "background:#fff"))} onClick={v.ud?.editCover} style={S("position:absolute;right:16px;top:16px;height:38px;padding:0 14px;border-radius:999px;border:none;background:rgba(255,255,255,.94);color:#163300;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap")}>
                  <svg width={"15"} height={"15"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                    <path d={"M4 7h3l2-3h6l2 3h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"}></path>
                  </svg>
                  {"Kapağı değiştir"}
                </button>
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("position:relative;z-index:1;display:flex;align-items:flex-start;gap:20px;padding:0 28px 24px;flex-wrap:wrap")}>
                {"\n      "}
                <button className={cx(H("hover", "transform:scale(1.03)"))} onClick={v.ud?.editAvatar} title={"Avatarı değiştir"} style={S(`position:relative;margin-top:-56px;width:120px;height:120px;border-radius:999px;border:5px solid #fff;background:${a(v.ud?.color)};padding:0;overflow:hidden;cursor:pointer;flex:none;display:grid;place-items:center;box-shadow:0 8px 24px rgba(14,15,12,.12)`)}>
                  {"\n        "}
                  {ok(v.ud?.hasAvatar) ? (
                    <>
                      <img src={v.ud?.avatar} alt={""} style={S("width:100%;height:100%;object-fit:cover")} />
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.ud?.noAvatar) ? (
                    <>
                      <span style={S("font-size:40px;font-weight:800;color:#163300")}>
                        {c(v.ud?.initials)}
                      </span>
                    </>
                  ) : null}
                  {"\n      "}
                </button>
                {"\n      "}
                <div style={S("flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px;padding-top:18px")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                    <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:40px;line-height:1;font-weight:400")}>
                      {c(v.ud?.name)}
                    </h2>
                    {"\n          "}
                    {ok(v.ud?.verified) ? (
                      <>
                        <span title={"E-posta doğrulandı"} style={S("width:26px;height:26px;border-radius:999px;background:#9FE870;color:#163300;display:grid;place-items:center")}>
                          <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                          </svg>
                        </span>
                      </>
                    ) : null}
                    {"\n        "}
                  </div>
                  {"\n        "}
                  <span style={S("font-size:15px;color:#454745")}>
                    {"@"}
                    {c(v.ud?.username)}
                    {" · "}
                    {c(v.ud?.city)}
                    {" · "}
                    {c(v.ud?.joined)}
                    {" katıldı"}
                  </span>
                  {"\n        "}
                  <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                    {"\n          "}
                    <span style={S(`height:28px;padding:0 12px;border-radius:999px;background:${a(v.ud?.sBg)};color:${a(v.ud?.sFg)};font-size:13px;font-weight:600;display:inline-flex;align-items:center`)}>
                      {c(v.ud?.status)}
                    </span>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("display:flex;gap:8px;flex-wrap:wrap;padding-top:18px")}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#80E142"))} onClick={v.ud?.edit} style={S("white-space:nowrap;height:48px;padding:0 22px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                    {"Profili düzenle"}
                  </button>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.ud?.mail} style={S("white-space:nowrap;height:48px;padding:0 22px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer")}>
                    {"Mail gönder"}
                  </button>
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n  "}
            </section>
            {"\n  \n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:20px;align-items:start")}>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                {"\n      "}
                <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA;align-self:flex-start;flex-wrap:wrap")}>
                  {"\n        "}
                  {L(v.ud?.tabs).map(($t_3, __k3) => (
                    <F key={__k3}>
                      <button onClick={$t_3?.pick} style={S(`height:40px;padding:0 18px;border-radius:999px;border:none;background:${a($t_3?.bg)};color:${a($t_3?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;white-space:nowrap`)}>
                        {c($t_3?.label)}
                      </button>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                {ok(v.ud?.tabComments) ? (
                  <>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      {L(v.ud?.comments).map(($c_4, __k4) => (
                        <F key={__k4}>
                          {"\n            "}
                          <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;gap:14px;padding:16px;border-radius:16px")}>
                            {"\n              "}
                            <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:8px")}>
                              {"\n                "}
                              <div style={S("display:flex;gap:8px;align-items:center;flex-wrap:wrap")}>
                                <span style={S("font-size:13px;color:#6A6C6A")}>
                                  {c($c_4?.time)}
                                  {" önce · ♥ "}
                                  {c($c_4?.likes)}
                                </span>
                                <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($c_4?.sBg)};color:${a($c_4?.sFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                                  {c($c_4?.status)}
                                </span>
                              </div>
                              {"\n                "}
                              <div style={S("font-size:16px;line-height:1.5")}>
                                {c($c_4?.text)}
                              </div>
                              {"\n                "}
                              <button className={cx(H("hover", "background:#E2E7DD"))} onClick={$c_4?.openNews} style={S("align-self:flex-start;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;max-width:100%")}>
                                <span style={S("white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {"↳ "}
                                  {c($c_4?.newsTitle)}
                                </span>
                              </button>
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <button className={cx(H("hover", "background:#FBE6E7;color:#CB272F"))} onClick={$c_4?.del} style={S("width:36px;height:36px;border-radius:999px;border:none;background:transparent;color:#454745;display:grid;place-items:center;cursor:pointer;flex:none")}>
                              <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"}></path>
                              </svg>
                            </button>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.ud?.noComments) ? (
                        <>
                          <div style={S("padding:32px 16px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center")}>
                            <img src={"/assets/3d/search.webp"} alt={""} style={S("width:72px;height:72px;object-fit:contain")} />
                            <span style={S("font-size:15px;color:#6A6C6A")}>
                              {"Bu kullanıcı henüz yorum yapmadı."}
                            </span>
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.tabLikes) ? (
                  <>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      {L(v.ud?.liked).map(($l_5, __k5) => (
                        <F key={__k5}>
                          {"\n            "}
                          <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:16px")}>
                            {"\n              "}
                            <span style={S(`width:52px;height:52px;border-radius:14px;background-image:url(${a($l_5?.cover)});background-size:cover;background-position:center;flex:none`)}></span>
                            {"\n              "}
                            <button onClick={$l_5?.open} style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;border:none;background:transparent;text-align:left;cursor:pointer;padding:0")}>
                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                {c($l_5?.title)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c($l_5?.meta)}
                              </span>
                            </button>
                            {"\n              "}
                            <button onClick={$l_5?.del} title={"Beğeniyi kaldır"} style={S("width:36px;height:36px;border-radius:999px;border:none;background:#FBE6E7;color:#CB272F;display:grid;place-items:center;cursor:pointer;flex:none")}>
                              {"♥"}
                            </button>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.tabReports) ? (
                  <>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      {L(v.ud?.reports).map(($r_6, __k6) => (
                        <F key={__k6}>
                          {"\n            "}
                          <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_6?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:14px 16px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left")}>
                            {"\n              "}
                            <span style={S("width:42px;height:42px;border-radius:999px;background:#FBE6E7;color:#CB272F;display:grid;place-items:center;flex:none")}>
                              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={"M5 21V4M5 4h12l-2 4 2 4H5"}></path>
                              </svg>
                            </span>
                            {"\n              "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                {c($r_6?.reason)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                {c($r_6?.short)}
                              </span>
                            </span>
                            {"\n              "}
                            <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($r_6?.sBg)};color:${a($r_6?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                              {c($r_6?.status)}
                            </span>
                            {"\n            "}
                          </button>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.ud?.noReports) ? (
                        <>
                          <div style={S("padding:32px 16px;text-align:center;font-size:15px;color:#6A6C6A")}>
                            {"Bu kullanıcı hakkında şikâyet yok."}
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.rp?.open) ? (
                  <>
                    {"\n        "}
                    <div data-flow={"1"} onClick={v.ud?.rp?.close} style={S("position:fixed;inset:0;z-index:60;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:24px")}>
                      {"\n          "}
                      <div className={cx("kb-pencere")} onClick={v.ud?.rp?.stop} style={S("width:100%;max-width:520px;background:#fff;border-radius:32px;padding:24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 80px rgba(14,15,12,.3);animation:pageIn .3s ease both")}>
                        {"\n            "}
                        <div style={S("display:flex;align-items:flex-start;gap:12px")}>
                          <div style={S("flex:1;display:flex;flex-direction:column;gap:6px")}>
                            <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1.05")}>
                              {c(v.ud?.rp?.reason)}
                            </span>
                            <span style={S("font-size:13px;color:#6A6C6A")}>
                              {c(v.ud?.rp?.meta)}
                            </span>
                          </div>
                          <button onClick={v.ud?.rp?.close} style={S("width:40px;height:40px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;cursor:pointer;font-size:16px;flex:none")}>
                            {"×"}
                          </button>
                        </div>
                        {"\n            "}
                        <div style={S("padding:16px;border-radius:18px;background:#F6F7F4;display:flex;flex-direction:column;gap:6px")}>
                          <span style={S("font-size:12px;font-weight:700;color:#6A6C6A")}>
                            {"ŞİKÂYET EDİLEN İÇERİK"}
                          </span>
                          <span style={S("font-size:15px;line-height:1.55")}>
                            {c(v.ud?.rp?.text)}
                          </span>
                          <span style={S("font-size:12px;color:#6A6C6A")}>
                            {"↳ "}
                            {c(v.ud?.rp?.news)}
                          </span>
                        </div>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:4px")}>
                          {"\n              "}
                          {L(v.ud?.rp?.acts).map(($a_7, __k7) => (
                            <F key={__k7}>
                              <button className={cx(H("hover", "filter:brightness(.97)"))} onClick={$a_7?.fn} style={S(`display:flex;align-items:center;gap:12px;height:52px;padding:0 14px;border:none;border-radius:14px;background:${a($a_7?.bg)};color:${a($a_7?.fg)};font-size:15px;font-weight:600;cursor:pointer;text-align:left`)}>
                                <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$a_7?.icon}></path>
                                </svg>
                                <span style={S("flex:1")}>
                                  {c($a_7?.label)}
                                </span>
                              </button>
                            </F>
                          ))}
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.tabSaved) ? (
                  <>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      {L(v.ud?.saved).map(($l_8, __k8) => (
                        <F key={__k8}>
                          {"\n            "}
                          <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$l_8?.open} style={S("width:100%;display:flex;align-items:center;gap:14px;padding:12px 14px;border:none;border-radius:16px;background:transparent;cursor:pointer;text-align:left")}>
                            {"\n              "}
                            <span style={S(`width:52px;height:52px;border-radius:14px;background-image:url(${a($l_8?.cover)});background-size:cover;background-position:center;flex:none`)}></span>
                            {"\n              "}
                            <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600;color:#0E0F0C")}>
                                {c($l_8?.title)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c($l_8?.meta)}
                              </span>
                            </span>
                            {"\n              "}
                            <span style={S("width:32px;height:32px;border-radius:999px;background:#FFEB69;color:#163300;display:grid;place-items:center;flex:none")}>
                              <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"currentColor"}>
                                <path d={"M6 3h12v18l-6-4-6 4z"}></path>
                              </svg>
                            </span>
                            {"\n            "}
                          </button>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.tabActivity) ? (
                  <>
                    {"\n        "}
                    <span style={S("font-size:18px;font-weight:600;margin-top:8px")}>
                      {"Aktivite"}
                    </span>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px 28px;display:flex;flex-direction:column;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      {L(v.ud?.activity).map(($a_9, __k9) => (
                        <F key={__k9}>
                          {"\n            "}
                          <div style={S("display:flex;gap:16px")}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;align-items:center")}>
                              <span style={S(`width:12px;height:12px;border-radius:999px;background:${a($a_9?.c)};margin-top:5px`)}></span>
                              <span style={S("flex:1;width:2px;background:#E8EAE5;min-height:28px")}></span>
                            </div>
                            {"\n              "}
                            <div style={S("padding-bottom:18px;display:flex;flex-direction:column;gap:2px")}>
                              <span style={S("font-size:15px;font-weight:600")}>
                                {c($a_9?.t)}
                              </span>
                              <span style={S("font-size:13px;color:#6A6C6A")}>
                                {c($a_9?.m)}
                              </span>
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {ok(v.ud?.tabSessions) ? (
                  <>
                    {"\n        "}
                    <span style={S("font-size:18px;font-weight:600;margin-top:8px")}>
                      {"Cihazlar ve girişler"}
                    </span>
                    {"\n        "}
                    {ok(v.ud?.hasPush) ? (
                      <>
                        {"\n          "}
                        <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                          {"\n            "}
                          <div style={S("padding:14px 16px 6px;font-size:16px;font-weight:600")}>
                            {"Bildirim cihazları"}
                          </div>
                          {"\n            "}
                          {L(v.ud?.push).map(($d_10, __k10) => (
                            <F key={__k10}>
                              {"\n              "}
                              <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$d_10?.open} style={S("display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;cursor:pointer")}>
                                {"\n                "}
                                <span style={S("width:40px;height:40px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px #E8EAE5;display:grid;place-items:center;flex:none")}>
                                  <span style={S(`width:22px;height:22px;background-image:url(${a($d_10?.logo)});background-size:contain;background-repeat:no-repeat;background-position:center`)}></span>
                                </span>
                                {"\n                "}
                                <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:1px")}>
                                  <span style={S("font-size:14px;font-weight:600")}>
                                    {c($d_10?.client)}
                                  </span>
                                  <span style={S("font-size:12px;color:#6A6C6A")}>
                                    {c($d_10?.cityTxt)}
                                    {" · "}
                                    {c($d_10?.last)}
                                  </span>
                                </span>
                                {"\n                "}
                                <span style={S(`height:24px;padding:0 10px;border-radius:999px;background:${a($d_10?.sBg)};color:${a($d_10?.sFg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                                  {c($d_10?.status)}
                                </span>
                                {"\n                "}
                                <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={"M9 6l6 6-6 6"}></path>
                                </svg>
                                {"\n              "}
                              </div>
                              {"\n            "}
                            </F>
                          ))}
                          {"\n          "}
                        </section>
                        {"\n        "}
                      </>
                    ) : null}
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      <div style={S("padding:14px 16px 6px;font-size:16px;font-weight:600")}>
                        {"Açık oturumlar"}
                      </div>
                      {"\n          "}
                      {L(v.ud?.sessions).map(($x_11, __k11) => (
                        <F key={__k11}>
                          {"\n            "}
                          <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                            {"\n              "}
                            <span style={S("width:44px;height:44px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                              <svg width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                <path d={$x_11?.icon}></path>
                              </svg>
                            </span>
                            {"\n              "}
                            <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                              {"\n                "}
                              <div style={S("display:flex;align-items:center;gap:8px;flex-wrap:wrap")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($x_11?.d)}
                                </span>
                                {ok($x_11?.isCurrent) ? (
                                  <>
                                    <span style={S("height:22px;padding:0 8px;border-radius:999px;background:#E2F6D5;color:#163300;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                      {"Şu an"}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                              {"\n                "}
                              <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                                {ok($x_11?.hasFlag) ? (
                                  <>
                                    <img src={$x_11?.flag} alt={""} style={S("width:18px;height:18px;border-radius:999px;object-fit:cover;flex:none;box-shadow:0 0 0 1px rgba(14,15,12,.08)")} />
                                  </>
                                ) : null}
                                <span style={S("font-size:13px;color:#454745;font-family:ui-monospace,Menlo,monospace")}>
                                  {c($x_11?.ipLine)}
                                </span>
                              </span>
                              {"\n                "}
                              <span style={S("font-size:12px;color:#6A6C6A")}>
                                {c($x_11?.meta2)}
                              </span>
                              {"\n              "}
                            </div>
                            {"\n              "}
                            <div style={S("display:flex;gap:6px")}>
                              {"\n                "}
                              <button onClick={$x_11?.end} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                {"Sonlandır"}
                              </button>
                              {"\n                "}
                              <button onClick={$x_11?.blockIp} style={S("height:34px;padding:0 14px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                                {"IP’yi engelle"}
                              </button>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n          "}
                      {ok(v.ud?.noSessions) ? (
                        <>
                          <div style={S("padding:24px 16px;font-size:15px;color:#6A6C6A")}>
                            {"Açık oturum yok."}
                          </div>
                        </>
                      ) : null}
                      {"\n        "}
                    </section>
                    {"\n        "}
                    <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px;overflow-x:auto;animation:pageIn .3s ease both")}>
                      {"\n          "}
                      <div style={S("padding:14px 16px 6px;font-size:16px;font-weight:600")}>
                        {"Giriş geçmişi"}
                      </div>
                      {"\n          "}
                      <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:110px 130px minmax(120px,1fr) minmax(120px,1fr) 110px;min-width:620px;gap:12px;padding:8px 16px;font-size:12px;font-weight:600;color:#6A6C6A")}>
                        <span>
                          {"Zaman"}
                        </span>
                        <span>
                          {"IP adresi"}
                        </span>
                        <span>
                          {"Konum"}
                        </span>
                        <span>
                          {"Cihaz · yöntem"}
                        </span>
                        <span>
                          {"Sonuç"}
                        </span>
                      </div>
                      {"\n          "}
                      {L(v.ud?.history).map(($h_12, __k12) => (
                        <F key={__k12}>
                          {"\n            "}
                          <div className={cx("tb-row")} style={S("display:grid;grid-template-columns:110px 130px minmax(120px,1fr) minmax(120px,1fr) 110px;min-width:620px;gap:12px;align-items:center;padding:10px 16px;border-top:1px solid #F0F1EE;font-size:13px")}>
                            {"\n              "}
                            <span style={S("color:#454745")}>
                              {c($h_12?.t)}
                            </span>
                            <span style={S("font-family:ui-monospace,Menlo,monospace")}>
                              {c($h_12?.ip)}
                            </span>
                            <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                              {ok($h_12?.hasFlag) ? (
                                <>
                                  <img src={$h_12?.flag} alt={""} style={S("width:18px;height:18px;border-radius:999px;object-fit:cover;flex:none;box-shadow:0 0 0 1px rgba(14,15,12,.08)")} />
                                </>
                              ) : null}
                              <span>
                                {c($h_12?.loc)}
                              </span>
                            </span>
                            <span style={S("display:flex;flex-direction:column")}>
                              <span>
                                {c($h_12?.dev)}
                              </span>
                              <span style={S("font-size:12px;color:#6A6C6A")}>
                                {c($h_12?.how)}
                              </span>
                            </span>
                            {"\n              "}
                            <span style={S(`justify-self:start;height:24px;padding:0 10px;border-radius:999px;background:${a($h_12?.bg)};color:${a($h_12?.fg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center;white-space:nowrap`)}>
                              {c($h_12?.res)}
                            </span>
                            {"\n            "}
                          </div>
                          {"\n          "}
                        </F>
                      ))}
                      {"\n        "}
                    </section>
                    {"\n      "}
                  </>
                ) : null}
                {"\n    "}
              </div>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:16px;min-width:0")}>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  <div style={S("padding:14px 16px 6px;font-size:18px;font-weight:600")}>
                    {"Hesap bilgileri"}
                  </div>
                  {"\n        "}
                  {L(v.ud?.account).map(($r_13, __k13) => (
                    <F key={__k13}>
                      {"\n            "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                        {"\n              "}
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($r_13?.ib)};color:${a($r_13?.ic)};display:grid;place-items:center;flex:none`)}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_13?.icon}></path>
                          </svg>
                        </span>
                        {"\n              "}
                        <div style={S("flex:1;min-width:150px;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c($r_13?.k)}
                          </span>
                          <span style={S("font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                            {c($r_13?.v)}
                          </span>
                        </div>
                        {"\n              "}
                        <button className={cx(H("hover", "filter:brightness(.95)"))} onClick={$r_13?.fn} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($r_13?.bb)};color:${a($r_13?.bf)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                          {c($r_13?.btn)}
                        </button>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </F>
                  ))}
                  {"\n      "}
                </section>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  <div style={S("display:flex;align-items:center;gap:12px;padding:14px 16px 6px")}>
                    <span style={S("flex:1;font-size:18px;font-weight:600")}>
                      {"Güvenlik"}
                    </span>
                    <img src={"/assets/3d/lock.webp"} alt={""} style={S("width:40px;height:40px;object-fit:contain")} />
                  </div>
                  {"\n        "}
                  {L(v.ud?.security).map(($r_14, __k14) => (
                    <F key={__k14}>
                      {"\n            "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;flex-wrap:wrap")}>
                        {"\n              "}
                        <span style={S(`width:40px;height:40px;border-radius:999px;background:${a($r_14?.ib)};color:${a($r_14?.ic)};display:grid;place-items:center;flex:none`)}>
                          <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$r_14?.icon}></path>
                          </svg>
                        </span>
                        {"\n              "}
                        <div style={S("flex:1;min-width:150px;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:13px;color:#6A6C6A")}>
                            {c($r_14?.k)}
                          </span>
                          <span style={S("font-size:15px;font-weight:600;overflow-wrap:anywhere")}>
                            {c($r_14?.v)}
                          </span>
                        </div>
                        {"\n              "}
                        <button className={cx(H("hover", "filter:brightness(.95)"))} onClick={$r_14?.fn} style={S(`height:36px;padding:0 14px;border-radius:999px;border:none;background:${a($r_14?.bb)};color:${a($r_14?.bf)};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                          {c($r_14?.btn)}
                        </button>
                        {"\n            "}
                      </div>
                      {"\n          "}
                    </F>
                  ))}
                  {"\n      "}
                </section>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:20px;display:flex;flex-direction:column;gap:14px")}>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:18px;font-weight:600")}>
                      {"Hesap işlemleri"}
                    </span>
                    <span style={S("font-size:13px;color:#454745")}>
                      {"Sırayla daha kalıcı hâle gelir."}
                    </span>
                  </div>
                  {"\n        "}
                  <div style={S("display:flex;flex-direction:column;gap:10px")}>
                    {"\n          "}
                    {L(v.ud?.danger).map(($r_15, __k15) => (
                      <F key={__k15}>
                        {"\n            "}
                        <div style={S(`display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;background:${a($r_15?.cardBg)};border:1px solid ${a($r_15?.cardBd)}`)}>
                          {"\n              "}
                          <span style={S(`width:42px;height:42px;border-radius:999px;background:${a($r_15?.ib)};color:${a($r_15?.ic)};display:grid;place-items:center;flex:none`)}>
                            <svg width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$r_15?.icon}></path>
                            </svg>
                          </span>
                          {"\n              "}
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:700;color:#0E0F0C")}>
                              {c($r_15?.k)}
                            </span>
                            <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                              {c($r_15?.v)}
                            </span>
                          </span>
                          {"\n              "}
                          <button className={cx(H("hover", "filter:brightness(.95)"))} onClick={$r_15?.fn} style={S(`height:40px;padding:0 18px;border-radius:999px;border:${a($r_15?.btnBd)};background:${a($r_15?.bb)};color:${a($r_15?.bf)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;flex:none;transition:filter .15s`)}>
                            {c($r_15?.btn)}
                          </button>
                          {"\n            "}
                        </div>
                        {"\n          "}
                      </F>
                    ))}
                    {"\n        "}
                  </div>
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.userEdit) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px;align-items:start")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;flex-direction:column;gap:20px")}>
                {"\n      "}
                <h2 style={S("margin:0;font-size:22px;font-weight:600")}>
                  {"Kişisel bilgiler"}
                </h2>
                {"\n      "}
                {L(v.ue?.fields).map(($f_16, __k16) => (
                  <F key={__k16}>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-size:14px;font-weight:600")}>
                        {c($f_16?.label)}
                      </span>
                      <input className={cx(H("hover", "border-color:#868685"), H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_16?.value)} onChange={$f_16?.onChange} placeholder={$f_16?.ph} style={S("width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid #C9CCC5;font-size:16px;color:#0E0F0C;outline:none;transition:border-color .15s,box-shadow .15s")} />
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n    "}
              </section>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:20px")}>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;flex-direction:column;gap:20px")}>
                  {"\n        "}
                  <h2 style={S("margin:0;font-size:22px;font-weight:600")}>
                    {"Hesap"}
                  </h2>
                  {"\n        "}
                  {L(v.ue?.segs).map(($g_17, __k17) => (
                    <F key={__k17}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-size:14px;font-weight:600")}>
                          {c($g_17?.label)}
                        </span>
                        {"\n            "}
                        <div style={S("display:flex;gap:4px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                          {L($g_17?.opts).map(($o_18, __k18) => (
                            <F key={__k18}>
                              <button onClick={$o_18?.pick} style={S(`flex:1;height:42px;border-radius:999px;border:none;background:${a($o_18?.bg)};color:${a($o_18?.fg)};font-size:14px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                                {c($o_18?.label)}
                              </button>
                            </F>
                          ))}
                        </div>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n        "}
                  <div onClick={v.ue?.toggleNl} style={S("display:flex;align-items:center;gap:16px;cursor:pointer;padding-top:4px")}>
                    {"\n          "}
                    <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:16px;font-weight:600")}>
                        {"Bülten aboneliği"}
                      </span>
                      <span style={S("font-size:14px;color:#454745")}>
                        {"Günlük e-posta bülteni"}
                      </span>
                    </div>
                    {"\n          "}
                    <div style={S(`width:52px;height:32px;border-radius:999px;background:${a(v.ue?.nlTrack)};padding:3px;transition:background .25s`)}>
                      <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a(v.ue?.nlX)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </section>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px 28px;display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
                  {"\n        "}
                  <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:600")}>
                      {"Şifre sıfırlama"}
                    </span>
                  </div>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.ue?.reset} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                    {"Bağlantı gönder"}
                  </button>
                  {"\n      "}
                </section>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px 28px;display:flex;align-items:center;gap:16px;flex-wrap:wrap")}>
                  {"\n        "}
                  <div style={S("flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:600")}>
                      {"Hesabı sil"}
                    </span>
                    <span style={S("font-size:14px;color:#454745")}>
                      {"Yorumlar anonimleştirilir."}
                    </span>
                  </div>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#F7D3D5"))} onClick={v.ue?.del} style={S("height:44px;padding:0 18px;border-radius:999px;border:none;background:#FBE6E7;color:#A11F26;font-size:14px;font-weight:600;cursor:pointer")}>
                    {"Sil"}
                  </button>
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.authors) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px")}>
              {"\n    "}
              {L(v.authors).map(($a_19, __k19) => (
                <F key={__k19}>
                  {"\n      "}
                  <button className={cx(H("hover", "transform:translateY(-2px);box-shadow:0 8px 28px rgba(14,15,12,.08)"))} onClick={$a_19?.open} style={S("text-align:left;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:24px;display:flex;flex-direction:column;gap:16px;cursor:pointer;transition:transform .2s,box-shadow .2s")}>
                    {"\n        "}
                    <div style={S("display:flex;justify-content:space-between;align-items:flex-start")}>
                      {"\n          "}
                      <span style={S(`width:64px;height:64px;border-radius:999px;background:${a($a_19?.color)};display:grid;place-items:center;font-weight:800;font-size:22px;color:#163300`)}>
                        {c($a_19?.initials)}
                      </span>
                      {"\n          "}
                      <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($a_19?.sBg)};color:${a($a_19?.sFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center`)}>
                        {c($a_19?.status)}
                      </span>
                      {"\n        "}
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:20px;font-weight:600;color:#0E0F0C;letter-spacing:-0.014em")}>
                        {c($a_19?.name)}
                      </span>
                      <span style={S("font-size:15px;color:#454745")}>
                        {c($a_19?.role)}
                        {" · @"}
                        {c($a_19?.uname)}
                      </span>
                    </div>
                    {"\n        "}
                    <div style={S("display:flex;gap:20px;padding-top:12px;border-top:1px solid #F0F1EE")}>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column")}>
                        <span style={S("font-size:18px;font-weight:700;color:#0E0F0C")}>
                          {c($a_19?.articles)}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"Haber"}
                        </span>
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column")}>
                        <span style={S("font-size:18px;font-weight:700;color:#0E0F0C")}>
                          {c($a_19?.followers)}
                        </span>
                        <span style={S("font-size:13px;color:#6A6C6A")}>
                          {"Takipçi"}
                        </span>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </button>
                  {"\n    "}
                </F>
              ))}
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.authorDetail) ? (
          <>
            {"\n  "}
            <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px;align-items:start")}>
              {"\n    "}
              <section style={S("position:sticky;top:96px;background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:28px;display:flex;flex-direction:column;gap:16px;align-items:flex-start")}>
                {"\n      "}
                <span style={S(`width:104px;height:104px;border-radius:999px;background:${a(v.ad?.color)};display:grid;place-items:center;font-weight:800;font-size:36px;color:#163300`)}>
                  {c(v.ad?.initials)}
                </span>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:4px")}>
                  <h2 style={S("margin:0;font-size:28px;font-weight:600;letter-spacing:-0.021em")}>
                    {c(v.ad?.name)}
                  </h2>
                  <span style={S("font-size:16px;color:#454745")}>
                    {c(v.ad?.role)}
                    {" · @"}
                    {c(v.ad?.uname)}
                  </span>
                </div>
                {"\n      "}
                <p style={S("margin:0;font-size:15px;line-height:1.55;color:#0E0F0C")}>
                  {c(v.ad?.bio)}
                </p>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:6px;font-size:14px;color:#454745")}>
                  <span>
                    {c(v.ad?.email)}
                  </span>
                  <span>
                    {c(v.ad?.twitter)}
                  </span>
                </div>
                {"\n      "}
                <div style={S("display:flex;gap:8px;width:100%")}>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#80E142"))} onClick={v.ad?.edit} style={S("flex:1;height:48px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                    {"Düzenle"}
                  </button>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.ad?.toggle} style={S("flex:1;height:48px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                    {c(v.ad?.toggleLabel)}
                  </button>
                  {"\n      "}
                </div>
                {"\n    "}
              </section>
              {"\n    "}
              <div style={S("display:flex;flex-direction:column;gap:20px")}>
                {"\n      "}
                <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px")}>
                  {"\n        "}
                  {L(v.ad?.stats).map(($s_20, __k20) => (
                    <F key={__k20}>
                      <div style={S("background:#EDF0EA;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("font-size:14px;color:#454745")}>
                          {c($s_20?.label)}
                        </span>
                        <span style={S("font-size:26px;font-weight:800;letter-spacing:-0.03em")}>
                          {c($s_20?.value)}
                        </span>
                      </div>
                    </F>
                  ))}
                  {"\n      "}
                </div>
                {"\n      "}
                <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;box-shadow:0 2px 12px rgba(14,15,12,.04),0 2px 32px rgba(14,15,12,.04);padding:8px")}>
                  {"\n        "}
                  <h3 style={S("margin:0;padding:16px 16px 8px;font-size:18px;font-weight:600")}>
                    {"Haberleri"}
                  </h3>
                  {"\n        "}
                  {L(v.ad?.news).map(($n_21, __k21) => (
                    <F key={__k21}>
                      {"\n          "}
                      <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$n_21?.open} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;cursor:pointer")}>
                        {"\n            "}
                        <span style={S(`width:56px;height:44px;border-radius:10px;background:${a($n_21?.color)};flex:none`)}></span>
                        {"\n            "}
                        <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                          <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($n_21?.title)}
                          </span>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c($n_21?.meta)}
                          </span>
                        </div>
                        {"\n            "}
                        <span style={S(`height:26px;padding:0 10px;border-radius:999px;background:${a($n_21?.sBg)};color:${a($n_21?.sFg)};font-size:12px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap`)}>
                          {c($n_21?.status)}
                        </span>
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </F>
                  ))}
                  {"\n        "}
                  {ok(v.ad?.noNews) ? (
                    <>
                      <div style={S("padding:16px 16px 24px;font-size:15px;color:#6A6C6A")}>
                        {"Henüz haber yok."}
                      </div>
                    </>
                  ) : null}
                  {"\n      "}
                </section>
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.agencies) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;flex-direction:column;gap:24px;width:100%")}>
              {"\n    "}
              <div style={S("display:flex;flex-wrap:wrap;gap:12px")}>
                {"\n      "}
                {ok(v.hasHouse) ? (
                  <>
                    {"\n        "}
                    <div className={cx(H("hover", "transform:translateY(-2px)"))} onClick={v.house?.open} style={S("flex:2 1 340px;min-width:0;min-height:156px;padding:22px;border-radius:28px;background:#163300;color:#fff;display:flex;flex-direction:column;justify-content:space-between;gap:18px;cursor:pointer;transition:transform .2s")}>
                      {"\n          "}
                      <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px")}>
                        <span style={S("font-size:15px;font-weight:600;color:#9FE870")}>
                          {"Kendi haber merkezin"}
                        </span>
                        <span style={S("width:40px;height:40px;border-radius:999px;background:rgba(159,232,112,.16);color:#9FE870;display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={"M7 17L17 7M9 7h8v8"}></path>
                          </svg>
                        </span>
                      </div>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(48px,7vw,64px);line-height:.9;color:#9FE870")}>
                          {c(v.house?.total)}
                        </span>
                        <span style={S("font-size:13px;color:rgba(255,255,255,.82);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c(v.house?.name)}
                          {" imzalı haber"}
                        </span>
                      </div>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </>
                ) : null}
                {"\n      "}
                {L(v.agStats).map(($c_22, __k22) => (
                  <F key={__k22}>
                    <div style={S(`flex:1 1 170px;min-width:0;min-height:156px;padding:20px;border-radius:28px;background:${a($c_22?.bg)};display:flex;flex-direction:column;justify-content:space-between;gap:16px`)}>
                      <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                        <span style={S("font-size:15px;font-weight:600;color:#163300")}>
                          {c($c_22?.k)}
                        </span>
                        <span style={S("width:36px;height:36px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$c_22?.icon}></path>
                          </svg>
                        </span>
                      </div>
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($c_22?.v)}
                        </span>
                        <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                          {c($c_22?.d)}
                        </span>
                      </div>
                    </div>
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n\n    "}
              <div style={S("display:flex;gap:10px;flex-wrap:wrap;align-items:center")}>
                {"\n      "}
                <label style={S("flex:1 1 260px;max-width:420px;display:flex;align-items:center;gap:10px;height:48px;padding:0 18px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                  <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"}>
                    <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                  </svg>
                  <input value={a(v.agQ)} onChange={v.onAgQ} placeholder={"Ajans adı ya da kısa ad ara"} aria-label={"Ajans ara"} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px")} />
                </label>
                {"\n      "}
                <div style={S("display:flex;gap:2px;padding:4px;border-radius:999px;background:#EDF0EA")}>
                  {L(v.agF).map(($f_23, __k23) => (
                    <F key={__k23}>
                      <button onClick={$f_23?.pick} style={S(`height:40px;padding:0 16px;border-radius:999px;border:none;background:${a($f_23?.sbg)};color:${a($f_23?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;transition:background .2s,color .2s`)}>
                        <span>
                          {c($f_23?.label)}
                        </span>
                        <span style={S("opacity:.7")}>
                          {c($f_23?.count)}
                        </span>
                      </button>
                    </F>
                  ))}
                </div>
                {"\n    "}
              </div>
              {"\n\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                {"\n      "}
                {L(v.agencies).map(($a_24, __k24) => (
                  <F key={__k24}>
                    {"\n        "}
                    <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$a_24?.open} style={S("display:flex;align-items:center;gap:16px;padding:16px;border-radius:18px;cursor:pointer;transition:background .2s")}>
                      {"\n          "}
                      <span style={S(`width:56px;height:56px;border-radius:16px;background:${a($a_24?.tile)};display:grid;place-items:center;font-weight:800;font-size:17px;color:#163300;overflow:hidden;flex:none;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06)`)}>
                        {ok($a_24?.hasLogo) ? (
                          <>
                            <img src={$a_24?.logo} alt={""} style={S("width:66%;height:66%;object-fit:contain")} />
                          </>
                        ) : null}
                        {ok($a_24?.noLogo) ? (
                          <>
                            <span>
                              {c($a_24?.initials)}
                            </span>
                          </>
                        ) : null}
                      </span>
                      {"\n          "}
                      <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                        <span style={S("display:flex;align-items:center;gap:8px;min-width:0")}>
                          <span style={S("font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($a_24?.name)}
                          </span>
                          {ok($a_24?.arch) ? (
                            <>
                              <span style={S("flex:none;height:22px;padding:0 8px;border-radius:999px;background:#FFF1D1;color:#6B4500;font-size:11px;font-weight:700;display:inline-flex;align-items:center")}>
                                {"Arşivde"}
                              </span>
                            </>
                          ) : null}
                        </span>
                        {"\n            "}
                        <span style={S("display:flex;align-items:center;gap:8px;font-size:13px;color:#454745;min-width:0")}>
                          <span style={S(`width:8px;height:8px;border-radius:999px;background:${a($a_24?.dot)};flex:none`)}></span>
                          <span style={S("white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {c($a_24?.line)}
                          </span>
                        </span>
                      </span>
                      {"\n          "}
                      <span className={cx("sh-hide-m")} style={S("flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:84px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1")}>
                          {c($a_24?.total)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {"haber"}
                        </span>
                      </span>
                      {"\n          "}
                      <span className={cx("sh-hide-m")} style={S("flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:84px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1")}>
                          {c($a_24?.week)}
                        </span>
                        <span style={S("font-size:12px;color:#6A6C6A")}>
                          {"bu hafta"}
                        </span>
                      </span>
                      {"\n          "}
                      <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                        <path d={"M9 6l6 6-6 6"}></path>
                      </svg>
                      {"\n        "}
                    </div>
                    {"\n      "}
                  </F>
                ))}
                {"\n      "}
                {ok(v.noAgencies) ? (
                  <>
                    <div style={S("padding:36px 16px;text-align:center;font-size:14px;color:#6A6C6A")}>
                      {"Bu süzgece uyan ajans yok."}
                    </div>
                  </>
                ) : null}
                {"\n      "}
                <button className={cx(H("hover", "background:#F6F7F4"))} type={"button"} onClick={v.addAgency} style={S("width:100%;display:flex;align-items:center;gap:16px;padding:16px;border-radius:18px;border:none;background:none;cursor:pointer;text-align:left;font-family:inherit")}>
                  {"\n        "}
                  <span style={S("width:56px;height:56px;border-radius:16px;border:1.5px dashed #9EA19B;color:#163300;display:grid;place-items:center;flex:none")}>
                    <svg aria-hidden={"true"} width={"20"} height={"20"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                      <path d={"M12 5v14M5 12h14"}></path>
                    </svg>
                  </span>
                  {"\n        "}
                  <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                    <span style={S("font-size:16px;font-weight:700;color:#163300")}>
                      {"Ajans hesabı ekle"}
                    </span>
                  </span>
                  {"\n      "}
                </button>
                {"\n    "}
              </section>
              {"\n  "}
            </div>
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.v?.agencyDetail) ? (
          <>
            {"\n  "}
            <div style={S("display:flex;flex-direction:column;gap:20px;width:100%")}>
              {"\n    "}
              <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:28px;display:flex;gap:24px;flex-wrap:wrap;align-items:center")}>
                {"\n      "}
                <button type={"button"} onClick={v.gd?.editLogo} aria-label={"Logoyu değiştir"} title={"Logoyu değiştir"} style={S(`width:88px;height:88px;border-radius:24px;border:none;padding:0;background:${a(v.gd?.tile)};display:grid;place-items:center;font-weight:800;font-size:26px;color:#163300;overflow:hidden;cursor:pointer;flex:none;box-shadow:inset 0 0 0 1px rgba(14,15,12,.06)`)}>
                  {ok(v.gd?.hasLogo) ? (
                    <>
                      <img src={v.gd?.logo} alt={""} style={S("width:66%;height:66%;object-fit:contain")} />
                    </>
                  ) : null}
                  {ok(v.gd?.noLogo) ? (
                    <>
                      <span>
                        {c(v.gd?.initials)}
                      </span>
                    </>
                  ) : null}
                </button>
                {"\n      "}
                <div style={S("flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:10px")}>
                  {"\n        "}
                  <span style={S("display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#454745")}>
                    <span style={S(`width:8px;height:8px;border-radius:999px;background:${a(v.gd?.sDot)}`)}></span>
                    <span>
                      {c(v.gd?.kindLabel)}
                      {" · "}
                      {c(v.gd?.statusLabel)}
                    </span>
                  </span>
                  {"\n        "}
                  <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(32px,4.4vw,48px);line-height:.95;overflow-wrap:anywhere")}>
                    {c(v.gd?.name)}
                  </span>
                  {"\n        "}
                  <span style={S("font-size:15px;line-height:1.5;color:#454745;max-width:560px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden")}>
                    {c(v.gd?.bioTxt)}
                  </span>
                  {"\n      "}
                </div>
                {"\n      "}
                <div style={S("display:flex;gap:8px;flex-wrap:wrap;flex:none")}>
                  {"\n        "}
                  {ok(v.gd?.isAgency) ? (
                    <>
                      <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gd?.connect} style={S("height:48px;padding:0 20px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                        {"Kaynak bağla"}
                      </button>
                    </>
                  ) : null}
                  {"\n        "}
                  <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gd?.write} style={S("height:48px;padding:0 20px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Haber yaz"}
                  </button>
                  {"\n        "}
                  <button className={cx(H("hover", "background:#80E142"))} onClick={v.gd?.edit} style={S("height:48px;padding:0 24px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:15px;font-weight:600;cursor:pointer;white-space:nowrap")}>
                    {"Düzenle"}
                  </button>
                  {"\n      "}
                </div>
                {"\n    "}
              </section>
              {"\n\n    "}
              <div style={S("display:flex;flex-wrap:wrap;gap:12px")}>
                {"\n      "}
                <div style={S("flex:2 1 340px;min-width:0;min-height:156px;padding:22px;border-radius:28px;background:#163300;color:#fff;display:flex;flex-direction:column;justify-content:space-between;gap:16px")}>
                  {"\n        "}
                  <span style={S("font-size:15px;font-weight:600;color:#9FE870")}>
                    {"Toplam haber"}
                  </span>
                  {"\n        "}
                  <div style={S("display:flex;align-items:flex-end;justify-content:space-between;gap:16px")}>
                    <span style={S("display:flex;flex-direction:column;gap:8px")}>
                      <span style={S("font-family:Wise,Inter,sans-serif;font-size:clamp(48px,7vw,64px);line-height:.9;color:#9FE870")}>
                        {c(v.gd?.totalTxt)}
                      </span>
                      <span style={S("font-size:13px;color:rgba(255,255,255,.82)")}>
                        {c(v.gd?.totalSub)}
                      </span>
                    </span>
                    {"\n          "}
                    <div aria-hidden={"true"} style={S("display:flex;align-items:flex-end;gap:5px;height:64px;flex:none")}>
                      {L(v.gd?.bars).map(($b_25, __k25) => (
                        <F key={__k25}>
                          <span title={$b_25?.t} style={S(`width:12px;height:${a($b_25?.h)};min-height:4px;border-radius:6px;background:${a($b_25?.hc)}`)}></span>
                        </F>
                      ))}
                    </div>
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                {L(v.gd?.cards).map(($c_26, __k26) => (
                  <F key={__k26}>
                    <div style={S(`flex:1 1 170px;min-width:0;min-height:156px;padding:20px;border-radius:28px;background:${a($c_26?.bg)};display:flex;flex-direction:column;justify-content:space-between;gap:16px`)}>
                      <div style={S("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
                        <span style={S("font-size:15px;font-weight:600;color:#163300")}>
                          {c($c_26?.k)}
                        </span>
                        <span style={S("width:36px;height:36px;border-radius:999px;background:#fff;color:#163300;display:grid;place-items:center;flex:none")}>
                          <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                            <path d={$c_26?.icon}></path>
                          </svg>
                        </span>
                      </div>
                      <div style={S("display:flex;flex-direction:column;gap:8px")}>
                        <span style={S("font-family:Wise,Inter,sans-serif;font-size:44px;line-height:.9;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($c_26?.v)}
                        </span>
                        <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                          {c($c_26?.d)}
                        </span>
                      </div>
                    </div>
                  </F>
                ))}
                {"\n    "}
              </div>
              {"\n\n    "}
              <div style={S("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:20px;align-items:start")}>
                {"\n      "}
                <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                  {"\n        "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:16px")}>
                    {"\n          "}
                    <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Günlere göre haber"}
                      </span>
                      <span style={S("font-size:13px;color:#454745")}>
                        {c(v.gd?.weekTxt)}
                      </span>
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;align-items:flex-end;gap:10px;height:132px")}>
                      {L(v.gd?.bars).map(($b_27, __k27) => (
                        <F key={__k27}>
                          <div title={$b_27?.t} style={S("flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;min-width:0")}>
                            <span style={S("font-size:12px;font-weight:700;color:#163300;min-height:15px")}>
                              {c($b_27?.n)}
                            </span>
                            <span style={S(`display:block;width:100%;max-width:44px;height:${a($b_27?.h)};min-height:4px;border-radius:10px 10px 4px 4px;background:${a($b_27?.c)}`)}></span>
                          </div>
                        </F>
                      ))}
                    </div>
                    {"\n          "}
                    <div style={S("display:flex;gap:10px")}>
                      {L(v.gd?.bars).map(($b_28, __k28) => (
                        <F key={__k28}>
                          <span style={S(`flex:1;text-align:center;font-size:12px;color:${a($b_28?.lc)};font-weight:${a($b_28?.lw)}`)}>
                            {c($b_28?.d)}
                          </span>
                        </F>
                      ))}
                    </div>
                    {"\n        "}
                  </section>
                  {"\n        "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                    {"\n          "}
                    <div style={S("display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:14px 16px 6px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Son haberler"}
                      </span>
                      {ok(v.gd?.hasNewsNote) ? (
                        <>
                          <span style={S("font-size:13px;color:#454745")}>
                            {c(v.gd?.newsNote)}
                          </span>
                        </>
                      ) : null}
                    </div>
                    {"\n          "}
                    {L(v.gd?.news).map(($n_29, __k29) => (
                      <F key={__k29}>
                        <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$n_29?.open} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;cursor:pointer")}>
                          <span style={S(`width:52px;height:40px;border-radius:10px;background:${a($n_29?.color)};flex:none`)}></span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($n_29?.title)}
                            </span>
                            <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {c($n_29?.meta)}
                            </span>
                          </span>
                          <span style={S(`flex:none;height:26px;padding:0 10px;border-radius:999px;background:${a($n_29?.sBg)};color:${a($n_29?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center`)}>
                            {c($n_29?.status)}
                          </span>
                        </div>
                      </F>
                    ))}
                    {"\n          "}
                    {ok(v.gd?.noNews) ? (
                      <>
                        <div style={S("padding:22px 16px;font-size:14px;color:#6A6C6A")}>
                          {"Bu hesapla panelde listelenen haber yok."}
                        </div>
                      </>
                    ) : null}
                    {"\n        "}
                  </section>
                  {"\n        "}
                  {ok(v.gd?.isAgency) ? (
                    <>
                      {"\n        "}
                      <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                        {"\n          "}
                        <div style={S("display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px 6px")}>
                          <span style={S("font-size:18px;font-weight:600")}>
                            {"Bağlı kaynaklar"}
                          </span>
                          <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.gd?.connect} style={S("height:36px;padding:0 14px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:13px;font-weight:600;cursor:pointer")}>
                            {"Kaynak bağla"}
                          </button>
                        </div>
                        {"\n          "}
                        {L(v.gd?.sources).map(($x_30, __k30) => (
                          <F key={__k30}>
                            <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$x_30?.open} style={S("display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;cursor:pointer")}>
                              <span style={S("width:44px;height:44px;border-radius:12px;background:#F6F7F4;display:grid;place-items:center;font-weight:800;color:#163300;overflow:hidden;flex:none")}>
                                {ok($x_30?.hasLogo) ? (
                                  <>
                                    <img src={$x_30?.logo} alt={""} style={S("width:64%;height:64%;object-fit:contain")} />
                                  </>
                                ) : null}
                                {ok($x_30?.noLogo) ? (
                                  <>
                                    <span>
                                      {c($x_30?.l)}
                                    </span>
                                  </>
                                ) : null}
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S("font-size:15px;font-weight:600")}>
                                  {c($x_30?.name)}
                                </span>
                                <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                                  {c($x_30?.meta)}
                                </span>
                              </span>
                              <span style={S(`flex:none;height:26px;padding:0 10px;border-radius:999px;background:${a($x_30?.sBg)};color:${a($x_30?.sFg)};font-size:12px;font-weight:700;display:inline-flex;align-items:center`)}>
                                {c($x_30?.status)}
                              </span>
                              <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                <path d={"M9 6l6 6-6 6"}></path>
                              </svg>
                            </div>
                          </F>
                        ))}
                        {"\n          "}
                        {ok(v.gd?.noSources) ? (
                          <>
                            <div style={S("padding:22px 16px;font-size:14px;color:#6A6C6A")}>
                              {"Bağlı kaynak yok."}
                            </div>
                          </>
                        ) : null}
                        {"\n        "}
                      </section>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n      "}
                </div>
                {"\n\n      "}
                <div style={S("display:flex;flex-direction:column;gap:20px;min-width:0")}>
                  {"\n        "}
                  <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                    {"\n          "}
                    <div style={S("padding:14px 16px 6px;display:flex;flex-direction:column;gap:2px")}>
                      <span style={S("font-size:18px;font-weight:600")}>
                        {"Bilgiler"}
                      </span>
                    </div>
                    {"\n          "}
                    {L(v.gd?.info).map(($r_31, __k31) => (
                      <F key={__k31}>
                        <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_31?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;cursor:pointer")}>
                          <span style={S("width:44px;height:44px;border-radius:999px;background:#EDF0EA;color:#163300;display:grid;place-items:center;flex:none")}>
                            <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                              <path d={$r_31?.icon}></path>
                            </svg>
                          </span>
                          <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                            <span style={S("font-size:13px;color:#454745")}>
                              {c($r_31?.k)}
                            </span>
                            <span style={S(`font-size:15px;font-weight:600;color:${a($r_31?.vc)};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere`)}>
                              {c($r_31?.v)}
                            </span>
                          </span>
                          <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                            <path d={"M9 6l6 6-6 6"}></path>
                          </svg>
                        </div>
                      </F>
                    ))}
                    {"\n        "}
                  </section>
                  {"\n        "}
                  {ok(v.gd?.canManage) ? (
                    <>
                      {"\n        "}
                      <section style={S("background:#fff;border:1px solid #E8EAE5;border-radius:24px;padding:8px")}>
                        {"\n          "}
                        <div style={S("padding:14px 16px 6px;font-size:18px;font-weight:600")}>
                          {"Hesap işlemleri"}
                        </div>
                        {"\n          "}
                        {L(v.gd?.ops).map(($r_32, __k32) => (
                          <F key={__k32}>
                            <div className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_32?.run} style={S("display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;cursor:pointer")}>
                              <span style={S(`width:44px;height:44px;border-radius:999px;background:${a($r_32?.ib)};color:${a($r_32?.ic)};display:grid;place-items:center;flex:none`)}>
                                <svg aria-hidden={"true"} width={"19"} height={"19"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.9"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                  <path d={$r_32?.icon}></path>
                                </svg>
                              </span>
                              <span style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                                <span style={S(`font-size:15px;font-weight:600;color:${a($r_32?.tc)}`)}>
                                  {c($r_32?.k)}
                                </span>
                                <span style={S("font-size:13px;line-height:1.4;color:#454745")}>
                                  {c($r_32?.v)}
                                </span>
                              </span>
                              <svg aria-hidden={"true"} width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#868685"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none")}>
                                <path d={"M9 6l6 6-6 6"}></path>
                              </svg>
                            </div>
                          </F>
                        ))}
                        {"\n        "}
                      </section>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  <section style={S("padding:18px 20px;border-radius:24px;background:#F6F7F4;display:flex;flex-direction:column;gap:10px")}>
                    {"\n          "}
                    <span style={S("font-size:15px;font-weight:700")}>
                      {"Bu hesapla ilgili kurallar"}
                    </span>
                    {"\n          "}
                    {L(v.gd?.rules).map(($r_33, __k33) => (
                      <F key={__k33}>
                        <div style={S("display:flex;gap:10px;align-items:flex-start")}>
                          <svg aria-hidden={"true"} width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.4"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("flex:none;margin-top:2px")}>
                            <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                          </svg>
                          <span style={S("font-size:13px;line-height:1.5;color:#454745")}>
                            {c($r_33?.t)}
                          </span>
                        </div>
                      </F>
                    ))}
                    {"\n        "}
                  </section>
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
        {ok(v.v?.agencyNew) ? (
          <>
            <Dc ad="AgencyWizard" db={v.db} api={v.api} onDone={v.agwDone} onClose={v.agwClose} />
          </>
        ) : null}
        {"\n\n"}
        {ok(v.ekipSayfasi) ? (
          <>
            {"\n  "}
            <Dc ad="EkipYonetimi" db={v.db} api={v.api} davet={v.ekipDavet} />
            {"\n"}
          </>
        ) : null}
        {"\n\n"}
        {ok(v.fwOpen) ? (
          <>
            {"\n  "}
            <div data-flow={"1"} style={S(`position:fixed;inset:0;z-index:50;background:#fff;display:flex;flex-direction:column;animation:${a(v.fw?.anim)}`)}>
              {"\n    "}
              <div data-step={v.fw?.stp?.key} style={S("flex:1;overflow:auto")}>
                {"\n"}
                <div className={cx("fl-head")} style={S("display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;padding:18px 32px;border-bottom:1px solid #F0F1EE")}>
                  {"\n      "}
                  <div style={S("width:200px;display:flex;align-items:center;gap:12px")}>
                    {"\n        "}
                    <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.fw?.close} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer")}>
                      <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                        <path d={"M6 6l12 12M18 6 6 18"}></path>
                      </svg>
                    </button>
                    {"\n        "}
                    <span style={S("font-size:15px;font-weight:600;color:#454745")}>
                      {c(v.fw?.heading)}
                    </span>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div className={cx("fl-step")} role={"progressbar"} aria-label={"Adımlar"} aria-valuemin={"1"} aria-valuemax={v.fw?.stp?.total} aria-valuenow={v.fw?.stp?.now} aria-valuetext={v.fw?.stp?.text} style={S(`width:min(${a(v.fw?.stp?.w)},40vw);min-width:0;justify-self:center;padding:4px 0`)}>
                    {"\n        "}
                    <div style={S("position:relative;height:6px")}>
                      <span style={S(`position:absolute;left:0;top:0;bottom:0;width:${a(v.fw?.stp?.pw)};border-radius:999px;background:#163300;transition:width .45s cubic-bezier(.22,1,.36,1)`)}></span>
                      <span style={S(`position:absolute;left:${a(v.fw?.stp?.rl)};right:0;top:0;bottom:0;border-radius:999px;background:#8E918B;transition:left .45s cubic-bezier(.22,1,.36,1)`)}></span>
                    </div>
                    {"\n        "}
                    <div style={S("overflow:hidden;margin:0 -72px;padding:10px 72px 0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)")}>
                      <div style={S(`display:flex;justify-content:space-between;width:${a(v.fw?.stp?.sw)};transform:${a(v.fw?.stp?.tx)};transition:transform .45s cubic-bezier(.22,1,.36,1)`)}>
                        {L(v.fw?.stp?.dots).map(($dt_34, __k34) => (
                          <F key={__k34}>
                            <span className={cx("fl-lab")} data-on={$dt_34?.on} style={S(`width:0;display:flex;justify-content:center;white-space:nowrap;font-size:13px;line-height:18px;font-weight:${a($dt_34?.lw)};color:${a($dt_34?.lc)};opacity:${a($dt_34?.op)};pointer-events:${a($dt_34?.pe)};transition:color .25s ease,opacity .3s ease`)}>
                              {c($dt_34?.label)}
                            </span>
                          </F>
                        ))}
                      </div>
                    </div>
                    {"\n      "}
                  </div>
                  {"\n      "}
                  <div style={S("justify-self:end;width:200px")}></div>
                  {"\n    "}
                </div>
                {"\n\n      "}
                <div style={S("max-width:560px;margin:0 auto;padding:48px 24px")}>
                  {"\n        "}
                  {ok(v.fw?.isForm) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;gap:22px;animation:stepIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
                          {"\n              "}
                          <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:58px;line-height:.92;font-weight:400")}>
                            {c(v.fw?.title)}
                          </h2>
                          {"\n              \n            "}
                        </div>
                        {"\n            "}
                        {L(v.fw?.inputs).map(($f_35, __k35) => (
                          <F key={__k35}>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:8px")}>
                              {"\n                "}
                              <span style={S("font-size:14px;font-weight:600")}>
                                {c($f_35?.label)}
                              </span>
                              {"\n                "}
                              {ok($f_35?.isArea) ? (
                                <>
                                  <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_35?.value)} onChange={$f_35?.onChange} placeholder={$f_35?.ph} rows={"4"} style={S(`width:100%;padding:14px 16px;border-radius:10px;border:1px solid ${a($f_35?.border)};font-size:16px;line-height:1.5;outline:none;resize:vertical`)} />
                                </>
                              ) : null}
                              {"\n                "}
                              {ok($f_35?.isInput) ? (
                                <>
                                  <input className={cx(H("hover", "border-color:#868685"), H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a($f_35?.value)} onChange={$f_35?.onChange} placeholder={$f_35?.ph} style={S(`width:100%;height:56px;padding:0 16px;border-radius:10px;border:1px solid ${a($f_35?.border)};font-size:16px;outline:none`)} />
                                </>
                              ) : null}
                              {"\n                "}
                              {ok($f_35?.hasErr) ? (
                                <>
                                  <span style={S("font-size:14px;color:#CB272F")}>
                                    {c($f_35?.err)}
                                  </span>
                                </>
                              ) : null}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </F>
                        ))}
                        {"\n            "}
                        {ok(v.fw?.hasChips) ? (
                          <>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:10px")}>
                              <span style={S("font-size:14px;font-weight:600")}>
                                {c(v.fw?.chipLabel)}
                              </span>
                              {"\n                "}
                              <div style={S("display:flex;flex-wrap:wrap;gap:8px")}>
                                {L(v.fw?.chips).map(($c_36, __k36) => (
                                  <F key={__k36}>
                                    <button onClick={$c_36?.pick} style={S(`height:44px;padding:0 18px;border-radius:999px;border:none;background:${a($c_36?.bg)};color:${a($c_36?.fg)};font-size:15px;font-weight:600;cursor:pointer;transition:all .2s`)}>
                                      {c($c_36?.label)}
                                    </button>
                                  </F>
                                ))}
                              </div>
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </>
                        ) : null}
                        {"\n            "}
                        {ok(v.fw?.hasCards) ? (
                          <>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;gap:10px")}>
                              {"\n                "}
                              {L(v.fw?.cards).map(($k_37, __k37) => (
                                <F key={__k37}>
                                  {"\n                  "}
                                  <button className={cx(H("hover", "border-color:#163300"))} onClick={$k_37?.pick} style={S(`display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:20px;border:2px solid ${a($k_37?.border)};background:${a($k_37?.bg)};cursor:pointer;text-align:left;transition:all .2s`)}>
                                    {"\n                    "}
                                    <span style={S(`width:48px;height:48px;border-radius:999px;background:${a($k_37?.iconBg)};color:#163300;display:grid;place-items:center;flex:none`)}>
                                      <svg width={"22"} height={"22"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                                        <path d={$k_37?.icon}></path>
                                      </svg>
                                    </span>
                                    {"\n                    "}
                                    <span style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:17px;font-weight:600;color:#0E0F0C")}>
                                        {c($k_37?.label)}
                                      </span>
                                    </span>
                                    {"\n                    "}
                                    <span style={S(`width:24px;height:24px;border-radius:999px;border:2px solid ${a($k_37?.radio)};display:grid;place-items:center;flex:none`)}>
                                      <span style={S(`width:12px;height:12px;border-radius:999px;background:#163300;transform:scale(${a($k_37?.on)});transition:transform .2s cubic-bezier(.3,1.5,.5,1)`)}></span>
                                    </span>
                                    {"\n                  "}
                                  </button>
                                  {"\n                "}
                                </F>
                              ))}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </>
                        ) : null}
                        {"\n            "}
                        {ok(v.fw?.hasToggles) ? (
                          <>
                            {"\n              "}
                            <div style={S("display:flex;flex-direction:column;border-radius:20px;background:#F6F7F4;padding:4px 0")}>
                              {"\n                "}
                              {L(v.fw?.toggles).map(($t_38, __k38) => (
                                <F key={__k38}>
                                  {"\n                  "}
                                  <div onClick={$t_38?.toggle} style={S("display:flex;align-items:center;gap:16px;padding:14px 20px;cursor:pointer")}>
                                    {"\n                    "}
                                    <div style={S("flex:1;display:flex;flex-direction:column;gap:2px")}>
                                      <span style={S("font-size:16px;font-weight:600")}>
                                        {c($t_38?.label)}
                                      </span>
                                    </div>
                                    {"\n                    "}
                                    <div style={S(`width:52px;height:32px;border-radius:999px;background:${a($t_38?.track)};padding:3px;transition:background .25s;flex:none`)}>
                                      <div style={S(`width:26px;height:26px;border-radius:999px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transform:translateX(${a($t_38?.x)});transition:transform .3s cubic-bezier(.3,1.4,.5,1)`)}></div>
                                    </div>
                                    {"\n                  "}
                                  </div>
                                  {"\n                "}
                                </F>
                              ))}
                              {"\n              "}
                            </div>
                            {"\n            "}
                          </>
                        ) : null}
                        {"\n          "}
                      </div>
                      {"\n        "}
                    </>
                  ) : null}
                  {"\n        "}
                  {ok(v.fw?.isDone) ? (
                    <>
                      {"\n          "}
                      <div style={S("display:flex;flex-direction:column;align-items:center;gap:24px;padding-top:32px;text-align:center;animation:stepIn .5s cubic-bezier(.2,.8,.2,1) both")}>
                        {"\n            "}
                        <div style={S("position:relative;width:120px;height:120px")}>
                          <div style={S("position:absolute;inset:0;border-radius:999px;background:#9FE870;animation:ring 1.2s ease-out .3s both")}></div>
                          <div style={S("position:absolute;inset:0;border-radius:999px;background:#9FE870;display:grid;place-items:center;animation:popIn .6s cubic-bezier(.2,.8,.2,1) both")}>
                            <svg width={"56"} height={"56"} viewBox={"0 0 24 24"} fill={"none"} stroke={"#163300"} strokeWidth={"2.6"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S("stroke-dasharray:40;animation:draw .45s ease .35s both")}>
                              <path d={"M5 12.5l4.5 4.5L19 7"}></path>
                            </svg>
                          </div>
                        </div>
                        {"\n            "}
                        <h2 style={S("margin:0;font-family:Wise,Inter,sans-serif;font-size:48px;line-height:.95;font-weight:400")}>
                          {c(v.fw?.doneTitle)}
                        </h2>
                        {"\n            "}
                        <p style={S("margin:0;font-size:16px;line-height:1.5;color:#454745;max-width:420px")}>
                          {c(v.fw?.doneSub)}
                        </p>
                        {"\n            "}
                        <div style={S("display:flex;flex-direction:column;gap:10px;width:100%;max-width:400px")}>
                          {"\n              "}
                          <button className={cx(H("hover", "background:#80E142"))} onClick={v.fw?.openCreated} style={S("height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                            {c(v.fw?.openLabel)}
                          </button>
                          {"\n              "}
                          <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.fw?.again} style={S("height:56px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                            {"Bir tane daha ekle"}
                          </button>
                          {"\n            "}
                        </div>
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
              {ok(v.fw?.isForm) ? (
                <>
                  {"\n      "}
                  <div style={S("padding:16px 24px 28px;display:flex;justify-content:center;border-top:1px solid #F0F1EE")}>
                    {"\n        "}
                    <div style={S("width:100%;max-width:560px;display:flex;gap:10px")}>
                      {"\n          "}
                      {ok(v.fw?.canBack) ? (
                        <>
                          <button className={cx(H("hover", "background:#E2E7DD"))} onClick={v.fw?.back} style={S("height:56px;padding:0 28px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                            {"Geri"}
                          </button>
                        </>
                      ) : null}
                      {"\n          "}
                      <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.fw?.next} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                        {c(v.fw?.nextLabel)}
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
      </div>
      {"\n"}
      {ok(v.invOpen) ? (
        <>
          <Dc ad="StaffInvite" db={v.db} api={v.api} onClose={v.closeInvite} onSend={v.sendInvite} onPreview={v.previewInvite} />
        </>
      ) : null}
      {"\n"}
      {ok(v.onbOpen) ? (
        <>
          <Dc ad="StaffOnboarding" invite={v.onbInvite} api={v.api} taken={v.takenMail} onClose={v.closeOnb} onDone={v.doneOnb} />
        </>
      ) : null}
      {"\n"}
      {ok(v.v?.authorNew) ? (
        <>
          <Dc ad="StaffInvite" presetRole={"Yazar"} db={v.db} api={v.api} onClose={v.closeAuthorNew} onSend={v.sendAuthor} onPreview={v.previewInvite} />
        </>
      ) : null}
      {"\n"}
      {"\n"}
    </>
  );
}
