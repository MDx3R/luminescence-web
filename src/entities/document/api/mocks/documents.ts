import type { DocumentRecord } from "@/entities/document/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

const CHAPTER_1_MARKDOWN = `# Глава 1. Обзор литературы

## 1.1 Генерация с извлечением (RAG)

Большие языковые модели хорошо справляются с генерацией текста, но склонны к **фактическим ошибкам**, когда отвечают *«по памяти»* [1]. Подход <u>retrieval-augmented generation</u> ~~заменяет~~ дополняет модель поиском: перед ответом \`retrieve\` достаёт фрагменты и передаёт их вместе с [вопросом](#q) [2].

В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст. Исследования последних лет показывают, что RAG заметно снижает долю выдуманных фактов по сравнению с ответами без поиска [3].

## 1.2 Применение в высшем образовании

Выделяют три основных сценария использования:

- ассистент по учебному курсу, отвечающий по материалам дисциплины;
- помощь в написании курсовых и выпускных работ [4];
- проверка оформления по стандартам вуза и ГОСТ.`;

/**
 * Мок-фикстуры документов, согласованные с ChatPanel.dc.html и Edits.dc.html (97e716f).
 * Исходные объекты не мутируются: все чтения проходят через respond().
 */
export const MOCK_DOCUMENTS: readonly DocumentRecord[] = [
  {
    id: "chapter-1",
    folderId: "folder-ml-coursework",
    chatId: "chat-folder-edits",
    title: "Глава 1. Обзор литературы",
    path: "Главы/Глава 1. Обзор литературы.md",
    updatedAt: NOW,
    markdown: CHAPTER_1_MARKDOWN,
    tiptap: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Глава 1. Обзор литературы" }],
        },
        {
          type: "heading",
          attrs: { level: 2 },
          content: [
            { type: "text", text: "1.1 Генерация с извлечением (RAG)" },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Большие языковые модели хорошо справляются с генерацией текста, но склонны к фактическим ошибкам, когда отвечают «по памяти» [1].",
            },
          ],
        },
        {
          type: "heading",
          attrs: { level: 2 },
          content: [
            { type: "text", text: "1.2 Применение в высшем образовании" },
          ],
        },
      ],
    },
    citations: [
      {
        index: 1,
        sourceId: "ml-methods-review",
        title: "Обзор методов машинного обучения.pdf",
        location: "с. 12",
      },
      {
        index: 2,
        sourceId: "rag-systematic-review",
        title: "Систематический обзор RAG-систем.pdf",
        location: "с. 3",
      },
      {
        index: 3,
        sourceId: "model-evaluation",
        title: "Методы оценки моделей.pdf",
        location: "с. 41",
      },
      {
        index: 4,
        sourceId: "instructional-design",
        title: "Педагогический дизайн курсов.pdf",
        location: "с. 12",
      },
    ],
    comments: [
      {
        id: "comment-rag-example",
        quote: "RAG заметно снижает долю выдуманных фактов",
        anchorFrom: 312,
        anchorTo: 354,
        status: "unread",
        resolved: false,
        agent: {
          agentId: "literature-analyst",
          name: "Аналитик литературы",
          initial: "А",
          tone: "wait",
        },
        messages: [
          {
            id: "cm-1",
            author: "Вы",
            authorInitial: "Д",
            authorTone: "folder",
            time: "2 мин",
            mention: "@Аналитик литературы",
            text: "добавь пример из обзора",
          },
          {
            id: "cm-2",
            author: "Аналитик литературы",
            authorInitial: "А",
            authorTone: "wait",
            time: "сейчас",
            text: "Предложил правку прямо в тексте — примите или отклоните.",
          },
        ],
      },
    ],
    edits: [
      {
        id: "1",
        deleted: "хорошо справляются с генерацией текста",
        inserted: "уверенно пишут связный текст",
        agentName: "Нормоконтролёр",
        agentInitial: "Н",
        agentTone: "accent",
        status: "pending",
      },
      {
        id: "2",
        deleted: "извлекает релевантные фрагменты",
        inserted: "находит подходящие фрагменты",
        agentName: "Нормоконтролёр",
        agentInitial: "Н",
        agentTone: "accent",
        status: "pending",
      },
      {
        id: "3",
        deleted: "отвечающий по материалам дисциплины",
        inserted: "который отвечает только по материалам дисциплины",
        agentName: "Нормоконтролёр",
        agentInitial: "Н",
        agentTone: "accent",
        status: "pending",
      },
    ],
  },
  {
    id: "notes",
    folderId: "folder-ml-coursework",
    chatId: "chat-folder-edits",
    title: "Заметки к теме",
    path: "Заметки к теме.md",
    updatedAt: NOW,
    markdown: `# Заметки к теме

## План проверки источников

- Сверить все ссылки на arXiv с требованиями ГОСТ Р 7.0.100-2018.
- Добавить сравнительную таблицу Recall@k по обзорам 2024–2026.`,
    tiptap: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Заметки к теме" }],
        },
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "План проверки источников" }],
        },
      ],
    },
    citations: [],
    comments: [],
    edits: [
      {
        id: "n-1",
        deleted: "Сверить все ссылки на arXiv",
        inserted: "Сверить все ссылки на препринты arXiv с датой обращения",
        agentName: "Нормоконтролёр",
        agentInitial: "Н",
        agentTone: "accent",
        status: "pending",
      },
    ],
  },
];
