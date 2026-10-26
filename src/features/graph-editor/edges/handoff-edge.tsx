import { BaseEdge, type EdgeProps, getBezierPath } from "@xyflow/react";

import { EdgeLabel } from "@/features/graph-editor/edges/edge-label";
import type { HandoffFlowEdge } from "@/features/graph-editor/model/flow";

/** Передача: агент сам решает, что отдать следующему узлу. */
export function HandoffEdge({
  data,
  markerEnd,
  ...props
}: EdgeProps<HandoffFlowEdge>) {
  const [path, labelX, labelY] = getBezierPath(props);

  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={markerEnd}
        className="stroke-edge"
        style={{ strokeWidth: 1.5 }}
      />
      {data?.label && (
        <EdgeLabel x={labelX} y={labelY} tone="neutral">
          {data.label}
        </EdgeLabel>
      )}
    </>
  );
}
