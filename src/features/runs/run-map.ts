import type { AgentNode } from "@/features/graphs/model";
import {
  type RunTarget,
  hiltAnchor,
  taskAnchor,
} from "@/features/runs/anchors";
import {
  type RunContext,
  findAgent,
  findStep,
  primarySteps,
  stepAgent,
  stepTitle,
} from "@/features/runs/context";
import { formatMinutes, stepElapsed } from "@/features/runs/format";
import type { RunAgent, RunState } from "@/features/runs/model";
import { nextColumnLabel } from "@/features/runs/narration";
import { countAgents } from "@/features/runs/phrases";
import type { RouteColumn } from "@/features/runs/route";
import { type StepPhase, stepPhase } from "@/features/runs/status";
import { formatCost } from "@/lib/format";
import { formatCount } from "@/lib/plural";
import { FILE_FORMS } from "@/lib/word-forms";

/** Состояние узла на карте запуска. */
export type NodeState =
  "todo" | "running" | "waiting" | "paused" | "stopped" | "done";

const NODE_STATE: Record<StepPhase, NodeState> = {
  running: "running",
  paused: "paused",
  stopped: "stopped",
  asking: "waiting",
  done: "done",
};

export function stepNodeState(state: RunState, stepId: string): NodeState {
  const phase = stepPhase(state, stepId);
  return phase ? NODE_STATE[phase] : "todo";
}

/** Узел карты: вход, агент, HILT или выход. */
export type MapNode = {
  key: string;
  kind: "input" | "agent" | "hilt" | "output";
  title: string;
  caption: string;
  /** Время и стоимость готового шага или сколько идёт работающий. */
  meta: string;
  state: NodeState;
  agent?: RunAgent;
  offGraph: boolean;
  target: RunTarget | null;
};

export type MapRow =
  | { kind: "node"; node: MapNode }
  | {
      kind: "parallel";
      key: string;
      label: string;
      caption: string;
      started: boolean;
      nodes: MapNode[];
    };

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Подпись на карте: своя у шага, иначе у узла, иначе роль агента. */
function captionOf(
  context: RunContext,
  stepId: string | undefined,
  agentNode: AgentNode
): string {
  const { captions } = context.chat;
  return (
    (stepId && captions[stepId]) ||
    captions[agentNode.id] ||
    lowerFirst(agentNode.role)
  );
}

/** «ждёт входы: 1 из 3», если предыдущий параллельный этап ещё идёт. */
export function pendingInputs(
  context: RunContext,
  state: RunState,
  columnIndex: number
): string | null {
  const previous = context.columns[columnIndex - 1];
  if (previous?.kind !== "agents" || previous.agents.length < 2) return null;
  const steps = primarySteps(context, columnIndex - 1);
  if (!steps.some((step) => state.steps[step.id])) return null;
  const done = steps.filter(
    (step) => state.steps[step.id]?.status === "done"
  ).length;
  return `ждёт входы: ${done} из ${previous.agents.length}`;
}

function stepMeta(
  context: RunContext,
  state: RunState,
  stepId: string
): string {
  const run = state.steps[stepId];
  if (!run) return "";
  if (run.status !== "done") return stepElapsed(state, stepId);
  const stats = findStep(context, stepId).stats;
  return stats
    ? `${formatMinutes(stats.minutes)} · ${formatCost(stats.costRub)}`
    : "";
}

function graphAgentNode(
  context: RunContext,
  state: RunState,
  agentNode: AgentNode,
  columnIndex: number
): MapNode {
  const step = primarySteps(context, columnIndex).find(
    (candidate) => candidate.nodeId === agentNode.id
  );
  const started = step && state.steps[step.id];
  const nodeState = step ? stepNodeState(state, step.id) : "todo";
  const caption =
    nodeState === "waiting"
      ? "задал вопрос"
      : (!started && pendingInputs(context, state, columnIndex)) ||
        captionOf(context, step?.id, agentNode);
  return {
    key: agentNode.id,
    kind: "agent",
    title: agentNode.name,
    caption,
    meta: step ? stepMeta(context, state, step.id) : "",
    state: nodeState,
    agent: context.chat.agents.find((agent) => agent.id === agentNode.id),
    offGraph: false,
    target: started ? { kind: "history", stepId: step.id } : null,
  };
}

/** Повтор узла или агент вне графа: отдельная строка после колонки. */
function extraStepNode(
  context: RunContext,
  state: RunState,
  stepId: string
): MapNode {
  const step = findStep(context, stepId);
  const caption = context.chat.captions[stepId];
  const offGraph = !step.nodeId;
  return {
    key: stepId,
    kind: "agent",
    title: stepTitle(context, stepId),
    caption: offGraph
      ? `вне графа · ${caption ?? "по запросу"}`
      : (caption ??
        (step.repeat === "rework"
          ? "доработка по решению HILT"
          : "повтор по плану")),
    meta: stepMeta(context, state, stepId),
    state: stepNodeState(state, stepId),
    agent: stepAgent(context, stepId),
    offGraph,
    target: { kind: "history", stepId },
  };
}

/** Последняя остановка на HILT: её решение и есть состояние узла. */
export function latestVisit(state: RunState, nodeId: string) {
  const visitId = Object.keys(state.visits).findLast(
    (id) => state.visits[id]!.nodeId === nodeId
  );
  return visitId ? { visitId, visit: state.visits[visitId]! } : null;
}

export function hiltNodeState(state: RunState, nodeId: string): NodeState {
  const latest = latestVisit(state, nodeId);
  if (!latest) return "todo";
  return latest.visit.decision ? "done" : "waiting";
}

function hiltNode(
  context: RunContext,
  state: RunState,
  column: Extract<RouteColumn, { kind: "hilt" }>,
  columnIndex: number
): MapNode {
  const latest = latestVisit(state, column.node.id);
  const decision = latest?.visit.decision;
  const caption = decision
    ? `вы выбрали «${column.choices[decision.routeIndex]?.label}»`
    : latest
      ? "HILT · решаете вы"
      : (pendingInputs(context, state, columnIndex) ??
        upcomingHiltCaption(context, columnIndex));
  const anchor = latest && hiltAnchor(state, latest.visitId);
  return {
    key: column.node.id,
    kind: "hilt",
    title: column.node.name,
    caption,
    meta: "",
    state: hiltNodeState(state, column.node.id),
    offGraph: false,
    target: anchor ? { kind: "feed", anchor } : null,
  };
}

/** HILT, до которого граф ещё не дошёл: «HILT после Рецензента · решаете вы». */
function upcomingHiltCaption(context: RunContext, columnIndex: number): string {
  const previous = context.columns[columnIndex - 1];
  return previous?.kind === "agents" && previous.agents.length === 1
    ? `HILT после ${findAgent(context, previous.agents[0]!.id).genitive} · решаете вы`
    : "HILT · решаете вы";
}

function terminalNode(
  context: RunContext,
  state: RunState,
  column: Extract<RouteColumn, { kind: "input" | "output" }>,
  columnIndex: number
): MapNode {
  if (column.kind === "output") {
    return {
      key: column.nodeId,
      kind: "output",
      title: "Выход",
      caption: context.chat.output,
      meta: "",
      state: state.position >= columnIndex ? "done" : "todo",
      offGraph: false,
      target: null,
    };
  }
  const task = state.feed.find((event) => event.kind === "user");
  const files = task?.kind === "user" ? (task.files?.length ?? 0) : 0;
  const anchor = taskAnchor(state);
  return {
    key: column.nodeId,
    kind: "input",
    title: "Вход",
    caption: files ? `задание и ${formatCount(files, FILE_FORMS)}` : "задание",
    meta: "",
    state: "done",
    offGraph: false,
    target: anchor ? { kind: "feed", anchor } : null,
  };
}

function parallelCaption(
  context: RunContext,
  state: RunState,
  columnIndex: number,
  count: number
): string {
  const started = primarySteps(context, columnIndex).some(
    (step) => state.steps[step.id]
  );
  return started
    ? stageProgress(context, state, columnIndex)
    : `${countAgents(count)} · ${nextColumnLabel(context, columnIndex)} ждёт всех`;
}

/** Сколько агентов параллельного этапа готово: «готово 1 из 3 · HILT ждёт всех». */
export function stageProgress(
  context: RunContext,
  state: RunState,
  columnIndex: number
): string {
  const steps = primarySteps(context, columnIndex);
  const done = steps.filter(
    (step) => state.steps[step.id]?.status === "done"
  ).length;
  return done === steps.length
    ? `все ${steps.length} готовы`
    : `готово ${done} из ${steps.length} · ${nextColumnLabel(context, columnIndex)} ждёт всех`;
}

/** Повторы и вызовы вне графа, начатые, когда граф стоял на колонке. */
function extraStepsAt(
  context: RunContext,
  state: RunState,
  columnIndex: number
): string[] {
  return Object.keys(state.steps).filter((stepId) => {
    const step = findStep(context, stepId);
    return (
      (step.repeat || !step.nodeId) &&
      state.steps[stepId]!.column === columnIndex
    );
  });
}

/**
 * Карта запуска сверху вниз: колонки графа, параллельные этапы блоком,
 * повторы и вызовы вне графа — там, где граф стоял, когда они начались.
 */
export function buildRunMap(context: RunContext, state: RunState): MapRow[] {
  return context.columns.flatMap((column, index): MapRow[] => {
    const extras = extraStepsAt(context, state, index).map(
      (stepId): MapRow => ({
        kind: "node",
        node: extraStepNode(context, state, stepId),
      })
    );
    switch (column.kind) {
      case "input":
      case "output":
        return [
          { kind: "node", node: terminalNode(context, state, column, index) },
          ...extras,
        ];
      case "hilt":
        return [
          { kind: "node", node: hiltNode(context, state, column, index) },
          ...extras,
        ];
      case "agents": {
        const nodes = column.agents.map((agent) =>
          graphAgentNode(context, state, agent, index)
        );
        if (nodes.length === 1) {
          return [{ kind: "node", node: nodes[0]! }, ...extras];
        }
        return [
          {
            kind: "parallel",
            key: `stage-${column.stage.id}`,
            label: `Параллельно · этап ${column.stage.id}`,
            caption: parallelCaption(context, state, index, nodes.length),
            started: nodes.some((node) => node.state !== "todo"),
            nodes,
          },
          ...extras,
        ];
      }
    }
  });
}
