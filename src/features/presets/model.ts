import type { ModelChoice } from "@/features/models/catalog";
import type { AssistantToolId } from "@/features/presets/tools";
import type { AvatarColor } from "@/lib/avatar";

export type ReasoningDepth = "low" | "medium" | "high";

/** Как ассистент удерживает длинную историю в контексте. */
export type ContextStrategy = "summarize" | "sliding-window";

/** Настройки ассистента: с них начинается чат, дальше они правятся в нём. */
export type AssistantConfig = {
  systemPrompt: string;
  temperature: number;
  topP: number;
  /** null — без ограничения. */
  topK: number | null;
  /** null — подбирается автоматически. */
  maxTokens: number | null;
  seed: number | null;
  reasoning: ReasoningDepth;
  context: ContextStrategy;
  tools: AssistantToolId[];
};

/** Пресет ассистента: начальная конфигурация агента для чатов и графов. */
export type Preset = {
  id: string;
  name: string;
  role: string;
  initial: string;
  avatar: AvatarColor;
  category: string;
  /** Модель по умолчанию. */
  model: ModelChoice;
  config: AssistantConfig;
  /** Пресет по умолчанию для новых чатов. */
  isDefault?: boolean;
  /** Опубликован в библиотеке. */
  published?: "public" | "link";
};

export const REASONING_LABEL: Record<ReasoningDepth, string> = {
  low: "низкая",
  medium: "средняя",
  high: "высокая",
};

export const CONTEXT_LABEL: Record<ContextStrategy, string> = {
  summarize: "сжатие истории",
  "sliding-window": "скользящее окно",
};

export function isReasoningDepth(value: unknown): value is ReasoningDepth {
  return typeof value === "string" && Object.hasOwn(REASONING_LABEL, value);
}

export function isContextStrategy(value: unknown): value is ContextStrategy {
  return typeof value === "string" && Object.hasOwn(CONTEXT_LABEL, value);
}
