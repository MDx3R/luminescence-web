import type {
  ChatEntry,
  FolderSettings,
  FolderTree,
} from "@/features/folders/model";

/** Пустая папка макета: один «Новый чат» в группе «Ранее». */
function olderChat(id: string): ChatEntry {
  return {
    kind: "chat",
    id,
    name: "Новый чат",
    lastActivityAt: "2026-10-10T10:00:00+03:00",
  };
}

export const FOLDER_TREE: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "ml-coursework",
      name: "ML-курсовая",
      entries: [
        {
          kind: "chat",
          id: "rag-higher-ed",
          name: "Применение RAG в высшем образовании",
          startedFromGraph: true,
          status: "running",
          lastActivityAt: "2026-10-25T12:00:00+03:00",
        },
        {
          kind: "chat",
          id: "methodology-ideas",
          name: "Идеи для методологии",
          status: "running",
          lastActivityAt: "2026-10-25T13:00:00+03:00",
        },
        {
          kind: "chat",
          id: "topic-choice",
          name: "Выбор темы",
          status: "unread",
          lastActivityAt: "2026-10-24T16:00:00+03:00",
        },
        {
          kind: "chat",
          id: "rag-lit-review",
          name: "Литобзор по RAG в вузах",
          startedFromGraph: true,
          status: "waiting",
          lastActivityAt: "2026-10-22T12:00:00+03:00",
        },
        {
          kind: "chat",
          id: "demand-forecast",
          name: "Нейросети в прогнозировании спроса",
          lastActivityAt: "2026-10-21T11:00:00+03:00",
        },
        {
          kind: "chat",
          id: "answer-metrics",
          name: "Метрики качества ответов",
          lastActivityAt: "2026-10-17T14:09:00+03:00",
        },
        {
          kind: "chat",
          id: "experiment-plan",
          name: "План эксперимента",
          lastActivityAt: "2026-10-16T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "embedding-compare",
          name: "Сравнение эмбеддингов",
          lastActivityAt: "2026-10-15T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "defense-questions",
          name: "Вопросы к защите",
          lastActivityAt: "2026-10-14T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "chart-formatting",
          name: "Оформление графиков",
          lastActivityAt: "2026-10-13T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "dataset-choice",
          name: "Подбор датасета",
          lastActivityAt: "2026-10-12T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "fresh-papers-cleanup",
          name: "Свежие работы и уборка",
          lastActivityAt: "2026-10-11T10:00:00+03:00",
        },
        {
          kind: "chat",
          id: "rag-literature-review",
          name: "Обзор литературы по RAG",
          lastActivityAt: "2026-10-10T10:00:00+03:00",
        },
        {
          kind: "folder",
          id: "chapters",
          name: "Главы",
          entries: [
            {
              kind: "document",
              id: "chapter-1",
              name: "Глава 1. Обзор литературы",
              updatedAt: "2026-10-25T14:06:00+03:00",
            },
            {
              kind: "document",
              id: "chapter-2",
              name: "Глава 2. Методология",
              updatedAt: "2026-10-24T16:20:00+03:00",
            },
          ],
        },
        {
          kind: "folder",
          id: "data",
          name: "Данные",
          entries: [
            {
              kind: "document",
              id: "survey-summary",
              name: "Опрос студентов.csv",
              updatedAt: "2026-10-20T11:00:00+03:00",
            },
            {
              kind: "document",
              id: "rosstat-sample",
              name: "Росстат 2025.xlsx",
              updatedAt: "2026-10-18T09:00:00+03:00",
            },
          ],
        },
        {
          kind: "document",
          id: "coursework",
          name: "Курсовая работа",
          updatedAt: "2026-10-21T15:00:00+03:00",
        },
        {
          kind: "document",
          id: "topic-notes",
          name: "Заметки к теме",
          updatedAt: "2026-10-23T12:40:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "thesis",
      name: "ВКР",
      entries: [
        {
          kind: "chat",
          id: "vkr-plan",
          name: "План ВКР",
          startedFromGraph: true,
          status: "waiting",
          lastActivityAt: "2026-10-25T13:40:00+03:00",
        },
        {
          kind: "chat",
          id: "vkr-originality",
          name: "Проверка оригинальности",
          startedFromGraph: true,
          status: "error",
          lastActivityAt: "2026-10-24T15:00:00+03:00",
        },
        {
          kind: "chat",
          id: "vkr-analogs",
          name: "Обзор аналогов",
          lastActivityAt: "2026-10-22T11:00:00+03:00",
        },
        {
          kind: "document",
          id: "vkr-intro",
          name: "Введение",
          updatedAt: "2026-10-19T11:00:00+03:00",
        },
        {
          kind: "document",
          id: "vkr-domain",
          name: "Глава 1. Анализ предметной области",
          updatedAt: "2026-10-19T10:00:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "journal-article",
      name: "Статья в журнал",
      entries: [
        {
          kind: "chat",
          id: "article-translation",
          name: "Перевод аннотации",
          status: "unread",
          lastActivityAt: "2026-10-25T14:08:00+03:00",
        },
        {
          kind: "chat",
          id: "journal-choice",
          name: "Выбор журнала",
          lastActivityAt: "2026-10-16T10:00:00+03:00",
        },
        {
          kind: "document",
          id: "article-draft",
          name: "Черновик статьи",
          updatedAt: "2026-10-25T11:40:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "english-b2",
      name: "Английский B2",
      entries: [olderChat("new-chat-english-b2")],
    },
    {
      kind: "folder",
      id: "itnou",
      name: "Конференция ИТНОУ",
      entries: [olderChat("new-chat-itnou")],
    },
    {
      kind: "folder",
      id: "stats-course",
      name: "Курс по статистике",
      entries: [olderChat("new-chat-stats")],
    },
    {
      kind: "folder",
      id: "department-guides",
      name: "Методички кафедры",
      entries: [olderChat("new-chat-guides")],
    },
    {
      kind: "folder",
      id: "research-seminar",
      name: "Научный семинар",
      entries: [olderChat("new-chat-seminar")],
    },
    {
      kind: "folder",
      id: "practice-report",
      name: "Отчёт по практике",
      entries: [olderChat("new-chat-practice")],
    },
    {
      kind: "folder",
      id: "admissions-bot",
      name: "Проект: чат-бот приёмной комиссии",
      entries: [olderChat("new-chat-bot")],
    },
    {
      kind: "folder",
      id: "reviews",
      name: "Рецензии",
      entries: [olderChat("new-chat-reviews")],
    },
    {
      kind: "folder",
      id: "diploma",
      name: "Диплом бакалавра (архив)",
      entries: [olderChat("new-chat-diploma")],
    },
    {
      kind: "folder",
      id: "internship",
      name: "Стажировка",
      entries: [olderChat("new-chat-internship")],
    },
  ],
  looseChats: [
    {
      kind: "chat",
      id: "bibliography-format",
      name: "Как оформить список литературы",
      lastActivityAt: "2026-10-25T10:00:00+03:00",
    },
    {
      kind: "chat",
      id: "abstract-translation",
      name: "Перевод аннотации на английский",
      lastActivityAt: "2026-10-22T14:10:00+03:00",
    },
    {
      kind: "chat",
      id: "supervisor-questions",
      name: "Вопросы к научному руководителю",
      lastActivityAt: "2026-10-21T14:10:00+03:00",
      status: "unread",
    },
  ],
};

export const FOLDER_SETTINGS: FolderSettings[] = [
  {
    folderId: "ml-coursework",
    presetId: "literature-analyst",
    sources: {
      mode: "custom",
      scopeIds: ["theory"],
      tags: ["вуз/методички"],
      sourceIds: [],
    },
  },
  {
    folderId: "thesis",
    presetId: "writer",
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  },
  {
    folderId: "journal-article",
    presetId: "writer",
    sources: {
      mode: "custom",
      scopeIds: [],
      tags: ["статья/структура", "статья/требования"],
      sourceIds: [],
    },
  },
  {
    folderId: "diploma",
    presetId: "writer",
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  },
  {
    folderId: "english-b2",
    presetId: "universal-assistant",
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  },
  ...[
    "itnou",
    "stats-course",
    "department-guides",
    "research-seminar",
    "practice-report",
    "admissions-bot",
    "reviews",
    "internship",
  ].map((folderId) => ({
    folderId,
    presetId: "universal-assistant",
    sources: {
      mode: "library" as const,
      scopeIds: [],
      tags: [],
      sourceIds: [],
    },
  })),
];
