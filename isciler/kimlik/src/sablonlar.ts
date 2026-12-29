/**
 * Kuyruğa yazılabilecek sistem postası şablonları (yama 317l · 30v).
 *
 * Kimlik servisi posta ÇİZMEZ ve GÖNDERMEZ: istek kuyruğa yazılır, şablonu bot çizer ve
 * kendi posta sunucumuzdan (Stalwart) gönderir. Bu liste yalnız "bilinen şablon mu" denetimi
 * içindir; botun listesiyle (isciler/haber-bot/src/mail/sablon) aynı tutulur.
 */
export const BILINEN_SABLONLAR: readonly string[] = [
  "verify_email", "password_reset", "login_code", "davet", "welcome",
  "newsletter_confirm", "newsletter_welcome", "newsletter_daily", "article_status", "istatistik_raporu",
];
