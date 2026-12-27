import Uygulama from "@/prototip/Uygulama";
import SistemKurulum from "@/prototip/SistemKurulum";
import { kurulumKipinde } from "@/lib/yonetici";

export const dynamic = "force-dynamic";

/**
 * Bütün panel sayfaları tek kabukta (prototipteki gibi); rota istemcide adresten okunur.
 * 30m: Supabase bağlantısı yoksa (ilk açılış) her adres sistem kurulumu ekranını gösterir.
 */
export default function PanelSayfasi() {
  if (kurulumKipinde()) return <SistemKurulum />;
  return <Uygulama />;
}
