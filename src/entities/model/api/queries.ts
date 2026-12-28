import { queryOptions } from "@tanstack/react-query";

import type { ModelCatalogEntry } from "@/entities/model/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

import { mapApiModelCatalogEntry, type ApiModelCatalogDto } from "./mappers";
import { MOCK_MODEL_CATALOG } from "./mocks/catalog";

export const modelQueryKeys = {
  all: ["models"] as const,
  catalog: () => [...modelQueryKeys.all, "catalog"] as const,
};

/** Список доступных LLM-моделей из каталога (`GET /api/v1/models`). */
export function modelCatalogQueryOptions() {
  return queryOptions<ModelCatalogEntry[]>({
    queryKey: modelQueryKeys.catalog(),
    queryFn: async () => {
      if (!isApiEnabled()) {
        return respond([...MOCK_MODEL_CATALOG]);
      }
      const list = await apiRequest<ApiModelCatalogDto[]>("/api/v1/models");
      return list.map(mapApiModelCatalogEntry);
    },
  });
}
