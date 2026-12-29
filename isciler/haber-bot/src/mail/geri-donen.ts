/**
 * GERİ DÖNEN VE ŞİKÂYET (yama 317i · 30s) — sistem postası göndereninin kutusundaki teslim raporları.
 *
 * Stalwart (ve karşı sunucular) teslim edilemeyen postayı gönderene "multipart/report" (RFC 3464 DSN)
 * olarak geri yollar; bazı sağlayıcılar şikâyeti ARF (RFC 5965, message/feedback-report) olarak yollar.
 * Bot beş dakikada bir gönderen kutusunun son yedi gününe bakar, işlemediği raporları okur ve
 * kb_posta_olay_isle'ye yazar (kurallar açıksa bülten aboneliği durur). İşlenen rapora görünmeyen bir
 * anahtar sözcük konur; içerik kaydedilmez, yalnız alıcı adresi (veritabanında maskeli) ve tür.
 */
import { KULLAN_POSTA, StalwartIstemcisi } from "../posta/stalwart/jmap.js";

export const ISLENDI = "kb-geri-donen";
const PENCERE_MS = 7 * 24 * 60 * 60_000;
const EN_COK = 50;
const PARCA_SINIRI = 256 * 1024;

export interface Olay { eposta: string; tur: "geri_donus" | "sikayet"; kalici: boolean }

type Nesne = Record<string, unknown>;
const EPOSTA = /^[^\s@<>"(),;:\\[\]]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,}$/;

function adresAl(deger: string): string | null {
  const ham = deger.replace(/^[^;]*;/, "").trim().replace(/^<|>$/g, "").toLowerCase();
  return EPOSTA.test(ham) ? ham : null;
}

/** RFC 3464 teslim raporu: başarısız alıcılar (kalıcı = 5.x.x) */
export function dsnCoz(metin: string): Olay[] {
  const out: Olay[] = [];
  const bloklar = metin.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  for (const b of bloklar) {
    const alan = (ad: string) => {
      const m = new RegExp(`^${ad}:\\s*(.+(?:\\n[ \\t].+)*)`, "im").exec(b);
      return m ? m[1].replace(/\n[ \t]+/g, " ").trim() : null;
    };
    const alici = alan("Final-Recipient") ?? alan("Original-Recipient");
    const eylem = (alan("Action") ?? "").toLowerCase();
    const durum = alan("Status") ?? "";
    if (!alici || eylem !== "failed") continue;
    const adres = adresAl(alici);
    if (!adres) continue;
    out.push({ eposta: adres, tur: "geri_donus", kalici: /^5\./.test(durum) || !/^4\./.test(durum) });
  }
  return out;
}

/** RFC 5965 şikâyet raporu: Original-Rcpt-To ya da ekli başlıklardaki To */
export function arfCoz(rapor: string, basliklar: string): Olay[] {
  const tur = /^Feedback-Type:\s*(\S+)/im.exec(rapor)?.[1]?.toLowerCase() ?? "";
  if (tur && !["abuse", "fraud", "other"].includes(tur)) return [];
  const m = /^Original-Rcpt-To:\s*(.+)$/im.exec(rapor) ?? /^To:\s*(.+)$/im.exec(basliklar);
  const adres = m ? adresAl(m[1].split(",")[0]) : null;
  return adres ? [{ eposta: adres, tur: "sikayet", kalici: true }] : [];
}

interface Parca { partId?: string; blobId?: string; type?: string; size?: number; subParts?: Parca[] }

function parcalar(p: Parca | undefined, out: Parca[] = []): Parca[] {
  if (!p) return out;
  out.push(p);
  for (const s of p.subParts ?? []) parcalar(s, out);
  return out;
}

export interface TaramaSonucu { olaylar: Olay[]; okunan: number; iz: string }

/**
 * Gönderen kutusunu tara. `iz` son işlenen rapor zamanı (ISO); yoksa son 24 saat.
 * İşlenen raporlara ISLENDI anahtar sözcüğü konur (yeniden sayılmaz).
 */
export async function geriDonenTara(c: StalwartIstemcisi, hesap: string, iz: string | null, simdi = Date.now()): Promise<TaramaSonucu> {
  const enEski = simdi - PENCERE_MS;
  const basla = Math.max(enEski, iz && Number.isFinite(Date.parse(iz)) ? Date.parse(iz) - 60 * 60_000 : simdi - 24 * 60 * 60_000);
  const r = await c.cagir([
    ["Email/query", { accountId: hesap, filter: { after: new Date(basla).toISOString(), notKeyword: ISLENDI },
      sort: [{ property: "receivedAt", isAscending: true }], limit: EN_COK }, "q"],
    ["Email/get", { accountId: hesap, "#ids": { resultOf: "q", name: "Email/query", path: "/ids" },
      properties: ["id", "receivedAt", "bodyStructure"], bodyProperties: ["partId", "blobId", "type", "size", "subParts"] }, "g"],
  ], KULLAN_POSTA);
  const liste = (StalwartIstemcisi.yanit(r, "g").list ?? []) as Nesne[];
  const olaylar: Olay[] = [];
  const islenen: string[] = [];
  let yeniIz = iz ?? new Date(basla).toISOString();
  for (const e of liste) {
    const id = String(e.id ?? "");
    const kok = e.bodyStructure as Parca | undefined;
    if (typeof e.receivedAt === "string" && e.receivedAt > yeniIz) yeniIz = e.receivedAt;
    if (!id) continue;
    islenen.push(id);
    if (String(kok?.type ?? "").toLowerCase() !== "multipart/report") continue;
    const p = parcalar(kok);
    const dsn = p.find((x) => /^message\/(global-)?delivery-status$/i.test(x.type ?? ""));
    const arf = p.find((x) => /^message\/feedback-report$/i.test(x.type ?? ""));
    try {
      if (dsn?.blobId && (dsn.size ?? 0) <= PARCA_SINIRI) {
        olaylar.push(...dsnCoz((await c.indirBayt(hesap, dsn.blobId, PARCA_SINIRI)).toString("utf8")));
      } else if (arf?.blobId && (arf.size ?? 0) <= PARCA_SINIRI) {
        const ekli = p.find((x) => /^(message\/rfc822|text\/rfc822-headers)$/i.test(x.type ?? ""));
        const baslik = ekli?.blobId && (ekli.size ?? 0) <= PARCA_SINIRI
          ? (await c.indirBayt(hesap, ekli.blobId, PARCA_SINIRI)).toString("utf8").split(/\r?\n\r?\n/)[0] : "";
        olaylar.push(...arfCoz((await c.indirBayt(hesap, arf.blobId, PARCA_SINIRI)).toString("utf8"), baslik));
      }
    } catch {
      /* okunamayan rapor sonraki turda yeniden denenir */
      islenen.pop();
    }
  }
  if (islenen.length) {
    await c.cagir([["Email/set", { accountId: hesap, update: Object.fromEntries(islenen.map((id) => [id, { [`keywords/${ISLENDI}`]: true }])) }, "s"]], KULLAN_POSTA);
  }
  /* aynı adres bir turda bir kez (kalıcı olan baskın) */
  const tek = new Map<string, Olay>();
  for (const o of olaylar) {
    const k = `${o.tur}|${o.eposta}`;
    const v = tek.get(k);
    if (!v || (o.kalici && !v.kalici)) tek.set(k, o);
  }
  return { olaylar: [...tek.values()], okunan: liste.length, iz: yeniIz };
}
