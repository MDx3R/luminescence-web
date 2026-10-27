import type { RunChat, TraceEntry } from "@/features/runs/model";
import {
  ORCHESTRATOR_RIGHTS,
  SLIDES_DESIGNER,
  graphAgent,
} from "@/mocks/runs/agents";

function act(title: string, detail: string, duration: string): TraceEntry {
  return { title, detail, duration };
}

const FINISHED_AT = "2026-10-21T11:02:00+03:00";

/**
 * Пройденный граф «Курсовая работа (стандарт)»: чат продолжается, и
 * оркестратор предлагает доработку по графу или агента вне графа.
 */
export const DEMAND_FORECASTING_RUN: RunChat = {
  chatId: "demand-forecasting",
  graph: { id: "coursework-standard", version: 3 },
  orchestrator: { model: "sonnet-5.5", rights: ORCHESTRATOR_RIGHTS },
  budgetRub: 120,
  agents: [
    ...[
      "literature-analyst",
      "methodologist",
      "researcher",
      "writer",
      "reviewer",
    ].map(graphAgent),
    SLIDES_DESIGNER,
  ],
  steps: [
    {
      id: "literature-review",
      agentId: "literature-analyst",
      nodeId: "literature-analyst",
      task: "Собрать литературу по теме «Нейросети в прогнозировании спроса» и написать обзор.",
      inputs: ["Задание.md", "Методичка кафедры.pdf"],
      activity: "пишет обзор литературы…",
      summary:
        "Отобрал 23 источника за 2018–2025 годы, обзор из трёх линий: классические модели, нейросети, гибридные подходы.",
      files: [
        {
          name: "Обзор литературы.md",
          change: "created",
          summary: "3 раздела, 10 стр.",
        },
        { name: "Источники.bib", change: "created", summary: "23 записи" },
      ],
      trace: [
        act("scholar.search", "«neural demand forecasting» · 58", "4 с"),
        act("fetch_page", "11 статей, полный текст", "52 с"),
        act("file.write", "Обзор литературы.md", "2 мин"),
        act("hand_off", "Обзор литературы.md → HILT", "—"),
      ],
      stats: { minutes: 6, tokens: 212_000, costRub: 18 },
      completedAt: "2026-10-21T10:20:00+03:00",
    },
    {
      id: "methodology",
      agentId: "methodologist",
      nodeId: "methodologist",
      task: "Сформулировать цель, задачи и методы по одобренному обзору.",
      inputs: ["Обзор литературы.md"],
      activity: "формулирует цель и задачи…",
      summary:
        "Цель: сравнить точность LSTM и градиентного бустинга на данных розничной сети. 4 задачи, методы: эксперимент на открытом датасете, сравнение по MAPE.",
      files: [
        {
          name: "Методология.md",
          change: "created",
          summary: "цель, 4 задачи, методы",
        },
      ],
      trace: [
        act("file.read", "Обзор литературы.md", "1 с"),
        act("думает", "цель и задачи", "22 с"),
        act("file.write", "Методология.md", "1 мин"),
        act("hand_off", "Методология.md → Исследователь", "—"),
      ],
      stats: { minutes: 4, tokens: 98_000, costRub: 9 },
      completedAt: "2026-10-21T10:28:00+03:00",
    },
    {
      id: "experiment",
      agentId: "researcher",
      nodeId: "researcher",
      task: "Провести эксперимент по методологии и описать результаты.",
      inputs: ["Методология.md"],
      activity: "обучает модели…",
      summary:
        "Обучил LSTM и CatBoost на датасете M5: MAPE 11,8% и 13,1%. Подготовил 4 графика и таблицу сравнения.",
      files: [
        {
          name: "Анализ.md",
          change: "created",
          summary: "эксперимент, 4 графика",
        },
      ],
      trace: [
        act("python.run", "загрузка M5, подготовка признаков", "2 мин"),
        act("python.run", "обучение LSTM и CatBoost", "6 мин"),
        act("file.write", "Анализ.md", "1 мин"),
        act("hand_off", "Анализ.md → Писатель", "—"),
      ],
      stats: { minutes: 11, tokens: 305_000, costRub: 27 },
      completedAt: "2026-10-21T10:40:00+03:00",
    },
    {
      id: "writing",
      agentId: "writer",
      nodeId: "writer",
      task: "Написать текст курсовой по всем входам.",
      inputs: ["Методология.md", "Анализ.md", "Обзор литературы.md"],
      activity: "пишет текст курсовой…",
      summary:
        "Написал курсовую на 34 страницы: введение, 3 главы, заключение, 27 источников.",
      files: [
        { name: "Курсовая работа.docx", change: "created", summary: "34 стр." },
      ],
      trace: [
        act("file.read", "3 входных файла", "3 с"),
        act("file.write", "Курсовая работа.docx", "17 мин"),
        act("hand_off", "Курсовая работа.docx → Рецензент", "—"),
      ],
      stats: { minutes: 19, tokens: 402_000, costRub: 36 },
      completedAt: "2026-10-21T10:59:00+03:00",
    },
    {
      id: "final-review",
      agentId: "reviewer",
      nodeId: "reviewer",
      task: "Проверить курсовую по методичке кафедры и ГОСТ 7.32.",
      inputs: ["Курсовая работа.docx", "Методичка кафедры.pdf"],
      activity: "проверяет курсовую…",
      summary:
        "Работа соответствует методичке и ГОСТ 7.32. Два некритичных замечания: в главе 2 мало источников после 2024 года, во введении повторяется тезис о точности моделей.",
      files: [
        {
          name: "Замечания.md",
          change: "created",
          summary: "2 некритичных замечания",
        },
      ],
      trace: [
        act("file.read", "Курсовая работа.docx", "3 с"),
        act("rag.search", "Методичка кафедры.pdf", "1 с"),
        act("gost.check", "оформление по ГОСТ 7.32-2017", "6 с"),
        act("думает", "группирует замечания", "14 с"),
        act("file.write", "Замечания.md", "5 с"),
        act("hand_off", "Курсовая работа.docx → выход", "—"),
      ],
      stats: { minutes: 2, tokens: 61_000, costRub: 6 },
      completedAt: "2026-10-21T11:01:00+03:00",
    },
    {
      id: "chapter-2-rewrite",
      agentId: "writer",
      nodeId: "writer",
      repeat: "rerun",
      task: "Учесть замечания Рецензента в главе 2. Остальные главы не трогать.",
      inputs: ["Курсовая работа.docx", "Замечания.md"],
      activity: "переписывает главу 2 по замечаниям…",
      summary:
        "Переписал главу 2: добавил 4 источника после 2024 года и пример внедрения в МФТИ, убрал повторы во вводной части. Остальные главы не трогал.",
      files: [
        {
          name: "Курсовая работа.docx",
          change: "modified",
          summary: "глава 2: +3 стр., 4 новые ссылки",
        },
        { name: "Источники.bib", change: "modified", summary: "+4 записи" },
      ],
      trace: [
        act("file.read", "Замечания.md", "1 с"),
        act("file.edit", "Курсовая работа.docx · глава 2", "1 мин"),
        act("bib.add", "+4 записи", "2 с"),
      ],
      liveAt: 1,
      stats: { minutes: 2, tokens: 38_000, costRub: 4 },
      demoDurationMs: 2600,
    },
    {
      id: "chapter-2-recheck",
      agentId: "reviewer",
      nodeId: "reviewer",
      repeat: "rerun",
      task: "Перепроверить главу 2 после правок Писателя.",
      inputs: ["Курсовая работа.docx"],
      activity: "перепроверяет главу 2…",
      trace: [act("gost.check", "Курсовая работа.docx · глава 2", "")],
    },
    {
      id: "defense-slides",
      agentId: "slides-designer",
      task: "Подготовить презентацию к защите: 10–12 слайдов по главам, выводы на последнем.",
      inputs: ["Курсовая работа.docx"],
      activity: "собирает 12 слайдов по главам…",
      trace: [
        act("file.read", "Курсовая работа.docx", "2 с"),
        act("slides.build", "Защита.pptx", ""),
      ],
    },
  ],
  plans: [
    {
      id: "defense-slides",
      keywords: ["презентац", "слайд"],
      scope: "off-graph",
      stepIds: ["defense-slides"],
      rows: [
        {
          label: "Агент",
          value: "Оформитель слайдов из библиотеки, в графе его нет",
        },
        {
          label: "Запрос",
          from: "request",
          note: ": 10–12 слайдов по главам, выводы на последнем",
        },
        { label: "Файлы", value: "Курсовая работа.docx" },
        {
          label: "Потом",
          value: "положу «Защита.pptx» в папку, граф не меняю",
        },
      ],
    },
    {
      id: "chapter-2",
      keywords: [],
      scope: "graph",
      stepIds: ["chapter-2-rewrite", "chapter-2-recheck"],
      rows: [
        {
          label: "Шаг",
          value:
            "Писатель (этап 5), затем по графу Рецензент и HILT «Финальная проверка»",
        },
        { label: "Запрос", from: "request" },
        { label: "Файлы", value: "Курсовая работа.docx, Замечания.md" },
        {
          label: "Не трогаю",
          value: "обзор, методологию и анализ: этапы 2–4 не повторяются",
        },
      ],
    },
  ],
  captions: {
    "literature-analyst": "обзор и библиография",
    methodologist: "цель, задачи, методы",
    researcher: "анализ данных",
    writer: "текст работы",
    reviewer: "проверка по методичке",
    "chapter-2-rewrite": "глава 2 по замечаниям",
    "chapter-2-recheck": "перепроверка главы 2",
    "defense-slides": "презентация к защите",
  },
  briefs: {},
  output: "Курсовая работа.docx",
  userFiles: [],
  finishedAt: FINISHED_AT,
  state: {
    feed: [
      {
        kind: "user",
        id: "task",
        text: "Курсовая «Нейросети в прогнозировании спроса», 30 страниц, по методичке кафедры.",
        files: ["Методичка кафедры.pdf"],
      },
      {
        kind: "orchestrator",
        id: "launch",
        at: "2026-10-21T10:14:00+03:00",
        text: "Запускаю граф «Курсовая работа (стандарт)» v3. Файлы складываю в папку ML-курсовая.",
      },
      {
        kind: "line",
        id: "passed",
        text: "5 шагов агентов и 3 HILT пройдены · 21.10",
      },
      { kind: "steps", id: "final-review", stepIds: ["final-review"] },
      {
        kind: "orchestrator",
        id: "result",
        at: FINISHED_AT,
        text: "Граф пройден. Итог: «Курсовая работа.docx», 34 страницы, 27 источников. Рецензент оставил 2 некритичных замечания.",
        files: ["Курсовая работа.docx", "Замечания.md"],
        totals: { minutes: 48, tokens: 1_078_000, costRub: 96 },
      },
      {
        kind: "follow-ups",
        id: "next",
        questions: [
          "Учесть замечания Рецензента в главе 2",
          "Перезапустить с этапа «Писатель» в более научном стиле",
          "Подготовить презентацию к защите",
        ],
      },
    ],
    position: 9,
    clock: 48,
    completed: [
      "literature-review",
      "methodology",
      "experiment",
      "writing",
      "final-review",
    ],
    visits: {
      "review-check": {
        nodeId: "review-check",
        decision: { routeIndex: 0, note: "" },
      },
      "methodology-approval": {
        nodeId: "methodology-approval",
        decision: { routeIndex: 0, note: "" },
      },
      "final-check": {
        nodeId: "final-check",
        decision: { routeIndex: 0, note: "" },
      },
    },
    steps: {
      "literature-review": { status: "done" },
      methodology: { status: "done" },
      experiment: { status: "done" },
      writing: { status: "done" },
      "final-review": { status: "done" },
    },
  },
};
