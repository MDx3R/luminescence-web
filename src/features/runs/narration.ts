import {
  type RunContext,
  findAgent,
  findStep,
  parallelColumnOf,
  primarySteps,
  stepAgent,
} from "@/features/runs/context";
import type { RunState } from "@/features/runs/model";
import {
  agreeVerb,
  countAgents,
  quoteNames,
  trimEllipsis,
} from "@/features/runs/phrases";
import {
  type RouteChoice,
  type RouteColumn,
  columnOf,
} from "@/features/runs/route";
import {
  findWaiting,
  hiltName,
  stepActivity,
  workingStepIds,
} from "@/features/runs/status";
import { formatDayMonth } from "@/lib/activity-time";

type AgentsColumn = Extract<RouteColumn, { kind: "agents" }>;

/** «Аналитик литературы закончил», «все 3 агента этапа 2 закончили». */
function columnFinished(column: AgentsColumn): string {
  const count = column.agents.length;
  if (count === 1) return `${column.agents[0]!.name} закончил`;
  const stage = `этапа ${column.stage.id}`;
  return count === 2
    ? `оба агента ${stage} закончили`
    : `все ${countAgents(count)} ${stage} закончили`;
}

/** Что сделал оркестратор, когда граф дошёл до колонки. */
function columnReached(context: RunContext, column: RouteColumn): string {
  switch (column.kind) {
    case "hilt":
      return `остановился на HILT «${column.node.name}»`;
    case "output":
      return "граф пройден";
    case "input":
      return "";
    case "agents":
      return column.agents.length === 1
        ? `передал ${findAgent(context, column.agents[0]!.id).dative}`
        : `передал на этап ${column.stage.id}: ${countAgents(column.agents.length)} работают параллельно`;
  }
}

/**
 * Строка ленты, когда граф переходит к следующей колонке: кто закончил и
 * кому оркестратор передал работу.
 */
export function arrivalLine(
  context: RunContext,
  from: RouteColumn,
  to: RouteColumn,
  { withNote }: { withNote: boolean }
): string {
  if (
    from.kind === "agents" &&
    (from.agents.length > 1 || to.kind !== "agents")
  ) {
    const next =
      to.kind === "agents" && to.agents.length === 1
        ? `${to.agents[0]!.name} получил все входы`
        : columnReached(context, to);
    return `${columnFinished(from)} · ${next}`;
  }
  const note =
    withNote && to.kind === "agents" ? " вместе с вашим указанием" : "";
  return columnReached(context, to) + note;
}

/** Короткое имя следующей колонки: «HILT ждёт всех», «Писатель дождётся». */
export function nextColumnLabel(
  context: RunContext,
  columnIndex: number
): string {
  const next = context.columns[columnIndex + 1];
  switch (next?.kind) {
    case "hilt":
      return "HILT";
    case "agents":
      return next.agents.length === 1
        ? next.agents[0]!.name
        : `этап ${next.stage.id}`;
    default:
      return "Выход";
  }
}

/** Что дальше по графу после колонки: для ответа «что сейчас происходит». */
function upcoming(context: RunContext, columnIndex: number): string {
  const next = context.columns[columnIndex + 1];
  switch (next?.kind) {
    case "hilt":
      return `HILT «${next.node.name}»: его решаете вы`;
    case "agents":
      return next.agents.length === 1
        ? next.agents[0]!.name
        : `этап ${next.stage.id}: ${quoteNames(next.agents.map((agent) => agent.name))} параллельно`;
    default:
      return "выход графа";
  }
}

/** Что будет, когда закончит весь параллельный этап. */
function afterParallel(context: RunContext, columnIndex: number): string {
  const next = context.columns[columnIndex + 1];
  switch (next?.kind) {
    case "hilt":
      return `Когда закончат все, граф остановится на HILT «${next.node.name}»: его решаете вы.`;
    case "agents":
      return next.agents.length === 1
        ? `${next.agents[0]!.name} начнёт, когда закончат все.`
        : `Этап ${next.stage.id} начнётся, когда закончат все.`;
    default:
      return "Когда закончат все, граф будет пройден.";
  }
}

/**
 * Что происходит в запуске прямо сейчас: ответ оркестратора на вопрос
 * пользователя.
 */
export function describeProgress(context: RunContext, state: RunState): string {
  const waiting = findWaiting(state);
  if (waiting?.kind === "plan") {
    return "Жду вашего решения по плану выше: выполнить, изменить или отменить.";
  }
  if (waiting?.kind === "question") {
    const run = state.steps[waiting.stepId]!;
    return `${stepAgent(context, waiting.stepId).name} задал вопрос и ждёт вашего ответа. Дальше ${upcoming(context, run.column)}.`;
  }
  if (waiting?.kind === "hilt") {
    const name = hiltName(context, state.visits[waiting.visitId]!.nodeId);
    return `Граф стоит на HILT «${name}» и ждёт вашего решения. Файлы для проверки — в карточке выше.`;
  }

  const working = workingStepIds(state);
  const graphWorking = working.filter((id) => findStep(context, id).nodeId);
  const [first] = graphWorking;
  if (first !== undefined) {
    const parallel = parallelColumnOf(context, first);
    if (parallel !== null) {
      const steps = primarySteps(context, parallel);
      const names = (ids: string[]) =>
        quoteNames(ids.map((id) => stepAgent(context, id).name));
      const done = steps
        .filter((step) => state.steps[step.id]?.status === "done")
        .map((step) => step.id);
      const doneNote = done.length
        ? `, ${names(done)} уже ${agreeVerb(done.length, ["закончил", "закончили"])}`
        : "";
      return `На этапе ${stageOf(context, parallel)} параллельно работают ${names(graphWorking)}${doneNote}. ${afterParallel(context, parallel)}`;
    }
    const run = state.steps[first]!;
    return `Сейчас работает ${stepAgent(context, first).name}: ${trimEllipsis(stepActivity(context, state, first))}. Дальше ${upcoming(context, run.column)}.`;
  }
  const [offGraph] = working;
  if (offGraph !== undefined) {
    return `Сейчас вне графа работает ${stepAgent(context, offGraph).name}: ${trimEllipsis(stepActivity(context, state, offGraph))}.`;
  }
  const finished = context.chat.finishedAt
    ? `Граф пройден ${formatDayMonth(context.chat.finishedAt)}.`
    : "Агенты сейчас не работают.";
  return `${finished} Напишите, что сделать дальше: доработать, повторить этап или вызвать другого агента.`;
}

function stageOf(context: RunContext, columnIndex: number): number {
  const column = context.columns[columnIndex];
  if (column?.kind !== "agents") throw new Error("Колонка без агентов");
  return column.stage.id;
}

/**
 * Что будет с графом, пока работает агент вне графа. Для строки ленты —
 * «агенты этапа 2 работают дальше», для плана — с обещанием их не трогать.
 */
export function describeContinuation(
  context: RunContext,
  state: RunState,
  form: "line" | "plan"
): string | null {
  const graphWorking = workingStepIds(state).filter(
    (id) => findStep(context, id).nodeId
  );
  if (graphWorking.length > 0) {
    const parallel = parallelColumnOf(context, graphWorking[0]!);
    const many = graphWorking.length > 1;
    const names = graphWorking.map((id) => stepAgent(context, id).name);
    const who =
      parallel !== null && many
        ? `агенты этапа ${stageOf(context, parallel)}`
        : many
          ? quoteNames(names)
          : names[0]!;
    const verb = many ? "работают дальше" : "работает дальше";
    if (form === "line") return `${who} ${verb}`;
    return `${who} ${verb}, ${many ? "их" : "его"} не останавливаю`;
  }
  const waiting = findWaiting(state);
  if (waiting?.kind === "hilt") {
    const name = hiltName(context, state.visits[waiting.visitId]!.nodeId);
    return form === "line"
      ? `HILT «${name}» по-прежнему ждёт вас`
      : `вернусь к HILT «${name}», решение останется за вами`;
  }
  if (waiting?.kind === "question") {
    const agent = stepAgent(context, waiting.stepId);
    return form === "line"
      ? `${agent.name} ждёт вашего ответа`
      : `вернусь к вопросу ${agent.genitive}`;
  }
  return form === "line" ? null : "вернусь к текущему шагу графа";
}

/** Выборы на HILT: «Одобрить», «На доработку». */
export function hiltChoicesOf(
  context: RunContext,
  nodeId: string
): RouteChoice[] {
  const column = context.columns[columnOf(context.columns, nodeId)];
  return column?.kind === "hilt" ? column.choices : [];
}

/** Решение в свёрнутой карточке HILT: «Одобрить» → Методолог · указание: «…». */
export function decisionSummary(choice: RouteChoice, note: string): string {
  const pick = `«${choice.label}» → ${choice.targetLabel}`;
  return note ? `${pick} · указание: «${note}»` : pick;
}

/**
 * Оркестратор переспрашивает, не ответ ли сообщение на HILT: сам он
 * HILT не проходит, только с подтверждения человека.
 */
export function confirmQuestion(
  context: RunContext,
  nodeId: string
): { question: string; accept: string; choice: string } {
  const choice = hiltChoicesOf(context, nodeId).find(
    (candidate) => candidate.kind === "approve"
  );
  if (!choice) throw new Error(`У HILT ${nodeId} нет выбора «Одобрить»`);
  const next = context.columns[columnOf(context.columns, nodeId) + 1];
  const handOff =
    next?.kind === "agents" && next.agents.length === 1
      ? `передать работу ${findAgent(context, next.agents[0]!.id).dative}`
      : `идти дальше: ${choice.targetLabel}`;
  return {
    question: `Похоже на ответ на HILT «${hiltName(context, nodeId)}». Выбрать «${choice.label}» и ${handOff}?`,
    accept: `Да, ${choice.label.toLowerCase()}`,
    choice: choice.label,
  };
}
