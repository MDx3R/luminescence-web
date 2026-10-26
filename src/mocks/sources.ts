import type { KnowledgeScope, Source } from "@/features/sources/model";

export const SOURCES: Source[] = [
  {
    id: "preprint-citations",
    name: "Оформление ссылок на препринты.md",
    kind: "chat",
    origin: "из чата",
    version: 2,
    tags: ["вуз/методички", "препринт"],
    excerpt:
      "Препринт — версия научной статьи, опубликованная до рецензирования. Ссылаться на препринт допустимо, если рецензированной версии ещё нет.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "library-guide",
    name: "Руководство библиотеки вуза",
    kind: "link",
    origin: "kpfu.ru",
    version: 3,
    tags: ["вуз/методички"],
    excerpt:
      "Правила оформления библиографических ссылок на электронные ресурсы и доступ к подписным базам.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "chapter-1-snapshot",
    name: "Глава 1. Обзор литературы (снимок).md",
    kind: "folder-document",
    origin: "из ML-курсовая",
    version: 1,
    tags: ["курсовая/обзоры"],
    excerpt:
      "Большие языковые модели хорошо справляются с генерацией текста, но склонны к фактическим ошибкам, когда отвечают «по памяти».",
    folderIds: ["ml-coursework"],
  },
  {
    id: "ml-methods-review",
    name: "Обзор методов машинного обучения.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/теория"],
    excerpt:
      "Методы обучения с учителем делятся на задачи классификации и регрессии; ансамбли деревьев остаются сильным базовым решением.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "deep-learning",
    name: "Глубокое обучение, монография.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/теория"],
    excerpt:
      "Трансформер заменяет рекуррентные связи механизмом внимания, что позволяет обучать модели на длинных последовательностях.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "rag-systematic-review",
    name: "Систематический обзор RAG-систем.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/обзоры"],
    excerpt:
      "В 41 из 57 работ RAG-системы снижали долю галлюцинаций по сравнению с генерацией без источников.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "model-evaluation",
    name: "Методы оценки моделей.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/методы"],
    excerpt:
      "Для оценки качества ответов используют точность, полноту и долю ответов, подтверждённых источниками.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "rosstat-education",
    name: "Росстат, показатели образования.xlsx",
    kind: "file",
    origin: "XLSX",
    version: 1,
    tags: ["курсовая/данные"],
    excerpt:
      "Численность студентов вузов по программам бакалавриата, специалитета и магистратуры, 2015–2025 гг.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "student-survey",
    name: "Опрос студентов, результаты.csv",
    kind: "file",
    origin: "CSV",
    version: 1,
    tags: ["курсовая/данные"],
    excerpt:
      "612 ответов: 74% студентов используют ИИ-ассистентов при подготовке письменных работ.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "department-guidelines",
    name: "Методичка кафедры.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["вуз/методички"],
    excerpt:
      "Объём курсовой работы — 25–35 страниц; введение должно содержать актуальность, цель, задачи и методы.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "gost-7-32",
    name: "ГОСТ 7.32-2017.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["вуз/методички"],
    excerpt:
      "Структурные элементы отчёта: титульный лист, реферат, содержание, введение, основная часть, заключение, список источников.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "statistics-textbook",
    name: "Учебник по статистике.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/статистика"],
    excerpt:
      "Критерий Манна — Уитни применяют, когда распределения выборок отличаются от нормального.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "ai-ethics",
    name: "Этика ИИ в образовании.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/этика"],
    excerpt:
      "Использование генеративных моделей требует явного указания вклада ИИ в текст студенческой работы.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "instructional-design",
    name: "Педагогический дизайн курсов.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/педагогика"],
    excerpt:
      "Обратная связь в течение 24 часов повышает вовлечённость студентов в онлайн-курсах.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "coursework-regulations",
    name: "Положение о курсовых работах.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["вуз/положения"],
    excerpt:
      "Курсовая работа сдаётся на кафедру не позднее чем за две недели до начала сессии.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "arxiv-preprint",
    name: "Препринт arXiv 2409.01234.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["курсовая/обзоры", "препринт"],
    excerpt:
      "Мы предлагаем метод переранжирования фрагментов, повышающий точность RAG на 7%.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "intro-draft",
    name: "Черновик введения.docx",
    kind: "file",
    origin: "DOCX",
    version: 1,
    tags: ["курсовая/теория", "черновик"],
    excerpt:
      "Актуальность темы определяется быстрым распространением RAG-систем в образовательных сервисах.",
    folderIds: ["ml-coursework"],
  },
  {
    id: "digital-transformation",
    name: "Цифровая трансформация высшего образования",
    kind: "link",
    origin: "elibrary.ru",
    version: 1,
    tags: ["курсовая/обзоры"],
    excerpt:
      "Обзор практик внедрения цифровых сервисов в российских вузах в 2020–2025 годах.",
    folderIds: [],
  },
  {
    id: "imrad-guide",
    name: "Структура научной статьи IMRaD.pdf",
    kind: "file",
    origin: "PDF",
    version: 1,
    tags: ["статья/структура"],
    excerpt:
      "Введение, методы, результаты и обсуждение: каждая часть отвечает на свой вопрос читателя.",
    folderIds: ["journal-article"],
  },
  {
    id: "journal-requirements",
    name: "Требования журнала к рукописям.pdf",
    kind: "file",
    origin: "PDF",
    version: 2,
    tags: ["статья/требования"],
    excerpt:
      "Объём рукописи до 40 000 знаков, аннотация на русском и английском, список литературы по ГОСТ Р 7.0.5.",
    folderIds: ["journal-article"],
  },
];

export const KNOWLEDGE_SCOPES: KnowledgeScope[] = [
  {
    id: "theory",
    name: "Теория",
    anyOf: ["курсовая/теория", "курсовая/обзоры"],
    exclude: ["черновик"],
  },
  {
    id: "methods",
    name: "Методы",
    anyOf: ["курсовая/методы"],
    exclude: ["черновик"],
  },
  { id: "data", name: "Данные", anyOf: ["курсовая/данные"], exclude: [] },
  {
    id: "requirements",
    name: "Требования",
    anyOf: ["вуз/методички", "вуз/положения"],
    exclude: [],
  },
  {
    id: "statistics",
    name: "Статистика",
    anyOf: ["курсовая/статистика"],
    exclude: [],
  },
  { id: "ai-ethics", name: "Этика ИИ", anyOf: ["курсовая/этика"], exclude: [] },
  {
    id: "pedagogy",
    name: "Педагогика",
    anyOf: ["курсовая/педагогика"],
    exclude: [],
  },
  { id: "preprints", name: "Препринты", anyOf: ["препринт"], exclude: [] },
];

/** Словарь тегов библиотеки в порядке, в котором их показывает панель. */
export const LIBRARY_TAGS: string[] = [
  "курсовая/теория",
  "курсовая/обзоры",
  "курсовая/методы",
  "курсовая/данные",
  "курсовая/статистика",
  "курсовая/этика",
  "курсовая/педагогика",
  "вуз/методички",
  "вуз/положения",
  "статья/структура",
  "статья/требования",
  "препринт",
  "черновик",
];
