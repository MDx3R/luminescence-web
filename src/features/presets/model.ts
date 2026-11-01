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

/** С чего начинается пустой пресет. */
export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  systemPrompt: "",
  temperature: 0.5,
  topP: 1,
  topK: null,
  maxTokens: null,
  seed: null,
  reasoning: "medium",
  context: "summarize",
  tools: [],
};

/** Пресет ассистента: начальная конфигурация агента для чатов и графов. */
export type Preset = {
  id: string;
  name: string;
  role: string;
  initial: string;
  avatar: AvatarColor;
  category: PresetCategory;
  /** Модель по умолчанию. */
  model: ModelChoice;
  config: AssistantConfig;
  /** Пресет по умолчанию для новых чатов. */
  isDefault?: boolean;
  /** Опубликован в библиотеке. */
  publication?: Publication;
  /** Копия пресета, автор которого скрыл промпт: промпт в ней не виден. */
  promptHidden?: boolean;
  /** Создан в этой сессии: в списках с пометкой «новый». */
  isNew?: boolean;
};

/** Общедоступный виден в каталоге, по ссылке — только тем, у кого она есть. */
export type PublicationVisibility = "public" | "link";

/** Карточка пресета в библиотеке: публикуется копия настроек на сегодня. */
export type Publication = {
  visibility: PublicationVisibility;
  name: string;
  description: string;
  category: PresetCategory;
  /** Если скрыть, копии работают так же, но промпт в них не виден. */
  showPrompt: boolean;
  copies: number;
};

/** Категории пресетов в библиотеке, в порядке фильтра. */
export const PRESET_CATEGORIES = [
  "Общие",
  "Исследование",
  "Данные",
  "Письмо",
  "Проверка",
] as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[number];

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

/**
 * Необязательное целое из поля настроек: пусто — null (без ограничения),
 * не число — undefined, такой ввод не принимается.
 */
export function parseOptionalCount(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : undefined;
}

/** Пресет для экспорта в файл: без id и отметок этой сессии. */
export function portablePreset({
  name,
  role,
  initial,
  avatar,
  category,
  model,
  config,
}: Preset) {
  return { name, role, initial, avatar, category, model, config };
}

/**
 * Пресет по id; удалённый заменяется пресетом по умолчанию. Чаты и папки
 * ссылаются на пресет, а удалить можно любой, кроме пресета по умолчанию.
 */
export function presetOrDefault(
  presets: Preset[],
  presetId: string | null
): Preset {
  const preset =
    presets.find((candidate) => candidate.id === presetId) ??
    presets.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");
  return preset;
}
