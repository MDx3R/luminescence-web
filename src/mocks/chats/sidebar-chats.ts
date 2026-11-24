import type { ChatTranscript } from "@/features/chats/model";
import type { SourceSelection } from "@/features/sources/model";
import { mockAssistantReply, mockStreamingReply } from "@/mocks/chats/reply";

const LIBRARY: SourceSelection = {
  mode: "library",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

function quiet(chatId: string, text: string): ChatTranscript {
  return {
    chatId,
    presetId: "literature-analyst",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      { role: "user", id: `${chatId}-ask`, text },
      mockAssistantReply(text, { id: `${chatId}-reply` }),
    ],
  };
}

/** Чаты боковой панели, которых нет в переписках главной и карточек. */
export const SIDEBAR_CHATS: ChatTranscript[] = [
  {
    chatId: "rag-higher-ed",
    presetId: "literature-analyst",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "rag-higher-ed-ask",
        text: "Собери, где RAG уже применяют в высшем образовании.",
      },
      mockStreamingReply("rag-higher-ed-reply"),
    ],
  },
  {
    chatId: "rag-lit-review",
    presetId: "literature-analyst",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "rag-lit-review-ask",
        text: "Собери литобзор по RAG в вузах и дождись, где сузить выборку.",
      },
    ],
  },
  quiet(
    "demand-forecast",
    "Какие работы про нейросети в прогнозировании спроса стоит взять в обзор?"
  ),
  quiet(
    "experiment-plan",
    "Набросай план эксперимента для сравнения ответов с поиском и без него."
  ),
  quiet(
    "embedding-compare",
    "Сравни эмбеддинги, которые имеет смысл попробовать на методичках."
  ),
  quiet(
    "defense-questions",
    "Какие вопросы на защите чаще всего задают по RAG в образовании?"
  ),
  quiet(
    "chart-formatting",
    "Как оформить графики в курсовой, чтобы они читались в чёрно-белой печати?"
  ),
  quiet(
    "dataset-choice",
    "Какой открытый датасет подойдёт, чтобы проверить поиск по методичкам?"
  ),
  quiet("vkr-plan", "Собери план ВКР и остановись, где нужно моё решение."),
  quiet(
    "vkr-originality",
    "Проверь оригинальность введения и скажи, что переписать."
  ),
  quiet("vkr-analogs", "Какие аналоги системы стоит разобрать в первой главе?"),
  quiet("article-translation", "Переведи аннотацию статьи на английский."),
  quiet("journal-choice", "В какой журнал лучше отправить статью про RAG?"),
  ...[
    "new-chat-english-b2",
    "new-chat-itnou",
    "new-chat-stats",
    "new-chat-guides",
    "new-chat-seminar",
    "new-chat-practice",
    "new-chat-bot",
    "new-chat-reviews",
    "new-chat-diploma",
    "new-chat-internship",
  ].map((id) => quiet(id, "Новый чат")),
];
