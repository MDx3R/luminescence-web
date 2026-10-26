import { isToolStep } from "@/features/chats/answer";
import type {
  AnswerStep,
  AnswerStepKind,
  GenerationInfo,
  ToolCallStats,
} from "@/features/chats/model";

const PHASE_OF: Record<AnswerStepKind, string> = {
  route: "Выбор модели",
  reasoning: "Рассуждения",
  sources: "Инструменты",
  web: "Инструменты",
  answer: "Генерация ответа",
};

const PHASE_ORDER = [
  "Выбор модели",
  "Рассуждения",
  "Инструменты",
  "Генерация ответа",
];

/** Результат вызова из сводки шага: «… → 3 фрагмента» → «3 фрагмента». */
function toolResult(step: AnswerStep): string {
  return step.summary.split(" → ").at(-1) ?? step.summary;
}

/**
 * Сведения о генерации демо-ответа: инструменты и этапы считаются по ходу
 * ответа, чтобы цифры в сведениях и на карте запроса совпадали.
 */
export function demoGeneration(
  steps: AnswerStep[],
  usage: Pick<
    GenerationInfo,
    "iterations" | "input" | "output" | "costRub" | "cacheSavingsRub"
  >
): GenerationInfo {
  const tools = new Map<string, ToolCallStats>();
  for (const step of steps.filter(isToolStep)) {
    const known = tools.get(step.title);
    tools.set(step.title, {
      name: step.title,
      calls: (known?.calls ?? 0) + 1,
      durationMs: (known?.durationMs ?? 0) + step.durationMs,
      result: toolResult(step),
    });
  }
  const phases = PHASE_ORDER.map((label) => ({
    label,
    durationMs: steps
      .filter((step) => PHASE_OF[step.kind] === label)
      .reduce((sum, step) => sum + step.durationMs, 0),
  })).filter((phase) => phase.durationMs > 0);

  return { ...usage, tools: [...tools.values()], toolErrors: 0, phases };
}
