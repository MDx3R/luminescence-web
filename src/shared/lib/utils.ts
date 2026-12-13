import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge должен знать свои размеры шрифта из @theme, иначе примет
 * text-ui-meta за цвет и выбросит его рядом с text-ink.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "micro",
        "caption",
        "meta",
        "label",
        "ui",
        "ui-title",
        "ui-row",
        "ui-meta",
        "ui-tooltip",
        "ui-xs",
        "body-sm",
        "hero-title",
        "palette-input",
        "doc-title",
        "doc-h2",
        "doc-body",
        "table-title",
        "mono",
        "mono-sm",
        "body",
        "title",
        "heading",
      ],
      radius: ["2xs", "card", "pill", "check"],
      shadow: [
        "hairline",
        "seg",
        "card",
        "pop",
        "dialog",
        "palette",
        "logo",
        "node",
        "popover",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
