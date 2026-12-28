import { describe, expect, it } from "vitest";

import {
  inferSourceExt,
  mapLuminaryFetchStatus,
  mapLuminarySource,
  mapLuminarySourceKind,
} from "./mappers";

describe("entities/source mappers", () => {
  it("преобразует типы источников и статусы индексации Luminary", () => {
    expect(mapLuminarySourceKind("file")).toBe("file");
    expect(mapLuminarySourceKind("link")).toBe("link");
    expect(mapLuminarySourceKind("page")).toBe("folder-document");

    expect(mapLuminaryFetchStatus("embedded")).toBe("ready");
    expect(mapLuminaryFetchStatus("failed")).toBe("error");
    expect(mapLuminaryFetchStatus("not_fetched")).toBe("indexing");
    expect(mapLuminaryFetchStatus("fetched")).toBe("indexing");
  });

  it("определяет расширение источника по названию и URL", () => {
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

  it("маппит SourceResponse в доменную модель Source", () => {
    const mapped = mapLuminarySource({
      id: "src-uuid-1",
      title: "Методичка.pdf",
      type: "file",
      fetch_status: "embedded",
      created_at: "2026-10-25T10:00:00Z",
      file_id: "file-uuid-1",
    });

    expect(mapped.id).toBe("src-uuid-1");
    expect(mapped.name).toBe("Методичка.pdf");
    expect(mapped.kind).toBe("file");
    expect(mapped.ext).toBe("PDF");
    expect(mapped.status).toBe("ready");
    expect(mapped.indexProgress).toBe(100);
    expect(mapped.meta).toBe("PDF · Готов");
  });
});
