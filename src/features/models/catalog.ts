/** Модели, которые можно выбрать для ответа. */
export type ModelId = "opus-5.5" | "sonnet-5.5" | "haiku-5.5";

/** Выбор в чате или пресете: конкретная модель или Auto. */
export type ModelChoice = "auto" | ModelId;

export type ModelOption = {
  id: ModelChoice;
  /** Полное имя: «Claude Sonnet 5.5». */
  name: string;
  /** Короткое имя для кнопок и чипов: «Sonnet 5.5». */
  shortName: string;
  description: string;
};

const MODELS: Record<ModelChoice, ModelOption> = {
  auto: {
    id: "auto",
    name: "Auto",
    shortName: "Auto",
    description:
      "Подбирает модель под каждый запрос: сложность, инструменты, бюджет",
  },
  "opus-5.5": {
    id: "opus-5.5",
    name: "Claude Opus 5.5",
    shortName: "Opus 5.5",
    description: "Сложные рассуждения и длинные тексты · медленнее",
  },
  "sonnet-5.5": {
    id: "sonnet-5.5",
    name: "Claude Sonnet 5.5",
    shortName: "Sonnet 5.5",
    description: "Баланс качества и скорости",
  },
  "haiku-5.5": {
    id: "haiku-5.5",
    name: "Claude Haiku 5.5",
    shortName: "Haiku 5.5",
    description: "Быстрые короткие ответы · дешевле",
  },
};

/** Порядок в меню выбора: Auto, затем от сильной модели к быстрой. */
export const MODEL_OPTIONS: readonly ModelOption[] = [
  MODELS.auto,
  MODELS["opus-5.5"],
  MODELS["sonnet-5.5"],
  MODELS["haiku-5.5"],
];

export function getModelOption(id: ModelChoice): ModelOption {
  return MODELS[id];
}

export function isModelChoice(value: unknown): value is ModelChoice {
  return typeof value === "string" && Object.hasOwn(MODELS, value);
}

/**
 * Какой моделью ответил ассистент: «Auto → Sonnet 5.5» в режиме Auto,
 * иначе просто имя модели. full — с полными именами.
 */
export function describeAnswerModel(
  choice: ModelChoice,
  model: ModelId,
  { full = false }: { full?: boolean } = {}
): string {
  const answered = getModelOption(model);
  const name = full ? answered.name : answered.shortName;
  return choice === "auto" ? `Auto → ${name}` : name;
}
