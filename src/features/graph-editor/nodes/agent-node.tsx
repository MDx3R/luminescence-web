import { Handle, type NodeProps, Position } from "@xyflow/react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { HANDLE, type AgentFlowNode } from "@/features/graph-editor/model/flow";
import { toolSlotOffset } from "@/features/graph-editor/model/layout";
import {
  handoffPortClassName,
  hiddenPortClassName,
  selectionGlow,
} from "@/features/graph-editor/nodes/node-styles";
import { getModelOption } from "@/features/models/catalog";

export function AgentNode({ data, selected }: NodeProps<AgentFlowNode>) {
  const presetLine =
    data.presetOverrides.length > 0 ? "из пресета · изменён" : "из пресета";

  return (
    <div
      className="flex size-full flex-col overflow-hidden rounded-card border border-border-strong bg-surface shadow-node"
      style={selected ? selectionGlow(data.avatar.color) : undefined}
    >
      <div className="flex items-center gap-2 px-2.5 pt-[9px] pb-[7px]">
        <EntityAvatar
          initial={data.initial}
          color={data.avatar.color}
          tint={data.avatar.tint}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-ui font-semibold">{data.name}</span>
          <span className="truncate text-caption text-muted-foreground">
            {data.role}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-[3px] border-t border-separator px-2.5 pt-1.5 pb-2 font-mono text-micro text-muted-foreground">
        <span>
          {getModelOption(data.model).shortName} · t {data.temperature}
          {data.interactive && " · интерактивный"}
        </span>
        <span className="truncate">{presetLine}</span>
      </div>

      <Handle
        id={HANDLE.in}
        type="target"
        position={Position.Left}
        className={handoffPortClassName}
      />
      <Handle
        id={HANDLE.out}
        type="source"
        position={Position.Right}
        className={handoffPortClassName}
      />
      <Handle
        id={HANDLE.reworkIn}
        type="target"
        position={Position.Top}
        className={hiddenPortClassName}
      />
      {data.toolIds.map((toolId, index) => (
        <Handle
          key={toolId}
          id={HANDLE.toolPort(toolId)}
          type="source"
          position={Position.Bottom}
          className="size-2 rotate-45 rounded-none border-[1.5px] border-edge bg-surface"
          style={{ left: toolSlotOffset(index, data.toolIds.length) }}
        />
      ))}
    </div>
  );
}
