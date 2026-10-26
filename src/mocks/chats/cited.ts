import type { CitedSource } from "@/features/chats/model";

/** Источники, на которые ссылаются ответы демо-чатов. */
export const CITED = {
  gost: {
    id: "gost-7-0-100",
    name: "ГОСТ Р 7.0.100-2018",
    location: "п. 5.6 · docs.cntd.ru",
    origin: "web",
  },
  guidelines: {
    id: "department-guidelines",
    name: "Методичка кафедры.pdf",
    location: "с. 14 · вуз/методички",
    origin: "library",
  },
  gostReport: {
    id: "gost-7-32",
    name: "ГОСТ 7.32-2017.pdf",
    location: "с. 22 · вуз/методички",
    origin: "library",
  },
  arxiv: {
    id: "arxiv-citing",
    name: "arXiv · Citing articles",
    location: "info.arxiv.org",
    origin: "web",
  },
  cyberleninka: {
    id: "cyberleninka-gost",
    name: "Электронные ресурсы по ГОСТ Р 7.0.100",
    location: "cyberleninka.ru",
    origin: "web",
  },
  libraryGuide: {
    id: "library-guide",
    name: "Руководство библиотеки вуза",
    location: "kpfu.ru",
    origin: "web",
  },
  neurips: {
    id: "neurips-2020",
    name: "Advances in NeurIPS 33 (2020)",
    location: "proceedings.neurips.cc",
    origin: "web",
  },
  modelEvaluation: {
    id: "model-evaluation",
    name: "Методы оценки моделей.pdf",
    location: "с. 41 · курсовая/методы",
    origin: "library",
  },
  ragReview: {
    id: "rag-systematic-review",
    name: "Систематический обзор RAG-систем.pdf",
    location: "с. 7 · курсовая/обзоры",
    origin: "library",
  },
  guidelinesRubric: {
    id: "department-guidelines",
    name: "Методичка кафедры.pdf",
    location: "с. 22 · вуз/методички",
    origin: "library",
  },
  studentSurvey: {
    id: "student-survey",
    name: "Опрос студентов, результаты.csv",
    location: "лист «Ответы» · курсовая/данные",
    origin: "library",
  },
  aiEthics: {
    id: "ai-ethics",
    name: "Этика ИИ в образовании.pdf",
    location: "гл. 3 · курсовая/этика",
    origin: "library",
  },
  digitalTransformation: {
    id: "digital-transformation",
    name: "Цифровая трансформация высшего образования",
    location: "hse.ru",
    origin: "web",
  },
  gostStructure: {
    id: "gost-7-32",
    name: "ГОСТ 7.32-2017.pdf",
    location: "разд. 5 · вуз/методички",
    origin: "library",
  },
  imradGuide: {
    id: "imrad-guide",
    name: "Структура научной статьи IMRaD.pdf",
    location: "с. 3 · статья/структура",
    origin: "library",
  },
  journalRequirements: {
    id: "journal-requirements",
    name: "Требования журнала к рукописям.pdf",
    location: "п. 2.4 · статья/требования",
    origin: "library",
  },
  springerAbstracts: {
    id: "springer-abstracts",
    name: "Writing an abstract · Springer",
    location: "springer.com",
    origin: "web",
  },
  arxivPreprint: {
    id: "arxiv-preprint",
    name: "Препринт arXiv 2409.01234.pdf",
    location: "с. 1 · препринт",
    origin: "library",
  },
} satisfies Record<string, CitedSource>;
