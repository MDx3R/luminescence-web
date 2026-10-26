import { type Edge, MarkerType, type Node } from "@xyflow/react";

import { CANVAS_COLORS } from "@/features/graph-editor/model/canvas-colors";
import { NODE_SIZE } from "@/features/graph-editor/model/layout";
import type {
  AgentNode,
  Graph,
  GraphNode,
  HiltNode,
  Stage,
  TerminalNode,
  ToolNode,
} from "@/features/graphs/model";

/** Идентификаторы портов узлов. */
export const HANDLE = {
  in: "in",
  out: "out",
  reworkIn: "rework-in",
  reworkOut: "rework-out",
  toolPort: (toolId: string) => `tool:${toolId}`,
  agentPort: "agent",
} as const;

type DataOf<T extends GraphNode> = Omit<T, "kind" | "id" | "position">;

export type AgentNodeData = DataOf<AgentNode> & {
  /** Подключённые инструменты по порядку портов. */
  toolIds: string[];
};
export type HiltNodeData = DataOf<HiltNode>;
export type ToolNodeData = DataOf<ToolNode>;
export type TerminalNodeData = DataOf<TerminalNode>;
export type StageFrameData = { stage: Stage; highlighted: boolean };

export type AgentFlowNode = Node<AgentNodeData, "agent">;
export type HiltFlowNode = Node<HiltNodeData, "hilt">;
export type ToolFlowNode = Node<ToolNodeData, "tool">;
/** Не "input"/"output": под эти имена у xyflow есть встроенные стили. */
export type InputFlowNode = Node<TerminalNodeData, "graphInput">;
export type OutputFlowNode = Node<TerminalNodeData, "graphOutput">;
export type StageFrameFlowNode = Node<StageFrameData, "stageFrame">;

/** Узлы графа, которые редактирует пользователь. */
export type EditorNode =
  AgentFlowNode | HiltFlowNode | ToolFlowNode | InputFlowNode | OutputFlowNode;

/** Всё, что рисуется на холсте: узлы графа и рамки этапов под ними. */
export type CanvasNode = EditorNode | StageFrameFlowNode;

export type HandoffEdgeData = { label?: string };
export type ReworkEdgeData = { label: string; arcHeight: number };

/** У рёбер xyflow тип необязателен; здесь он обязателен для сужения. */
type TypedEdge<
  Data extends Record<string, unknown>,
  Type extends string,
> = Edge<Data, Type> & { type: Type };

export type HandoffFlowEdge = TypedEdge<HandoffEdgeData, "handoff">;
export type ReworkFlowEdge = TypedEdge<ReworkEdgeData, "rework">;
/** Пунктир от агента к его инструменту. */
export type ConnectionFlowEdge = TypedEdge<Record<string, never>, "connection">;

export type EditorEdge = HandoffFlowEdge | ReworkFlowEdge | ConnectionFlowEdge;

function dataOf<T extends GraphNode>({ kind, id, position, ...data }: T) {
  return data;
}

function toFlowNode(node: GraphNode, graph: Graph): EditorNode {
  const { id, position } = node;
  const size = NODE_SIZE[node.kind];
  const base = { id, position, width: size.width, height: size.height };

  switch (node.kind) {
    case "agent": {
      const toolIds = graph.nodes
        .filter(
          (other): other is ToolNode =>
            other.kind === "tool" && other.agentId === id
        )
        .map((tool) => tool.id);
      return { ...base, type: "agent", data: { ...dataOf(node), toolIds } };
    }
    case "hilt":
      return { ...base, type: "hilt", data: dataOf(node) };
    case "tool":
      return { ...base, type: "tool", data: dataOf(node) };
    case "input":
      return { ...base, type: "graphInput", data: dataOf(node) };
    case "output":
      return { ...base, type: "graphOutput", data: dataOf(node) };
  }
}

export function toFlowNodes(graph: Graph): EditorNode[] {
  return graph.nodes.map((node) => toFlowNode(node, graph));
}

/** Наконечники стрелок задаются на ребре: у доработки свой цвет. */
function arrowTo(color: string): Edge["markerEnd"] {
  return { type: MarkerType.ArrowClosed, width: 14, height: 14, color };
}

export function toFlowEdges(graph: Graph): EditorEdge[] {
  const connections: ConnectionFlowEdge[] = graph.nodes
    .filter((node): node is ToolNode => node.kind === "tool")
    .map((tool) => ({
      id: `${tool.agentId}~${tool.id}`,
      type: "connection",
      source: tool.agentId,
      sourceHandle: HANDLE.toolPort(tool.id),
      target: tool.id,
      targetHandle: HANDLE.agentPort,
      data: {},
    }));

  const flowEdges = graph.edges.map((edge): EditorEdge => {
    if (edge.kind === "rework") {
      return {
        id: edge.id,
        type: "rework",
        source: edge.source,
        sourceHandle: HANDLE.reworkOut,
        target: edge.target,
        targetHandle: HANDLE.reworkIn,
        markerEnd: arrowTo(CANVAS_COLORS.rework),
        data: { label: edge.label, arcHeight: edge.arcHeight },
      };
    }
    return {
      id: edge.id,
      type: "handoff",
      source: edge.source,
      sourceHandle: HANDLE.out,
      target: edge.target,
      targetHandle: HANDLE.in,
      markerEnd: arrowTo(CANVAS_COLORS.edge),
      data: { label: edge.label },
    };
  });

  return [...connections, ...flowEdges];
}

export type StageResolver = (node: EditorNode) => number | null;

/**
 * Этапы узлов. Инструмент своего этапа не хранит и берёт этап агента, чтобы
 * переносился вместе с ним; у Входа и Выхода этапа нет.
 */
export function createStageResolver(nodes: EditorNode[]): StageResolver {
  const agentStages = new Map<string, number>();
  for (const node of nodes) {
    if (node.type === "agent") agentStages.set(node.id, node.data.stageId);
  }

  return (node) => {
    switch (node.type) {
      case "agent":
      case "hilt":
        return node.data.stageId;
      case "tool":
        return agentStages.get(node.data.agentId) ?? null;
      case "graphInput":
      case "graphOutput":
        return null;
    }
  };
}

/** Пока у узла есть ошибка конфигурации, запуск графа заблокирован. */
export function hasIssue(node: EditorNode): boolean {
  return node.type === "tool" && Boolean(node.data.issue);
}
