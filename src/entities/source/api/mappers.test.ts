import { describe, expect, it } from "vitest";

import {
  inferSourceExt,
  isSourceProcessingInProgress,
  mapApiProcessingStatus,
  mapApiSource,
  mapApiSourceKind,
} from "./mappers";

describe("entities/source mappers", () => {
  it("преобразует типы источников и статусы RAG-пайплайна", () => {
    expect(mapApiSourceKind("file")).toBe("file");
    expect(mapApiSourceKind("link")).toBe("link");
    expect(mapApiSourceKind("document")).toBe("folder-document");
    expect(mapApiSourceKind("chat")).toBe("chat");

    expect(mapApiProcessingStatus("ready")).toBe("ready");
    expect(mapApiProcessingStatus("empty")).toBe("ready");
    expect(mapApiProcessingStatus("failed")).toBe("error");
    expect(mapApiProcessingStatus("parsing")).toBe("indexing");
    expect(isSourceProcessingInProgress("indexing")).toBe(true);
    expect(isSourceProcessingInProgress("ready")).toBe(false);
  });

  it("определяет расширение источника по названию, URL и MIME", () => {
    expect(inferSourceExt("Обзор.pdf", "file")).toBe("PDF");
    expect(inferSourceExt("Отчёт.docx", "file")).toBe("DOC");
    expect(inferSourceExt("Таблица.csv", "file")).toBe("CSV");
    expect(
      inferSourceExt("RAG paper", "link", "https://arxiv.org/abs/2312.10997")
    ).toBe("arX");
    expect(inferSourceExt("Статья", "link", "https://example.com/a")).toBe(
      "WEB"
    );
  });

  it("маппит SourceResponse вместе с /content и секциями", () => {
    const mapped = mapApiSource(
      {
        source_id: "src-uuid-1",
        name: "Методичка.md",
        kind: "file",
        processing_status: "ready",
        mime: "text/markdown",
        size_bytes: 2048,
        watch_frequency: "manual",
        created_at: "2026-10-25T10:00:00Z",
        updated_at: "2026-10-25T10:01:00Z",
      },
      {
        source_id: "src-uuid-1",
        name: "Методичка.md",
        kind: "file",
        processing_status: "ready",
        mime: "text/markdown",
        text: "# Введение\nТекст методички",
        total_lines: 2,
        sections: [
          {
            section_id: "sec-1",
            heading: "Введение",
            text: "Текст методички",
            line_start: 1,
            line_end: 2,
          },
        ],
      }
    );

    expect(mapped.id).toBe("src-uuid-1");
    expect(mapped.ext).toBe("MD");
    expect(mapped.status).toBe("ready");
    expect(mapped.previewText).toContain("Текст методички");
    expect(mapped.sections).toEqual([
      { id: "sec-1", heading: "Введение", body: "Текст методички" },
    ]);
  });
});
