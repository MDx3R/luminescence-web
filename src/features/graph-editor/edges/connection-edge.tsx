import { BaseEdge, type EdgeProps, getStraightPath } from "@xyflow/react";

import type { ConnectionFlowEdge } from "@/features/graph-editor/model/flow";

/** Подключение инструмента: пунктир от порта агента к подузлу. */
export function ConnectionEdge(props: EdgeProps<ConnectionFlowEdge>) {
  const [path] = getStraightPath(props);

  return (
    <BaseEdge
      path={path}
      className="stroke-edge-connection"
      style={{ strokeWidth: 1.5, strokeDasharray: "4 4" }}
    />
  );
}
