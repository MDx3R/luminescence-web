import { describe, expect, it } from "vitest";

import {
  mapApiChatMessage,
  mapApiChatSummary,
  mapApiChatThread,
  parseAssistantMarkdownBlocks,
} from "./mappers";

describe("entities/chat mappers", () => {
  it("разбивает Markdown-ответ на абзацы с inline-цитатами [n] и fenced code-блоки", () => {
    const blocks = parseAssistantMarkdownBlocks(
      "Вывод подтверждён [1] и уточнён [2].\n\n```python\nprint('hi')\n```",
      new Set([1, 2])
    );
    expect(blocks).toEqual([
      {
        type: "paragraph",
        inlines: [
          { type: "text", text: "Вывод подтверждён " },
          { type: "citation", index: 1 },
          { type: "text", text: " и уточнён " },
          { type: "citation", index: 2 },
          { type: "text", text: "." },
        ],
      },
      { type: "code", text: "print('hi')" },
    ]);
  });

  it("маппит ChatMessageResponse с RAG-цитатами, трассой шагов и generation_info", () => {
    const assistantMsg = mapApiChatMessage(
      {
        message_id: "m-2",
        chat_id: "c-1",
        sequence: 2,
        role: "assistant",
        status: "completed",
        text: "Факт из источника [1].",
        citations: [
          {
            index: 1,
            source_id: "s-1",
            source_name: "Обзор.pdf",
            heading: "Раздел 2",
            where_label: "с. 12",
            quote_excerpt: "Ключевая цитата",
          },
        ],
        trace: {
          steps: [
            {
              step_type: "retrieval",
              label: "Поиск по источникам",
              detail: "Найдено фрагментов: 3",
              status: "done",
            },
          ],
        },
        generation_info: {
          model_id: "deepseek/deepseek-v4.1-flash",
          duration_ms: 1000,
        },
        created_at: "2026-10-25T10:01:00Z",
      },
      { id: "a-1", name: "Аналитик" }
    );

    expect(assistantMsg.role).toBe("assistant");
    if (assistantMsg.role === "assistant") {
      expect(assistantMsg.status).toBe("ready");
      expect(assistantMsg.citations?.[0]?.sourceId).toBe("s-1");
      expect(assistantMsg.citations?.[0]?.tone).toBe("pdf");
      expect(assistantMsg.trace?.steps).toHaveLength(1);
      expect(assistantMsg.trace?.steps[0]?.tone).toBe("book");
      expect(assistantMsg.generationInfo?.headline).toBe(
        "deepseek/deepseek-v4.1-flash · 1.0 с"
      );
    }
  });

  it("сортирует сообщения по sequence и сохраняет source_ids и model_override", () => {
    const thread = mapApiChatThread(
      {
        chat_id: "c-1",
        title: "Разбор статьи",
        folder_id: "f-1",
        agent_id: "a-1",
        model_override: "deepseek/deepseek-v3.2",
        source_ids: ["s-1"],
        created_at: "2026-10-25T09:00:00Z",
      },
      [
        {
          message_id: "m-2",
          chat_id: "c-1",
          sequence: 2,
          role: "assistant",
          status: "streaming",
          text: "Проверяю…",
          created_at: "2026-10-25T09:02:00Z",
        },
        {
          message_id: "m-1",
          chat_id: "c-1",
          sequence: 1,
          role: "user",
          status: "completed",
          text: "Что нового?",
          created_at: "2026-10-25T09:01:00Z",
        },
      ]
    );

    expect(thread.messages.map((m) => m.id)).toEqual(["m-1", "m-2"]);
    expect(thread.modelOverride).toBe("deepseek/deepseek-v3.2");
    expect(thread.sourceIds).toEqual(["s-1"]);
    expect(thread.status).toBe("working");

    const summary = mapApiChatSummary({
      chat_id: "c-1",
      title: "Разбор статьи",
      folder_id: "f-1",
      message_count: 2,
      created_at: "2026-10-25T09:00:00Z",
      updated_at: "2026-10-25T09:02:00Z",
    });
    expect(summary.folderId).toBe("f-1");
    expect(summary.messageCount).toBe(2);
  });
});
