import type {
  AnswerStep,
  AnswerStepKind,
  AssistantMessage,
  CitedSource,
  FinishedAnswer,
  SourceHit,
  TokenShare,
} from "@/features/chats/model";
import {
  CALL_FORMS,
  ERROR_FORMS,
  ITERATION_FORMS,
  STEP_FORMS,
  TOOL_FORMS,
} from "@/features/chats/word-forms";
import { describeAnswerModel } from "@/features/models/catalog";
import {
  formatOneDecimal,
  formatRubles,
  formatSeconds,
  formatThousands,
} from "@/lib/format";
import { formatCount } from "@/lib/plural";

const TOOL_STEPS = new Set<AnswerStepKind>(["sources", "web"]);

export function isToolStep(step: AnswerStep): boolean {
  return TOOL_STEPS.has(step.kind);
}

/** Длительность ответа: сумма шагов, у пишущегося — на текущий момент. */
export function answerDuration(message: AssistantMessage): number {
  return message.steps.reduce((total, step) => total + step.durationMs, 0);
}

/** Виды шагов в порядке первого появления: цветные метки блока рассуждений. */
export function stepKinds(message: AssistantMessage): AnswerStepKind[] {
  return [...new Set(message.steps.map((step) => step.kind))];
}

/** «7 шагов · 3 инструмента · 14,0 с»; пока ответ пишется — «· идёт». */
export function describeSteps(message: AssistantMessage): string {
  const tools = message.steps.filter(isToolStep).length;
  return [
    formatCount(message.steps.length, STEP_FORMS),
    formatCount(tools, TOOL_FORMS),
    message.status === "streaming"
      ? "идёт"
      : formatSeconds(answerDuration(message)),
  ].join(" · ");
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
      block.kind === "code"
        ? block.text
        : block.content
            .map((part) =>
              typeof part === "string" ? part : `[${part.citation}]`
            )
            .join("")
    )
    .join("\n\n");
}
