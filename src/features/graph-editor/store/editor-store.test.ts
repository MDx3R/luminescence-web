import { describe, expect, it } from "vitest";

import { createStageResolver } from "@/features/graph-editor/model/flow";
import { createEditorStore } from "@/features/graph-editor/store/editor-store";
import { COURSEWORK_GRAPH_ID, GRAPHS } from "@/mocks/graphs";

const graph = GRAPHS.find((candidate) => candidate.id === COURSEWORK_GRAPH_ID)!;

describe("editor store", () => {
  it("selects the first agent when the graph opens", () => {
    const store = createEditorStore(graph);
    const selected = store.getState().nodes.filter((node) => node.selected);
    expect(selected.map((node) => node.id)).toEqual(["literature-analyst"]);
  });

  it("does not mark the graph dirty for selection changes", () => {
    const store = createEditorStore(graph);
    store
      .getState()
      .applyNodeChanges([
        { type: "select", id: "methodologist", selected: true },
      ]);
    expect(store.getState().dirty).toBe(false);
  });

  it("marks the graph dirty when a node moves and clean after save", () => {
    const store = createEditorStore(graph);
    store
      .getState()
      .applyNodeChanges([
        { type: "position", id: "methodologist", position: { x: 0, y: 0 } },
      ]);
    expect(store.getState().dirty).toBe(true);
    store.getState().save();
    expect(store.getState().dirty).toBe(false);
  });

  it("updates agent fields", () => {
    const store = createEditorStore(graph);
    store.getState().updateAgent("writer", { name: "Автор" });
    const writer = store.getState().nodes.find((node) => node.id === "writer");
    expect(writer?.data).toMatchObject({ name: "Автор" });
  });

  it("keeps the graph clean when an agent field does not change", () => {
    const store = createEditorStore(graph);
    const writer = store.getState().nodes.find((node) => node.id === "writer");
    const name = writer?.type === "agent" ? writer.data.name : "";
    store.getState().updateAgent("writer", { name });
    expect(store.getState().dirty).toBe(false);
  });

  it("moves tools to the new stage of their agent", () => {
    const store = createEditorStore(graph);
    store.getState().updateAgent("researcher", { stageId: 5 });
    const { nodes } = store.getState();
    const sandbox = nodes.find((node) => node.id === "code-sandbox");
    expect(sandbox && createStageResolver(nodes)(sandbox)).toBe(5);
  });

  it("toggles the focused stage", () => {
    const store = createEditorStore(graph);
    store.getState().toggleStageFocus(3);
    expect(store.getState().focusedStageId).toBe(3);
    store.getState().toggleStageFocus(3);
    expect(store.getState().focusedStageId).toBeNull();
  });

  it("saves graph settings as a new version", () => {
    const store = createEditorStore(graph);
    store.getState().updateOrchestrator({ route: "never" });
    expect(store.getState().dirty).toBe(true);
    store.getState().save();
    const { versions, settings } = store.getState();
    expect(settings.orchestrator.route).toBe("never");
    expect(versions[0]).toEqual({
      number: graph.versions[0]!.number + 1,
      note: "Сохранено в редакторе",
      runs: 0,
    });
  });

  it("does not add a version when nothing changed", () => {
    const store = createEditorStore(graph);
    store.getState().save();
    expect(store.getState().versions).toEqual(graph.versions);
  });
});
