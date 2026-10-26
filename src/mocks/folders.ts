import type { FolderTree } from "@/features/folders/model";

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
          minutesAgo: 6,
        },
        {
          kind: "chat",
          id: "methodology-ideas",
          name: "Идеи для методологии",
          status: "running",
          minutesAgo: 1,
        },
        {
          kind: "chat",
          id: "topic-choice",
          name: "Выбор темы",
          status: "unread",
          minutesAgo: 25,
        },
        {
          kind: "chat",
          id: "demand-forecasting",
          name: "Нейросети в прогнозировании спроса",
          startedFromGraph: true,
          meta: "21.10",
        },
        {
          kind: "chat",
          id: "rag-literature-review",
          name: "Литобзор по RAG в вузах",
          startedFromGraph: true,
          meta: "02.10",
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
            },
            { kind: "document", id: "chapter-2", name: "Глава 2. Методология" },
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
            },
            {
              kind: "document",
              id: "rosstat-sample",
              name: "Выборка Росстата",
            },
          ],
        },
        { kind: "document", id: "coursework", name: "Курсовая работа" },
        { kind: "document", id: "topic-notes", name: "Заметки к теме" },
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
          minutesAgo: 30,
        },
        {
          kind: "chat",
          id: "chapter-plan",
          name: "План глав",
          status: "unread",
          minutesAgo: 40,
        },
        {
          kind: "chat",
          id: "logistics-digital-twins",
          name: "Цифровые двойники в логистике",
          startedFromGraph: true,
          status: "paused",
          statusReason: "пауза на шаге «Писатель»",
          minutesAgo: 300,
        },
        { kind: "document", id: "thesis-text", name: "Текст ВКР" },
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
          meta: "11.10",
        },
        { kind: "document", id: "article-draft", name: "Черновик статьи" },
      ],
    },
  ],
  looseChats: [
    {
      kind: "chat",
      id: "bibliography-format",
      name: "Как оформить список литературы",
      meta: "2 ч",
    },
    {
      kind: "chat",
      id: "abstract-translation",
      name: "Перевод аннотации на английский",
      meta: "3 дня",
      status: "running",
      minutesAgo: 4320,
    },
    {
      kind: "chat",
      id: "supervisor-questions",
      name: "Вопросы к научному руководителю",
      meta: "нед.",
      status: "unread",
      minutesAgo: 10080,
    },
  ],
};
