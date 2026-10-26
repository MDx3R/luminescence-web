import type { RunChat, TraceEntry } from "@/features/runs/model";
import { ORCHESTRATOR_RIGHTS, graphAgent } from "@/mocks/runs/agents";

function act(title: string, detail: string, duration: string): TraceEntry {
  return { title, detail, duration };
}

const TASK_TOPIC = "«Применение RAG-систем в высшем образовании»";

/**
 * Идущий запуск графа «Курсовая работа (параллельная)»: на этапе 2 три
 * агента работают параллельно, один уже закончил. Дальше HILT, вопрос
 * Методолога и ещё один параллельный этап.
 */
export const RAG_IN_HIGHER_EDUCATION_RUN: RunChat = {
  chatId: "rag-in-higher-education",
  graph: { id: "coursework-parallel", version: 2 },
  orchestrator: { model: "auto", rights: ORCHESTRATOR_RIGHTS },
  budgetRub: 80,
  agents: [
    "literature-analyst",
    "practice-analyst",
    "norm-controller",
    "methodologist",
    "researcher",
    "data-analyst",
    "writer",
    "reviewer",
  ].map(graphAgent),
  steps: [
    {
      id: "literature-review",
      agentId: "literature-analyst",
      nodeId: "literature-analyst",
      task: `Собрать литературу по теме ${TASK_TOPIC} за 2019–2026 годы и написать обзор по требованиям методички.`,
      inputs: ["Задание.md", "Методичка кафедры.pdf"],
      activity: "пишет обзор литературы…",
      summary:
        "Отобрал 18 источников за 2019–2026 годы, 5 из них препринты arXiv без рецензии: пометил их отдельно, решать вам. Обзор разбит на три линии: RAG как метод, применение в вузах, риски и академическая честность.",
      files: [
        {
          name: "Обзор литературы.md",
          change: "created",
          summary: "3 раздела, 9 стр.",
        },
        {
          name: "Источники.bib",
          change: "created",
          summary: "18 записей, 5 с пометкой «препринт»",
        },
        {
          name: "Задание.md",
          change: "modified",
          summary: "добавлены ключевые слова",
        },
      ],
      trace: [
        act("думает", "разбирает тему и требования методички", "6 с"),
        act(
          "scholar.search",
          "«retrieval-augmented generation higher education» · 42",
          "4 с"
        ),
        act("arxiv.search", "«RAG course assistant university» · 17", "3 с"),
        act("rag.search", "Методичка кафедры.pdf · требования к обзору", "1 с"),
        act("fetch_page", "9 статей, полный текст", "38 с"),
        act("думает", "отбор по году, цитируемости и теме", "12 с"),
        act("bib.add", "18 записей → Источники.bib", "2 с"),
        act("file.write", "Обзор литературы.md", "1 мин"),
        act("file.edit", "Задание.md · ключевые слова", "1 с"),
        act("hand_off", "Обзор литературы.md, Источники.bib → HILT", "—"),
      ],
      stats: { minutes: 4, tokens: 86_000, costRub: 8 },
      completedAt: "2026-10-25T14:06:00+03:00",
    },
    {
      id: "practice-cases",
      agentId: "practice-analyst",
      nodeId: "practice-analyst",
      task: "Найти практические кейсы внедрения RAG-ассистентов в российских и зарубежных вузах и дополнить обзор разделом о практике.",
      inputs: ["Задание.md"],
      activity: "разбирает кейсы внедрения в МФТИ и ВШЭ…",
      summary:
        "Нашёл 7 кейсов внедрения RAG-ассистентов: 3 российских вуза и 4 зарубежных. По каждому описал задачу, масштаб и измеренный эффект; в двух кейсах эффект не измерялся, пометил их. Добавил в обзор раздел 1.2.",
      files: [
        {
          name: "Кейсы вузов.md",
          change: "created",
          summary: "7 кейсов, таблица сравнения",
        },
        {
          name: "Обзор литературы.md",
          change: "modified",
          summary: "+ раздел 1.2 «Практика вузов»",
        },
      ],
      trace: [
        act("думает", "какие кейсы считать внедрением", "5 с"),
        act("web.search", "«RAG ассистент университет внедрение» · 31", "3 с"),
        act("fetch_page", "12 страниц вузов и отчётов", "1 мин"),
        act("думает", "сравнивает кейсы по масштабу и эффекту", "14 с"),
        act("file.write", "Кейсы вузов.md", "1 мин"),
        act("file.edit", "Обзор литературы.md · раздел 1.2", "40 с"),
        act("hand_off", "Кейсы вузов.md → HILT", "—"),
      ],
      liveAt: 2,
      stats: { minutes: 5, tokens: 64_000, costRub: 6 },
      elapsedMinutes: 4,
      demoDurationMs: 5200,
    },
    {
      id: "requirements",
      agentId: "norm-controller",
      nodeId: "norm-controller",
      task: "Выписать из методички кафедры все требования к обзору литературы, чтобы по ним можно было проверить обзор на HILT.",
      inputs: ["Методичка кафедры.pdf"],
      activity: "сверяет требования к оформлению с ГОСТ Р 7.0.100…",
      summary:
        "Выписал из методички 11 требований к обзору: объём 8–10 страниц, не меньше 15 источников, половина не старше 5 лет, оформление по ГОСТ Р 7.0.100-2018. Препринты методичка допускает только с пометкой.",
      files: [
        {
          name: "Требования к обзору.md",
          change: "created",
          summary: "11 требований с номерами пунктов методички",
        },
      ],
      trace: [
        act("rag.search", "Методичка кафедры.pdf · раздел 2", "1 с"),
        act("думает", "выделяет требования к обзору", "9 с"),
        act("gost.lookup", "ГОСТ Р 7.0.100-2018 · библиография", "3 с"),
        act("file.write", "Требования к обзору.md", "2 мин"),
        act("hand_off", "Требования к обзору.md → HILT", "—"),
      ],
      liveAt: 2,
      stats: { minutes: 7, tokens: 22_000, costRub: 2 },
      elapsedMinutes: 6,
      demoDurationMs: 8400,
    },
    {
      id: "review-rework",
      agentId: "literature-analyst",
      nodeId: "literature-analyst",
      repeat: "rework",
      task: "Доработать обзор литературы: вы выбрали «На доработку» на HILT «Проверка обзора».",
      inputs: [
        "Обзор литературы.md",
        "Источники.bib",
        "Требования к обзору.md",
      ],
      activity: "дорабатывает обзор по вашему решению…",
      summary:
        "Учёл ваше решение: пометил 5 препринтов как неотрецензированные и добавил 3 рецензируемые статьи 2024–2026 годов. Структура обзора прежняя.",
      files: [
        {
          name: "Обзор литературы.md",
          change: "modified",
          summary: "пометки у 5 препринтов, +3 источника",
        },
        { name: "Источники.bib", change: "modified", summary: "+3 записи" },
      ],
      trace: [
        act("думает", "разбирает ваше указание", "4 с"),
        act(
          "scholar.search",
          "«RAG higher education peer-reviewed 2024» · 12",
          "3 с"
        ),
        act("file.edit", "Обзор литературы.md", "1 мин"),
        act("bib.add", "+3 записи → Источники.bib", "2 с"),
        act("hand_off", "Обзор литературы.md → HILT", "—"),
      ],
      liveAt: 2,
      stats: { minutes: 2, tokens: 24_000, costRub: 2 },
      demoDurationMs: 4000,
    },
    {
      id: "early-review",
      agentId: "reviewer",
      task: "Проверить обзор литературы по методичке кафедры. Запрос пользователя передан оркестратором без изменений.",
      inputs: ["Обзор литературы.md", "Методичка кафедры.pdf"],
      activity: "сверяет обзор с методичкой кафедры…",
      summary:
        "Обзор в целом соответствует методичке. Критично: в разделе 1.2 нет источников после 2024 года, список литературы оформлен не по ГОСТ Р 7.0.100. Ещё 3 замечания по стилю, некритичные.",
      files: [
        {
          name: "Замечания к обзору.md",
          change: "created",
          summary: "2 критичных, 3 по стилю",
        },
      ],
      trace: [
        act("rag.search", "Методичка кафедры.pdf · раздел 2.3", "1 с"),
        act("file.read", "Обзор литературы.md", "1 с"),
        act("gost.check", "Источники.bib · ГОСТ Р 7.0.100-2018", "3 с"),
        act("думает", "группирует замечания по разделам", "9 с"),
        act("file.write", "Замечания к обзору.md", "6 с"),
      ],
      liveAt: 2,
      stats: { minutes: 1, tokens: 18_000, costRub: 2 },
      demoDurationMs: 3000,
    },
    {
      id: "methodology",
      agentId: "methodologist",
      nodeId: "methodologist",
      task: "Сформулировать цель, задачи, объект, предмет и методы исследования по одобренному обзору.",
      inputs: ["Обзор литературы.md", "Источники.bib", "Кейсы вузов.md"],
      activity: "формулирует цель и задачи по одобренному обзору…",
      question: {
        text: "Какой тип исследования берём: обзорно-аналитическое по литературе или эмпирическое с опросом? Для опроса в папке есть «Опрос студентов, результаты.csv».",
        options: ["Обзорно-аналитическое", "Эмпирическое с опросом"],
      },
      summary:
        "Цель: оценить, как RAG-ассистенты влияют на качество учебных работ. Тип исследования: {answer}. Сформулировал 4 задачи, объект и предмет; методы: анализ литературы, опрос 120 студентов, открытые данные Минобрнауки.",
      files: [
        {
          name: "Методология.md",
          change: "created",
          summary: "цель, 4 задачи, объект, предмет, методы",
        },
        {
          name: "План работы.md",
          change: "modified",
          summary: "уточнены этапы 4 и 5",
        },
      ],
      trace: [
        act("file.read", "Обзор литературы.md, Кейсы вузов.md", "2 с"),
        act("думает", "цель и задачи по одобренному обзору", "18 с"),
        act("ask_user", "тип исследования", "ответ"),
        act("rag.search", "Опрос студентов, результаты.csv", "1 с"),
        act("file.write", "Методология.md", "1 мин"),
        act("file.edit", "План работы.md", "2 с"),
        act("hand_off", "Методология.md → Исследователь, Аналитик данных", "—"),
      ],
      stats: { minutes: 3, tokens: 41_000, costRub: 4 },
      demoDurationMs: 2600,
    },
    {
      id: "survey-analysis",
      agentId: "researcher",
      nodeId: "researcher",
      task: "Обработать опрос студентов по методологии: описательная статистика и сравнение групп.",
      inputs: ["Методология.md", "Опрос студентов, результаты.csv"],
      activity: "считает описательную статистику по опросу студентов…",
      summary:
        "Обработал опрос 120 студентов: 64% пользуются RAG-ассистентами каждую неделю, у них оценка за письменные работы выше на 0,4 балла (p = 0,03). Построил 3 графика и таблицу для главы 3.",
      files: [
        {
          name: "Анализ опроса.md",
          change: "created",
          summary: "статистика, сравнение групп, 3 графика",
        },
      ],
      trace: [
        act("file.read", "Методология.md", "1 с"),
        act("rag.search", "Опрос студентов, результаты.csv", "1 с"),
        act("python.run", "описательная статистика", "20 с"),
        act("python.run", "t-тест по двум группам", "12 с"),
        act("file.write", "Анализ опроса.md", "1 мин"),
        act("hand_off", "Анализ опроса.md → Писатель", "—"),
      ],
      liveAt: 2,
      stats: { minutes: 4, tokens: 57_000, costRub: 5 },
      demoDurationMs: 4200,
    },
    {
      id: "open-data",
      agentId: "data-analyst",
      nodeId: "data-analyst",
      task: "Найти открытые данные о внедрении ИИ в вузах России и сопоставить их с результатами опроса.",
      inputs: ["Методология.md"],
      activity: "выгружает данные мониторинга вузов Минобрнауки…",
      summary:
        "Собрал данные мониторинга Минобрнауки за 2023–2025 годы: доля вузов с ИИ-ассистентами выросла с 9% до 31%. Свёл их в таблицу рядом с опросом, противоречий нет.",
      files: [
        {
          name: "Открытые данные.md",
          change: "created",
          summary: "2 таблицы и ссылки на источники",
        },
      ],
      trace: [
        act("думает", "какие открытые данные подойдут", "6 с"),
        act("web.search", "«мониторинг эффективности вузов ИИ» · 14", "3 с"),
        act("fetch_data", "мониторинг Минобрнауки 2023–2025 · xlsx", "2 мин"),
        act("python.run", "сводная таблица по годам", "15 с"),
        act("file.write", "Открытые данные.md", "50 с"),
        act("hand_off", "Открытые данные.md → Писатель", "—"),
      ],
      liveAt: 2,
      stats: { minutes: 8, tokens: 33_000, costRub: 3 },
      demoDurationMs: 8000,
    },
    {
      id: "writing",
      agentId: "writer",
      nodeId: "writer",
      task: "Написать текст курсовой: введение, три главы и заключение по методологии и результатам анализа.",
      inputs: [
        "Методология.md",
        "Анализ опроса.md",
        "Открытые данные.md",
        "Обзор литературы.md",
      ],
      activity: "пишет главу 1 по обзору и кейсам…",
      trace: [
        act("file.read", "4 входных файла", "3 с"),
        act("думает", "план глав по методологии", "16 с"),
        act("file.write", "Курсовая работа.docx · глава 1", ""),
      ],
    },
  ],
  plans: [
    {
      id: "early-review",
      keywords: ["рецензент"],
      scope: "off-graph",
      stepIds: ["early-review"],
      rows: [
        {
          label: "Агент",
          value:
            "Рецензент · в графе он стоит на этапе 6, сейчас вызову его раньше",
        },
        { label: "Запрос", from: "request" },
        { label: "Файлы", value: "Обзор литературы.md, Методичка кафедры.pdf" },
        { label: "Потом", from: "continuation" },
      ],
    },
  ],
  captions: {
    "literature-analyst": "обзор и библиография",
    "practice-analyst": "кейсы вузов",
    "norm-controller": "требования методички",
    methodologist: "цель, задачи, методы",
    researcher: "опрос студентов",
    "data-analyst": "открытые данные",
    writer: "текст работы",
    reviewer: "проверка по методичке",
    "early-review": "проверка обзора",
  },
  briefs: {
    "review-check":
      "Проверьте обзор перед методологией. Три агента этапа собрали 18 источников, 7 кейсов вузов и требования методички. 5 источников — препринты arXiv без рецензии: по методичке их можно оставить только с пометкой. Решите, оставлять ли их.",
  },
  output: "Курсовая работа.docx",
  userFiles: [{ name: "Задание.md", at: "2026-10-25T14:02:00+03:00" }],
  draft: "@Рецензент проверь обзор по методичке кафедры, пока я его читаю",
  state: {
    feed: [
      {
        kind: "user",
        id: "task",
        text: `Напиши курсовую на тему ${TASK_TOPIC}. Объём 30–35 страниц, оформление по методичке кафедры.`,
        files: ["Методичка кафедры.pdf", "Задание.md"],
      },
      {
        kind: "orchestrator",
        id: "launch",
        at: "2026-10-25T14:02:00+03:00",
        text: "Запускаю граф «Курсовая работа (параллельная)» v2. На этапе 2 три агента работают параллельно: Аналитик литературы, Аналитик практик вузов и Нормоконтролёр. HILT «Проверка обзора» дождётся всех троих. Файлы складываю в папку ML-курсовая.",
      },
      {
        kind: "steps",
        id: "stage-2",
        stepIds: ["literature-review", "practice-cases", "requirements"],
      },
    ],
    position: 1,
    clock: 7,
    completed: ["literature-review"],
    visits: {},
    steps: {
      "literature-review": { status: "done" },
      "practice-cases": { status: "running" },
      requirements: { status: "running" },
    },
  },
};
