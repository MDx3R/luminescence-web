import { respond } from "@/shared/api/respond";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

import {
  PERMISSION_LABELS,
  type AssistantMessage,
  type ChatCitation,
  type ChatFileEdits,
  type ChatGenerationInfo,
  type ChatPermissionId,
  type DelegatedReply,
  type HandoffItem,
  type MessageMention,
  type TraceStep,
  type UserAnswerItem,
} from "./types";

export interface MockReplyInput {
  /** Идентификатор генерируемого ответа (для детерминированности тестов). */
  replyId: string;
  prompt: string;
  mentions?: readonly MessageMention[];
  answers?: readonly UserAnswerItem[];
  permissionDecision?: {
    permissionId: ChatPermissionId;
    decision: "once" | "chat" | "deny";
    note?: string;
  };
  /** Привязка к документу при запросе правки. */
  targetDocumentId?: string;
  targetDocumentTitle?: string;
  modelLabel?: string;
  agentName?: string;
  agentInitial?: string;
  agentTone?: TileTone;
  compact?: boolean;
}

const EDIT_KEYWORDS = [
  "правк",
  "исправ",
  "перепиш",
  "сократ",
  "дополн",
  "обнов",
  "отредактир",
];

function isEditIntent(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  return EDIT_KEYWORDS.some((kw) => lower.includes(kw));
}

function formatTimeHHMM(iso: string): string {
  const match = /T(\d{2}:\d{2})/.exec(iso);
  return match?.[1] ?? "14:10";
}

function buildGenerationInfo(
  modelLabel: string,
  toolCount: number,
  citedCount: number
): ChatGenerationInfo {
  const inputTotal = 4200 + toolCount * 1650;
  const outputTotal = 480 + citedCount * 95;
  return {
    headline: `Auto → ${modelLabel} · ${toolCount > 0 ? "2 итерации модели" : "1 итерация модели"}`,
    kpis: [
      {
        label: "Токены",
        value: `${((inputTotal + outputTotal) / 1000).toFixed(1).replace(".", ",")} тыс.`,
        sub: `${(inputTotal / 1000).toFixed(1).replace(".", ",")} тыс. вход · ${(outputTotal / 1000).toFixed(1).replace(".", ",")} тыс. выход`,
      },
      {
        label: "Инструменты",
        value: `${toolCount} вызова`,
        sub: "0 ошибок",
      },
      {
        label: "Источники",
        value: `${citedCount} из ${Math.max(citedCount, 2)}`,
        sub: "процитировано",
      },
      {
        label: "Стоимость",
        value: "1,4 ₽",
        sub: "0,2 ₽ экономии",
      },
    ],
    sides: [
      {
        label: "Вход",
        total: `${inputTotal} токенов`,
        rows: [
          {
            label: "Результаты инструментов",
            value: String(Math.round(inputTotal * 0.52)),
            widthPercent: 52,
            colorToken: "var(--info)",
          },
          {
            label: "Фрагменты источников",
            value: String(Math.round(inputTotal * 0.24)),
            widthPercent: 24,
            colorToken: "var(--accent)",
          },
          {
            label: "Системный промпт",
            value: String(Math.round(inputTotal * 0.16)),
            widthPercent: 16,
            colorToken: "var(--muted)",
          },
          {
            label: "Ваше сообщение",
            value: String(Math.round(inputTotal * 0.08)),
            widthPercent: 8,
            colorToken: "var(--wait)",
          },
        ],
      },
      {
        label: "Выход",
        total: `${outputTotal} токенов`,
        rows: [
          {
            label: "Текст ответа",
            value: String(Math.round(outputTotal * 0.72)),
            widthPercent: 72,
            colorToken: "var(--success)",
          },
          {
            label: "Рассуждения",
            value: String(Math.round(outputTotal * 0.21)),
            widthPercent: 21,
            colorToken: "var(--accent)",
          },
          {
            label: "Аргументы вызовов",
            value: String(Math.round(outputTotal * 0.07)),
            widthPercent: 7,
            colorToken: "var(--info)",
          },
        ],
      },
    ],
  };
}

/**
 * Детерминированный локальный движок ответов ассистента.
 * Контекстно реагирует на #упоминания, @агентов, ответы Ask,
 * решения Confirm и запросы на правку документов.
 */
export function buildMockReplySync(input: MockReplyInput): AssistantMessage {
  const now = getNow();
  const timeLabel = formatTimeHHMM(now);
  const modelLabel = input.modelLabel ?? "Sonnet 5.5";
  const agentName = input.agentName ?? "Универсальный";
  const agentInitial = input.agentInitial ?? agentName.slice(0, 1);
  const agentTone = input.agentTone ?? "folder";
  const mentions = input.mentions ?? [];

  const agentMention = mentions.find(
    (m): m is Extract<MessageMention, { kind: "agent" }> => m.kind === "agent"
  );
  const docMentions = mentions.filter(
    (m): m is Extract<MessageMention, { kind: "document" }> =>
      m.kind === "document"
  );
  const sourceMentions = mentions.filter(
    (m): m is Extract<MessageMention, { kind: "source" }> => m.kind === "source"
  );

  // 1. Ответ после решения Confirm (разрешение / отказ)
  if (input.permissionDecision) {
    const { permissionId, decision, note } = input.permissionDecision;
    const permLabel = PERMISSION_LABELS[permissionId];
    if (decision === "deny") {
      return {
        id: input.replyId,
        role: "assistant",
        createdAt: now,
        status: "ready",
        compact: input.compact,
        head: {
          agentId: "universal",
          name: agentName,
          initial: agentInitial,
          tone: agentTone,
          meta: `${modelLabel} · ${timeLabel}`,
        },
        decisionLines: [
          {
            id: `${input.replyId}-dec`,
            text: `${permLabel} · отклонено`,
            rejected: true,
          },
        ],
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: note
                  ? `Действие отменено с учётом вашего комментария («${note}»). Продолжу работу только по локальным источникам папки.`
                  : "Действие отменено. Продолжу работу без использования этого разрешения.",
              },
            ],
          },
        ],
      };
    }

    const scopeSuffix =
      decision === "chat" ? "разрешено в этом чате" : "разрешено один раз";
    const citations: ChatCitation[] = [
      {
        index: 1,
        sourceId: "gost-7-0-100",
        title: "ГОСТ Р 7.0.100-2018",
        where: "п. 5.6",
        sourceType: "web",
        tone: "info",
        quote:
          "Электронный ресурс удалённого доступа включает URL и дату обращения в формате ДД.ММ.ГГГГ.",
      },
    ];

    return {
      id: input.replyId,
      role: "assistant",
      createdAt: now,
      status: "ready",
      compact: input.compact,
      head: {
        agentId: "universal",
        name: agentName,
        initial: agentInitial,
        tone: agentTone,
        meta: `${modelLabel} · ${timeLabel}`,
      },
      decisionLines: [
        {
          id: `${input.replyId}-dec`,
          text: `${permLabel} · ${scopeSuffix}`,
        },
      ],
      trace: {
        label: "Рассуждения и действия",
        meta: "3 шага · 4,2 с",
        steps: [
          {
            id: `${input.replyId}-s1`,
            tone: "route",
            label: `Выбор модели · ${modelLabel}`,
            summary: "Выполнение подтверждённого действия",
            durationLabel: "0,2 с",
          },
          {
            id: `${input.replyId}-s2`,
            tone: permissionId === "web" ? "web" : "book",
            label: permLabel,
            summary: "Получено 3 релевантных фрагмента",
            durationLabel: "1,8 с",
          },
          {
            id: `${input.replyId}-s3`,
            tone: "answer",
            label: "Ответ",
            summary: "Сводка с опорой на найденные материалы",
            durationLabel: "2,2 с",
          },
        ],
      },
      blocks: [
        {
          type: "paragraph",
          inlines: [
            {
              type: "text",
              text: `Выполнил «${permLabel.toLowerCase()}» и проверил актуальные требования `,
            },
            { type: "citation", index: 1 },
            {
              type: "text",
              text: ". Ключевые формулировки готовы к добавлению в документ.",
            },
          ],
        },
      ],
      citations,
      generationInfo: buildGenerationInfo(modelLabel, 1, 1),
    };
  }

  // 2. Ответ после заполнения карточки Ask
  if (input.answers && input.answers.length > 0) {
    const answered = input.answers.filter((item) => !item.skipped);
    const skippedCount = input.answers.length - answered.length;
    const summaryParts = answered.map((item) => `«${item.answer}»`).join(", ");
    const skipNote =
      skippedCount > 0
        ? ` Пропущенные пункты (${skippedCount}) подобрал автоматически по контексту папки.`
        : "";

    const citations: ChatCitation[] = [
      {
        index: 1,
        sourceId: "rag-systematic-review",
        title: "Систематический обзор RAG-систем.pdf",
        where: "с. 3",
        sourceType: "library",
        tone: "info",
        quote:
          "RAG заметно снижает долю выдуманных фактов по сравнению с ответами без поиска.",
        highlight: "заметно снижает",
      },
    ];

    return {
      id: input.replyId,
      role: "assistant",
      createdAt: now,
      status: "ready",
      compact: input.compact,
      head: {
        agentId: "universal",
        name: agentName,
        initial: agentInitial,
        tone: agentTone,
        meta: `${modelLabel} · ${timeLabel}`,
      },
      trace: {
        label: "Рассуждения и действия",
        meta: "3 шага · 5,1 с",
        steps: [
          {
            id: `${input.replyId}-s1`,
            tone: "think",
            label: "Учёт уточнений пользователя",
            summary: summaryParts || "Выбор параметров по умолчанию",
            durationLabel: "0,4 с",
          },
          {
            id: `${input.replyId}-s2`,
            tone: "book",
            label: "Поиск по источникам",
            summary: "Отобраны публикации за выбранный период",
            durationLabel: "1,6 с",
          },
          {
            id: `${input.replyId}-s3`,
            tone: "answer",
            label: "Ответ",
            summary: "Подготовлен план обзора с опорой на источники",
            durationLabel: "3,1 с",
          },
        ],
      },
      blocks: [
        {
          type: "paragraph",
          inlines: [
            {
              type: "text",
              text: summaryParts
                ? `Учёл ваши уточнения: ${summaryParts}.${skipNote} Подготовил подборку релевантных работ `
                : `Параметры выбраны по контексту папки.${skipNote} Подготовил подборку релевантных работ `,
            },
            { type: "citation", index: 1 },
            {
              type: "text",
              text: " и выделил ключевые метрики для сравнения в первой главе.",
            },
          ],
        },
      ],
      citations,
      generationInfo: buildGenerationInfo(modelLabel, 2, 1),
      followUps: [
        {
          id: `${input.replyId}-fu-1`,
          kind: "action",
          label: "Добавить сводную таблицу в Главу 1",
          prompt: "Добавь сводную таблицу сравнения методов в Главу 1",
        },
      ],
    };
  }

  // 3. Основной конвейер: @агент, #упоминания, запрос правки документа
  const steps: TraceStep[] = [
    {
      id: `${input.replyId}-s1`,
      tone: "route",
      label: `Выбор модели · ${modelLabel}`,
      summary: "Анализ запроса и подключённого контекста",
      durationLabel: "0,3 с",
    },
  ];

  const citations: ChatCitation[] = [];
  let citationIdx = 1;

  for (const doc of docMentions) {
    citations.push({
      index: citationIdx++,
      sourceId: doc.documentId,
      title: doc.label.replace(/^#/, ""),
      where: "документ папки",
      sourceType: "library",
      tone: "accent",
    });
  }

  for (const src of sourceMentions) {
    citations.push({
      index: citationIdx++,
      sourceId: src.sourceId,
      title: src.label.replace(/^#/, ""),
      where: "источник",
      sourceType: "library",
      tone: "info",
    });
  }

  if (citations.length === 0) {
    citations.push(
      {
        index: 1,
        sourceId: "gost-7-0-100",
        title: "ГОСТ Р 7.0.100-2018",
        where: "п. 5.6",
        sourceType: "web",
        tone: "info",
        quote:
          "Сведения об электронном ресурсе включают адрес доступа и дату обращения.",
      },
      {
        index: 2,
        sourceId: "department-guidelines",
        title: "Методичка кафедры.pdf",
        where: "с. 14",
        sourceType: "library",
        tone: "danger",
      }
    );
  }

  steps.push({
    id: `${input.replyId}-s2`,
    tone: "book",
    label: "Поиск по источникам",
    summary:
      docMentions.length > 0 || sourceMentions.length > 0
        ? `Проверены упомянутые материалы (${docMentions.length + sourceMentions.length})`
        : "Найдено 3 релевантных фрагмента",
    durationLabel: "1,2 с",
  });

  let handoffs: HandoffItem[] | undefined;
  let delegatedReply: DelegatedReply | undefined;

  if (agentMention) {
    const cleanAgentName = agentMention.label.replace(/^@/, "");
    const mentionInitial = cleanAgentName.slice(0, 1).toUpperCase();
    handoffs = [
      {
        id: `${input.replyId}-ho-1`,
        agentId: agentMention.agentId,
        name: `Позвал: ${cleanAgentName}`,
        initial: mentionInitial,
        tone: "wait",
        task: input.prompt.trim().slice(0, 80) || "Проверить материалы папки",
        status: "done",
      },
    ];
    delegatedReply = {
      head: {
        agentId: agentMention.agentId,
        name: cleanAgentName,
        initial: mentionInitial,
        tone: "wait",
        meta: `позвал ${agentName}`,
      },
      paragraphs: [
        `Проверил запрос по упомянутым материалам. Существенных расхождений не обнаружено, подготовлены конкретные рекомендации.`,
      ],
    };
  }

  let fileEdits: ChatFileEdits | undefined;
  if (isEditIntent(input.prompt) || input.targetDocumentId) {
    const targetDoc = docMentions[0];
    const editTitle =
      input.targetDocumentTitle ??
      (targetDoc
        ? `${targetDoc.label.replace(/^#/, "")}.md`
        : "Глава 1. Обзор литературы.md");
    fileEdits = {
      variant: "inline",
      id: `${input.replyId}-edit-1`,
      documentId:
        input.targetDocumentId ?? targetDoc?.documentId ?? "chapter-1",
      title: editTitle,
      status: "pending",
      statusLabel: "Ждёт решения",
      added: 1,
      removed: 1,
      lines: [
        {
          type: "del",
          text: "Модель генерирует ответ на основе общих знаний без проверки.",
        },
        {
          type: "add",
          text: "Подход RAG дополняет модель поиском по индексированным источникам [1].",
        },
      ],
    };
  }

  steps.push({
    id: `${input.replyId}-s3`,
    tone: "answer",
    label: "Ответ",
    summary: `Сформировано с опорой на ${citations.length} источника`,
    durationLabel: "2,6 с",
  });

  const mentionContext =
    docMentions.length > 0 || sourceMentions.length > 0
      ? `Сопоставил данные из ${[...docMentions, ...sourceMentions].map((m) => m.label).join(" и ")} `
      : "Проверил материалы папки и стандарты оформления ";

  return {
    id: input.replyId,
    role: "assistant",
    createdAt: now,
    status: "ready",
    compact: input.compact,
    head: {
      agentId: "universal",
      name: agentName,
      initial: agentInitial,
      tone: agentTone,
      meta: `${modelLabel} · ${timeLabel}`,
    },
    trace: {
      label: "Рассуждения и действия",
      meta: `${steps.length} шага · 4,1 с`,
      steps,
    },
    handoffs,
    delegatedReply,
    blocks: [
      {
        type: "paragraph",
        inlines: [
          { type: "text", text: mentionContext },
          { type: "citation", index: 1 },
          {
            type: "text",
            text: fileEdits
              ? ". Подготовил правку в документе — примите или отклоните её ниже."
              : ". Основные выводы согласованы и подтверждены ссылками на источники.",
          },
        ],
      },
    ],
    citations,
    fileEdits,
    generationInfo: buildGenerationInfo(
      modelLabel,
      steps.length - 1,
      citations.length
    ),
    followUps: [
      {
        id: `${input.replyId}-fu-1`,
        kind: "action",
        label: "Проверить список литературы по ГОСТ",
        prompt: "Проверь список литературы по ГОСТ Р 7.0.100-2018",
      },
    ],
  };
}

/** Асинхронный контракт мок-движка через respond (возвращает копию). */
export function generateMockReply(
  input: MockReplyInput
): Promise<AssistantMessage> {
  return respond(buildMockReplySync(input));
}
