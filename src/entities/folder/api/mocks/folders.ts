import type { FolderSettings, FolderTree } from "@/entities/folder/model/types";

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
          id: "chat-methodology",
          name: "Идеи для методологии",
          status: "running",
          lastActivityAt: "2026-10-25T13:00:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-gost-arxiv",
          name: "Оформление препринта arXiv по ГОСТ",
          lastActivityAt: "2026-10-25T14:02:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-ask-review",
          name: "Подбор литературы по RAG",
          status: "waiting",
          statusReason: "Уточнить период и источники поиска",
          lastActivityAt: "2026-10-25T13:56:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-confirm-web",
          name: "Проверка бенчмарков RAG 2025–2026",
          status: "waiting",
          statusReason: "Разрешить поиск в интернете",
          lastActivityAt: "2026-10-25T13:41:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-edits",
          name: "Правки в Главе 1 и Заметках",
          lastActivityAt: "2026-10-25T13:12:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-gost-error",
          name: "Проверка оформления по ГОСТ",
          status: "error",
          lastActivityAt: "2026-10-25T12:40:00+03:00",
        },
        {
          kind: "chat",
          id: "chat-metrics",
          name: "Метрики качества ответов",
          status: "unread",
          lastActivityAt: "2026-10-20T14:20:00+03:00",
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
              id: "notes",
              name: "Заметки к теме",
              updatedAt: "2026-10-24T16:20:00+03:00",
            },
          ],
        },
      ],
    },
    {
      kind: "folder",
      id: "thesis",
      name: "Диплом",
      initials: "Д",
      tone: "success",
      pinned: true,
      entries: [],
    },
    {
      kind: "folder",
      id: "journal-article",
      name: "Статья в журнал",
      initials: "С",
      tone: "amber",
      pinned: false,
      entries: [
        {
          kind: "document",
          id: "intro",
          name: "Введение",
          updatedAt: "2026-10-25T11:40:00+03:00",
        },
      ],
    },
    {
      kind: "folder",
      id: "english-b2",
      name: "Английский B2",
      initials: "А",
      tone: "rose",
      pinned: false,
      entries: [],
    },
  ],
  looseChats: [],
};

/** Настройки папок с внешними `kbIds`, `sourceIds`, `agentId` и переключателем автодополнения. */
export const MOCK_FOLDER_SETTINGS: FolderSettings[] = [
  {
    folderId: "ml-coursework",
    kbIds: ["rag", "gost"],
    sourceIds: ["s1", "s4", "s3", "s5", "s9", "s6"],
    agentId: "sv",
    autocompleteEnabled: true,
  },
  {
    folderId: "thesis",
    kbIds: ["gost"],
    sourceIds: ["s3"],
    agentId: "sv",
    autocompleteEnabled: true,
  },
  {
    folderId: "journal-article",
    kbIds: ["meth"],
    sourceIds: ["s8"],
    agentId: "ed",
    autocompleteEnabled: false,
  },
  {
    folderId: "english-b2",
    kbIds: [],
    sourceIds: [],
    agentId: "tr",
    autocompleteEnabled: true,
  },
];
