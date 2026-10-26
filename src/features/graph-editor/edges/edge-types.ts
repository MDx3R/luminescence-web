import type { EdgeTypes } from "@xyflow/react";

import { ConnectionEdge } from "@/features/graph-editor/edges/connection-edge";
import { HandoffEdge } from "@/features/graph-editor/edges/handoff-edge";
import { ReworkEdge } from "@/features/graph-editor/edges/rework-edge";

export const edgeTypes = {
  handoff: HandoffEdge,
  rework: ReworkEdge,
  connection: ConnectionEdge,
} satisfies EdgeTypes;
