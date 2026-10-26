import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Wrench } from "lucide-react";

import { LayersIcon } from "@/components/icons";
import { HANDLE, type ToolFlowNode } from "@/features/graph-editor/model/flow";
import {
  hiddenPortClassName,
  selectionGlow,
} from "@/features/graph-editor/nodes/node-styles";
import { cn } from "@/lib/utils";

const VARIANT_COLOR = {
  group: "var(--color-group)",
  tool: "var(--color-tool)",
} as const;

/** Круглый подузел под агентом, как в n8n: инструмент или группа. */
export function ToolNode({ data, selected }: NodeProps<ToolFlowNode>) {
  const color = VARIANT_COLOR[data.variant];
  const hasIssue = Boolean(data.issue);

  return (
    <div className="flex w-full flex-col items-center gap-1.5">
      <span
        className={cn(
          "relative inline-flex size-12 items-center justify-center rounded-full border bg-surface [&_svg]:size-[18px]",
          hasIssue ? "border-danger" : "border-input",
          data.variant === "group"
            ? "shadow-[0_0_0_3px_var(--color-surface),0_0_0_4px_var(--color-input)]"
            : "shadow-node"
        )}
        style={{ color, ...(selected ? selectionGlow(color) : undefined) }}
      >
        {data.variant === "group" ? <LayersIcon /> : <Wrench />}
        {hasIssue && (
          <span
            aria-label={data.issue}
            className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-chrome bg-danger"
          />
        )}
      </span>
      <span
        className={cn(
          "text-center text-caption leading-tight",
          hasIssue ? "text-danger-foreground" : "text-foreground"
        )}
      >
        {data.name}
      </span>
      <Handle
        id={HANDLE.agentPort}
        type="target"
        position={Position.Top}
        className={hiddenPortClassName}
      />
    </div>
  );
}
