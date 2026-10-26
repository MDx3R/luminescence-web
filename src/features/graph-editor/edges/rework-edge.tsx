import { BaseEdge, type EdgeProps } from "@xyflow/react";

import { EdgeLabel } from "@/features/graph-editor/edges/edge-label";
import type { ReworkFlowEdge } from "@/features/graph-editor/model/flow";

/**
 * Доработка: дуга над графом от HILT назад к агенту. Кривая Безье с
 * контрольными точками на одной высоте; подпись стоит в её вершине.
 */
export function ReworkEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  markerEnd,
}: EdgeProps<ReworkFlowEdge>) {
  const top = Math.min(sourceY, targetY) - (data?.arcHeight ?? 0);
  const path = `M ${sourceX} ${sourceY} C ${sourceX} ${top} ${targetX} ${top} ${targetX} ${targetY}`;
  // Точка кубической кривой при t = 0.5.
  const labelX = (sourceX + targetX) / 2;
  const labelY = (sourceY + targetY) / 8 + (top * 3) / 4;

  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={markerEnd}
        className="stroke-rework"
        style={{ strokeWidth: 1.5, strokeOpacity: 0.85 }}
      />
      {data?.label && (
        <EdgeLabel x={labelX} y={labelY} tone="rework">
          {data.label}
        </EdgeLabel>
      )}
    </>
  );
}
