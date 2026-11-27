import {
  type Agent,
  DEFAULT_PERMISSIONS,
  LOCKED_FOLDER_KNOWLEDGE,
} from "@/features/agents/model";

const perms = { ...DEFAULT_PERMISSIONS };

function memory(id: string, text: string, source: string) {
  return { id, text, source };
}

export const AGENTS: Agent[] = [
  {
    id: "supervisor",
    name: "Научный руководитель",
    role: "Ведёт курсовую целиком и зовёт нужных агентов",
    glyph: "cap",
    hue: 0,
    category: "Исследование",
    origin: "library",
    author: "Luminescence",
    from: "Из библиотеки · Luminescence · сохранён 20 окт.",
    instruction:
      "Ты — научный руководитель студента. Помогай довести работу до защиты, а не пиши её за студента.\n\nСначала оцени структуру: тема, цель, задачи и выводы должны совпадать. Замечания давай по пунктам и с приоритетом.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "requirements", label: "Требования", count: 3 },
      { id: "methods", label: "Методы", count: 1 },
    ],
    permissions: perms,
    version: 2,
    libVersion: 3,
    instructionEdited: true,
    inMine: true,
    folderIds: [],
    placements: [
      {
        folderId: "ml-coursework",
        role: "Оркестратор папки",
        memories: [
          memory(
            "s1",
            "Тема курсовой — RAG в высшем образовании",
            "из чата «Выбор темы» · 28 окт."
          ),
          memory(
            "s2",
            "Выводы сверять с задачами введения",
            "из чата «Идеи для методологии» · 30 окт."
          ),
          memory(
            "s3",
            "Ссылки оформлять по ГОСТ",
            "из чата «Выбор темы» · 28 окт."
          ),
          memory(
            "s4",
            "Не писать работу за студента",
            "добавлено вручную · 1 нояб."
          ),
          memory(
            "s5",
            "Главы вести в папке «Главы»",
            "из чата «Литобзор по RAG в вузах» · 30 окт."
          ),
        ],
      },
      {
        folderId: "diploma",
        role: "Звали в 2 чатах",
        memories: [
          memory(
            "s6",
            "Диплом смотреть отдельно от курсовой",
            "из чата «План глав» · 2 нояб."
          ),
        ],
      },
    ],
    publication: null,
  },
  {
    id: "editor",
    name: "Научный редактор",
    role: "Правит стиль и логику текста",
    glyph: "pen",
    hue: 6,
    category: "Письмо",
    origin: "own",
    from: "Создан мной · 12 окт.",
    instruction:
      "Правь стиль и логику научного текста: убирай канцелярит и воду, выравнивай термины. Правки предлагай прямо в тексте, по одной мысли.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    memoryEnabled: true,
    knowledge: [LOCKED_FOLDER_KNOWLEDGE],
    permissions: perms,
    version: 4,
    inMine: true,
    folderIds: [],
    placements: [
      {
        folderId: "diploma",
        role: "Агент папки",
        memories: [
          memory(
            "e1",
            "Канцелярит вычёркивать, термины не трогать",
            "из чата «Текст ВКР» · 2 нояб."
          ),
          memory(
            "e2",
            "Правки — по одной мысли",
            "добавлено вручную · 3 нояб."
          ),
        ],
      },
      {
        folderId: "journal-article",
        role: "Оркестратор папки",
        memories: [],
      },
    ],
    publication: {
      visibility: "all",
      category: "Письмо",
      shareKnowledge: false,
      adds: 27,
      version: 4,
    },
  },
  {
    id: "statistician",
    name: "Статистик",
    role: "Считает и проверяет гипотезы",
    glyph: "chart",
    hue: 1,
    category: "Математика",
    origin: "own",
    from: "Создан мной · 1 нояб.",
    instruction:
      "Помогай выбрать статистический метод, проверь допущения и опиши результат простыми словами. Считай в Python.",
    auto: false,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "methods", label: "Методы", count: 1 },
    ],
    permissions: { ...perms, web: "no" },
    version: 2,
    inMine: true,
    folderIds: [],
    placements: [],
    publication: null,
  },
  {
    id: "reviewer",
    name: "Рецензент ВАК",
    role: "Читает статью глазами рецензента журнала",
    glyph: "target",
    hue: 4,
    category: "Исследование",
    origin: "library",
    author: "Ирина Соколова",
    from: "Из библиотеки · Ирина Соколова · сохранён 2 нояб.",
    instruction:
      "Читай статью как рецензент журнала из перечня ВАК: актуальность, новизна, методология, выводы. Замечания давай списком, от главного к мелкому, и к каждому предлагай, как исправить.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "vak", label: "Требования ВАК", count: 3 },
    ],
    permissions: perms,
    version: 1,
    libVersion: 1,
    inMine: true,
    folderIds: [],
    placements: [
      { folderId: "journal-article", role: "Агент папки", memories: [] },
    ],
    publication: null,
  },
  {
    id: "tutor",
    name: "Репетитор",
    role: "Объясняет тему по шагам",
    glyph: "talk",
    hue: 2,
    category: "Учёба",
    origin: "library",
    author: "Luminescence",
    from: "Из библиотеки · Luminescence · сохранён 25 окт.",
    instruction:
      "Объясняй тему по шагам: сначала суть одним абзацем, потом пример, потом вопрос для самопроверки.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [LOCKED_FOLDER_KNOWLEDGE],
    permissions: perms,
    version: 2,
    libVersion: 2,
    inMine: true,
    folderIds: [],
    placements: [
      {
        folderId: "ml-coursework",
        role: "Оркестратор чата «Выбор темы»",
        memories: [
          memory(
            "t1",
            "Сначала суть, потом пример",
            "из чата «Выбор темы» · 25 окт."
          ),
        ],
      },
    ],
    publication: null,
  },
  {
    id: "analyst",
    name: "Аналитик литературы",
    role: "Ищет и сравнивает статьи о RAG в образовании, ведёт таблицу обзора литературы.",
    glyph: "book",
    hue: 3,
    category: "Исследование",
    origin: "own",
    from: "Создан на основе «Аналитик литературы» · 28 окт.",
    instruction:
      "Ты помогаешь с обзором литературы для курсовой о RAG в высшем образовании.\n\nИщи в первую очередь в источниках папки, затем в препринтах. Для каждой работы указывай авторов, год, метод и главный результат. Сравнивай работы таблицей. Не придумывай ссылки: если источника нет, так и скажи.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "theory", label: "Теория", count: 6 },
      { id: "preprints", label: "Препринты", count: 1 },
      { id: "preprint-tag", label: "#препринт", count: 1 },
    ],
    permissions: { ...perms, web: "ask", create: "auto" },
    version: 3,
    inMine: false,
    folderIds: ["ml-coursework"],
    placements: [
      {
        folderId: "ml-coursework",
        role: "Агент папки",
        memories: [
          memory(
            "a1",
            "Таблица обзора ведётся в «Заметки к теме», раздел «Литература»",
            "из чата «Литобзор по RAG в вузах» · 30 окт."
          ),
          memory(
            "a2",
            "Ссылки оформлять по ГОСТ Р 7.0.5-2008, в квадратных скобках",
            "из чата «Выбор темы» · 28 окт."
          ),
          memory(
            "a3",
            "Работы старше 2020 года — только классические, остальное отбрасывать",
            "добавлено вручную · 1 нояб."
          ),
        ],
      },
    ],
    publication: null,
  },
  {
    id: "norm",
    name: "Нормоконтролёр",
    role: "Проверяет оформление глав по ГОСТ 7.32 и методичке кафедры.",
    glyph: "shield",
    hue: 2,
    category: "Проверка",
    origin: "own",
    from: "Создан с нуля · 30 окт.",
    instruction:
      "Проверяй оформление по ГОСТ 7.32-2017 и методичке кафедры: поля, заголовки, нумерацию рисунков и таблиц, список литературы. Правки предлагай, а не вноси.",
    auto: false,
    depth: "mid",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "requirements", label: "Требования", count: 3 },
    ],
    permissions: { ...perms, web: "no", create: "no" },
    version: 1,
    inMine: false,
    folderIds: ["ml-coursework"],
    placements: [
      {
        folderId: "ml-coursework",
        role: "Агент папки",
        memories: [
          memory(
            "n1",
            "Шрифт Times New Roman 14, интервал 1,5 — требование кафедры",
            "из чата «Оформление графиков» · 30 окт."
          ),
        ],
      },
    ],
    publication: {
      visibility: "all",
      category: "Проверка",
      shareKnowledge: false,
      adds: 12,
      version: 1,
    },
  },
  {
    id: "methodologist",
    name: "Методолог",
    role: "Помогает с планом эксперимента, выборкой и метриками качества ответов.",
    glyph: "compass",
    hue: 1,
    category: "Математика",
    origin: "own",
    from: "Создан на основе «Статистик» · 1 нояб.",
    instruction:
      "Помогай спланировать эксперимент: гипотезы, выборка, метрики качества ответов RAG, статистические тесты. Объясняй выбор метода в двух-трёх предложениях.",
    auto: true,
    depth: "flex",
    history: "compress",
    temperature: 0.4,
    topP: 0.9,
    topK: 40,
    maxTokens: 4096,
    seed: null,
    repeatPenalty: 0,
    memoryEnabled: false,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      { id: "methods", label: "Методы", count: 1 },
      { id: "data", label: "Данные", count: 2 },
    ],
    permissions: { ...perms, web: "auto", create: "ask" },
    version: 2,
    inMine: false,
    folderIds: ["ml-coursework"],
    placements: [
      { folderId: "ml-coursework", role: "Агент папки", memories: [] },
    ],
    publication: {
      visibility: "link",
      category: "Математика",
      shareKnowledge: false,
      adds: 3,
      version: 1,
    },
  },
];
