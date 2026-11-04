import {
  LIBRARY_AUTHOR,
  type LibraryCatalog,
  type LibraryPreset,
} from "@/features/library/model";
import {
  DEFAULT_ASSISTANT_CONFIG,
  type Preset,
} from "@/features/presets/model";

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
};

const PUBLIC_PRESETS: LibraryPreset[] = [
  {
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

export const LIBRARY_TEMPLATES: LibraryCatalog = {
  presets: TEMPLATE_PRESETS.map((preset): LibraryPreset => ({
    preset,
    author: LIBRARY_AUTHOR,
    copies: TEMPLATE_COPIES[preset.id] ?? 0,
  })),
};

export const LIBRARY_PUBLIC: LibraryCatalog = {
  presets: PUBLIC_PRESETS,
};
