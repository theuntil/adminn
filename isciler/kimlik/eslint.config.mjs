// @ts-check
import js from "@eslint/js";
import tseslint from "typescript-eslint";

/* ══════════════════════════════════════════════════════════════
   LINT — POSTA SERVİSİ

   ┌─ HİÇ YAPILANDIRMA YOKTU ⚠️ ────────────────────────────────┐
   │ `npm run lint` komutu da yoktu: bu serviste lint hiç        │
   │ çalışmamış. Panel ve site paketleri yıllardır lint'ten     │
   │ geçiyor; üç servis (bot, posta, mobil) kapsam dışındaydı.  │
   │                                                              │
   │ ⚠ TİP BİLGİLİ KURALLAR AÇILMADI. `projectService` açmak    │
   │   lint'i tsc kadar yavaşlatıyor ve `npm run typecheck`     │
   │   zaten o işi yapıyor. Buradaki kurallar tsc'nin           │
   │   GÖRMEDİKLERİ için: kullanılmayan değişken, boş blok,     │
   │   kaçak `any`, unutulmuş `debugger`.                        │
   └──────────────────────────────────────────────────────────────┘
   ══════════════════════════════════════════════════════════════ */

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "*.config.mjs"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      /*
       * Alt çizgiyle başlayan ad "bilerek kullanılmıyor" demek:
       * yakalanan ama okunmayan hata, imza gereği duran parametre.
       */
      "@typescript-eslint/no-unused-vars": ["warn", {
        argsIgnorePattern: "^_", varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      }],
      "no-debugger": "error",
      "no-console": "off",
    },
  },
);
