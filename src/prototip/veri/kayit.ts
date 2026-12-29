"use client";
/**
 * Yükleyici ve yazıcı kaydı.
 *
 * YÜKLEYİCİ: bir sayfanın ihtiyacı olan koleksiyonları sunucudan okur;
 *   `ata` olduğu gibi yazılır, `birlestir` kimliğe göre var olanla birleşir
 *   (ör. yorum listesi yorum yazan okurları `users`a ekler; sayfa mantığı
 *   `db.users.find(...)` ile bulur).
 * YAZICI: koleksiyon başına; `setDb` sonrası eski/yeni farkını sunucuya yazar.
 */
import type { Baglam, Db, Koleksiyon } from "./canli";

export interface YukSonuc {
  ata?: Partial<Db>;
  birlestir?: Partial<Db>;
}

export interface Yukleyici {
  /** Aynı bağlamda bu süre içinde yeniden okunmaz (ms). Varsayılan 20 sn. */
  taze?: number;
  /** Önbellek anahtarı (ör. ayrıntı sayfasında kimlik) */
  anahtar?: (b: Baglam) => string;
  oku: (b: Baglam) => Promise<YukSonuc>;
}

export const YUKLEYICILER: Record<string, Yukleyici> = {};
export const KOLEKSIYONLAR: Record<string, Koleksiyon> = {};

/** sayfa → yükleyiciler (her sayfada "ortak" da çalışır) */
export const SAYFA: Record<string, string[]> = {};

export function yukleyiciEkle(ad: string, y: Yukleyici): void {
  YUKLEYICILER[ad] = y;
}

export function koleksiyonEkle(ad: string, k: Koleksiyon): void {
  KOLEKSIYONLAR[ad] = k;
}

export function sayfaEkle(sayfalar: string[], yukleyiciler: string[]): void {
  for (const s of sayfalar) SAYFA[s] = [...new Set([...(SAYFA[s] ?? []), ...yukleyiciler])];
}

/** Kimliğe göre birleştir (yeni kayıtlar öne değil; var olanın yerine) */
export function birlestirDizi<T extends { id?: unknown }>(var_: T[] | undefined, yeni: T[]): T[] {
  const liste = [...(var_ ?? [])];
  const yer = new Map(liste.map((x, i) => [String(x.id), i]));
  for (const x of yeni) {
    const i = yer.get(String(x.id));
    if (i === undefined) {
      yer.set(String(x.id), liste.length);
      liste.push(x);
    } else liste[i] = { ...liste[i], ...x };
  }
  return liste;
}
