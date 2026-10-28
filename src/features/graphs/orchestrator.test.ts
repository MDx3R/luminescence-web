import { describe, expect, it } from "vitest";

import { orchestratorRights } from "@/features/graphs/orchestrator";
import { DEFAULT_ORCHESTRATOR } from "@/mocks/graph-builder";

describe("orchestratorRights", () => {
  it("starts with the locked HILT rule", () => {
    const [hilt] = orchestratorRights(DEFAULT_ORCHESTRATOR);
    expect(hilt).toMatchObject({ label: "HILT", locked: true });
  });

  it("describes each permission from the graph settings", () => {
    const rights = orchestratorRights({
      ...DEFAULT_ORCHESTRATOR,
      offGraphAgents: "never",
      route: "immediate",
    });
    expect(rights.slice(1).map((right) => right.value)).toEqual([
      "не вызывает",
      "перезапуск и пропуск этапов, сразу",
      "сразу, работа агентов не прерывается",
    ]);
  });
});
