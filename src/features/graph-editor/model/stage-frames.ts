import type {
  EditorNode,
  StageFrameFlowNode,
} from "@/features/graph-editor/model/flow";
import { createStageResolver } from "@/features/graph-editor/model/flow";
import type { Stage } from "@/features/graphs/model";

/** Поля рамки вокруг узлов этапа. */
const FRAME_PADDING_X = 20;
/** Сверху оставлено место под подпись этапа и дуги доработки. */
const FRAME_PADDING_TOP = 158;
/** Снизу — под подписи инструментов. */
const FRAME_PADDING_BOTTOM = 52;

export const STAGE_FRAME_ID_PREFIX = "stage-frame:";

type Bounds = { minX: number; maxX: number; minY: number; maxY: number };

function boundsOf(nodes: EditorNode[]): Bounds {
  return nodes.reduce<Bounds>(
    (bounds, node) => ({
      minX: Math.min(bounds.minX, node.position.x),
      maxX: Math.max(bounds.maxX, node.position.x + (node.width ?? 0)),
      minY: Math.min(bounds.minY, node.position.y),
      maxY: Math.max(bounds.maxY, node.position.y + (node.height ?? 0)),
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      minY: Number.POSITIVE_INFINITY,
      maxY: Number.NEGATIVE_INFINITY,
    }
  );
}

/**
 * Рамки этапов строятся по текущим позициям узлов, поэтому следуют за ними
 * при перетаскивании. По высоте все рамки одинаковые: от верха до низа графа.
 */
export function buildStageFrames(
  nodes: EditorNode[],
  stages: Stage[],
  highlightedStageId: number | null
): StageFrameFlowNode[] {
  const stageOf = createStageResolver(nodes);
  const staged = nodes.filter((node) => stageOf(node) !== null);
  if (staged.length === 0) return [];
  const { minY, maxY } = boundsOf(staged);
  const top = minY - FRAME_PADDING_TOP;
  const height = maxY - minY + FRAME_PADDING_TOP + FRAME_PADDING_BOTTOM;

  return stages.flatMap((stage) => {
    const members = staged.filter((node) => stageOf(node) === stage.id);
    if (members.length === 0) return [];
    const { minX, maxX } = boundsOf(members);
    const frame: StageFrameFlowNode = {
      id: `${STAGE_FRAME_ID_PREFIX}${stage.id}`,
      type: "stageFrame",
      position: { x: minX - FRAME_PADDING_X, y: top },
      width: maxX - minX + FRAME_PADDING_X * 2,
      height,
      data: { stage, highlighted: highlightedStageId === stage.id },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: -1,
    };
    return [frame];
  });
}
