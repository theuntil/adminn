"use client";
/**
 * CANLI VERİ KATMANI — prototipin `db` nesnesinin gerçek veriyle beslenen karşılığı.
 *
 * Prototipte kabuk tek bir bellek içi `db` (33 koleksiyon) tutuyor, sayfalar onu
 * prop olarak alıyor ve `api.setDb(anahtar, değer|işlev)` ile değiştiriyordu.
 * Sayfa mantığı (renderVals) bu sözleşmeye göre yazıldığı için korunuyor; yalnız:
 *
 *   OKUMA  — her sayfa açılırken gerektirdiği koleksiyonlar sunucudan (Supabase:
 *            RLS + yetki denetimli RPC'ler) okunup prototipin şekline çevrilir.
 *   YAZMA  — `setDb` önce ekranı günceller (prototipteki gibi anında), sonra
 *            koleksiyonun yazıcısı eski/yeni değeri karşılaştırıp gerçek isteği
 *            yapar. İstek başarısızsa değer geri alınır ve hata bildirimi çıkar.
 *
 * ⚠ Yetki HER ZAMAN sunucuda: buradaki rol yalnız menüyü/düğmeleri belirler.
 * ⚠ Kayıtlar (logs) istemciden yazılmaz: sunucu her işlemi kendisi kaydeder.
 */
import { adresBirlestir } from "@/lib/medya-adres";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Rota } from "../rota";
import { izinVar, type Izinler } from "@/lib/yetki";

export type Db = Record<string, any>;
export type PanelRol = "super" | "author" | "advertiser";

/** Oturumun izni (tam kapsam; `kendiYeter` ile "kendi" de sayılır) — veri katmanı ve kabuk kararları */
export function izin(ben: Pick<Ben, "izinler"> | null | undefined, kod: string, kendiYeter = false): boolean {
  return izinVar(ben?.izinler, kod, kendiYeter);
}

export interface Ben {
  id: string;
  ad: string;
  ilk: string;
  eposta: string;
  /** kabuk kipi (izinlerden: lib/yetki.ts panelKipi) */
  rol: PanelRol;
  /** istemcilere görünen rol sınıfı (profiles.role) */
  dbRol: string;
  renk: string;
  avatar: string | null;
  /** yama 315: oturumun izinleri (benim_yetkilerim) — menü, sayfa ve düğme kararları */
  izinler: Izinler;
  /** yama 315: rolleri (ad ve kod) */
  roller: { kod: string; ad: string }[];
  sahip: boolean;
}

export interface Baglam {
  sb: SupabaseClient;
  ben: Ben;
  rota: Rota;
  cdn: string;
  db: Db;
}

export interface Koleksiyon {
  /** Sunucudan oku (prototipin şekliyle). Yoksa koleksiyon yalnız arayüz içi. */
  oku?: (b: Baglam) => Promise<unknown>;
  /** Eski → yeni değişikliği sunucuya yaz. Hata fırlatırsa değer geri alınır. */
  yaz?: (b: Baglam, once: any, sonra: any) => Promise<void | { yenile?: boolean }>;
  /** Sunucu tutar, istemci yazmaz (ör. kayıtlar): ekranda kalır, istek yok */
  yalnizEkran?: boolean;
}

/** Sunucu hatası → kullanıcıya gösterilecek Türkçe metin (sunucu metni Türkçe ise o) */
export function hataMetni(e: unknown): string {
  const h = e as { message?: string; code?: string } | null;
  const m = (h?.message ?? "").trim();
  if (h?.code === "42501") return "Bu işlem için yetkin yok.";
  if (h?.code === "54000") return m || "Çok fazla istek; biraz sonra yeniden dene.";
  if (/failed to fetch|networkerror|load failed/i.test(m)) return "Sunucuya ulaşılamadı. Bağlantını denetleyip yeniden dene.";
  if (m && /[ğüşıöçĞÜŞİÖÇ]|^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/.test(m) && !/^(permission denied|new row violates|duplicate key)/i.test(m)) return m;
  return "İşlem tamamlanamadı. Yeniden dene.";
}

/** RPC çağrısı: hata fırlatır (yazıcılar ve okuyucular için) */
export async function rpc<T = any>(sb: SupabaseClient, ad: string, arg?: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb.rpc(ad, arg ?? {});
  if (error) throw error;
  return data as T;
}

/** id'ye göre dizi farkı */
export function fark<T extends { id?: unknown }>(once: T[] | null | undefined, sonra: T[] | null | undefined) {
  const a = new Map((once ?? []).map((x) => [String(x.id), x]));
  const b = new Map((sonra ?? []).map((x) => [String(x.id), x]));
  const eklenen: T[] = [];
  const silinen: T[] = [];
  const degisen: Array<{ once: T; sonra: T; alanlar: string[] }> = [];
  for (const [k, v] of b) {
    const o = a.get(k);
    if (!o) eklenen.push(v);
    else if (o !== v) {
      const alanlar = Object.keys({ ...o, ...v }).filter((x) => !esit((o as any)[x], (v as any)[x]));
      if (alanlar.length) degisen.push({ once: o, sonra: v, alanlar });
    }
  }
  for (const [k, v] of a) if (!b.has(k)) silinen.push(v);
  return { eklenen, silinen, degisen };
}

/** Nesne alan farkı (ayar nesneleri) */
export function alanFarki(once: Record<string, unknown> | null | undefined, sonra: Record<string, unknown> | null | undefined): string[] {
  const o = once ?? {};
  const s = sonra ?? {};
  return Object.keys({ ...o, ...s }).filter((k) => !esit((o as any)[k], (s as any)[k]));
}

export function esit(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/* ── Biçimleyiciler (prototipteki gösterim biçimleri) ───────────────── */

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** "12 Mar 2025" */
export function tarihKisa(t: string | Date | null | undefined): string {
  if (!t) return "";
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
}

const saatDk = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** "Bugün 09:42" · "Dün 21:30" · "Yarın 08:00" · "2 gün önce" · "12 Mar 2025" */
export function tarihGoreli(t: string | Date | null | undefined, simdi = new Date()): string {
  if (!t) return "";
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return "";
  const gun = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const fark = Math.round((gun(d) - gun(simdi)) / 86_400_000);
  if (fark === 0) return "Bugün " + saatDk(d);
  if (fark === -1) return "Dün " + saatDk(d);
  if (fark === 1) return "Yarın " + saatDk(d);
  if (fark < -1 && fark >= -6) return `${-fark} gün önce`;
  if (fark > 1 && fark <= 6) return `${fark} gün sonra`;
  return tarihKisa(d);
}

/** "12 dk" · "2 sa" · "Dün" · "3 gün" (yorum zamanı) */
export function zamanKisa(t: string | Date | null | undefined, simdi = Date.now()): string {
  if (!t) return "";
  const ms = simdi - new Date(t).getTime();
  if (!Number.isFinite(ms)) return "";
  const dk = Math.max(0, Math.round(ms / 60_000));
  if (dk < 1) return "Şimdi";
  if (dk < 60) return `${dk} dk`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} sa`;
  const g = Math.round(sa / 24);
  if (g === 1) return "Dün";
  if (g < 7) return `${g} gün`;
  return tarihKisa(t);
}

/** "4 sa önce" · "dün 19:51" · "Şimdi" (cihaz/oturum) */
export function onceMetni(t: string | Date | null | undefined, simdi = Date.now()): string {
  if (!t) return "";
  const d = new Date(t);
  const ms = simdi - d.getTime();
  if (!Number.isFinite(ms)) return "";
  const dk = Math.round(ms / 60_000);
  if (dk < 1) return "Şimdi";
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} sa önce`;
  const dun = new Date(simdi - 86_400_000);
  if (d.toDateString() === dun.toDateString()) return "dün " + saatDk(d);
  const g = Math.round(sa / 24);
  if (g < 7) return `${g} gün önce`;
  return tarihKisa(d);
}

/** 12400 → "12,4B" · 1200000 → "1,2M" (prototipteki kısaltma) */
export function sayiKisa(n: number | null | undefined): string {
  const x = Number(n ?? 0);
  if (x >= 1_000_000) return (x / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + "M";
  if (x >= 1_000) return (x / 1_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + "B";
  return x.toLocaleString("tr-TR");
}

/** Ad → baş harfler ("Ad Soyad" → "AS") */
export function basHarf(ad: string | null | undefined): string {
  const p = String(ad ?? "").trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "?";
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toLocaleUpperCase("tr");
}

/** Prototip paletinden kararlı renk (kimliğe göre). 62: paletin yeşilleri panel renginde (avatar zeminleri temayla gelir) */
const PALET = ["#FFC091", "#A0E1E1", "#FFD7EF", "#FFEB69", "var(--kb-yumusak, #E2F6D5)", "var(--kb-vurgu, #9FE870)"];
export function renkSec(anahtar: string | null | undefined): string {
  let h = 0;
  for (const ch of String(anahtar ?? "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALET[h % PALET.length];
}

/** Medya anahtarı → tam adres (CDN) */
export function medyaAdres(cdn: string, anahtar: string | null | undefined, adres?: string | null): string {
  if (adres) return adres;
  /* 37: CDN kökü bilinmiyorsa göreli (panelin kendi alanına giden, kırık) adres üretilmez */
  return adresBirlestir(cdn, anahtar);
}

/**
 * Panelde kategori rengi: prototipin pastel tonları. Sitedeki (koyu) rengi
 * beyazla karıştırır; renk düzenleme ekranı ham rengi kullanır.
 */
export function acikTon(renk: string | null | undefined, oran = 0.72): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(renk ?? "").trim());
  if (!m) return renk ? String(renk) : "#EDF0EA";
  const n = parseInt(m[1], 16);
  const k = (v: number) => Math.round(v + (255 - v) * oran).toString(16).padStart(2, "0");
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  /* zaten açık renkse dokunma (prototip paleti) */
  if (0.2126 * r + 0.7152 * g + 0.0722 * b > 175) return "#" + m[1].toUpperCase();
  return ("#" + k(r) + k(g) + k(b)).toUpperCase();
}

/** Sitenin kökü (şemasız host): QR kısa bağlantıları ve site önizlemeleri */
/** "Mozilla/5.0 (iPhone; …) … Safari/…" → "Safari · iPhone"; uygulama istemcileri ayrıca adlandırılır */
export function uaOzet(ua: string | null | undefined): string {
  const u = String(ua ?? "");
  if (!u) return "";
  const os = /iPhone|iPad/.test(u) ? "iPhone/iPad" : /Android/.test(u) ? "Android" : /Mac OS X|Macintosh/.test(u) ? "macOS"
    : /Windows/.test(u) ? "Windows" : /Linux/.test(u) ? "Linux" : "";
  const uyg = /okhttp|Expo|KuzeybatiHaber|CFNetwork|Dalvik/i.test(u);
  const t = uyg ? "uygulama" : /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox"
    : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "";
  return [t, os].filter(Boolean).join(" · ") || u.slice(0, 60);
}

export function siteKok(): string {
  try {
    const u = (window as unknown as { __KB_CONFIG?: { siteUrl?: string } }).__KB_CONFIG?.siteUrl;
    return u ? new URL(u).host : "";
  } catch {
    return "";
  }
}
