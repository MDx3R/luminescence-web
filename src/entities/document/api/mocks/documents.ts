import type { DocumentRecord } from "@/entities/document/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

const CHAPTER_1_MARKDOWN = `# Глава 1. Обзор литературы

## 1.1 Генерация с извлечением (RAG)

Большие языковые модели хорошо справляются с генерацией текста, но склонны к **фактическим ошибкам**, когда отвечают *«по памяти»* [1]. Подход <u>retrieval-augmented generation</u> ~~заменяет~~ дополняет модель поиском: перед ответом \`retrieve\` достаёт фрагменты и передаёт их вместе с [вопросом](#q) [2].

В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст. Исследования последних лет показывают, что RAG заметно снижает долю выдуманных фактов по сравнению с ответами без поиска [3].

| Подход | Recall@5 | Faithfulness | Примечание |
| --- | --- | --- | --- |
| BM25 | 0,68 | 0,74 | Быстрый лексический поиск |
| Dense (ruMTEB) | 0,76 | 0,81 | Лучше понимает перефразировки |
| Гибридный + rerank | 0,87 | 0,91 | Базовая конфигурация в работе |

*Таблица 1. Сравнение конфигураций ретривера на контрольном наборе.*

## 1.2 Применение в высшем образовании

Выделяют три основных сценария использования:

- ассистент по учебному курсу, отвечающий по материалам дисциплины;
- помощь в написании курсовых и выпускных работ [4];
- проверка оформления по стандартам вуза и ГОСТ.`;

/**
 * Мок-фикстуры документов, согласованные с ChatPanel.dc.html и Edits.dc.html (37f6649).
 * Исходные объекты не мутируются: все чтения проходят через respond().
 */
export const MOCK_DOCUMENTS: readonly DocumentRecord[] = [
  {
    id: "chapter-1",
    folderId: "ml-coursework",
    chatId: "chat-edits",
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
        sourceId: "s2",
        title: "Обзор методов машинного обучения.pdf",
        location: "с. 12",
      },
      {
        index: 2,
        sourceId: "s1",
        title: "Систематический обзор RAG-систем.pdf",
        location: "с. 3",
      },
      {
        index: 3,
        sourceId: "s7",
        title: "Ответ про метрики Recall@k",
        location: "разд. 1",
      },
      {
        index: 4,
        sourceId: "s4",
        title: "Методичка кафедры по ВКР.docx",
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
          agentId: "an",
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
        id: "c1",
        deleted: "хорошо справляются с генерацией текста",
        inserted: "уверенно формируют связный академический текст",
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
      {
        id: "c2",
        deleted: "достаёт фрагменты и передаёт их вместе с вопросом",
        inserted:
          "извлекает релевантные фрагменты и передаёт их модели вместе с вопросом",
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
      {
        id: "c3",
        deleted: "заметно снижает долю выдуманных фактов",
        inserted: "снижает долю выдуманных фактов на 30–45 %",
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
      {
        id: "c4",
        deleted: "отвечающий по материалам дисциплины",
        inserted:
          "который отвечает строго по материалам дисциплины с указанием источника",
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
    ],
  },
  {
    id: "notes",
    folderId: "ml-coursework",
    chatId: "chat-edits",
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
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
      {
        id: "n-2",
        deleted: "сравнительную таблицу Recall@k",
        inserted: "сравнительную таблицу Recall@5 и MRR",
        agentName: "Аналитик литературы",
        agentInitial: "А",
        agentTone: "wait",
        status: "pending",
      },
    ],
  },
  {
    id: "intro",
    folderId: "journal-article",
    chatId: "chat-gost-arxiv",
    title: "Введение",
    path: "Введение.md",
    updatedAt: "2026-10-25T11:40:00+03:00",
    markdown: `# Введение

Актуальность применения систем генерации с извлечением (RAG) в академических сценариях обусловлена требованием проверяемости каждого утверждения.`,
    tiptap: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Введение" }],
        },
      ],
    },
    citations: [],
    comments: [],
    edits: [],
  },
];
