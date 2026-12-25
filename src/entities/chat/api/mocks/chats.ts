import type { ChatThread } from "@/entities/chat/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

/**
 * Мок-фикстуры чатов, согласованные с артбордами ChatDS.dc.html,
 * Ask.dc.html, Confirm.dc.html, ChatPanel.dc.html и Edits.dc.html (37f6649).
 * Исходные объекты не мутируются: все чтения проходят через respond().
 */
export const MOCK_CHATS: readonly ChatThread[] = [
  {
    id: "chat-gost-arxiv",
    title: "Оформление препринта arXiv по ГОСТ",
    folderId: "ml-coursework",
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
          meta: "7 шагов · 3 инструмента · 14,0 с",
          steps: [
            {
              id: "st-1",
              tone: "route",
              label: "Auto → Claude Sonnet 5.5",
              summary:
                "Нужны поиск по источникам и точное оформление по стандарту",
              durationLabel: "0,3 с",
            },
            {
              id: "st-2",
              tone: "think",
              label: "Рассуждение",
              summary:
                "Найти правило ГОСТ для электронных ресурсов, проверить требования кафедры, собрать пример",
              durationLabel: "1,1 с",
            },
            {
              id: "st-3",
              tone: "book",
              label: "search_sources",
              summary:
                "«оформление препринта, электронный ресурс» → 3 фрагмента",
              durationLabel: "1,2 с",
            },
            {
              id: "st-4",
              tone: "web",
              label: "web_search",
              summary:
                "«ГОСТ Р 7.0.100-2018 электронный ресурс» → 6 результатов",
              durationLabel: "2,1 с",
            },
            {
              id: "st-5",
              tone: "web",
              label: "fetch_page",
              summary: "docs.cntd.ru · ГОСТ Р 7.0.100-2018, п. 5.6 → 9 КБ",
              durationLabel: "1,4 с",
            },
            {
              id: "st-6",
              tone: "think",
              label: "Рассуждение",
              summary:
                "Методичка ссылается на ГОСТ Р 7.0.100-2018: пример делаю по нему, «[Электронный ресурс]» не нужен",
              durationLabel: "0,8 с",
            },
            {
              id: "st-7",
              tone: "answer",
              label: "Ответ",
              summary: "1 240 токенов текста · 5 ссылок на источники",
              durationLabel: "7,1 с",
            },
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Да, у вас есть требования кафедры: методичка ссылается на ГОСТ Р 7.0.100-2018 ",
              },
              { type: "citation", index: 2 },
              {
                type: "text",
                text: ". Препринт оформляют как электронный ресурс удалённого доступа: в конце «Текст : электронный», перед этим URL и дата обращения ",
              },
              { type: "citation", index: 1 },
              { type: "text", text: "." },
            ],
          },
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "«Для электронных ресурсов удалённого доступа приводят электронный адрес и дату обращения в круглых скобках» (ГОСТ Р 7.0.100-2018, п. 5.6).",
              },
            ],
          },
          {
            type: "code",
            text: "Lewis, P. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks : preprint. — arXiv:2005.11401. — URL: https://arxiv.org/abs/2005.11401 (дата обращения: 25.10.2026). — Текст : электронный.",
          },
        ],
        citations: [
          {
            index: 1,
            sourceId: "s3",
            title: "ГОСТ Р 7.0.100-2018",
            where: "п. 5.6",
            sourceType: "web",
            tone: "info",
            quote:
              "Для электронных ресурсов удалённого доступа указывают URL и дату обращения.",
          },
          {
            index: 2,
            sourceId: "s4",
            title: "Методичка кафедры по ВКР.docx",
            where: "с. 14",
            sourceType: "library",
            tone: "danger",
          },
          {
            index: 3,
            sourceId: "s5",
            title: "RAG for LLMs: A Survey",
            where: "arXiv:2312.10997",
            sourceType: "web",
            tone: "info",
          },
          {
            index: 4,
            sourceId: "s1",
            title: "Систематический обзор RAG-систем.pdf",
            where: "с. 3",
            sourceType: "library",
            tone: "accent",
          },
          {
            index: 5,
            sourceId: "s2",
            title: "Обзор методов машинного обучения.pdf",
            where: "с. 12",
            sourceType: "library",
            tone: "accent",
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
            id: "fu-ask-1",
            kind: "action",
            label: "Оформить весь мой список литературы по ГОСТ",
            prompt: "Оформить весь мой список литературы по ГОСТ",
          },
          {
            id: "fu-ask-2",
            kind: "action",
            label: "Проверить мой список на ошибки оформления",
            prompt: "Проверить мой список на ошибки оформления",
          },
          {
            id: "fu-ask-3",
            kind: "action",
            label: "Показать, как оформить статью из журнала",
            prompt: "Показать, как оформить статью из журнала",
          },
          {
            id: "fu-ask-4",
            kind: "action",
            label: "Сравнить ГОСТ Р 7.0.100-2018 и ГОСТ 7.1-2003",
            prompt: "Сравнить ГОСТ Р 7.0.100-2018 и ГОСТ 7.1-2003",
          },
          {
            id: "fu-saved-1",
            kind: "saved",
            label: "Сохранено в источники · Теория",
            sourceId: "s3",
          },
        ],
      },
      {
        id: "m-gost-3",
        role: "user",
        createdAt: "2026-10-25T14:04:00+03:00",
        text: "А если эта статья позже вышла на конференции?",
      },
      {
        id: "m-gost-4",
        role: "assistant",
        createdAt: "2026-10-25T14:05:00+03:00",
        status: "writing",
        head: {
          agentId: "universal",
          name: "Универсальный",
          initial: "У",
          tone: "folder",
          meta: "Sonnet 5.5 · пишет…",
        },
        trace: {
          label: "Рассуждения и действия",
          meta: "4 шага · 1 инструмент · идёт",
          working: true,
          steps: [
            {
              id: "st-a2-1",
              tone: "route",
              label: "Auto → Claude Sonnet 5.5",
              summary: "Уточнение к предыдущему ответу, тот же контекст",
              durationLabel: "0,2 с",
            },
            {
              id: "st-a2-2",
              tone: "think",
              label: "Рассуждение",
              summary:
                "Проверить, вышла ли статья, и показать оформление опубликованной версии",
              durationLabel: "0,9 с",
            },
            {
              id: "st-a2-3",
              tone: "web",
              label: "web_search",
              summary: "«arXiv 2005.11401 published» → NeurIPS 2020",
              durationLabel: "1,8 с",
            },
            {
              id: "st-a2-4",
              tone: "answer",
              label: "Ответ",
              summary: "пишет…",
              durationLabel: "1,0 с",
            },
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Тогда ссылайтесь на опубликованную версию: она прошла рецензирование. Статья Lewis et al. вышла в трудах конференции NeurIPS 2020 ",
              },
              { type: "citation", index: 1 },
              {
                type: "text",
                text: ", поэтому её оформляют как статью из сборника",
              },
            ],
          },
        ],
        citations: [
          {
            index: 1,
            sourceId: "s5",
            title: "NeurIPS 2020 Proceedings",
            where: "с. 9459–9474",
            sourceType: "web",
            tone: "info",
          },
        ],
      },
    ],
  },
  {
    id: "chat-ask-review",
    title: "Подбор литературы по RAG",
    folderId: "ml-coursework",
    agentId: "an",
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
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 13:56",
        },
        trace: {
          label: "Рассуждения и действия",
          meta: "2 шага · 1,4 с",
          steps: [
            {
              id: "st-ask-1",
              tone: "route",
              label: "Auto → Claude Sonnet 5.5",
              summary: "Подбор источников для обзора литературы",
              durationLabel: "0,3 с",
            },
            {
              id: "st-ask-2",
              tone: "think",
              label: "Рассуждение",
              summary:
                "Уточнить временной горизонт и допустимость препринтов перед поиском",
              durationLabel: "1,1 с",
            },
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Перед тем как собирать подборку, уточните два параметра поиска:",
              },
            ],
          },
        ],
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
    folderId: "ml-coursework",
    agentId: "an",
    modelOverride: null,
    status: "waiting",
    updatedAt: NOW,
    temporaryPermissions: [
      { permissionId: "web", scope: "chat", grantedAt: NOW },
    ],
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
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 13:41",
        },
        trace: {
          label: "Рассуждения и действия",
          meta: "2 шага · 1,2 с",
          steps: [
            {
              id: "st-conf-1",
              tone: "book",
              label: "search_sources",
              summary: "«benchmark RAG 2025 2026» → 0 свежих результатов",
              durationLabel: "0,7 с",
            },
            {
              id: "st-conf-2",
              tone: "think",
              label: "Рассуждение",
              summary:
                "В локальных источниках только работы до 2024 года — нужен выход в интернет",
              durationLabel: "0,5 с",
            },
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "В источниках папки нет публикаций за 2025–2026 годы. Чтобы найти свежие бенчмарки, нужно разрешение на поиск в интернете:",
              },
            ],
          },
        ],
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
    id: "chat-methodology",
    title: "Идеи для методологии",
    folderId: "ml-coursework",
    agentId: "an",
    modelOverride: null,
    status: "working",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-meth-1",
        role: "user",
        createdAt: "2026-10-25T12:40:00+03:00",
        text: "Помоги сформулировать методологию сравнения ретриверов для главы 2.",
      },
      {
        id: "m-meth-2",
        role: "assistant",
        createdAt: "2026-10-25T12:41:00+03:00",
        status: "ready",
        compact: true,
        head: {
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 12:41",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Предлагаю сравнить три конфигурации: BM25, плотные эмбеддинги и гибридный поиск с переранжированием на 120 контрольных вопросах.",
              },
            ],
          },
        ],
      },
      {
        id: "m-meth-3",
        role: "user",
        createdAt: "2026-10-25T12:45:00+03:00",
        text: "Добавь проверку значимости различий и сверь термины с методичкой.",
      },
      {
        id: "m-meth-4",
        role: "assistant",
        createdAt: "2026-10-25T12:47:00+03:00",
        status: "ready",
        compact: true,
        head: {
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 12:47",
        },
        handoffs: [
          {
            id: "ho-meth-1",
            agentId: "nc",
            name: "Позвал: Нормоконтролёр",
            initial: "Н",
            tone: "success",
            task: "Проверить соответствие терминов и ссылок методичке кафедры",
            status: "done",
          },
        ],
        delegatedReply: {
          head: {
            agentId: "nc",
            name: "Нормоконтролёр",
            initial: "Н",
            tone: "success",
            meta: "позвал Аналитик литературы",
          },
          paragraphs: [
            "Термины «полнота извлечения (Recall@k)» и «достоверность (Faithfulness)» оформлены корректно; подпись к Таблице 1 приведена к ГОСТ 7.32.",
          ],
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Добавил критерий Уилкоксона (p < 0,01) и сверил формулировки с методичкой кафедры.",
              },
            ],
          },
        ],
      },
      {
        id: "m-meth-5",
        role: "user",
        createdAt: "2026-10-25T12:55:00+03:00",
        text: "Отлично, теперь подготовь план обзора для главы 1.",
      },
      {
        id: "m-meth-6",
        role: "assistant",
        createdAt: "2026-10-25T13:00:00+03:00",
        status: "ready",
        compact: true,
        head: {
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 13:00",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "План обзора готов: 1.1 Генерация с извлечением, 1.2 Сравнение ретриверов, 1.3 Применение в высшем образовании. Жду подтверждения, чтобы перенести правки в Главу 1.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-edits",
    title: "Правки в Главе 1 и Заметках",
    folderId: "ml-coursework",
    agentId: "an",
    modelOverride: null,
    status: "idle",
    updatedAt: NOW,
    temporaryPermissions: [],
    messages: [
      {
        id: "m-ed-1",
        role: "user",
        createdAt: "2026-10-25T13:10:00+03:00",
        text: "@Аналитик литературы сверь выводы в #Глава 1. Обзор литературы с таблицей из #Датасет вопросов студентов.csv.",
        segments: [
          {
            type: "mention",
            mention: {
              kind: "agent",
              agentId: "an",
              label: "@Аналитик литературы",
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
              sourceId: "s9",
              label: "#Датасет вопросов студентов.csv",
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
          agentId: "an",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
          meta: "Sonnet 5.5 · 13:12",
        },
        handoffs: [
          {
            id: "ho-1",
            agentId: "nc",
            name: "Позвал: Нормоконтролёр",
            initial: "Н",
            tone: "success",
            task: "Проверить библиографические ссылки по ГОСТ Р 7.0.5",
            status: "done",
          },
        ],
        delegatedReply: {
          head: {
            agentId: "nc",
            name: "Нормоконтролёр",
            initial: "Н",
            tone: "success",
            meta: "позвал Аналитик литературы",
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
                text: "Подготовил изменения в двух документах папки — можно принять все или разобрать по файлам.",
              },
            ],
          },
        ],
        fileEdits: {
          variant: "folder",
          id: "fe-folder-1",
          title: "Изменения в папке · 2 файла",
          files: [
            {
              id: "fe-f1",
              documentId: "chapter-1",
              path: "Главы/Глава 1. Обзор литературы.md",
              added: 18,
              removed: 4,
              state: "pending",
              lines: [
                {
                  type: "del",
                  text: "RAG заметно снижает долю выдуманных фактов.",
                },
                {
                  type: "add",
                  text: "RAG снижает долю выдуманных фактов на 30–45 % на открытых наборах вопросов.",
                },
              ],
            },
            {
              id: "fe-f2",
              documentId: "notes",
              path: "Заметки к теме.md",
              added: 8,
              removed: 2,
              state: "pending",
              lines: [
                {
                  type: "del",
                  text: "Сверить все ссылки на arXiv.",
                },
                {
                  type: "add",
                  text: "Сверить все ссылки на препринты arXiv с датой обращения.",
                },
              ],
            },
          ],
        },
      },
    ],
  },
  {
    id: "chat-gost-error",
    title: "Проверка оформления по ГОСТ",
    folderId: "ml-coursework",
    agentId: "nc",
    modelOverride: null,
    status: "error",
    updatedAt: "2026-10-25T12:40:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-err-1",
        role: "user",
        createdAt: "2026-10-25T12:39:00+03:00",
        text: "Проверь оформление списка литературы по #scan_2019_vak.pdf.",
      },
      {
        id: "m-err-2",
        role: "assistant",
        createdAt: "2026-10-25T12:40:00+03:00",
        status: "error",
        head: {
          agentId: "nc",
          name: "Нормоконтролёр",
          initial: "Н",
          tone: "success",
          meta: "Haiku 4.5 · 12:40",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Не удалось прочитать scan_2019_vak.pdf: файл является сканом без текстового слоя.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-topic-choice",
    title: "Выбор темы",
    folderId: "ml-coursework",
    agentId: "sv",
    modelOverride: null,
    status: "unread",
    updatedAt: "2026-10-24T15:00:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-topic-1",
        role: "user",
        createdAt: "2026-10-24T14:58:00+03:00",
        text: "Помоги сузить тему курсовой по RAG в образовании.",
      },
      {
        id: "m-topic-2",
        role: "assistant",
        createdAt: "2026-10-24T15:00:00+03:00",
        status: "ready",
        head: {
          agentId: "sv",
          name: "Научный руководитель",
          initial: "Н",
          tone: "accent",
          meta: "Sonnet 5.5 · 15:00",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Сфокусируйтесь на оценке фактической точности и цитируемости ответов RAG-ассистента по учебным материалам.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-metrics",
    title: "Метрики качества ответов",
    folderId: "ml-coursework",
    agentId: "mt",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-14T14:20:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-met-1",
        role: "user",
        createdAt: "2026-10-14T14:18:00+03:00",
        text: "Какие метрики выбрать для оценки качества ретривера и генерации?",
      },
      {
        id: "m-met-2",
        role: "assistant",
        createdAt: "2026-10-14T14:20:00+03:00",
        status: "ready",
        head: {
          agentId: "mt",
          name: "Методолог",
          initial: "М",
          tone: "info",
          meta: "Opus 5.5 · 14:20",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Для ретривера используйте Recall@5 и MRR, а для генерации — Faithfulness (доля подтверждённых цитатами утверждений).",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-experiment-plan",
    title: "План эксперимента",
    folderId: "ml-coursework",
    agentId: "mt",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-12T13:12:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-exp-1",
        role: "user",
        createdAt: "2026-10-12T13:10:00+03:00",
        text: "Составь план эксперимента для сравнения двух конфигураций RAG.",
      },
      {
        id: "m-exp-2",
        role: "assistant",
        createdAt: "2026-10-12T13:12:00+03:00",
        status: "ready",
        head: {
          agentId: "mt",
          name: "Методолог",
          initial: "М",
          tone: "info",
          meta: "Opus 5.5 · 13:12",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Разделите выборку из 120 вопросов на три типа сложности и зафиксируйте единый набор источников.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-embeddings",
    title: "Сравнение эмбеддингов",
    folderId: "ml-coursework",
    agentId: "sv",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-09T11:00:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-emb-1",
        role: "user",
        createdAt: "2026-10-09T10:58:00+03:00",
        text: "Какие модели эмбеддингов лучше работают с русскоязычными научными текстами?",
      },
      {
        id: "m-emb-2",
        role: "assistant",
        createdAt: "2026-10-09T11:00:00+03:00",
        status: "ready",
        head: {
          agentId: "sv",
          name: "Научный руководитель",
          initial: "Н",
          tone: "accent",
          meta: "Sonnet 5.5 · 11:00",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Стоит сравнить multilingual-e5-large и bge-m3 на корпусе методичек и статей.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-baselines",
    title: "Бейзлайны и датасеты",
    folderId: "ml-coursework",
    agentId: "sv",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-06T10:00:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-base-1",
        role: "user",
        createdAt: "2026-10-06T09:58:00+03:00",
        text: "Какие бейзлайны включить в сравнительную таблицу?",
      },
      {
        id: "m-base-2",
        role: "assistant",
        createdAt: "2026-10-06T10:00:00+03:00",
        status: "ready",
        head: {
          agentId: "sv",
          name: "Научный руководитель",
          initial: "Н",
          tone: "accent",
          meta: "Sonnet 5.5 · 10:00",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Включите BM25, плотный поиск и гибридный поиск с переранжированием.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-chunking",
    title: "Размер чанков и перекрытие",
    folderId: "ml-coursework",
    agentId: "mt",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-04T18:30:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-chunk-1",
        role: "user",
        createdAt: "2026-10-04T18:28:00+03:00",
        text: "Какой размер фрагментов выбрать для разбиения PDF-учебников?",
      },
      {
        id: "m-chunk-2",
        role: "assistant",
        createdAt: "2026-10-04T18:30:00+03:00",
        status: "ready",
        head: {
          agentId: "mt",
          name: "Методолог",
          initial: "М",
          tone: "info",
          meta: "Opus 5.5 · 18:30",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Начните с окна 400–500 токенов и перекрытия 15 %, учитывая границы заголовков.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-gost-tables",
    title: "Оформление таблиц и рисунков",
    folderId: "ml-coursework",
    agentId: "sv",
    modelOverride: null,
    status: "idle",
    updatedAt: "2026-10-02T11:15:00+03:00",
    temporaryPermissions: [],
    messages: [
      {
        id: "m-tbl-1",
        role: "user",
        createdAt: "2026-10-02T11:12:00+03:00",
        text: "Где размещается подпись таблицы по ГОСТ 7.32?",
      },
      {
        id: "m-tbl-2",
        role: "assistant",
        createdAt: "2026-10-02T11:15:00+03:00",
        status: "ready",
        head: {
          agentId: "sv",
          name: "Научный руководитель",
          initial: "Н",
          tone: "accent",
          meta: "Sonnet 5.5 · 11:15",
        },
        blocks: [
          {
            type: "paragraph",
            inlines: [
              {
                type: "text",
                text: "Название таблицы помещают над таблицей слева без абзацного отступа в формате «Таблица 1 — Название».",
              },
            ],
          },
        ],
      },
    ],
  },
];
