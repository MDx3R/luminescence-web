import { describe, expect, it } from "vitest";

import { buildGraph, graphSettings } from "@/mocks/graph-builder";

const graph = buildGraph({
  id: "g",
  name: "Граф",
  initial: "Г",
  avatar: { color: "#000", tint: "#fff" },
  runFolder: { id: "f", name: "Папка" },
  stages: [],
  settings: graphSettings(""),
  versions: [],
  steps: [
    {
      kind: "agents",
      stageId: 2,
      presetIds: ["literature-analyst", "researcher"],
    },
    {
      kind: "hilt",
      stageId: 2,
      id: "check",
      name: "Проверка",
      instruction: "",
    },
    { kind: "agents", stageId: 5, presetIds: ["writer"] },
  ],
});

describe("buildGraph", () => {
  it("fans parallel agents out from the input and into the next step", () => {
    const handoffs = graph.edges
      .filter((edge) => edge.kind === "handoff")
      .map((edge) => edge.id);
    expect(handoffs).toEqual([
      "input→literature-analyst",
      "input→researcher",
      "literature-analyst→check",
      "researcher→check",
      "check→writer",
      "writer→output",
    ]);
  });

  it("routes a hilt forward and back to the previous agent", () => {
    const hilt = graph.nodes.find((node) => node.kind === "hilt");
    expect(hilt?.kind === "hilt" && hilt.routes).toEqual([
      { label: "Одобрить", target: "Писатель", kind: "approve" },
      { label: "На доработку", target: "Аналитик литературы", kind: "rework" },
    ]);
    expect(graph.edges).toContainEqual(
      expect.objectContaining({ kind: "rework", source: "check" })
    );
  });

  it("stacks parallel agents so the top one sits on the usual agent row", () => {
    const [first, second] = graph.nodes.filter((node) => node.kind === "agent");
    expect(first?.position).toEqual({ x: second?.position.x, y: 174 });
    expect(second?.position.y).toBe(174 + 150);
  });
});
