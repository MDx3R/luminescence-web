import { queryOptions } from "@tanstack/react-query";

import type { ModelCatalogEntry } from "@/entities/model/model/types";
import { respond } from "@/shared/api/respond";

import { MOCK_MODEL_CATALOG } from "./mocks/catalog";

export const modelQueryKeys = {
  all: ["models"] as const,
  catalog: () => [...modelQueryKeys.all, "catalog"] as const,
};

/** Список доступных LLM-моделей из каталога. */
export function modelCatalogQueryOptions() {
  return queryOptions<ModelCatalogEntry[]>({
    queryKey: modelQueryKeys.catalog(),
    queryFn: () => respond([...MOCK_MODEL_CATALOG]),
  });
}
