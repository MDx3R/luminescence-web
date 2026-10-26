import { Handle, type NodeProps, Position } from "@xyflow/react";

import { HANDLE, type HiltFlowNode } from "@/features/graph-editor/model/flow";
import {
  hiddenPortClassName,
  selectionGlow,
} from "@/features/graph-editor/nodes/node-styles";
import { formatCount } from "@/lib/plural";

const HILT_COLOR = "var(--color-hilt)";

/** Точка проверки человеком: решение принимает только человек. */
export function HiltNode({ data, selected }: NodeProps<HiltFlowNode>) {
  return (
    <div
      className="flex size-full items-center gap-[9px] rounded-card border border-border-strong bg-surface p-2.5 shadow-node"
      style={selected ? selectionGlow(HILT_COLOR) : undefined}
    >
      <span className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-md bg-warning-soft">
        <span aria-hidden className="size-[9px] rotate-45 bg-hilt" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="font-mono text-[10px] text-warning-foreground">
          HILT
        </span>
        <span className="text-ui leading-tight font-semibold">{data.name}</span>
        <span className="text-caption text-muted-foreground">
          {formatCount(data.routes.length, [
            "маршрут",
            "маршрута",
            "маршрутов",
          ])}
        </span>
      </div>

      <Handle
        id={HANDLE.in}
        type="target"
        position={Position.Left}
        className={hiddenPortClassName}
      />
      <Handle
        id={HANDLE.out}
        type="source"
        position={Position.Right}
        className={hiddenPortClassName}
      />
      <Handle
        id={HANDLE.reworkOut}
        type="source"
        position={Position.Top}
        className={hiddenPortClassName}
      />
    </div>
  );
}
