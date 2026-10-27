import {
  type RunContext,
  findAgent,
  findStep,
  parallelColumnOf,
  primarySteps,
  stepAgent,
} from "@/features/runs/context";
import type {
  FeedEvent,
  PlanRow,
  PlanTemplate,
  RunState,
  StepRun,
} from "@/features/runs/model";
import {
  arrivalLine,
  describeContinuation,
  nextColumnLabel,
} from "@/features/runs/narration";
import { agreeVerb, countAgents } from "@/features/runs/phrases";
import { columnOf } from "@/features/runs/route";
import { hiltName, workingStepIds } from "@/features/runs/status";

/*
 * Ход запуска: чистые функции «состояние → состояние». Их вызывает стор
 * чата запуска; таймеры демо вызывают completeStep.
 */

type WithoutId<Event> = Event extends unknown ? Omit<Event, "id"> : never;

/** Событие ленты до того, как ему выдан id. */
type NewEvent = WithoutId<FeedEvent>;

/** Добавляет события в ленту с новыми id. */
export function emit(state: RunState, ...events: NewEvent[]): RunState {
  let sequence = state.sequence;
  const added = events.map(
    (event) => ({ ...event, id: `e${++sequence}` }) as FeedEvent
  );
  return { ...state, sequence, feed: [...state.feed, ...added] };
}

/** Новый id для остановки на HILT, плана или подтверждения. */
function allocate(state: RunState, prefix: string): [string, RunState] {
  const sequence = state.sequence + 1;
  return [`${prefix}${sequence}`, { ...state, sequence }];
}

function updateStep(
  state: RunState,
  stepId: string,
  patch: Partial<StepRun>
): RunState {
  const run = state.steps[stepId];
  if (!run) return state;
  return {
    ...state,
    steps: { ...state.steps, [stepId]: { ...run, ...patch } },
  };
}

export function addNote(
  state: RunState,
  stepId: string,
  text: string
): RunState {
  if (!text) return state;
  return {
    ...state,
    notes: { ...state.notes, [stepId]: [...(state.notes[stepId] ?? []), text] },
  };
}

function startSteps(state: RunState, stepIds: string[]): RunState {
  const steps = { ...state.steps };
  for (const id of stepIds) {
    steps[id] = {
      status: "running",
      column: state.position,
      startedAt: state.clock,
    };
  }
  return { ...state, steps };
}

/**
 * Граф переходит к следующей колонке: останавливается на HILT или
 * запускает агентов. Если для колонки нет шагов, демо на этом заканчивается.
 */
function advance(context: RunContext, state: RunState, note = ""): RunState {
  const from = context.columns[state.position];
  const index = state.position + 1;
  const to = context.columns[index];
  if (!from || !to) return state;
  // Указание могло прийти заранее, пока граф стоял на HILT.
  const noted =
    to.kind === "agents" &&
    primarySteps(context, index).some((step) => state.notes[step.id]?.length);
  const line = arrivalLine(context, from, to, {
    withNote: Boolean(note) || noted,
  });
  const moved = { ...state, position: index };

  switch (to.kind) {
    case "hilt": {
      const [visitId, next] = allocate(moved, "v");
      return emit(
        {
          ...next,
          visits: { ...next.visits, [visitId]: { nodeId: to.node.id } },
        },
        { kind: "line", text: line },
        { kind: "hilt", visitId }
      );
    }
    case "agents": {
      const stepIds = primarySteps(context, index).map((step) => step.id);
      if (stepIds.length === 0) return state;
      const withNotes = stepIds.reduce(
        (next, stepId) => addNote(next, stepId, note),
        moved
      );
      return emit(
        startSteps(withNotes, stepIds),
        { kind: "line", text: line },
        { kind: "steps", stepIds }
      );
    }
    case "output":
      return emit(moved, { kind: "line", text: line });
    case "input":
      return state;
  }
}

/** Все первые проходы колонки готовы: граф может идти дальше. */
function columnDone(
  context: RunContext,
  state: RunState,
  index: number
): boolean {
  return primarySteps(context, index).every(
    (step) => state.steps[step.id]?.status === "done"
  );
}

/** Идущий план, в который входит шаг, и шаги этого плана. */
function runningPlanOf(
  context: RunContext,
  state: RunState,
  stepId: string
): { planId: string; stepIds: string[] } | null {
  for (const [planId, plan] of Object.entries(state.plans)) {
    if (plan.status !== "running") continue;
    const { stepIds } = findTemplate(context, plan.templateId);
    if (stepIds.includes(stepId)) return { planId, stepIds };
  }
  return null;
}

/**
 * Таймер демо: шаг доработал. Агент с вопросом сначала спрашивает
 * пользователя, остальные заканчивают и передают работу дальше.
 */
export function completeStep(
  context: RunContext,
  state: RunState,
  stepId: string
): RunState {
  const run = state.steps[stepId];
  if (run?.status !== "running") return state;
  const step = findStep(context, stepId);
  if (step.question && run.answer === undefined) {
    return emit(updateStep(state, stepId, { status: "asking" }), {
      kind: "question",
      stepId,
    });
  }

  let done: RunState = {
    ...updateStep(state, stepId, { status: "done" }),
    completed: [...state.completed, stepId],
    clock: Math.max(state.clock, run.startedAt + (step.stats?.minutes ?? 0)),
  };
  const agent = findAgent(context, step.agentId);

  const plan = runningPlanOf(context, done, stepId);
  const planStep = plan?.stepIds[plan.stepIds.indexOf(stepId) + 1];
  if (planStep) {
    return emit(
      startSteps(done, [planStep]),
      { kind: "line", text: `передал ${stepAgent(context, planStep).dative}` },
      { kind: "steps", stepIds: [planStep] }
    );
  }
  if (plan) {
    const finished = { ...done.plans[plan.planId]!, status: "done" as const };
    done = { ...done, plans: { ...done.plans, [plan.planId]: finished } };
  }
  if (!step.nodeId) {
    const continuation = describeContinuation(context, done, "line");
    const text = continuation
      ? `${agent.name} закончил · ${continuation}`
      : `${agent.name} закончил`;
    return emit(done, { kind: "line", text });
  }
  if (step.repeat === "rework") return reopenHilt(context, done, stepId);
  if (step.repeat) return done;
  return run.column === done.position && columnDone(context, done, run.column)
    ? advance(context, done)
    : done;
}

/** После доработки граф снова останавливается на том же HILT. */
function reopenHilt(
  context: RunContext,
  state: RunState,
  stepId: string
): RunState {
  const column = context.columns[state.steps[stepId]!.column];
  if (column?.kind !== "hilt") return state;
  const [visitId, next] = allocate(state, "v");
  const name = stepAgent(context, stepId).name;
  return emit(
    {
      ...next,
      visits: { ...next.visits, [visitId]: { nodeId: column.node.id } },
    },
    {
      kind: "line",
      text: `${name} закончил доработку · HILT «${column.node.name}» снова ждёт вас`,
    },
    { kind: "hilt", visitId }
  );
}

/**
 * Решение пользователя на HILT. «Одобрить» ведёт граф дальше, доработка
 * возвращает работу узлу. Указание уходит следующему агенту.
 */
export function decideHilt(
  context: RunContext,
  state: RunState,
  visitId: string,
  choiceIndex: number,
  note: string
): RunState {
  const visit = state.visits[visitId];
  const column =
    visit && context.columns[columnOf(context.columns, visit.nodeId)];
  const choice =
    column?.kind === "hilt" ? column.choices[choiceIndex] : undefined;
  if (!visit || visit.decision || !choice) return state;
  const decided: RunState = {
    ...state,
    stopped: false,
    visits: {
      ...state.visits,
      [visitId]: { ...visit, decision: { routeIndex: choiceIndex, note } },
    },
  };
  if (choice.kind === "approve") return advance(context, decided, note);

  const nodeId = choice.reworkNodeId;
  if (!nodeId) return decided;
  const line = emit(decided, {
    kind: "line",
    text: `вернул ${findAgent(context, nodeId).dative} на доработку`,
  });
  const rework = context.chat.steps.find(
    (step) =>
      step.nodeId === nodeId &&
      step.repeat === "rework" &&
      !state.steps[step.id]
  );
  if (!rework) return line;
  return emit(startSteps(addNote(line, rework.id, note), [rework.id]), {
    kind: "steps",
    stepIds: [rework.id],
  });
}

/** Индекс выбора «Одобрить» на HILT. */
function approveChoice(context: RunContext, nodeId: string): number {
  const column = context.columns[columnOf(context.columns, nodeId)];
  if (column?.kind !== "hilt") return -1;
  return column.choices.findIndex((choice) => choice.kind === "approve");
}

export function answerQuestion(
  state: RunState,
  stepId: string,
  answer: string
): RunState {
  const text = answer.trim();
  if (!text || state.steps[stepId]?.status !== "asking") return state;
  return updateStep({ ...state, stopped: false }, stepId, {
    status: "running",
    answer: text,
  });
}

/** Остановить одного агента: остальные агенты этапа работают дальше. */
export function stopStep(
  context: RunContext,
  state: RunState,
  stepId: string
): RunState {
  if (state.steps[stepId]?.status !== "running") return state;
  const parallel = parallelColumnOf(context, stepId);
  const othersWork =
    parallel !== null &&
    primarySteps(context, parallel).some(
      (step) => step.id !== stepId && state.steps[step.id]?.status === "running"
    );
  const others = othersWork
    ? `, остальные агенты этапа работают дальше. ${nextColumnLabel(context, parallel)} дождётся и этого агента`
    : "";
  return emit(updateStep(state, stepId, { status: "stopped" }), {
    kind: "orchestrator",
    text: `Остановил агента «${stepAgent(context, stepId).name}». Шаг не завершён${others}. Напишите, что дальше: повторить шаг с указанием или вызвать другого агента.`,
  });
}

export function restartStep(
  state: RunState,
  stepId: string,
  note: string
): RunState {
  return updateStep(
    { ...addNote(state, stepId, note), stopped: false },
    stepId,
    { status: "running" }
  );
}

export function togglePause(state: RunState): RunState {
  return { ...state, paused: !state.paused };
}

/** Остановить весь запуск: агенты ждут, чат продолжается сообщением. */
export function stopRun(state: RunState): RunState {
  const waiting = workingStepIds(state).length;
  const who = waiting
    ? `: ${countAgents(waiting)} ${agreeVerb(waiting, ["ждёт", "ждут"])}`
    : "";
  return emit(
    { ...state, stopped: true, paused: false },
    {
      kind: "notice",
      text: `Вы остановили выполнение${who}. Чат открыт: напишите оркестратору, чтобы продолжить.`,
    }
  );
}

export function findTemplate(
  context: RunContext,
  templateId: string
): PlanTemplate {
  const template = context.chat.plans.find(
    (candidate) => candidate.id === templateId
  );
  if (!template) throw new Error(`Нет плана ${templateId}`);
  return template;
}

/** План уже выполнялся: его шаги начаты. */
export function isTemplateUsed(
  state: RunState,
  template: PlanTemplate
): boolean {
  return template.stepIds.some((stepId) => state.steps[stepId]);
}

/** Запрос без обращения в начале: «@Рецензент проверь…» → «проверь…». */
function stripMention(message: string): string {
  return message.replace(/^@\S+\s*/, "");
}

/** Строки плана на момент, когда оркестратор его предложил. */
function planRows(
  context: RunContext,
  state: RunState,
  template: PlanTemplate,
  message: string
): PlanRow[] {
  return template.rows.map((row) => {
    if ("value" in row) return row;
    if (row.from === "request") {
      return {
        label: row.label,
        value: `«${stripMention(message)}»${row.note ?? ""}`,
      };
    }
    return {
      label: row.label,
      value: describeContinuation(context, state, "plan") ?? "",
    };
  });
}

export function proposePlan(
  context: RunContext,
  state: RunState,
  template: PlanTemplate,
  message: string
): RunState {
  const [planId, next] = allocate(state, "p");
  const plan = {
    templateId: template.id,
    message,
    rows: planRows(context, state, template, message),
    status: "proposed" as const,
  };
  return emit(
    { ...next, plans: { ...next.plans, [planId]: plan } },
    { kind: "plan", planId }
  );
}

export function runPlan(
  context: RunContext,
  state: RunState,
  planId: string
): RunState {
  const plan = state.plans[planId];
  const [first] = plan ? findTemplate(context, plan.templateId).stepIds : [];
  if (plan?.status !== "proposed" || !first) return state;
  const running = {
    ...state,
    stopped: false,
    plans: {
      ...state.plans,
      [planId]: { ...plan, status: "running" as const },
    },
  };
  return emit(startSteps(running, [first]), {
    kind: "steps",
    stepIds: [first],
  });
}

/** «Изменить» и «Отмена»: план закрывается, шаги не начинаются. */
export function closePlan(
  state: RunState,
  planId: string,
  status: "edited" | "cancelled"
): RunState {
  const plan = state.plans[planId];
  if (plan?.status !== "proposed") return state;
  return { ...state, plans: { ...state.plans, [planId]: { ...plan, status } } };
}

/**
 * Сообщение похоже на ответ на HILT: оркестратор переспрашивает.
 * note — остаток сообщения после согласия, указание следующему агенту.
 */
export function proposeConfirm(
  state: RunState,
  visitId: string,
  note: string
): RunState {
  const [confirmId, next] = allocate(state, "c");
  return emit(
    {
      ...next,
      confirms: {
        ...next.confirms,
        [confirmId]: { visitId, note, status: "proposed" },
      },
    },
    { kind: "confirm", confirmId }
  );
}

export function resolveConfirm(
  context: RunContext,
  state: RunState,
  confirmId: string,
  accepted: boolean
): RunState {
  const confirm = state.confirms[confirmId];
  const visit = confirm && state.visits[confirm.visitId];
  if (confirm?.status !== "proposed" || !visit || visit.decision) return state;
  const resolved = {
    ...state,
    confirms: {
      ...state.confirms,
      [confirmId]: {
        ...confirm,
        status: accepted ? ("accepted" as const) : ("declined" as const),
      },
    },
  };
  if (accepted) {
    const choice = approveChoice(context, visit.nodeId);
    return decideHilt(context, resolved, confirm.visitId, choice, confirm.note);
  }
  return emit(resolved, {
    kind: "orchestrator",
    text: `Понял, HILT не трогаю. Решение по HILT «${hiltName(context, visit.nodeId)}» остаётся за вами.`,
  });
}
