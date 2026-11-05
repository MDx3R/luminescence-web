import type { ChatTranscript } from "@/features/chats/model";
import type { SourceSelection } from "@/features/sources/model";
import { mockAssistantReply, mockStreamingReply } from "@/mocks/chats/reply";

const LIBRARY: SourceSelection = {
  mode: "library",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

/** Чаты, которые главная показывает в «Ждёт вас» и «Недавнем». */
export const HOME_CHATS: ChatTranscript[] = [
  {
    chatId: "coursework-standard-live",
    presetId: "universal-assistant",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "coursework-live-ask",
        text: "Продолжи курсовую по текущему плану.",
      },
      mockStreamingReply("coursework-live-reply"),
    ],
  },
  {
    chatId: "coursework-plan-wait",
    presetId: "universal-assistant",
    sources: LIBRARY,
    attachedSourceIds: [],
    messages: [
      {
        role: "user",
        id: "coursework-plan-ask",
        text: "Подтверди план обзора, когда он будет готов.",
      },
    ],
  },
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
      mockAssistantReply("Какие метрики качества ответов взять в курсовую?", {
        id: "metrics-reply",
      }),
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
