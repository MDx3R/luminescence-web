import type {
  AssistantMessage,
  ChatMessage,
  ChatThread,
  ConfirmPayload,
} from "@/entities/chat";

export interface ChatArtboardPresentation {
  chat: ChatThread;
  scopeLabelOverride?: string;
  /** Дополнительные шаги подтверждения (для 2-шагового Confirm.dc.html). */
  confirmQueue?: readonly ConfirmPayload[];
  /** Цитата стандарта (.msg-quote), вставляемая после первого абзаца указанного сообщения. */
  inlineQuotes?: Readonly<Record<string, string>>;
  /** Полоса работающего агента в шапке композера (ChatDS.dc.html). */
  showWorkingBand?: boolean;
  /** Полоса ожидающих правок в шапке композера (ChatDS.dc.html). */
  showFileEditsBand?: boolean;
  /** Упрощённая панель разрешений (Confirm.dc.html). */
  settingsVariant?: "default" | "permissions";
  /** Переопределение роли оркестратора в панели настроек (ChatDS.dc.html). */
  orchestratorOverride?: {
    name: string;
    role: string;
    initial: string;
    tone: "neutral" | "folder" | "wait";
  };
}

const CONFIRM_DELETE_STEP: ConfirmPayload = {
  id: "confirm-del-2",
  permissionId: "delete",
  label: "Нужно разрешение",
  title: "Удалить 2 файла из папки?",
  danger: true,
  files: [
    { id: "f-del-1", name: "Черновик введения (старый).md" },
    { id: "f-del-2", name: "Глава 2 — копия.md" },
  ],
  allowLabel: "Удалить",
  rejectLabel: "Отклонить",
  status: "pending",
};

/** Метаданные файлов для второго шага Confirm.dc.html (не хранятся в базовом типе ConfirmPayload). */
export const CONFIRM_FILE_META: Readonly<Record<string, string>> = {
  "Черновик введения (старый).md": "изменён 12 сен",
  "Глава 2 — копия.md": "изменён 3 окт",
};

/**
 * Проецирует фикстуры 3 эталонных чатов (ChatDS, Ask, Confirm) в точный вид
 * артбордов luminescence-design@37f6649 без изменения общего графа моков.
 */
export function resolveArtboardChat(
  chat: ChatThread
): ChatArtboardPresentation {
  if (chat.id === "chat-gost-arxiv") {
    const messages: ChatMessage[] = chat.messages.map((msg) => {
      if (msg.id === "m-gost-1" && msg.role === "user") {
        return {
          ...msg,
          text: "Как оформить в списке литературы препринт с arXiv по ГОСТ? И есть ли у меня в источниках что-то про это?",
        };
      }
      if (msg.id === "m-gost-2" && msg.role === "assistant") {
        const updated: AssistantMessage = {
          ...msg,
          head: {
            agentId: "universal",
            name: "Универсальный",
            initial: "У",
            tone: "neutral",
            meta: "Sonnet 5.5 · 14:02 · 14 с",
          },
          trace: msg.trace
            ? {
                ...msg.trace,
                meta: "7 шагов · 14,0 с",
                steps: msg.trace.steps.map((step) => {
                  if (step.id === "st-1") {
                    return {
                      ...step,
                      label: "Выбор модели · Claude Sonnet 5.5",
                    };
                  }
                  if (step.id === "st-3") {
                    return { ...step, label: "Поиск по источникам" };
                  }
                  if (step.id === "st-4") {
                    return { ...step, label: "Поиск в интернете" };
                  }
                  if (step.id === "st-5") {
                    return { ...step, label: "Чтение страницы" };
                  }
                  return step;
                }),
              }
            : undefined,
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
                  text: ". Препринт оформляют как электронный ресурс. Вместо «[Электронный ресурс]» в конце указывают «Текст : электронный», а перед этим — URL и дату обращения ",
                },
                { type: "citation", index: 1 },
                { type: "text", text: "." },
              ],
            },
            {
              type: "code",
              text: "Lewis, P. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks : preprint / P. Lewis, E. Perez, A. Piktus [et al.]. — 2020. — arXiv:2005.11401. — URL: https://arxiv.org/abs/2005.11401 (дата обращения: 25.10.2026). — Текст : электронный.",
            },
            {
              type: "paragraph",
              inlines: [
                {
                  type: "text",
                  text: "Методичка просит помечать препринты, чтобы было видно, что работа не прошла рецензирование ",
                },
                { type: "citation", index: 2 },
                {
                  type: "text",
                  text: ". Для этого и нужно «preprint» после заглавия. Идентификатор указывайте в форме, которую рекомендует сам arXiv ",
                },
                { type: "citation", index: 3 },
                {
                  type: "text",
                  text: ". Ещё примеры по новому ГОСТ есть в обзоре ",
                },
                { type: "citation", index: 4 },
                { type: "text", text: " и в руководстве библиотеки " },
                { type: "citation", index: 5 },
                { type: "text", text: "." },
              ],
            },
          ],
          citations: [
            {
              index: 1,
              sourceId: "s3",
              title: "ГОСТ Р 7.0.100-2018",
              where: "п. 5.6 · docs.cntd.ru",
              sourceType: "web",
              tone: "info",
              quote:
                "вид содержания и средство доступа: «Текст : электронный».",
            },
            {
              index: 2,
              sourceId: "s4",
              title: "Методичка кафедры.pdf",
              where: "с. 14 · вуз/методички",
              sourceType: "library",
              tone: "cite",
              quote:
                "Методичка просит помечать препринты, чтобы было видно, что работа не прошла рецензирование.",
            },
            {
              index: 3,
              sourceId: "s5",
              title: "arXiv · Citing articles",
              where: "info.arxiv.org",
              sourceType: "web",
              tone: "info",
              quote:
                "Идентификатор указывайте в форме, которую рекомендует сам arXiv.",
            },
            {
              index: 4,
              sourceId: "s1",
              title: "Электронные ресурсы по ГОСТ Р 7.0.100",
              where: "cyberleninka.ru",
              sourceType: "web",
              tone: "info",
              quote: "Ещё примеры по новому ГОСТ есть в обзоре.",
            },
            {
              index: 5,
              sourceId: "s2",
              title: "Руководство библиотеки вуза",
              where: "kpfu.ru",
              sourceType: "web",
              tone: "info",
              quote: "То же правило есть в руководстве библиотеки.",
            },
          ],
        };
        return updated;
      }
      if (msg.id === "m-gost-3" && msg.role === "user") {
        return {
          ...msg,
          text: "А если препринт потом опубликовали в журнале?",
        };
      }
      if (msg.id === "m-gost-4" && msg.role === "assistant") {
        return {
          ...msg,
          head: {
            agentId: "universal",
            name: "Универсальный",
            initial: "У",
            tone: "neutral",
            meta: "Sonnet 5.5",
          },
          trace: msg.trace
            ? {
                ...msg.trace,
                label: "Пишу ответ…",
                meta: "4 шага",
              }
            : undefined,
        };
      }
      return msg;
    });

    return {
      chat: {
        ...chat,
        title: "Как оформить список литературы",
        messages,
      },
      scopeLabelOverride: "Без папки",
      inlineQuotes: {
        "m-gost-2":
          "п. 5.6 — вид содержания и средство доступа: «Текст : электронный»",
      },
      showWorkingBand: true,
      showFileEditsBand: true,
      settingsVariant: "default",
      orchestratorOverride: {
        name: "Универсальный",
        role: "Отвечает по источникам и вебу",
        initial: "У",
        tone: "neutral",
      },
    };
  }

  if (chat.id === "chat-ask-review") {
    const messages: ChatMessage[] = chat.messages.map((msg) => {
      if (msg.id === "m-ask-1" && msg.role === "user") {
        return {
          ...msg,
          text: "Собери обзор литературы по RAG для первой главы",
        };
      }
      if (msg.id === "m-ask-2" && msg.role === "assistant") {
        return {
          ...msg,
          head: {
            agentId: "universal",
            name: "Универсальный",
            initial: "У",
            tone: "folder",
            meta: "Sonnet 5.5 · сейчас",
          },
          trace: msg.trace
            ? {
                ...msg.trace,
                meta: "2 шага · 3,1 с",
              }
            : undefined,
          blocks: [
            {
              type: "paragraph",
              inlines: [
                {
                  type: "text",
                  text: "Прежде чем искать, уточню две вещи — от них зависит, что попадёт в обзор.",
                },
              ],
            },
          ],
          ask: msg.ask
            ? {
                ...msg.ask,
                questions: [
                  {
                    id: "q-period",
                    question: "За какой период брать публикации?",
                    multi: false,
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
                        label: "Без ограничений",
                        sub: "вместе с первыми работами 2020 года",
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
                        label: "Только рецензируемые статьи",
                        sub: "без препринтов",
                      },
                    ],
                    customPlaceholder: "Свой вариант…",
                  },
                ],
              }
            : undefined,
        };
      }
      return msg;
    });

    return {
      chat: {
        ...chat,
        title: "Обзор литературы по RAG",
        messages,
      },
      settingsVariant: "default",
      orchestratorOverride: {
        name: "Универсальный",
        role: "Отвечает по источникам и вебу",
        initial: "У",
        tone: "folder",
      },
    };
  }

  if (chat.id === "chat-confirm-web") {
    let baseConfirm: ConfirmPayload | undefined;
    const messages: ChatMessage[] = chat.messages.map((msg) => {
      if (msg.id === "m-conf-1" && msg.role === "user") {
        return {
          ...msg,
          text: "Найди свежие работы для заметок и убери из папки устаревшие черновики",
        };
      }
      if (msg.id === "m-conf-2" && msg.role === "assistant") {
        if (msg.confirm?.status === "pending") {
          baseConfirm = msg.confirm;
        }
        return {
          ...msg,
          head: {
            agentId: "an",
            name: "Аналитик литературы",
            initial: "А",
            tone: "wait",
            meta: "Sonnet 5.5",
          },
          trace: msg.trace
            ? {
                ...msg.trace,
                meta: "2 шага · 2,4 с",
              }
            : undefined,
          blocks: [
            {
              type: "paragraph",
              inlines: [
                {
                  type: "text",
                  text: "Свежих работ в источниках папки нет — поищу в интернете. Потом проверю черновики.",
                },
              ],
            },
          ],
        };
      }
      return msg;
    });

    return {
      chat: {
        ...chat,
        title: "Свежие работы и чистка папки",
        messages,
      },
      confirmQueue: baseConfirm
        ? [baseConfirm, CONFIRM_DELETE_STEP]
        : undefined,
      settingsVariant: "permissions",
    };
  }

  return { chat };
}
