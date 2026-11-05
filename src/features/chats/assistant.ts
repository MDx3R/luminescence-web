import type { ModelChoice } from "@/features/models/catalog";
import type {
  ContextStrategy,
  Preset,
  ReasoningDepth,
} from "@/features/presets/model";
import type { AssistantToolId } from "@/features/presets/tools";

/** Ассистент чата: начинается с пресета, дальше правится в самом чате. */
export type ChatAssistant = {
  presetId: string;
  name: string;
  role: string;
  model: ModelChoice;
  reasoning: ReasoningDepth;
  context: ContextStrategy;
  /** Инструменты пресета, выключенные в этом чате. */
  disabledTools: AssistantToolId[];
};

export type ChatAssistantPatch = Partial<
  Pick<ChatAssistant, "name" | "role" | "model" | "reasoning" | "context">
>;

/** Имя оркестратора на экране чата: у пресета по умолчанию короткое. */
export function orchestratorName(preset: {
  isDefault?: boolean;
  name: string;
}): string {
  return preset.isDefault ? "Универсальный" : preset.name;
}

export function assistantFromPreset(preset: Preset): ChatAssistant {
  return {
    presetId: preset.id,
    name: preset.name,
    role: preset.role,
    model: preset.model,
    reasoning: preset.config.reasoning,
    context: preset.config.context,
    disabledTools: [],
  };
}

/** Что изменено относительно пресета, в порядке полей панели. */
export function assistantChanges(
  assistant: ChatAssistant,
  preset: Preset
): string[] {
  const changes: [boolean, string][] = [
    [assistant.name !== preset.name, "имя"],
    [assistant.role !== preset.role, "роль"],
    [assistant.model !== preset.model, "модель"],
    [assistant.reasoning !== preset.config.reasoning, "рассуждения"],
    [assistant.context !== preset.config.context, "контекст"],
    [assistant.disabledTools.length > 0, "инструменты"],
  ];
  return changes.filter(([changed]) => changed).map(([, label]) => label);
}
