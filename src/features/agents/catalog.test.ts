import { describe, expect, it } from "vitest";

import {
  applyLibraryUpdate,
  buildAgent,
  canCreateAgent,
  chosenUpdateCount,
  defaultUpdatePick,
  filterMineAgents,
  groupByCategory,
  hasLibraryUpdate,
  instructionFromRole,
} from "@/features/agents/catalog";
import { AGENTS } from "@/mocks/agents";

describe("filterMineAgents", () => {
  it("keeps the personal collection and the origin filter", () => {
    expect(
      filterMineAgents(AGENTS, "all", "").map((agent) => agent.id)
    ).toEqual([
      "supervisor",
      "editor",
      "statistician",
      "reviewer",
      "tutor",
      "analyst",
      "norm",
      "methodologist",
    ]);
    expect(
      filterMineAgents(AGENTS, "own", "").map((agent) => agent.name)
    ).toEqual([
      "Научный редактор",
      "Статистик",
      "Аналитик литературы",
      "Нормоконтролёр",
      "Методолог",
    ]);
    expect(
      filterMineAgents(AGENTS, "library", "реп").map((agent) => agent.id)
    ).toEqual(["tutor"]);
  });
});

describe("groupByCategory", () => {
  it("drops empty categories and keeps the system order", () => {
    const groups = groupByCategory(filterMineAgents(AGENTS, "all", ""));
    expect(groups.map((group) => group.category)).toEqual([
      "Исследование",
      "Учёба",
      "Проверка",
      "Математика",
      "Письмо",
    ]);
    expect(groups[0]?.agents.map((agent) => agent.name)).toEqual([
      "Научный руководитель",
      "Рецензент ВАК",
      "Аналитик литературы",
    ]);
  });
});

describe("library update", () => {
  const supervisor = AGENTS[0];

  it("offers an update only while the author's version is newer", () => {
    expect(supervisor).toBeDefined();
    expect(hasLibraryUpdate(supervisor!)).toBe(true);
    expect(hasLibraryUpdate({ ...supervisor!, updateDismissed: true })).toBe(
      false
    );
  });

  it("leaves an edited instruction off until the person opts in", () => {
    const pick = defaultUpdatePick(true);
    expect(pick.instr).toBe(false);
    expect(chosenUpdateCount(pick)).toBe(4);
    const next = applyLibraryUpdate(supervisor!, pick);
    expect(next.instruction).toBe(supervisor!.instruction);
    expect(next.version).toBe(3);
    expect(next.permissions.create).toBe("ask");
    expect(hasLibraryUpdate(next)).toBe(false);
  });
});

describe("buildAgent", () => {
  it("refuses an empty name and writes the instruction from the role", () => {
    expect(canCreateAgent("  ")).toBe(false);
    expect(instructionFromRole("Нормоконтролёр", "проверяет ГОСТ")).toContain(
      "Ты — Нормоконтролёр"
    );
    const agent = buildAgent({
      id: "new",
      name: " Нормоконтролёр ",
      role: "проверяет ГОСТ",
      category: "Проверка",
      hue: 2,
      glyph: "shield",
      compose: true,
      basis: null,
      folderId: "ml-coursework",
      fromLabel: "Создан с нуля · 5 нояб.",
    });
    expect(agent.inMine).toBe(false);
    expect(agent.folderIds).toEqual(["ml-coursework"]);
    expect(agent.instruction.startsWith("Ты — Нормоконтролёр")).toBe(true);
    expect(agent.permissions.del).toBe("no");
  });
});
