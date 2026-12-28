import { describe, expect, it } from "vitest";

import {
  extractMarkdownTitle,
  mapLuminaryFolderToDocument,
  mapLuminaryFolderToDocumentSummary,
  markdownToTipTap,
} from "./mappers";

describe("entities/document mappers", () => {
  it("извлекает H1 из Markdown или возвращает имя папки", () => {
    expect(extractMarkdownTitle("# Заголовок\n\nАбзац", "Папка")).toBe(
      "Заголовок"
    );
    expect(extractMarkdownTitle("Просто текст без H1", "Папка")).toBe("Папка");
  });

  it("разбирает Markdown-блоки в базовое дерево TipTap", () => {
    const doc = markdownToTipTap("# Глава 1\n\nПервый абзац.\n\n## Раздел 1.1");
    expect(doc.type).toBe("doc");
    expect(doc.content).toHaveLength(3);
    expect(doc.content[0]?.type).toBe("heading");
    expect(doc.content[1]?.type).toBe("paragraph");
    expect(doc.content[2]?.type).toBe("heading");
  });

  it("проецирует FolderResponse.editor в DocumentRecord и DocumentSummary", () => {
    const folder = {
      id: "folder-1",
      name: "Курсовая",
      editor: {
        text: "# Введение\n\nТекст введения.",
        updated_at: "2026-10-25T15:00:00Z",
      },
      chats: [{ id: "chat-1" }],
      created_at: "2026-10-20T10:00:00Z",
    };

    const record = mapLuminaryFolderToDocument(folder);
    expect(record.id).toBe("folder-1");
    expect(record.folderId).toBe("folder-1");
    expect(record.chatId).toBe("chat-1");
    expect(record.title).toBe("Введение");
    expect(record.path).toBe("Введение.md");
    expect(record.updatedAt).toBe("2026-10-25T15:00:00Z");

    const summary = mapLuminaryFolderToDocumentSummary(folder);
    expect(summary.id).toBe("folder-1");
    expect(summary.title).toBe("Введение");
    expect(summary.pendingEditsCount).toBe(0);
  });
});
