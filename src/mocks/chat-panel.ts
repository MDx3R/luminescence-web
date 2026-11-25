import type { PanelThread } from "@/features/documents/chat-panel/model";

const EVAL = {
  name: "Методы оценки моделей.pdf",
  where: "с. 41",
  pre: "Для парного сравнения ",
  hit: "50 вопросов хватит",
  post: ", если считать долю верных ответов.",
};

const RAG = {
  name: "Систематический обзор RAG-систем.pdf",
  where: "с. 7",
  pre: "RAG ",
  hit: "заметно снижает",
  post: " долю выдуманных фактов по сравнению с ответами без поиска.",
};

const GUIDE = {
  name: "Методичка кафедры.pdf",
  where: "с. 22",
  pre: "",
  hit: "Подпись таблицы",
  post: " ставится над таблицей, ссылки — по ГОСТ Р 7.0.5.",
};

/** Лента чатов папки с артборда «Правая панель чата». */
export const PANEL_THREADS: PanelThread[] = [
  {
    chatId: "methodology-ideas",
    title: "Идеи для методологии",
    leadName: "Научный руководитель",
    leadGlyph: "cap",
    working: true,
    participants: [
      {
        name: "Методолог",
        glyph: "compass",
        via: "позвал Научный руководитель",
      },
      { name: "Нормоконтролёр", glyph: "shield" },
    ],
    messages: [
      {
        id: "u1",
        kind: "user",
        text: "Какие метрики подойдут, чтобы оценить ответы RAG-ассистента в курсовой? Размеченных вопросов будет около 50.",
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
            text: "Возьмём три группы: точность поиска, то есть Recall@k ",
          },
          {
            kind: "cite",
            cite: { key: "a1:1", n: 1, ...EVAL },
          },
          {
            kind: "text",
            text: ", опору на источники — долю утверждений с цитатой ",
          },
          {
            kind: "cite",
            cite: { key: "a1:2", n: 2, ...RAG },
          },
          {
            kind: "text",
            text: ", и экспертную оценку 1–5. Хватит ли 50 вопросов, попросил проверить Методолога.",
          },
        ],
        calls: [
          {
            name: "Методолог",
            glyph: "compass",
            task: "Хватит ли 50 вопросов, чтобы сравнить две системы?",
          },
        ],
      },
      {
        id: "a2",
        kind: "agent",
        name: "Методолог",
        glyph: "compass",
        calledBy: "позвал Научный руководитель",
        aside: true,
        parts: [
          {
            kind: "text",
            text: "Для парного сравнения двух систем 50 вопросов хватит, если считать долю верных ответов и проверять разницу тестом Макнемара ",
          },
          {
            kind: "cite",
            cite: { key: "a2:1", n: 1, ...EVAL },
          },
          {
            kind: "text",
            text: ". Для экспертной оценки 1–5 лучше 80–100 вопросов, иначе интервал слишком широкий.",
          },
        ],
      },
      {
        id: "a3",
        kind: "agent",
        name: "Научный руководитель",
        glyph: "cap",
        aside: false,
        parts: [
          {
            kind: "text",
            text: "Учёл совет Методолога и вписал в главу раздел 2.3: три группы метрик и объём выборки.",
          },
        ],
        edits: [
          {
            id: "e1",
            path: "Главы/Глава 2. Методология.md",
            add: 14,
            del: 0,
            lines: [
              { sign: "+", text: "## 2.3 Метрики оценки" },
              {
                sign: "+",
                text: "Качество ответов оцениваем по трём группам метрик:",
              },
              {
                sign: "+",
                text: "- Recall@k — доля вопросов, где нужный фрагмент попал в top-k [1];",
              },
            ],
            rest: "ещё 11 строк",
          },
        ],
      },
      {
        id: "u2",
        kind: "user",
        mention: "Нормоконтролёр",
        text: " проверь, как оформлен раздел 2.3",
      },
      {
        id: "a4",
        kind: "agent",
        name: "Нормоконтролёр",
        glyph: "shield",
        aside: true,
        parts: [
          { kind: "text", text: "Две правки по методичке " },
          { kind: "cite", cite: { key: "a4:1", n: 1, ...GUIDE } },
          {
            kind: "text",
            text: ": подпись таблицы 2.1 ставится над таблицей, а ссылки [1] и [2] — по ГОСТ Р 7.0.5. Предложил их прямо в тексте.",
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
