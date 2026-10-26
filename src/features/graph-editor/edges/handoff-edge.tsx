import { BaseEdge, type EdgeProps, getBezierPath } from "@xyflow/react";

import { EdgeLabel } from "@/features/graph-editor/edges/edge-label";
import type { HandoffFlowEdge } from "@/features/graph-editor/model/flow";

/** В макете подпись передачи стоит над линией, а не на ней. */
const LABEL_OFFSET_Y = 18;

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
        <EdgeLabel x={labelX} y={labelY - LABEL_OFFSET_Y} tone="neutral">
          {data.label}
        </EdgeLabel>
      )}
    </>
  );
}
