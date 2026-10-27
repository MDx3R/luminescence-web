import type { Graph } from "@/features/graphs/model";
import type {
  RunAgent,
  RunChat,
  RunState,
  RunStep,
  StepRun,
} from "@/features/runs/model";
import {
  type RouteColumn,
  columnNodeIds,
  columnOf,
  routeColumns,
  stageLabel,
} from "@/features/runs/route";

/** Неизменная часть запуска: сценарий чата и маршрут графа. */
export type RunContext = {
  chat: RunChat;
  graph: Graph;
  columns: RouteColumn[];
};

export function createRunContext(chat: RunChat, graph: Graph): RunContext {
  return { chat, graph, columns: routeColumns(graph) };
}

export function findStep(context: RunContext, stepId: string): RunStep {
  const step = context.chat.steps.find((candidate) => candidate.id === stepId);
  if (!step) throw new Error(`Нет шага ${stepId}`);
  return step;
}

export function findAgent(context: RunContext, agentId: string): RunAgent {
  const agent = context.chat.agents.find(
    (candidate) => candidate.id === agentId
  );
  if (!agent) throw new Error(`Нет агента ${agentId}`);
  return agent;
}

export function stepAgent(context: RunContext, stepId: string): RunAgent {
  return findAgent(context, findStep(context, stepId).agentId);
}

const REPEAT_LABEL = { rework: "доработка", rerun: "повтор" } as const;

/** Имя шага в ленте и списках: «Аналитик литературы · доработка». */
export function stepTitle(context: RunContext, stepId: string): string {
  const step = findStep(context, stepId);
  const name = findAgent(context, step.agentId).name;
  return step.repeat ? `${name} · ${REPEAT_LABEL[step.repeat]}` : name;
}

/** Этап шага по графу: «этап 2»; у шага вне графа его нет. */
export function stepStage(context: RunContext, stepId: string): string | null {
  const nodeId = findStep(context, stepId).nodeId;
  if (!nodeId) return null;
  const column = context.columns[columnOf(context.columns, nodeId)];
  return column?.kind === "agents" ? stageLabel(column.stage) : null;
}

/** Первые проходы узлов колонки: их запускает сам граф, а не HILT или план. */
export function primarySteps(
  context: RunContext,
  columnIndex: number
): RunStep[] {
  const column = context.columns[columnIndex];
  if (!column) return [];
  const nodeIds = columnNodeIds(column);
  return context.chat.steps.filter(
    (step) => !step.repeat && step.nodeId && nodeIds.includes(step.nodeId)
  );
}

/**
 * Параллельный этап, в котором идёт шаг: колонка из нескольких агентов.
 * Повторы и шаги вне графа в параллельный этап не входят.
 */
export function parallelColumnOf(
  context: RunContext,
  stepId: string
): number | null {
  const step = findStep(context, stepId);
  if (step.repeat || !step.nodeId) return null;
  const index = columnOf(context.columns, step.nodeId);
  const column = context.columns[index];
  return column?.kind === "agents" && column.agents.length > 1 ? index : null;
}

/** Состояние к открытию чата: начатые шаги получают колонку и минуту начала. */
export function createRunState(context: RunContext): RunState {
  const initial = context.chat.state;
  const steps: Record<string, StepRun> = {};
  for (const [stepId, run] of Object.entries(initial.steps)) {
    const step = findStep(context, stepId);
    steps[stepId] = {
      ...run,
      column: step.nodeId
        ? columnOf(context.columns, step.nodeId)
        : initial.position,
      startedAt: initial.clock - (step.elapsedMinutes ?? 0),
    };
  }
  return {
    feed: initial.feed,
    steps,
    notes: {},
    visits: initial.visits,
    plans: {},
    confirms: {},
    completed: initial.completed,
    position: initial.position,
    clock: initial.clock,
    paused: false,
    stopped: false,
    sequence: 0,
  };
}
