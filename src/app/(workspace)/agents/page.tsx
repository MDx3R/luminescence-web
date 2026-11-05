import { Suspense } from "react";

import { MineAgentsScreen } from "@/features/agents/components/agent-screen";

/** Экран «Мои агенты»: коллекция слева, настройка выбранного агента справа. */
export default function AgentsPage() {
  return (
    <Suspense>
      <MineAgentsScreen />
    </Suspense>
  );
}
