import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge должен знать кегли из @theme, иначе примет text-ui-row
 * за цвет и выбросит его рядом с text-on-ink. То же с text-ui-meta.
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
        "body",
        "title",
        "heading",
        "doc-title",
        "ui-title",
        "ui-row",
        "ui-meta",
      ],
      radius: ["card"],
      shadow: ["node", "popover", "dialog"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
