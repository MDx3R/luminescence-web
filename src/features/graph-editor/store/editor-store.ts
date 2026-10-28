import {
  applyEdgeChanges,
  applyNodeChanges,
  type EdgeChange,
  type NodeChange,
} from "@xyflow/react";
import { createStore } from "zustand";

import {
  type AgentNodeData,
  type EditorEdge,
  type EditorNode,
  toFlowEdges,
  toFlowNodes,
} from "@/features/graph-editor/model/flow";
import type {
  Graph,
  GraphSettings,
  GraphVersion,
  OrchestratorSettings,
  Stage,
} from "@/features/graphs/model";
import type { AvatarColor } from "@/lib/avatar";

export type InspectorTab = "node" | "graph" | "chats";

export type EditorState = {
  graphId: string;
  graphName: string;
  avatar: AvatarColor;
  runFolder: Graph["runFolder"];
  settings: GraphSettings;
  versions: GraphVersion[];
  stages: Stage[];
  nodes: EditorNode[];
  edges: EditorEdge[];
  /** Этап, узлы которого выделены; null — показаны все этапы. */
  focusedStageId: number | null;
  showStageFrames: boolean;
  inspectorOpen: boolean;
  inspectorTab: InspectorTab;
  /** Есть изменения, не сохранённые в новую версию графа. */
  dirty: boolean;

  applyNodeChanges: (changes: NodeChange<EditorNode>[]) => void;
  applyEdgeChanges: (changes: EdgeChange<EditorEdge>[]) => void;
  updateAgent: (id: string, patch: Partial<AgentNodeData>) => void;
  setAvatar: (avatar: AvatarColor) => void;
  updateSettings: (patch: Partial<GraphSettings>) => void;
  updateOrchestrator: (patch: Partial<OrchestratorSettings>) => void;
  toggleStageFocus: (stageId: number) => void;
  clearStageFocus: () => void;
  toggleStageFrames: () => void;
  toggleInspector: () => void;
  setInspectorTab: (tab: InspectorTab) => void;
  save: () => void;
};

export type EditorStore = ReturnType<typeof createEditorStore>;

/** Изменения, которые меняют сам граф, а не только вид холста. */
const EDITING_CHANGES = new Set<NodeChange["type"]>([
  "position",
  "add",
  "remove",
]);

export function createEditorStore(graph: Graph) {
  const nodes = toFlowNodes(graph);
  // Как в макете: при открытии выбран первый агент графа.
  const firstAgent = nodes.find((node) => node.type === "agent");

  return createStore<EditorState>()((set) => ({
    graphId: graph.id,
    graphName: graph.name,
    avatar: graph.avatar,
    runFolder: graph.runFolder,
    settings: graph.settings,
    versions: graph.versions,
    stages: graph.stages,
    nodes: nodes.map((node) =>
      node === firstAgent ? { ...node, selected: true } : node
    ),
    edges: toFlowEdges(graph),
    focusedStageId: null,
    showStageFrames: true,
    inspectorOpen: true,
    inspectorTab: "node",
    dirty: false,

    applyNodeChanges: (changes) =>
      set((state) => ({
        nodes: applyNodeChanges(changes, state.nodes),
        dirty:
          state.dirty ||
          changes.some((change) => EDITING_CHANGES.has(change.type)),
      })),
    applyEdgeChanges: (changes) =>
      set((state) => ({
        edges: applyEdgeChanges(changes, state.edges),
        dirty:
          state.dirty || changes.some((change) => change.type !== "select"),
      })),
    updateAgent: (id, patch) =>
      set((state) => {
        const agent = state.nodes.find((node) => node.id === id);
        if (agent?.type !== "agent") return state;
        const changed = Object.entries(patch).some(
          ([key, value]) => agent.data[key as keyof AgentNodeData] !== value
        );
        if (!changed) return state;
        return {
          nodes: state.nodes.map((node) =>
            node === agent
              ? { ...agent, data: { ...agent.data, ...patch } }
              : node
          ),
          dirty: true,
        };
      }),
    setAvatar: (avatar) =>
      set((state) =>
        state.avatar.color === avatar.color ? state : { avatar, dirty: true }
      ),
    updateSettings: (patch) =>
      set((state) => ({
        settings: { ...state.settings, ...patch },
        dirty: true,
      })),
    updateOrchestrator: (patch) =>
      set((state) => ({
        settings: {
          ...state.settings,
          orchestrator: { ...state.settings.orchestrator, ...patch },
        },
        dirty: true,
      })),
    toggleStageFocus: (stageId) =>
      set((state) => ({
        focusedStageId: state.focusedStageId === stageId ? null : stageId,
      })),
    clearStageFocus: () => set({ focusedStageId: null }),
    toggleStageFrames: () =>
      set((state) => ({ showStageFrames: !state.showStageFrames })),
    toggleInspector: () =>
      set((state) => ({ inspectorOpen: !state.inspectorOpen })),
    setInspectorTab: (tab) => set({ inspectorTab: tab, inspectorOpen: true }),
    // Сохранение — новая версия графа: с ней начнутся следующие запуски.
    save: () =>
      set((state) =>
        state.dirty
          ? {
              dirty: false,
              versions: [
                {
                  number: (state.versions[0]?.number ?? 0) + 1,
                  note: "Сохранено в редакторе",
                  runs: 0,
                },
                ...state.versions,
              ],
            }
          : state
      ),
  }));
}
