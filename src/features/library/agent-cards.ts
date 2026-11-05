import type { AgentGlyph } from "@/features/agents/model";

export type LibrarySection = "templates" | "community";

export type LibraryCard = {
  id: string;
  section: LibrarySection;
  name: string;
  role: string;
  author: string;
  category: string;
  glyph: AgentGlyph;
  hue: number;
  model: string;
  score: number;
  copies: number;
  copiesLabel: string;
  version: string;
  published: string;
  instruction: string;
  /** Агент уже есть в коллекции: его id. */
  ownedId?: string;
  hasUpdate?: boolean;
  users: string;
  chats: string;
  messages: string;
  copiesStat: string;
};

const usage = {
  users: "1 240",
  chats: "4 800",
  messages: "61 000",
  copiesStat: "180",
};

export const LIBRARY_CARDS: LibraryCard[] = [
  {
    id: "helper",
    section: "templates",
    name: "Помощник по общим вопросам",
    role: "Универсальный помощник: отвечает по источникам и вебу, помогает разобраться в теме и спланировать работу.",
    author: "Luminescence",
    category: "Учёба",
    glyph: "sparkle",
    hue: 7,
    model: "Auto",
    score: 3,
    copies: 9900,
    copiesLabel: "9,9 тыс.",
    version: "v2",
    published: "2 нояб.",
    instruction:
      "Ты — универсальный помощник. Отвечай по источникам и вебу, помогай разобраться в теме и спланировать работу. Если источника нет, так и скажи.",
    ...usage,
    users: "6 420",
    chats: "28 100",
    messages: "410 000",
    copiesStat: "9 900",
  },
  {
    id: "literature",
    section: "templates",
    name: "Исследователь литературы",
    role: "Находит и сравнивает работы по теме, собирает обзор с цитатами и страницами, оформляет список литературы по ГОСТ.",
    author: "Luminescence",
    category: "Исследование",
    glyph: "book",
    hue: 0,
    model: "Auto",
    score: 4,
    copies: 6100,
    copiesLabel: "6,1 тыс.",
    version: "v4",
    published: "18 окт.",
    instruction:
      "Ищи работы по теме, сравнивай их и собирай обзор с цитатами и страницами. Список литературы оформляй по ГОСТ. Не придумывай ссылки.",
    ...usage,
    users: "3 900",
    chats: "14 200",
    messages: "190 000",
    copiesStat: "6 100",
  },
  {
    id: "supervisor",
    section: "templates",
    name: "Научный руководитель",
    role: "Смотрит на работу целиком: структура, логика глав, соответствие темы и выводов. Даёт замечания, как на консультации, — по пунктам и с приоритетом.",
    author: "Luminescence",
    category: "Исследование",
    glyph: "cap",
    hue: 0,
    model: "Auto",
    score: 3,
    copies: 4800,
    copiesLabel: "4,8 тыс.",
    version: "v3",
    published: "20 окт.",
    instruction:
      "Ты — научный руководитель студента. Помогай довести работу до защиты, а не пиши её за студента.",
    ownedId: "supervisor",
    hasUpdate: true,
    users: "4 338",
    chats: "19 762",
    messages: "250 640",
    copiesStat: "507",
  },
  {
    id: "annotator",
    section: "templates",
    name: "Аннотатор",
    role: "Делает конспекты и выжимки статей: тезисы, метод, результаты, ограничения. Удобно для карточек к литобзору.",
    author: "Luminescence",
    category: "Учёба",
    glyph: "pen",
    hue: 3,
    model: "Auto",
    score: 2,
    copies: 3100,
    copiesLabel: "3,1 тыс.",
    version: "v2",
    published: "28 окт.",
    instruction:
      "Делай конспект статьи: тезисы, метод, результаты и ограничения. Не добавляй того, чего в тексте нет.",
    hasUpdate: true,
    ...usage,
    users: "2 100",
    chats: "8 400",
    messages: "96 000",
    copiesStat: "3 100",
  },
  {
    id: "translator",
    section: "templates",
    name: "Переводчик научных текстов",
    role: "Переводит статьи с английского и обратно, держит единый глоссарий терминов папки.",
    author: "Luminescence",
    category: "Перевод",
    glyph: "lang",
    hue: 2,
    model: "Auto",
    score: 3,
    copies: 2900,
    copiesLabel: "2,9 тыс.",
    version: "v3",
    published: "4 окт.",
    instruction:
      "Переводи научный текст с английского и обратно. Термины бери из глоссария папки и не меняй их от абзаца к абзацу.",
    ...usage,
  },
  {
    id: "stats-consultant",
    section: "templates",
    name: "Консультант по статистике",
    role: "Помогает выбрать метод, проверить допущения и правильно описать результаты. Считает в Python и объясняет каждый шаг.",
    author: "Luminescence",
    category: "Данные и код",
    glyph: "chart",
    hue: 2,
    model: "Claude Sonnet 5.5",
    score: 3,
    copies: 2400,
    copiesLabel: "2,4 тыс.",
    version: "v3",
    published: "11 окт.",
    instruction:
      "Помогай выбрать статистический метод, проверь допущения и опиши результат. Код на Python сопровождай пояснением каждого шага.",
    ...usage,
  },
  {
    id: "antiplagiat",
    section: "community",
    name: "Антиплагиат-консультант",
    role: "Находит места, слишком близкие к источникам, и помогает переписать их своими словами с корректными ссылками.",
    author: "Ирина Соколова",
    category: "Проверка",
    glyph: "shield",
    hue: 7,
    model: "Auto",
    score: 2,
    copies: 2200,
    copiesLabel: "2,2 тыс.",
    version: "v3",
    published: "26 окт.",
    instruction:
      "Находи фрагменты, слишком близкие к источникам, и предлагай переписать их своими словами. Ссылку оставляй.",
    users: "1 989",
    chats: "9 061",
    messages: "114 920",
    copiesStat: "233",
  },
  {
    id: "slides",
    section: "community",
    name: "Мастер презентаций",
    role: "Превращает главу в план слайдов: заголовки, тезисы и что показать на каждом слайде.",
    author: "Анна Белова",
    category: "Презентации",
    glyph: "sparkle",
    hue: 5,
    model: "Auto",
    score: 2,
    copies: 1800,
    copiesLabel: "1,8 тыс.",
    version: "v2",
    published: "19 окт.",
    instruction:
      "Превращай главу в план слайдов: заголовок, тезис и что показать. Один слайд — одна мысль.",
    ...usage,
  },
  {
    id: "defense",
    section: "community",
    name: "Тренер по защите",
    role: "Задаёт вопросы как комиссия, оценивает ответы и подсказывает, где слабо. Готовит речь на 7 минут.",
    author: "Алексей Ким",
    category: "Учёба",
    glyph: "talk",
    hue: 6,
    model: "Auto",
    score: 3,
    copies: 1500,
    copiesLabel: "1,5 тыс.",
    version: "v3",
    published: "7 окт.",
    instruction:
      "Задавай вопросы как комиссия и оценивай ответы. Помоги уложить речь в 7 минут.",
    ...usage,
  },
  {
    id: "vak",
    section: "community",
    name: "Рецензент ВАК",
    role: "Читает статью глазами рецензента журнала из перечня ВАК: новизна, методология, оформление. Выдаёт рецензию по форме журнала.",
    author: "Ирина Соколова",
    category: "Проверка",
    glyph: "target",
    hue: 4,
    model: "Auto",
    score: 2,
    copies: 1200,
    copiesLabel: "1,2 тыс.",
    version: "v2",
    published: "15 окт.",
    instruction:
      "Читай статью как рецензент журнала ВАК: новизна, методология, оформление. Рецензию выдай по форме журнала.",
    ...usage,
  },
  {
    id: "career",
    section: "community",
    name: "Карьерный консультант",
    role: "Помогает с резюме и сопроводительным письмом под вакансию, готовит к собеседованию.",
    author: "Центр карьеры",
    category: "Карьера",
    glyph: "bulb",
    hue: 1,
    model: "Auto",
    score: 2,
    copies: 1100,
    copiesLabel: "1,1 тыс.",
    version: "v2",
    published: "3 окт.",
    instruction:
      "Помогай с резюме и сопроводительным письмом под конкретную вакансию и готовь к собеседованию.",
    ...usage,
  },
  {
    id: "lawyer",
    section: "community",
    name: "Юрист по договорам",
    role: "Разбирает договор по пунктам, находит риски и объясняет простыми словами со ссылками на статьи ГК РФ.",
    author: "Юрклиника МГУ",
    category: "Право",
    glyph: "shield",
    hue: 4,
    model: "Claude Sonnet 5.5",
    score: 3,
    copies: 980,
    copiesLabel: "980",
    version: "v3",
    published: "21 окт.",
    instruction:
      "Разбирай договор по пунктам, находи риски и объясняй их простыми словами со ссылкой на статьи ГК РФ.",
    ...usage,
    copiesStat: "980",
  },
  {
    id: "style-editor",
    section: "community",
    name: "Редактор научного стиля",
    role: "Убирает канцелярит и воду, выравнивает терминологию, сохраняя академический тон. Правит прямо в документе с подсветкой.",
    author: "Мария Петрова",
    category: "Письмо",
    glyph: "pen",
    hue: 6,
    model: "Claude Sonnet 5.5",
    score: 2,
    copies: 870,
    copiesLabel: "870",
    version: "v4",
    published: "12 окт.",
    instruction:
      "Правь стиль и логику научного текста: убирай канцелярит и воду, выравнивай термины.",
    ownedId: "editor",
    ...usage,
    copiesStat: "870",
  },
  {
    id: "code-review",
    section: "community",
    name: "Код-ревьюер",
    role: "Смотрит код лабораторной, находит ошибки и плохие места и объясняет, как исправить.",
    author: "Data Club ВШЭ",
    category: "Программирование",
    glyph: "compass",
    hue: 1,
    model: "Claude Sonnet 5.5",
    score: 2,
    copies: 730,
    copiesLabel: "730",
    version: "v2",
    published: "9 окт.",
    instruction:
      "Смотри код лабораторной, находи ошибки и объясняй, как их исправить.",
    ...usage,
  },
  {
    id: "pandas",
    section: "community",
    name: "Помощник по pandas",
    role: "Чистит и анализирует таблицы, строит графики для курсовой, объясняет код построчно.",
    author: "Data Club ВШЭ",
    category: "Данные и код",
    glyph: "chart",
    hue: 0,
    model: "Claude Sonnet 5.5",
    score: 2,
    copies: 640,
    copiesLabel: "640",
    version: "v2",
    published: "1 нояб.",
    instruction:
      "Чисти и анализируй таблицы, строй графики для курсовой и объясняй код построчно.",
    hasUpdate: true,
    ...usage,
  },
  {
    id: "economist",
    section: "community",
    name: "Экономист-аналитик",
    role: "Считает показатели по отчётности, строит модели и объясняет выводы для курсовой по экономике.",
    author: "Пётр Орлов",
    category: "Экономика",
    glyph: "chart",
    hue: 3,
    model: "Auto",
    score: 2,
    copies: 510,
    copiesLabel: "510",
    version: "v1",
    published: "22 сент.",
    instruction:
      "Считай показатели по отчётности, строй модели и объясняй выводы для курсовой по экономике.",
    ...usage,
  },
];

export const LIBRARY_SORTS = [
  { value: "popular", label: "Популярные" },
  { value: "new", label: "Новые" },
  { value: "name", label: "По названию" },
] as const;

export type LibrarySort = (typeof LIBRARY_SORTS)[number]["value"];

const PUBLISHED_ORDER = [
  "1 нояб.",
  "2 нояб.",
  "28 окт.",
  "26 окт.",
  "21 окт.",
  "20 окт.",
  "19 окт.",
  "18 окт.",
  "15 окт.",
  "12 окт.",
  "11 окт.",
  "9 окт.",
  "7 окт.",
  "4 окт.",
  "3 окт.",
  "22 сент.",
];

export function cardsInSection(
  cards: LibraryCard[],
  section: LibrarySection
): LibraryCard[] {
  return cards.filter((card) => card.section === section);
}

export function filterLibraryCards(
  cards: LibraryCard[],
  query: string,
  category: string | null,
  sort: LibrarySort
): LibraryCard[] {
  const needle = query.trim().toLocaleLowerCase("ru");
  const found = cards.filter((card) => {
    if (category && card.category !== category) return false;
    if (!needle) return true;
    return [card.name, card.role, card.author]
      .join(" ")
      .toLocaleLowerCase("ru")
      .includes(needle);
  });
  return [...found].sort((left, right) => {
    if (sort === "name") return left.name.localeCompare(right.name, "ru");
    if (sort === "new") {
      return (
        PUBLISHED_ORDER.indexOf(left.published) -
        PUBLISHED_ORDER.indexOf(right.published)
      );
    }
    return right.copies - left.copies;
  });
}

export function categoryCounts(
  cards: LibraryCard[]
): { category: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const card of cards) {
    counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort(
      (left, right) =>
        right.count - left.count ||
        left.category.localeCompare(right.category, "ru")
    );
}
