import type { NodeProps } from "@xyflow/react";

import type { StageFrameFlowNode } from "@/features/graph-editor/model/flow";

/** Рамка этапа под узлами: подложка его цвета и подпись в углу. */
export function StageFrameNode({ data }: NodeProps<StageFrameFlowNode>) {
  const { stage, highlighted } = data;

  return (
    <div
      className="size-full rounded-xl border"
      style={{
        backgroundColor: `color-mix(in srgb, ${stage.color} ${highlighted ? 8 : 3.5}%, transparent)`,
        borderColor: highlighted
          ? `color-mix(in srgb, ${stage.color} 35%, transparent)`
          : "transparent",
      }}
    >
      <div className="absolute top-2.5 left-3.5 text-meta whitespace-nowrap text-muted-foreground">
        <span className="font-mono" style={{ color: stage.textColor }}>
          {stage.id}
        </span>{" "}
        {stage.name}
      </div>
    </div>
  );
}
