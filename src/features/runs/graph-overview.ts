import {
  type RunTarget,
  hiltAnchor,
  taskAnchor,
} from "@/features/runs/anchors";
import { type RunContext, findStep, stepAgent } from "@/features/runs/context";
import { formatMinutes } from "@/features/runs/format";
import type { RunAgent, RunState } from "@/features/runs/model";
import { columnNodeIds } from "@/features/runs/route";
import {
  type NodeState,
  hiltNodeState,
  latestVisit,
  pendingInputs,
  stepNodeState,
} from "@/features/runs/run-map";

/*
 * «Весь граф» поверх чата: колонки маршрута слева направо, состояние
 * узлов — этого чата. Только просмотр.
 */

export const OVERVIEW_NODE_HEIGHT = 52;
const AGENT_WIDTH = 128;
const HILT_WIDTH = 124;
const TERMINAL_WIDTH = 100;
const COLUMN_GAP = 12;
const PADDING_X = 20;
/** Ось колонок и шаг между параллельными агентами по вертикали. */
const AXIS_Y = 182;
const PARALLEL_STEP_Y = 86;
/** Высота дуг доработки над узлами. */
const REWORK_ARC_Y = 30;
const PARALLEL_PADDING = 10;
const OVERVIEW_HEIGHT = 370;

export type OverviewNode = {
  key: string;
  kind: "input" | "agent" | "hilt" | "output";
  name: string;
  status: string;
  state: NodeState;
  agent?: RunAgent;
  x: number;
  y: number;
  width: number;
  target: RunTarget | null;
};

/** Передача: пройдена, идёт сейчас, следующая или впереди. */
export type EdgeTone = "passed" | "current" | "next" | "ahead" | "rework";

export type OverviewEdge = {
  key: string;
  path: string;
  tone: EdgeTone;
  /** Доработка, которую выбрали в этом чате. */
  chosen?: boolean;
};

export type OverviewBox = {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  count: number;
};

export type OverviewLabel = { key: string; x: number; text: string };

export type OffGraphStep = {
  stepId: string;
  agent: RunAgent;
  done: boolean;
};

export type GraphOverview = {
  width: number;
  height: number;
  nodes: OverviewNode[];
  edges: OverviewEdge[];
  boxes: OverviewBox[];
  labels: OverviewLabel[];
  offGraph: OffGraphStep[];
};

/** Последний шаг узла: доработка или повтор показывают узел заново. */
function latestStepOf(
  context: RunContext,
  state: RunState,
  nodeId: string
): string | undefined {
  return Object.keys(state.steps).findLast(
    (stepId) => findStep(context, stepId).nodeId === nodeId
  );
}

function statusText(
  context: RunContext,
  node: Pick<OverviewNode, "kind" | "state">,
  stepId: string | undefined,
  pending: string | null
): string {
  switch (node.state) {
    case "done": {
      const stats = stepId ? findStep(context, stepId).stats : undefined;
      return stats ? `готово · ${formatMinutes(stats.minutes)}` : "готово";
    }
    case "running":
      return "работает";
    case "waiting":
      return node.kind === "hilt" ? "ждёт вас" : "ждёт ответа";
    case "paused":
      return "пауза";
    case "stopped":
      return "остановлен";
    case "todo":
      return pending ?? "не начат";
  }
}

function nodeWidth(kind: OverviewNode["kind"]): number {
  if (kind === "agent") return AGENT_WIDTH;
  return kind === "hilt" ? HILT_WIDTH : TERMINAL_WIDTH;
}

function edgeTone(from: NodeState, to: NodeState): EdgeTone {
  if (from !== "done") return "ahead";
  if (to === "done") return "passed";
  return to === "todo" ? "next" : "current";
}

export function buildGraphOverview(
  context: RunContext,
  state: RunState
): GraphOverview {
  const nodes: OverviewNode[] = [];
  const columns: OverviewNode[][] = [];
  let x = PADDING_X;

  context.columns.forEach((column, index) => {
    const ids = columnNodeIds(column);
    const kind =
      column.kind === "agents"
        ? "agent"
        : (column.kind as OverviewNode["kind"]);
    const width = nodeWidth(kind);
    const placed = ids.map((nodeId, row): OverviewNode => {
      const y =
        AXIS_Y +
        (row - (ids.length - 1) / 2) * PARALLEL_STEP_Y -
        OVERVIEW_NODE_HEIGHT / 2;
      const base = { key: nodeId, kind, x, y, width };
      switch (column.kind) {
        case "input": {
          const anchor = taskAnchor(state);
          return {
            ...base,
            name: "Вход",
            status: "готово",
            state: "done",
            target: anchor ? { kind: "feed", anchor } : null,
          };
        }
        case "output": {
          const reached = state.position >= index;
          return {
            ...base,
            name: "Выход",
            status: reached ? "готово" : "не начат",
            state: reached ? "done" : "todo",
            target: null,
          };
        }
        case "hilt": {
          const nodeState = hiltNodeState(state, nodeId);
          const latest = latestVisit(state, nodeId);
          const anchor = latest ? hiltAnchor(state, latest.visitId) : null;
          return {
            ...base,
            name: column.node.name,
            state: nodeState,
            status: statusText(
              context,
              { kind, state: nodeState },
              undefined,
              pendingInputs(context, state, index)
            ),
            target: anchor ? { kind: "feed", anchor } : null,
          };
        }
        case "agents": {
          const stepId = latestStepOf(context, state, nodeId);
          const nodeState = stepId ? stepNodeState(state, stepId) : "todo";
          const agentNode = column.agents[row]!;
          return {
            ...base,
            name: agentNode.name,
            agent: context.chat.agents.find((agent) => agent.id === nodeId),
            state: nodeState,
            status: statusText(
              context,
              { kind, state: nodeState },
              stepId,
              pendingInputs(context, state, index)
            ),
            target: stepId ? { kind: "history", stepId } : null,
          };
        }
      }
    });
    nodes.push(...placed);
    columns.push(placed);
    x += width + COLUMN_GAP;
  });

  const edges: OverviewEdge[] = columns.slice(1).flatMap((column, index) =>
    columns[index]!.flatMap((from) =>
      column.map((to) => {
        const startX = from.x + from.width;
        const startY = from.y + OVERVIEW_NODE_HEIGHT / 2;
        const endY = to.y + OVERVIEW_NODE_HEIGHT / 2;
        const middle = (startX + to.x) / 2;
        return {
          key: `${from.key}→${to.key}`,
          path: `M${startX} ${startY} C${middle} ${startY}, ${middle} ${endY}, ${to.x} ${endY}`,
          tone: edgeTone(from.state, to.state),
        };
      })
    )
  );

  const labels: OverviewLabel[] = [];
  for (const column of context.columns) {
    if (column.kind !== "hilt") continue;
    const hilt = nodes.find((node) => node.key === column.node.id)!;
    const fromX = hilt.x + hilt.width / 2;
    // Одна подпись на HILT: над самой широкой дугой, чтобы подписи не слипались.
    let widestX: number | null = null;
    column.choices.forEach((choice, choiceIndex) => {
      const target = nodes.find((node) => node.key === choice.reworkNodeId);
      if (!target) return;
      const toX = target.x + target.width / 2;
      const chosen = Object.values(state.visits).some(
        (visit) =>
          visit.nodeId === column.node.id &&
          visit.decision?.routeIndex === choiceIndex
      );
      edges.push({
        key: `${hilt.key}↩${target.key}`,
        path: `M${fromX} ${hilt.y} C${fromX} ${REWORK_ARC_Y}, ${toX} ${REWORK_ARC_Y}, ${toX} ${target.y}`,
        tone: "rework",
        chosen,
      });
      if (widestX === null || toX < widestX) widestX = toX;
    });
    if (widestX !== null) {
      labels.push({
        key: `${hilt.key}↩`,
        x: (fromX + widestX) / 2,
        text: "на доработку",
      });
    }
  }

  const boxes = columns
    .filter((column) => column.length > 1)
    .map((column): OverviewBox => {
      const first = column[0]!;
      const last = column.at(-1)!;
      return {
        key: first.key,
        x: first.x - PARALLEL_PADDING,
        y: first.y - PARALLEL_PADDING,
        width: first.width + PARALLEL_PADDING * 2,
        height: last.y + OVERVIEW_NODE_HEIGHT - first.y + PARALLEL_PADDING * 2,
        count: column.length,
      };
    });

  const offGraph = Object.keys(state.steps)
    .filter((stepId) => !findStep(context, stepId).nodeId)
    .map((stepId) => ({
      stepId,
      agent: stepAgent(context, stepId),
      done: state.steps[stepId]!.status === "done",
    }));

  return {
    width: x - COLUMN_GAP + PADDING_X,
    height: OVERVIEW_HEIGHT,
    nodes,
    edges,
    boxes,
    labels,
    offGraph,
  };
}
