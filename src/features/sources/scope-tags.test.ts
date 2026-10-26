import { describe, expect, it } from "vitest";

import type { KnowledgeScope } from "@/features/sources/model";
import {
  describeScopesAndTags,
  scopesOfTags,
  toggleScopeTags,
} from "@/features/sources/scope-tags";

const theory: KnowledgeScope = {
  id: "theory",
  name: "Теория",
  anyOf: ["курсовая/теория", "курсовая/обзоры"],
  exclude: ["черновик"],
};
const requirements: KnowledgeScope = {
  id: "requirements",
  name: "Требования",
  anyOf: ["вуз/методички"],
  exclude: [],
};

describe("scope tags", () => {
  it("finds scopes by tags", () => {
    expect(scopesOfTags(["вуз/методички"], [theory, requirements])).toEqual([
      requirements,
    ]);
    expect(scopesOfTags(["курсовая/обзоры", "черновик"], [theory])).toEqual([]);
  });

  it("adds the first scope tag and drops excluding tags", () => {
    expect(toggleScopeTags(["черновик", "препринт"], theory)).toEqual([
      "препринт",
      "курсовая/теория",
    ]);
  });

  it("removes every scope tag when the source leaves the scope", () => {
    expect(
      toggleScopeTags(["курсовая/теория", "курсовая/обзоры", "x"], theory)
    ).toEqual(["x"]);
  });

  it("describes scopes and tags briefly", () => {
    expect(describeScopesAndTags([], [])).toBe("Без областей и тегов");
    expect(describeScopesAndTags([requirements], ["a", "b"])).toBe(
      "Требования, #a +1"
    );
  });
});
