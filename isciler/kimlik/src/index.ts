import http from "node:http";
import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";
import { BILINEN_SABLONLAR } from "./sablonlar.js";
import {
  handleSend, handleResetRequest, handleResetVerify, handleResetConfirm,
  handleDeleteUser, handleAdminUpdate,
  handleAutoConfirm, handleCheckEmail, type Sender,
  handleLoginCodeRequest, handleLoginCodeVerify,
} from "./api.js";
import { arayanBul, handleEslestir, handleWebTasima, handleYapilandirma, webBagla } from "./web.js";

/**
 * KUZEYBATI HABER — KİMLİK SERVİSİ
 *
 * Yönetim konteynerinde, yalnız iç ağda (8081) çalışan HTTP API:
 *   • şifre sıfırlama, e-posta koduyla giriş, kayıt sonrası onay, hesap silme
 *   • web sitesinin bağlantı kodu ve ayar paketi (web.ts)
 *   • /api/send: sitenin sistem postası istekleri
 *
 * ┌─ E-POSTA: TEK SAĞLAYICI (yama 281 · 317l · 30v) ──────────────┐
 * │ Bu servis posta ÇİZMEZ ve GÖNDERMEZ; SMTP, IMAP ya da posta     │
 * │ parolası görmez. Her posta isteği kuyruğa (mail_queue) yazılır; │
 * │ bottaki e-posta işçisi şablonu çizer ve yalnız kendi posta      │
 * │ sunucumuzdan (Stalwart) gönderir. Rapor ve bülten sırasını da   │
 * │ bot kurar. Eski kuyruk işçisi, IMAP eşitlemesi ve ortamdaki     │
 * │ SMTP_* yolu kaldırıldı.                                         │
 * └──────────────────────────────────────────────────────────────┘
 *
 * GÜVENLİK
 *   • /health yalnız "ayakta mıyım" der; ayrıntı yok.
 *   • /status yalnız panelin iç sırrıyla (ya da eski API anahtarıyla).
 *   • Alıcı adresi loga maskelenerek yazılır.
 */

const sb = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
webBagla(sb);

let lastError: string | null = null;
let kuyrugaYazilan = 0;

function log(...args: unknown[]) {
  console.log(new Date().toISOString(), ...args);
}

/*
 * ┌─ E-POSTA ADRESLERİ LOGA DÜZ METİN YAZILIYORDU ⚠️ ──────────┐
 * │ Adres tamamen gizlenmiyor: hangi kullanıcı olduğunu        │
 * │ ayırt etmek sorun gidermek için gerekli. Yerel kısmın ilk  │
 * │ iki harfi ve alan adı kalıyor.                              │
 * └──────────────────────────────────────────────────────────────┘
 */
function maskeAdres(adres: string | null | undefined): string {
  const a = (adres ?? "").trim();
  if (!a) return "(bos)";
  const at = a.lastIndexOf("@");
  if (at < 1) return "(gecersiz)";
  const yerel = a.slice(0, at);
  const alan = a.slice(at + 1);
  const bas = yerel.slice(0, 2);
  return `${bas}${yerel.length > 2 ? "***" : ""}@${alan}`;
}

/**
 * Panelde posta açık mı (Ayarlar › E-posta). 30 saniye önbellek: her şifre isteğinde
 * veritabanına gidilmez. Okunamazsa son bilinen değer (ilk açılışta "açık": kuyruk
 * kapalıysa zaten iş almaz, istek boşa gitmez).
 */
let acik = { deger: true, at: 0 };
async function postaAcik(): Promise<boolean> {
  if (Date.now() - acik.at < 30_000) return acik.deger;
  try {
    const { data, error } = await sb.rpc("kb_mail_calisma_ayari");
    if (!error && data && typeof data === "object") {
      acik = { deger: (data as { is_enabled?: unknown }).is_enabled === true, at: Date.now() };
    } else if (error) {
      lastError = `kb_mail_calisma_ayari: ${error.message}`;
    }
  } catch (err) {
    lastError = err instanceof Error ? err.message : String(err);
  }
  return acik.deger;
}

/**
 * Gönderim hatalarını LOGA yaz. API yolunda hata yalnızca yanıtta dönüyordu; servis
 * loglarında hiçbir iz kalmıyordu.
 */
function logSendError(err: unknown, to: string, template: string) {
  const msg = err instanceof Error ? err.message : String(err);
  lastError = msg;
  log("KUYRUK HATASI →", maskeAdres(to), "|", template, "|", msg);
}

/** API uçlarının posta arayüzü: yalnız kuyruğa yazar */
const sender: Sender = {
  enabled: postaAcik,
  onError: logSendError,
  async kuyrukla({ template, to, toName, payload, locale }) {
    /* ⚠ ADLANDIRILMIŞ PARAMETRE: mail_enqueue sırası (şablon, alıcı, yük, kullanıcı, dil, ad) */
    const { data, error } = await sb.rpc("mail_enqueue", {
      p_template: template, p_to: to, p_payload: payload,
      p_user_id: null, p_locale: locale, p_to_name: toName,
    });
    if (error) throw new Error(error.message);
    if (data) {
      kuyrugaYazilan += 1;
      log("kuyruğa alındı:", template, "→", maskeAdres(to));
    }
    return Boolean(data);
  },
};

/**
 * Uç çağrılarını SARAN kalkan: her çağrı yakalanır; istek 500 alır, sebep loga düşer,
 * servis AYAKTA kalır (yakalanmayan söz reddi Node 18+'da süreci sonlandırıyordu).
 */
function kalkan(res: http.ServerResponse, yol: string, p: Promise<unknown>): void {
  p.catch((err) => {
    const m = err instanceof Error ? err.message : String(err);
    lastError = `${yol}: ${m}`;
    log("uç hatası:", yol, "|", m);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ error: "internal_error" }));
    } else if (!res.writableEnded) {
      res.end();
    }
  });
}

const server = http.createServer((req, res) => {
  const path = (req.url ?? "/").split("?")[0];

  /** Sağlık ucu — kimlik gerektirmez ama BİLGİ SIZDIRMAZ */
  if (path === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", worker: env.workerName }));
    return;
  }

  /** Ayrıntılı durum — yalnızca panel (iç sır) ya da eski API anahtarıyla görülür */
  if (path === "/status") {
    kalkan(res, "/status", (async () => {
      const a = await arayanBul(req.headers["x-api-key"], req.socket.remoteAddress ?? "", null, req.socket.remoteAddress ?? "").catch(() => null);
      if (!a || a.tur === "web") {
        // 401 yerine 404: ucun varlığı bile sızdırılmaz
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        status: "ok",
        worker: env.workerName,
        queued: kuyrugaYazilan,
        lastError,
        templates: BILINEN_SABLONLAR,
      }));
    })());
    return;
  }

  /* 30m · YAMA 311: web sitesi bağlantısı ve ayar paketi (web.ts) */
  if (path === "/web/v1/eslestir") {
    kalkan(res, path, handleEslestir(req, res));
    return;
  }
  if (path === "/web/v1/yapilandirma") {
    kalkan(res, path, handleYapilandirma(req, res));
    return;
  }
  if (path === "/web/v1/tasima") {
    kalkan(res, path, handleWebTasima(req, res));
    return;
  }

  if (path === "/api/send") {
    kalkan(res, "/api/send", handleSend(req, res, sender));
    return;
  }
  if (path === "/api/password-reset/request") {
    kalkan(res, "/api/password-reset/request", handleResetRequest(req, res, sb, sender));
    return;
  }
  if (path === "/api/auth/autoconfirm") {
    kalkan(res, "/api/auth/autoconfirm", handleAutoConfirm(req, res, sb));
    return;
  }
  if (path === "/api/password-reset/check-email") {
    kalkan(res, "/api/password-reset/check-email", handleCheckEmail(req, res, sb));
    return;
  }
  if (path === "/api/password-reset/verify") {
    kalkan(res, "/api/password-reset/verify", handleResetVerify(req, res, sb));
    return;
  }
  if (path === "/api/password-reset/confirm") {
    kalkan(res, "/api/password-reset/confirm", handleResetConfirm(req, res, sb));
    return;
  }
  /* yama 295: e-posta koduyla giriş */
  if (path === "/api/auth/login-code/request") {
    kalkan(res, "/api/auth/login-code/request", handleLoginCodeRequest(req, res, sb, sender));
    return;
  }
  if (path === "/api/auth/login-code/verify") {
    kalkan(res, "/api/auth/login-code/verify", handleLoginCodeVerify(req, res, sb));
    return;
  }
  if (path === "/api/auth/delete-user") {
    kalkan(res, "/api/auth/delete-user", handleDeleteUser(req, res, sb));
    return;
  }
  if (path === "/api/auth/admin-update") {
    kalkan(res, "/api/auth/admin-update", handleAdminUpdate(req, res, sb));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

function main() {
  /* ortamda eski SMTP_* kaldıysa bir kez söyle: kullanılmıyorlar (tek sağlayıcı) */
  if (process.env.SMTP_HOST || process.env.SMTP_USER || process.env.SMTP_PASS) {
    log("UYARI: ortamda SMTP_* değişkenleri var ama KULLANILMIYOR — postalar kuyruktan, kendi posta sunucumuzdan gider. Dokploy ortamından silin.");
  }
  server.listen(env.port, () => {
    log(`sağlık ucu  :${env.port}/health`);
    log(env.apiKey || env.icSirri
      ? `HTTP API   :${env.port} (panel iç sırrı${env.apiKey ? " + eski MAIL_API_KEY" : ""}; web siteleri bağlantı koduyla)`
      : "HTTP API   kapalı — iç sır yok");
    log(env.kopruUrl && env.kopruSirri ? "web sitesi ayar paketi: hazır (iç köprü)" : "web sitesi ayar paketi: KAPALI (iç köprü sırrı yok)");
    log("posta: istekler kuyruğa yazılır; gönderimi bot yapar (kendi posta sunucumuz)");
  });
}

/*
 * SON SAVUNMA: yakalanmamış hata servisi DÜŞÜRMESİN. Hata LOGA yazılır, süreç ayakta kalır
 * (Docker'ın yeniden başlatması uçları dakikalarca kapatırdı).
 */
process.on("unhandledRejection", (sebep) => {
  const m = sebep instanceof Error ? (sebep.stack ?? sebep.message) : String(sebep);
  lastError = `unhandledRejection: ${m}`;
  log("⚠ yakalanmamış söz reddi:", m);
});
process.on("uncaughtException", (err) => {
  lastError = `uncaughtException: ${err.message}`;
  log("⚠ yakalanmamış hata:", err.stack ?? err.message);
});

/** Dokploy konteyneri durdururken açık istekleri bitirmeye çalış */
for (const sig of ["SIGTERM", "SIGINT"] as const) {
  process.on(sig, () => {
    log(`${sig} alındı, kapanıyor…`);
    server.close();
    setTimeout(() => process.exit(0), 2000);
  });
}

main();
