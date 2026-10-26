import type { AnswerStep, ChatTranscript } from "@/features/chats/model";
import { CITED } from "@/mocks/chats/cited";
import { demoGeneration } from "@/mocks/chats/generation";

const ABSTRACT_RU =
  "В работе исследуется применение генерации с извлечением (RAG) в учебных ассистентах вузов. На данных опроса 612 студентов показано, что ответы со ссылками на материалы курса студенты проверяют чаще и оценивают как более надёжные.";

const TRANSLATION_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Claude Haiku 5.5",
    summary: "Модель задана пресетом «Переводчик»",
    durationMs: 100,
    detail: "Выбор пресета: Haiku 5.5 · Auto не используется",
  },
  {
    kind: "web",
    title: "web_search",
    summary: "«academic abstract conventions» → 4 результата",
    durationMs: 1200,
    detail:
      'query: "academic abstract conventions tense voice"\n→ springer.com/…/writing-an-abstract\n→ ещё 3',
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "160 токенов текста · 1 ссылка на источник",
    durationMs: 1800,
    detail: "stop_reason: end_turn\ncitations: [1] Springer",
  },
];

/** Чат без папки: готовый перевод и сокращённый вариант, который пишется. */
const TRANSLATION_CHAT: ChatTranscript = {
  chatId: "abstract-translation",
  presetId: "translator",
  sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: `Переведи аннотацию на английский: «${ABSTRACT_RU}»`,
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "haiku-5.5",
      model: "haiku-5.5",
      completedAt: "2026-10-22T14:06:00+03:00",
      steps: TRANSLATION_STEPS,
      blocks: [
        {
          kind: "code",
          text: "This paper examines the use of retrieval-augmented generation (RAG) in university teaching assistants. Survey data from 612 students show that students verify answers citing course materials more often and rate them as more reliable.",
        },
        {
          kind: "paragraph",
          content: [
            "Оставил настоящее время для выводов и прошедшее для того, что сделано в работе: так принято в англоязычных аннотациях ",
            { citation: 1 },
            ".",
          ],
        },
      ],
      hits: [{ source: CITED.springerAbstracts, citation: 1 }],
      followUps: [
        "Сделай вариант короче",
        "Подбери ключевые слова на английском",
      ],
      generation: demoGeneration(TRANSLATION_STEPS, {
        iterations: 1,
        input: [
          { kind: "tool-results", tokens: 1900, note: "веб-поиск" },
          { kind: "system-prompt", tokens: 1200, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 60 },
          { kind: "user-message", tokens: 120 },
        ],
        output: [
          { kind: "answer-text", tokens: 160 },
          { kind: "tool-arguments", tokens: 30, note: "1 вызов" },
        ],
        costRub: 0.2,
        cacheSavingsRub: 0.1,
      }),
    },
    {
      role: "user",
      id: "q2",
      text: "Сделай вариант короче, до 40 слов.",
    },
    {
      role: "assistant",
      id: "a2",
      status: "streaming",
      modelChoice: "haiku-5.5",
      model: "haiku-5.5",
      inputTokens: 4900,
      steps: [
        {
          kind: "route",
          title: "Claude Haiku 5.5",
          summary: "Модель задана пресетом «Переводчик»",
          durationMs: 100,
          detail: "Выбор пресета: Haiku 5.5",
        },
        {
          kind: "answer",
          title: "Ответ",
          summary: "пишет…",
          durationMs: 600,
          detail: "streaming…",
          running: true,
        },
      ],
      blocks: [
        {
          kind: "paragraph",
          content: [
            "We study RAG-based teaching assistants. A survey of 612 students shows that answers citing course materials",
          ],
        },
      ],
      hits: [],
    },
  ],
};

const PREPRINT_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Auto → Claude Haiku 5.5",
    summary: "Короткий вопрос, хватит быстрой модели с поиском",
    durationMs: 200,
    detail: "Сложность: низкая · нужны инструменты: да\n→ Haiku 5.5",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«препринт как источник, требования» → 2 фрагмента",
    durationMs: 900,
    detail:
      "scope: Вся библиотека · top-k: 8\n→ Методичка кафедры.pdf, с. 14 · 0,83\n→ Препринт arXiv 2409.01234.pdf, с. 1 · 0,47",
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "210 токенов текста · 1 ссылка на источник",
    durationMs: 1700,
    detail: "stop_reason: end_turn\ncitations: [1] Методичка кафедры.pdf",
  },
];

const MEETING_STEPS: AnswerStep[] = [
  {
    kind: "route",
    title: "Auto → Claude Sonnet 5.5",
    summary: "Нужен план встречи с учётом требований кафедры",
    durationMs: 200,
    detail: "Сложность: средняя\n→ Sonnet 5.5",
  },
  {
    kind: "sources",
    title: "search_sources",
    summary: "«сроки, этапы курсовой, руководитель» → 2 фрагмента",
    durationMs: 1000,
    detail:
      "scope: Вся библиотека · top-k: 8\n→ Методичка кафедры.pdf, с. 22 · 0,80\n→ Положение о курсовых работах.pdf, п. 3 · 0,76",
  },
  {
    kind: "answer",
    title: "Ответ",
    summary: "340 токенов текста · 1 ссылка на источник",
    durationMs: 2900,
    detail: "stop_reason: end_turn\ncitations: [1] Методичка кафедры.pdf",
  },
];

/** Чат без папки: два ответа, последний не прочитан. */
const SUPERVISOR_CHAT: ChatTranscript = {
  chatId: "supervisor-questions",
  presetId: "universal-assistant",
  sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
  attachedSourceIds: [],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Можно ли использовать препринты как основные источники?",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "auto",
      model: "haiku-5.5",
      completedAt: "2026-10-18T13:52:00+03:00",
      steps: PREPRINT_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Можно, если рецензированной версии нет, но лучше согласовать это с руководителем: методичка просит помечать препринты в списке литературы ",
            { citation: 1 },
            ". Основу обзора всё же лучше строить на рецензированных статьях.",
          ],
        },
      ],
      hits: [
        { source: CITED.guidelines, citation: 1, relevance: 0.83 },
        { source: CITED.arxivPreprint, relevance: 0.47 },
      ],
      followUps: ["Как пометить препринт в списке литературы?"],
      generation: demoGeneration(PREPRINT_STEPS, {
        iterations: 1,
        input: [
          { kind: "source-fragments", tokens: 2100, note: "2 фрагмента" },
          { kind: "system-prompt", tokens: 2150, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 80 },
          { kind: "user-message", tokens: 30 },
        ],
        output: [
          { kind: "answer-text", tokens: 210 },
          { kind: "tool-arguments", tokens: 30, note: "1 вызов" },
        ],
        costRub: 0.2,
        cacheSavingsRub: 0.1,
      }),
    },
    {
      role: "user",
      id: "q2",
      text: "Какие вопросы задать руководителю на первой встрече?",
    },
    {
      role: "assistant",
      id: "a2",
      status: "done",
      modelChoice: "auto",
      model: "sonnet-5.5",
      completedAt: "2026-10-18T14:10:00+03:00",
      steps: MEETING_STEPS,
      blocks: [
        {
          kind: "paragraph",
          content: [
            "По методичке первая встреча — это согласование темы и плана работы ",
            { citation: 1 },
            ". Стоит спросить:",
          ],
        },
        {
          kind: "code",
          text: "1. Насколько можно сузить тему и кто утверждает формулировку?\n2. Какие источники обязательны, допустимы ли препринты?\n3. Когда сдавать главы на проверку и в каком виде?\n4. Нужны ли собственные данные или хватит обзора?\n5. Как удобнее держать связь между встречами?",
        },
      ],
      hits: [{ source: CITED.guidelinesRubric, citation: 1, relevance: 0.8 }],
      followUps: [
        "Подготовь письмо руководителю с этими вопросами",
        "Какие сроки сдачи глав обычно ставят?",
      ],
      generation: demoGeneration(MEETING_STEPS, {
        iterations: 1,
        input: [
          { kind: "source-fragments", tokens: 2300, note: "2 фрагмента" },
          { kind: "system-prompt", tokens: 2150, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 90 },
          { kind: "user-message", tokens: 30 },
        ],
        output: [
          { kind: "answer-text", tokens: 340 },
          { kind: "tool-arguments", tokens: 40, note: "1 вызов" },
        ],
        costRub: 0.6,
        cacheSavingsRub: 0.1,
      }),
    },
  ],
};

export const LOOSE_CHATS = [TRANSLATION_CHAT, SUPERVISOR_CHAT];
