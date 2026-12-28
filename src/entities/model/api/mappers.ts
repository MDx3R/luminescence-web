import type {
  ModelCatalogEntry,
  ModelProvider,
  ModelTag,
} from "@/entities/model/model/types";
import type { TileTone } from "@/shared/ui/tile";

/** Элемент ответа `GET /api/v1/models`. */
export interface ApiModelCatalogDto {
  id: string;
  name: string;
  short_name: string;
  provider: string;
  provider_label: string;
  provider_letter: string;
  provider_tone: string;
  context_window: string;
  speed_label?: string | null;
  cost_tier: string;
  quick_sub: string;
  catalog_sub: string;
  tag?: { label: string; tone: string } | null;
  recent?: boolean;
  quick_menu?: boolean;
}

const VALID_PROVIDERS = new Set<ModelProvider>([
  "anthropic",
  "openai",
  "google",
  "deepseek",
]);

const VALID_TILE_TONES = new Set<TileTone>([
  "folder",
  "accent",
  "teal",
  "amber",
  "rose",
  "slate",
  "danger",
  "info",
  "success",
  "wait",
  "pdf",
  "doc",
  "csv",
  "tag",
]);

function normalizeProvider(value: string): ModelProvider {
  const lower = value.toLowerCase();
  if (VALID_PROVIDERS.has(lower as ModelProvider)) {
    // Проверено принадлежностью к фиксированному множеству VALID_PROVIDERS.
    return lower as ModelProvider;
  }
  return "deepseek";
}

function normalizeTileTone(value: string): TileTone {
  const lower = value.toLowerCase();
  if (VALID_TILE_TONES.has(lower as TileTone)) {
    // Проверено принадлежностью к фиксированному множеству VALID_TILE_TONES.
    return lower as TileTone;
  }
  return "info";
}

function normalizeCostTier(value: string): "$" | "$$" | "$$$" {
  if (value === "$" || value === "$$" || value === "$$$") return value;
  return "$";
}

function normalizeTag(
  tag: { label: string; tone: string } | null | undefined
): ModelTag | undefined {
  if (!tag || !tag.label) return undefined;
  return {
    label: tag.label,
    tone: tag.tone === "reason" ? "reason" : "fast",
  };
}

/** Преобразует элемент `GET /api/v1/models` в `ModelCatalogEntry`. */
export function mapApiModelCatalogEntry(
  dto: ApiModelCatalogDto
): ModelCatalogEntry {
  return {
    id: dto.id,
    name: dto.name,
    shortName: dto.short_name,
    provider: normalizeProvider(dto.provider),
    providerLabel: dto.provider_label,
    providerLetter: dto.provider_letter,
    providerTone: normalizeTileTone(dto.provider_tone),
    contextWindow: dto.context_window,
    speedLabel: dto.speed_label ?? undefined,
    costTier: normalizeCostTier(dto.cost_tier),
    quickSub: dto.quick_sub,
    catalogSub: dto.catalog_sub,
    tag: normalizeTag(dto.tag),
    recent: Boolean(dto.recent),
    quickMenu: Boolean(dto.quick_menu),
  };
}
