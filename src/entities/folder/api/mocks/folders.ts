import type { FolderSettings, FolderTree } from "@/entities/folder/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

/** Начальное дерево папок, документов и свободных чатов для демо. */
export const MOCK_FOLDER_TREE: FolderTree = {
  folders: [
    {
      kind: "folder",
      id: "ml-coursework",
      name: "ML-курсовая",
      initials: "M",
      tone: "accent",
      pinned: true,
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
          statusReason: "Подтвердить правки в главе 1",
          lastActivityAt: "2026-10-22T12:00:00+03:00",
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
          kind: "document",
          id: "coursework",
          name: "Курсовая работа",
          updatedAt: "2026-10-21T15:00:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "thesis",
      name: "ВКР",
      initials: "В",
      tone: "wait",
      pinned: true,
      entries: [
        {
          kind: "chat",
          id: "vkr-plan",
          name: "План ВКР",
          startedFromGraph: true,
          status: "waiting",
          statusReason: "Уточнить объём практической главы",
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
          kind: "document",
          id: "vkr-intro",
          name: "Введение",
          updatedAt: "2026-10-19T11:00:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "journal-article",
      name: "Статья в журнал",
      initials: "С",
      tone: "success",
      pinned: false,
      entries: [
        {
          kind: "chat",
          id: "article-translation",
          name: "Перевод аннотации",
          status: "unread",
          lastActivityAt: NOW,
        },
        {
          kind: "document",
          id: "article-draft",
          name: "Черновик статьи",
          updatedAt: "2026-10-25T11:40:00+03:00",
        },
      ],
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
      id: "supervisor-questions",
      name: "Вопросы к научному руководителю",
      status: "unread",
      lastActivityAt: "2026-10-21T14:10:00+03:00",
    },
  ],
};

/** Настройки папок с внешними `kbIds`, `agentId` и переключателем автодополнения. */
export const MOCK_FOLDER_SETTINGS: FolderSettings[] = [
  {
    folderId: "ml-coursework",
    kbIds: ["rag", "gost"],
    sourceIds: ["s1"],
    agentId: "literature-analyst",
    autocompleteEnabled: true,
  },
  {
    folderId: "thesis",
    kbIds: ["gost"],
    sourceIds: [],
    agentId: "writer",
    autocompleteEnabled: true,
  },
  {
    folderId: "journal-article",
    kbIds: ["meth"],
    sourceIds: [],
    agentId: "writer",
    autocompleteEnabled: false,
  },
];
