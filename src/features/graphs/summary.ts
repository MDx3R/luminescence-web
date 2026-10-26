import type {
  Graph,
  GraphRunStats,
  GraphSummary,
} from "@/features/graphs/model";
import { formatCount } from "@/lib/plural";

const NO_RUNS: GraphRunStats = { total: 0, waiting: 0 };

/** Сводка для списка: число агентов и HILT считается по самому графу. */
export function summarizeGraph(
  graph: Graph,
  runs: GraphRunStats = NO_RUNS
): GraphSummary {
  return {
    id: graph.id,
    name: graph.name,
    initial: graph.initial,
    avatar: graph.avatar,
    agentCount: graph.nodes.filter((node) => node.kind === "agent").length,
    hiltCount: graph.nodes.filter((node) => node.kind === "hilt").length,
    runs,
  };
}

/** Подпись графа в списке: «5 агентов · 3 hilt · 11 запусков». */
export function describeGraph(graph: GraphSummary): string {
  const runs =
    graph.runs.total === 0
      ? "нет запусков"
      : formatCount(graph.runs.total, ["запуск", "запуска", "запусков"]);
  return [
    formatCount(graph.agentCount, ["агент", "агента", "агентов"]),
    `${graph.hiltCount} hilt`,
    runs,
  ].join(" · ");
}
