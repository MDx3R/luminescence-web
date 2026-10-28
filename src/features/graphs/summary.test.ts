import { describe, expect, it } from "vitest";

import type { GraphSummary } from "@/features/graphs/model";
import { describeGraph, summarizeGraph } from "@/features/graphs/summary";
import { COURSEWORK_GRAPH_ID, GRAPHS } from "@/mocks/graphs";

const graph: GraphSummary = {
  id: "g",
  name: "Граф",
  initial: "Г",
  avatar: { color: "#000", tint: "#fff" },
  description: "",
  agentCount: 5,
  hiltCount: 3,
  runs: { total: 11, waiting: 0 },
};

describe("describeGraph", () => {
  it("lists agents, hilt points and runs", () => {
    expect(describeGraph(graph)).toBe("5 агентов · 3 hilt · 11 запусков");
  });

  it("says when there are no runs yet", () => {
    expect(
      describeGraph({ ...graph, agentCount: 2, runs: { total: 0, waiting: 0 } })
    ).toBe("2 агента · 3 hilt · нет запусков");
  });
});

describe("summarizeGraph", () => {
  it("counts agents and hilt points from the graph itself", () => {
    const coursework = GRAPHS.find((item) => item.id === COURSEWORK_GRAPH_ID)!;
    expect(summarizeGraph(coursework)).toMatchObject({
      agentCount: 5,
      hiltCount: 3,
      runs: { total: 0, waiting: 0 },
    });
  });
});
