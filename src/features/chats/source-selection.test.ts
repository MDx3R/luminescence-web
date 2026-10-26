import { describe, expect, it } from "vitest";

import type { SourceSelection } from "@/features/chats/model";
import {
  describeSelection,
  selectedSources,
  selectionReasons,
  selectionSize,
  withoutExtension,
} from "@/features/chats/source-selection";
import type { KnowledgeScope, Source } from "@/features/sources/model";

const source = (id: string, tags: string[]): Source => ({
  id,
  name: `${id}.pdf`,
  kind: "file",
  version: 1,
  tags,
  folderIds: [],
});

const sources = [
  source("theory", ["курсовая/теория"]),
  source("draft", ["курсовая/теория", "черновик"]),
  source("guide", ["вуз/методички"]),
  source("stats", ["курсовая/статистика"]),
  source("other", ["курсовая/данные"]),
];

const scopes: KnowledgeScope[] = [
  {
    id: "theory",
    name: "Теория",
    anyOf: ["курсовая/теория"],
    exclude: ["черновик"],
  },
];

const selection: SourceSelection = {
  mode: "custom",
  scopeIds: ["theory"],
  tags: ["вуз/методички"],
  sourceIds: ["stats"],
};

describe("source selection", () => {
  it("counts every picked item", () => {
    expect(selectionSize(selection)).toBe(3);
  });

  it("explains why a source matched", () => {
    expect(selectionReasons(sources[0]!, selection, scopes)).toEqual([
      "Теория",
    ]);
    expect(selectionReasons(sources[2]!, selection, scopes)).toEqual([
      "#вуз/методички",
    ]);
    // Черновик исключён из области.
    expect(selectionReasons(sources[1]!, selection, scopes)).toEqual([]);
  });

  it("unions scopes, tags and picked documents", () => {
    expect(
      selectedSources(sources, selection, scopes).map((item) => item.id)
    ).toEqual(["theory", "guide", "stats"]);
  });

  it("describes the selection briefly", () => {
    expect(describeSelection(selection, scopes, sources)).toBe(
      "Теория, #вуз/методички +1"
    );
  });

  it("drops the file extension", () => {
    expect(withoutExtension("Учебник по статистике.pdf")).toBe(
      "Учебник по статистике"
    );
  });
});
