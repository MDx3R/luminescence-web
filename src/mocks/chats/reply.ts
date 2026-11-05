import type {
  AnswerStep,
  AssistantMessage,
  FinishedAnswer,
  PresentedAgent,
} from "@/features/chats/model";
import {
  getModelOption,
  type ModelChoice,
  type ModelId,
} from "@/features/models/catalog";
import { demoGeneration } from "@/mocks/chats/generation";

/** Время демо-ответа, как у готового ответа в чате про список литературы. */
const DEMO_COMPLETED_AT = "2026-10-25T14:02:00+03:00";

function answeredModel(choice: ModelChoice): ModelId {
  return choice === "auto" ? "sonnet-5.5" : choice;
}

function excerpt(question: string): string {
  const text = question.trim().replace(/\s+/g, " ");
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

/**
 * Готовый демо-ответ на сообщение с главной или из поля чата.
 * Модель не вызывается: ход ответа и сведения собираются как у остальных моков.
 */
export function mockAssistantReply(
  question: string,
  options?: { id?: string; modelChoice?: ModelChoice }
): FinishedAnswer {
  const modelChoice = options?.modelChoice ?? "auto";
  const model = answeredModel(modelChoice);
  const modelName = getModelOption(model).name;
  const quote = excerpt(question);
  const steps: AnswerStep[] = [
    {
      kind: "route",
      title: modelChoice === "auto" ? `Auto → ${modelName}` : modelName,
      summary: "Демо-ответ без вызова модели",
      durationMs: 300,
      detail: `Сложность: низкая\n→ ${modelName}`,
    },
    {
      kind: "reasoning",
      title: "Рассуждение",
      summary: "Собрать короткий вывод по формулировке вопроса",
      durationMs: 800,
      detail: quote,
    },
    {
      kind: "answer",
      title: "Ответ",
      summary: "демо-текст без источников",
      durationMs: 1200,
      detail: "stop_reason: end_turn",
    },
  ];

  return {
    role: "assistant",
    id: options?.id ?? "reply",
    status: "done",
    modelChoice,
    model,
    completedAt: DEMO_COMPLETED_AT,
    steps,
    blocks: [
      {
        kind: "paragraph",
        content: [
          `Это демо-ответ, модель не вызывалась. По вопросу «${quote}» я бы сначала посмотрел ваши источники, затем собрал короткий вывод со ссылками.`,
        ],
      },
    ],
    hits: [],
    followUps: [
      "Разобрать это подробнее по источникам",
      "Собрать список, что проверить дальше",
    ],
    generation: demoGeneration(steps, {
      iterations: 1,
      input: [
        { kind: "system-prompt", tokens: 800, note: "из кэша" },
        { kind: "user-message", tokens: Math.max(20, quote.length) },
      ],
      output: [
        { kind: "answer-text", tokens: 120 },
        { kind: "reasoning", tokens: 40, note: "1 шаг" },
      ],
      costRub: 0.2,
      cacheSavingsRub: 0.1,
    }),
  };
}

/**
 * Готовая реплика ассистента с заданным текстом. Модель не вызывается:
 * ход и сведения те же, что у остальных демо-ответов.
 */
export function mockFollowUp(
  text: string,
  id: string,
  presentedAs?: PresentedAgent
): FinishedAnswer {
  const reply = mockAssistantReply(text, { id, modelChoice: "sonnet-5.5" });
  return {
    ...reply,
    presentedAs,
    hits: [],
    followUps: [],
    blocks: [{ kind: "paragraph", content: [text] }],
  };
}

/** Ответ, который ещё пишется: ход виден, текст обрывается курсором. */
export function mockStreamingReply(id: string): AssistantMessage {
  return {
    role: "assistant",
    id,
    status: "streaming",
    modelChoice: "auto",
    model: "sonnet-5.5",
    inputTokens: 4200,
    steps: [
      {
        kind: "route",
        title: "Auto → Claude Sonnet 5.5",
        summary: "Продолжение уже открытого чата",
        durationMs: 200,
        detail: "→ Sonnet 5.5",
      },
      {
        kind: "reasoning",
        title: "Рассуждение",
        summary: "Сверяю план с тем, что уже написано",
        durationMs: 900,
        detail: "Сначала сверю текущий план, потом продолжу текст.",
      },
      {
        kind: "answer",
        title: "Ответ",
        summary: "пишет…",
        durationMs: 1000,
        detail: "streaming…",
        running: true,
      },
    ],
    blocks: [
      {
        kind: "paragraph",
        content: ["Продолжаю по текущему плану. Сначала сверю структуру"],
      },
    ],
    hits: [],
  };
}
