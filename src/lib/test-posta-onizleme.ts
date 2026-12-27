/** E-posta tasarımı ve önizlemesi (39). npx tsx src/lib/test-posta-onizleme.ts */
import {
  cerceveBelgesi, durumOku, istekGovdesi, onizlemeBekle, POSTA_TURLERI, postaTuru, SIMGELER, simgeAdresi, simgeMi, seritAdresi,
  TON_BILGISI, TONLAR, tonMu,
} from "./posta-onizleme";
import fs from "node:fs";
import path from "node:path";

let ok = 0;
let top = 0;
function es(ad: string, kosul: boolean, ek?: unknown) {
  top++;
  if (kosul) ok++;
  else console.error(`  ✗ ${ad}`, ek ?? "");
}

/* katalog: botun bütün sistem postaları (giriş kodu hariç) + panelden yazılan; anahtar tekil; ton ve simge geçerli */
const BOT = ["verify_email", "password_reset", "welcome", "newsletter_confirm", "newsletter_welcome", "newsletter_daily", "article_status",
  "yeni_cihaz", "site_davet", "davet", "rol_degisti", "hesap_durum", "bildirim", "istatistik_raporu"];
const anahtarlar = POSTA_TURLERI.map((t) => t.anahtar);
es("katalog: botun postaları + panelden yazılan, tekil", BOT.every((b) => anahtarlar.includes(b)) && anahtarlar.includes("raw")
  && !anahtarlar.includes("login_code") && new Set(anahtarlar).size === anahtarlar.length && anahtarlar.length === 15, anahtarlar);
es("katalog: her hâlin tonu ve simgesi geçerli, iki hâlli postada hâl anahtarı dolu",
  POSTA_TURLERI.every((t) => t.haller.length >= 1 && t.haller.every((h) => tonMu(h.ton) && simgeMi(h.simge))
    && (t.haller.length === 1 || t.haller.every((h) => h.k && h.ad))));
/* botun eşlemesiyle aynı (mail/sablon SABLON_SERIDI, durumSeridi) */
const BEKLENEN: Record<string, string> = {
  verify_email: "bilgi/account", password_reset: "bilgi/lock", welcome: "basari/heart", yeni_cihaz: "onemli/lock", davet: "bilgi/briefcase",
  "rol_degisti:var": "bilgi/gear", "rol_degisti:yok": "onemli/account", "hesap_durum:askida": "onemli/lock", "hesap_durum:acik": "basari/heart",
  "article_status:onay": "basari/plane", "article_status:red": "onemli/search", newsletter_confirm: "bilgi/target", newsletter_welcome: "basari/plane",
  "newsletter_daily:gunluk": "bilgi/globe", "newsletter_daily:son_dakika": "onemli/satellite", site_davet: "bilgi/heart", bildirim: "bilgi/satellite",
  istatistik_raporu: "bilgi/search", raw: "bilgi/globe",
};
const gercek: Record<string, string> = {};
for (const t of POSTA_TURLERI) for (const h of t.haller) gercek[h.k ? `${t.anahtar}:${h.k}` : t.anahtar] = `${h.ton}/${h.simge}`;
es("katalog: ton ve simge botun eşlemesiyle aynı", JSON.stringify(gercek, Object.keys(BEKLENEN).sort()) === JSON.stringify(BEKLENEN, Object.keys(BEKLENEN).sort()), gercek);
es("katalog: önemli ton yalnız olumsuz/güvenlik hâllerinde",
  POSTA_TURLERI.flatMap((t) => t.haller.filter((h) => h.ton === "onemli").map((h) => `${t.anahtar}:${h.k}`)).sort().join(",")
    === "article_status:red,hesap_durum:askida,newsletter_daily:son_dakika,rol_degisti:yok,yeni_cihaz:");
es("katalog: arama; panelden yazılan postanın şeridi de otomatik (bilgi + dünya)", postaTuru("davet")?.ad === "Ekip daveti" && postaTuru("yok") === null
  && postaTuru("raw")?.haller.length === 1 && postaTuru("raw")?.haller[0]?.ton === "bilgi" && postaTuru("raw")?.haller[0]?.simge === "globe");
es("tonlar ve simgeler", TONLAR.join() === "bilgi,basari,onemli" && SIMGELER.length === 16 && TONLAR.every((t) => TON_BILGISI[t].ad && TON_BILGISI[t].renk));
/* panelin görselleri dosyada var */
const kok = path.join(process.cwd(), "public");
es("panelin simge ve şerit kopyaları var", SIMGELER.every((s) => fs.existsSync(path.join(kok, simgeAdresi(s))))
  && TONLAR.every((t) => fs.existsSync(path.join(kok, seritAdresi(t)))));

/* istek gövdesi */
es("gövde: boşlar gönderilmez", JSON.stringify(istekGovdesi({ anahtar: "welcome", konu: "  ", govde: "" })) === '{"anahtar":"welcome"}');
es("gövde: hâl ve metin; şeridin rengi ve simgesi gönderilmez (otomatik)", JSON.stringify(istekGovdesi({ anahtar: "raw", durum: "", konu: "K", govde: "G" }))
  === '{"anahtar":"raw","konu":"K","govde":"G"}'
  && JSON.stringify(istekGovdesi({ anahtar: "raw", konu: "K", ton: "onemli", ikon: "lock" } as never)) === '{"anahtar":"raw","konu":"K"}');
es("gövde: düğme boşaltılabilir, uzun metin kırpılır", istekGovdesi({ anahtar: "welcome", buton: null }).buton === ""
  && String(istekGovdesi({ anahtar: "raw", konu: "x".repeat(400) }).konu).length === 300);

/* bekleme */
const sahte = (durumlar: unknown[]) => { let i = 0; return async () => durumlar[Math.min(i++, durumlar.length - 1)]; };
let t0 = 0;
const saat = { simdi: () => t0, bekle: async (ms: number) => { t0 += ms; } };
const hazir = await onizlemeBekle(sahte([{ durum: "bekliyor", isci_canli: true }, { durum: "ciziliyor", isci_canli: true }, { durum: "hazir", konu: "K", html: "<p>x</p>", isci_canli: true }]), saat);
es("bekle: hazır", hazir?.tur === "hazir" && hazir.konu === "K" && hazir.html === "<p>x</p>", hazir);
const hata = await onizlemeBekle(sahte([{ durum: "hata", hata: "Şablon yok" }]), saat);
es("bekle: hata metni", hata?.tur === "hata" && hata.metin === "Şablon yok", hata);
const yok = await onizlemeBekle(sahte([{ durum: "bekliyor", isci_canli: false }]), saat);
es("bekle: işçi yok (iki okumada nabız yok)", yok?.tur === "isci_yok", yok);
t0 = 0;
const asim = await onizlemeBekle(sahte([{ durum: "bekliyor", isci_canli: true }]), { ...saat, sinirMs: 3000 });
es("bekle: zaman aşımı", asim?.tur === "zaman_asimi" && t0 >= 2800, { asim, t0 });
const iptal = await onizlemeBekle(sahte([{ durum: "bekliyor", isci_canli: true }]), { ...saat, iptal: () => true });
es("bekle: iptal", iptal === null);
es("durum okuma: bozuk girdi", durumOku(null).durum === "" && durumOku({ isci_canli: "evet" }).isciCanli === false);

/* çerçeve belgesi */
const posta = '<!doctype html><html><head><meta charset="utf-8"><style>@media (prefers-color-scheme: dark) { .kb-body { background:#000 } }</style></head><body class="kb-body">x</body></html>';
const acik = cerceveBelgesi(posta);
const koyu = cerceveBelgesi(posta, { koyu: true });
es("çerçeve: bağlantı yeni sekmede, yönlendiren yok; postanın kendisi değişmiyor",
  acik.includes('<head><base target="_blank"><meta name="referrer" content="no-referrer">') && acik.includes("prefers-color-scheme: dark") && posta.includes("prefers-color-scheme"));
es("çerçeve: koyu görünüm koşulsuz", koyu.includes("@media all") && !koyu.includes("prefers-color-scheme"));
es("çerçeve: başsız belge", cerceveBelgesi("<p>x</p>").startsWith('<base target="_blank">'));

console.log(`E-posta önizlemesi sınavı: ${ok}/${top}`);
if (ok !== top) process.exit(1);
