import { Suspense } from "react";

import { SourceView } from "@/views/source";

export default function SourcesIndexPage() {
  return (
    <Suspense>
      <SourceView sourceId="all" />
    </Suspense>
  );
}
