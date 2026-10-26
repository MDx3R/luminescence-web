import type { ChatTranscript, CitedSource } from "@/features/chats/model";
import { PRESETS } from "@/mocks/presets";

const CITED = {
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
} satisfies Record<string, CitedSource>;

const BIBLIOGRAPHY_CHAT: ChatTranscript = {
  chatId: "bibliography-format",
  presetId: "universal-assistant",
  sources: {
    mode: "library",
    scopeIds: ["theory"],
    tags: ["вуз/методички"],
    sourceIds: ["statistics-textbook"],
  },
  attachedSourceIds: ["department-guidelines"],
  messages: [
    {
      role: "user",
      id: "q1",
      text: "Как оформить в списке литературы препринт с arXiv по ГОСТ? И есть ли у меня в источниках что-то про это?",
    },
    {
      role: "assistant",
      id: "a1",
      status: "done",
      modelChoice: "auto",
      model: "sonnet-5.5",
      completedAt: "2026-10-25T14:02:00+03:00",
      steps: [
        {
          kind: "route",
          title: "Auto → Claude Sonnet 5.5",
          summary: "Нужны поиск по источникам и точное оформление по стандарту",
          durationMs: 300,
          detail:
            "Сложность: средняя · нужны инструменты: да\nHaiku 5.5 — мало для проверки стандарта\nOpus 5.5 — избыточно для задачи\n→ Sonnet 5.5",
        },
        {
          kind: "reasoning",
          title: "Рассуждение",
          summary:
            "Найти правило ГОСТ для электронных ресурсов, проверить требования кафедры, собрать пример",
          durationMs: 1100,
          detail:
            "Пользователь спрашивает про препринт arXiv. Это электронный ресурс без издателя. Сначала проверю его источники: если у кафедры свои требования, они важнее. Затем найду актуальный ГОСТ и соберу пример на реальной статье.",
        },
        {
          kind: "sources",
          title: "search_sources",
          summary: "«оформление препринта, электронный ресурс» → 3 фрагмента",
          durationMs: 1200,
          detail:
            "scope: Вся библиотека · top-k: 8\n→ Методичка кафедры.pdf, с. 14 · 0,91\n→ ГОСТ 7.32-2017.pdf, с. 22 · 0,74\n→ Методичка кафедры.pdf, с. 15 · 0,69",
        },
        {
          kind: "web",
          title: "web_search",
          summary: "«ГОСТ Р 7.0.100-2018 электронный ресурс» → 6 результатов",
          durationMs: 2100,
          detail:
            'query: "ГОСТ Р 7.0.100-2018 электронный ресурс препринт"\n→ docs.cntd.ru/document/1200161674\n→ kpfu.ru/…/gost-7-0-100\n→ ещё 4',
        },
        {
          kind: "web",
          title: "fetch_page",
          summary: "docs.cntd.ru · ГОСТ Р 7.0.100-2018, п. 5.6 → 9 КБ",
          durationMs: 1400,
          detail:
            "url: https://docs.cntd.ru/document/1200161674\nвыдержка: п. 5.6 — вид содержания и средство доступа: «Текст : электронный»",
        },
        {
          kind: "reasoning",
          title: "Рассуждение",
          summary:
            "Методичка ссылается на ГОСТ Р 7.0.100-2018: пример делаю по нему, «[Электронный ресурс]» не нужен",
          durationMs: 800,
          detail:
            "ГОСТ 7.32-2017 из библиотеки описывает структуру отчёта, а не список литературы. Его не цитирую.",
        },
        {
          kind: "answer",
          title: "Ответ",
          summary: "1 240 токенов текста · 5 ссылок на источники",
          durationMs: 7100,
          detail:
            "stop_reason: end_turn\ncitations: [1] ГОСТ Р 7.0.100-2018, [2] Методичка кафедры.pdf, [3] arXiv, [4] КиберЛенинка, [5] kpfu.ru\nfollow-ups: 3 + «Сохранить как источник»",
        },
      ],
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Да, у вас есть требования кафедры: методичка ссылается на ГОСТ Р 7.0.100-2018 ",
            { citation: 2 },
            ". Препринт оформляют как электронный ресурс. Вместо «[Электронный ресурс]» в конце указывают «Текст : электронный», а перед этим — URL и дату обращения ",
            { citation: 1 },
            ".",
          ],
        },
        {
          kind: "code",
          text: "Lewis, P. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks : preprint / P. Lewis, E. Perez, A. Piktus [et al.]. — 2020. — arXiv:2005.11401. — URL: https://arxiv.org/abs/2005.11401 (дата обращения: 25.10.2026). — Текст : электронный.",
        },
        {
          kind: "paragraph",
          content: [
            "Методичка просит помечать препринты, чтобы было видно, что работа не прошла рецензирование ",
            { citation: 2 },
            ". Для этого и нужно «preprint» после заглавия. Идентификатор указывайте в форме, которую рекомендует сам arXiv ",
            { citation: 3 },
            ". Ещё примеры по новому ГОСТ есть в обзоре ",
            { citation: 4 },
            " и в руководстве библиотеки ",
            { citation: 5 },
            ".",
          ],
        },
      ],
      hits: [
        { source: CITED.gost, citation: 1 },
        { source: CITED.guidelines, citation: 2, relevance: 0.91 },
        { source: CITED.arxiv, citation: 3 },
        { source: CITED.cyberleninka, citation: 4 },
        { source: CITED.libraryGuide, citation: 5 },
        { source: CITED.gostReport, relevance: 0.74 },
      ],
      followUps: [
        "Оформить весь мой список литературы по ГОСТ",
        "Проверить мой список на ошибки оформления",
        "Показать, как оформить статью из журнала",
        "Сравнить ГОСТ Р 7.0.100-2018 и ГОСТ 7.1-2003",
      ],
      savableAs: "препринт-arxiv-по-гост.md",
      generation: {
        iterations: 2,
        input: [
          {
            kind: "tool-results",
            tokens: 10640,
            note: "веб-поиск и страница ГОСТ",
          },
          { kind: "source-fragments", tokens: 3900, note: "3 фрагмента" },
          { kind: "system-prompt", tokens: 2150, note: "из кэша" },
          { kind: "tool-specs", tokens: 1450, note: "из кэша" },
          { kind: "step-markup", tokens: 200 },
          { kind: "user-message", tokens: 60 },
        ],
        output: [
          { kind: "answer-text", tokens: 1240 },
          { kind: "reasoning", tokens: 410, note: "2 шага" },
          { kind: "tool-arguments", tokens: 90, note: "3 вызова" },
        ],
        tools: [
          {
            name: "search_sources",
            calls: 1,
            durationMs: 1200,
            result: "3 фрагмента",
          },
          {
            name: "web_search",
            calls: 1,
            durationMs: 2100,
            result: "6 результатов",
          },
          { name: "fetch_page", calls: 1, durationMs: 1400, result: "9 КБ" },
        ],
        toolErrors: 0,
        phases: [
          { label: "Выбор модели", durationMs: 300 },
          { label: "Рассуждения", durationMs: 1900 },
          { label: "Инструменты", durationMs: 4700 },
          { label: "Генерация ответа", durationMs: 7100 },
        ],
        costRub: 2.1,
        cacheSavingsRub: 0.3,
      },
    },
    {
      role: "user",
      id: "q2",
      text: "А если препринт потом опубликовали в журнале?",
    },
    {
      role: "assistant",
      id: "a2",
      status: "streaming",
      modelChoice: "auto",
      model: "sonnet-5.5",
      inputTokens: 19100,
      steps: [
        {
          kind: "route",
          title: "Auto → Claude Sonnet 5.5",
          summary: "Уточнение к предыдущему ответу, тот же контекст",
          durationMs: 200,
          detail:
            "Сложность: средняя · продолжение ветки\n→ Sonnet 5.5 (как в прошлом ответе)",
        },
        {
          kind: "reasoning",
          title: "Рассуждение",
          summary:
            "Проверить, вышла ли статья, и показать оформление опубликованной версии",
          durationMs: 900,
          detail:
            "Если есть рецензируемая версия, ссылаться нужно на неё. Проверю по идентификатору arXiv.",
        },
        {
          kind: "web",
          title: "web_search",
          summary: "«arXiv 2005.11401 published» → NeurIPS 2020",
          durationMs: 1800,
          detail:
            'query: "arXiv 2005.11401 published version"\n→ proceedings.neurips.cc/paper/2020/…\n→ semanticscholar.org/…',
        },
        {
          kind: "answer",
          title: "Ответ",
          summary: "пишет…",
          durationMs: 1000,
          detail: "streaming…\ncitations: [1] NeurIPS 2020",
          running: true,
        },
      ],
      blocks: [
        {
          kind: "paragraph",
          content: [
            "Тогда ссылайтесь на опубликованную версию: она прошла рецензирование. Статья Lewis et al. вышла в трудах конференции NeurIPS 2020 ",
            { citation: 1 },
            ", поэтому её оформляют как статью из сборника",
          ],
        },
      ],
      hits: [{ source: CITED.neurips, citation: 1 }],
    },
  ],
};

/** Переписка демо-чатов; остальные чаты пока пустые. */
export const CHAT_TRANSCRIPTS: ChatTranscript[] = [BIBLIOGRAPHY_CHAT];

/** Переписка чата; новый чат — пресет по умолчанию, вся библиотека, пусто. */
export function findTranscript(chatId: string): ChatTranscript {
  const found = CHAT_TRANSCRIPTS.find(
    (transcript) => transcript.chatId === chatId
  );
  if (found) return found;
  const preset = PRESETS.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");
  return {
    chatId,
    presetId: preset.id,
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
    attachedSourceIds: [],
    messages: [],
  };
}

/** Что «распознаёт» демо-голосовой ввод. */
export const VOICE_TRANSCRIPT =
  "Нужно ли указывать DOI, если у препринта на arXiv он есть?";
