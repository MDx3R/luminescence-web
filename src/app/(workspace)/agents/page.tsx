import { Suspense } from "react";

import { AgentsView } from "@/views/agents";

/** Агенты папки, моя коллекция и публикация — состояния одного адреса. */
export default function AgentsPage() {
  return (
    <Suspense>
      <AgentsView />
    </Suspense>
  );
}
