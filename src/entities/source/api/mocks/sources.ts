import type {
  KnowledgeBase,
  Source,
  SourceLibrarySnapshot,
  SourceTag,
} from "@/entities/source/model/types";
import { getNow } from "@/shared/lib/clock";

const NOW = getNow();

/** Базы знаний из артборда `Sources.dc.html` (`luminescence-design@97e716f`). */
export const MOCK_KNOWLEDGE_BASES: KnowledgeBase[] = [
  {
    id: "rag",
    name: "Курсовая по RAG",
    description:
      "Статьи, обзоры и эксперименты по retrieval-augmented generation",
    folderIds: ["ml-coursework"],
    createdAt: "2026-10-01T10:00:00+03:00",
    updatedAt: NOW,
  },
  {
    id: "gost",
    name: "Оформление по ГОСТ",
    description: "Стандарты библиографии и методические указания кафедры",
    folderIds: ["ml-coursework", "thesis"],
    createdAt: "2026-10-01T10:30:00+03:00",
    updatedAt: "2026-10-12T15:00:00+03:00",
  },
  {
    id: "meth",
    name: "Методология и данные",
    description: "Метрики оценки поиска, планы экспериментов и датасеты",
    folderIds: ["ml-coursework"],
    createdAt: "2026-10-03T11:00:00+03:00",
    updatedAt: "2026-10-24T18:00:00+03:00",
  },
];

/** Плоские теги-фильтры из `Sources.dc.html` (без иерархии и без «Областей»). */
export const MOCK_SOURCE_TAGS: SourceTag[] = [
  { id: "g0", name: "rag" },
  { id: "g1", name: "обзор" },
  { id: "g2", name: "препринт" },
  { id: "g3", name: "оформление" },
  { id: "g4", name: "гост" },
  { id: "g5", name: "метрики" },
  { id: "g6", name: "эмбеддинги" },
  { id: "g7", name: "ml" },
  { id: "g8", name: "код" },
  { id: "g9", name: "эксперимент" },
  { id: "g10", name: "датасет" },
];

/** Все источники библиотеки из `Sources.dc.html` со связями многие-ко-многим (`kbIds`). */
export const MOCK_SOURCES: Source[] = [
  {
    id: "s1",
    name: "Систематический обзор RAG-систем.pdf",
    kind: "file",
    ext: "PDF",
    origin: "PDF",
    size: "4,2 МБ",
    meta: "PDF · 34 стр. · добавлен 12 окт.",
    status: "ready",
    version: 3,
    versions: [
      {
        id: "v3",
        label: "v3",
        createdAt: "2026-10-20T16:40:00+03:00",
        summary: "Обновлён текстовый слой и таблица бенчмарков",
      },
      {
        id: "v2",
        label: "v2",
        createdAt: "2026-10-15T11:20:00+03:00",
        summary: "Добавлены сноски из приложения B",
      },
      {
        id: "v1",
        label: "v1",
        createdAt: "2026-10-12T09:15:00+03:00",
        summary: "Первичная загрузка файла",
      },
    ],
    kbIds: ["rag"],
    tags: ["rag", "обзор"],
    previewText:
      "Retrieval-augmented generation снижает долю выдуманных фактов за счёт опоры на проверяемые фрагменты внешней базы знаний.",
    sections: [
      {
        id: "s1-1",
        heading: "Введение",
        body: "Большие языковые модели хорошо справляются с генерацией текста, но склонны к фактическим ошибкам, когда отвечают «по памяти». Подход retrieval-augmented generation дополняет модель поиском по внешним источникам: перед ответом система извлекает релевантные фрагменты и передаёт их модели вместе с вопросом.",
      },
      {
        id: "s1-2",
        heading: "Три поколения RAG",
        body: "В обзоре рассмотрено 112 работ 2020–2024 годов. Мы выделяем три поколения систем: наивный RAG с одним шагом поиска, продвинутый RAG с переформулировкой запроса и переранжированием, и модульный RAG, где поиск, память и генерация собираются из независимых блоков.",
      },
      {
        id: "s1-3",
        heading: "Сравнение на открытых наборах",
        body: "Сравнение на открытых наборах вопросов показывает, что даже простой ретривер снижает долю выдуманных фактов на 30–45 % по сравнению с ответами без поиска. Основные потери качества приходятся на этап извлечения: если нужный фрагмент не попал в top-k, модель редко восстанавливает его сама.",
      },
      {
        id: "s1-4",
        heading: "Метрики",
        body: "Отдельно разобраны метрики: Recall@k и MRR для поиска, доля утверждений с подтверждающей цитатой для генерации и экспертная оценка полезности.",
      },
    ],
    createdAt: "2026-10-12T09:15:00+03:00",
    updatedAt: "2026-10-20T16:40:00+03:00",
  },
  {
    id: "s2",
    name: "Обзор методов машинного обучения.pdf",
    kind: "file",
    ext: "PDF",
    origin: "PDF",
    size: "18,6 МБ",
    meta: "PDF · 212 стр. · добавлен 3 окт.",
    status: "ready",
    version: 1,
    kbIds: ["rag"],
    tags: ["ml", "обзор"],
    previewText:
      "Модели по памяти склонны к фактическим ошибкам при работе с редкими и узкоспециальными фактами.",
    sections: [
      {
        id: "s2-1",
        heading: "Ограничения параметрической памяти",
        body: "Модели по памяти склонны к фактическим ошибкам при работе с редкими и узкоспециальными фактами.",
      },
    ],
    createdAt: "2026-10-03T12:00:00+03:00",
    updatedAt: "2026-10-03T12:00:00+03:00",
  },
  {
    id: "s3",
    name: "ГОСТ Р 7.0.100-2018",
    kind: "file",
    ext: "PDF",
    origin: "PDF",
    size: "2,3 МБ",
    meta: "PDF · 124 стр. · добавлен 1 окт.",
    status: "ready",
    version: 1,
    kbIds: ["gost"],
    tags: ["гост", "оформление"],
    previewText:
      "Библиографическая запись электронного ресурса должна содержать сведения об электронном адресе и дате обращения.",
    sections: [
      {
        id: "s3-1",
        heading: "Библиографическое описание электронных ресурсов",
        body: "Библиографическая запись электронного ресурса должна содержать сведения об электронном адресе и дате обращения.",
      },
    ],
    createdAt: "2026-10-01T10:35:00+03:00",
    updatedAt: "2026-10-01T10:35:00+03:00",
  },
  {
    id: "s4",
    name: "Методичка кафедры по ВКР.docx",
    kind: "file",
    ext: "DOC",
    origin: "DOCX",
    size: "640 КБ",
    meta: "DOCX · 18 стр. · добавлен 29 сент.",
    status: "ready",
    version: 2,
    kbIds: ["gost", "meth"],
    tags: ["оформление"],
    previewText:
      "Объём обзорной главы не должен превышать трети основного текста выпускной квалификационной работы.",
    sections: [
      {
        id: "s4-1",
        heading: "Требования к структуре работы",
        body: "Объём обзорной главы не должен превышать трети основного текста выпускной квалификационной работы.",
      },
    ],
    createdAt: "2026-09-29T14:00:00+03:00",
    updatedAt: "2026-10-05T10:00:00+03:00",
  },
  {
    id: "s5",
    name: "RAG for LLMs: A Survey",
    kind: "link",
    ext: "arX",
    origin: "arxiv.org",
    meta: "arxiv.org · проверяется раз в неделю",
    status: "ready",
    version: 2,
    watchFrequency: "week",
    kbIds: ["rag"],
    tags: ["rag", "препринт"],
    previewText:
      "Naive, advanced and modular RAG paradigms categorize retrieval optimization, reranking, and query rewriting.",
    sections: [
      {
        id: "s5-1",
        heading: "Таксономия RAG-архитектур",
        body: "Naive, advanced and modular RAG paradigms categorize retrieval optimization, reranking, and query rewriting.",
      },
    ],
    createdAt: "2026-10-04T15:00:00+03:00",
    updatedAt: "2026-10-18T09:00:00+03:00",
  },
  {
    id: "s6",
    name: "Документация LangChain: RAG",
    kind: "link",
    ext: "WEB",
    origin: "python.langchain.com",
    meta: "python.langchain.com · проверяется раз в день",
    status: "ready",
    version: 5,
    watchFrequency: "day",
    kbIds: ["rag", "meth"],
    tags: ["rag", "код"],
    previewText:
      "Retriever возвращает релевантные документы по запросу пользователя и передаёт их в промпт-шаблон.",
    sections: [
      {
        id: "s6-1",
        heading: "Интерфейс Retriever",
        body: "Retriever возвращает релевантные документы по запросу пользователя и передаёт их в промпт-шаблон.",
      },
    ],
    createdAt: "2026-10-02T11:30:00+03:00",
    updatedAt: NOW,
  },
  {
    id: "s7",
    name: "Ответ про метрики Recall@k",
    kind: "chat",
    origin: "Чат «Метрики качества ответов»",
    meta: "Сохранено из чата",
    status: "ready",
    version: 1,
    kbIds: ["meth"],
    tags: ["метрики"],
    previewText:
      "Recall@k измеряет долю вопросов, для которых нужный фрагмент попал в первые k результатов ретривера.",
    sections: [
      {
        id: "s7-1",
        heading: "Определение Recall@k и MRR",
        body: "Recall@k измеряет долю вопросов, для которых нужный фрагмент попал в первые k результатов ретривера.",
      },
    ],
    createdAt: "2026-10-17T14:20:00+03:00",
    updatedAt: "2026-10-17T14:20:00+03:00",
  },
  {
    id: "s8",
    name: "План эксперимента",
    kind: "folder-document",
    origin: "ML-курсовая / План эксперимента",
    meta: "Сохранено из документа папки",
    status: "ready",
    version: 4,
    kbIds: ["rag", "meth"],
    tags: ["эксперимент"],
    previewText:
      "Сравниваем три конфигурации ретривера на 120 контрольных вопросах с ручной разметкой релевантности.",
    sections: [
      {
        id: "s8-1",
        heading: "Конфигурации эксперимента",
        body: "Сравниваем три конфигурации ретривера на 120 контрольных вопросах с ручной разметкой релевантности.",
      },
    ],
    createdAt: "2026-10-16T10:30:00+03:00",
    updatedAt: "2026-10-23T18:10:00+03:00",
  },
  {
    id: "s9",
    name: "Датасет вопросов студентов.csv",
    kind: "file",
    ext: "CSV",
    origin: "CSV",
    size: "310 КБ",
    meta: "CSV · 1 240 строк · добавлен вчера",
    status: "ready",
    version: 1,
    kbIds: ["meth"],
    tags: ["датасет"],
    previewText:
      "Колонки: вопрос, курс, ответ преподавателя, ссылка на раздел методички.",
    sections: [
      {
        id: "s9-1",
        heading: "Схема датасета",
        body: "Колонки: вопрос, курс, ответ преподавателя, ссылка на раздел методички.",
      },
    ],
    createdAt: "2026-10-24T12:00:00+03:00",
    updatedAt: "2026-10-24T12:00:00+03:00",
  },
  {
    id: "s10",
    name: "Лекция 4. Векторный поиск.pptx",
    kind: "file",
    ext: "PPT",
    origin: "PPTX",
    size: "7,9 МБ",
    meta: "PPTX · загружено только что",
    status: "indexing",
    indexProgress: 46,
    version: 1,
    kbIds: ["rag"],
    tags: ["эмбеддинги"],
    previewText: "Индексация слайдов презентации…",
    sections: [],
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "s11",
    name: "scan_2019_vak.pdf",
    kind: "file",
    ext: "PDF",
    origin: "PDF",
    size: "6,8 МБ",
    meta: "PDF · скан без текстового слоя",
    status: "error",
    version: 1,
    kbIds: [],
    tags: [],
    previewText:
      "Не удалось извлечь текст: документ является сканом без OCR-слоя.",
    sections: [],
    createdAt: "2026-10-22T09:00:00+03:00",
    updatedAt: "2026-10-22T09:00:00+03:00",
  },
  {
    id: "s12",
    name: "Эмбеддинги для русского языка",
    kind: "link",
    ext: "WEB",
    origin: "habr.com",
    meta: "habr.com · без отслеживания",
    status: "ready",
    version: 1,
    watchFrequency: "manual",
    kbIds: ["rag", "meth"],
    tags: ["эмбеддинги", "препринт"],
    previewText:
      "Сравнение открытых моделей эмбеддингов на русскоязычных академических текстах (ruMTEB).",
    sections: [
      {
        id: "s12-1",
        heading: "Бенчмарк ruMTEB",
        body: "Сравнение открытых моделей эмбеддингов на русскоязычных академических текстах (ruMTEB).",
      },
    ],
    createdAt: "2026-10-19T17:00:00+03:00",
    updatedAt: "2026-10-19T17:00:00+03:00",
  },
];

/** Начальный снимок 3-зонной библиотеки источников. */
export const MOCK_SOURCE_LIBRARY: SourceLibrarySnapshot = {
  knowledgeBases: MOCK_KNOWLEDGE_BASES,
  tags: MOCK_SOURCE_TAGS,
  sources: MOCK_SOURCES,
};
