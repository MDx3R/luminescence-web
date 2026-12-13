import type {
  ChatModelOverride,
  GenerationParams,
  LongHistoryMode,
  ModelCatalogEntry,
  ModelCatalogFilter,
  ModelChoice,
  ModelConfigState,
  ReasoningDepth,
} from "./types";

export const AUTO_MODEL_ID = "auto" as const;

export const DEFAULT_MODEL_ID = "sonnet-5.5";

export const DEFAULT_GENERATION_PARAMS: Readonly<GenerationParams> = {
  temperature: 0.5,
  topP: 0.95,
  maxTokens: 4096,
};

export const DEFAULT_MODEL_CONFIG: Readonly<ModelConfigState> = {
  auto: true,
  modelId: DEFAULT_MODEL_ID,
  depth: "flex",
  history: "compress",
  params: { ...DEFAULT_GENERATION_PARAMS },
};

export const REASONING_DEPTH_OPTIONS: readonly {
  value: ReasoningDepth;
  label: string;
}[] = [
  { value: "flex", label: "Гибкая" },
  { value: "low", label: "Низкая" },
  { value: "mid", label: "Средняя" },
  { value: "high", label: "Высокая" },
] as const;

export const LONG_HISTORY_OPTIONS: readonly {
  value: LongHistoryMode;
  label: string;
}[] = [
  { value: "compress", label: "Сжимать" },
  { value: "window", label: "Окно" },
] as const;

export const MODEL_CATALOG_FILTERS: readonly {
  id: ModelCatalogFilter;
  label: string;
}[] = [
  { id: "all", label: "Все" },
  { id: "reason", label: "Рассуждения" },
  { id: "fast", label: "Быстрые" },
] as const;

export function isAutoChoice(choice: ModelChoice): boolean {
  return choice === AUTO_MODEL_ID;
}

/** Возвращает true, если параметры генерации отличаются от базовых. */
export function isGenerationParamsDirty(
  params: GenerationParams,
  baseline: Readonly<GenerationParams> = DEFAULT_GENERATION_PARAMS
): boolean {
  return (
    params.temperature !== baseline.temperature ||
    params.topP !== baseline.topP ||
    params.maxTokens !== baseline.maxTokens
  );
}

/** Вычисляет итоговую конфигурацию модели чата с учётом переопределения. */
export function resolveEffectiveModelConfig(
  agentConfig: ModelConfigState,
  override: ChatModelOverride
): ModelConfigState {
  if (override.source === "chat") {
    return override.config;
  }
  return agentConfig;
}

/** Фильтрует каталог моделей по текстовому запросу и категории. */
export function filterModelCatalog(
  models: readonly ModelCatalogEntry[],
  query: string,
  filter: ModelCatalogFilter
): ModelCatalogEntry[] {
  const normalized = query.trim().toLowerCase();
  return models.filter((model) => {
    if (filter === "reason" && model.tag?.tone !== "reason") {
      return false;
    }
    if (filter === "fast" && model.tag?.tone !== "fast") {
      return false;
    }
    if (!normalized) {
      return true;
    }
    return (
      model.name.toLowerCase().includes(normalized) ||
      model.shortName.toLowerCase().includes(normalized) ||
      model.providerLabel.toLowerCase().includes(normalized) ||
      model.id.toLowerCase().includes(normalized)
    );
  });
}

/**
 * Описывает, какой моделью был получен ответ: «Auto → Sonnet 5.5» в режиме Auto
 * или просто имя выбранной модели.
 */
export function describeAnswerModel(
  choice: ModelChoice,
  answered: Pick<ModelCatalogEntry, "name" | "shortName">,
  { full = false }: { full?: boolean } = {}
): string {
  const label = full ? answered.name : answered.shortName;
  return isAutoChoice(choice) ? `Auto → ${label}` : label;
}
