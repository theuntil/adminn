/* ══════════════════════════════════════════════════════════════
   PANEL GÖRÜNÜMÜ — tarayıcı tarafı (Tur 61). Renk ve tema hesaba kayıtlı (panel_gorunum / panel_gorunum_kaydet;
   varsayılan: admin_panel_varsayilan_renk); renk değerleri lib/panel-renk.ts.

   Akış: ilk boyamada <head> betiği cihaz önbelleğini uygular (sıçrama yok) → oturum açılınca hesabın kaydı okunur,
   uygulanır, önbellek tazelenir → kişi Profil › Görünüm'de seçer (anında uygulanır, arkada kaydedilir; olmazsa geri
   alınır) → çıkışta kurumun varsayılan rengine dönülür (giriş ekranı kişinin rengini taşımaz).

   Koyu tema kabuğun süzgeciyle (html'e invert + hue-rotate). Vurgu zeminli öğeler geri çevrilir (parlak kalır);
   vurgu koyuysa (Siyah/Beyaz, koyu özel renk) çevrilmez: koyu temada açık düğme olur.

   62 · eşitleme: aynı tarayıcının öbür sekmeleri renk/tema değişince hemen (önbelleğin storage olayı), öbür cihazlar
   sekmeye dönülünce (gorunumuTazele: hesabın kaydı yeniden okunur, en çok 20 sn'de bir) aynı görünüme geçer.
   ══════════════════════════════════════════════════════════════ */
import type { SupabaseClient } from "@supabase/supabase-js";

import { hataMetni } from "./hata";
import {
  ONBELLEK_ANAHTARI, hesaplananRgb, jetonlar, jetonlariUygula, onbellekOku, onbellekYap, renkGecerli, renkNormalle, temaGecerli,
  vurguKoyuMu, type GorunumOnbellegi, type Jetonlar, type PanelTema,
} from "./panel-renk";

export interface PanelGorunumu {
  /** kişinin seçtiği renk; null: kurumun varsayılanı */
  renk: string | null;
  /** kişinin seçtiği tema; null: hiç seçmedi (cihazdaki kullanılır) */
  tema: PanelTema | null;
  varsayilan: string;
  varsayilanDegistirir: boolean;
}

/** Görünüm değişti (renk ya da tema): Profil kartı ve kabuk birbirini izler */
export const GORUNUM_OLAYI = "kb-panel-gorunum";

export function gorunumOku(x: unknown): PanelGorunumu | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const renk = typeof o.renk === "string" && renkGecerli(o.renk) ? o.renk : null;
  const tema = temaGecerli(o.tema) ? o.tema : null;
  const varsayilan = typeof o.varsayilan === "string" && renkGecerli(o.varsayilan) ? o.varsayilan : "yesil";
  return { renk, tema, varsayilan, varsayilanDegistirir: o.varsayilan_degistirir === true };
}

export const etkinRenk = (g: Pick<PanelGorunumu, "renk" | "varsayilan">): string => g.renk ?? g.varsayilan;

/* ── durum (sekme başına tek) ── */

let aktif: Jetonlar = jetonlar("yesil");
let aktifRenk = "yesil";
let koyuAcik = false;
let sonGorunum: PanelGorunumu | null = null;
/** uygulanan renk kişinin kendi seçimi mi (değilse kurumun varsayılanı): önbelleğe yazılır, ilk boyama ona göre seçer */
let kisisel = false;

function onbellegiOku() {
  if (typeof window === "undefined") return null;
  try { return onbellekOku(localStorage.getItem(ONBELLEK_ANAHTARI)); } catch { return null; }
}
function onbellegeYaz(renk: string, tema: PanelTema) {
  try { localStorage.setItem(ONBELLEK_ANAHTARI, JSON.stringify(onbellekYap(renk, tema, kisisel))); } catch { /* özel kip: önbelleksiz sürer */ }
}
function duyur() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(GORUNUM_OLAYI));
}

/** Kabuk açılırken: önbellekteki renk (ilk betik zaten uyguladı) belleğe alınır; dönen tema kabuğun ilk teması */
export function ilkTema(): "light" | "dark" {
  const o = onbellegiOku();
  /* uygulanan renk ilk betiğin seçtiği (kişinin önbelleği ya da sunucunun kurum rengi): belgedeki işaretten okunur */
  const uygulanan = typeof document !== "undefined" ? renkNormalle(document.documentElement.getAttribute("data-kb-renk") ?? "") : null;
  if (uygulanan) { aktifRenk = uygulanan; aktif = jetonlar(uygulanan); }
  if (o) { kisisel = o.k && o.renk === aktifRenk; return o.tema === "koyu" ? "dark" : "light"; }
  try { return localStorage.getItem("g24_theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
}

export function aktifTema(): PanelTema { return koyuAcik ? "koyu" : "acik"; }
export function aktifRenkKodu(): string { return aktifRenk; }
export function sonKayit(): PanelGorunumu | null { return sonGorunum; }

/** Rengi uygula (değişkenler + koyu temadaki vurgu düzeltmesi) ve önbelleğe yaz */
export function renkUygula(renk: string | null | undefined): void {
  aktifRenk = renkNormalle(renk ?? "") ?? "yesil";
  aktif = jetonlariUygula(aktifRenk);
  if (koyuAcik) koyuBicemiYaz();
  vurgulariDuzelt(true);
  onbellegeYaz(aktifRenk, aktifTema());
  duyur();
}

/* ── koyu tema (kabuğun süzgeci) ── */

const SUZGEC = "invert(1) hue-rotate(180deg) contrast(1.176)";
let gozcu: MutationObserver | null = null;
let gozcuZaman: ReturnType<typeof setTimeout> | null = null;

function koyuBicemiYaz() {
  let st = document.getElementById("g24-dark") as HTMLStyleElement | null;
  if (!st) { st = document.createElement("style"); st.id = "g24-dark"; document.head.appendChild(st); }
  if (!koyuAcik) { st.textContent = ""; return; }
  /* vurgu açıksa vurgulu öğeler süzgeçten geri çevrilir (parlak kalır); koyuysa çevrilmez (koyu temada açık düğme) */
  /* eskiden lime rgb ile seçilen öğeler: zemini, yazısı ya da kenarı vurgu olanlar. Yarı saydam vurgu gölgesi (-rgb) ve
     vurgu üstündeki yazı (-metin) seçilmez: -metin zaten geri çevrilen vurgulu öğenin içindedir, ikinci kez çevrilirse solar */
  const vurgu = vurguKoyuMu(aktif) ? "" : ' [style*="var(--kb-vurgu,"],[style*="var(--kb-vurgu)"],[style*="var(--kb-vurgu-hover"],'
    + '[style*="var(--kb-vurgu-yazi"]{filter:' + SUZGEC + "}";
  /* 62: zemini başarı yeşili olanlar (bildirim simgesi, durum noktası; her renkte açık yeşil) her zaman geri çevrilir;
     yalnız zemin: aynı renkteki yazı ve çizgi koyu temada ters dönerek okunur kalır */
  const basari = ' [style*="background: var(--kb-basari-vurgu"],[style*="background:var(--kb-basari-vurgu"],'
    + '[style*="background-color: var(--kb-basari-vurgu"]{filter:' + SUZGEC + "}";
  st.textContent = 'img,video,[style*="background-image"],.kb-kapak-varsayilan{filter:' + SUZGEC + '} [style*="box-shadow"]{box-shadow:none!important}' + vurgu + basari
    + ' [style*="rgba(14, 15, 12, 0.4"],[style*="rgba(14, 15, 12, 0.5"],[style*="rgba(14, 15, 12, 0.28"],[style*="rgba(14, 15, 12, 0.3"]{background-color:rgba(236,234,238,.55)!important}';
}

/** Zemini vurgu olan (sınıfla ya da hesaplanmış) öğeler koyu temada geri çevrilir; renk değişince işaretler yenilenir */
function vurgulariDuzelt(sifirla = false) {
  if (typeof document === "undefined") return;
  gozcu?.disconnect();
  const cevir = koyuAcik && !vurguKoyuMu(aktif);
  document.querySelectorAll<HTMLElement>("[data-lime]").forEach((el) => {
    if (!cevir || sifirla) { el.style.filter = ""; el.removeAttribute("data-lime"); }
  });
  if (cevir) {
    const hedef = new Set([hesaplananRgb(aktif["--kb-vurgu"]), hesaplananRgb(aktif["--kb-vurgu-hover"])]);
    document.querySelectorAll<HTMLElement>('[style*="background"]').forEach((el) => {
      if (el.hasAttribute("data-lime")) return;
      if (hedef.has(getComputedStyle(el).backgroundColor)) { el.style.filter = SUZGEC; el.setAttribute("data-lime", "1"); }
    });
  }
  if (koyuAcik && gozcu) gozcu.observe(document.body, { subtree: true, childList: true });
}

/** Temayı uygula (kayıt yok): kabuk açılışı ve kaydedilen temanın gelmesi */
export function temaUygula(tema: PanelTema): void { temayiKur(tema, true); }

function temayiKur(tema: PanelTema, yaz: boolean): void {
  if (typeof document === "undefined") return;
  koyuAcik = tema === "koyu";
  const de = document.documentElement;
  if (koyuAcik) {
    if (!gozcu) gozcu = new MutationObserver(() => { if (gozcuZaman) clearTimeout(gozcuZaman); gozcuZaman = setTimeout(() => vurgulariDuzelt(), 250); });
    de.style.background = "#ECEAEE";
    de.style.filter = "invert(.925) hue-rotate(180deg)";
  } else {
    gozcu?.disconnect();
    de.style.filter = "";
    de.style.background = "";
  }
  koyuBicemiYaz();
  setTimeout(() => vurgulariDuzelt(), 60);
  if (yaz) {
    try { localStorage.setItem("g24_theme", koyuAcik ? "dark" : "light"); } catch { /* özel kip */ }
    onbellegeYaz(aktifRenk, tema);
  }
  duyur();
}

/* ── 62: sekmeler ve cihazlar arası eşitleme ── */

/** Öbür sekmenin yazdığı görünümü uygula (önbelleğe yeniden yazmadan: sekmeler birbirini tetiklemesin) */
function disaridanUygula(o: GorunumOnbellegi): void {
  kisisel = o.k;
  const renk = renkNormalle(o.renk) ?? "yesil";
  if (renk !== aktifRenk) {
    aktifRenk = renk;
    aktif = jetonlariUygula(renk);
    if (koyuAcik) koyuBicemiYaz();
    vurgulariDuzelt(true);
  }
  if ((o.tema === "koyu") !== koyuAcik) temayiKur(o.tema, false);
  else duyur();
}

let sekmeDinleniyor = false;
/** Kabuk açılınca bir kez: aynı tarayıcıdaki öbür sekmelerde renk/tema değişince bu sekme de anında değişir */
export function sekmeleriEsitle(): void {
  if (sekmeDinleniyor || typeof window === "undefined") return;
  sekmeDinleniyor = true;
  window.addEventListener("storage", (e) => {
    if (e.key !== ONBELLEK_ANAHTARI || e.storageArea !== localStorage) return;
    const o = onbellekOku(e.newValue);
    if (o) disaridanUygula(o);
  });
}

let sonTazeleme = 0;
/** Sekmeye dönülünce (görünür olunca, odaklanınca): hesabın kaydı yeniden okunur — başka cihazdaki seçim buraya da gelir */
export async function gorunumuTazele(sb: SupabaseClient): Promise<void> {
  const simdi = Date.now();
  if (simdi - sonTazeleme < 20_000) return;
  sonTazeleme = simdi;
  const g = await gorunumuYukle(sb);
  if (g?.tema && (g.tema === "koyu") !== koyuAcik) temaUygula(g.tema);
}

/* ── hesapla eşitleme ── */

async function cagir(sb: SupabaseClient, ad: string, arg?: Record<string, unknown>): Promise<PanelGorunumu> {
  const { data, error } = await sb.rpc(ad, arg ?? {});
  if (error) throw new Error(hataMetni(error));
  const g = gorunumOku(data);
  if (!g) throw new Error("Görünüm okunamadı");
  sonGorunum = g;
  return g;
}

/** Oturum açılınca: hesabın rengi uygulanır; tema kayıtlıysa döner (kabuk uygular), değilse null (cihazdaki kalır) */
export async function gorunumuYukle(sb: SupabaseClient): Promise<PanelGorunumu | null> {
  try {
    sonTazeleme = Date.now();
    const g = await cagir(sb, "panel_gorunum");
    kisisel = g.renk !== null;
    renkUygula(etkinRenk(g));
    return g;
  } catch {
    return null;
  }
}

/** Kişinin rengi (null: kurumun varsayılanı). Anında uygulanır; kayıt olmazsa eski renge dönülür ve hata fırlatılır. */
export async function renkKaydet(sb: SupabaseClient, renk: string | null): Promise<PanelGorunumu> {
  const onceki = aktifRenk, oncekiKisisel = kisisel;
  const n = renk === null ? null : renkNormalle(renk);
  if (renk !== null && !n) throw new Error("Renk geçersiz");
  kisisel = n !== null;
  renkUygula(n ?? sonGorunum?.varsayilan ?? "yesil");
  try {
    const g = await cagir(sb, "panel_gorunum_kaydet", { p: { renk: n } });
    kisisel = g.renk !== null;
    renkUygula(etkinRenk(g));
    return g;
  } catch (e) {
    kisisel = oncekiKisisel;
    renkUygula(onceki);
    throw e;
  }
}

/** Kişinin teması (kabuk uyguladıktan sonra arkada kaydedilir) */
export async function temaKaydet(sb: SupabaseClient, tema: PanelTema): Promise<PanelGorunumu | null> {
  try { return await cagir(sb, "panel_gorunum_kaydet", { p: { tema } }); } catch { return null; }
}

/** Kurumun varsayılan rengi (ayar.yonet); kişinin kendi rengi yoksa ona da uygulanır */
export async function varsayilanKaydet(sb: SupabaseClient, renk: string): Promise<PanelGorunumu> {
  const n = renkNormalle(renk);
  if (!n) throw new Error("Renk geçersiz");
  const g = await cagir(sb, "admin_panel_varsayilan_renk", { p_renk: n });
  kisisel = g.renk !== null;
  renkUygula(etkinRenk(g));
  return g;
}

/** Çıkış: giriş ekranı kurumun varsayılan renginde (kişinin rengi bu cihazda kalmaz) */
export function oturumKapandi(): void {
  const v = sonGorunum?.varsayilan ?? "yesil";
  sonGorunum = null;
  kisisel = false;
  renkUygula(v);
}
