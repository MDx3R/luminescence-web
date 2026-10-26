import { describe, expect, it } from "vitest";

import {
  INLINE_ACTIONS,
  customVariant,
  inlineVariants,
} from "@/features/documents/inline-actions";
import type { InlineEditDemo } from "@/features/documents/model";

const demo: InlineEditDemo = {
  fragment: "Демо-фрагмент.",
  variants: {
    rephrase: ["Первый.", "Второй."],
    shorten: ["Коротко."],
    expand: ["Длиннее."],
    academic: ["Академично."],
    simpler: ["Просто."],
    translate: ["Demo."],
    cite: ["Демо-фрагмент [2]."],
  },
  custom: "По запросу.",
  citeFrom: "из библиотеки",
};

describe("inline actions", () => {
  it("uses prepared answers for the demo fragment", () => {
    expect(inlineVariants(demo, "Демо-фрагмент.", "rephrase", 3)).toEqual([
      "Первый.",
      "Второй.",
    ]);
    expect(customVariant(demo, "Демо-фрагмент.")).toBe("По запросу.");
  });

  it("builds a variant for every action on any other text", () => {
    for (const action of INLINE_ACTIONS) {
      const [variant] = inlineVariants(demo, "Другой текст.", action.id, 2);
      expect(variant).toBeTruthy();
    }
  });

  it("cites the last source of the document", () => {
    expect(inlineVariants(undefined, "Факт.", "cite", 3)).toEqual([
      "Факт [3].",
    ]);
    expect(inlineVariants(undefined, "Факт.", "cite", 0)).toEqual([
      "Факт [1].",
    ]);
  });

  it("shortens long fragments to the first words", () => {
    const long = Array.from({ length: 20 }, (_, i) => `слово${i}`).join(" ");
    const [short] = inlineVariants(undefined, long, "shorten", 0);
    expect(short?.split(" ")).toHaveLength(12);
    expect(short?.endsWith("…")).toBe(true);
  });
});
