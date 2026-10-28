import type { ChatTranscript } from "@/features/chats/model";
import type { Graph } from "@/features/graphs/model";

/** Агент графа, созданный из пресета. */
export type PresetAgentUsage = {
  graphId: string;
  graphName: string;
  agentName: string;
  /** Агент изменён относительно пресета. */
  modified: boolean;
};

/** Где используется пресет: агенты графов и число чатов с ним. */
export type PresetUsage = {
  agents: PresetAgentUsage[];
  chatCount: number;
};

export function presetUsage(
  presetId: string,
  graphs: Graph[],
  transcripts: ChatTranscript[]
): PresetUsage {
  return {
    agents: graphs.flatMap((graph) =>
      graph.nodes.flatMap((node) =>
        node.kind === "agent" && node.presetId === presetId
          ? [
              {
                graphId: graph.id,
                graphName: graph.name,
                agentName: node.name,
                modified: node.presetOverrides.length > 0,
              },
            ]
          : []
      )
    ),
    chatCount: transcripts.filter(
      (transcript) => transcript.presetId === presetId
    ).length,
  };
}
