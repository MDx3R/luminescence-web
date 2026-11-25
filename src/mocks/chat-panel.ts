import type { PanelThread } from "@/features/documents/chat-panel/model";

const RAG = {
  name: "Систематический обзор RAG-систем.pdf",
  where: "с. 7",
  pre: "RAG ",
  hit: "заметно снижает",
  post: " долю выдуманных фактов по сравнению с ответами без поиска.",
};

/** Лента чата папки на кадре «Правки агента». */
export const PANEL_THREADS: PanelThread[] = [
  {
    chatId: "methodology-ideas",
    title: "Идеи для методологии",
    leadName: "Научный руководитель",
    leadGlyph: "cap",
    working: false,
    participants: [],
    messages: [
      {
        id: "u1",
        kind: "user",
        text: "Сделай раздел 1.1 и список сценариев точнее",
      },
      {
        id: "a1",
        kind: "agent",
        name: "Научный руководитель",
        glyph: "cap",
        aside: false,
        parts: [
          {
            kind: "text",
            text: "Уточнил формулировки в разделе 1.1 и в списке сценариев: три правки в главе 1, они ждут вашего решения прямо в тексте. В заметки добавил метрики.",
          },
        ],
        edits: [
          {
            id: "e1",
            path: "Главы/Глава 1. Обзор литературы.md",
            add: 3,
            del: 3,
            lines: [
              { sign: "-", text: "хорошо справляются с генерацией текста" },
              { sign: "+", text: "уверенно пишут связный текст" },
              { sign: "-", text: "извлекает релевантные фрагменты" },
              { sign: "+", text: "находит подходящие фрагменты" },
            ],
            rest: "ещё 1 правка",
          },
          {
            id: "e2",
            path: "Заметки к теме.md",
            add: 2,
            del: 1,
            lines: [
              { sign: "-", text: "Метрики: подумать" },
              {
                sign: "+",
                text: "Метрики: Recall@k, groundedness, экспертная оценка 1–5",
              },
              {
                sign: "+",
                text: "Нужен размеченный набор вопросов, около 50",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    chatId: "topic-choice",
    title: "Выбор темы",
    leadName: "Репетитор",
    leadGlyph: "talk",
    working: false,
    participants: [],
    messages: [
      {
        id: "b0",
        kind: "user",
        text: "Помоги сузить тему курсовой про ИИ в образовании.",
      },
      {
        id: "b1",
        kind: "agent",
        name: "Репетитор",
        glyph: "talk",
        aside: false,
        parts: [
          {
            kind: "text",
            text: "Давайте по шагам. Сначала решим, что интереснее: сами модели или их применение в учёбе. Если применение, хорошая узкая тема — RAG-ассистенты для учебных курсов, по ним есть свежие обзоры ",
          },
          { kind: "cite", cite: { key: "b1:1", n: 1, ...RAG } },
          { kind: "text", text: "." },
        ],
      },
    ],
  },
];
