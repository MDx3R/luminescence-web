import { describe, expect, it } from "vitest";

import { mapLuminaryAssistant, mapLuminaryPublicAssistant } from "./mappers";

describe("entities/agent mappers", () => {
  it("преобразует AssistantResponse в AgentRecord с переносом prompt -> instruction", () => {
    const agent = mapLuminaryAssistant(
      {
        id: "asst-1",
        name: "Научный редактор",
        description: "Проверяет стиль и терминологию",
        prompt: "Пиши строго и лаконично.",
        type: "personal",
        tags: ["Письмо", "ГОСТ"],
        created_at: "2026-10-20T09:00:00Z",
      },
      ["folder-1"]
    );

    expect(agent.id).toBe("asst-1");
    expect(agent.name).toBe("Научный редактор");
    expect(agent.instruction).toBe("Пиши строго и лаконично.");
    expect(agent.tags).toEqual(["Письмо", "ГОСТ"]);
    expect(agent.scope).toEqual({
      kind: "global",
      linkedFolderIds: ["folder-1"],
    });
    expect(agent.icon.kind).toBe("letter");
    if (agent.icon.kind === "letter") {
      expect(agent.icon.letter).toBe("Н");
    }
  });

  it("преобразует публичного системного ассистента в LibraryAgentItem", () => {
    const item = mapLuminaryPublicAssistant({
      id: "sys-1",
      name: "Методолог",
      description: "Помогает с дизайном исследования",
      type: "system",
      tags: ["Исследование"],
    });

    expect(item.official).toBe(true);
    expect(item.author).toBe("Luminary");
    expect(item.category).toBe("Исследование");
  });
});
