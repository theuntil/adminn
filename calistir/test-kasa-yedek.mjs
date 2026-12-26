/* 32 · S-04: kasa anahtarı yedeği — şifreleme/çözme, yanlış parola, bozulma, biçim */
import { yedekSifrele, yedekCoz, parolaHatasi } from "./kasa-yedek.mjs";

let ok = 0, top = 0;
const dogru = (ad, k, ek) => { top++; if (k) ok++; else console.error(`  ✗ ${ad}`, ek ?? ""); };
const ANAHTAR = "kbk1." + "A".repeat(60);
const y = yedekSifrele({ anahtar: ANAHTAR, eski: null, kimlik: "k-1" }, "çok-gizli-parola-123");
dogru("tek satır kbky1", /^kbky1(\.[A-Za-z0-9_-]+){4}$/.test(y), y.slice(0, 40));
dogru("anahtar yedekte düz durmuyor", !y.includes("AAAA"));
const c = yedekCoz(y, "çok-gizli-parola-123");
dogru("çözülür", c.anahtar === ANAHTAR && c.kimlik === "k-1" && typeof c.olusturuldu === "string");
let h = null;
try { yedekCoz(y, "yanlis-parola-xxxx"); } catch (e) { h = e.message; }
dogru("yanlış parola reddi", h === "Parola yanlış ya da yedek bozuk", h);
/* sondan ikinci karakter her zaman değişir (eskiden son karaktere bakılıyordu: o karakter zaten "A" ise bozulmuyordu, ~%1,5 rastgele hata) */
const p = y.split("."); const bi = p[4].length - 2;
p[4] = p[4].slice(0, bi) + (p[4][bi] === "A" ? "B" : "A") + p[4].slice(bi + 1);
h = null;
try { yedekCoz(p.join("."), "çok-gizli-parola-123"); } catch (e) { h = e.message; }
dogru("bozulma yakalanır", h === "Parola yanlış ya da yedek bozuk", h);
h = null;
try { yedekCoz("kbk1.xyz", "x"); } catch (e) { h = e.message; }
dogru("biçim reddi", /tanınmadı/.test(h ?? ""), h);
dogru("kısa parola reddi", parolaHatasi("kisa") !== null && parolaHatasi("on-iki-karakter") === null);
h = null;
try { yedekSifrele({ anahtar: "" }, "uzun-bir-parola-123"); } catch (e) { h = e.message; }
dogru("anahtarsız yedek yok", h === "Kasa anahtarı yok", h);
dogru("aynı girdi farklı yedek (tuz/iv)", yedekSifrele({ anahtar: ANAHTAR }, "çok-gizli-parola-123") !== y);
console.log(`kasa yedeği: ${ok}/${top}`);
if (ok !== top) process.exit(1);
