import { queryOptions } from "@tanstack/react-query";

import type { ComponentCatalog } from "@/features/graph-editor/model/palette";
import { COMPONENT_CATALOG } from "@/mocks/component-catalog";
import { respond } from "@/mocks/respond";

function fetchComponentCatalog(): Promise<ComponentCatalog> {
  return respond(COMPONENT_CATALOG);
}

export const componentCatalogQuery = () =>
  queryOptions({
    queryKey: ["component-catalog"],
    queryFn: fetchComponentCatalog,
  });
