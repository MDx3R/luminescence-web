import { describe, expect, it } from "vitest";

import {
  extractMarkdownTitle,
  mapApiDocument,
  mapApiDocumentSummary,
  markdownToTipTap,
} from "./mappers";

describe("entities/document mappers", () => {
  it("извлекает H1 из Markdown или возвращает fallback", () => {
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

  it("маппит DocumentResponse с цитатами в DocumentRecord и DocumentSummary", () => {
    const dto = {
      document_id: "doc-uuid-1",
      folder_id: "folder-uuid-1",
      title: "Введение",
      path: "notes/intro.md",
      markdown: "# Введение\n\nТекст введения.",
      citations: [
        {
          index: 1,
          source_id: "src-1",
          source_name: "RAG.pdf",
          where_label: "с. 5",
          quote_excerpt: "Точность выросла на 14%",
        },
      ],
      updated_at: "2026-10-25T15:00:00Z",
    };

    const record = mapApiDocument(dto, "chat-1");
    expect(record.id).toBe("doc-uuid-1");
    expect(record.folderId).toBe("folder-uuid-1");
    expect(record.chatId).toBe("chat-1");
    expect(record.path).toBe("notes/intro.md");
    expect(record.citations).toHaveLength(1);
    expect(record.citations[0]?.title).toBe("RAG.pdf");

    const summary = mapApiDocumentSummary(dto);
    expect(summary.id).toBe("doc-uuid-1");
    expect(summary.folderId).toBe("folder-uuid-1");
    expect(summary.pendingEditsCount).toBe(0);
  });
});
