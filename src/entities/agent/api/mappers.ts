import {
  AGENT_AVATAR_HUES,
  type AgentAvatarHue,
} from "@/entities/agent/model/avatar";
import { createDefaultPermissionPolicy } from "@/entities/agent/model/permissions";
import type {
  AgentModelSettings,
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { getNow } from "@/shared/lib/clock";

/** Элемент списка `GET /api/v1/assistants/` и `GET /api/v1/assistants/public`. */
export interface LuminaryAssistantSummaryDto {
  id: string;
  name: string;
  description: string;
  type: string;
  tags: string[];
}

/** Детальный ответ `GET /api/v1/assistants/{assistant_id}`. */
export interface LuminaryAssistantDetailDto extends LuminaryAssistantSummaryDto {
  prompt: string;
  created_at: string;
}

const DEFAULT_AGENT_MODEL: AgentModelSettings = {
  auto: true,
  modelId: "claude-sonnet-5-5",
  depth: "flex",
  history: "compress",
  temperature: 0.3,
  topP: 0.95,
  maxTokens: 4096,
};

function pickStableHue(id: string): AgentAvatarHue {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return AGENT_AVATAR_HUES[hash % AGENT_AVATAR_HUES.length] ?? "accent";
}

/** Преобразует `AssistantResponse` (или `AssistantSummaryResponse`) в `AgentRecord`. */
export function mapLuminaryAssistant(
  dto: LuminaryAssistantDetailDto | LuminaryAssistantSummaryDto,
  linkedFolderIds: readonly string[] = []
): AgentRecord {
  const nowFallback = getNow();
  const createdAt = "created_at" in dto ? dto.created_at : nowFallback;
  const prompt = "prompt" in dto ? dto.prompt : "";
  const letter = dto.name.trim().slice(0, 1).toUpperCase() || "А";

  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    instruction: prompt,
    icon: {
      kind: "letter",
      letter,
      hue: pickStableHue(dto.id),
    },
    model: { ...DEFAULT_AGENT_MODEL },
    permissions: createDefaultPermissionPolicy(),
    kbIds: [],
    tags: [...dto.tags],
    scope: { kind: "global", linkedFolderIds },
    memory: [],
    folderMemory: {},
    createdAt,
    updatedAt: createdAt,
  };
}

/** Преобразует публичного ассистента Luminary в элемент каталога `LibraryAgentItem`. */
export function mapLuminaryPublicAssistant(
  dto: LuminaryAssistantSummaryDto
): LibraryAgentItem {
  const nowFallback = getNow();
  const letter = dto.name.trim().slice(0, 1).toUpperCase() || "А";
  return {
    id: dto.id,
    name: dto.name,
    author: dto.type === "system" ? "Luminary" : "Сообщество",
    official: dto.type === "system",
    category: dto.tags[0] ?? "Общие",
    description: dto.description,
    instruction: "",
    icon: {
      kind: "letter",
      letter,
      hue: pickStableHue(dto.id),
    },
    model: { ...DEFAULT_AGENT_MODEL },
    permissions: createDefaultPermissionPolicy(),
    kbIds: [],
    tags: [...dto.tags],
    copiesCount: 0,
    publishedAt: nowFallback,
    version: 1,
  };
}
