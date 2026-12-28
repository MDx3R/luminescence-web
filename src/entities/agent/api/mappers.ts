import {
  AGENT_AVATAR_HUES,
  AGENT_ICON_GLYPHS,
  type AgentAvatarHue,
  type AgentIcon,
} from "@/entities/agent/model/avatar";
import { createDefaultPermissionPolicy } from "@/entities/agent/model/permissions";
import type {
  AgentModelSettings,
  AgentRecord,
  LibraryAgentItem,
} from "@/entities/agent/model/types";
import { getNow } from "@/shared/lib/clock";
import type { IconName } from "@/shared/ui/icon";

export interface ApiAgentIconDto {
  kind?: string | null;
  letter?: string | null;
  glyph?: string | null;
  emoji?: string | null;
  hue?: string | null;
}

export interface ApiAgentModelDto {
  auto?: boolean;
  model_id?: string | null;
  depth?: string | null;
  history?: string | null;
  temperature?: number | null;
  top_p?: number | null;
  top_k?: number | null;
  max_tokens?: number | null;
  seed?: number | null;
  repetition_penalty?: number | null;
}

/** Ответ `GET /api/v1/agents`, `GET /api/v1/agents/{id}` и `GET /api/v1/system-agents`. */
export interface ApiAgentDto {
  agent_id?: string;
  id?: string;
  name: string;
  description?: string | null;
  category?: string | null;
  instruction?: string | null;
  icon?: ApiAgentIconDto | null;
  model?: ApiAgentModelDto | null;
  source_ids?: string[];
  tags?: string[];
  scope?: string | null;
  linked_folder_ids?: string[];
  folder_ids?: string[];
  created_at?: string | null;
  updated_at?: string | null;
}

const DEFAULT_AGENT_MODEL: AgentModelSettings = {
  auto: true,
  modelId: "deepseek/deepseek-v4.1-flash",
  depth: "flex",
  history: "compress",
  temperature: 0.3,
  topP: 0.95,
  maxTokens: 4096,
};

const VALID_GLYPH_NAMES = new Set<IconName>(
  AGENT_ICON_GLYPHS.map((entry) => entry.name)
);

function pickStableHue(id: string): AgentAvatarHue {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return AGENT_AVATAR_HUES[hash % AGENT_AVATAR_HUES.length] ?? "accent";
}

function normalizeHue(
  raw: string | null | undefined,
  fallbackId: string
): AgentAvatarHue {
  if (raw && AGENT_AVATAR_HUES.includes(raw as AgentAvatarHue)) {
    // Проверено принадлежностью к массиву канонических оттенков AGENT_AVATAR_HUES.
    return raw as AgentAvatarHue;
  }
  return pickStableHue(fallbackId);
}

function mapAgentIcon(
  dtoIcon: ApiAgentIconDto | null | undefined,
  name: string,
  id: string
): AgentIcon {
  const hue = normalizeHue(dtoIcon?.hue, id);
  if (dtoIcon?.kind === "emoji" && dtoIcon.emoji) {
    return { kind: "emoji", emoji: dtoIcon.emoji, hue };
  }
  if (dtoIcon?.glyph && VALID_GLYPH_NAMES.has(dtoIcon.glyph as IconName)) {
    return {
      kind: "glyph",
      // Проверено принадлежностью к множеству VALID_GLYPH_NAMES.
      glyph: dtoIcon.glyph as IconName,
      hue,
    };
  }
  const letter =
    dtoIcon?.letter?.trim() || name.trim().slice(0, 1).toUpperCase() || "А";
  return { kind: "letter", letter, hue };
}

function mapAgentModel(
  raw: ApiAgentModelDto | null | undefined
): AgentModelSettings {
  if (!raw) return { ...DEFAULT_AGENT_MODEL };
  const depth =
    raw.depth === "low" || raw.depth === "mid" || raw.depth === "high"
      ? raw.depth
      : "flex";
  const history = raw.history === "window" ? "window" : "compress";
  return {
    auto: raw.auto ?? DEFAULT_AGENT_MODEL.auto,
    modelId: raw.model_id?.trim() || DEFAULT_AGENT_MODEL.modelId,
    depth,
    history,
    temperature: raw.temperature ?? DEFAULT_AGENT_MODEL.temperature,
    topP: raw.top_p ?? DEFAULT_AGENT_MODEL.topP,
    maxTokens: raw.max_tokens ?? DEFAULT_AGENT_MODEL.maxTokens,
    topK: raw.top_k ?? undefined,
    seed: raw.seed ?? null,
    repetitionPenalty: raw.repetition_penalty ?? undefined,
  };
}

/** Преобразует `AgentResponse` luminescence API в `AgentRecord`. */
export function mapApiAgent(dto: ApiAgentDto): AgentRecord {
  const nowFallback = getNow();
  const id = dto.agent_id ?? dto.id ?? "agent";
  const createdAt = dto.created_at ?? nowFallback;
  const updatedAt = dto.updated_at ?? createdAt;
  const folderIds = dto.linked_folder_ids ?? dto.folder_ids ?? [];
  const scope: AgentRecord["scope"] =
    dto.scope === "folder" && folderIds[0]
      ? { kind: "local", folderId: folderIds[0] }
      : { kind: "global", linkedFolderIds: [...folderIds] };

  return {
    id,
    name: dto.name,
    description: dto.description ?? "",
    instruction: dto.instruction ?? "",
    icon: mapAgentIcon(dto.icon, dto.name, id),
    model: mapAgentModel(dto.model),
    permissions: createDefaultPermissionPolicy(),
    kbIds: [],
    sourceIds: [...(dto.source_ids ?? [])],
    tags: [...(dto.tags ?? [])],
    scope,
    memory: [],
    folderMemory: {},
    createdAt,
    updatedAt,
  };
}

/** Преобразует системного агента (`GET /api/v1/system-agents`) в `LibraryAgentItem`. */
export function mapApiSystemAgent(dto: ApiAgentDto): LibraryAgentItem {
  const record = mapApiAgent(dto);
  return {
    id: record.id,
    name: record.name,
    author: "Luminescence",
    official: true,
    category: dto.category?.trim() || record.tags[0] || "Общие",
    description: record.description,
    instruction: record.instruction,
    icon: record.icon,
    model: record.model,
    permissions: record.permissions,
    kbIds: [...record.kbIds],
    tags: [...record.tags],
    copiesCount: 0,
    publishedAt: record.createdAt,
    version: 1,
  };
}
