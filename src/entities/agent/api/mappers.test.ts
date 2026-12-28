import { describe, expect, it } from "vitest";

import { mapApiAgent, mapApiSystemAgent } from "./mappers";

describe("entities/agent mappers", () => {
  it("преобразует полный AgentResponse с icon, model, source_ids и folder_ids", () => {
    const agent = mapApiAgent({
      agent_id: "00000000-0000-4000-8000-000000000102",
      name: "Аналитик источников",
      description: "Разбирает PDF и статьи",
      instruction: "Отвечай со ссылками на источники.",
      icon: { glyph: "book", hue: "teal" },
      model: {
        auto: false,
        model_id: "deepseek/deepseek-v3.2",
        depth: "high",
        history: "window",
        temperature: 0.2,
        top_p: 0.9,
        top_k: 40,
        max_tokens: 8192,
        seed: 42,
        repetition_penalty: 1.05,
      },
      source_ids: ["src-1", "src-2"],
      tags: ["Исследование"],
      scope: "personal",
      folder_ids: ["folder-1"],
      created_at: "2026-10-20T09:00:00Z",
      updated_at: "2026-10-21T10:00:00Z",
    });

    expect(agent.id).toBe("00000000-0000-4000-8000-000000000102");
    expect(agent.instruction).toBe("Отвечай со ссылками на источники.");
    expect(agent.icon).toEqual({ kind: "glyph", glyph: "book", hue: "teal" });
    expect(agent.model.modelId).toBe("deepseek/deepseek-v3.2");
    expect(agent.model.depth).toBe("high");
    expect(agent.model.topK).toBe(40);
    expect(agent.sourceIds).toEqual(["src-1", "src-2"]);
    expect(agent.scope).toEqual({
      kind: "global",
      linkedFolderIds: ["folder-1"],
    });
  });

  it("преобразует системного агента в LibraryAgentItem", () => {
    const item = mapApiSystemAgent({
      agent_id: "00000000-0000-4000-8000-000000000101",
      name: "Универсальный",
      description: "Помощник общего профиля",
      instruction: "Помогай кратко и точно.",
      tags: ["Общие"],
    });

    expect(item.official).toBe(true);
    expect(item.author).toBe("Luminescence");
    expect(item.category).toBe("Общие");
  });
});
