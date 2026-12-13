import { beforeEach, describe, expect, it } from "vitest";

import type { Source } from "@/entities/source";

import {
  filterAndSortSources,
  filterSourcesByZone,
  isSourceDirty,
  useManageSourcesStore,
} from "./store";

function makeSource(overrides: Partial<Source> = {}): Source {
  return {
    id: "src-1",
    name: "ГОСТ Р 7.0.100-2018.pdf",
    kind: "file",
    ext: "PDF",
    meta: "PDF · 12 стр.",
    status: "ready",
    version: 1,
    kbIds: ["kb-gost"],
    tags: ["гост", "стандарт"],
    previewText: "Библиографическая запись и правила оформления ссылок.",
    sections: [],
    createdAt: "2026-03-01T10:00:00Z",
    updatedAt: "2026-03-01T10:00:00Z",
    ...overrides,
  };
}

describe("manage-sources store and zone filters", () => {
  beforeEach(() => {
    useManageSourcesStore.getState().reset();
  });

  it("filters sources by All, Knowledge Base, flat #tag, and search query", () => {
    const sources = [
      makeSource({
        id: "src-1",
        name: "ГОСТ 2018.pdf",
        kbIds: ["kb-gost"],
        tags: ["гост"],
      }),
      makeSource({
        id: "src-2",
        name: "RAG Survey.pdf",
        kbIds: ["kb-rag"],
        tags: ["препринт"],
        previewText: "Retrieval augmented generation benchmark.",
      }),
    ];

    expect(
      filterSourcesByZone(sources, { kind: "all" }).map((item) => item.id)
    ).toEqual(["src-1", "src-2"]);

    expect(
      filterSourcesByZone(sources, { kind: "kb", kbId: "kb-rag" }).map(
        (item) => item.id
      )
    ).toEqual(["src-2"]);

    expect(
      filterSourcesByZone(sources, { kind: "tag", tag: "гост" }).map(
        (item) => item.id
      )
    ).toEqual(["src-1"]);

    expect(
      filterSourcesByZone(sources, { kind: "all" }, "retrieval").map(
        (item) => item.id
      )
    ).toEqual(["src-2"]);
  });

  it("tracks dirty state from unsaved flag or modified draft", () => {
    const cleanSource = makeSource({ unsaved: false });
    expect(isSourceDirty(cleanSource, null)).toBe(false);
    expect(
      isSourceDirty(cleanSource, {
        name: cleanSource.name,
        previewText: cleanSource.previewText,
      })
    ).toBe(false);
    expect(
      isSourceDirty(cleanSource, {
        name: "Новое имя.pdf",
        previewText: cleanSource.previewText,
      })
    ).toBe(true);

    const uploadedDraft = makeSource({ unsaved: true });
    expect(isSourceDirty(uploadedDraft, null)).toBe(true);
  });

  it("manages zone, modal, attachFolderKbId, and source draft lifecycle", () => {
    const store = useManageSourcesStore.getState();

    store.setActiveZone({ kind: "kb", kbId: "kb-rag" });
    store.selectSource("src-2");
    store.setUploadModalOpen(true);
    store.setAttachFolderKbId("kb-rag");
    store.setSourceDraft("src-2", {
      name: "RAG Survey v2.pdf",
      previewText: "Обновлённые заметки",
    });

    expect(useManageSourcesStore.getState()).toMatchObject({
      activeZone: { kind: "kb", kbId: "kb-rag" },
      selectedSourceId: "src-2",
      uploadModalOpen: true,
      attachFolderKbId: "kb-rag",
      draftsBySourceId: {
        "src-2": {
          name: "RAG Survey v2.pdf",
          previewText: "Обновлённые заметки",
        },
      },
    });

    store.clearSourceDraft("src-2");
    expect(
      useManageSourcesStore.getState().draftsBySourceId["src-2"]
    ).toBeUndefined();
  });

  it("filters by kind/status and sorts by name or error priority", () => {
    const sources = [
      makeSource({
        id: "s1",
        name: "Якорь.pdf",
        kind: "file",
        status: "ready",
      }),
      makeSource({
        id: "s2",
        name: "Алгоритмы.pdf",
        kind: "file",
        status: "error",
      }),
      makeSource({
        id: "s3",
        name: "LangChain",
        kind: "link",
        status: "ready",
        watchFrequency: "day",
      }),
    ];

    expect(
      filterAndSortSources(sources, {
        zone: { kind: "all" },
        sort: "name",
      }).map((item) => item.id)
    ).toEqual(["s2", "s1", "s3"]);

    expect(
      filterAndSortSources(sources, {
        zone: { kind: "all" },
        sort: "err",
      }).map((item) => item.id)
    ).toEqual(["s2", "s1", "s3"]);

    expect(
      filterAndSortSources(sources, {
        zone: { kind: "all" },
        status: { watch: true },
      }).map((item) => item.id)
    ).toEqual(["s3"]);
  });
});
