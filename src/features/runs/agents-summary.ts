import {
  type FeedAnchor,
  eventAnchor,
  hiltAnchor,
} from "@/features/runs/anchors";
import {
  type RunContext,
  findStep,
  parallelColumnOf,
  primarySteps,
  stepAgent,
  stepStage,
  stepTitle,
} from "@/features/runs/context";
import { formatMinutes, stepElapsed } from "@/features/runs/format";
import type { RunAgent, RunState } from "@/features/runs/model";
import { agreeVerb, countAgents, firstSentence } from "@/features/runs/phrases";
import { stageLabel } from "@/features/runs/route";
import {
  type StepPhase,
  type Waiting,
  activeStepIds,
  findWaiting,
  stepActivity,
  stepPhase,
  stepSummary,
  waitingLabel,
  workingStepIds,
} from "@/features/runs/status";
import { formatDayMonth } from "@/lib/activity-time";

/** Агент в списке над полем ввода: работает, спрашивает или остановлен. */
export type ActiveAgentRow = {
  stepId: string;
  title: string;
  agent: RunAgent;
  /** «этап 2 · параллельно», «вне графа». */
  tag: string;
  activity: string;
  elapsed: string;
  phase: StepPhase;
};

/** Агент, который уже закончил в этом чате. */
export type RecentAgentRow = {
  stepId: string;
  title: string;
  agent: RunAgent;
  summary: string;
  duration: string;
};

export type AgentsSummary = {
  headline: string;
  details: string;
  /** Аватары активных агентов в заголовке, не больше четырёх. */
  stack: RunAgent[];
  rows: ActiveAgentRow[];
  recent: RecentAgentRow[];
  /** Что ждёт пользователя и где это в ленте. */
  waiting: { label: string; anchor: FeedAnchor | null } | null;
};

const STACK_SIZE = 4;

function stepTag(context: RunContext, stepId: string): string {
  const stage = stepStage(context, stepId);
  if (!stage) return "вне графа";
  return parallelColumnOf(context, stepId) === null
    ? stage
    : `${stage} · параллельно`;
}

function headline(state: RunState): string {
  if (state.stopped) return "Выполнение остановлено";
  const working = workingStepIds(state).length;
  if (working > 0 && state.paused) {
    return `Пауза · ${countAgents(working)} ${agreeVerb(working, ["ждёт", "ждут"])}`;
  }
  if (working > 0) {
    return `${countAgents(working)} ${agreeVerb(working, ["работает", "работают"])}`;
  }
  return activeStepIds(state).length > 0 ? "Агенты ждут" : "Агенты не работают";
}

/**
 * Подробности под заголовком: прогресс параллельных этапов и агенты вне
 * этапов; одного агента — вместе с тем, что он делает.
 */
function details(
  context: RunContext,
  state: RunState,
  active: string[]
): string {
  const parts: string[] = [];
  const parallel = new Set<number>();
  const solo: string[] = [];
  for (const stepId of active) {
    const column = parallelColumnOf(context, stepId);
    if (column === null) solo.push(stepId);
    else parallel.add(column);
  }
  for (const index of parallel) {
    const column = context.columns[index];
    if (column?.kind !== "agents") continue;
    const steps = primarySteps(context, index);
    const done = steps.filter(
      (step) => state.steps[step.id]?.status === "done"
    ).length;
    parts.push(
      `${stageLabel(column.stage, { named: true })} · готово ${done} из ${steps.length}`
    );
  }
  const soloName = (stepId: string) =>
    findStep(context, stepId).nodeId
      ? stepAgent(context, stepId).name
      : `${stepAgent(context, stepId).name} вне графа`;
  if (solo.length === 1 && parts.length === 0) {
    const [stepId] = solo as [string];
    parts.push(`${soloName(stepId)} · ${stepActivity(context, state, stepId)}`);
  } else {
    parts.push(...solo.map(soloName));
  }
  if (active.length === 0 && context.chat.finishedAt) {
    parts.push(
      `граф пройден ${formatDayMonth(context.chat.finishedAt)} · напишите, чтобы продолжить`
    );
  }
  return parts.join(" · ");
}

function waitingAnchor(state: RunState, waiting: Waiting): FeedAnchor | null {
  switch (waiting.kind) {
    case "hilt":
      return hiltAnchor(state, waiting.visitId);
    case "plan": {
      const event = state.feed.find(
        (candidate) =>
          candidate.kind === "plan" && candidate.planId === waiting.planId
      );
      return event ? eventAnchor(event.id) : null;
    }
    case "question": {
      const event = state.feed.findLast(
        (candidate) =>
          candidate.kind === "question" && candidate.stepId === waiting.stepId
      );
      return event ? eventAnchor(event.id) : null;
    }
  }
}

/** Агенты этого чата над полем ввода: кто работает, кто ждёт, кто закончил. */
export function summarizeAgents(
  context: RunContext,
  state: RunState
): AgentsSummary {
  const active = activeStepIds(state);
  const waiting = state.stopped ? null : findWaiting(state);
  return {
    headline: headline(state),
    details: details(context, state, active),
    stack: active
      .slice(0, STACK_SIZE)
      .map((stepId) => stepAgent(context, stepId)),
    rows: active.map((stepId) => ({
      stepId,
      title: stepTitle(context, stepId),
      agent: stepAgent(context, stepId),
      tag: stepTag(context, stepId),
      activity: stepActivity(context, state, stepId),
      elapsed:
        state.steps[stepId]!.status === "asking"
          ? ""
          : stepElapsed(state, stepId),
      phase: stepPhase(state, stepId)!,
    })),
    recent: state.completed.toReversed().map((stepId) => {
      const step = findStep(context, stepId);
      return {
        stepId,
        title: stepTitle(context, stepId),
        agent: stepAgent(context, stepId),
        summary: firstSentence(stepSummary(step, state.steps[stepId]?.answer)),
        duration: step.stats ? formatMinutes(step.stats.minutes) : "",
      };
    }),
    waiting: waiting
      ? {
          label: waitingLabel(context, state, waiting),
          anchor: waitingAnchor(state, waiting),
        }
      : null,
  };
}
