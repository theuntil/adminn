/**
 * SAHTE STALWART (sınav ve uçtan uca sınav yardımcısı) — Stalwart 1.2.4 kaynak kodundaki davranışın
 * sınavların dayandığı kısmı: JMAP oturumu, yönetim (x:Account/Domain/MailingList/MtaOutboundThrottle/
 * MailRule), posta (Mailbox, Email, Identity, EmailSubmission, VacationResponse), blob yükleme/indirme.
 *
 * Kaynağa birebir uyulan kurallar:
 *   • Bearer API anahtarı; Admin anahtarı başka hesaba accountId ile erişir (impersonate), kullanıcı
 *     anahtarı erişemez (forbidden). Yanlış anahtar → 401.
 *   • Aynı adres (hesap adı, takma ad, liste adı; aynı alan) → SetError primaryKeyViolation.
 *   • Zayıf parola → invalidProperties ["secret"]; okunan parola "****".
 *   • List → {"0": …}, küme → {"a": true}; yama yolları quotas/x, memberGroupIds/<id>, credentials/<n>/secret.
 *   • MtaOutboundThrottle.rate.period sayı (ms) olmalı ("1h" → invalidProperties).
 *   • EmailSubmission: kimlik adresi ≠ zarf göndereni → forbiddenFrom; alıcı reddi deliveryStatus
 *     delivered:"no" (gönderim kaydı yine oluşur), hepsi reddedilirse undoStatus "final".
 *   • Mailbox silme: içinde posta varsa mailboxHasEmail.
 *   • /.well-known/jmap → 307 /jmap/session.
 * Üretimde kullanılmaz (yalnız sınav ve e2e).
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { randomUUID } from "node:crypto";

type Nesne = Record<string, unknown>;

export interface SahteHesap {
  id: string; tur: "User" | "Group"; name: string; domainId: string; description: string | null;
  roles: Nesne; permissions: Nesne; quotas: Record<string, number>; aliases: Nesne[]; memberGroupIds: Set<string>;
  credentials: Nesne[]; createdAt: string;
}
interface Posta {
  id: string; mailboxIds: Record<string, true>; keywords: Record<string, true>; from: Nesne[]; to: Nesne[]; cc: Nesne[]; bcc: Nesne[];
  subject: string; receivedAt: string; size: number; preview: string; messageId: string[]; references: string[];
  metin: string; html: string | null; ekler: Nesne[]; bodyStructure: Nesne | null; ham: Buffer | null;
}
export interface Giden { hesap: string; mailFrom: string; rcpt: string[]; ham: string; konu: string; html: string | null }

const KIMLIK_BICIM = /^[a-z0-9]([._-]?[a-z0-9])*$/;

export class SahteStalwart {
  private sunucu: Server | import("node:https").Server | null = null;
  private sayac = 1;
  taban = "";
  /** anahtar → (anahtarın hesabı, yönetici mi) */
  anahtarlar = new Map<string, { hesap: string; yonetici: boolean }>();
  alanlar = new Map<string, { name: string; catchAllAddress: string | null }>();
  hesaplar = new Map<string, SahteHesap>();
  listeler = new Map<string, { id: string; name: string; domainId: string; description: string | null; recipients: Set<string> }>();
  kisitlar = new Map<string, Nesne>();
  kurallar = new Map<string, Map<string, Nesne>>();
  tatil = new Map<string, Nesne>();
  kutular = new Map<string, Map<string, { id: string; name: string; role: string | null; parentId: string | null }>>();
  postalar = new Map<string, Map<string, Posta>>();
  bloblar = new Map<string, { hesap: string; veri: Buffer; tur: string }>();
  gonderimler = new Map<string, Map<string, Nesne>>();
  giden: Giden[] = [];
  /** RCPT aşamasında reddedilecek alıcılar (550) */
  reddet = new Set<string>();
  /** sıradaki isteklerin HTTP durumu (ör. [500]) */
  hataSirasi: number[] = [];
  /** Sınav: yönetim API'si olmayan (1.2 öncesi) sunucu gibi davran */
  yonetimYok = false;
  istekler: Array<{ yol: string; yontemler: string[] }> = [];

  yeniId(onek: string): string { return `${onek}${(this.sayac++).toString(36)}`; }

  /** Alan, yönetici hesabı (anahtarın sahibi) ve anahtarlar */
  kur(alan: string): { alanId: string; yonetici: string; anahtar: string; kullaniciAnahtari: string } {
    const alanId = this.yeniId("d");
    this.alanlar.set(alanId, { name: alan, catchAllAddress: null });
    const yonetici = this.hesapEkle({ name: "panel-api", domainId: alanId, roles: { "@type": "Admin" }, description: "Panel API" });
    const anahtar = `API_${randomUUID().replace(/-/g, "")}`;
    this.anahtarlar.set(anahtar, { hesap: yonetici, yonetici: true });
    const kisi = this.hesapEkle({ name: "kisi", domainId: alanId });
    const kullaniciAnahtari = `API_${randomUUID().replace(/-/g, "")}`;
    this.anahtarlar.set(kullaniciAnahtari, { hesap: kisi, yonetici: false });
    return { alanId, yonetici, anahtar, kullaniciAnahtari };
  }

  hesapEkle(o: Partial<SahteHesap> & { name: string; domainId: string }): string {
    const id = this.yeniId("a");
    this.hesaplar.set(id, {
      id, tur: o.tur ?? "User", name: o.name, domainId: o.domainId, description: o.description ?? null,
      roles: o.roles ?? { "@type": "User" }, permissions: o.permissions ?? { "@type": "Inherit" }, quotas: o.quotas ?? {},
      aliases: o.aliases ?? [], memberGroupIds: o.memberGroupIds ?? new Set(), credentials: o.credentials ?? [],
      createdAt: new Date(Date.UTC(2026, 0, 1)).toISOString(),
    });
    const k = new Map<string, { id: string; name: string; role: string | null; parentId: string | null }>();
    for (const [ad, rol] of [["Inbox", "inbox"], ["Drafts", "drafts"], ["Sent Items", "sent"], ["Deleted Items", "trash"], ["Junk Mail", "junk"]] as const) {
      const m = this.yeniId("m");
      k.set(m, { id: m, name: ad, role: rol, parentId: null });
    }
    this.kutular.set(id, k);
    this.postalar.set(id, new Map());
    this.gonderimler.set(id, new Map());
    return id;
  }

  adres(h: SahteHesap): string { return `${h.name}@${this.alanlar.get(h.domainId)?.name ?? "?"}`; }
  rolKutusu(hesap: string, rol: string): string {
    return [...(this.kutular.get(hesap)?.values() ?? [])].find((m) => m.role === rol)?.id ?? "";
  }
  hesapBul(adres: string): SahteHesap | null {
    for (const h of this.hesaplar.values()) {
      if (this.adres(h) === adres) return h;
      for (const t of h.aliases) if (`${String(t.name)}@${this.alanlar.get(String(t.domainId))?.name}` === adres) return h;
    }
    return null;
  }

  /** Bir kutuya posta koy (sınav) */
  postaEkle(hesap: string, rol: string, p: Partial<Posta> & { subject: string }): string {
    const id = this.yeniId("e");
    const posta: Posta = {
      id, mailboxIds: { [this.rolKutusu(hesap, rol)]: true }, keywords: p.keywords ?? {}, from: p.from ?? [{ name: "Gönderen", email: "dis@ornek.test" }],
      to: p.to ?? [], cc: p.cc ?? [], bcc: [], subject: p.subject, receivedAt: p.receivedAt ?? new Date().toISOString(),
      size: p.size ?? 1000, preview: p.preview ?? (p.metin ?? "").slice(0, 100), messageId: p.messageId ?? [`${id}@ornek.test`],
      references: p.references ?? [], metin: p.metin ?? "", html: p.html ?? null, ekler: p.ekler ?? [], bodyStructure: p.bodyStructure ?? null, ham: null,
    };
    this.postalar.get(hesap)!.set(id, posta);
    return id;
  }

  /** Gönderene teslim raporu (DSN, RFC 3464) */
  dsnEkle(hesap: string, alici: string, durum = "5.1.1"): string {
    const parca = this.blobEkle(hesap, Buffer.from(`Reporting-MTA: dns; mail.ornek.test\r\n\r\nFinal-Recipient: rfc822; ${alici}\r\nAction: failed\r\nStatus: ${durum}\r\n`), "message/delivery-status");
    return this.postaEkle(hesap, "inbox", {
      subject: "Undelivered Mail Returned to Sender", from: [{ name: "Mail Delivery", email: "MAILER-DAEMON@ornek.test" }],
      bodyStructure: { type: "multipart/report", subParts: [
        { partId: "1", type: "text/plain", size: 100 },
        { partId: "2", blobId: parca, type: "message/delivery-status", size: 120 },
      ] },
    });
  }

  blobEkle(hesap: string, veri: Buffer, tur: string): string {
    const id = this.yeniId("b");
    this.bloblar.set(id, { hesap, veri, tur });
    return id;
  }

  /** Sınav sunucusu; uçtan uca sınavda TLS ile (https://localhost:<port>, kendinden imzalı sertifika) */
  baslat(s: { port?: number; tls?: { key: string | Buffer; cert: string | Buffer } } = {}): Promise<string> {
    return new Promise((ok) => {
      const isle = (req: IncomingMessage, res: ServerResponse) => { void this.isle(req, res); };
      this.sunucu = s.tls ? createHttpsServer({ key: s.tls.key, cert: s.tls.cert }, isle) : createServer(isle);
      this.sunucu.listen(s.port ?? 0, "127.0.0.1", () => {
        const a = this.sunucu!.address();
        const port = typeof a === "object" && a ? a.port : 0;
        this.taban = s.tls ? `https://localhost:${port}` : `http://127.0.0.1:${port}`;
        ok(this.taban);
      });
    });
  }

  kapat(): Promise<void> {
    return new Promise((ok) => { if (this.sunucu) this.sunucu.close(() => ok()); else ok(); });
  }

  private oku(req: IncomingMessage): Promise<Buffer> {
    return new Promise((ok) => { const p: Buffer[] = []; req.on("data", (c: Buffer) => p.push(c)); req.on("end", () => ok(Buffer.concat(p))); });
  }

  private json(res: ServerResponse, durum: number, g: unknown): void {
    const ham = JSON.stringify(g);
    res.writeHead(durum, { "content-type": "application/json" });
    res.end(ham);
  }

  private async isle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const url = new URL(req.url ?? "/", "http://x");
    const govde = await this.oku(req);
    if (url.pathname === "/.well-known/jmap") { res.writeHead(307, { location: "/jmap/session" }); res.end(); return; }
    const durum = this.hataSirasi.shift();
    if (durum) { this.json(res, durum, { type: "about:blank", title: "hata", status: durum }); return; }
    const m = /^Bearer (.+)$/.exec(String(req.headers.authorization ?? ""));
    const a = m ? this.anahtarlar.get(m[1]) : undefined;
    if (!a) { this.json(res, 401, { type: "about:blank", title: "Unauthorized", status: 401, detail: "You have to authenticate first." }); return; }
    if (url.pathname === "/jmap/session" && req.method === "GET") {
      this.istekler.push({ yol: url.pathname, yontemler: [] });
      const h = this.hesaplar.get(a.hesap)!;
      /* Gerçek Stalwart 1.2.4 biçimi: kendi yeteneği (urn:stalwart:jmap) sunucu düzeyinde DEĞİL, hesap düzeyinde
         (accountCapabilities ve primaryAccounts) — 30x'te canlı sunucunun yanıtıyla düzeltildi */
      const hesapYet: Nesne = { "urn:ietf:params:jmap:mail": {}, "urn:ietf:params:jmap:submission": {}, "urn:ietf:params:jmap:vacationresponse": {},
        ...(this.yonetimYok ? {} : { "urn:stalwart:jmap": {} }) };
      return this.json(res, 200, {
        capabilities: { "urn:ietf:params:jmap:core": { maxSizeUpload: 50_000_000, maxCallsInRequest: 16, maxObjectsInGet: 500 },
          "urn:ietf:params:jmap:mail": {}, "urn:ietf:params:jmap:submission": {}, "urn:ietf:params:jmap:vacationresponse": {} },
        accounts: { [a.hesap]: { name: this.adres(h), isPersonal: true, isReadOnly: false, accountCapabilities: hesapYet } },
        primaryAccounts: Object.fromEntries(Object.keys(hesapYet).map((k) => [k, a.hesap])),
        username: this.adres(h), apiUrl: "http://localhost:8080/jmap/", state: "s1",
      });
    }
    const up = /^\/jmap\/upload\/([^/]+)\/$/.exec(url.pathname);
    if (up && req.method === "POST") {
      if (!this.erisim(a, up[1])) { this.json(res, 403, { type: "about:blank", status: 403 }); return; }
      const id = this.blobEkle(up[1], govde, String(req.headers["content-type"] ?? "application/octet-stream"));
      return this.json(res, 201, { accountId: up[1], blobId: id, type: String(req.headers["content-type"] ?? ""), size: govde.length });
    }
    const dl = /^\/jmap\/download\/([^/]+)\/([^/]+)\/([^/]+)$/.exec(url.pathname);
    if (dl && req.method === "GET") {
      const b = this.bloblar.get(dl[2]);
      if (!b || !this.erisim(a, b.hesap) || b.hesap !== dl[1]) { this.json(res, 404, { status: 404 }); return; }
      res.writeHead(200, { "content-type": url.searchParams.get("accept") ?? b.tur, "content-length": String(b.veri.length) });
      res.end(b.veri);
      return;
    }
    if (url.pathname === "/jmap/" && req.method === "POST") {
      let j: { using?: string[]; methodCalls?: unknown[] };
      try { j = JSON.parse(govde.toString("utf8")); } catch { this.json(res, 400, { status: 400, detail: "not json" }); return; }
      const cagrilar = (j.methodCalls ?? []) as Array<[string, Nesne, string]>;
      this.istekler.push({ yol: url.pathname, yontemler: cagrilar.map((c) => c[0]) });
      const yanitlar: Array<[string, Nesne, string]> = [];
      const olusan = new Map<string, string>();
      for (const [ad, arg, kimlik] of cagrilar) {
        try {
          const cozuk = this.referans(arg, yanitlar, olusan);
          const r = this.yontem(a, ad, cozuk, olusan);
          for (const x of r) yanitlar.push([x[0], x[1], kimlik]);
        } catch (e) {
          yanitlar.push(["error", e && typeof e === "object" && "type" in e ? e as Nesne : { type: "serverFail", description: String(e) }, kimlik]);
        }
      }
      return this.json(res, 200, { methodResponses: yanitlar, sessionState: "s1" });
    }
    this.json(res, 404, { status: 404 });
  }

  private erisim(a: { hesap: string; yonetici: boolean }, hesap: string): boolean {
    return a.hesap === hesap || (a.yonetici && this.hesaplar.has(hesap));
  }

  /** "#arg" sonuç başvuruları (yalnız dizi yolları ve /ids) */
  private referans(arg: Nesne, yanitlar: Array<[string, Nesne, string]>, _olusan: Map<string, string>): Nesne {
    const out: Nesne = {};
    for (const [k, v] of Object.entries(arg)) {
      if (k.startsWith("#")) {
        const r = v as { resultOf: string; name: string; path: string };
        const y = yanitlar.find((x) => x[2] === r.resultOf && x[0] === r.name);
        if (!y) throw { type: "invalidResultReference" };
        const yol = r.path.split("/").filter(Boolean);
        let d: unknown = y[1];
        for (const p of yol) {
          if (p === "*") { if (!Array.isArray(d)) throw { type: "invalidResultReference" }; continue; }
          d = (d as Nesne)?.[p];
        }
        out[k.slice(1)] = d;
      } else out[k] = v;
    }
    return out;
  }

  private yontem(a: { hesap: string; yonetici: boolean }, ad: string, arg: Nesne, olusan: Map<string, string>): Array<[string, Nesne]> {
    const hesap = typeof arg.accountId === "string" ? arg.accountId : a.hesap;
    if (ad.startsWith("x:") && !a.yonetici) throw { type: "forbidden", description: "You do not have enough permissions to access this resource." };
    if (!this.erisim(a, hesap)) throw { type: a.yonetici ? "accountNotFound" : "forbidden" };
    switch (ad) {
      case "x:Domain/get": return [[ad, this.alanGet(arg)]];
      case "x:Domain/set": return [[ad, this.alanSet(arg)]];
      case "x:Account/query": return [[ad, this.hesapQuery(arg)]];
      case "x:Account/get": return [[ad, this.hesapGet(arg)]];
      case "x:Account/set": return [[ad, this.hesapSet(arg)]];
      case "x:MailingList/get": return [[ad, { list: [...this.listeler.values()].map((l) => ({ id: l.id, name: l.name, domainId: l.domainId, description: l.description, aliases: {}, recipients: Object.fromEntries([...l.recipients].map((x) => [x, true])), emailAddress: `${l.name}@${this.alanlar.get(l.domainId)?.name}` })), notFound: [] }]];
      case "x:MailingList/set": return [[ad, this.listeSet(arg)]];
      case "x:MtaOutboundThrottle/get": return [[ad, { list: [...this.kisitlar.entries()].map(([id, k]) => ({ id, ...k })), notFound: [] }]];
      case "x:MtaOutboundThrottle/set": return [[ad, this.kisitSet(arg)]];
      case "x:MailRule/get": return [[ad, { list: [...(this.kurallar.get(hesap)?.entries() ?? [])].map(([id, k]) => ({ id, ...k })), notFound: [] }]];
      case "x:MailRule/set": return [[ad, this.kuralSet(hesap, arg)]];
      case "VacationResponse/get": return [[ad, { accountId: hesap, list: [{ id: "singleton", isEnabled: false, subject: null, textBody: null, htmlBody: null, fromDate: null, toDate: null, ...(this.tatil.get(hesap) ?? {}) }], notFound: [] }]];
      case "VacationResponse/set": {
        const u = ((arg.update ?? {}) as Nesne).singleton as Nesne | undefined;
        if (u) this.tatil.set(hesap, { ...(this.tatil.get(hesap) ?? {}), ...u });
        return [[ad, { accountId: hesap, updated: u ? { singleton: null } : {}, notUpdated: {} }]];
      }
      case "Mailbox/get": return [[ad, this.kutuGet(hesap, arg)]];
      case "Mailbox/set": return [[ad, this.kutuSet(hesap, arg)]];
      case "Email/query": return [[ad, this.postaQuery(hesap, arg)]];
      case "Email/get": return [[ad, { ...this.postaGet(hesap, arg), state: this.durumAl(hesap) }]];
      /* 61: gelen kutusu taraması — durum, o andaki ileti kümesinin anlık görüntüsü */
      case "Email/changes": return [[ad, this.postaDegisim(hesap, arg)]];
      case "Email/set": return [[ad, this.postaSet(hesap, arg, olusan)]];
      case "Email/import": return [[ad, this.postaImport(hesap, arg, olusan)]];
      case "Identity/get": return [[ad, { accountId: hesap, list: this.kimlikler(hesap), notFound: [] }]];
      case "EmailSubmission/set": return this.gonderimSet(hesap, arg, olusan);
      case "EmailSubmission/get": {
        const g = this.gonderimler.get(hesap)!;
        const ids = (arg.ids as string[] | null) ?? [...g.keys()];
        return [[ad, { accountId: hesap, list: ids.filter((i) => g.has(i)).map((i) => g.get(i)!), notFound: ids.filter((i) => !g.has(i)) }]];
      }
      default: throw { type: "unknownMethod" };
    }
  }

  /* ── yönetim ── */
  private alanGet(arg: Nesne): Nesne {
    const ids = (arg.ids as string[] | null) ?? [...this.alanlar.keys()];
    const props = arg.properties as string[] | undefined;
    const list = ids.filter((i) => this.alanlar.has(i)).map((i) => {
      const d = this.alanlar.get(i)!;
      const o: Nesne = { id: i, name: d.name, catchAllAddress: d.catchAllAddress, aliases: {}, enable: true,
        /* Stalwart'ın BIND biçimi (dns-update BindSerializer): 255 baytı aşan TXT parantezli, çok satırlı */
        dnsZoneFile: [
          `202612r._domainkey.${d.name}. IN TXT (`, `    "v=DKIM1; k=rsa; h=sha256; p=${"M".repeat(235)}"`, `    "${"Q".repeat(120)}IDAQAB"`, ")",
          `${d.name}. IN TXT "v=spf1 mx -all"`, `${d.name}. IN MX 10 mail.${d.name}.`,
          `_dmarc.${d.name}. IN TXT "v=DMARC1; p=reject; rua=mailto:postmaster@${d.name}"`,
          `_imaps._tcp.${d.name}. IN SRV 0 1 993 mail.${d.name}.`, `autoconfig.${d.name}. IN CNAME mail.${d.name}.`, "",
        ].join("\n") };
      return props ? Object.fromEntries(Object.entries(o).filter(([k]) => k === "id" || props.includes(k))) : o;
    });
    return { list, notFound: ids.filter((i) => !this.alanlar.has(i)) };
  }

  private alanSet(arg: Nesne): Nesne {
    const updated: Nesne = {};
    for (const [id, y] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      const d = this.alanlar.get(id);
      if (!d) continue;
      if ("catchAllAddress" in y) d.catchAllAddress = (y.catchAllAddress as string | null) ?? null;
      updated[id] = null;
    }
    return { updated, notUpdated: {} };
  }

  private hesapNesne(h: SahteHesap): Nesne {
    const used = [...(this.postalar.get(h.id)?.values() ?? [])].reduce((t, p) => t + p.size, 0);
    return {
      id: h.id, "@type": h.tur, name: h.name, domainId: h.domainId, description: h.description, roles: h.roles, permissions: h.permissions,
      quotas: { ...h.quotas }, aliases: Object.fromEntries(h.aliases.map((x, i) => [String(i), x])),
      memberGroupIds: Object.fromEntries([...h.memberGroupIds].map((x) => [x, true])),
      credentials: Object.fromEntries(h.credentials.map((c, i) => [String(i), { ...c, secret: "****" }])),
      createdAt: h.createdAt, emailAddress: this.adres(h), usedDiskQuota: used,
    };
  }

  private hesapQuery(arg: Nesne): Nesne {
    const f = (arg.filter ?? {}) as Nesne;
    let ids = [...this.hesaplar.values()].filter((h) => !f.domainId || h.domainId === f.domainId)
      .filter((h) => !f.memberGroupIds || h.memberGroupIds.has(String(f.memberGroupIds))).map((h) => h.id);
    const pos = Number(arg.position ?? 0), lim = Number(arg.limit ?? 1000);
    const total = ids.length;
    ids = ids.slice(pos, pos + lim);
    return { ids, position: pos, total };
  }

  private hesapGet(arg: Nesne): Nesne {
    const ids = (arg.ids as string[] | null) ?? [...this.hesaplar.keys()];
    return { list: ids.filter((i) => this.hesaplar.has(i)).map((i) => this.hesapNesne(this.hesaplar.get(i)!)), notFound: ids.filter((i) => !this.hesaplar.has(i)) };
  }

  /** aynı alanda ad dolu mu (hesap, takma ad, liste) */
  private dolu(ad: string, alan: string, haric?: string): boolean {
    for (const h of this.hesaplar.values()) {
      if (h.id !== haric && h.name === ad && h.domainId === alan) return true;
      for (const t of h.aliases) if (h.id !== haric && t.name === ad && (t.domainId ?? h.domainId) === alan) return true;
    }
    for (const l of this.listeler.values()) if (l.id !== haric && l.name === ad && l.domainId === alan) return true;
    return false;
  }

  private parolaGuclu(p: unknown): boolean {
    return typeof p === "string" && p.length >= 8 && /[^A-Za-z]/.test(p) && p !== "****";
  }

  private hesapSet(arg: Nesne): Nesne {
    const created: Nesne = {}, notCreated: Nesne = {}, updated: Nesne = {}, notUpdated: Nesne = {}, destroyed: string[] = [], notDestroyed: Nesne = {};
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const ad = String(o.name ?? ""), alan = String(o.domainId ?? "");
      if (!KIMLIK_BICIM.test(ad) || !this.alanlar.has(alan)) { notCreated[cid] = { type: "invalidProperties", properties: ["name"] }; continue; }
      if (this.dolu(ad, alan)) { notCreated[cid] = { type: "primaryKeyViolation", properties: ["email"], description: "An object with this email already exists." }; continue; }
      const kim = Object.values((o.credentials ?? {}) as Record<string, Nesne>);
      if (kim.some((c) => c["@type"] === "Password" && !this.parolaGuclu(c.secret))) { notCreated[cid] = { type: "invalidProperties", properties: ["secret"], description: "Password is too weak" }; continue; }
      const id = this.hesapEkle({
        name: ad, domainId: alan, tur: o["@type"] === "Group" ? "Group" : "User", description: (o.description as string) ?? null,
        roles: (o.roles as Nesne) ?? { "@type": "User" }, permissions: (o.permissions as Nesne) ?? { "@type": "Inherit" },
        quotas: (o.quotas as Record<string, number>) ?? {}, aliases: Object.values((o.aliases ?? {}) as Record<string, Nesne>),
        credentials: kim.map((c) => ({ ...c, credentialId: this.yeniId("c") })),
      });
      created[cid] = { id };
    }
    for (const [id, y] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      const h = this.hesaplar.get(id);
      if (!h) { notUpdated[id] = { type: "notFound" }; continue; }
      let hata: Nesne | null = null;
      for (const [k, v] of Object.entries(y)) {
        const p = k.split("/");
        if (p[0] === "quotas" && p.length === 2) { if (v === null) delete h.quotas[p[1]]; else h.quotas[p[1]] = Number(v); }
        else if (p[0] === "memberGroupIds" && p.length === 2) {
          const g = this.hesaplar.get(p[1]);
          if (!g || g.tur !== "Group") { hata = { type: "invalidForeignKey", properties: ["memberGroupIds"] }; break; }
          if (v === null) h.memberGroupIds.delete(p[1]); else h.memberGroupIds.add(p[1]);
        } else if (p[0] === "credentials" && p.length === 3 && p[2] === "secret") {
          if (!this.parolaGuclu(v)) { hata = { type: "invalidProperties", properties: ["secret"] }; break; }
          const c = h.credentials[Number(p[1])];
          if (!c) { hata = { type: "invalidPatch" }; break; }
          c.secret = v;
        } else if (p[0] === "credentials" && p.length === 2) {
          if (!this.parolaGuclu((v as Nesne).secret)) { hata = { type: "invalidProperties", properties: ["secret"] }; break; }
          h.credentials[Number(p[1])] = { ...(v as Nesne), credentialId: this.yeniId("c") };
        } else if (k === "name") {
          if (!KIMLIK_BICIM.test(String(v))) { hata = { type: "invalidProperties", properties: ["name"] }; break; }
          if (this.dolu(String(v), h.domainId, id)) { hata = { type: "primaryKeyViolation", properties: ["email"] }; break; }
          h.name = String(v);
        } else if (k === "aliases") {
          const yeni = Object.values((v ?? {}) as Record<string, Nesne>);
          const cakisan = yeni.find((t) => String(t.name) !== h.name && this.dolu(String(t.name), String(t.domainId ?? h.domainId), id));
          if (cakisan) { hata = { type: "primaryKeyViolation", properties: ["email"] }; break; }
          h.aliases = yeni;
        } else if (k === "description") h.description = (v as string | null) ?? null;
        else if (k === "permissions") h.permissions = v as Nesne;
        else if (k === "roles") h.roles = v as Nesne;
        else { hata = { type: "invalidProperties", properties: [k] }; break; }
      }
      if (hata) notUpdated[id] = hata; else updated[id] = null;
    }
    for (const id of (arg.destroy ?? []) as string[]) {
      if (!this.hesaplar.has(id)) { notDestroyed[id] = { type: "notFound" }; continue; }
      this.hesaplar.delete(id);
      for (const h of this.hesaplar.values()) h.memberGroupIds.delete(id);
      destroyed.push(id);
    }
    return { created, notCreated, updated, notUpdated, destroyed, notDestroyed };
  }

  private listeSet(arg: Nesne): Nesne {
    const created: Nesne = {}, notCreated: Nesne = {}, updated: Nesne = {}, notUpdated: Nesne = {}, destroyed: string[] = [], notDestroyed: Nesne = {};
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const ad = String(o.name ?? ""), alan = String(o.domainId ?? "");
      if (!KIMLIK_BICIM.test(ad)) { notCreated[cid] = { type: "invalidProperties", properties: ["name"] }; continue; }
      if (this.dolu(ad, alan)) { notCreated[cid] = { type: "primaryKeyViolation", properties: ["email"] }; continue; }
      const id = this.yeniId("l");
      this.listeler.set(id, { id, name: ad, domainId: alan, description: (o.description as string) ?? null, recipients: new Set(Object.keys((o.recipients ?? {}) as Nesne)) });
      created[cid] = { id };
    }
    for (const [id, y] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      const l = this.listeler.get(id);
      if (!l) { notUpdated[id] = { type: "notFound" }; continue; }
      if ("recipients" in y) l.recipients = new Set(Object.keys((y.recipients ?? {}) as Nesne));
      if ("description" in y) l.description = (y.description as string | null) ?? null;
      updated[id] = null;
    }
    for (const id of (arg.destroy ?? []) as string[]) { if (this.listeler.delete(id)) destroyed.push(id); else notDestroyed[id] = { type: "notFound" }; }
    return { created, notCreated, updated, notUpdated, destroyed, notDestroyed };
  }

  private kisitDenetle(o: Nesne): Nesne | null {
    const r = (o.rate ?? {}) as Nesne;
    if (typeof r.period !== "number" || typeof r.count !== "number") return { type: "invalidProperties", properties: ["rate"], description: "period must be a duration in milliseconds" };
    if (typeof o.description !== "string" || !o.description) return { type: "invalidProperties", properties: ["description"] };
    const m = (o.match ?? {}) as Nesne;
    if (typeof m.else !== "string") return { type: "invalidProperties", properties: ["match"] };
    return null;
  }

  private kisitSet(arg: Nesne): Nesne {
    const created: Nesne = {}, notCreated: Nesne = {}, updated: Nesne = {}, notUpdated: Nesne = {}, destroyed: string[] = [];
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const h = this.kisitDenetle(o);
      if (h) { notCreated[cid] = h; continue; }
      const id = this.yeniId("t");
      this.kisitlar.set(id, { enable: true, ...o });
      created[cid] = { id };
    }
    for (const [id, o] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      if (!this.kisitlar.has(id)) { notUpdated[id] = { type: "notFound" }; continue; }
      const h = this.kisitDenetle({ ...this.kisitlar.get(id), ...o });
      if (h) { notUpdated[id] = h; continue; }
      this.kisitlar.set(id, { ...this.kisitlar.get(id), ...o });
      updated[id] = null;
    }
    for (const id of (arg.destroy ?? []) as string[]) if (this.kisitlar.delete(id)) destroyed.push(id);
    return { created, notCreated, updated, notUpdated, destroyed, notDestroyed: {} };
  }

  private kuralSet(hesap: string, arg: Nesne): Nesne {
    const k = this.kurallar.get(hesap) ?? new Map<string, Nesne>();
    this.kurallar.set(hesap, k);
    const created: Nesne = {}, notCreated: Nesne = {}, updated: Nesne = {}, notUpdated: Nesne = {}, destroyed: string[] = [];
    const denetle = (o: Nesne): Nesne | null => {
      const red = ((o.actions ?? {}) as Nesne).redirect as Nesne | undefined;
      if (red && !Object.keys((red.addresses ?? {}) as Nesne).length) return { type: "invalidProperties", description: "redirect addresses cannot be empty" };
      if (!o.name) return { type: "invalidProperties", properties: ["name"] };
      return null;
    };
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const h = denetle(o);
      if (h) { notCreated[cid] = h; continue; }
      const id = this.yeniId("r");
      k.set(id, { ...o });
      created[cid] = { id };
    }
    for (const [id, o] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      if (!k.has(id)) { notUpdated[id] = { type: "notFound" }; continue; }
      const yeni = { ...k.get(id), ...o };
      const h = denetle(yeni);
      if (h) { notUpdated[id] = h; continue; }
      k.set(id, yeni);
      updated[id] = null;
    }
    for (const id of (arg.destroy ?? []) as string[]) if (k.delete(id)) destroyed.push(id);
    return { accountId: hesap, created, notCreated, updated, notUpdated, destroyed, notDestroyed: {} };
  }

  /* ── 61: Email/changes (durum = anlık görüntü sırası) ── */
  private durumlar = new Map<string, Array<Set<string>>>();
  private durumAl(hesap: string): string {
    const l = this.durumlar.get(hesap) ?? [];
    l.push(new Set(this.postalar.get(hesap)?.keys() ?? []));
    this.durumlar.set(hesap, l);
    return String(l.length - 1);
  }
  private postaDegisim(hesap: string, arg: Nesne): Nesne {
    const l = this.durumlar.get(hesap) ?? [];
    const k = String(arg.sinceState ?? "");
    const once = /^\d{1,6}$/.test(k) ? l[Number(k)] : undefined;
    if (!once) throw { type: "cannotCalculateChanges" };
    const simdi = [...(this.postalar.get(hesap)?.keys() ?? [])];
    return { accountId: hesap, oldState: k, newState: this.durumAl(hesap), hasMoreChanges: false,
      created: simdi.filter((x) => !once.has(x)), updated: [], destroyed: [...once].filter((x) => !this.postalar.get(hesap)?.has(x)) };
  }

  /* ── posta ── */
  private kutuGet(hesap: string, arg: Nesne): Nesne {
    const k = this.kutular.get(hesap)!;
    const p = [...(this.postalar.get(hesap)?.values() ?? [])];
    return {
      accountId: hesap,
      list: [...k.values()].map((m) => ({ id: m.id, name: m.name, parentId: m.parentId, role: m.role, sortOrder: 0,
        totalEmails: p.filter((x) => x.mailboxIds[m.id]).length, unreadEmails: p.filter((x) => x.mailboxIds[m.id] && !x.keywords.$seen).length })),
      notFound: [],
    };
  }

  private kutuSet(hesap: string, arg: Nesne): Nesne {
    const k = this.kutular.get(hesap)!;
    const created: Nesne = {}, updated: Nesne = {}, destroyed: string[] = [], notDestroyed: Nesne = {}, notCreatedK: Nesne = {};
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const id = this.yeniId("m");
      /* gerçek sunucu gibi: aynı üst klasörde aynı ad ikinci kez açılmaz; rol (özel amaç) verilebilir */
      if ([...k.values()].some((m) => m.parentId === ((o.parentId as string | null) ?? null) && m.name.toLowerCase() === String(o.name).toLowerCase())) {
        notCreatedK[cid] = { type: "alreadyExists", description: "Mailbox already exists" };
        continue;
      }
      k.set(id, { id, name: String(o.name), role: typeof o.role === "string" ? o.role : null, parentId: (o.parentId as string | null) ?? null });
      created[cid] = { id };
    }
    for (const [id, o] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) { const m = k.get(id); if (m && o.name) { m.name = String(o.name); updated[id] = null; } }
    for (const id of (arg.destroy ?? []) as string[]) {
      if ([...(this.postalar.get(hesap)?.values() ?? [])].some((p) => p.mailboxIds[id])) { notDestroyed[id] = { type: "mailboxHasEmail" }; continue; }
      if (k.delete(id)) destroyed.push(id); else notDestroyed[id] = { type: "notFound" };
    }
    return { accountId: hesap, created, notCreated: notCreatedK, updated, notUpdated: {}, destroyed, notDestroyed };
  }

  private postaQuery(hesap: string, arg: Nesne): Nesne {
    const f = (arg.filter ?? {}) as Nesne;
    const artan = Array.isArray(arg.sort) && (arg.sort[0] as Nesne)?.isAscending === true;
    let l = [...(this.postalar.get(hesap)?.values() ?? [])]
      .filter((p) => !f.inMailbox || p.mailboxIds[String(f.inMailbox)])
      .filter((p) => !Array.isArray(f.inMailboxOtherThan) || !(f.inMailboxOtherThan as string[]).some((m) => p.mailboxIds[m]))
      .filter((p) => !f.hasKeyword || p.keywords[String(f.hasKeyword)])
      .filter((p) => !f.notKeyword || !p.keywords[String(f.notKeyword)])
      .filter((p) => !f.after || p.receivedAt > String(f.after))
      .filter((p) => !f.text || `${p.subject} ${p.preview} ${JSON.stringify(p.from)}`.toLowerCase().includes(String(f.text).toLowerCase()))
      .sort((x, y) => (artan ? 1 : -1) * x.receivedAt.localeCompare(y.receivedAt));
    const total = l.length;
    let pos = Number(arg.position ?? 0);
    if (typeof arg.anchor === "string") {
      const i = l.findIndex((p) => p.id === arg.anchor);
      if (i < 0) throw { type: "anchorNotFound" };
      pos = Math.max(0, i + Number(arg.anchorOffset ?? 0));
    }
    const lim = Number(arg.limit ?? 256);
    l = l.slice(pos, pos + lim);
    return { accountId: hesap, ids: l.map((p) => p.id), position: pos, total };
  }

  private postaGet(hesap: string, arg: Nesne): Nesne {
    const m = this.postalar.get(hesap)!;
    const ids = (arg.ids as string[]) ?? [];
    const props = arg.properties as string[] | undefined;
    const list = ids.filter((i) => m.has(i)).map((i) => {
      const p = m.get(i)!;
      const o: Nesne = {
        id: p.id, threadId: `t${p.id}`, mailboxIds: p.mailboxIds, keywords: p.keywords, from: p.from, to: p.to, cc: p.cc, subject: p.subject,
        receivedAt: p.receivedAt, size: p.size, preview: p.preview, hasAttachment: p.ekler.length > 0, messageId: p.messageId, references: p.references,
        textBody: [{ partId: "t", type: "text/plain" }], htmlBody: p.html ? [{ partId: "h", type: "text/html" }] : [{ partId: "t", type: "text/plain" }],
        attachments: p.ekler, bodyStructure: p.bodyStructure,
        bodyValues: { t: { value: p.metin }, ...(p.html ? { h: { value: p.html } } : {}) },
      };
      return props ? Object.fromEntries(Object.entries(o).filter(([k]) => k === "id" || props.includes(k))) : o;
    });
    return { accountId: hesap, list, notFound: ids.filter((i) => !m.has(i)) };
  }

  private postaSet(hesap: string, arg: Nesne, olusan: Map<string, string>): Nesne {
    const m = this.postalar.get(hesap)!;
    const created: Nesne = {}, updated: Nesne = {}, notUpdated: Nesne = {}, destroyed: string[] = [], notDestroyed: Nesne = {};
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const id = this.yeniId("e");
      const bv = (o.bodyValues ?? {}) as Record<string, { value: string }>;
      /* 53: metin ve HTML bölümleri ayrı (textBody / htmlBody partId); bölüm listesi yoksa bütün değerler metin */
      const parca = (l: unknown) => ((Array.isArray(l) ? l : []) as Nesne[]).map((x) => bv[String(x.partId)]?.value).filter((v): v is string => typeof v === "string");
      const metin = parca(o.textBody).join("\n") || Object.values(bv).map((x) => x.value).join("\n");
      const htmlBolum = parca(o.htmlBody).join("\n") || null;
      const ekler = ((o.attachments ?? []) as Nesne[]).map((e) => ({ ...e, size: e.size ?? this.bloblar.get(String(e.blobId))?.veri.length ?? 0 }));
      m.set(id, {
        id, mailboxIds: (o.mailboxIds ?? {}) as Record<string, true>, keywords: (o.keywords ?? {}) as Record<string, true>,
        from: (o.from ?? []) as Nesne[], to: (o.to ?? []) as Nesne[], cc: (o.cc ?? []) as Nesne[], bcc: (o.bcc ?? []) as Nesne[],
        subject: String(o.subject ?? ""), receivedAt: new Date().toISOString(), size: metin.length + ekler.reduce((t, e) => t + Number(e.size ?? 0), 0),
        preview: metin.slice(0, 100), messageId: [`${id}@sahte`], references: (o.references ?? []) as string[],
        metin, html: htmlBolum, ekler, bodyStructure: null, ham: null,
      });
      created[cid] = { id, blobId: `blob-${id}`, threadId: `t${id}`, size: 1 };
      olusan.set(cid, id);
    }
    for (const [id, y] of Object.entries((arg.update ?? {}) as Record<string, Nesne>)) {
      const p = m.get(id);
      if (!p) { notUpdated[id] = { type: "notFound" }; continue; }
      for (const [k, v] of Object.entries(y)) {
        const s = k.split("/");
        if (s[0] === "keywords" && s.length === 2) { if (v === null) delete p.keywords[s[1]]; else p.keywords[s[1]] = true; }
        else if (k === "mailboxIds") p.mailboxIds = v as Record<string, true>;
        else if (k === "keywords") p.keywords = v as Record<string, true>;
      }
      updated[id] = null;
    }
    for (const id of (arg.destroy ?? []) as string[]) { if (m.delete(id)) destroyed.push(id); else notDestroyed[id] = { type: "notFound" }; }
    return { accountId: hesap, created, notCreated: {}, updated, notUpdated, destroyed, notDestroyed };
  }

  private postaImport(hesap: string, arg: Nesne, olusan: Map<string, string>): Nesne {
    const m = this.postalar.get(hesap)!;
    const created: Nesne = {}, notCreated: Nesne = {};
    for (const [cid, o] of Object.entries((arg.emails ?? {}) as Record<string, Nesne>)) {
      const b = this.bloblar.get(String(o.blobId));
      if (!b) { notCreated[cid] = { type: "blobNotFound" }; continue; }
      const ham = b.veri.toString("utf8");
      const bas = ham.split(/\r?\n\r?\n/)[0];
      const baslik = (ad: string) => new RegExp(`^${ad}:\\s*(.*)$`, "im").exec(bas)?.[1]?.trim() ?? "";
      const id = this.yeniId("e");
      m.set(id, {
        id, mailboxIds: (o.mailboxIds ?? {}) as Record<string, true>, keywords: (o.keywords ?? {}) as Record<string, true>,
        from: [{ email: (/<([^>]+)>/.exec(baslik("From"))?.[1] ?? baslik("From")).toLowerCase() }], to: [{ email: (/<([^>]+)>/.exec(baslik("To"))?.[1] ?? baslik("To")).toLowerCase() }],
        cc: [], bcc: [], subject: baslik("Subject"), receivedAt: new Date().toISOString(), size: b.veri.length, preview: "",
        messageId: [baslik("Message-ID").replace(/^<|>$/g, "")], references: [], metin: ham, html: null, ekler: [], bodyStructure: null, ham: b.veri,
      });
      created[cid] = { id, blobId: o.blobId, threadId: `t${id}`, size: b.veri.length };
      olusan.set(cid, id);
    }
    return { accountId: hesap, created, notCreated };
  }

  private kimlikler(hesap: string): Nesne[] {
    const h = this.hesaplar.get(hesap);
    if (!h) return [];
    return [this.adres(h), ...h.aliases.map((t) => `${String(t.name)}@${this.alanlar.get(String(t.domainId ?? h.domainId))?.name}`)]
      .map((e, i) => ({ id: `i${hesap}-${i}`, name: h.description ?? "", email: e }));
  }

  private gonderimSet(hesap: string, arg: Nesne, olusan: Map<string, string>): Array<[string, Nesne]> {
    const g = this.gonderimler.get(hesap)!;
    const m = this.postalar.get(hesap)!;
    const created: Nesne = {}, notCreated: Nesne = {}, destroyed: string[] = [];
    const basarili = new Map<string, string>();
    for (const [cid, o] of Object.entries((arg.create ?? {}) as Record<string, Nesne>)) {
      const k = this.kimlikler(hesap).find((x) => x.id === o.identityId);
      const eid = String(o.emailId ?? "").startsWith("#") ? olusan.get(String(o.emailId).slice(1)) ?? "" : String(o.emailId ?? "");
      const p = m.get(eid);
      if (!k || !p) { notCreated[cid] = { type: "invalidProperties", properties: ["emailId", "identityId"], description: "emailId and identityId properties are required." }; continue; }
      const zarf = (o.envelope ?? null) as { mailFrom?: { email?: string }; rcptTo?: Array<{ email: string }> } | null;
      if (zarf?.mailFrom?.email && zarf.mailFrom.email.toLowerCase() !== String(k.email).toLowerCase()) {
        notCreated[cid] = { type: "forbiddenFrom", description: "Envelope mailFrom does not match identity email address." }; continue;
      }
      const sahip = this.hesaplar.get(hesap)!;
      if (((sahip.permissions as Nesne).disabledPermissions as Nesne | undefined)?.emailSend) {
        notCreated[cid] = { type: "forbiddenMailFrom", description: "Server rejected MAIL-FROM: 550 not allowed" }; continue;
      }
      const alicilar = zarf?.rcptTo?.map((x) => x.email.toLowerCase()) ?? [...p.to, ...p.cc, ...p.bcc].map((x) => String(x.email).toLowerCase());
      const ds: Nesne = {};
      let kabul = false;
      for (const a of alicilar) {
        if (this.reddet.has(a)) ds[a] = { delivered: "no", smtpReply: "550 5.1.1 Mailbox does not exist", displayed: "unknown" };
        else { ds[a] = { delivered: "queued", smtpReply: "250 2.1.5 Queued", displayed: "unknown" }; kabul = true; }
      }
      const id = this.yeniId("s");
      g.set(id, { id, identityId: o.identityId, emailId: eid, undoStatus: kabul ? "pending" : "final", deliveryStatus: ds, sendAt: new Date().toISOString() });
      if (kabul) {
        this.giden.push({ hesap, mailFrom: String(k.email), rcpt: alicilar.filter((x) => !this.reddet.has(x)), ham: p.ham ? p.ham.toString("utf8") : p.metin, konu: p.subject, html: p.html });
        /* yerel alıcıya teslim (aynı sunucudaki hesap) */
        for (const a of alicilar) {
          const yerel = this.hesapBul(a);
          if (yerel && !this.reddet.has(a)) this.postaEkle(yerel.id, "inbox", { subject: p.subject, from: [{ email: String(k.email) }], to: [{ email: a }], metin: p.metin, html: p.html });
        }
      }
      created[cid] = { id, sendAt: new Date().toISOString(), undoStatus: kabul ? "pending" : "final" };
      basarili.set(cid, eid);
    }
    for (const id of (arg.destroy ?? []) as string[]) if (g.delete(id)) destroyed.push(id);
    const out: Array<[string, Nesne]> = [["EmailSubmission/set", { accountId: hesap, created, notCreated, destroyed, notDestroyed: {} }]];
    const sil = ((arg.onSuccessDestroyEmail ?? []) as string[]).map((r) => (r.startsWith("#") ? basarili.get(r.slice(1)) : r)).filter((x): x is string => Boolean(x));
    if (sil.length) {
      for (const e of sil) m.delete(e);
      out.push(["Email/set", { accountId: hesap, destroyed: sil, notDestroyed: {} }]);
    }
    return out;
  }
}
