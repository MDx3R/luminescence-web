import type { NodeTypes } from "@xyflow/react";

import { AgentNode } from "@/features/graph-editor/nodes/agent-node";
import { HiltNode } from "@/features/graph-editor/nodes/hilt-node";
import { StageFrameNode } from "@/features/graph-editor/nodes/stage-frame-node";
import {
  InputNode,
  OutputNode,
} from "@/features/graph-editor/nodes/terminal-node";
import { ToolNode } from "@/features/graph-editor/nodes/tool-node";

/** Объявлено вне компонентов: xyflow требует стабильную ссылку. */
export const nodeTypes = {
  agent: AgentNode,
  hilt: HiltNode,
  tool: ToolNode,
  graphInput: InputNode,
  graphOutput: OutputNode,
  stageFrame: StageFrameNode,
} satisfies NodeTypes;
