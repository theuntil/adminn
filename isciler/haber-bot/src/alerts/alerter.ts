import { env } from "../config/env.js";
import { log } from "../lib/logger.js";
import { fingerprint } from "../lib/text.js";
import type { Db, AlertSeverity } from "../db/client.js";

/**
 * 36: uyarının kapsamı. "saglayici": tek bir kaynağın hatası — veritabanı zaten merkezi "Servis hatası"
 * bildirimini üretiyor (tg_bildirim_saglayici), burada ikinci kez gönderilmez.
 */
export type UyariKapsami = "bot" | "depo" | "saglayici";

export interface AlertInput {
  severity: AlertSeverity;
  kapsam?: UyariKapsami;
  /** art arda başarısız deneme (bildirim metni için) */
  ardisik?: number;
  /** Aynı hatayı gruplamak için sabit anahtar */
  key: string;
  title: string;
  /** Gövdede tablo olarak gösterilir */
  details?: Record<string, unknown>;
  error?: unknown;
}

function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const COLORS: Record<AlertSeverity, string> = {
  info: "#2563eb", warning: "#d97706", critical: "#dc2626",
};

const LABELS: Record<AlertSeverity, string> = {
  info: "BİLGİ", warning: "UYARI", critical: "KRİTİK",
};

function renderHtml(a: AlertInput, suppressed: number): string {
  const rows = Object.entries(a.details ?? {})
    .map(([k, v]) => `<tr>
        <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;white-space:nowrap">${esc(k)}</td>
        <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;font-family:ui-monospace,monospace;font-size:13px">${esc(v)}</td>
      </tr>`)
    .join("");

  const errBlock = a.error
    ? `<pre style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;padding:12px;
         font-size:12px;overflow-x:auto;white-space:pre-wrap;color:#374151">${
         esc(a.error instanceof Error ? `${a.error.message}\n${a.error.stack ?? ""}` : a.error)
           .slice(0, 3000)}</pre>`
    : "";

  const supNote = suppressed > 0
    ? `<p style="color:#6b7280;font-size:13px;margin:12px 0 0">
         Bu hata sessizlik penceresinde ${suppressed} kez daha tekrarlandı.</p>`
    : "";

  return `<!doctype html><html lang="tr"><body style="margin:0;padding:24px;
    background:#f3f4f6;font-family:-apple-system,Segoe UI,Roboto,sans-serif">
    <div style="max-width:640px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;
      box-shadow:0 1px 3px rgba(0,0,0,.1)">
      <div style="background:${COLORS[a.severity]};color:#fff;padding:16px 20px">
        <div style="font-size:12px;letter-spacing:.08em;opacity:.9">${LABELS[a.severity]}</div>
        <div style="font-size:18px;font-weight:600;margin-top:2px">${esc(a.title)}</div>
      </div>
      <div style="padding:20px">
        <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
        ${errBlock}
        ${supNote}
        <p style="color:#9ca3af;font-size:12px;margin:20px 0 0;
          border-top:1px solid #e5e7eb;padding-top:12px">
          ${esc(env.instanceId)} · ${new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}
        </p>
      </div>
    </div></body></html>`;
}

function renderText(a: AlertInput): string {
  const lines = [`[${LABELS[a.severity]}] ${a.title}`, ""];
  for (const [k, v] of Object.entries(a.details ?? {})) lines.push(`${k}: ${v}`);
  if (a.error) {
    lines.push("", a.error instanceof Error ? a.error.message : String(a.error));
  }
  lines.push("", `${env.instanceId} · ${new Date().toISOString()}`);
  return lines.join("\n");
}

/**
 * Mail bildirimi.
 *
 * TASARIM: Bastırma mantığı BURADA DEĞİL, DB'de (bot_should_alert).
 * Sebep: birden fazla container çalışırsa bellekteki cooldown
 * her container'da ayrı olur ve 3 kat mail gider. DB tek kaynak.
 *
 * Koruma katmanları (hepsi DB'de):
 *   1. alerts_enabled kapalı mı
 *   2. ardışık hata eşiği doldu mu
 *   3. günlük tavan aşıldı mı  ← posta sunucusunun gönderim sınırını korur
 *   4. aynı hata için cooldown içinde mi
 *
 * TEK POSTA AKIŞI (30u): uyarılar YALNIZ posta kuyruğuna yazılır; e-posta işçisi kendi posta
 * sunucumuzla gönderir (tek sağlayıcı). Ortamdaki SMTP_* değişkenleri kullanılmaz.
 */
export class Alerter {
  constructor(private db: Db) {}

  /** Açılış: ortamda eski SMTP_* değişkenleri kaldıysa bir kez söyle (kullanılmıyorlar) */
  async verify(): Promise<boolean> {
    if (process.env.SMTP_HOST || process.env.SMTP_USER || process.env.SMTP_PASS) {
      log.warn("Ortamda SMTP_* değişkenleri var ama KULLANILMIYOR: uyarılar posta kuyruğundan, panelin posta sunucusuyla gider. Dokploy ortamından silin.");
    }
    log.info("Uyarılar posta kuyruğuna yazılıyor (panelin posta sunucusuyla gider)");
    return true;
  }

  /**
   * Bildirim gönder. DB izin vermezse sessizce çıkar.
   * Bu fonksiyon ASLA throw etmez — bildirim hatası botu durduramaz.
   */
  async send(a: AlertInput): Promise<boolean> {
    try {
      const kapsam = a.kapsam ?? "bot";
      /* düzelme bildirimi ve tek kaynağın hatası merkezi kutuya ayrıca yazılmaz */
      if (a.severity === "info" || kapsam === "saglayici") return false;
      const fp = fingerprint("alert", a.key);
      const decision = await this.db.shouldAlert(fp, a.severity);

      if (!decision.should_send) {
        log.debug("Bildirim bastırıldı", { key: a.key, reason: decision.reason });
        return false;
      }

      const subject = `[${LABELS[a.severity]}] ${a.title}`;
      const text = renderText(a);
      /* 36: merkezi bildirim (ayar yönetenler; kanal kişinin tercihi) */
      const alici = await this.db.botUyariBildir(a.title, a.severity, kapsam, a.ardisik ?? null);
      if (alici !== null) {
        await this.db.recordAlert({
          fingerprint: fp, subject, body: text, severity: a.severity, to: "bildirim", delivered: alici > 0,
          smtpError: alici > 0 ? null : "bildirim alacak ekip üyesi yok",
          meta: { suppressed: decision.suppressed, alici, kapsam },
        });
        log.info("Uyarı bildirim kutusuna yazıldı", { key: a.key, severity: a.severity, alici });
        return alici > 0;
      }

      /* eski veritabanı (merkezi uç yok): eski e-posta yolu */
      const to = decision.to_email;
      if (!to) {
        log.warn("Bildirim alıcısı tanımsız (bot_settings.alert_email boş)");
        return false;
      }
      const html = renderHtml(a, decision.suppressed);
      const kuyruk = await this.db.uyariPostasiKuyrukla(to, subject, html);
      await this.db.recordAlert({
        fingerprint: fp, subject, body: text, severity: a.severity,
        to, delivered: Boolean(kuyruk),
        smtpError: kuyruk ? null : "posta kuyruğa yazılamadı (posta kapalı ya da hata)",
        meta: { suppressed: decision.suppressed, ...(kuyruk ? { kuyruk } : {}) },
      });
      if (kuyruk) log.info("Bildirim posta kuyruğuna yazıldı", { key: a.key, severity: a.severity, to });
      return Boolean(kuyruk);
    } catch (err) {
      // Bildirim katmanı hiçbir koşulda botu çökertmez
      log.error("Alerter beklenmeyen hata", { err });
      return false;
    }
  }

  /** Sık kullanılan kısayollar */
  async critical(key: string, title: string, details?: Record<string, unknown>, error?: unknown, kapsam?: UyariKapsami, ardisik?: number) {
    return this.send({ severity: "critical", key, title, details, error, kapsam, ardisik });
  }
  async warning(key: string, title: string, details?: Record<string, unknown>, error?: unknown, kapsam?: UyariKapsami, ardisik?: number) {
    return this.send({ severity: "warning", key, title, details, error, kapsam, ardisik });
  }
  async info(key: string, title: string, details?: Record<string, unknown>) {
    return this.send({ severity: "info", key, title, details });
  }

  /**
   * Watchdog'un kuyruğa attığı uyarıları gerçekten gönder.
   *
   * Watchdog pg_cron ile Supabase içinde çalışıyor ve postayı
   * kendisi gönderemiyor. Bot ayağa kalktığında bekleyenleri posta kuyruğuna yazıyor.
   * Bastırma mantığı atlanır — bunlar zaten DB'de eşiği geçmiş.
   */
  async flushPending(): Promise<number> {
    try {
      const pending = await this.db.undeliveredAlerts(10);
      if (pending.length === 0) return 0;

      let sent = 0;
      for (const a of pending) {
        /* 36: nöbetçinin uyarısı da merkezi bildirime */
        const alici = await this.db.botUyariBildir(a.subject.replace(/^\[[^\]]+\]\s*/, ""), a.severity, "bot", null);
        if (alici !== null) {
          await this.db.markAlertDelivered(a.id, alici > 0, alici > 0 ? undefined : "bildirim alacak ekip üyesi yok");
          if (alici > 0) sent++;
          continue;
        }
        if (!a.sent_to) continue;
        const html = renderHtml({
          severity: a.severity, key: a.fingerprint,
          title: a.subject.replace(/^\[[^\]]+\]\s*/, ""),
          details: { "Kaynak": "Watchdog (bot dışı kontrol)" },
        }, 0) + `<pre style="font-size:12px;color:#374151;padding:0 20px">${esc(a.body ?? "")}</pre>`;
        const kuyruk = await this.db.uyariPostasiKuyrukla(a.sent_to, a.subject, html);
        await this.db.markAlertDelivered(a.id, Boolean(kuyruk), kuyruk ? undefined : "posta kuyruğa yazılamadı");
        if (kuyruk) sent++;
      }
      if (sent > 0) log.info("Bekleyen uyarılar gönderildi", { count: sent });
      return sent;
    } catch (err) {
      log.warn("Bekleyen uyarı gönderimi başarısız", { err });
      return 0;
    }
  }

  async close(): Promise<void> {
    /* bağlantı yok (kuyruk veritabanında) */
  }
}
