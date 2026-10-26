import { describe, expect, it } from "vitest";

import type { GraphSummary } from "@/features/graphs/model";
import { describeGraph } from "@/features/graphs/summary";

const graph: GraphSummary = {
  id: "g",
  name: "Граф",
  initial: "Г",
  avatar: { color: "#000", tint: "#fff" },
  agentCount: 5,
  hiltCount: 3,
  runCount: 11,
  waitingRuns: 0,
};

describe("describeGraph", () => {
  it("lists agents, hilt points and runs", () => {
    expect(describeGraph(graph)).toBe("5 агентов · 3 hilt · 11 запусков");
  });

  it("says when there are no runs yet", () => {
    expect(describeGraph({ ...graph, agentCount: 2, runCount: 0 })).toBe(
      "2 агента · 3 hilt · нет запусков"
    );
  });
});
