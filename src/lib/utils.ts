import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge должен знать свои размеры шрифта из @theme, иначе примет
 * text-caption за цвет и выбросит его рядом с text-foreground.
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
        "ui-row",
        "ui-meta",
        "doc-title",
        "body",
        "title",
        "heading",
      ],
      radius: ["card"],
      shadow: ["node", "popover", "dialog"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
