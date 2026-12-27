/* 32: Ayarlar › Güvenlik — ölçümün okunması, bulgular, CSP özeti, anahtarlar, kasa yedeği dosyası */
import { bulgular, cspOzetiOku, durumOku, olayAnahtarlariOku, parolaSorunu, redUyarisi, saklamaAdi, yedekDosyasi } from "./guvenlik-durumu";

let ok = 0, top = 0;
const dogru = (ad: string, k: boolean, ek?: unknown) => { top++; if (k) ok++; else console.error(`  ✗ ${ad}`, ek ?? ""); };

const temiz = durumOku({
  rlssiz_tablo: [], yolsuz_tanimlayici: [], anon_fazla: [], anon_sayi: 95, tablo: 200, politika: 140, tanimlayici: 1500,
  csp_24s: 0, giris_hata_24s: 3, aktif_yasak: 1, ip_listesi: false, iki_adim_zorunlu: true, eposta_dogrulama: true,
  site_csp: "zorla", panel_csp: "zorla", ham_ip_saklama_gun: 90, kasa_yedegi: new Date().toISOString(),
})!;
dogru("okunur", temiz.tablo === 200 && temiz.hamIpSaklamaGun === 90 && temiz.siteCsp === "zorla");
const b1 = bulgular(temiz);
dogru("temiz sistem: tek iyi satırı", b1.length === 1 && b1[0]!.duzey === "iyi", b1);

const kotu = durumOku({ rlssiz_tablo: ["gizli"], yolsuz_tanimlayici: ["f()"], anon_fazla: ["x()"], site_csp: "x", panel_csp: "rapor",
  ham_ip_saklama_gun: null, kasa_yedegi: null, iki_adim_zorunlu: false, eposta_dogrulama: false })!;
const b2 = bulgular(kotu);
dogru("kritikler önce", b2[0]!.duzey === "kritik" && b2[1]!.duzey === "kritik" && b2.slice(2).every((x) => x.duzey === "uyari"), b2.map((x) => x.duzey));
dogru("bilinmeyen kip öntanıma düşer", kotu.siteCsp === "rapor" && kotu.panelCsp === "rapor");
dogru("bütün uyarılar", b2.length === 9, b2.map((x) => x.baslik));
const eski = bulgular({ ...temiz, kasaYedegi: new Date(Date.now() - 200 * 86_400_000).toISOString() });
dogru("eski kasa yedeği uyarısı", eski.some((x) => x.baslik.includes("6 aydan eski")));
dogru("bozuk girdi", durumOku(null) === null && durumOku([]) === null);

const csp = cspOzetiOku({ ozet: [{ kaynak: "site", yonerge: "script-src-elem", engellenen: "inline", adet: 4, son: "2026-12-12T10:00:00Z" }, { kaynak: "x" }, null] });
dogru("CSP özeti süzülür", csp.length === 1 && csp[0]!.adet === 4 && csp[0]!.kaynak === "site");
dogru("CSP özeti boş", cspOzetiOku(null).length === 0 && cspOzetiOku({ ozet: "x" }).length === 0);

const an = olayAnahtarlariOku([{ amac: "trafik", var: true, ipucu: "••••ab12", ayri: true, donduruldu: "2026-12-12T10:00:00Z" }, { amac: "kotu" }]);
dogru("olay anahtarları", an.length === 1 && an[0]!.ayri && an[0]!.ipucu === "••••ab12" && an[0]!.redSayisi === 0 && an[0]!.sonRed === null);
const iz = olayAnahtarlariOku([{ amac: "piyasa", var: true, ipucu: "••••cd34", ayri: true, donduruldu: null,
  son_kullanim: "2026-12-12T10:00:00Z", son_red: "2026-12-12T09:00:00Z", red_sayisi: "3" }]);
dogru("kullanım izi okunur", iz[0]!.sonKullanim === "2026-12-12T10:00:00Z" && iz[0]!.redSayisi === 3);
dogru("son 7 günde red uyarı verir, eskisi vermez", redUyarisi(iz[0]!, Date.parse("2026-12-13T10:00:00Z")) !== null
  && redUyarisi(iz[0]!, Date.parse("2026-12-30T10:00:00Z")) === null && redUyarisi(an[0]!) === null);

dogru("saklama adları", saklamaAdi(null) === "Süresiz" && saklamaAdi(365) === "1 yıl" && saklamaAdi(90) === "90 gün");
const dosya = JSON.parse(yedekDosyasi("kbky1.a.b.c.d", "k-1", "2026-12-12T10:00:00Z")) as Record<string, unknown>;
dogru("yedek dosyası: satır ve talimat, anahtar yok", dosya.KB_KASA_YEDEGI === "kbky1.a.b.c.d" && Array.isArray(dosya.geri_yukleme) && !JSON.stringify(dosya).includes("kbk1."));
let h: string | null = null;
try { yedekDosyasi("kbk1.duz-anahtar", null, ""); } catch (e) { h = (e as Error).message; }
dogru("düz anahtar dosyaya yazılmaz", h === "Yedek biçimi tanınmadı");
dogru("parola denetimi", parolaSorunu("kisa", "kisa") !== null && parolaSorunu("on-iki-karakter!", "farkli-parola!!") === "Parolalar aynı değil"
  && parolaSorunu("on-iki-karakter!", "on-iki-karakter!") === null);

console.log(`güvenlik ayarları: ${ok}/${top}`);
if (ok !== top) process.exit(1);
