import { describe, expect, it } from "vitest";

import {
  HANDLE,
  createStageResolver,
  hasIssue,
  toFlowEdges,
  toFlowNodes,
} from "@/features/graph-editor/model/flow";
import { buildStageFrames } from "@/features/graph-editor/model/stage-frames";
import { GRAPHS, COURSEWORK_GRAPH_ID } from "@/mocks/graphs";

const graph = GRAPHS.find((candidate) => candidate.id === COURSEWORK_GRAPH_ID)!;
const nodes = toFlowNodes(graph);
const edges = toFlowEdges(graph);

describe("toFlowNodes", () => {
  it("lists the tools of each agent in port order", () => {
    const analyst = nodes.find((node) => node.id === "literature-analyst");
    expect(analyst?.type === "agent" && analyst.data.toolIds).toEqual([
      "sources-theory",
      "scholar-search",
      "web-search",
    ]);
  });

  it("gives tools the stage of their agent", () => {
    const sandbox = nodes.find((node) => node.id === "code-sandbox");
    expect(sandbox && createStageResolver(nodes)(sandbox)).toBe(4);
  });

  it("keeps domain fields out of node data", () => {
    const hilt = nodes.find((node) => node.id === "review-check");
    expect(hilt?.data).not.toHaveProperty("position");
    expect(hilt?.data).not.toHaveProperty("kind");
  });
});

describe("toFlowEdges", () => {
  it("connects every tool to its agent through a dedicated port", () => {
    const connection = edges.find((edge) => edge.target === "web-search");
    expect(connection).toMatchObject({
      type: "connection",
      source: "literature-analyst",
      sourceHandle: HANDLE.toolPort("web-search"),
    });
  });

  it("routes rework edges through the top ports", () => {
    const rework = edges.find((edge) => edge.type === "rework");
    expect(rework).toMatchObject({
      sourceHandle: HANDLE.reworkOut,
      targetHandle: HANDLE.reworkIn,
    });
  });
});

describe("hasIssue", () => {
  it("finds the knowledge scope that is not configured", () => {
    expect(nodes.filter(hasIssue).map((node) => node.id)).toEqual([
      "sources-data",
    ]);
  });
});

describe("buildStageFrames", () => {
  const frames = buildStageFrames(nodes, graph.stages, 3);

  it("skips stages without nodes", () => {
    expect(frames.map((frame) => frame.data.stage.id)).toEqual([2, 3, 4, 5, 6]);
  });

  it("wraps the nodes of the stage with padding", () => {
    const review = frames.find((frame) => frame.data.stage.id === 2);
    expect(review?.position.x).toBe(116);
    expect(review?.width).toBe(472);
  });

  it("gives every frame the same vertical extent", () => {
    expect(new Set(frames.map((frame) => frame.position.y)).size).toBe(1);
    expect(new Set(frames.map((frame) => frame.height)).size).toBe(1);
  });

  it("highlights the focused stage only", () => {
    expect(
      frames
        .filter((frame) => frame.data.highlighted)
        .map((f) => f.data.stage.id)
    ).toEqual([3]);
  });
});
