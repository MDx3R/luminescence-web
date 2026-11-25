import type {
  AnswerStep,
  AnswerStepKind,
  AssistantMessage,
  CitedSource,
  FinishedAnswer,
  SourceHit,
  TokenShare,
} from "@/features/chats/model";
import { describeAnswerModel } from "@/features/models/catalog";
import {
  formatOneDecimal,
  formatRubles,
  formatSeconds,
  formatThousands,
} from "@/lib/format";
import { formatCount } from "@/lib/plural";
import {
  CALL_FORMS,
  ERROR_FORMS,
  ITERATION_FORMS,
  STEP_FORMS,
} from "@/lib/word-forms";

/** Как шаг выглядит: чтение страницы — отдельный вид веб-вызова. */
export type StepVisual =
  "route" | "reasoning" | "sources" | "web" | "page" | "answer";

const STEP_LABEL: Record<StepVisual, string> = {
  route: "Выбор модели",
  reasoning: "Рассуждение",
  sources: "Поиск по источникам",
  web: "Поиск в интернете",
  page: "Чтение страницы",
  answer: "Ответ",
};

const STEP_NOW: Record<StepVisual, string> = {
  route: "Выбираю модель…",
  reasoning: "Рассуждаю…",
  sources: "Ищу в источниках…",
  web: "Ищу в интернете…",
  page: "Читаю страницу…",
  answer: "Пишу ответ…",
};

const TOOL_STEPS = new Set<AnswerStepKind>(["sources", "web"]);

/** Вызов инструмента: поиск по источникам или в интернете. */
export function isToolStep(step: AnswerStep): boolean {
  return TOOL_STEPS.has(step.kind);
}

export function stepVisual(step: AnswerStep): StepVisual {
  if (step.kind === "web") {
    return step.title === "fetch_page" ? "page" : "web";
  }
  if (step.kind === "reasoning") return "reasoning";
  return step.kind;
}

/** Человеческое название шага; имя инструмента остаётся в подсказке. */
export function stepTitle(step: AnswerStep): string {
  const visual = stepVisual(step);
  if (visual === "route") {
    return `${STEP_LABEL.route} · ${step.title.replace(/^Auto → /, "")}`;
  }
  return STEP_LABEL[visual];
}

/** Что происходит прямо сейчас, пока шаг ещё идёт. */
export function stepNow(step: AnswerStep): string {
  return STEP_NOW[stepVisual(step)];
}

export function stepTip(step: AnswerStep): string {
  const visual = stepVisual(step);
  if (visual === "sources" || visual === "web" || visual === "page") {
    return `Инструмент ${step.title}`;
  }
  return STEP_LABEL[visual];
}

/** Подпись живой строки: действие текущего шага. */
export function liveStepLabel(message: AssistantMessage): string | null {
  const live = message.steps.find((step) => step.running);
  return live ? stepNow(live) : null;
}

/** Метки видов в свёрнутой строке: без выбора модели, по первому появлению. */
export function reasoningMarks(
  message: AssistantMessage
): Exclude<StepVisual, "route">[] {
  const seen: Exclude<StepVisual, "route">[] = [];
  for (const step of message.steps) {
    const visual = stepVisual(step);
    if (visual === "route" || seen.includes(visual)) continue;
    seen.push(visual);
  }
  return seen;
}

/** Длительность ответа: сумма шагов, у пишущегося — на текущий момент. */
export function answerDuration(message: AssistantMessage): number {
  return message.steps.reduce((total, step) => total + step.durationMs, 0);
}

/** Виды шагов в порядке первого появления: цветные метки блока рассуждений. */
export function stepKinds(message: AssistantMessage): AnswerStepKind[] {
  return [...new Set(message.steps.map((step) => step.kind))];
}

/**
 * Хвост строки рассуждений. Готовый ответ: «7 шагов · 14,0 с».
 * Пока пишется — только число шагов, действие вынесено в живую подпись.
 */
export function describeSteps(message: AssistantMessage): string {
  const steps = formatCount(message.steps.length, STEP_FORMS);
  if (message.status === "streaming") return steps;
  return `${steps} · ${formatSeconds(answerDuration(message))}`;
}

/** Процитированные источники по порядку номеров. */
export function citedHits(
  message: AssistantMessage
): (SourceHit & { citation: number })[] {
  return message.hits
    .filter(
      (hit): hit is SourceHit & { citation: number } =>
        hit.citation !== undefined
    )
    .sort((a, b) => a.citation - b.citation);
}

export function citedSource(
  message: AssistantMessage,
  citation: number
): CitedSource | undefined {
  return message.hits.find((hit) => hit.citation === citation)?.source;
}

export type AnswerUsage = {
  inputTokens: number;
  /** null — ответ ещё пишется. */
  outputTokens: number | null;
  costRub: number | null;
};

/** Сумма токенов по статьям входа или выхода. */
export function sumTokens(shares: TokenShare[]): number {
  return shares.reduce((total, share) => total + share.tokens, 0);
}

export function answerUsage(message: AssistantMessage): AnswerUsage {
  if (message.status === "streaming") {
    return {
      inputTokens: message.inputTokens,
      outputTokens: null,
      costRub: null,
    };
  }
  return {
    inputTokens: sumTokens(message.generation.input),
    outputTokens: sumTokens(message.generation.output),
    costRub: message.generation.costRub,
  };
}

export type Metric = { label: string; value: string; note?: string };

/** Сводка ответа в карте запроса: модель, время, токены, стоимость. */
export function answerMetrics(message: AssistantMessage): Metric[] {
  const usage = answerUsage(message);
  const duration = formatSeconds(answerDuration(message));
  return [
    {
      label: "Модель",
      value: describeAnswerModel(message.modelChoice, message.model),
    },
    {
      label: "Время",
      value: message.status === "streaming" ? `${duration} · идёт` : duration,
    },
    {
      label: "Токены",
      value: `${formatThousands(usage.inputTokens)} → ${
        usage.outputTokens === null ? "…" : formatThousands(usage.outputTokens)
      }`,
    },
    {
      label: "Стоимость",
      value: usage.costRub === null ? "—" : formatRubles(usage.costRub),
    },
  ];
}

/** Сколько раз за ответ вызывались инструменты. */
export function toolCallCount(message: FinishedAnswer): number {
  return message.generation.tools.reduce(
    (total, tool) => total + tool.calls,
    0
  );
}

/** Сведения о генерации: заголовок и четыре показателя. */
export function generationSummary(message: FinishedAnswer): {
  headline: string;
  kpis: Metric[];
} {
  const { generation } = message;
  const inputTokens = sumTokens(generation.input);
  const outputTokens = sumTokens(generation.output);
  const calls = toolCallCount(message);
  return {
    headline: `${describeAnswerModel(message.modelChoice, message.model, {
      full: true,
    })} · ${formatCount(generation.iterations, ITERATION_FORMS)} модели`,
    kpis: [
      {
        label: "Токены",
        value: formatThousands(inputTokens + outputTokens),
        note: `вход ${formatOneDecimal(inputTokens / 1000)} · выход ${formatOneDecimal(outputTokens / 1000)}`,
      },
      {
        label: "Инструменты",
        value: formatCount(calls, CALL_FORMS),
        note: formatCount(generation.toolErrors, ERROR_FORMS),
      },
      {
        label: "Источники",
        value: `${citedHits(message).length} из ${message.hits.length}`,
        note: "процитировано",
      },
      {
        label: "Стоимость",
        value: formatRubles(generation.costRub),
        note: `кэш сэкономил ${formatRubles(generation.cacheSavingsRub)}`,
      },
    ],
  };
}

/** Текст ответа без разметки ссылок: для копирования. */
export function answerPlainText(message: AssistantMessage): string {
  return message.blocks
    .map((block) =>
      block.kind === "paragraph"
        ? block.content
            .map((part) =>
              typeof part === "string" ? part : `[${part.citation}]`
            )
            .join("")
        : block.text
    )
    .join("\n\n");
}
