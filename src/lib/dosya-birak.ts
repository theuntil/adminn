/**
 * 68 · Panelde dosya sürükle-bırak: her yükleme alanında.
 *
 * Yükleme alanlarının çoğu yalnız tıklamayla dosya seçtiriyordu; dosya sürüklenip bırakılınca tarayıcı dosyayı açıp
 * paneli terk ediyordu. Bu yardımcı kabuğa bir kez kurulur ve bütün sayfalarda çalışır:
 *
 *  • Alan: içinde dosya seçicisi olan `label` ya da `data-kb-birak` işaretli öğe. Bırakılan dosyalar o seçiciye verilir
 *    (seçicinin `accept` ve `multiple` kuralına göre süzülür) ve seçicinin kendi `change` işi çalışır — her ekranın
 *    yükleme mantığı (boyut ve tür denetimi, ilerleme, hata) tek kalır.
 *  • Seçicisi sayfada olmayan alan (tıklayınca seçiciyi kendisi açan düğme) `data-kb-birak="<kanal>"` ile işaretlenir ve
 *    kanal `dosyaKanaliKaydet` ile kaydedilir.
 *  • Kendi bırakma işleyicisi olan alan (haber medyası, metin editörü, posta eki) olayı işlediği için (`preventDefault`)
 *    bu yardımcı ona dokunmaz.
 *  • Alan dışına bırakılan dosya tarayıcıda açılmaz; sürüklenen alan işaretlenir (`data-kb-birak-ustunde`).
 */

export type Uyari = (baslik: string, metin?: string) => void;
type Kanal = (dosyalar: File[]) => void;

const kanallar = new Map<string, Kanal>();

/** Seçicisi sayfada olmayan bir alan için bırakma işi; dönen işlev kaydı kaldırır */
export function dosyaKanaliKaydet(ad: string, is: Kanal): () => void {
  kanallar.set(ad, is);
  return () => {
    if (kanallar.get(ad) === is) kanallar.delete(ad);
  };
}

function dosyaVar(e: DragEvent): boolean {
  const t = e.dataTransfer?.types;
  if (!t) return false;
  for (let i = 0; i < t.length; i++) if (t[i] === "Files") return true;
  return false;
}

/** `accept` kuralı: uzantı (.json), tam tür (image/png) ya da tür ailesi (image/*); boşsa hepsi */
export function kabulEdilir(dosya: { name: string; type: string }, accept: string | null | undefined): boolean {
  const kurallar = String(accept ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!kurallar.length) return true;
  const ad = dosya.name.toLowerCase();
  const tur = (dosya.type || "").toLowerCase();
  return kurallar.some((k) => {
    if (k.startsWith(".")) return ad.endsWith(k);
    if (k.endsWith("/*")) return tur.startsWith(k.slice(0, -1));
    return tur === k;
  });
}

interface Alan {
  alan: HTMLElement;
  girdi: HTMLInputElement | null;
  kanal: Kanal | null;
}

function alanBul(hedef: EventTarget | null): Alan | null {
  let x: Element | null = hedef instanceof Element ? hedef : hedef instanceof Node ? hedef.parentElement : null;
  while (x) {
    const a = x.closest<HTMLElement>("[data-kb-birak], label");
    if (!a) return null;
    const ad = a.getAttribute("data-kb-birak");
    const kanal = ad ? kanallar.get(ad) ?? null : null;
    if (kanal) return { alan: a, girdi: null, kanal };
    const girdi = a.querySelector<HTMLInputElement>("input[type=file]");
    if (girdi) return girdi.disabled ? null : { alan: a, girdi, kanal: null };
    x = a.parentElement;
  }
  return null;
}

/** Kabuğa kurulur; dönen işlev dinleyicileri kaldırır */
export function dosyaBirakKur(o: { uyar?: Uyari } = {}): () => void {
  if (typeof document === "undefined") return () => undefined;
  let isaretli: HTMLElement | null = null;
  const isaretle = (a: HTMLElement | null) => {
    if (isaretli === a) return;
    if (isaretli) isaretli.removeAttribute("data-kb-birak-ustunde");
    isaretli = a;
    if (a) a.setAttribute("data-kb-birak-ustunde", "1");
  };

  const uzerinde = (e: DragEvent) => {
    if (!dosyaVar(e)) return;
    if (e.defaultPrevented) { isaretle(null); return; }
    const a = alanBul(e.target);
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = a ? "copy" : "none";
    isaretle(a ? a.alan : null);
  };
  const ayrildi = (e: DragEvent) => {
    /* pencereden çıkınca (ilgili öğe yok) işaret kalkar */
    if (!e.relatedTarget) isaretle(null);
  };
  const birakti = (e: DragEvent) => {
    if (!dosyaVar(e)) return;
    isaretle(null);
    if (e.defaultPrevented) return;
    e.preventDefault();
    const dosyalar = Array.from(e.dataTransfer?.files ?? []);
    if (!dosyalar.length) return;
    const a = alanBul(e.target);
    if (!a) return;
    if (a.kanal) { a.kanal(dosyalar); return; }
    const g = a.girdi;
    if (!g) return;
    const uygun = dosyalar.filter((d) => kabulEdilir(d, g.accept));
    if (!uygun.length) {
      o.uyar?.("Bu dosya buraya yüklenemez", g.accept ? `Kabul edilen: ${g.accept.split(",").map((x) => x.trim()).join(", ")}` : undefined);
      return;
    }
    const secilen = g.multiple ? uygun : uygun.slice(0, 1);
    try {
      const dt = new DataTransfer();
      for (const d of secilen) dt.items.add(d);
      g.files = dt.files;
    } catch {
      o.uyar?.("Dosya bırakılamadı", "Dosyayı seçerek yükle.");
      return;
    }
    g.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const bitti = () => isaretle(null);

  document.addEventListener("dragenter", uzerinde);
  document.addEventListener("dragover", uzerinde);
  document.addEventListener("dragleave", ayrildi);
  document.addEventListener("drop", birakti);
  document.addEventListener("dragend", bitti);
  return () => {
    isaretle(null);
    document.removeEventListener("dragenter", uzerinde);
    document.removeEventListener("dragover", uzerinde);
    document.removeEventListener("dragleave", ayrildi);
    document.removeEventListener("drop", birakti);
    document.removeEventListener("dragend", bitti);
  };
}
