import type { AnswerStep, ChatTranscript } from "@/features/chats/model";
import { CITED } from "@/mocks/chats/cited";
import { demoGeneration } from "@/mocks/chats/generation";

const METRICS_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Auto → Claude Sonnet 5.5",
    summary: "Вопрос по источникам папки, нужна правка документов",
    durationMs: 300,
    detail:
      "Сложность: средняя · нужны инструменты: да\nHaiku 5.5 — мало для обзора метрик\n→ Sonnet 5.5",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«метрики качества RAG, оценка ответов» → 4 фрагмента",
    durationMs: 1300,
    detail:
      "scope: источники папки ML-курсовая · top-k: 8\n→ Методы оценки моделей.pdf, с. 41 · 0,88\n→ Систематический обзор RAG-систем.pdf, с. 7 · 0,84\n→ Методичка кафедры.pdf, с. 22 · 0,71\n→ Учебник по статистике.pdf, с. 103 · 0,52",
  },
  {
    kind: "reasoning",
    title: "Рассуждение",
    summary: "Свести метрики в три группы и добавить раздел во вторую главу",
    durationMs: 900,
    detail:
      "Для курсовой хватит метрик, которые можно посчитать без отдельной инфраструктуры. Методичка требует обосновать выбор метрик в методологии, поэтому раздел ляжет во вторую главу.",
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "380 токенов текста · 3 ссылки на источники",
    durationMs: 3400,
    detail:
      "stop_reason: end_turn\ncitations: [1] Методы оценки моделей.pdf, [2] Систематический обзор RAG-систем.pdf, [3] Методичка кафедры.pdf",
  },
];

/** Чат папки ML-курсовая: готовый ответ и новый вопрос, по которому идёт поиск. */
const METHODOLOGY_CHAT: ChatTranscript = {
  chatId: "methodology-ideas",
  presetId: "literature-analyst",
  sources: {
    mode: "custom",
    scopeIds: ["methods"],
    tags: ["вуз/методички"],
    sourceIds: [],
  },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Какие метрики подойдут, чтобы оценить качество ответов RAG-ассистента в курсовой?",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "auto",
      model: "sonnet-5.5",
      completedAt: "2026-10-25T14:04:00+03:00",
      steps: METRICS_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Хватит трёх групп: точность поиска, то есть Recall@k на размеченных вопросах ",
            { citation: 1 },
            ", опора на источники, то есть доля утверждений с подтверждающей цитатой ",
            { citation: 2 },
            ", и экспертная оценка полезности по шкале 1–5 ",
            { citation: 3 },
            ". Добавил раздел о метриках во вторую главу и обновил заметки.",
          ],
        },
      ],
      hits: [
        { source: CITED.modelEvaluation, citation: 1, relevance: 0.88 },
        { source: CITED.ragReview, citation: 2, relevance: 0.84 },
        { source: CITED.guidelinesRubric, citation: 3, relevance: 0.71 },
      ],
      edits: [
        {
          id: "chapter-2-metrics",
          target: "folder-document",
          path: "Главы/Глава 2. Методология.md",
          added: 14,
          removed: 0,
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
          hiddenLines: 11,
        },
        {
          id: "topic-notes-metrics",
          target: "folder-document",
          path: "Заметки к теме.md",
          added: 2,
          removed: 1,
          lines: [
            { sign: "-", text: "Метрики: подумать" },
            {
              sign: "+",
              text: "Метрики: Recall@k, groundedness, экспертная оценка 1–5",
            },
            { sign: "+", text: "Нужен размеченный набор вопросов, около 50" },
          ],
        },
      ],
      followUps: [
        "Как собрать размеченный набор вопросов?",
        "Какой k брать для Recall@k?",
        "Как согласовать оценки двух экспертов?",
      ],
      generation: demoGeneration(METRICS_STEPS, {
        iterations: 2,
        input: [
          { kind: "source-fragments", tokens: 4200, note: "4 фрагмента" },
          { kind: "system-prompt", tokens: 1980, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 160 },
          { kind: "user-message", tokens: 40 },
        ],
        output: [
          { kind: "answer-text", tokens: 380 },
          { kind: "reasoning", tokens: 220, note: "1 шаг" },
          { kind: "tool-arguments", tokens: 60, note: "1 вызов" },
        ],
        costRub: 0.9,
        cacheSavingsRub: 0.2,
      }),
    },
    {
      role: "user",
      id: "q2",
      text: "А как посчитать Recall@k, если размеченного набора вопросов нет?",
    },
    {
      role: "assistant",
      id: "a2",
      status: "streaming",
      modelChoice: "auto",
      model: "sonnet-5.5",
      inputTokens: 8900,
      steps: [
        {
          kind: "route",
          title: "Auto → Claude Sonnet 5.5",
          summary: "Продолжение ветки, тот же контекст",
          durationMs: 200,
          detail: "Сложность: средняя · продолжение ветки\n→ Sonnet 5.5",
        },
        {
          kind: "sources",
          title: "search_sources",
          summary: "«разметка вопросов, синтетический набор» · ищет…",
          durationMs: 800,
          detail:
            "scope: источники папки ML-курсовая · top-k: 8\nзапрос: разметка вопросов для оценки поиска, синтетический набор",
          running: true,
        },
      ],
      blocks: [],
      hits: [],
    },
  ],
};

const TOPIC_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Auto → Claude Sonnet 5.5",
    summary: "Нужен обзор источников папки и варианты формулировок",
    durationMs: 300,
    detail: "Сложность: средняя · нужны инструменты: да\n→ Sonnet 5.5",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«ИИ в образовании, RAG, ассистенты» → 5 фрагментов",
    durationMs: 1400,
    detail:
      "scope: Вся библиотека · top-k: 8\n→ Систематический обзор RAG-систем.pdf, с. 7 · 0,86\n→ Опрос студентов, результаты.csv · 0,77\n→ Этика ИИ в образовании.pdf, гл. 3 · 0,73\n→ Педагогический дизайн курсов.pdf, с. 12 · 0,58\n→ Глубокое обучение, монография.pdf, с. 401 · 0,41",
  },
  {
    kind: "reasoning",
    title: "Рассуждение",
    summary: "Сузить до темы, по которой есть и обзоры, и собственные данные",
    durationMs: 1000,
    detail:
      "«ИИ в образовании» слишком широко для курсовой. Опрос студентов уже есть в источниках, значит, гипотезы можно проверить на своих данных. Обзор RAG-систем свежий, на нём можно построить первую главу.",
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "520 токенов текста · 3 ссылки на источники",
    durationMs: 4300,
    detail:
      "stop_reason: end_turn\ncitations: [1] Систематический обзор RAG-систем.pdf, [2] Опрос студентов, результаты.csv, [3] Этика ИИ в образовании.pdf",
  },
];

/** Чат папки ML-курсовая со своим ассистентом: непрочитанный ответ. */
const TOPIC_CHAT: ChatTranscript = {
  chatId: "topic-choice",
  presetId: "universal-assistant",
  sources: {
    mode: "library",
    scopeIds: [],
    tags: [],
    sourceIds: [],
  },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Помоги сузить тему курсовой про ИИ в образовании.",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "auto",
      model: "sonnet-5.5",
      completedAt: "2026-10-25T13:45:00+03:00",
      steps: TOPIC_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Можно сосредоточиться на RAG-ассистентах для учебных курсов: тема достаточно узкая, по ней есть свежие обзоры ",
            { citation: 1 },
            ", а гипотезы можно проверить на данных опроса студентов ",
            { citation: 2 },
            ". Три варианта формулировки:",
          ],
        },
        {
          kind: "code",
          text: "1. RAG-ассистент для учебного курса: точность ответов и доверие студентов\n2. Влияние ссылок на источники в ответах ИИ-ассистента на проверку фактов студентами\n3. Сравнение ответов с поиском по материалам курса и без него на примере вуза",
        },
        {
          kind: "paragraph",
          content: [
            "Если хотите затронуть академическую честность, лучше вынести её в отдельный параграф второй главы: основные вопросы уже разобраны в обзоре по этике ИИ ",
            { citation: 3 },
            ".",
          ],
        },
      ],
      hits: [
        { source: CITED.ragReview, citation: 1, relevance: 0.86 },
        { source: CITED.studentSurvey, citation: 2, relevance: 0.77 },
        { source: CITED.aiEthics, citation: 3, relevance: 0.73 },
      ],
      followUps: [
        "Какой вариант проще защитить?",
        "Составь план глав для второго варианта",
        "Какие гипотезы проверить на опросе?",
      ],
      generation: demoGeneration(TOPIC_STEPS, {
        iterations: 2,
        input: [
          { kind: "source-fragments", tokens: 5100, note: "5 фрагментов" },
          { kind: "system-prompt", tokens: 2150, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 170 },
          { kind: "user-message", tokens: 30 },
        ],
        output: [
          { kind: "answer-text", tokens: 520 },
          { kind: "reasoning", tokens: 260, note: "1 шаг" },
          { kind: "tool-arguments", tokens: 50, note: "1 вызов" },
        ],
        costRub: 1.1,
        cacheSavingsRub: 0.3,
      }),
    },
  ],
};

const PLAN_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Claude Sonnet 5.5",
    summary: "Модель задана пресетом «Писатель»",
    durationMs: 100,
    detail: "Выбор пресета: Sonnet 5.5 · Auto не используется",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«структура выпускной работы, разделы» → 3 фрагмента",
    durationMs: 1100,
    detail:
      "scope: источники папки ВКР · top-k: 8\n→ ГОСТ 7.32-2017.pdf, разд. 5 · 0,82\n→ Методичка кафедры.pdf, с. 14 · 0,79\n→ Текст ВКР, введение · 0,64",
  },
  {
    kind: "web",
    title: "web_search",
    summary: "«цифровая трансформация вузов обзор 2025» → 5 результатов",
    durationMs: 1900,
    detail:
      'query: "цифровая трансформация вузов обзор 2025"\n→ hse.ru/…/digital-transformation\n→ ещё 4',
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "610 токенов текста · 2 ссылки на источники",
    durationMs: 5200,
    detail:
      "stop_reason: end_turn\ncitations: [1] ГОСТ 7.32-2017.pdf, [2] Цифровая трансформация высшего образования",
  },
];

/** Чат папки ВКР: план глав, ответ не прочитан. */
const CHAPTER_PLAN_CHAT: ChatTranscript = {
  chatId: "chapter-plan",
  presetId: "writer",
  sources: {
    mode: "custom",
    scopeIds: ["requirements"],
    tags: [],
    sourceIds: [],
  },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Составь план глав ВКР про цифровую трансформацию вузов. Нужны три главы и введение.",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "sonnet-5.5",
      model: "sonnet-5.5",
      completedAt: "2026-10-25T13:30:00+03:00",
      steps: PLAN_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Структуру собрал по ГОСТ 7.32: введение, основная часть из трёх глав, заключение и список источников ",
            { citation: 1 },
            ". Главы идут от понятий к анализу и к вашим предложениям:",
          ],
        },
        {
          kind: "code",
          text: "Введение: актуальность, цель, задачи, объект и предмет\n1. Цифровая трансформация высшего образования\n   1.1 Понятие и этапы\n   1.2 Российский и зарубежный опыт\n2. Анализ цифровой среды вуза\n   2.1 Методика оценки зрелости\n   2.2 Результаты оценки\n3. Дорожная карта трансформации\n   3.1 Приоритетные направления\n   3.2 Риски и показатели\nЗаключение",
        },
        {
          kind: "paragraph",
          content: [
            "Для первой главы подойдёт свежий обзор НИУ ВШЭ: в нём есть этапы и примеры вузов ",
            { citation: 2 },
            ".",
          ],
        },
      ],
      hits: [
        { source: CITED.gostStructure, citation: 1, relevance: 0.82 },
        { source: CITED.digitalTransformation, citation: 2 },
        { source: CITED.guidelines, relevance: 0.79 },
      ],
      followUps: [
        "Распиши задачи для введения",
        "Какую методику оценки зрелости взять?",
        "Сколько страниц на каждую главу?",
      ],
      savableAs: "план-глав-вкр.md",
      generation: demoGeneration(PLAN_STEPS, {
        iterations: 2,
        input: [
          { kind: "tool-results", tokens: 3600, note: "веб-поиск" },
          { kind: "source-fragments", tokens: 3300, note: "3 фрагмента" },
          { kind: "system-prompt", tokens: 1700, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 150 },
          { kind: "user-message", tokens: 50 },
        ],
        output: [
          { kind: "answer-text", tokens: 610 },
          { kind: "tool-arguments", tokens: 80, note: "2 вызова" },
        ],
        costRub: 1.4,
        cacheSavingsRub: 0.2,
      }),
    },
  ],
};

const IMRAD_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Claude Sonnet 5.5",
    summary: "Модель задана пресетом «Писатель»",
    durationMs: 100,
    detail: "Выбор пресета: Sonnet 5.5 · Auto не используется",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«IMRaD, требования журнала к структуре» → 2 фрагмента",
    durationMs: 900,
    detail:
      "scope: источники папки Статья в журнал · top-k: 8\n→ Структура научной статьи IMRaD.pdf, с. 3 · 0,90\n→ Требования журнала к рукописям.pdf, п. 2.4 · 0,85",
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "470 токенов текста · 2 ссылки на источники",
    durationMs: 3900,
    detail:
      "stop_reason: end_turn\ncitations: [1] Структура научной статьи IMRaD.pdf, [2] Требования журнала к рукописям.pdf",
  },
];

/** Тихий чат папки «Статья в журнал»: прочитан, его можно продолжить. */
const IMRAD_CHAT: ChatTranscript = {
  chatId: "imrad-structure",
  presetId: "writer",
  sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Как разложить мой черновик статьи по структуре IMRaD?",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "sonnet-5.5",
      model: "sonnet-5.5",
      completedAt: "2026-10-11T15:20:00+03:00",
      steps: IMRAD_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "IMRaD — это введение, методы, результаты и обсуждение ",
            { citation: 1 },
            ". В черновике сейчас методы и результаты перемешаны во втором разделе: описание опроса стоит перенести в «Методы», а таблицы с ответами — в «Результаты».",
          ],
        },
        {
          kind: "paragraph",
          content: [
            "Журнал просит аннотацию до 250 слов и отдельный раздел «Ограничения» после обсуждения ",
            { citation: 2 },
            ". Его в черновике пока нет.",
          ],
        },
      ],
      hits: [
        { source: CITED.imradGuide, citation: 1, relevance: 0.9 },
        { source: CITED.journalRequirements, citation: 2, relevance: 0.85 },
      ],
      followUps: [
        "Перенеси описание опроса в «Методы»",
        "Набросай раздел «Ограничения»",
      ],
      generation: demoGeneration(IMRAD_STEPS, {
        iterations: 1,
        input: [
          { kind: "source-fragments", tokens: 2600, note: "2 фрагмента" },
          { kind: "system-prompt", tokens: 1700, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 90 },
          { kind: "user-message", tokens: 30 },
        ],
        output: [
          { kind: "answer-text", tokens: 470 },
          { kind: "tool-arguments", tokens: 40, note: "1 вызов" },
        ],
        costRub: 0.7,
        cacheSavingsRub: 0.2,
      }),
    },
  ],
};

export const FOLDER_CHATS = [
  METHODOLOGY_CHAT,
  TOPIC_CHAT,
  CHAPTER_PLAN_CHAT,
  IMRAD_CHAT,
];
