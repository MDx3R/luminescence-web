import { describe, expect, it } from "vitest";

import {
  filterSources,
  isInScope,
  isTagActive,
} from "@/features/sources/filter";
import type { KnowledgeScope, Source } from "@/features/sources/model";

function source(id: string, tags: string[], folderIds = ["f"]): Source {
  return {
    id,
    name: id,
    kind: "file",
    origin: "PDF",
    version: 1,
    tags,
    folderIds,
  };
}

const theory: KnowledgeScope = {
  id: "theory",
  name: "Теория",
  anyOf: ["курсовая/теория", "курсовая/обзоры"],
  exclude: ["черновик"],
};

const sources = [
  source("book", ["курсовая/теория"]),
  source("draft", ["курсовая/теория", "черновик"]),
  source("review", ["курсовая/обзоры"], []),
  source("gost", ["вуз/методички"]),
];

describe("isInScope", () => {
  it("takes any listed tag and drops excluded ones", () => {
    expect(sources.filter((item) => isInScope(item, theory))).toEqual([
      sources[0],
      sources[2],
    ]);
  });
});

describe("filterSources", () => {
  it("keeps only the folder's sources unless the whole library is shown", () => {
    expect(filterSources(sources, "f", null)).toHaveLength(3);
    expect(filterSources(sources, null, null)).toHaveLength(4);
  });

  it("combines the folder with a scope or a tag", () => {
    expect(
      filterSources(sources, "f", { kind: "scope", scopeId: "theory" }, [
        theory,
      ]).map((item) => item.id)
    ).toEqual(["book"]);
    expect(
      filterSources(sources, null, { kind: "tag", tag: "черновик" }).map(
        (item) => item.id
      )
    ).toEqual(["draft"]);
  });
});

describe("isTagActive", () => {
  it("highlights the tags of the selected scope", () => {
    const filter = { kind: "scope", scopeId: "theory" } as const;
    expect(isTagActive("курсовая/обзоры", filter, [theory])).toBe(true);
    expect(isTagActive("вуз/методички", filter, [theory])).toBe(false);
  });
});
