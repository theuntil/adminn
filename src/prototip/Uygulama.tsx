"use client";
/**
 * Panel uygulaması (yalnız istemcide çizilir: prototip mantığı tarayıcı
 * nesnelerine — window, localStorage, matchMedia — dayanıyor).
 */
import dynamic from "next/dynamic";

const Kabuk = dynamic(() => import("./index").then((m) => m.HaberAdmin), { ssr: false, loading: () => null });

export default function Uygulama(props: Record<string, unknown>) {
  return <Kabuk {...props} />;
}
