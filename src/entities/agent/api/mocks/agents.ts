import { createDefaultPermissionPolicy } from "@/entities/agent/model/permissions";
import type {
  AgentModelSettings,
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { getNow } from "@/shared/lib/clock";

const AUTO_MODEL_SETTINGS: AgentModelSettings = {
  auto: true,
  modelId: "sonnet-5.5",
  depth: "flex",
  history: "compress",
  temperature: 0.5,
  topP: 0.95,
  maxTokens: 4096,
};

const SONNET_MODEL_SETTINGS: AgentModelSettings = {
  auto: false,
  modelId: "sonnet-5.5",
  depth: "mid",
  history: "compress",
  temperature: 0.4,
  topP: 0.9,
  maxTokens: 4096,
};

const OPUS_MODEL_SETTINGS: AgentModelSettings = {
  auto: false,
  modelId: "opus-5.5",
  depth: "high",
  history: "compress",
  temperature: 0.3,
  topP: 0.95,
  maxTokens: 8192,
};

/** Мок-фикстуры личных и подключённых к папкам агентов. */
export function createMockMyAgents(): AgentRecord[] {
  const now = getNow();
  return [
    {
      id: "analyst",
      name: "Аналитик литературы",
      description:
        "Ищет и сравнивает научные статьи, выделяет расхождения и ведёт структурированный обзор.",
      instruction:
        "Всегда сверяй утверждения с прикреплёнными источниками и указывай год публикации и выборку.",
      icon: { kind: "glyph", glyph: "book", hue: "accent" },
      model: { ...AUTO_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "ask",
        edit: "ask",
        create: "ask",
        del: "no",
        code: "no",
      }),
      kbIds: ["kb-ml-papers", "kb-rag-eval"],
      tags: ["исследование", "обзор"],
      scope: { kind: "global", linkedFolderIds: ["ml-coursework", "diploma"] },
      memory: [
        {
          id: "mem-1",
          text: "Сравнительные таблицы оформлять в формате Автор / Год / Метрика / Вывод.",
          createdAt: now,
        },
      ],
      folderMemory: {
        "ml-coursework": [
          {
            id: "fmem-1",
            text: "Фокус на бенчмарках RAG 2024–2026 и метриках faithfulness.",
            createdAt: now,
          },
        ],
      },
      createdAt: "2026-09-10T10:00:00+03:00",
      updatedAt: now,
      librarySourceId: "lib-supervisor",
      pendingUpdate: {
        version: 3,
        updatedAt: now,
        author: "Luminescence",
        note: "Добавлена проверка противоречий между экспериментами и обновлена рекомендация модели.",
        instruction: {
          before:
            "Всегда сверяй утверждения с прикреплёнными источниками и указывай год публикации и выборку.",
          after:
            "Всегда сверяй утверждения с прикреплёнными источниками, указывай год публикации, выборку и явно фиксируй противоречия между статьями.",
          badge: "+1 абзац",
        },
        model: {
          before: { ...AUTO_MODEL_SETTINGS },
          after: { ...SONNET_MODEL_SETTINGS },
        },
        kbIds: {
          added: ["kb-gost-refs"],
          removed: [],
        },
      },
    },
    {
      id: "statistician",
      name: "Статистик",
      description:
        "Считает и проверяет статистические гипотезы по таблицам и итогам экспериментов.",
      instruction:
        "Проверяй предпосылки тестов перед расчётом p-value и всегда приводи доверительные интервалы.",
      icon: { kind: "glyph", glyph: "chart-column", hue: "teal" },
      model: { ...AUTO_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "ask",
        edit: "ask",
        create: "ask",
        del: "no",
        code: "always",
      }),
      kbIds: ["kb-stats-notes"],
      tags: ["статистика", "данные"],
      scope: { kind: "global", linkedFolderIds: ["ml-coursework"] },
      memory: [],
      folderMemory: {},
      createdAt: "2026-09-18T12:00:00+03:00",
      updatedAt: now,
      publication: {
        publishedAt: "2026-10-12T09:00:00+03:00",
        version: 2,
        copiesCount: 12,
        changelog: "Добавлена поддержка непараметрических критериев.",
      },
    },
    {
      id: "norm",
      name: "Нормоконтроль",
      description:
        "Проверяет оформление ссылок, таблиц и библиографии по ГОСТ Р 7.0.5.",
      instruction:
        "Отмечай каждое нарушение ГОСТ с указанием пункта стандарта и готовым вариантом правки.",
      icon: { kind: "glyph", glyph: "shield-check", hue: "csv" },
      model: { ...SONNET_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "no",
        edit: "ask",
        create: "no",
        del: "no",
        code: "no",
      }),
      kbIds: ["kb-gost-refs"],
      tags: ["гост", "оформление"],
      scope: { kind: "global", linkedFolderIds: ["ml-coursework", "diploma"] },
      memory: [],
      folderMemory: {},
      createdAt: "2026-09-22T15:30:00+03:00",
      updatedAt: now,
    },
  ];
}

/** Мок-фикстуры локальных агентов внутри конкретных папок. */
export function createMockFolderLocalAgents(): AgentRecord[] {
  const now = getNow();
  return [
    {
      id: "methodologist",
      name: "Методолог курса",
      description:
        "Следит за структурой курсовой работы, логикой глав и критериями оценки кафедры.",
      instruction:
        "Опирайся на методические указания папки и проверяй связность цели, задач и выводов.",
      icon: { kind: "letter", letter: "М", hue: "amber" },
      model: { ...OPUS_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "no",
        edit: "ask",
        create: "ask",
        del: "no",
        code: "no",
      }),
      kbIds: ["kb-course-rubric"],
      tags: ["курсовая", "методология"],
      scope: { kind: "local", folderId: "ml-coursework" },
      memory: [
        {
          id: "lmem-1",
          text: "Объём практической главы должен быть не меньше 18 страниц.",
          createdAt: now,
        },
      ],
      folderMemory: {},
      createdAt: "2026-10-01T11:00:00+03:00",
      updatedAt: now,
    },
  ];
}

/** Мок-каталог библиотеки агентов. */
export function createMockLibraryAgents(): LibraryAgentItem[] {
  return [
    {
      id: "lib-statistician",
      name: "Статистик",
      author: "Дмитрий К.",
      official: false,
      category: "Данные",
      description:
        "Считает и проверяет статистические гипотезы по таблицам и итогам экспериментов.",
      instruction:
        "Проверяй предпосылки тестов перед расчётом p-value и всегда приводи доверительные интервалы.",
      icon: { kind: "glyph", glyph: "chart-column", hue: "teal" },
      model: { ...AUTO_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "ask",
        edit: "ask",
        create: "ask",
        del: "no",
        code: "no",
      }),
      kbIds: ["kb-stats-notes"],
      tags: ["статистика", "данные"],
      copiesCount: 12,
      publishedAt: "2026-10-12T09:00:00+03:00",
      version: 2,
      isOwn: true,
      installedAgentId: "statistician",
    },
    {
      id: "lib-supervisor",
      name: "Научный руководитель",
      author: "Luminescence",
      official: true,
      category: "Исследование",
      description:
        "Помогает сформулировать гипотезу, выстроить план исследования и критически оценить аргументы.",
      instruction:
        "Задавай уточняющие вопросы по методологии и предлагай проверяемые критерии успеха.",
      icon: { kind: "glyph", glyph: "graduation-cap", hue: "accent" },
      model: { ...AUTO_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "ask",
        edit: "ask",
        create: "ask",
        del: "no",
        code: "no",
      }),
      kbIds: [],
      tags: ["исследование", "диплом"],
      copiesCount: 4820,
      publishedAt: "2026-10-05T10:00:00+03:00",
      version: 3,
      installedAgentId: "analyst",
    },
    {
      id: "lib-editor",
      name: "Научный редактор",
      author: "Luminescence",
      official: true,
      category: "Текст",
      description:
        "Убирает канцеляризмы, выравнивает терминологию и готовит текст к рецензированию.",
      instruction:
        "Предлагай правки с сохранением авторского стиля и объясняй каждую существенную замену.",
      icon: { kind: "glyph", glyph: "pencil", hue: "rose" },
      model: { ...SONNET_MODEL_SETTINGS },
      permissions: createDefaultPermissionPolicy({
        search: "always",
        web: "no",
        edit: "ask",
        create: "no",
        del: "no",
        code: "no",
      }),
      kbIds: [],
      tags: ["редактура", "текст"],
      copiesCount: 3140,
      publishedAt: "2026-09-28T14:00:00+03:00",
      version: 1,
    },
  ];
}
