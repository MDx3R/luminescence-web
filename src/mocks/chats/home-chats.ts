import type { ChatTranscript } from "@/features/chats/model";
import type { SourceSelection } from "@/features/sources/model";

const LIBRARY: SourceSelection = {
  mode: "library",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

/** Чаты, которые главная показывает в «Ждёт вас» и «Недавнем». */
export const HOME_CHATS: ChatTranscript[] = [
  {
    chatId: "answer-metrics",
    presetId: "universal-assistant",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "metrics-ask",
        text: "Какие метрики качества ответов взять в курсовую?",
      },
    ],
  },
  {
    chatId: "gost-check",
    presetId: "writer",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "gost-ask",
        text: "Проверь оформление списка литературы по ГОСТ.",
      },
    ],
  },
];
