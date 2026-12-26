/* Servis kartları (yama 313): Servisler sayfasında altyapı yok, kart az bilgi, logolar, yönetim yeri */
import { altyapiKartlari, kaynakKart, saglayiciliKart, servisBolumleri, yerlesikKart } from "./servis-kartlari";
import { SAGLAYICILI, YERLESIK, servisYeri } from "./servis-tanim";
import { KATALOG } from "./saglayici-katalog";
import { existsSync } from "node:fs";
import { join } from "node:path";

let gec = 0;
let kal = 0;
function check(ad: string, kosul: boolean, ek?: unknown) {
  if (kosul) { gec++; console.log("  ok  ", ad); } else { kal++; console.log("  KALDI", ad, ek ?? ""); }
}

const sg = [
  { id: "openai", tur: "ai", tip: "openai", ad: "OpenAI", etkin: true, sistem: true, oncelik: 1, sirlar: [{ alan: "api_anahtari" }], son_basari_at: "2026-12-09T10:00:00Z" },
  { id: "anthropic", tur: "ai", tip: "anthropic", ad: "Anthropic Claude", etkin: true, sistem: true, oncelik: 2, sirlar: [{ alan: "api_anahtari" }] },
  { id: "fcm", tur: "altyapi", tip: "fcm", ad: "Firebase (FCM)", etkin: false, sistem: true, oncelik: 1, sirlar: [] },
  { id: "vapid", tur: "altyapi", tip: "vapid", ad: "Web Push", etkin: true, sistem: true, oncelik: 1, sirlar: [{ alan: "ozel_anahtar" }], ardisik_hata: 2 },
];
const B = servisBolumleri({ sources: [], saglayicilar: sg, servisAyar: { weather_enabled: true, prayer_enabled: false } });
const tum = B.flatMap((b) => b.kartlar.map((k) => k.anahtar));
check("Servisler: altyapı kartı yok (depolama, cloudflare, push, posta sunucusu, ip, e-posta)",
  !["storage", "cloudflare", "fcm", "vapid", "stalwart", "ipapi", "eposta", "hostinger"].some((k) => tum.includes(k)), tum);
check("Servisler: üç bölüm (haber, içerik, yapay zekâ)", B.map((b) => b.kod).join(",") === "haber,icerik,ai");
const ai = saglayiciliKart(SAGLAYICILI.find((x) => x.key === "ai")!, sg, {});
check("bağlı yapay zekâ: kısa satır birincil + yedek, logo, ayrıntı sayfası",
  ai.bagli && ai.alt === "OpenAI +1 yedek" && ai.logo === "/assets/logos/openai.svg" && ai.hedef.tur === "sayfa" && ai.ton === "iyi", ai);
const fcm = saglayiciliKart(SAGLAYICILI.find((x) => x.key === "fcm")!, sg, {});
const aiYok = saglayiciliKart(SAGLAYICILI.find((x) => x.key === "ai")!, sg.map((x) => ({ ...x, etkin: false })), {});
check("bağlı değilken sağlayıcı logosu gösterilmez (simge)", !aiYok.bagli && aiYok.logo === null, aiYok);
check("bağlanmamış servis: sihirbaz bekleyen yerleşik satırla açılır", !fcm.bagli && fcm.hedef.tur === "sihirbaz"
  && fcm.hedef.satirId === "fcm" && fcm.durum === "Bağlanmadı" && fcm.alt === "Android ve iOS anlık bildirimleri", fcm);
/* yama 317l (30v): e-postada tek sağlayıcı — yedek SMTP servisi yok; posta sunucusunun kartı Stalwart logosuyla */
check("e-posta: yalnız posta sunucusu (Stalwart logosu); yedek SMTP servisi yok",
  !SAGLAYICILI.some((x) => x.key === "eposta" || x.hizmet === "mail")
  && SAGLAYICILI.find((x) => x.key === "stalwart")?.logo === "/assets/logos/stalwart.png");
const pu = altyapiKartlari("push", { saglayicilar: sg });
check("push grubu: FCM ve Web Push; ardışık hata 'Hata'", pu.map((k) => k.anahtar).join(",") === "fcm,vapid" && pu[1].durum === "Hata" && pu[1].ton === "hata", pu);
const ns = yerlesikKart(YERLESIK.find((x) => x.key === "prayer")!, { prayer_enabled: false });
check("yerleşik: kapalı → uyarı tonu, kaynak adı, logo", ns.durum === "Kapalı" && ns.ton === "uyari" && ns.alt === "Aladhan" && ns.logo === "/assets/logos/aladhan.png");
const k1 = kaynakKart({ id: "iha", name: "İHA", provider: "iha", kind: "İHA RSS", status: "Duraklatıldı", active: true, sirlar: [] });
check("haber kaynağı: kimlik eksikse 'Taslak' (yama 316 durum makinesi), imza/sayı yok, logo", k1.durum === "Taslak" && k1.alt === "Kimlik bilgisi girilmedi"
  && k1.logo === "/assets/logos/iha-a.png" && k1.hedef.tur === "sayfa" && k1.hedef.page === "sourceDetail", k1);
check("yönetim yeri: altyapı ayarlarda, push bildirimlerde, içerik servislerde",
  servisYeri("storage").sayfa === "settings" && servisYeri("ipapi").id === "tab:security" && servisYeri("stalwart").id === "tab:mail"
  && servisYeri("vapid").sayfa === "notifications" && servisYeri("ai").sayfa === "services" && servisYeri(null).sayfa === "services"
  /* 50: mağaza verileri Mobil uygulama sayfasında */
  && servisYeri("appstore").sayfa === "mobile" && servisYeri("googleplay").ad === "Mobil uygulama");
const kok = join(process.cwd(), "public");
const logolar = [...KATALOG.map((k) => k.logo), ...YERLESIK.map((y) => y.logo), ...SAGLAYICILI.map((s) => s.logo)].filter((x): x is string => !!x);
check("bütün logo dosyaları var", logolar.every((l) => existsSync(join(kok, l))), logolar.filter((l) => !existsSync(join(kok, l))));

/* yama 316: kart durumları durum makinesinden; bot nabzı yoksa "Bot yok" */
const sg2 = [{ id: "tcmb", tur: "piyasa", tip: "tcmb", ad: "TCMB", etkin: true, sistem: true, oncelik: 1, sirlar: [] }];
const piyasa = SAGLAYICILI.find((x) => x.key === "markets");
if (piyasa) {
  const k2 = saglayiciliKart(piyasa, sg2, {}, true);
  const k3 = saglayiciliKart(piyasa, sg2, {}, false);
  const k4 = saglayiciliKart(piyasa, [{ ...sg2[0]!, son_basari_at: "2026-12-09T10:00:00Z" }], {}, true);
  check("kart: hiç çalışmamış 'Sınanmadı', bot yokken 'Bot yok' (uyarı tonu), çalışmış 'Bağlı'",
    k2.durum === "Sınanmadı" && k2.bagli && k3.durum === "Bot yok" && k3.ton === "uyari" && k4.durum === "Bağlı" && k4.ton === "iyi", [k2.durum, k3.durum, k4.durum]);
}

/* 51: mağazaların servis sayfası yok: bildirim ve eski bağlantı Mobil uygulama sayfasına */
{
  const { SAGLAYICILI, servisHedefi } = await import("./servis-tanim");
  check("mağaza: sayfasız, yönetildiği yer Mobil uygulama", ["appstore", "googleplay"].every((k) => SAGLAYICILI.find((x) => x.key === k)?.sayfasiz === true)
    && JSON.stringify(servisHedefi("appstore")) === JSON.stringify({ page: "mobile", id: null }) && SAGLAYICILI.filter((x) => x.sayfasiz).length === 2);
}

console.log(`\nGEÇTİ: ${gec}   KALDI: ${kal}`);
if (kal) process.exit(1);
