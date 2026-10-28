import type { Graph, Stage } from "@/features/graphs/model";
import {
  LIBRARY_AUTHOR,
  type LibraryCatalog,
  type LibraryGraph,
  type LibraryPreset,
} from "@/features/library/model";
import {
  DEFAULT_ASSISTANT_CONFIG,
  type Preset,
} from "@/features/presets/model";
import { NEUTRAL_AVATAR } from "@/lib/avatar";
import { buildGraph, graphSettings } from "@/mocks/graph-builder";
import { GRAPHS, ML_COURSEWORK, stage } from "@/mocks/graphs";

function graph(id: string): Graph {
  const found = GRAPHS.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Нет графа ${id}`);
  return found;
}

/** Шаблон с тем же устройством, что у графа из «Мои агенты». */
function templateOf(
  base: Graph,
  { id, name, description }: { id: string; name: string; description: string }
): Graph {
  return {
    ...base,
    id,
    name,
    settings: graphSettings(description),
    versions: [],
  };
}

const THESIS_STAGES: Stage[] = [
  stage(2),
  stage(3),
  stage(4),
  stage(5),
  stage(6),
];

const DOCS_STAGES: Stage[] = [
  { id: 1, name: "Структура", color: "#5B5BD6", textColor: "#5B5BD6" },
  { id: 2, name: "Разделы", color: "#A23FC0", textColor: "#A23FC0" },
  { id: 3, name: "Проверка терминов", color: "#B7791F", textColor: "#8A5A0B" },
];

const DEFENSE_STAGES: Stage[] = [
  { id: 1, name: "Тезисы доклада", color: "#2F855A", textColor: "#2F855A" },
  { id: 2, name: "Слайды", color: "#A23FC0", textColor: "#A23FC0" },
  { id: 3, name: "Вопросы комиссии", color: "#B7791F", textColor: "#8A5A0B" },
];

const GRANT_STAGES: Stage[] = [
  { id: 1, name: "Актуальность", color: "#5B5BD6", textColor: "#5B5BD6" },
  { id: 2, name: "Научный задел", color: "#0F8A7E", textColor: "#0F7A70" },
  { id: 3, name: "План работ", color: "#2563EB", textColor: "#2563EB" },
  { id: 4, name: "Бюджет", color: "#B7791F", textColor: "#8A5A0B" },
];

const TEMPLATE_GRAPHS: Graph[] = [
  templateOf(graph("coursework-standard"), {
    id: "template-coursework",
    name: "Курсовая работа",
    description: "Обзор, методология, исследование, текст, рецензия",
  }),
  templateOf(graph("imrad-article"), {
    id: "template-imrad",
    name: "Научная статья IMRaD",
    description: "Введение, методы, результаты, обсуждение",
  }),
  templateOf(graph("literature-review"), {
    id: "template-literature-review",
    name: "Литературный обзор",
    description: "Поиск, отбор и синтез источников",
  }),
  templateOf(graph("essay"), {
    id: "template-essay",
    name: "Эссе",
    description: "Тезис, аргументы, редактура",
  }),
  buildGraph({
    id: "template-thesis",
    name: "ВКР",
    initial: "В",
    avatar: { color: "#4B5BB8", tint: "#EDEFF9" },
    runFolder: ML_COURSEWORK,
    stages: THESIS_STAGES,
    settings: graphSettings("Полный цикл выпускной работы по главам"),
    versions: [],
    steps: [
      { kind: "agents", stageId: 2, presetIds: ["literature-analyst"] },
      {
        kind: "hilt",
        stageId: 2,
        id: "review-check",
        name: "Проверка обзора",
        instruction: "Проверьте охват источников и цитаты к тезисам.",
      },
      { kind: "agents", stageId: 3, presetIds: ["methodologist"] },
      {
        kind: "hilt",
        stageId: 3,
        id: "methodology-approval",
        name: "Утверждение методологии",
        instruction: "Согласуйте цель, задачи и методы с руководителем.",
      },
      {
        kind: "agents",
        stageId: 4,
        presetIds: ["researcher", "data-analyst"],
      },
      {
        kind: "hilt",
        stageId: 4,
        id: "results-check",
        name: "Проверка результатов",
        instruction: "Убедитесь, что выводы следуют из данных.",
      },
      { kind: "agents", stageId: 5, presetIds: ["writer"] },
      { kind: "agents", stageId: 6, presetIds: ["reviewer"] },
      {
        kind: "hilt",
        stageId: 6,
        id: "final-check",
        name: "Финальная проверка",
        instruction: "Прочитайте текст и рецензию, затем примите работу.",
      },
    ],
  }),
  buildGraph({
    id: "template-tech-docs",
    name: "Техническая документация",
    initial: "Т",
    avatar: { color: "#8A5A0B", tint: "#FCEFD6" },
    runFolder: ML_COURSEWORK,
    stages: DOCS_STAGES,
    settings: graphSettings("Структура, разделы, проверка терминов"),
    versions: [],
    steps: [
      { kind: "agents", stageId: 1, presetIds: ["methodologist"] },
      { kind: "agents", stageId: 2, presetIds: ["writer"] },
      { kind: "agents", stageId: 3, presetIds: ["style-editor"] },
      {
        kind: "hilt",
        stageId: 3,
        id: "terms-check",
        name: "Проверка терминов",
        instruction: "Проверьте, что термины употребляются единообразно.",
      },
    ],
  }),
];

const PUBLIC_GRAPHS: Graph[] = [
  buildGraph({
    id: "public-defense",
    name: "Подготовка к защите",
    initial: "З",
    avatar: { color: "#2F855A", tint: "#E6F4EC" },
    runFolder: ML_COURSEWORK,
    stages: DEFENSE_STAGES,
    settings: graphSettings("Тезисы доклада, слайды, вопросы комиссии"),
    versions: [],
    steps: [
      { kind: "agents", stageId: 1, presetIds: ["writer"] },
      { kind: "agents", stageId: 2, presetIds: ["style-editor"] },
      {
        kind: "hilt",
        stageId: 2,
        id: "slides-check",
        name: "Проверка слайдов",
        instruction: "Просмотрите слайды и тезисы перед репетицией.",
      },
      { kind: "agents", stageId: 3, presetIds: ["reviewer"] },
    ],
  }),
  buildGraph({
    id: "public-grant",
    name: "Грантовая заявка",
    initial: "Г",
    avatar: { color: "#B3470A", tint: "#FDEEE4" },
    runFolder: ML_COURSEWORK,
    stages: GRANT_STAGES,
    settings: graphSettings("Актуальность, задел, план работ, бюджет"),
    versions: [],
    steps: [
      { kind: "agents", stageId: 1, presetIds: ["literature-analyst"] },
      { kind: "agents", stageId: 2, presetIds: ["researcher"] },
      {
        kind: "hilt",
        stageId: 2,
        id: "groundwork-check",
        name: "Проверка задела",
        instruction: "Проверьте, что задел подтверждён публикациями.",
      },
      { kind: "agents", stageId: 3, presetIds: ["methodologist"] },
      { kind: "agents", stageId: 4, presetIds: ["data-analyst"] },
      {
        kind: "hilt",
        stageId: 4,
        id: "budget-check",
        name: "Проверка бюджета",
        instruction: "Сверьте бюджет с правилами фонда.",
      },
    ],
  }),
];

const TEMPLATE_PRESETS: Preset[] = [
  {
    id: "template-supervisor",
    name: "Научный руководитель",
    role: "Задаёт вопросы и помогает думать, а не пишет за вас",
    initial: "Н",
    avatar: { color: "#4B5BB8", tint: "#EDEFF9" },
    category: "Исследование",
    model: "auto",
    config: {
      ...DEFAULT_ASSISTANT_CONFIG,
      systemPrompt:
        "Ты — научный руководитель. Не пиши текст за студента: задавай уточняющие вопросы, указывай на слабые места аргументации и предлагай, где искать источники.",
      temperature: 0.4,
      reasoning: "high",
      tools: ["search_sources"],
    },
  },
  {
    id: "template-statistics",
    name: "Консультант по статистике",
    role: "Подбирает метод и проверяет расчёты",
    initial: "С",
    avatar: { color: "#3D63DD", tint: "#EAF0FC" },
    category: "Данные",
    model: "auto",
    config: {
      ...DEFAULT_ASSISTANT_CONFIG,
      systemPrompt:
        "Ты — консультант по статистике. Уточни тип данных и гипотезу, предложи критерий, объясни допущения и проверь расчёт кодом.",
      temperature: 0.2,
      reasoning: "high",
      context: "sliding-window",
      tools: ["run_code", "search_sources"],
    },
  },
  {
    id: "template-annotator",
    name: "Аннотатор",
    role: "Аннотации и рефераты по ГОСТ",
    initial: "А",
    avatar: { color: "#A23FC0", tint: "#F8EDFB" },
    category: "Письмо",
    model: "haiku-5.5",
    config: {
      ...DEFAULT_ASSISTANT_CONFIG,
      systemPrompt:
        "Ты — составитель аннотаций. Пиши аннотацию 150–250 слов по ГОСТ 7.9-95: цель, методы, результаты, область применения.",
      temperature: 0.3,
      reasoning: "low",
      tools: ["count_volume"],
    },
  },
  {
    id: "template-literature",
    name: "Исследователь литературы",
    role: "Ищет и отбирает научные источники",
    initial: "И",
    avatar: { color: "#5B5BD6", tint: "#EEEEFB" },
    category: "Исследование",
    model: "auto",
    config: {
      ...DEFAULT_ASSISTANT_CONFIG,
      systemPrompt:
        "Ты — исследователь литературы. Ищи рецензированные работы за последние 5 лет, для каждой укажи вклад и ограничения.",
      temperature: 0.4,
      tools: ["scholar_search", "search_sources"],
    },
  },
  {
    id: "template-general",
    name: "Ассистент по общим вопросам",
    role: "Отвечает кратко, с веб-поиском",
    initial: "О",
    avatar: { color: "#1F1E1D", tint: "#EFEDE6" },
    category: "Общие",
    model: "auto",
    config: {
      ...DEFAULT_ASSISTANT_CONFIG,
      systemPrompt:
        "Ты — помощник по общим вопросам. Отвечай коротко и по делу, указывай ссылки на источники из веба.",
      temperature: 0.6,
      reasoning: "low",
      context: "sliding-window",
      tools: ["web_search", "fetch_page"],
    },
  },
];

const TEMPLATE_COPIES: Record<string, number> = {
  "template-supervisor": 2140,
  "template-statistics": 1310,
  "template-annotator": 980,
  "template-literature": 1675,
  "template-general": 3020,
  "template-coursework": 4210,
  "template-imrad": 1530,
  "template-literature-review": 2380,
  "template-essay": 1890,
  "template-thesis": 960,
  "template-tech-docs": 410,
};

const PUBLIC_PRESETS: LibraryPreset[] = [
  {
    kind: "preset",
    author: "Ирина К.",
    copies: 312,
    preset: {
      id: "public-calculus-tutor",
      name: "Тьютор по матанализу",
      role: "Разбирает задачи по шагам, не даёт готовых ответов",
      initial: "Т",
      avatar: { color: "#0F7A70", tint: "#E3F3F1" },
      category: "Общие",
      model: "sonnet-5.5",
      config: {
        ...DEFAULT_ASSISTANT_CONFIG,
        temperature: 0.3,
        reasoning: "high",
        tools: ["run_code"],
      },
      promptHidden: true,
    },
  },
  {
    kind: "preset",
    author: "Alex M.",
    copies: 128,
    preset: {
      id: "public-peer-reviewer",
      name: "Peer reviewer (en)",
      role: "Рецензия англоязычной статьи по критериям журнала",
      initial: "P",
      avatar: { color: "#8A5A0B", tint: "#FCEFD6" },
      category: "Проверка",
      model: "auto",
      config: {
        ...DEFAULT_ASSISTANT_CONFIG,
        systemPrompt:
          "You are a peer reviewer. Assess novelty, methodology, clarity and references; list major and minor issues separately.",
        temperature: 0.2,
        reasoning: "high",
        tools: ["search_sources"],
      },
    },
  },
];

const PUBLIC_GRAPH_AUTHORS: Record<string, { author: string; copies: number }> =
  {
    "public-defense": { author: "Мария Л.", copies: 540 },
    "public-grant": { author: "Олег С.", copies: 87 },
  };

export const LIBRARY_TEMPLATES: LibraryCatalog = {
  graphs: TEMPLATE_GRAPHS.map((template): LibraryGraph => ({
    kind: "graph",
    graph: template,
    author: LIBRARY_AUTHOR,
    copies: TEMPLATE_COPIES[template.id] ?? 0,
  })),
  presets: TEMPLATE_PRESETS.map((preset): LibraryPreset => ({
    kind: "preset",
    preset,
    author: LIBRARY_AUTHOR,
    copies: TEMPLATE_COPIES[preset.id] ?? 0,
  })),
};

export const LIBRARY_PUBLIC: LibraryCatalog = {
  graphs: PUBLIC_GRAPHS.map((published): LibraryGraph => {
    const authorship = PUBLIC_GRAPH_AUTHORS[published.id];
    if (!authorship) throw new Error(`Нет автора у ${published.id}`);
    return { kind: "graph", graph: published, ...authorship };
  }),
  presets: PUBLIC_PRESETS,
};

/** С чего начинается пустой агент: вход и выход без этапов. */
export const EMPTY_GRAPH: Graph = buildGraph({
  id: "empty",
  name: "Новый агент",
  initial: "Н",
  avatar: NEUTRAL_AVATAR,
  runFolder: ML_COURSEWORK,
  stages: [],
  settings: graphSettings(""),
  versions: [],
  steps: [],
});
