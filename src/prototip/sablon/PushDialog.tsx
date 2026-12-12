// @ts-nocheck
/* eslint-disable */
/* ÜRETİLDİ: dc2tsx.py ← PushDialog.dc.html — ELLE DÜZENLEMEYİN (prototipten birebir) */
"use client";
import { Fragment as F } from "react";
import { a, c, ok, L, S, H, cx, Dc } from "../dc";

export default function PushDialogSablon({ v }: { v: any }) {
  return (
    <>
      <style href="dc-PushDialog" precedence="dc">{"\n@font-face{font-family:'Wise';src:url('/uploads/wise.ttf') format('truetype');font-display:swap}\n@keyframes pdIn{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}\n@keyframes pdFade{from{opacity:0}to{opacity:1}}\n.pd-sx{scrollbar-width:none}.pd-sx::-webkit-scrollbar{display:none}\n@media(max-width:600px){.pd-wrap{padding:0!important;place-items:end stretch!important}.pd-card{max-width:none!important;border-radius:28px 28px 0 0!important;max-height:94dvh!important}}\n"}</style>
      {"\n\n\n\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      {"\n"}
      <div className={cx("pd-wrap")} onClick={v.close} style={S("position:fixed;inset:0;z-index:74;background:rgba(14,15,12,.5);display:grid;place-items:center;padding:16px;font-family:Inter,system-ui,sans-serif;color:#0E0F0C;animation:pdFade .2s ease both")}>
        {"\n  "}
        <div className={cx("pd-card", "kb-pencere")} onClick={v.stop} role={"dialog"} aria-label={"Bildirim gönder"} style={S("width:100%;max-width:560px;max-height:calc(100dvh - 32px);background:#fff;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(14,15,12,.3);animation:pdIn .28s cubic-bezier(.22,1,.36,1) both")}>
          {"\n    "}
          <div style={S("display:flex;align-items:center;gap:12px;padding:20px 20px 8px 24px;flex:none")}>
            <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
              <span style={S("font-family:Wise,Inter,sans-serif;font-size:30px;line-height:1")}>
                {"Bildirim gönder"}
              </span>
              <span style={S("font-size:14px;line-height:1.4;color:#454745")}>
                {c(v.sub)}
              </span>
            </div>
            <button onClick={v.close} aria-label={"Kapat"} style={S("width:44px;height:44px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;display:grid;place-items:center;cursor:pointer;flex:none")}>
              <svg width={"18"} height={"18"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.2"} strokeLinecap={"round"}>
                <path d={"M6 6l12 12M18 6 6 18"}></path>
              </svg>
            </button>
          </div>
          {"\n    "}
          <div style={S("flex:1;min-height:0;overflow-y:auto;padding:12px 24px 20px;display:flex;flex-direction:column;gap:18px")}>
            {"\n      "}
            <div style={S("display:flex;justify-content:center;padding:22px 14px;border-radius:20px;background:#F6F7F4")}>
              {"\n        "}
              <div style={S("width:100%;max-width:360px;display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:22px;background:#fff;box-shadow:0 10px 28px rgba(14,15,12,.1);box-sizing:border-box")}>
                {"\n          "}
                <span style={S("width:40px;height:40px;border-radius:10px;background:#163300;color:#9FE870;display:grid;place-items:center;font-size:17px;font-weight:800;flex:none")}>
                  {c(v.ini)}
                </span>
                {"\n          "}
                <div style={S("flex:1;min-width:0;display:flex;flex-direction:column;gap:2px")}>
                  <div style={S("display:flex;justify-content:space-between;gap:8px")}>
                    <span style={S("font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                      {c(v.site)}
                    </span>
                    <span style={S("font-size:12px;color:#6A6C6A;white-space:nowrap")}>
                      {"şimdi"}
                    </span>
                  </div>
                  <span style={S("font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere")}>
                    {c(v.pvTitle)}
                  </span>
                  <span style={S("font-size:13px;line-height:1.35;color:#454745;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden")}>
                    {c(v.pvBody)}
                  </span>
                </div>
                {"\n        "}
              </div>
              {"\n      "}
            </div>
            {"\n      "}
            <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px")}>
              {"\n        "}
              {L(v.stats).map(($k_1, __k1) => (
                <F key={__k1}>
                  <div style={S(`padding:14px;border-radius:18px;background:${a($k_1?.bg)};display:flex;flex-direction:column;gap:4px;min-width:0`)}>
                    <span style={S("font-family:Wise,Inter,sans-serif;font-size:26px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                      {c($k_1?.v)}
                    </span>
                    <span style={S("font-size:12px;line-height:1.3;color:#454745")}>
                      {c($k_1?.k)}
                    </span>
                  </div>
                </F>
              ))}
              {"\n      "}
            </div>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;gap:8px")}>
              <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                <span style={S("font-size:14px;font-weight:600")}>
                  {"Başlık"}
                </span>
                <span style={S(`font-size:13px;color:${a(v.titleNC)}`)}>
                  {c(v.titleN)}
                </span>
              </div>
              <input className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.title)} onChange={v.onTitle} maxLength={"65"} placeholder={"Bildirim başlığı"} style={S(`height:52px;padding:0 16px;border-radius:12px;border:1px solid ${a(v.titleBd)};background:#fff;font-size:15px;font-weight:600;outline:none;min-width:0`)} />
              {ok(v.titleErr) ? (
                <>
                  <span role={"alert"} style={S("font-size:13px;color:#CB272F")}>
                    {"Başlık boş olamaz."}
                  </span>
                </>
              ) : null}
            </div>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;gap:8px")}>
              <div style={S("display:flex;justify-content:space-between;gap:10px")}>
                <span style={S("font-size:14px;font-weight:600")}>
                  {"Mesaj"}
                </span>
                <span style={S("font-size:13px;color:#6A6C6A")}>
                  {c(v.bodyN)}
                </span>
              </div>
              <textarea className={cx(H("focus", "border-color:#163300;box-shadow:0 0 0 1px #163300"))} value={a(v.body)} onChange={v.onBody} rows={"2"} maxLength={"140"} placeholder={"Başlığın altında görünür"} style={S("padding:14px 16px;border-radius:12px;border:1px solid #C9CCC5;background:#fff;font-size:15px;line-height:1.5;outline:none;resize:vertical;font-family:inherit;min-width:0")} />
            </div>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;gap:10px")}>
              <span style={S("font-size:14px;font-weight:600")}>
                {"Kime gitsin?"}
              </span>
              {"\n        "}
              <div style={S("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:999px;background:#EDF0EA;padding:4px")}>
                {L(v.auds).map(($o_2, __k2) => (
                  <F key={__k2}>
                    <button onClick={$o_2?.pick} style={S(`height:40px;border-radius:999px;border:none;background:${a($o_2?.bg)};color:${a($o_2?.fg)};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap`)}>
                      {c($o_2?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n        "}
              {ok(v.hasPick) ? (
                <>
                  {"\n          "}
                  <div style={S("display:flex;flex-wrap:wrap;gap:8px;align-items:center")}>
                    {L(v.chips).map(($c_3, __k3) => (
                      <F key={__k3}>
                        <span style={S("display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 6px 0 14px;border-radius:999px;background:#E2F6D5;font-size:14px;font-weight:600;color:#163300")}>
                          {c($c_3?.name)}
                          <button onClick={$c_3?.remove} aria-label={"Kaldır"} style={S("width:28px;height:28px;border-radius:999px;border:none;background:#fff;cursor:pointer;color:#454745;font-size:15px")}>
                            {"×"}
                          </button>
                        </span>
                      </F>
                    ))}
                    <button onClick={v.openPick} style={S("height:40px;padding:0 16px;border-radius:999px;border:1px dashed #A8ACA4;background:#fff;color:#163300;font-size:14px;font-weight:600;cursor:pointer")}>
                      {c(v.pickLabel)}
                    </button>
                  </div>
                  {"\n          "}
                  {ok(v.pickErr) ? (
                    <>
                      <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#CB272F")}>
                        {c(v.pickErrTxt)}
                      </span>
                    </>
                  ) : null}
                  {"\n        "}
                </>
              ) : null}
              {"\n      "}
            </div>
            {"\n      "}
            <div style={S("display:flex;flex-direction:column;gap:10px")}>
              <span style={S("font-size:14px;font-weight:600")}>
                {"Nereye gitsin?"}
              </span>
              {"\n        "}
              <div style={S("display:flex;gap:8px;flex-wrap:wrap")}>
                {L(v.plats).map(($p_4, __k4) => (
                  <F key={__k4}>
                    <button onClick={$p_4?.toggle} style={S(`height:44px;padding:0 16px;border-radius:999px;border:2px solid ${a($p_4?.ring)};background:${a($p_4?.bg)};color:#163300;font-size:14px;font-weight:600;cursor:pointer;opacity:${a($p_4?.op)};transition:all .2s`)}>
                      {c($p_4?.label)}
                    </button>
                  </F>
                ))}
              </div>
              {"\n        "}
              {ok(v.platErr) ? (
                <>
                  <span role={"alert"} style={S("font-size:13px;font-weight:600;color:#CB272F")}>
                    {"En az bir platform seç."}
                  </span>
                </>
              ) : null}
              {"\n      "}
            </div>
            {"\n    "}
          </div>
          {"\n    "}
          <div style={S("display:flex;gap:10px;padding:14px 24px 22px;border-top:1px solid #F0F1EE;flex:none")}>
            <button onClick={v.close} style={S("height:56px;padding:0 24px;border-radius:999px;border:none;background:#EDF0EA;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
              {"Vazgeç"}
            </button>
            <button className={cx(H("hover", "background:#80E142"), H("active", "transform:scale(.98)"))} onClick={v.send} style={S("flex:1;height:56px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
              {"Bildirimi gönder"}
            </button>
          </div>
          {"\n  "}
        </div>
        {"\n  "}
        {ok(v.pa?.open) ? (
          <>
            {"\n    "}
            <div onClick={v.pa?.close} style={S("position:fixed;inset:0;z-index:76;background:rgba(14,15,12,.45);display:grid;place-items:center;padding:16px;animation:pdFade .2s ease both")}>
              {"\n      "}
              <div className={cx("kb-pencere")} onClick={v.stop} role={"dialog"} aria-label={v.pa?.title} style={S("width:100%;max-width:480px;max-height:min(640px,calc(100dvh - 32px));background:#fff;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(14,15,12,.3);animation:pdIn .25s ease both")}>
                {"\n        "}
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
                {"\n        "}
                <div style={S("padding:0 20px 12px;flex:none")}>
                  <label style={S("display:flex;align-items:center;gap:10px;height:48px;padding:0 16px;border-radius:999px;background:#EDF0EA;color:#454745")}>
                    <svg width={"16"} height={"16"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} style={S("flex:none")}>
                      <path d={"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"}></path>
                    </svg>
                    <input value={a(v.pa?.q)} onChange={v.pa?.onQ} placeholder={v.pa?.ph} style={S("flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:15px;color:#0E0F0C")} />
                  </label>
                </div>
                {"\n        "}
                <div style={S("flex:1;min-height:0;overflow-y:auto;padding:0 12px 8px;display:flex;flex-direction:column;gap:2px")}>
                  {"\n          "}
                  {L(v.pa?.rows).map(($r_5, __k5) => (
                    <F key={__k5}>
                      <button className={cx(H("hover", "background:#F6F7F4"))} onClick={$r_5?.pick} style={S(`display:flex;align-items:center;gap:14px;padding:12px;border:none;border-radius:16px;background:${a($r_5?.bg)};cursor:pointer;text-align:left;min-width:0;flex:none`)}>
                        <span style={S("flex:1;min-width:0;font-size:16px;font-weight:600;color:#0E0F0C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {c($r_5?.name)}
                        </span>
                        <span style={S(`width:24px;height:24px;border-radius:8px;border:2px solid ${a($r_5?.bd)};background:${a($r_5?.cb)};color:#fff;display:grid;place-items:center;flex:none`)}>
                          <svg width={"14"} height={"14"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"3.2"} strokeLinecap={"round"} strokeLinejoin={"round"} style={S(`opacity:${a($r_5?.o)}`)}>
                            <path d={"M5 12.500l4.500 4.500L19 7"}></path>
                          </svg>
                        </span>
                      </button>
                    </F>
                  ))}
                  {"\n          "}
                  {ok(v.pa?.none) ? (
                    <>
                      <span style={S("padding:24px 12px;font-size:14px;color:#6A6C6A;text-align:center")}>
                        {"Aramana uyan sonuç yok."}
                      </span>
                    </>
                  ) : null}
                  {"\n        "}
                </div>
                {"\n        "}
                <div style={S("padding:12px 20px 20px;border-top:1px solid #F0F1EE;flex:none")}>
                  <button onClick={v.pa?.close} style={S("width:100%;height:52px;border-radius:999px;border:none;background:#9FE870;color:#163300;font-size:16px;font-weight:600;cursor:pointer")}>
                    {c(v.pa?.done)}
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
      </div>
      {"\n"}
      {"\n"}
    </>
  );
}
