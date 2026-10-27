import type { RunChat } from "@/features/runs/model";
import { DEMAND_FORECASTING_RUN } from "@/mocks/runs/demand-forecasting";
import { RAG_IN_HIGHER_EDUCATION_RUN } from "@/mocks/runs/rag-in-higher-education";

/**
 * Чаты запусков графа с демо-сценарием. Остальные чаты, начатые с графа,
 * пока открываются заглушкой.
 */
export const RUN_CHATS: RunChat[] = [
  RAG_IN_HIGHER_EDUCATION_RUN,
  DEMAND_FORECASTING_RUN,
];

/** Что «распознаёт» голосовой ввод в чате запуска. */
export const RUN_VOICE_TRANSCRIPTS: Record<string, string> = {
  "rag-in-higher-education": "Что сейчас делают агенты и сколько ещё ждать?",
  "demand-forecasting":
    "Подготовь ещё и короткий доклад на пять минут к защите",
};
