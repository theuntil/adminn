/**
 * 66 — CİHAZ: tarayıcı kimliğinden (User-Agent) işletim sistemi, tarayıcı ve okunur ad.
 *
 * Profil › Oturumlar, Erişim (ziyaretçi kayıtları) ve bildirim ekranları aynı adı ve simgeyi göstersin diye tek yerde.
 * Kütüphane yok: üç bilgi lazım. Sıra ÖNEMLİ — Edge ve Opera kendini Chrome, Chrome kendini Safari sanıyor.
 * iPadOS 13+ Safari kendini Mac diye tanıtır (tarayıcı kimliğinden ayırt edilemez): Mac sayılır.
 */

export type Isletim = "ios" | "ipados" | "android" | "harmonyos" | "macos" | "windows" | "linux" | "chromeos" | "diger";
export type Tarayici =
  | "safari" | "chrome" | "firefox" | "edge" | "opera" | "samsung" | "yandex" | "huawei" | "duckduckgo" | "uygulama" | "diger";

export interface Cihaz {
  isletim: Isletim;
  tarayici: Tarayici;
  mobil: boolean;
  /** "iPhone", "Mac", "Android" … */
  cihazAdi: string;
  /** "Safari", "Chrome" … ; uygulamada "Uygulama" */
  tarayiciAdi: string;
  /** "iPhone · Safari" */
  ad: string;
}

const CIHAZ_ADI: Record<Isletim, string> = {
  ios: "iPhone", ipados: "iPad", android: "Android", harmonyos: "Huawei", macos: "Mac", windows: "Windows",
  linux: "Linux", chromeos: "Chromebook", diger: "Cihaz",
};

const TARAYICI_ADI: Record<Tarayici, string> = {
  safari: "Safari", chrome: "Chrome", firefox: "Firefox", edge: "Edge", opera: "Opera", samsung: "Samsung Internet",
  yandex: "Yandex", huawei: "Huawei Browser", duckduckgo: "DuckDuckGo", uygulama: "Uygulama", diger: "Tarayıcı",
};

export function isletimBul(ua: string): Isletim {
  if (/iPad/.test(ua)) return "ipados";
  if (/iPhone|iPod/.test(ua)) return "ios";
  if (/HarmonyOS/i.test(ua)) return "harmonyos";
  if (/Android/.test(ua)) return "android";
  if (/CrOS/.test(ua)) return "chromeos";
  if (/Windows/.test(ua)) return "windows";
  /* uygulamanın iOS ağ katmanı (CFNetwork … Darwin) Mac uygulaması değil: iPhone */
  if (/CFNetwork/.test(ua)) return "ios";
  if (/Mac OS X|Macintosh|Darwin/.test(ua)) return "macos";
  if (/Linux|X11/.test(ua)) return "linux";
  return "diger";
}

export function tarayiciBul(ua: string): Tarayici {
  /* uygulamanın kendi ağ katmanı (React Native / Expo / iOS CFNetwork / Android okhttp) */
  if (/okhttp|CFNetwork|Expo|ReactNative|KuzeybatiHaber|Dart\//i.test(ua)) return "uygulama";
  if (/Edg(A|iOS)?\//.test(ua)) return "edge";
  if (/OPR\/|Opera|OPT\//.test(ua)) return "opera";
  if (/SamsungBrowser/.test(ua)) return "samsung";
  if (/YaBrowser|YaSearchBrowser/.test(ua)) return "yandex";
  if (/HuaweiBrowser/.test(ua)) return "huawei";
  if (/DuckDuckGo|Ddg\//.test(ua)) return "duckduckgo";
  if (/Firefox\/|FxiOS/.test(ua)) return "firefox";
  if (/Chrome\/|CriOS/.test(ua)) return "chrome";
  if (/Safari\//.test(ua) || (/AppleWebKit/.test(ua) && /Mobile\//.test(ua))) return "safari";
  return "diger";
}

/** Sunucunun yazdığı ad (ör. trafik kaydında "iOS", "Chrome") → tür */
export function isletimAdindan(ad: string | null | undefined): Isletim {
  const a = String(ad ?? "").toLowerCase();
  if (a === "ios" || a === "iphone") return "ios";
  if (a === "ipados" || a === "ipad") return "ipados";
  if (a === "android") return "android";
  if (a === "harmonyos") return "harmonyos";
  if (a === "macos" || a === "mac" || a === "os x") return "macos";
  if (a === "windows") return "windows";
  if (a === "linux") return "linux";
  if (a === "chromeos" || a === "chrome os") return "chromeos";
  return "diger";
}

export function tarayiciAdindan(ad: string | null | undefined): Tarayici {
  const a = String(ad ?? "").toLowerCase();
  if (a.startsWith("safari")) return "safari";
  if (a === "chrome" || a === "google chrome") return "chrome";
  if (a.startsWith("firefox")) return "firefox";
  if (a.startsWith("edge")) return "edge";
  if (a.startsWith("opera")) return "opera";
  if (a.startsWith("samsung")) return "samsung";
  if (a.startsWith("yandex")) return "yandex";
  if (a.startsWith("huawei")) return "huawei";
  if (a.startsWith("duckduckgo")) return "duckduckgo";
  if (a === "uygulama" || a === "app") return "uygulama";
  return "diger";
}

export function cihazYap(isletim: Isletim, tarayici: Tarayici): Cihaz {
  const mobil = isletim === "ios" || isletim === "ipados" || isletim === "android" || isletim === "harmonyos";
  const cihazAdi = CIHAZ_ADI[isletim];
  const tarayiciAdi = TARAYICI_ADI[tarayici];
  const ad = isletim === "diger" && tarayici === "diger" ? "Bilinmeyen cihaz"
    : isletim === "diger" ? tarayiciAdi
      : tarayici === "diger" ? cihazAdi
        : `${cihazAdi} · ${tarayiciAdi}`;
  return { isletim, tarayici, mobil, cihazAdi, tarayiciAdi, ad };
}

export function uaCoz(ua: string | null | undefined): Cihaz {
  const u = String(ua ?? "").slice(0, 600);
  if (!u.trim()) return cihazYap("diger", "diger");
  return cihazYap(isletimBul(u), tarayiciBul(u));
}
