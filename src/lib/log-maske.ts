/* Saf modül: sunucu ucu (lib/sistem.ts) ve sınav (test-sistem.ts) kullanıyor. */

/**
 * İKİNCİ SÜZGEÇ — log satırında anahtar görünmesin.
 *
 * Bot kendi loglarını zaten maskeliyor (lib/logger.ts). Bu süzgeç, maskesiz
 * yazan bir kütüphane ya da beklenmedik bir hata metni için: JWT, Bearer
 * başlığı, kasa anahtarı (kbk1.), sk-/AKIA biçimli anahtarlar ve
 * parola=… çiftleri ekrana gelmeden kapatılıyor.
 */
const MASKELER: Array<[RegExp, string]> = [
  [/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "«jwt»"],
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{12,}/gi, "$1 «gizli»"],
  [/\bkbk1\.[A-Za-z0-9._-]+/g, "kbk1.«gizli»"],
  /* 30l: Supabase'in yeni anahtar biçimi */
  [/\bsb_(secret|publishable)_[A-Za-z0-9_-]{8,}/g, "sb_$1_«gizli»"],
  [/\b(sk|rk|pk)[-_](live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}/g, "«anahtar»"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "«anahtar»"],
  [/((?:pass(?:word)?|parola|sifre|şifre|secret|token|api[_-]?key)["']?\s*[:=]\s*["']?)[^\s"',}&]+/gi, "$1***"],
];

export function satirMaskele(satir: string): string {
  let t = satir;
  for (const [re, yerine] of MASKELER) t = t.replace(re, yerine);
  return t;
}
