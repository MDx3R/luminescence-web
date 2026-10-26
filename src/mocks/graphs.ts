import {
  NODE_SIZE,
  TOOL_ROW_GAP,
  toolSlotOffset,
} from "@/features/graphs/layout";
import type {
  AgentNode,
  Graph,
  GraphSummary,
  SettingRow,
  Stage,
  ToolNode,
} from "@/features/graphs/model";

export const COURSEWORK_GRAPH_ID = "coursework-standard";

const STAGES: Stage[] = [
  {
    id: 1,
    name: "Подготовка",
    color: "#75726B",
    textColor: "#75726B",
    inFolderChat: true,
  },
  { id: 2, name: "Литературный обзор", color: "#5B5BD6", textColor: "#5B5BD6" },
  { id: 3, name: "Методология", color: "#0F8A7E", textColor: "#0F7A70" },
  { id: 4, name: "Исследование", color: "#2563EB", textColor: "#2563EB" },
  { id: 5, name: "Написание текста", color: "#A23FC0", textColor: "#A23FC0" },
  {
    id: 6,
    name: "Проверка и доработка",
    color: "#B7791F",
    textColor: "#8A5A0B",
  },
];

const AGENT_Y = 174;
const HILT_Y = 192;
const TERMINAL_Y = 206;

const AGENTS: AgentNode[] = [
  {
    kind: "agent",
    id: "literature-analyst",
    position: { x: 140, y: AGENT_Y },
    stageId: 2,
    presetId: "literature-analyst",
    name: "Аналитик литературы",
    role: "Обзор и библиография",
    initial: "А",
    avatar: { color: "#5B5BD6", tint: "#EEEEFB" },
    model: "Auto",
    temperature: 0.3,
    interactive: false,
    presetOverrides: ["температура", "инструменты"],
  },
  {
    kind: "agent",
    id: "methodologist",
    position: { x: 660, y: AGENT_Y },
    stageId: 3,
    presetId: "methodologist",
    name: "Методолог",
    role: "Проектирует исследование с автором",
    initial: "М",
    avatar: { color: "#7C4DDB", tint: "#F2ECFC" },
    model: "Opus 5.5",
    temperature: 0.5,
    interactive: true,
    presetOverrides: [],
  },
  {
    kind: "agent",
    id: "researcher",
    position: { x: 1180, y: AGENT_Y },
    stageId: 4,
    presetId: "researcher",
    name: "Исследователь",
    role: "Практическая часть и анализ",
    initial: "И",
    avatar: { color: "#3D63DD", tint: "#EAF0FC" },
    model: "Auto",
    temperature: 0.2,
    interactive: false,
    presetOverrides: ["инструменты"],
  },
  {
    kind: "agent",
    id: "writer",
    position: { x: 1460, y: AGENT_Y },
    stageId: 5,
    presetId: "writer",
    name: "Писатель",
    role: "Синтез и оформление текста",
    initial: "П",
    avatar: { color: "#A23FC0", tint: "#F8EDFB" },
    model: "Sonnet 5.5",
    temperature: 0.7,
    interactive: false,
    presetOverrides: ["температура"],
  },
  {
    kind: "agent",
    id: "reviewer",
    position: { x: 1740, y: AGENT_Y },
    stageId: 6,
    presetId: "reviewer",
    name: "Рецензент",
    role: "Проверка по требованиям кафедры",
    initial: "Р",
    avatar: { color: "#4B5BB8", tint: "#EDEFF9" },
    model: "Auto",
    temperature: 0.2,
    interactive: false,
    presetOverrides: [],
  },
];

type ToolSpec = Pick<
  ToolNode,
  "id" | "variant" | "name" | "settings" | "issue"
>;

function knowledgeScope(
  scope: string,
  base: string,
  anyOf: string,
  exclude: string,
  preview: string
): SettingRow[] {
  return [
    { label: "Область знаний", value: scope },
    { label: "База", value: base },
    { label: "Любой из тегов", value: anyOf, monospace: true },
    { label: "Исключить", value: exclude, monospace: true },
    { label: "Предпросмотр", value: preview },
  ];
}

const TOOLS_BY_AGENT: Record<string, ToolSpec[]> = {
  "literature-analyst": [
    {
      id: "sources-theory",
      variant: "group",
      name: "Источники: Теория",
      settings: knowledgeScope(
        "сохранённая «Теория»",
        "Источники папки запуска",
        "курсовая/теория, курсовая/обзоры",
        "черновик",
        "В папке «ML-курсовая»: 18 источников"
      ),
    },
    {
      id: "scholar-search",
      variant: "group",
      name: "Научный поиск",
      settings: [
        {
          label: "Базы",
          value: "arXiv, Semantic Scholar, CrossRef, КиберЛенинка",
        },
        { label: "Годы публикации", value: "не ограничены" },
        { label: "Языки", value: "ru, en" },
      ],
    },
    {
      id: "web-search",
      variant: "group",
      name: "Веб-поиск",
      settings: [
        {
          label: "Инструменты",
          value: "web_search, fetch_page",
          monospace: true,
        },
        { label: "Регион и язык", value: "Россия · ru" },
        { label: "Исключённые домены", value: "нет" },
        { label: "Макс. результатов", value: "10" },
      ],
    },
  ],
  methodologist: [
    {
      id: "sources-methods",
      variant: "group",
      name: "Источники: Методы",
      settings: knowledgeScope(
        "сохранённая «Методы»",
        "Источники папки запуска",
        "курсовая/методы",
        "черновик",
        "В папке «ML-курсовая»: 6 источников"
      ),
    },
  ],
  researcher: [
    {
      id: "code-sandbox",
      variant: "tool",
      name: "Песочница кода",
      settings: [
        {
          label: "Разрешённые пакеты",
          value: "pandas, numpy, scipy, matplotlib",
          monospace: true,
        },
        { label: "Лимит времени", value: "60 с" },
        { label: "Лимит памяти", value: "1 ГБ" },
      ],
    },
    {
      id: "sources-data",
      variant: "group",
      name: "Источники: Данные",
      issue: "Не задана область знаний",
      settings: knowledgeScope(
        "не задана",
        "Источники папки запуска",
        "курсовая/данные",
        "—",
        "В папке «ML-курсовая»: 3 датасета и отчёта"
      ),
    },
    {
      id: "http-rosstat",
      variant: "tool",
      name: "HTTP: Росстат",
      settings: [
        {
          label: "Метод и URL",
          value: "GET [адрес API Росстата]/{{indicator}}",
          monospace: true,
        },
        {
          label: "Подключение",
          value: "«Росстат» · API key · секрет хранится отдельно от графа",
        },
        {
          label: "Описание для LLM",
          value:
            "Вызывай, когда нужны официальные статистические показатели РФ",
        },
        { label: "Таймаут", value: "30 с" },
      ],
    },
  ],
  writer: [
    {
      id: "sources-all",
      variant: "group",
      name: "Источники: Все",
      settings: knowledgeScope(
        "сохранённая «Все»",
        "Источники папки запуска",
        "все источники",
        "черновик",
        "В папке «ML-курсовая»: 24 источника"
      ),
    },
    {
      id: "bibliography",
      variant: "tool",
      name: "Библиография ГОСТ",
      settings: [
        { label: "Стиль", value: "ГОСТ Р 7.0.100-2018" },
        { label: "Другие варианты", value: "ГОСТ 7.1, APA, IEEE" },
      ],
    },
    {
      id: "volume-counter",
      variant: "tool",
      name: "Подсчёт объёма",
      settings: [
        {
          label: "Настройки",
          value:
            "Ненастраиваемый. Считает символы, слова и страницы по параметрам стандарта",
        },
      ],
    },
  ],
  reviewer: [
    {
      id: "format-check",
      variant: "tool",
      name: "Проверка оформления",
      settings: [
        { label: "Стандарт", value: "ГОСТ 7.32-2017" },
        {
          label: "Альтернатива",
          value: "Методичка вуза (загруженный документ)",
        },
      ],
    },
    {
      id: "sources-requirements",
      variant: "group",
      name: "Источники: Требования",
      settings: knowledgeScope(
        "сохранённая «Требования»",
        "Вся библиотека",
        "вуз/методички",
        "—",
        "В библиотеке: методичка кафедры и ГОСТ"
      ),
    },
  ],
};

/** Подузлы инструментов стоят рядом под портами своего агента. */
function placeTools(agent: AgentNode): ToolNode[] {
  const specs = TOOLS_BY_AGENT[agent.id] ?? [];
  return specs.map((spec, index) => ({
    ...spec,
    kind: "tool",
    agentId: agent.id,
    position: {
      x:
        agent.position.x +
        toolSlotOffset(index, specs.length) -
        NODE_SIZE.tool.width / 2,
      y: agent.position.y + NODE_SIZE.agent.height + TOOL_ROW_GAP,
    },
  }));
}

const COURSEWORK_GRAPH: Graph = {
  id: COURSEWORK_GRAPH_ID,
  name: "Курсовая работа (стандарт)",
  runFolder: { id: "ml-coursework", name: "ML-курсовая" },
  stages: STAGES,
  nodes: [
    {
      kind: "input",
      id: "input",
      position: { x: 16, y: TERMINAL_Y },
      settings: [
        {
          label: "Задача",
          value: "Текст запроса автора. Всегда есть и всегда обязательна",
        },
        {
          label: "Входные документы",
          value: "Можно прикреплять документы папки",
        },
        { label: "Название запуска", value: "Генерируется по задаче" },
      ],
    },
    ...AGENTS,
    ...AGENTS.flatMap(placeTools),
    {
      kind: "hilt",
      id: "review-check",
      position: { x: 400, y: HILT_Y },
      stageId: 2,
      name: "Проверка обзора",
      instruction:
        "Проверьте, что обзор охватывает 15–25 источников, каждый тезис подкреплён цитатой, а библиография оформлена по ГОСТ.",
      routes: [
        { label: "Одобрить", target: "Методолог", kind: "approve" },
        {
          label: "На доработку",
          target: "Аналитик литературы",
          kind: "rework",
        },
      ],
    },
    {
      kind: "hilt",
      id: "methodology-approval",
      position: { x: 920, y: HILT_Y },
      stageId: 3,
      name: "Утверждение методологии",
      instruction:
        "Убедитесь, что цель и задачи согласованы с темой, а методы применимы к доступным данным.",
      routes: [
        { label: "Одобрить", target: "Исследователь", kind: "approve" },
        { label: "На доработку", target: "Методолог", kind: "rework" },
      ],
    },
    {
      kind: "hilt",
      id: "final-check",
      position: { x: 2000, y: HILT_Y },
      stageId: 6,
      name: "Финальная проверка",
      instruction:
        "Прочитайте текст и рецензию. Примите работу или верните её на доработку текста или исследования.",
      routes: [
        {
          label: "Принять",
          target: "Выход: .docx по ГОСТ 7.32",
          kind: "approve",
        },
        {
          label: "Доработать текст",
          target: "Писатель, затем снова сюда",
          kind: "rework",
        },
        {
          label: "Доработать исследование",
          target: "Исследователь",
          kind: "rework",
        },
      ],
    },
    {
      kind: "output",
      id: "output",
      position: { x: 2250, y: TERMINAL_Y },
      settings: [
        {
          label: "Что попадает в выход",
          value: "Файлы, которые агенты передали в выход. Состав решают агенты",
        },
        {
          label: "Шаблон .docx",
          value: "ГОСТ 7.32-2017 (системный), для конвертации .md по запросу",
        },
        {
          label: "Папка сохранения",
          value: "Запуски / название графа / номер запуска",
        },
        { label: "Модель резюме", value: "Auto" },
      ],
    },
  ],
  edges: [
    {
      kind: "handoff",
      id: "input→literature-analyst",
      source: "input",
      target: "literature-analyst",
    },
    {
      kind: "handoff",
      id: "literature-analyst→review-check",
      source: "literature-analyst",
      target: "review-check",
    },
    {
      kind: "handoff",
      id: "review-check→methodologist",
      source: "review-check",
      target: "methodologist",
      label: "Одобрить",
    },
    {
      kind: "handoff",
      id: "methodologist→methodology-approval",
      source: "methodologist",
      target: "methodology-approval",
    },
    {
      kind: "handoff",
      id: "methodology-approval→researcher",
      source: "methodology-approval",
      target: "researcher",
      label: "Одобрить",
    },
    {
      kind: "handoff",
      id: "researcher→writer",
      source: "researcher",
      target: "writer",
    },
    {
      kind: "handoff",
      id: "writer→reviewer",
      source: "writer",
      target: "reviewer",
    },
    {
      kind: "handoff",
      id: "reviewer→final-check",
      source: "reviewer",
      target: "final-check",
    },
    {
      kind: "handoff",
      id: "final-check→output",
      source: "final-check",
      target: "output",
      label: "Принять",
    },
    {
      kind: "rework",
      id: "review-check↩literature-analyst",
      source: "review-check",
      target: "literature-analyst",
      label: "На доработку",
      arcHeight: 62,
    },
    {
      kind: "rework",
      id: "methodology-approval↩methodologist",
      source: "methodology-approval",
      target: "methodologist",
      label: "На доработку",
      arcHeight: 62,
    },
    {
      kind: "rework",
      id: "final-check↩writer",
      source: "final-check",
      target: "writer",
      label: "Доработать текст ↩ сюда",
      arcHeight: 78,
    },
    {
      kind: "rework",
      id: "final-check↩researcher",
      source: "final-check",
      target: "researcher",
      label: "Доработать исследование",
      arcHeight: 134,
    },
  ],
};

/** Граф без агентов: только Вход и Выход, как у только что созданного. */
function emptyGraph(id: string, name: string): Graph {
  return {
    id,
    name,
    runFolder: COURSEWORK_GRAPH.runFolder,
    stages: [],
    nodes: COURSEWORK_GRAPH.nodes.filter(
      (node) => node.kind === "input" || node.kind === "output"
    ),
    edges: [],
  };
}

export const GRAPH_SUMMARIES: GraphSummary[] = [
  {
    id: COURSEWORK_GRAPH_ID,
    name: COURSEWORK_GRAPH.name,
    initial: "К",
    avatar: { color: "#5B5BD6", tint: "#EEEEFB" },
    agentCount: 5,
    hiltCount: 3,
    runCount: 11,
    waitingRuns: 1,
  },
  {
    id: "coursework-parallel",
    name: "Курсовая работа (параллельная)",
    initial: "К",
    avatar: { color: "#B45309", tint: "#FDF0E1" },
    agentCount: 8,
    hiltCount: 2,
    runCount: 1,
    waitingRuns: 0,
  },
  {
    id: "literature-review",
    name: "Литературный обзор",
    initial: "Л",
    avatar: { color: "#0F7A70", tint: "#E3F3F1" },
    agentCount: 2,
    hiltCount: 1,
    runCount: 3,
    waitingRuns: 0,
  },
  {
    id: "imrad-article",
    name: "Научная статья IMRaD",
    initial: "Н",
    avatar: { color: "#2563EB", tint: "#E8F0FE" },
    agentCount: 4,
    hiltCount: 2,
    runCount: 1,
    waitingRuns: 0,
  },
  {
    id: "essay",
    name: "Эссе",
    initial: "Э",
    avatar: { color: "#A23FC0", tint: "#F8EDFB" },
    agentCount: 2,
    hiltCount: 1,
    runCount: 0,
    waitingRuns: 0,
  },
];

/**
 * Полностью собран только «Курсовая работа (стандарт)», остальные графы
 * в демо-данных открываются пустыми.
 */
export const GRAPHS: Graph[] = [
  COURSEWORK_GRAPH,
  ...GRAPH_SUMMARIES.filter(
    (summary) => summary.id !== COURSEWORK_GRAPH_ID
  ).map((summary) => emptyGraph(summary.id, summary.name)),
];
