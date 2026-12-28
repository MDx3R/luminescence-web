import { describe, expect, it } from "vitest";

import {
  mapLuminaryChatSummary,
  mapLuminaryChatThread,
  mapLuminaryMessage,
  parseAssistantMarkdownBlocks,
} from "./mappers";

describe("entities/chat mappers", () => {
  it("разбивает Markdown-ответ на абзацы и fenced code-блоки", () => {
    const blocks = parseAssistantMarkdownBlocks(
      "Первый абзац.\n\n```python\nprint('hi')\n```\n\nВторой абзац."
    );
    expect(blocks).toEqual([
      { type: "paragraph", inlines: [{ type: "text", text: "Первый абзац." }] },
      { type: "code", text: "print('hi')" },
      { type: "paragraph", inlines: [{ type: "text", text: "Второй абзац." }] },
    ]);
  });

  it("маппит сообщения пользователя и ассистента с учётом статуса генерации", () => {
    const userMsg = mapLuminaryMessage({
      id: "m-1",
      chat_id: "c-1",
      role: "user",
      status: "completed",
      content: "Привет",
      tokens: 3,
      created_at: "2026-10-25T10:00:00Z",
      edited_at: "2026-10-25T10:00:00Z",
      attachments: [],
    });
    expect(userMsg.role).toBe("user");
    if (userMsg.role === "user") {
      expect(userMsg.text).toBe("Привет");
    }

    const failedMsg = mapLuminaryMessage(
      {
        id: "m-2",
        chat_id: "c-1",
        role: "assistant",
        status: "failed",
        content: "Timeout",
        tokens: null,
        created_at: "2026-10-25T10:01:00Z",
        edited_at: "2026-10-25T10:01:00Z",
        attachments: [],
      },
      { id: "a-1", name: "Методолог" }
    );
    expect(failedMsg.role).toBe("assistant");
    if (failedMsg.role === "assistant") {
      expect(failedMsg.status).toBe("error");
      expect(failedMsg.head?.name).toBe("Методолог");
      expect(failedMsg.errorText).toBe("Timeout");
    }
  });

  it("сортирует сообщения из DESC-ответа Luminary по возрастанию created_at", () => {
    const thread = mapLuminaryChatThread(
      {
        id: "c-2",
        name: "Порядок сообщений",
        folder_id: null,
        assistant_id: "a-1",
        assistant_name: "Редактор",
        sources: [],
        created_at: "2026-10-25T09:00:00Z",
      },
      [
        {
          id: "m-newest",
          chat_id: "c-2",
          role: "assistant",
          status: "completed",
          content: "Второй (новее)",
          tokens: 10,
          created_at: "2026-10-25T09:05:00Z",
          edited_at: "2026-10-25T09:05:00Z",
          attachments: [],
        },
        {
          id: "m-oldest",
          chat_id: "c-2",
          role: "user",
          status: "completed",
          content: "Первый (старше)",
          tokens: 5,
          created_at: "2026-10-25T09:01:00Z",
          edited_at: "2026-10-25T09:01:00Z",
          attachments: [],
        },
      ]
    );

    expect(thread.messages.map((m) => m.id)).toEqual(["m-oldest", "m-newest"]);
    expect(thread.updatedAt).toBe("2026-10-25T09:05:00Z");
    expect(thread.status).toBe("idle");
  });

  it("собирает ChatThread, фильтруя system-сообщения и сохраняя sourceIds", () => {
    const thread = mapLuminaryChatThread(
      {
        id: "c-1",
        name: "Разбор статьи",
        folder_id: "f-1",
        assistant_id: "a-1",
        assistant_name: "Аналитик",
        sources: [
          {
            id: "s-1",
            title: "RAG.pdf",
            type: "file",
            fetch_status: "embedded",
          },
        ],
        created_at: "2026-10-25T09:00:00Z",
      },
      [
        {
          id: "m-sys",
          chat_id: "c-1",
          role: "system",
          status: "completed",
          content: "System prompt",
          tokens: 10,
          created_at: "2026-10-25T09:00:00Z",
          edited_at: "2026-10-25T09:00:00Z",
          attachments: [],
        },
        {
          id: "m-u1",
          chat_id: "c-1",
          role: "user",
          status: "completed",
          content: "Что нового?",
          tokens: 5,
          created_at: "2026-10-25T09:01:00Z",
          edited_at: "2026-10-25T09:01:00Z",
          attachments: [],
        },
        {
          id: "m-a1",
          chat_id: "c-1",
          role: "assistant",
          status: "streaming",
          content: "Проверяю…",
          tokens: 4,
          created_at: "2026-10-25T09:02:00Z",
          edited_at: "2026-10-25T09:02:00Z",
          attachments: [],
        },
      ]
    );

    expect(thread.messages).toHaveLength(2);
    expect(thread.status).toBe("working");
    expect(thread.sourceIds).toEqual(["s-1"]);
    expect(thread.updatedAt).toBe("2026-10-25T09:02:00Z");

    const summary = mapLuminaryChatSummary(
      { id: "c-1", name: "Разбор статьи", created_at: "2026-10-25T09:00:00Z" },
      "f-1"
    );
    expect(summary.folderId).toBe("f-1");
  });
});
