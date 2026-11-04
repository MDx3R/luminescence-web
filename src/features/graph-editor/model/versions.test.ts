import { describe, expect, it } from "vitest";

import {
  describeChanges,
  type GraphSnapshot,
  takeSnapshot,
} from "@/features/graph-editor/model/versions";
import { createEditorStore } from "@/features/graph-editor/store/editor-store";
import { COURSEWORK_GRAPH_ID, GRAPHS } from "@/mocks/graphs";

const graph = GRAPHS.find((candidate) => candidate.id === COURSEWORK_GRAPH_ID)!;

function snapshotOf(store: ReturnType<typeof createEditorStore>) {
  return takeSnapshot(store.getState());
}

describe("graph versions", () => {
  it("finds no changes between equal snapshots", () => {
    const store = createEditorStore(graph);
    expect(describeChanges(snapshotOf(store), snapshotOf(store))).toEqual([]);
  });

  it("describes renamed agents, moved nodes and settings", () => {
    const store = createEditorStore(graph);
    const before = snapshotOf(store);
    store.getState().updateAgent("writer", { name: "Автор" });
    store
      .getState()
      .applyNodeChanges([
        { type: "position", id: "methodologist", position: { x: 0, y: 0 } },
      ]);
    store.getState().updateSettings({ description: "Новое описание" });
    expect(describeChanges(before, snapshotOf(store))).toEqual([
      "Агент «Писатель» переименован в «Автор»",
      "Перемещено: 1 узел",
      "Изменено описание",
    ]);
  });

  it("describes added and removed nodes", () => {
    const store = createEditorStore(graph);
    const before = snapshotOf(store);
    const after: GraphSnapshot = {
      ...before,
      nodes: before.nodes.filter((node) => node.id !== "reviewer"),
    };
    expect(describeChanges(before, after)).toContain(
      "Удалён агент «Рецензент»"
    );
    expect(describeChanges(after, before)).toContain(
      "Добавлен агент «Рецензент»"
    );
  });
});

describe("editor store versions", () => {
  it("keeps the opened version and versions saved in the session", () => {
    const store = createEditorStore(graph);
    const latest = graph.versions[0]?.number ?? 0;
    expect(Object.keys(store.getState().snapshots)).toEqual([String(latest)]);
    store.getState().updateAgent("writer", { name: "Автор" });
    store.getState().save();
    expect(store.getState().snapshots[latest + 1]).toBeDefined();
  });

  it("restores a version into the draft and undoes it", () => {
    const store = createEditorStore(graph);
    const latest = graph.versions[0]?.number ?? 0;
    store.getState().updateAgent("writer", { name: "Автор" });
    const undo = store.getState().restoreVersion(latest);
    expect(store.getState().dirty).toBe(false);
    expect(
      store.getState().nodes.find((node) => node.id === "writer")?.data
    ).toMatchObject({ name: "Писатель" });
    undo?.();
    expect(store.getState().dirty).toBe(true);
    expect(
      store.getState().nodes.find((node) => node.id === "writer")?.data
    ).toMatchObject({ name: "Автор" });
  });

  it("cannot restore a version without its content", () => {
    const store = createEditorStore(graph);
    const oldest = graph.versions.at(-1)?.number ?? 0;
    expect(store.getState().restoreVersion(oldest)).toBeNull();
  });
});
