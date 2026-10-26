import type { ChatStatus } from "@/features/folders/model";
import { type RunContext, findStep, stepAgent } from "@/features/runs/context";
import type {
  RunState,
  RunStep,
  StepRun,
  TraceEntry,
} from "@/features/runs/model";
import { countAgents } from "@/features/runs/phrases";

/** Вызов инструмента, которым агент задаёт вопрос пользователю. */
export const ASK_USER = "ask_user";

/** Как шаг выглядит сейчас: с учётом паузы и остановки всего запуска. */
export type StepPhase = "running" | "paused" | "stopped" | "asking" | "done";

export function stepPhase(state: RunState, stepId: string): StepPhase | null {
  const run = state.steps[stepId];
  if (!run) return null;
  if (run.status !== "running") return run.status;
  if (state.stopped) return "stopped";
  return state.paused ? "paused" : "running";
}

function isActive(run: StepRun): boolean {
  return run.status !== "done";
}

/** Начатые и не законченные шаги: работают, спрашивают или остановлены. */
export function activeStepIds(state: RunState): string[] {
  return Object.keys(state.steps).filter((id) => isActive(state.steps[id]!));
}

/** Шаги, которые работают или стоят на общей паузе. */
export function workingStepIds(state: RunState): string[] {
  return Object.keys(state.steps).filter(
    (id) => state.steps[id]!.status === "running"
  );
}

/** Остановка на HILT, по которой ещё нет решения. */
export function openVisitId(state: RunState): string | null {
  return (
    Object.keys(state.visits).findLast((id) => !state.visits[id]!.decision) ??
    null
  );
}

export function hiltName(context: RunContext, nodeId: string): string {
  const node = context.graph.nodes.find((candidate) => candidate.id === nodeId);
  if (node?.kind !== "hilt") throw new Error(`Нет HILT ${nodeId}`);
  return node.name;
}

/** Что ждёт пользователя: план оркестратора, вопрос агента или HILT. */
export type Waiting =
  | { kind: "plan"; planId: string }
  | { kind: "question"; stepId: string }
  | { kind: "hilt"; visitId: string };

export function findWaiting(state: RunState): Waiting | null {
  const planId = Object.keys(state.plans).find(
    (id) => state.plans[id]!.status === "proposed"
  );
  if (planId) return { kind: "plan", planId };
  const stepId = Object.keys(state.steps).find(
    (id) => state.steps[id]!.status === "asking"
  );
  if (stepId) return { kind: "question", stepId };
  const visitId = openVisitId(state);
  return visitId ? { kind: "hilt", visitId } : null;
}

/** «план оркестратора», «вопрос Методолога», «HILT «Проверка обзора»». */
export function waitingLabel(
  context: RunContext,
  state: RunState,
  waiting: Waiting
): string {
  switch (waiting.kind) {
    case "plan":
      return "план оркестратора";
    case "question":
      return `вопрос ${stepAgent(context, waiting.stepId).genitive}`;
    case "hilt":
      return `HILT «${hiltName(context, state.visits[waiting.visitId]!.nodeId)}»`;
  }
}

/** Действие в ходе работы, как его видно сейчас. */
export type TraceRow = TraceEntry & {
  /** Действие выполняется: крутится лоадер. */
  live: boolean;
  /** Последнее видимое действие незаконченного шага: длительности ещё нет. */
  current: boolean;
  /** Вопрос пользователю: ждёт ответа или отвечен. */
  ask?: { waiting: boolean };
};

function liveIndex(step: RunStep, run: StepRun): number {
  const askAt = step.question
    ? step.trace.findIndex((entry) => entry.title === ASK_USER)
    : -1;
  if (askAt === -1) return step.liveAt ?? step.trace.length - 1;
  if (run.status === "asking") return askAt;
  return run.answer === undefined ? askAt - 1 : askAt + 1;
}

/** Готовый шаг показывает весь ход, незаконченный — до текущего действия. */
export function visibleTrace(
  context: RunContext,
  state: RunState,
  stepId: string
): TraceRow[] {
  const step = findStep(context, stepId);
  const run = state.steps[stepId];
  const done = !run || run.status === "done";
  const until = done ? step.trace.length - 1 : liveIndex(step, run);
  const running = stepPhase(state, stepId) === "running";
  return step.trace.slice(0, until + 1).map((entry, index) => {
    const current = !done && index === until;
    const isAsk = entry.title === ASK_USER && Boolean(step.question);
    return {
      ...entry,
      current,
      live: current && running && !isAsk,
      ask: isAsk ? { waiting: run?.status === "asking" } : undefined,
    };
  });
}

/** Итог агента; ответ пользователя встаёт на место «{answer}». */
export function stepSummary(step: RunStep, answer: string | undefined): string {
  const summary = step.summary ?? "";
  return answer === undefined
    ? summary
    : summary.replace("{answer}", answer.toLowerCase());
}

/** Что агент делает сейчас: строка под карточкой и в списке агентов. */
export function stepActivity(
  context: RunContext,
  state: RunState,
  stepId: string
): string {
  const step = findStep(context, stepId);
  switch (stepPhase(state, stepId)) {
    case "asking":
      return "задал вопрос и ждёт вашего ответа";
    case "paused":
      return "на паузе";
    case "stopped":
      return "остановлен, напишите оркестратору, чтобы продолжить";
    case "running":
      return step.question && state.steps[stepId]?.answer !== undefined
        ? "продолжает с учётом вашего ответа…"
        : step.activity;
    default:
      return "";
  }
}

/**
 * Статус чата в дереве папок: тот же, что у обычных чатов. Остановленный
 * запуск статуса не имеет: чат просто ждёт сообщения.
 */
export function runChatStatus(
  context: RunContext,
  state: RunState
): { status: ChatStatus; reason: string } | null {
  if (state.stopped) return null;
  if (state.paused) {
    return { status: "paused", reason: "вы приостановили выполнение" };
  }
  const working = workingStepIds(state);
  const names = working.map((id) => stepAgent(context, id).name);
  const waiting = findWaiting(state);
  if (waiting) {
    const label = waitingLabel(context, state, waiting);
    return {
      status: "waiting",
      reason: working.length
        ? `${label} · работают ещё ${working.length}`
        : label,
    };
  }
  if (working.length > 1) {
    return {
      status: "running",
      reason: `${countAgents(working.length)} параллельно: ${names.join(", ")}`,
    };
  }
  return working.length === 1 ? { status: "running", reason: names[0]! } : null;
}
