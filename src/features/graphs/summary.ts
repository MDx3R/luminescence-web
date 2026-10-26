import type { GraphSummary } from "@/features/graphs/model";
import { formatCount } from "@/lib/plural";

/** Подпись графа в списке: «5 агентов · 3 hilt · 11 запусков». */
export function describeGraph(graph: GraphSummary): string {
  const runs =
    graph.runCount === 0
      ? "нет запусков"
      : formatCount(graph.runCount, ["запуск", "запуска", "запусков"]);
  return [
    formatCount(graph.agentCount, ["агент", "агента", "агентов"]),
    `${graph.hiltCount} hilt`,
    runs,
  ].join(" · ");
}
