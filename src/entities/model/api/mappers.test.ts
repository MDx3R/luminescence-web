import { describe, expect, it } from "vitest";

import { mapApiModelCatalogEntry } from "./mappers";

describe("entities/model mappers", () => {
  it("преобразует DTO модели из GET /api/v1/models в ModelCatalogEntry", () => {
    const entry = mapApiModelCatalogEntry({
      id: "deepseek/deepseek-v4.1-flash",
      name: "DeepSeek V4.1 Flash",
      short_name: "DeepSeek V4.1",
      provider: "deepseek",
      provider_label: "DeepSeek",
      provider_letter: "D",
      provider_tone: "info",
      context_window: "128K",
      speed_label: "быстрая",
      cost_tier: "$",
      quick_sub: "DeepSeek · 128K · быстрая · $",
      catalog_sub: "128K · быстрая · $",
      tag: { label: "Быстрая", tone: "fast" },
      recent: true,
      quick_menu: true,
    });

    expect(entry.id).toBe("deepseek/deepseek-v4.1-flash");
    expect(entry.shortName).toBe("DeepSeek V4.1");
    expect(entry.provider).toBe("deepseek");
    expect(entry.providerTone).toBe("info");
    expect(entry.costTier).toBe("$");
    expect(entry.tag).toEqual({ label: "Быстрая", tone: "fast" });
    expect(entry.quickMenu).toBe(true);
  });
});
