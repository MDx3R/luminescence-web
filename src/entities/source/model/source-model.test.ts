import { describe, expect, it } from "vitest";

import { MOCK_SOURCE_LIBRARY } from "@/entities/source/api/mocks/sources";

import {
  attachKnowledgeBaseToFolder,
  attachSourceToKnowledgeBase,
  countSourcesInKnowledgeBase,
  createKnowledgeBase,
  deleteKnowledgeBase,
  detachKnowledgeBaseFromFolder,
  detachSourceFromKnowledgeBase,
  duplicateKnowledgeBase,
  renameKnowledgeBase,
  sourcesInKnowledgeBase,
} from "./knowledge-base";
import {
  addTag,
  addTagToSource,
  countSourcesByTag,
  deleteTag,
  filterSourcesByTag,
  formatTagHash,
  normalizeTagName,
  removeTagFromSource,
  renameTag,
} from "./tags";
import { formatFileSizeRu, parseMockUploadedFile } from "./upload-parser";

describe("knowledge-base pure mutations", () => {
  it("creates, renames, and attaches/detaches a KB to a folder", () => {
    const created = createKnowledgeBase(MOCK_SOURCE_LIBRARY, {
      name: "  Подготовка к защите  ",
      folderIds: ["thesis"],
    });
    expect(created.created.name).toBe("Подготовка к защите");
    expect(created.created.folderIds).toEqual(["thesis"]);
    expect(created.snapshot.knowledgeBases).toHaveLength(
      MOCK_SOURCE_LIBRARY.knowledgeBases.length + 1
    );

    const renamed = renameKnowledgeBase(
      created.snapshot,
      created.created.id,
      "Защита ВКР"
    );
    expect(
      renamed.knowledgeBases.find((kb) => kb.id === created.created.id)?.name
    ).toBe("Защита ВКР");

    const attached = attachKnowledgeBaseToFolder(
      renamed,
      created.created.id,
      "ml-coursework"
    );
    expect(
      attached.knowledgeBases.find((kb) => kb.id === created.created.id)
        ?.folderIds
    ).toEqual(["thesis", "ml-coursework"]);

    const detached = detachKnowledgeBaseFromFolder(
      attached,
      created.created.id,
      "thesis"
    );
    expect(
      detached.knowledgeBases.find((kb) => kb.id === created.created.id)
        ?.folderIds
    ).toEqual(["ml-coursework"]);
  });

  it("duplicates a KB by copying many-to-many bindings without duplicating source files and supports undo", () => {
    const beforeCount = MOCK_SOURCE_LIBRARY.sources.length;
    const ragCount = countSourcesInKnowledgeBase(
      MOCK_SOURCE_LIBRARY.sources,
      "rag"
    );

    const result = duplicateKnowledgeBase(MOCK_SOURCE_LIBRARY, "rag");
    expect(result.item).not.toBeNull();
    if (!result.item) return;
    expect(result.item.name).toBe("Курсовая по RAG (копия)");
    // Файлы источников не дублируются — копируются только связи `kbIds`.
    expect(result.snapshot.sources).toHaveLength(beforeCount);
    expect(
      countSourcesInKnowledgeBase(result.snapshot.sources, result.item.id)
    ).toBe(ragCount);
    expect(countSourcesInKnowledgeBase(result.snapshot.sources, "rag")).toBe(
      ragCount
    );

    // Снимок отмены полностью восстанавливает исходное состояние.
    expect(result.undoSnapshot).toBe(MOCK_SOURCE_LIBRARY);
  });

  it("deletes a KB without deleting sources and provides an undo snapshot", () => {
    const result = deleteKnowledgeBase(MOCK_SOURCE_LIBRARY, "gost");
    expect(result.item?.id).toBe("gost");
    expect(result.snapshot.knowledgeBases.some((kb) => kb.id === "gost")).toBe(
      false
    );
    expect(result.snapshot.sources).toHaveLength(
      MOCK_SOURCE_LIBRARY.sources.length
    );
    expect(sourcesInKnowledgeBase(result.snapshot.sources, "gost")).toEqual([]);
    expect(result.undoSnapshot).toBe(MOCK_SOURCE_LIBRARY);
  });

  it("attaches and detaches a source across multiple KBs", () => {
    const attached = attachSourceToKnowledgeBase(
      MOCK_SOURCE_LIBRARY,
      "s1",
      "gost"
    );
    const s1 = attached.sources.find((s) => s.id === "s1");
    expect(s1?.kbIds).toEqual(["rag", "gost"]);

    const detached = detachSourceFromKnowledgeBase(attached, "s1", "rag");
    expect(detached.sources.find((s) => s.id === "s1")?.kbIds).toEqual([
      "gost",
    ]);
  });
});

describe("flat tags pure mutations and filtering", () => {
  it("normalizes and formats flat tag names", () => {
    expect(normalizeTagName("  ##Препринт ")).toBe("препринт");
    expect(formatTagHash("препринт")).toBe("#препринт");
    expect(formatTagHash("#ГОСТ")).toBe("#гост");
  });

  it("adds, assigns, removes, renames, filters, and deletes tags with undo", () => {
    const added = addTag(MOCK_SOURCE_LIBRARY, "#Нейросети");
    expect(added.tag?.name).toBe("нейросети");

    const assigned = addTagToSource(added.snapshot, "s1", "#нейросети");
    expect(assigned.sources.find((s) => s.id === "s1")?.tags).toContain(
      "нейросети"
    );
    expect(filterSourcesByTag(assigned.sources, "#нейросети")).toHaveLength(1);
    expect(countSourcesByTag(assigned.sources, "нейросети")).toBe(1);

    const renamed = renameTag(assigned, "нейросети", "llm");
    expect(renamed.tags.some((t) => t.name === "llm")).toBe(true);
    expect(renamed.sources.find((s) => s.id === "s1")?.tags).toContain("llm");

    const removed = removeTagFromSource(renamed, "s1", "llm");
    expect(removed.sources.find((s) => s.id === "s1")?.tags).not.toContain(
      "llm"
    );

    const deleted = deleteTag(renamed, "llm");
    expect(deleted.item?.name).toBe("llm");
    expect(deleted.snapshot.tags.some((t) => t.name === "llm")).toBe(false);
    expect(
      deleted.snapshot.sources.find((s) => s.id === "s1")?.tags
    ).not.toContain("llm");
    expect(deleted.undoSnapshot).toBe(renamed);
  });
});

describe("parseMockUploadedFile", () => {
  it("parses markdown content into sections with +База and +Тег bindings", () => {
    const parsed = parseMockUploadedFile(
      {
        name: "Конспект RAG.md",
        sizeBytes: 4096,
        content:
          "# Обзор\nПлотные эмбеддинги ускоряют поиск.\n\n## Метрики\nИспользуем Recall@5 и MRR.",
      },
      { kbIds: ["rag"], tags: ["#Препринт", "rag"] }
    );

    expect(parsed.ext).toBe("MD");
    expect(parsed.kbIds).toEqual(["rag"]);
    expect(parsed.tags).toEqual(["препринт", "rag"]);
    expect(parsed.unsaved).toBe(true);
    expect(parsed.sections).toHaveLength(2);
    expect(parsed.sections[0]?.heading).toBe("Обзор");
    expect(parsed.sections[1]?.heading).toBe("Метрики");
    expect(parsed.previewText).toContain("Плотные эмбеддинги");
  });

  it("builds fallback sections and Russian sizes for PDF and XLSX files", () => {
    expect(formatFileSizeRu(1_500_000)).toBe("1,4 МБ");
    expect(formatFileSizeRu(640 * 1024)).toBe("640 КБ");

    const xlsx = parseMockUploadedFile({
      name: "Результаты экспериментов.xlsx",
      sizeBytes: 98_000,
    });
    expect(xlsx.ext).toBe("XLS");
    expect(xlsx.sections.length).toBeGreaterThanOrEqual(2);
    expect(xlsx.meta).toContain("XLSX");
  });
});
