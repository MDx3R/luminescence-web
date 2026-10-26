import { Handle, type NodeProps, Position } from "@xyflow/react";
import { File, Play } from "lucide-react";

import {
  HANDLE,
  type InputFlowNode,
  type OutputFlowNode,
} from "@/features/graph-editor/model/flow";
import {
  hiddenPortClassName,
  selectionGlow,
} from "@/features/graph-editor/nodes/node-styles";
import { cn } from "@/lib/utils";

const TERMINAL_COLOR = "var(--color-success)";

const terminalClassName =
  "flex size-full items-center justify-center gap-[7px] border border-border-strong bg-surface font-medium shadow-node";

/** Вход графа: создаётся автоматически, удалить нельзя. */
export function InputNode({ selected }: NodeProps<InputFlowNode>) {
  return (
    <div
      className={cn(terminalClassName, "rounded-l-3xl rounded-r-card")}
      style={selected ? selectionGlow(TERMINAL_COLOR) : undefined}
    >
      <span className="inline-flex size-[22px] items-center justify-center rounded-full bg-success-soft text-success">
        <Play aria-hidden className="size-[9px] fill-current" />
      </span>
      Вход
      <Handle
        id={HANDLE.out}
        type="source"
        position={Position.Right}
        className={hiddenPortClassName}
      />
    </div>
  );
}

/** Выход графа: собирает файлы, которые агенты передали в выход. */
export function OutputNode({ selected }: NodeProps<OutputFlowNode>) {
  return (
    <div
      className={cn(terminalClassName, "rounded-l-card rounded-r-3xl")}
      style={selected ? selectionGlow(TERMINAL_COLOR) : undefined}
    >
      <span className="inline-flex size-[22px] items-center justify-center rounded-md bg-success-soft text-success">
        <File aria-hidden className="size-3" />
      </span>
      Выход
      <Handle
        id={HANDLE.in}
        type="target"
        position={Position.Left}
        className={hiddenPortClassName}
      />
    </div>
  );
}
