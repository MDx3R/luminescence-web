import { type EdgeTypes, MarkerType } from "@xyflow/react";

import { ConnectionEdge } from "@/features/graph-editor/edges/connection-edge";
import { HandoffEdge } from "@/features/graph-editor/edges/handoff-edge";
import { ReworkEdge } from "@/features/graph-editor/edges/rework-edge";
import type { EditorEdge } from "@/features/graph-editor/model/flow";

export const edgeTypes = {
  handoff: HandoffEdge,
  rework: ReworkEdge,
  connection: ConnectionEdge,
} satisfies EdgeTypes;

const ARROW = { type: MarkerType.ArrowClosed, width: 14, height: 14 } as const;

/**
 * Цвета наконечников повторяют --color-edge и --color-rework: xyflow строит
 * из цвета id маркера, поэтому CSS-переменная здесь не подходит.
 */
const MARKER_COLOR = { handoff: "#A8A59B", rework: "#E8590C" } as const;

/** Наконечники стрелок задаются на ребре: у доработки свой цвет. */
export function withMarkers(edge: EditorEdge): EditorEdge {
  switch (edge.type) {
    case "handoff":
    case "rework":
      return {
        ...edge,
        markerEnd: { ...ARROW, color: MARKER_COLOR[edge.type] },
      };
    case "connection":
      return edge;
  }
}
