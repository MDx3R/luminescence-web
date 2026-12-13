import type { ChatThread } from "@/entities/chat/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

/**
 * Мок-фикстуры чатов, согласованные с артбордами ChatDS.dc.html,
 * Ask.dc.html, Confirm.dc.html, ChatPanel.dc.html и Edits.dc.html (97e716f).
 * Исходные объекты не мутируются: все чтения проходят через respond().
 */
export const MOCK_CHATS: readonly ChatThread[] = [
  {
    id: "chat-gost-arxiv",
    title: "Оформление препринта arXiv по ГОСТ",
    folderId: "folder-ml-coursework",
    agentId: "universal",
    modelOverride: null,
    status: "idle",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-gost-1",
        role: "user",
        createdAt: "2026-10-25T14:01:00+03:00",
        text: "Как оформить в списке литературы препринт с arXiv по ГОСТ?",
      },
      {
        id: "m-gost-2",
        role: "assistant",
        createdAt: "2026-10-25T14:02:00+03:00",
        status: "ready",
        head: {
          agentId: "universal",
          name: "Универсальный",
          initial: "У",
          tone: "folder",
          meta: "Sonnet 5.5 · 14:02",
        },
        trace: {
          label: "Рассуждения и действия",
          meta: "7 шагов · 14,0 с",
          steps: [
            {
              id: "st-1",
              tone: "route",
              label: "Выбор модели · Sonnet 5.5",
              summary: "Нужны поиск по источникам и оформление по стандарту",
              durationLabel: "0,3 с",
            },
            {
              id: "st-2",
              tone: "book",
              label: "Поиск по источникам",
              summary: "«электронный ресурс» → 3 фрагмента",
              durationLabel: "1,2 с",
            },
            {
              id: "st-3",
              tone: "answer",
              label: "Ответ",
              summary: "1 240 токенов текста · 5 ссылок",
              durationLabel: "6,9 с",
            },
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Методичка ссылается на ГОСТ Р 7.0.100-2018 ",
              },
              { type: "citation", index: 2 },
              {
                type: "text",
                text: ". Препринт оформляют как электронный ресурс: в конце «Текст : электронный», перед этим URL и дата обращения ",
              },
              { type: "citation", index: 1 },
              { type: "text", text: "." },
            ],
          },
          {
            type: "code",
            text: "Lewis, P. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks : preprint. — arXiv:2005.11401. — Текст : электронный.",
          },
        ],
        citations: [
          {
            index: 1,
            sourceId: "gost-7-0-100",
            title: "ГОСТ Р 7.0.100-2018",
            where: "п. 5.6",
            sourceType: "web",
            tone: "info",
            quote:
              "Для электронных ресурсов удалённого доступа указывают URL и дату обращения.",
          },
          {
            index: 2,
            sourceId: "department-guidelines",
            title: "Методичка кафедры.pdf",
            where: "с. 14",
            sourceType: "library",
            tone: "danger",
          },
        ],
        generationInfo: {
          headline: "Auto → Claude Sonnet 5.5 · 2 итерации модели",
          kpis: [
            {
              label: "Токены",
              value: "20,1 тыс.",
              sub: "18,4 тыс. вход · 1,7 тыс. выход",
            },
            { label: "Инструменты", value: "3 вызова", sub: "0 ошибок" },
            { label: "Источники", value: "5 из 6", sub: "процитировано" },
            { label: "Стоимость", value: "2,1 ₽", sub: "0,3 ₽ экономии" },
          ],
          sides: [
            {
              label: "Вход",
              total: "18 400 токенов",
              rows: [
                {
                  label: "Результаты инструментов",
                  value: "10 640",
                  widthPercent: 57.8,
                  colorToken: "var(--info)",
                },
                {
                  label: "Фрагменты источников",
                  value: "3 900",
                  widthPercent: 21.2,
                  colorToken: "var(--accent)",
                },
                {
                  label: "Системный промпт",
                  value: "2 150",
                  widthPercent: 11.7,
                  colorToken: "var(--muted)",
                },
                {
                  label: "Описание инструментов",
                  value: "1 450",
                  widthPercent: 7.9,
                  colorToken: "var(--faint)",
                },
                {
                  label: "Служебная разметка шагов",
                  value: "200",
                  widthPercent: 1.1,
                  colorToken: "var(--line-control)",
                },
                {
                  label: "Ваше сообщение",
                  value: "60",
                  widthPercent: 0.6,
                  colorToken: "var(--wait)",
                },
              ],
            },
            {
              label: "Выход",
              total: "1 740 токенов",
              rows: [
                {
                  label: "Текст ответа",
                  value: "1 240",
                  widthPercent: 71.3,
                  colorToken: "var(--success)",
                },
                {
                  label: "Рассуждения",
                  value: "410",
                  widthPercent: 23.6,
                  colorToken: "var(--accent)",
                },
                {
                  label: "Аргументы вызовов",
                  value: "90",
                  widthPercent: 5.2,
                  colorToken: "var(--info)",
                },
              ],
            },
          ],
        },
        followUps: [
          {
            id: "fu-saved-1",
            kind: "saved",
            label: "Сохранено в источники · Теория",
            sourceId: "gost-7-0-100",
          },
        ],
      },
    ],
  },
  {
    id: "chat-ask-review",
    title: "Подбор литературы по RAG",
    folderId: "folder-ml-coursework",
    agentId: "literature-analyst",
    modelOverride: null,
    status: "waiting",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-ask-1",
        role: "user",
        createdAt: "2026-10-25T13:55:00+03:00",
        text: "Подбери свежие публикации по RAG для первой главы курсовой.",
      },
      {
        id: "m-ask-2",
        role: "assistant",
        createdAt: "2026-10-25T13:56:00+03:00",
        status: "ready",
        head: {
          agentId: "literature-analyst",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 13:56",
        },
        blocks: [],
        ask: {
          id: "ask-rag-scope",
          label: "Вопрос агента",
          status: "pending",
          questions: [
            {
              id: "q-period",
              question:
                "За какой период брать публикации для обзора, если методичка уже задаёт рамку первой главы?",
              options: [
                {
                  id: "o-3y",
                  label: "Последние 3 года",
                  sub: "2023–2026: RAG быстро меняется",
                  recommended: true,
                },
                {
                  id: "o-5y",
                  label: "Последние 5 лет",
                  sub: "2021–2026",
                },
                {
                  id: "o-all",
                  label:
                    "Без ограничений по году, вместе с первыми работами 2020 года и более ранними обзорами",
                  sub: "если в главе нужна история метода, а не только свежие статьи",
                },
              ],
              customPlaceholder: "Свой вариант…",
            },
            {
              id: "q-where",
              question: "Где искать публикации?",
              multi: true,
              options: [
                {
                  id: "o-folder",
                  label: "Источники папки",
                  sub: "ML-курсовая · 12 документов",
                },
                {
                  id: "o-web",
                  label: "Интернет",
                  sub: "arXiv, Google Scholar, eLibrary",
                },
                {
                  id: "o-peer",
                  label:
                    "Только рецензируемые статьи, без препринтов и без пересказов, у которых нет ссылки на сам обзор",
                  sub: "arXiv остаётся в поиске, но не попадает в список источников",
                },
              ],
            },
          ],
        },
      },
    ],
  },
  {
    id: "chat-confirm-web",
    title: "Проверка бенчмарков RAG 2025–2026",
    folderId: "folder-ml-coursework",
    agentId: "literature-analyst",
    modelOverride: null,
    status: "waiting",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-conf-1",
        role: "user",
        createdAt: "2026-10-25T13:40:00+03:00",
        text: "Найди актуальные бенчмарки оценки RAG за 2025–2026 год.",
      },
      {
        id: "m-conf-2",
        role: "assistant",
        createdAt: "2026-10-25T13:41:00+03:00",
        status: "ready",
        head: {
          agentId: "literature-analyst",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5",
        },
        blocks: [],
        confirm: {
          id: "confirm-web-1",
          permissionId: "web",
          label: "Нужно разрешение",
          title: "Искать в интернете?",
          subtitle:
            "Запрос «RAG evaluation benchmark 2025–2026», откроет до 5 страниц.",
          allowLabel: "Разрешить",
          rejectLabel: "Отклонить",
          allowForChat: true,
          status: "pending",
        },
      },
    ],
  },
  {
    id: "chat-folder-edits",
    title: "Правки в Главе 1 и Заметках",
    folderId: "folder-ml-coursework",
    agentId: "folder-editor",
    modelOverride: null,
    status: "idle",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-ed-1",
        role: "user",
        createdAt: "2026-10-25T13:10:00+03:00",
        text: "@Аналитик сверь выводы в #Глава 1. Обзор литературы с таблицей из #experiments.csv.",
        segments: [
          {
            type: "mention",
            mention: {
              kind: "agent",
              agentId: "table-analyst",
              label: "@Аналитик",
            },
          },
          { type: "text", text: " сверь выводы в " },
          {
            type: "mention",
            mention: {
              kind: "document",
              documentId: "chapter-1",
              label: "#Глава 1. Обзор литературы",
            },
          },
          { type: "text", text: " с таблицей из " },
          {
            type: "mention",
            mention: {
              kind: "source",
              sourceId: "experiments-csv",
              label: "#experiments.csv",
            },
          },
          { type: "text", text: "." },
        ],
      },
      {
        id: "m-ed-2",
        role: "assistant",
        createdAt: "2026-10-25T13:12:00+03:00",
        status: "ready",
        compact: true,
        head: {
          agentId: "folder-editor",
          name: "Редактор папки",
          initial: "Р",
          tone: "accent",
          meta: "Sonnet 5.5",
        },
        handoffs: [
          {
            id: "ho-1",
            agentId: "norm-controller",
            name: "Позвал: Нормоконтролёр",
            initial: "Н",
            tone: "wait",
            task: "Проверить библиографические ссылки по ГОСТ Р 7.0.5",
            status: "done",
          },
        ],
        delegatedReply: {
          head: {
            agentId: "norm-controller",
            name: "Нормоконтролёр",
            initial: "Н",
            tone: "wait",
            meta: "позвал Редактор папки",
          },
          paragraphs: [
            "Найдено 2 несоответствия в списке литературы; исправления подготовлены.",
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Подготовил изменения в документах папки — можно принять все или разобрать по файлам.",
              },
            ],
          },
        ],
        fileEdits: {
          variant: "folder",
          id: "fe-folder-1",
          title: "Изменения в папке · 3 файла",
          files: [
            {
              id: "fe-f1",
              documentId: "chapter-2",
              path: "Глава 2. Методика.md",
              added: 18,
              removed: 4,
              state: "pending",
              lines: [
                {
                  type: "del",
                  text: "Статистическая значимость оценивалась визуально.",
                },
                {
                  type: "add",
                  text: "Статистическая значимость подтверждена критерием Уилкоксона (p < 0,01).",
                },
              ],
            },
            {
              id: "fe-f2",
              documentId: "refs",
              path: "Список литературы.md",
              added: 12,
              removed: 3,
              state: "applied",
              lines: [],
            },
            {
              id: "fe-f3",
              documentId: "intro",
              path: "Введение.md",
              added: 6,
              removed: 1,
              state: "reverted",
              lines: [],
            },
          ],
        },
      },
    ],
  },
];
