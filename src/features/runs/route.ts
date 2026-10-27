import type {
  AgentNode,
  Graph,
  GraphNode,
  HiltNode,
  Stage,
} from "@/features/graphs/model";

/** Выбор на HILT: одобрить и идти дальше или вернуть узлу на доработку. */
export type RouteChoice = {
  label: string;
  kind: "approve" | "rework";
  /** Куда ведёт выбор, как его видит пользователь: «Методолог». */
  targetLabel: string;
  /** Узел, который получит доработку. */
  reworkNodeId?: string;
};

/**
 * Колонка маршрута: узлы, через которые граф проходит одновременно.
 * Несколько агентов в колонке работают параллельно, а следующая колонка
 * ждёт их всех.
 */
export type RouteColumn =
  | { kind: "input"; nodeId: string }
  | { kind: "output"; nodeId: string }
  | { kind: "agents"; stage: Stage; agents: AgentNode[] }
  | { kind: "hilt"; node: HiltNode; choices: RouteChoice[] };

/** Колонки графа слева направо: по самому длинному пути передачи от входа. */
export function routeColumns(graph: Graph): RouteColumn[] {
  const nodes = graph.nodes.filter((node) => node.kind !== "tool");
  const handoffs = graph.edges.filter((edge) => edge.kind === "handoff");
  const depth = new Map<string, number>();
  const waiting = new Map(nodes.map((node) => [node.id, 0]));
  for (const edge of handoffs) {
    waiting.set(edge.target, (waiting.get(edge.target) ?? 0) + 1);
  }
  const queue = nodes
    .filter((node) => waiting.get(node.id) === 0)
    .map((node) => node.id);
  for (const id of queue) depth.set(id, 0);
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const edge of handoffs.filter(
      (candidate) => candidate.source === id
    )) {
      depth.set(
        edge.target,
        Math.max(depth.get(edge.target) ?? 0, depth.get(id)! + 1)
      );
      const left = waiting.get(edge.target)! - 1;
      waiting.set(edge.target, left);
      if (left === 0) queue.push(edge.target);
    }
  }

  const layers: GraphNode[][] = [];
  for (const node of nodes) {
    const layer = depth.get(node.id);
    if (layer === undefined) continue;
    (layers[layer] ??= []).push(node);
  }
  return layers.map((layer) => toColumn(graph, layer));
}

function toColumn(graph: Graph, layer: GraphNode[]): RouteColumn {
  const [first] = layer;
  if (!first) throw new Error("Пустая колонка маршрута");
  switch (first.kind) {
    case "input":
    case "output":
      return { kind: first.kind, nodeId: first.id };
    case "hilt":
      return { kind: "hilt", node: first, choices: hiltChoices(graph, first) };
    case "agent": {
      const agents = layer.filter(
        (node): node is AgentNode => node.kind === "agent"
      );
      return { kind: "agents", stage: stageOf(graph, first), agents };
    }
    case "tool":
      throw new Error("Инструменты не входят в маршрут");
  }
}

/** Доработки HILT идут в том же порядке, что и дуги доработки на холсте. */
function hiltChoices(graph: Graph, hilt: HiltNode): RouteChoice[] {
  const reworkTargets = graph.edges
    .filter((edge) => edge.kind === "rework" && edge.source === hilt.id)
    .map((edge) => edge.target);
  let reworkIndex = 0;
  return hilt.routes.map((route) => ({
    label: route.label,
    kind: route.kind,
    targetLabel: route.target,
    reworkNodeId:
      route.kind === "rework" ? reworkTargets[reworkIndex++] : undefined,
  }));
}

function stageOf(graph: Graph, agent: AgentNode): Stage {
  const stage = graph.stages.find(
    (candidate) => candidate.id === agent.stageId
  );
  if (!stage) throw new Error(`Нет этапа ${agent.stageId}`);
  return stage;
}

/** Колонка, в которой стоит узел; -1, если узла нет в маршруте. */
export function columnOf(columns: RouteColumn[], nodeId: string): number {
  return columns.findIndex((column) => columnNodeIds(column).includes(nodeId));
}

export function columnNodeIds(column: RouteColumn): string[] {
  switch (column.kind) {
    case "input":
    case "output":
      return [column.nodeId];
    case "agents":
      return column.agents.map((agent) => agent.id);
    case "hilt":
      return [column.node.id];
  }
}

/** «этап 2» и «этап 2 «Литературный обзор»». */
export function stageLabel(stage: Stage, { named = false } = {}): string {
  return named ? `этап ${stage.id} «${stage.name}»` : `этап ${stage.id}`;
}
