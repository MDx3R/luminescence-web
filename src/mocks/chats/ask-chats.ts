import type {
  AnswerStep,
  ChatTranscript,
  FinishedAnswer,
  PresentedAgent,
} from "@/features/chats/model";
import type { SourceSelection } from "@/features/sources/model";
import { demoGeneration } from "@/mocks/chats/generation";

const LIBRARY: SourceSelection = {
  mode: "library",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

/** Агент из макета «Вопрос агента»: сиреневая плитка, не пресет чата. */
export const REVIEW_AGENT: PresentedAgent = {
  name: "Научный руководитель",
  initial: "Н",
  icon: "graduation-cap",
  color: "#5B5BD6",
  tint: "#EEEEFB",
};

/** Агент из макета «Подтверждение действия»: янтарная плитка книги. */
const ANALYST_AGENT: PresentedAgent = {
  name: "Аналитик литературы",
  initial: "А",
  icon: "sources",
  color: "var(--amber)",
  tint: "var(--amber-tint)",
};

function settledAnswer(
  id: string,
  text: string,
  durations: [number, number],
  presentedAs?: PresentedAgent
): FinishedAnswer {
  const steps: AnswerStep[] = [
    {
      kind: "reasoning",
      title: "Рассуждение",
      summary: "Уточнить, прежде чем продолжать",
      durationMs: durations[0],
      detail: text,
    },
    {
      kind: "answer",
      title: "Ответ",
      summary: "короткий вывод",
      durationMs: durations[1],
      detail: "stop_reason: end_turn",
    },
  ];
  return {
    role: "assistant",
    id,
    status: "done",
    modelChoice: "sonnet-5.5",
    model: "sonnet-5.5",
    completedAt: "2026-10-25T14:02:00+03:00",
    presentedAs,
    steps,
    blocks: [{ kind: "paragraph", content: [text] }],
    hits: [],
    followUps: [],
    awaitingUser: true,
    generation: demoGeneration(steps, {
      iterations: 1,
      input: [{ kind: "user-message", tokens: 48 }],
      output: [
        { kind: "answer-text", tokens: 40 },
        { kind: "reasoning", tokens: 20 },
      ],
      costRub: 0.1,
      cacheSavingsRub: 0,
    }),
  };
}

/**
 * Подтверждение действия: «Разрешить», «Всегда в этом чате», ответ словами.
 * /chats/fresh-papers-cleanup
 */
export const FRESH_PAPERS_CHAT: ChatTranscript = {
  chatId: "fresh-papers-cleanup",
  presetId: "literature-analyst",
  sources: LIBRARY,
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "fresh-papers-ask",
      text: "Найди свежие работы для заметок и убери из папки устаревшие черновики",
    },
    settledAnswer(
      "fresh-papers-reply",
      "Свежих работ в источниках папки нет — поищу в интернете. Потом проверю черновики.",
      [800, 1600],
      ANALYST_AGENT
    ),
  ],
  confirmations: [
    {
      id: "web",
      title: "Искать в интернете?",
      subtitle:
        "Запрос «RAG evaluation benchmark 2025–2026», откроет до 5 страниц.",
      allowLabel: "Разрешить",
      allowAlways: true,
      danger: false,
      icon: "web",
      label: "Поиск в интернете",
    },
    {
      id: "del",
      title: "Удалить 2 файла из папки?",
      allowLabel: "Удалить",
      allowAlways: false,
      danger: true,
      icon: "delete",
      label: "Удаление черновиков",
      files: [
        { name: "Черновик введения (старый).md", meta: "изменён 12 сен" },
        { name: "Глава 2 — копия.md", meta: "изменён 3 окт" },
      ],
      note: "Файлы можно вернуть из корзины в течение 30 дней.",
    },
  ],
};

/**
 * Вопрос агента на месте поля ввода: варианты и свой ответ.
 * /chats/rag-literature-review
 */
export const RAG_REVIEW_CHAT: ChatTranscript = {
  chatId: "rag-literature-review",
  presetId: "universal-assistant",
  sources: LIBRARY,
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "rag-review-ask",
      text: "Собери обзор литературы по RAG для первой главы",
    },
    settledAnswer(
      "rag-review-reply",
      "Прежде чем искать, уточню две вещи — от них зависит, что попадёт в обзор.",
      [900, 2200],
      REVIEW_AGENT
    ),
  ],
  questions: [
    {
      id: "period",
      prompt: "За какой период брать публикации?",
      multi: false,
      options: [
        {
          label: "Последние 3 года",
          subtitle: "2023–2026: RAG быстро меняется",
          recommended: true,
        },
        { label: "Последние 5 лет", subtitle: "2021–2026" },
        {
          label: "Без ограничений",
          subtitle: "вместе с первыми работами 2020 года",
        },
      ],
    },
    {
      id: "src",
      prompt: "Где искать публикации?",
      multi: true,
      initialPicks: [0, 1],
      options: [
        { label: "Источники папки", subtitle: "ML-курсовая · 12 документов" },
        { label: "Интернет", subtitle: "arXiv, Google Scholar, eLibrary" },
        {
          label: "Только рецензируемые статьи",
          subtitle: "без препринтов",
        },
      ],
    },
  ],
};

export const ASK_CHATS: ChatTranscript[] = [FRESH_PAPERS_CHAT, RAG_REVIEW_CHAT];
