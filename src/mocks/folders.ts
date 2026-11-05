import type { FolderSettings, FolderTree } from "@/features/folders/model";

export const FOLDER_TREE: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "ml-coursework",
      name: "ML-курсовая",
      entries: [
        {
          kind: "chat",
          id: "rag-in-higher-education",
          name: "Применение RAG в высшем образовании",
          startedFromGraph: true,
          status: "running",
          statusReason:
            "2 агента параллельно: Аналитик практик вузов, Нормоконтролёр",
          lastActivityAt: "2026-10-25T14:04:00+03:00",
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
          lastActivityAt: "2026-10-25T13:45:00+03:00",
        },
        {
          kind: "chat",
          id: "demand-forecasting",
          name: "Нейросети в прогнозировании спроса",
          startedFromGraph: true,
          lastActivityAt: "2026-10-21T18:00:00+03:00",
        },
        {
          kind: "chat",
          id: "rag-literature-review",
          name: "Литобзор по RAG в вузах",
          startedFromGraph: true,
          lastActivityAt: "2026-10-02T12:00:00+03:00",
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
              name: "Сводка опроса студентов",
              updatedAt: "2026-10-20T11:00:00+03:00",
            },
            {
              kind: "document",
              id: "rosstat-sample",
              name: "Выборка Росстата",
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
        {
          kind: "chat",
          id: "coursework-standard-live",
          name: "Курсовая работа (стандарт)",
          startedFromGraph: true,
          status: "running",
          lastActivityAt: "2026-10-25T14:10:00+03:00",
        },
        {
          kind: "chat",
          id: "coursework-plan-wait",
          name: "Курсовая работа (стандарт)",
          startedFromGraph: true,
          status: "waiting",
          statusReason: "Аналитик ждёт подтверждения плана обзора",
          lastActivityAt: "2026-10-25T13:50:00+03:00",
        },
        {
          kind: "chat",
          id: "answer-metrics",
          name: "Метрики качества ответов",
          status: "unread",
          lastActivityAt: "2026-10-25T14:09:00+03:00",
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
          id: "it-graduates-market",
          name: "Рынок труда выпускников ИТ",
          startedFromGraph: true,
          status: "error",
          statusReason: "Исследователь не смог подключиться к «Росстат»",
          lastActivityAt: "2026-10-25T13:40:00+03:00",
        },
        {
          kind: "chat",
          id: "chapter-plan",
          name: "План глав",
          status: "unread",
          lastActivityAt: "2026-10-25T13:30:00+03:00",
        },
        {
          kind: "chat",
          id: "logistics-digital-twins",
          name: "Цифровые двойники в логистике",
          startedFromGraph: true,
          status: "paused",
          statusReason: "пауза на шаге «Писатель»",
          lastActivityAt: "2026-10-25T09:10:00+03:00",
        },
        {
          kind: "document",
          id: "thesis-text",
          name: "Текст ВКР",
          updatedAt: "2026-10-25T11:15:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "journal-article",
      name: "Статья в журнал",
      entries: [
        { kind: "chat", id: "imrad-structure", name: "Структура IMRaD" },
        {
          kind: "chat",
          id: "generative-ethics",
          name: "Этика генеративных моделей",
          startedFromGraph: true,
          lastActivityAt: "2026-10-11T16:00:00+03:00",
        },
        {
          kind: "document",
          id: "article-draft",
          name: "Черновик статьи",
          updatedAt: "2026-10-25T11:40:00+03:00",
        },
        {
          kind: "document",
          id: "article-intro",
          name: "Введение",
          updatedAt: "2026-10-25T14:05:00+03:00",
        },
        {
          kind: "chat",
          id: "gost-check",
          name: "Проверка оформления по ГОСТ",
          status: "error",
          statusReason: "Не удалось прочитать scan_2019_vak.pdf",
          lastActivityAt: "2026-10-25T13:00:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "diploma",
      name: "Диплом",
      entries: [],
    },
    {
      kind: "folder",
      id: "english-b2",
      name: "Английский B2",
      entries: [],
    },
  ],
  looseChats: [
    {
      kind: "chat",
      id: "bibliography-format",
      name: "Как оформить список литературы",
      lastActivityAt: "2026-10-24T16:00:00+03:00",
    },
    {
      kind: "chat",
      id: "abstract-translation",
      name: "Перевод аннотации на английский",
      lastActivityAt: "2026-10-22T14:10:00+03:00",
      status: "running",
    },
    {
      kind: "chat",
      id: "supervisor-questions",
      name: "Вопросы к научному руководителю",
      lastActivityAt: "2026-10-18T14:10:00+03:00",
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
];
