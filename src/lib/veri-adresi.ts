/* ══════════════════════════════════════════════════════════════
   VERİ ADRESİ → BLOB (50)

   ┌─ DAVETTE FOTOĞRAF YÜKLENEMİYORDU ⚠️ ──────────────────────────┐
   │ Davet akışında kırpılan fotoğraf tuvalden `data:image/jpeg;    │
   │ base64,…` adresi olarak geliyor ve `fetch(adres)` ile Blob'a   │
   │ çevriliyordu. Panelin içerik güvenlik politikası `connect-src` │
   │ içinde `data:` izni vermiyor (vermemeli de: sayfanın her        │
   │ isteği o kapıdan geçer). Tarayıcı isteği engelliyor, fotoğraf  │
   │ "yüklenemedi" diye kalıyordu:                                    │
   │   Refused to connect to 'data:image/jpeg;base64,…' because it  │
   │   violates … "connect-src 'self' …"                              │
   │                                                                  │
   │ Çözüm politikayı gevşetmek değil: veri adresi artık ağ isteği   │
   │ OLMADAN, doğrudan çözülüyor.                                    │
   └────────────────────────────────────────────────────────────────┘

   ⚠ YALNIZ base64 RESİM. Biçim tutmuyorsa (resim değil, base64
     değil, boş) `null` — çağıran "yüklenemedi" der.
   ⚠ BOYUT SINIRI 15 MB (çözülmüş): bozuk ya da kötü niyetli bir
     dizgi tarayıcıyı kilitlemesin.
   ══════════════════════════════════════════════════════════════ */

const BICIM = /^data:(image\/(?:jpeg|png|webp|gif|avif));base64,([A-Za-z0-9+/=\s]+)$/i;
export const VERI_ADRESI_EN_FAZLA = 15 * 1024 * 1024;

export function veriAdresiCoz(adres: string): { tur: string; bayt: Uint8Array } | null {
  if (typeof adres !== "string") return null;
  const m = BICIM.exec(adres.trim());
  if (!m) return null;
  const b64 = m[2]!.replace(/\s+/g, "");
  if (!b64 || b64.length % 4 === 1) return null;
  if (Math.floor((b64.length * 3) / 4) > VERI_ADRESI_EN_FAZLA + 3) return null;
  let ikili: string;
  try {
    ikili = atob(b64);
  } catch {
    return null;
  }
  if (!ikili.length || ikili.length > VERI_ADRESI_EN_FAZLA) return null;
  const bayt = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) bayt[i] = ikili.charCodeAt(i);
  return { tur: m[1]!.toLowerCase(), bayt };
}

/** Tarayıcıda: veri adresinden Blob (ağ isteği yok); geçersizse `null` */
export function veriAdresiBlob(adres: string): Blob | null {
  const c = veriAdresiCoz(adres);
  return c ? new Blob([c.bayt as unknown as BlobPart], { type: c.tur }) : null;
}
