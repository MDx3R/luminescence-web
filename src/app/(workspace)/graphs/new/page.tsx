import { Suspense } from "react";

import { DraftGraphEditor } from "@/features/library/components/draft-graph-editor";

/** Черновик нового агента; основа приходит в параметрах адреса. */
export default function NewGraphPage() {
  return (
    <Suspense>
      <DraftGraphEditor />
    </Suspense>
  );
}
