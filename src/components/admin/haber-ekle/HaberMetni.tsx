"use client";
/**
 * Haber yazma › Haber metni (58): zengin metin editörü. Editör (TipTap/ProseMirror) ağır; yalnız bu ekranda ve
 * tarayıcıda yüklenir. Form başka habere geçince (`anahtar` değişince) editör yeniden kurulur.
 */
import dynamic from "next/dynamic";
import type { EditorProps } from "./metin/Editor";

const Editor = dynamic(() => import("./metin/Editor"), {
  ssr: false,
  loading: () => (
    <div className="kb-me kb-me-bekle" aria-busy="true" aria-label="Metin editörü yükleniyor">
      <div className="kb-me-arac kb-me-iskelet-arac" />
      <div className="kb-me-iskelet-alan" />
    </div>
  ),
});

export default function HaberMetni(props: EditorProps & { anahtar?: unknown }) {
  const { anahtar, ...geri } = props;
  return <Editor key={typeof anahtar === "string" ? anahtar : ""} {...geri} />;
}
