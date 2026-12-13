import type { TileTone } from "@/shared/ui/tile";

/** Провайдер LLM-модели в каталоге. */
export type ModelProvider = "anthropic" | "openai" | "google" | "deepseek";

/** Тон тега особенностей модели в каталоге. */
export type ModelTagTone = "reason" | "fast";

export type ModelTag = {
  label: string;
  tone: ModelTagTone;
};

/** Карточка модели в каталоге. */
export type ModelCatalogEntry = {
  id: string;
  /** Полное имя: «Claude Sonnet 5.5». */
  name: string;
  /** Короткое имя для компактных кнопок и чипов: «Sonnet 5.5». */
  shortName: string;
  provider: ModelProvider;
  providerLabel: string;
  /** Буква провайдера внутри плитки («A», «O», «G», «D»). */
  providerLetter: string;
  providerTone: TileTone;
  contextWindow: string;
  speedLabel?: string;
  costTier: "$" | "$$" | "$$$";
  /** Полная подпись для быстрого меню («Anthropic · 1M · баланс · $$»). */
  quickSub: string;
  /** Подпись для каталога внутри группы провайдера («1M · баланс · $$»). */
  catalogSub: string;
  tag?: ModelTag;
  /** Отображается в группе «Недавние» каталога. */
  recent?: boolean;
  /** Отображается в основном списке быстрого меню. */
  quickMenu?: boolean;
};

/** Выбор модели ответа: автоматический подбор или конкретный идентификатор. */
export type ModelChoice = "auto" | (string & {});

/** Глубина рассуждений модели. */
export type ReasoningDepth = "flex" | "low" | "mid" | "high";

/** Стратегия работы с длинной историей диалога. */
export type LongHistoryMode = "compress" | "window";

/** Фильтр каталога моделей. */
export type ModelCatalogFilter = "all" | "reason" | "fast";

/** Параметры генерации LLM. */
export type GenerationParams = {
  temperature: number;
  topP: number;
  maxTokens: number;
};

/** Полная конфигурация модели (у агента или в переопределении чата). */
export type ModelConfigState = {
  auto: boolean;
  modelId: string;
  depth: ReasoningDepth;
  history: LongHistoryMode;
  params: GenerationParams;
};

/**
 * Источник настроек модели в чате: наследование от агента либо локальное
 * переопределение для текущего диалога.
 */
export type ChatModelOverride =
  { source: "agent" } | { source: "chat"; config: ModelConfigState };
