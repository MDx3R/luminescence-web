import { Suspense } from "react";

import { AgentsRoute } from "@/features/agents/components/agent-screen";

/** Агенты папки, моя коллекция и публикация — состояния одного адреса. */
export default function AgentsPage() {
  return (
    <Suspense>
      <AgentsRoute />
    </Suspense>
  );
}
