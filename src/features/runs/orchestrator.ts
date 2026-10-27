import {
  type RunContext,
  findStep,
  primarySteps,
  stepAgent,
} from "@/features/runs/context";
import type { RunState } from "@/features/runs/model";
import { describeProgress } from "@/features/runs/narration";
import { joinNames, quoteNames } from "@/features/runs/phrases";
import {
  addNote,
  emit,
  isTemplateUsed,
  proposeConfirm,
  proposePlan,
  restartStep,
} from "@/features/runs/progress";
import { columnOf } from "@/features/runs/route";
import {
  findWaiting,
  hiltName,
  openVisitId,
  workingStepIds,
} from "@/features/runs/status";

/** Как оркестратор ответил на сообщение. */
export type OrchestratorTurn = {
  state: RunState;
  /** Текст ответа; если ответ — карточка (план, подтверждение), его нет. */
  reply: string | null;
};

/**
 * Короткое согласие похоже на ответ на HILT: «да», «ок, дальше», «одобряю».
 * Слово должно стоять целиком: «данные…» и «Дай сводку» — не согласие.
 */
const AGREEMENT =
  /^(?:(?:да|ок|ok|дальше|вс[её] ок|норм|продолжай|согласен|годится|хорошо)(?=$|[\s,.!])|одобр\S*)[\s,.!—-]*/;

const QUESTION = /\?\s*$/;

/**
 * Сообщение пользователя всегда уходит оркестратору. Работающих агентов он
 * не прерывает: передаёт им указания, предлагает план для того, чего нет
 * в графе, отвечает о ходе работы. HILT пройти не может: переспрашивает.
 *
 * openStepId — шаг, история которого открыта: указание уходит его агенту.
 */
export function sendToOrchestrator(
  context: RunContext,
  state: RunState,
  text: string,
  openStepId: string | null
): OrchestratorTurn {
  const message = text.trim();
  if (!message) return { state, reply: null };
  const lower = message.toLowerCase();
  const sent = emit(state, { kind: "user", text: message });
  const reply = (next: RunState, answer: string): OrchestratorTurn => ({
    state: emit(next, { kind: "orchestrator", text: answer }),
    reply: answer,
  });
  const planWaiting = findWaiting(state)?.kind === "plan";
  const freshPlans = context.chat.plans.filter(
    (template) => !isTemplateUsed(state, template)
  );

  const requested = freshPlans.find((template) =>
    template.keywords.some((keyword) => lower.includes(keyword))
  );
  if (requested && !planWaiting) {
    return {
      state: proposePlan(context, sent, requested, message),
      reply: null,
    };
  }

  const stopped = findStopped(state, openStepId);
  if (stopped && !QUESTION.test(message)) {
    return reply(
      restartStep(sent, stopped, message),
      `Перезапускаю шаг «${stepAgent(context, stopped).name}» с вашим указанием.`
    );
  }

  if (state.stopped) {
    return reply({ ...sent, stopped: false }, resumeText(context, state));
  }

  const visitId = openVisitId(state);
  const agreement = AGREEMENT.exec(lower);
  if (visitId && agreement) {
    // Всё, что после согласия, — указание следующему агенту.
    const note = message.slice(agreement[0].length).trim();
    return { state: proposeConfirm(sent, visitId, note), reply: null };
  }

  if (QUESTION.test(message)) {
    return reply(sent, describeProgress(context, state));
  }

  const targets = noteTargets(context, state, lower, openStepId);
  if (targets.length > 0) {
    const noted = targets.reduce(
      (next, stepId) => addNote(next, stepId, message),
      sent
    );
    const names = quoteNames(
      targets.map((stepId) => stepAgent(context, stepId).name)
    );
    return reply(
      noted,
      targets.length > 1
        ? `Передал агентам ${names}, работу они не прерывают. Указание видно в их карточках.`
        : `Передал агенту ${names}, работу он не прерывает. Указание видно в карточке шага.`
    );
  }

  const catchAll = freshPlans.find(
    (template) => template.keywords.length === 0
  );
  if (catchAll && !planWaiting) {
    return {
      state: proposePlan(context, sent, catchAll, message),
      reply: null,
    };
  }

  if (visitId) return rememberForApproval(context, sent, visitId, message);

  return reply(
    sent,
    "Сейчас агенты не работают. Напишите, что сделать: доработать файл, повторить этап или вызвать агента вне графа."
  );
}

/** Остановленный шаг: тот, чья история открыта, иначе первый. */
function findStopped(state: RunState, openStepId: string | null) {
  if (openStepId && state.steps[openStepId]?.status === "stopped") {
    return openStepId;
  }
  return (
    Object.keys(state.steps).find(
      (id) => state.steps[id]!.status === "stopped"
    ) ?? null
  );
}

function resumeText(context: RunContext, state: RunState): string {
  const working = workingStepIds(state);
  if (working.length > 0) {
    const names = quoteNames(
      working.map((stepId) => stepAgent(context, stepId).name)
    );
    return `Продолжаю: ${names} ${working.length > 1 ? "работают" : "работает"} с того места, где вы остановили выполнение.`;
  }
  const visitId = openVisitId(state);
  return visitId
    ? `Продолжаю. HILT «${hiltName(context, state.visits[visitId]!.nodeId)}» по-прежнему ждёт вашего решения.`
    : "Продолжаю.";
}

/**
 * Кому передать указание: агенту открытой истории, агентам, названным
 * в сообщении, иначе всем работающим агентам графа. Вопрос агента тоже
 * принимает указание, если больше некому.
 */
function noteTargets(
  context: RunContext,
  state: RunState,
  lower: string,
  openStepId: string | null
): string[] {
  const openStatus = openStepId ? state.steps[openStepId]?.status : undefined;
  if (openStepId && (openStatus === "running" || openStatus === "asking")) {
    return [openStepId];
  }
  const working = workingStepIds(state);
  const named = working.filter((stepId) =>
    lower.includes(stepAgent(context, stepId).stem)
  );
  if (named.length > 0) return named;
  const inGraph = working.filter((stepId) => findStep(context, stepId).nodeId);
  if (inGraph.length > 0) return inGraph;
  if (working.length > 0) return working;
  const waiting = findWaiting(state);
  return waiting?.kind === "question" ? [waiting.stepId] : [];
}

/** На HILT указание ждёт решения: его получит агент после «Одобрить». */
function rememberForApproval(
  context: RunContext,
  state: RunState,
  visitId: string,
  message: string
): OrchestratorTurn {
  const nodeId = state.visits[visitId]!.nodeId;
  const name = hiltName(context, nodeId);
  const nextSteps = primarySteps(
    context,
    columnOf(context.columns, nodeId) + 1
  ).filter((step) => !state.steps[step.id]);
  const dative = nextSteps.map((step) => stepAgent(context, step.id).dative);
  const answer =
    nextSteps.length > 0
      ? `Запомнил и передам ${joinNames(dative)}, когда вы примете решение по HILT «${name}». Сам HILT я не прохожу.`
      : `Запомнил. HILT «${name}» ждёт вашего решения: сам я его не прохожу.`;
  const noted = nextSteps.reduce(
    (next, step) => addNote(next, step.id, message),
    state
  );
  return {
    state: emit(noted, { kind: "orchestrator", text: answer }),
    reply: answer,
  };
}
