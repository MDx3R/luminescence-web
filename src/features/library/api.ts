import { queryOptions } from "@tanstack/react-query";

import type { CatalogSource, LibraryCatalog } from "@/features/library/model";
import { AGENT_LIBRARY } from "@/mocks/agent-library";
import { LIBRARY_PUBLIC, LIBRARY_TEMPLATES } from "@/mocks/library";
import { respond } from "@/mocks/respond";

const CATALOGS: Record<CatalogSource, LibraryCatalog> = {
  templates: LIBRARY_TEMPLATES,
  public: LIBRARY_PUBLIC,
};

function fetchCatalog(source: CatalogSource): Promise<LibraryCatalog> {
  return respond(CATALOGS[source]);
}

export const libraryQueries = {
  all: () => ["library"] as const,
  catalog: (source: CatalogSource) =>
    queryOptions({
      queryKey: [...libraryQueries.all(), "catalog", source],
      queryFn: () => fetchCatalog(source),
    }),
  /** Карточки каталога агентов. Ключ короче списка пресетов: это другой снимок. */
  agents: () =>
    queryOptions({
      queryKey: [...libraryQueries.all(), "agents"] as const,
      queryFn: () => respond(AGENT_LIBRARY),
    }),
};
