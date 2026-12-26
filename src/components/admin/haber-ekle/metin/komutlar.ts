"use client";
/**
 * "/" komut menüsü (58): paragrafta "/" yazınca açılır; yazdıkça süzülür (Türkçe harf duyarsız), ok tuşları ve Enter
 * ile seçilir, Esc kapatır. Menünün kendisi React'te (Editor.tsx); bu eklenti yalnız durumu bildirir.
 */
import { Extension, type Editor } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion from "@tiptap/suggestion";
import type { IconSvgElement } from "@hugeicons/react";

export type Komut = {
  kod: string;
  ad: string;
  aciklama: string;
  simge: IconSvgElement;
  /** arama sözcükleri (ad dışında) */
  ara: string;
  calistir: (e: Editor) => void;
};

export type KomutDurumu = {
  ogeler: Komut[];
  konum: DOMRect | null;
  sec: (k: Komut) => void;
};

export const sade = (s: string): string =>
  s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function komutSuz(liste: readonly Komut[], sorgu: string): Komut[] {
  const q = sade(sorgu.trim());
  if (!q) return [...liste];
  return liste.filter((k) => sade(`${k.ad} ${k.ara}`).split(/\s+/).some((s) => s.startsWith(q)) || sade(k.ad).includes(q));
}

/*
 * ⚠ SEÇENEKLER İŞLEV OLMALI: TipTap `configure()` düz nesneleri derin kopyalar; `{ current }` gibi bir başvuru
 *   kopyalanınca menünün güncel durumu eklentiye hiç ulaşmıyordu (Enter menüyü değil yeni paragrafı açıyordu).
 */
export interface KomutSecenek {
  komutlar: () => readonly Komut[];
  durum: (d: KomutDurumu | null) => void;
  tus: () => ((e: KeyboardEvent) => boolean) | null;
}

export const SlashKomut = Extension.create<KomutSecenek>({
  name: "slashKomut",
  /* menü açıkken Enter, oklar ve Esc önce bu eklentiye: varsayılan klavye eşlemleri (yeni paragraf) sonra */
  priority: 1000,
  addOptions() {
    return { komutlar: () => [], durum: () => undefined, tus: () => null };
  },
  addProseMirrorPlugins() {
    const o = this.options;
    return [
      Suggestion<Komut, Komut>({
        editor: this.editor,
        char: "/",
        pluginKey: new PluginKey("slashKomut"),
        allowSpaces: false,
        /* yalnız paragrafta (başlıkta, listede, alıntıda değil) */
        allow: ({ state, range }) => state.doc.resolve(range.from).parent.type.name === "paragraph",
        items: ({ query }) => komutSuz(o.komutlar(), query).slice(0, 12),
        command: ({ editor, range, props }) => {
          editor.chain().focus().deleteRange(range).run();
          props.calistir(editor);
        },
        render: () => {
          const bildir = (p: { items: Komut[]; clientRect?: (() => DOMRect | null) | null; command: (k: Komut) => void }) =>
            o.durum({ ogeler: p.items, konum: p.clientRect?.() ?? null, sec: p.command });
          return {
            onStart: bildir,
            onUpdate: bildir,
            onKeyDown: ({ event }) => {
              if (event.key === "Escape") {
                o.durum(null);
                return true;
              }
              return o.tus()?.(event) ?? false;
            },
            onExit: () => o.durum(null),
          };
        },
      }),
    ];
  },
});
