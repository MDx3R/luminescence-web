import { describe, expect, it } from "vitest";

import {
  createMockFolderLocalAgents,
  createMockMyAgents,
} from "@/entities/agent/api/mocks/agents";
import { getNow } from "@/shared/lib/clock";

import {
  addAgentFolderMemory,
  applyLibraryUpdate,
  copyToMyAgents,
  getAgentFolderMemory,
  isAgentReadOnlyInFolder,
  makeLocalCopy,
  moveToMyAgents,
  removeAgentFromList,
  updateAgentInList,
} from "./operations";

describe("entities/agent operations", () => {
  it("distinguishes read-only shared folder agents and local per-folder memory", () => {
    const [analyst] = createMockMyAgents();
    const [methodologist] = createMockFolderLocalAgents();
    expect(analyst).toBeDefined();
    expect(methodologist).toBeDefined();
    if (!analyst || !methodologist) return;

    expect(isAgentReadOnlyInFolder(analyst, "ml-coursework")).toBe(true);
    expect(isAgentReadOnlyInFolder(analyst, "unlinked-folder")).toBe(false);
    expect(isAgentReadOnlyInFolder(methodologist, "ml-coursework")).toBe(false);

    const updated = addAgentFolderMemory(analyst, "ml-coursework", {
      id: "fmem-new",
      text: "Ссылаться на ГОСТ 2018",
      createdAt: getNow(),
    });
    expect(getAgentFolderMemory(updated, "ml-coursework")).toHaveLength(2);
    // Глобальная память и другие папки не затронуты.
    expect(updated.memory).toHaveLength(1);
    expect(getAgentFolderMemory(updated, "diploma")).toHaveLength(0);
  });

  it("handles moveToMyAgents, copyToMyAgents, and makeLocalCopy transitions", () => {
    const now = getNow();
    const [analyst] = createMockMyAgents();
    const [methodologist] = createMockFolderLocalAgents();
    expect(analyst).toBeDefined();
    expect(methodologist).toBeDefined();
    if (!analyst || !methodologist) return;

    const moved = moveToMyAgents(methodologist, now);
    expect(moved.scope).toEqual({
      kind: "global",
      linkedFolderIds: ["ml-coursework"],
    });
    expect(moved.memory).toEqual([]);
    expect(getAgentFolderMemory(moved, "ml-coursework")).toHaveLength(1);

    const copied = copyToMyAgents(methodologist, "methodologist-copy", now);
    expect(copied.id).toBe("methodologist-copy");
    expect(copied.scope).toEqual({ kind: "global", linkedFolderIds: [] });
    expect(copied.memory).toEqual([]);
    expect(copied.folderMemory).toEqual({});

    const localCopy = makeLocalCopy(
      analyst,
      "ml-coursework",
      "analyst-local",
      now
    );
    expect(localCopy.id).toBe("analyst-local");
    expect(localCopy.scope).toEqual({
      kind: "local",
      folderId: "ml-coursework",
    });
    expect(localCopy.memory).toHaveLength(1);
    expect(isAgentReadOnlyInFolder(localCopy, "ml-coursework")).toBe(false);
  });

  it("applies selective library update diffs without touching user memory or linked folders", () => {
    const now = getNow();
    const [analyst] = createMockMyAgents();
    expect(analyst).toBeDefined();
    if (!analyst) return;

    const updated = applyLibraryUpdate(
      analyst,
      {
        instruction: true,
        permissions: false,
        model: false,
        kbIds: true,
        description: false,
      },
      now
    );

    expect(updated.instruction).toContain("противоречия между статьями");
    expect(updated.model.auto).toBe(true);
    expect(updated.kbIds).toContain("kb-gost-refs");
    expect(updated.pendingUpdate).toBeUndefined();
    // Память и привязки папок пользователя не тронуты.
    expect(updated.memory).toEqual(analyst.memory);
    expect(updated.folderMemory).toEqual(analyst.folderMemory);
    expect(updated.scope).toEqual(analyst.scope);
  });

  it("updates and removes agents immutably in query cache lists", () => {
    const list = createMockMyAgents();
    const [first] = list;
    expect(first).toBeDefined();
    if (!first) return;

    const renamed = updateAgentInList(list, { ...first, name: "Новое имя" });
    expect(renamed[0]?.name).toBe("Новое имя");
    expect(list[0]?.name).toBe("Аналитик литературы");

    const shrunk = removeAgentFromList(list, first.id);
    expect(shrunk).toHaveLength(list.length - 1);
    expect(shrunk.some((a) => a.id === first.id)).toBe(false);
  });
});
