/**
 * SİSTEM POSTASI — STALWART (yama 317i · 30s). Zincirin ilk hesabı: doğrulama, şifre, davet,
 * bülten ve rapor postaları Stalwart'taki gönderen hesaptan (ya da onun takma adından) JMAP ile gider.
 *
 *   ham MIME (nodemailer, SMTP yoluyla aynı) → blob yükle → Email/import (Gönderilmiş, okunmuş)
 *   → EmailSubmission (başarınca ileti kutudan silinir) → teslim durumu okunur, gönderim kaydı silinir
 *
 * Parola gerekmez: API anahtarı gönderen hesabına impersonate ile erişir. Stalwart'a ulaşılamazsa,
 * anahtar reddedilirse ya da gönderen hesapta sorun varsa hata "hesap"/"gecici" sayılır ve zincir
 * yedek SMTP'ye geçer; alıcının kalıcı reddi ("alici") geçirmez.
 */
import nodemailer from "nodemailer";
import type { SinamaSonucu } from "../saglayici/tipler.js";
import { GonderimHatasi, guvenliMetin, type Gonderici, type GonderimSonucu, type Ileti } from "./ileti.js";
import { KULLAN_POSTA, StalwartHatasi, StalwartIstemcisi, setHatasi, type SetHatasi } from "../posta/stalwart/jmap.js";
import { StalwartKutu } from "../posta/stalwart/kutu.js";
import { StalwartYonetim } from "../posta/stalwart/yonetim.js";

const HESAP_ONBELLEK_MS = 10 * 60_000;

type Nesne = Record<string, unknown>;

/** SMTP yanıt kodundan hata türü (5xx kalıcı alıcı hatası; 4xx geçici) */
export function teslimHatasi(yanit: string): GonderimHatasi {
  const m = /^\s*([245])\d\d/.exec(yanit);
  const metin = `Alıcı reddedildi: ${guvenliMetin(yanit)}`;
  return m && m[1] === "5" ? new GonderimHatasi(metin, "alici", "RED") : new GonderimHatasi(metin, "gecici", "ERTELEME");
}

/** Stalwart hatasını zincir türüne çevir */
export function zincirHatasi(e: unknown): GonderimHatasi {
  if (e instanceof GonderimHatasi) return e;
  if (e instanceof StalwartHatasi) {
    if (e.kod === "alici") return new GonderimHatasi(e.message, "alici", "RED");
    if (e.kod === "zaman" || e.kod === "sinir" || e.kod === "ulasilamadi" || e.kod === "sunucu") {
      return new GonderimHatasi(e.message, "gecici", e.kod.toUpperCase());
    }
    return new GonderimHatasi(e.message, "hesap", e.kod.toUpperCase());
  }
  return new GonderimHatasi(guvenliMetin(e), "gecici");
}

export class StalwartGonderici implements Gonderici {
  readonly id = "stalwart";
  private hedef: { hesap: string; kimlik: string; gonderilen: string; at: number } | null = null;

  constructor(
    private readonly c: StalwartIstemcisi,
    private readonly yonetim: StalwartYonetim,
    readonly gonderenAdres: string,
    readonly gonderenAd: string | null,
    private readonly simdi: () => number = Date.now,
  ) {}

  /** Gönderen adresin hesabı, kimliği ve Gönderilmiş klasörü (10 dk önbellek) */
  private async coz(signal?: AbortSignal): Promise<{ hesap: string; kimlik: string; gonderilen: string }> {
    if (this.hedef && this.simdi() - this.hedef.at < HESAP_ONBELLEK_MS) return this.hedef;
    const o = await this.c.oturum(false, signal);
    const hesaplar = await this.yonetim.hesaplar(o.hesap);
    const h = hesaplar.find((x) => x.adres === this.gonderenAdres) ?? hesaplar.find((x) => x.takma.includes(this.gonderenAdres));
    if (!h) throw new GonderimHatasi(`Sistem postası göndereni ${this.gonderenAdres} posta sunucusunda yok (Ayarlar › E-posta › Gönderen adresi)`, "hesap", "GONDEREN_YOK");
    if (h.dondurma) throw new GonderimHatasi(`Sistem postası göndereni ${this.gonderenAdres} dondurulmuş`, "hesap", "GONDEREN_DONMUS");
    const kutu = new StalwartKutu(this.c);
    const kim = await kutu.kimlik(h.id, this.gonderenAdres);
    const k = await kutu.klasorler(h.id);
    const gonderilen = k.find((x) => x.rol === "sent")?.id ?? k.find((x) => x.rol === "drafts")?.id ?? k.find((x) => x.rol === "inbox")?.id;
    if (!gonderilen) throw new GonderimHatasi("Gönderen hesabın klasörleri okunamadı", "hesap", "KLASOR_YOK");
    this.hedef = { hesap: h.id, kimlik: kim.id, gonderilen, at: this.simdi() };
    return this.hedef;
  }

  /** Gönderen hesabın Stalwart kimliği (geri dönen postaları okumak için) */
  async hesap(signal?: AbortSignal): Promise<string> {
    return (await this.coz(signal)).hesap;
  }

  async gonder(i: Ileti, signal?: AbortSignal): Promise<GonderimSonucu> {
    try {
      const h = await this.coz(signal);
      const uretici = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "windows" });
      const bilgi = await uretici.sendMail({
        from: { name: i.gonderen.ad ?? "", address: this.gonderenAdres },
        to: i.alici.ad ? { name: i.alici.ad, address: i.alici.adres } : i.alici.adres,
        replyTo: i.yanitAdresi ?? undefined,
        subject: i.konu, text: i.metin, html: i.html || undefined,
        /* 44: satır içi görseller (şerit) `cid` ile — HTML'deki cid: adresleri bunları gösterir */
        attachments: i.ekler?.length || i.gomulu?.length ? [
          ...(i.ekler ?? []).map((e) => ({ filename: e.dosyaAdi, content: e.icerik, contentType: e.tur })),
          ...(i.html ? (i.gomulu ?? []) : []).map((e) => ({ filename: e.dosyaAdi, content: e.icerik, contentType: e.tur, cid: e.cid, contentDisposition: "inline" as const })),
        ] : undefined,
        inReplyTo: i.yanitlanan ?? undefined,
        references: i.yanitlanan ? [i.yanitlanan] : undefined,
        headers: i.basliklar,
      });
      const ham = Buffer.from((bilgi as unknown as { message: Buffer }).message);
      const blob = await this.c.yukle(h.hesap, ham, "message/rfc822", signal);
      const r1 = await this.c.cagir([["Email/import", { accountId: h.hesap, emails: { i: {
        blobId: blob.blobId, mailboxIds: { [h.gonderilen]: true }, keywords: { $seen: true },
      } } }, "i"]], KULLAN_POSTA, signal);
      const yi = StalwartIstemcisi.yanit(r1, "i");
      const iHata = ((yi.notCreated ?? {}) as Record<string, SetHatasi>).i;
      if (iHata) throw setHatasi(iHata, "İleti posta sunucusuna yazılamadı");
      const emailId = String(((yi.created as Nesne | null)?.i as Nesne | undefined)?.id ?? "");
      if (!emailId) throw new StalwartHatasi("Posta sunucusu iletinin kimliğini vermedi", "sunucu");
      const r2 = await this.c.cagir([["EmailSubmission/set", {
        accountId: h.hesap,
        create: { s: { identityId: h.kimlik, emailId, envelope: { mailFrom: { email: this.gonderenAdres }, rcptTo: [{ email: i.alici.adres }] } } },
        onSuccessDestroyEmail: ["#s"],
      }, "s"]], KULLAN_POSTA, signal);
      const ys = StalwartIstemcisi.yanit(r2, "s");
      const sHata = ((ys.notCreated ?? {}) as Record<string, SetHatasi>).s;
      if (sHata) {
        await new StalwartKutu(this.c).sil(h.hesap, [emailId]).catch(() => undefined);
        if (sHata.type === "forbiddenFrom" || sHata.type === "forbiddenMailFrom") this.hedef = null;
        throw setHatasi(sHata, "Gönderilemedi");
      }
      const gid = String(((ys.created as Nesne | null)?.s as Nesne | undefined)?.id ?? "");
      const d = await new StalwartKutu(this.c).gonderimSonucu(h.hesap, gid).catch(() => ({} as Nesne));
      const durum = ((d.deliveryStatus ?? {}) as Record<string, Nesne>)[i.alici.adres]
        ?? Object.values((d.deliveryStatus ?? {}) as Record<string, Nesne>)[0];
      if (durum?.delivered === "no") {
        await new StalwartKutu(this.c).sil(h.hesap, [emailId]).catch(() => undefined);
        throw teslimHatasi(String(durum.smtpReply ?? "550"));
      }
      return { ileti: gid ? `stalwart:${gid}` : null };
    } catch (e) {
      const h = zincirHatasi(e);
      if (h.tur === "hesap") this.hedef = null;
      throw h;
    }
  }

  async sina(signal?: AbortSignal): Promise<SinamaSonucu> {
    try {
      this.hedef = null;
      const h = await this.coz(signal);
      return { ok: true, ileti: `Gönderen hazır: ${this.gonderenAdres}`, ayrinti: { hesap: h.hesap } };
    } catch (e) {
      return { ok: false, ileti: zincirHatasi(e).message };
    }
  }
}
