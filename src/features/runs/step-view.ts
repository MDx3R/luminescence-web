import {
  type RunContext,
  findStep,
  parallelColumnOf,
  primarySteps,
  stepAgent,
  stepStage,
  stepTitle,
} from "@/features/runs/context";
import { formatStats, stepElapsed } from "@/features/runs/format";
import type {
  RunAgent,
  RunState,
  StepFile,
  StepStats,
} from "@/features/runs/model";
import { quoteNames } from "@/features/runs/phrases";
import { stageLabel } from "@/features/runs/route";
import {
  ASK_USER,
  type StepPhase,
  type TraceRow,
  stepActivity,
  stepPhase,
  stepSummary,
  visibleTrace,
} from "@/features/runs/status";
import { formatTokens } from "@/lib/format";
import { formatCount } from "@/lib/plural";
import { ACTION_FORMS } from "@/lib/word-forms";

/** Шаг агента, как его показывают карточка в ленте и история агента. */
export type StepView = {
  stepId: string;
  title: string;
  agent: RunAgent;
  offGraph: boolean;
  /** «этап 3»; у шага вне графа этапа нет. */
  stage: string | null;
  phase: StepPhase;
  activity: string;
  /** Указания пользователя, которые оркестратор передал агенту. */
  notes: string[];
  trace: TraceRow[];
  summary: string;
  files: StepFile[];
  stats?: StepStats;
  /** Сколько шаг идёт; у готового пусто. */
  elapsed: string;
  /** Работает или на паузе: агента можно остановить. */
  stoppable: boolean;
};

export function describeStep(
  context: RunContext,
  state: RunState,
  stepId: string
): StepView {
  const step = findStep(context, stepId);
  const phase = stepPhase(state, stepId) ?? "done";
  const done = phase === "done";
  return {
    stepId,
    title: stepTitle(context, stepId),
    agent: stepAgent(context, stepId),
    offGraph: !step.nodeId,
    stage: stepStage(context, stepId),
    phase,
    activity: stepActivity(context, state, stepId),
    notes: state.notes[stepId] ?? [],
    trace: visibleTrace(context, state, stepId),
    summary: done ? stepSummary(step, state.steps[stepId]?.answer) : "",
    files: done ? (step.files ?? []) : [],
    stats: step.stats,
    elapsed: done ? "" : stepElapsed(state, stepId),
    stoppable: phase === "running" || phase === "paused",
  };
}

/** «10 действий · 86k токенов», пока шаг идёт — «3 действия пока». */
export function traceSummary(view: StepView): string {
  const actions = traceCount(view);
  return view.phase === "done" && view.stats
    ? `${actions} · ${formatTokens(view.stats.tokens)} токенов`
    : actions;
}

/** «12 действий», пока шаг идёт — «5 действий пока». */
export function traceCount(view: StepView): string {
  const actions = formatCount(view.trace.length, ACTION_FORMS);
  return view.phase === "done" ? actions : `${actions} пока`;
}

/** Указания агенту одной строкой: «а» · «б». */
export function quoteNotes(notes: string[]): string {
  return notes.map((note) => `«${note}»`).join(" · ");
}

/**
 * Где шаг в графе, для заголовка истории: «этап 3 по графу», «этап 2
 * «Литературный обзор» · параллельно с «А» и «Б»», «вызван вне графа».
 */
export function stepWhere(context: RunContext, stepId: string): string {
  const stage = stepStage(context, stepId);
  if (!stage) return "вызван оркестратором вне графа";
  const columnIndex = parallelColumnOf(context, stepId);
  const column =
    columnIndex === null ? undefined : context.columns[columnIndex];
  if (columnIndex === null || column?.kind !== "agents") {
    return `${stage} по графу`;
  }
  const others = primarySteps(context, columnIndex)
    .filter((step) => step.id !== stepId)
    .map((step) => stepAgent(context, step.id).name);
  return `${stageLabel(column.stage, { named: true })} · параллельно с ${quoteNames(others)}`;
}

/** Итоги готового шага или сколько он идёт. */
export function stepProgress(view: StepView): string {
  if (view.phase !== "done") return `идёт ${view.elapsed}`;
  return view.stats ? formatStats(view.stats) : "готово";
}

/** Вид действия в ходе работы: от него зависит цвет названия. */
export type TraceTone = "think" | "ask" | "hand-off" | "tool";

export function traceTone(title: string): TraceTone {
  if (title === "думает") return "think";
  if (title === ASK_USER) return "ask";
  return title === "hand_off" ? "hand-off" : "tool";
}
