/** Прямоугольник в координатах вьюпорта. */
export type Box = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export type PopupPlace = {
  left: number;
  top: number;
  /** Под видимой частью выделения или над ней, если снизу нет места. */
  side: "below" | "above";
};

const LINE_TOLERANCE = 3;

export function boxOf(rect: {
  left: number;
  top: number;
  right: number;
  bottom: number;
}): Box {
  return {
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.right - rect.left,
    height: rect.bottom - rect.top,
  };
}

/** Строки текста: соседние коробочки одной строки склеиваются в одну. */
export function mergeLineRects(
  rects: readonly {
    left: number;
    top: number;
    right: number;
    bottom: number;
  }[]
): Box[] {
  const sorted = rects
    .map(boxOf)
    .filter((rect) => rect.width >= 1 && rect.height >= 1)
    .sort((a, b) => a.top - b.top || a.left - b.left);
  const lines: Box[] = [];
  for (const rect of sorted) {
    const line = lines.find((item) => sameLine(item, rect));
    if (!line) {
      lines.push({ ...rect });
      continue;
    }
    const left = Math.min(line.left, rect.left);
    const top = Math.min(line.top, rect.top);
    const right = Math.max(line.right, rect.right);
    const bottom = Math.max(line.bottom, rect.bottom);
    line.left = left;
    line.top = top;
    line.right = right;
    line.bottom = bottom;
    line.width = right - left;
    line.height = bottom - top;
  }
  return lines;
}

function sameLine(line: Box, rect: Box): boolean {
  if (Math.abs(line.top - rect.top) <= LINE_TOLERANCE) return true;
  const overlap =
    Math.min(line.bottom, rect.bottom) - Math.max(line.top, rect.top);
  return overlap >= Math.min(line.height, rect.height) * 0.6;
}

export function intersectBox(a: Box, b: Box): Box | null {
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  const right = Math.min(a.right, b.right);
  const bottom = Math.min(a.bottom, b.bottom);
  if (right - left < 1 || bottom - top < 1) return null;
  return boxOf({ left, top, right, bottom });
}

/** Коробочка пересекается с чужой: её не рисуем поверх правки агента. */
export function overlapsBox(a: Box, b: Box): boolean {
  return intersectBox(a, b) !== null;
}

/**
 * Попап под видимой частью выделения. Горизонталь — от начала этой
 * части, но не дальше колонки редактора. Если снизу не влезает во
 * вьюпорт, попап встаёт над видимой частью.
 */
export function placeAnchoredPopup({
  lines,
  scrollport,
  column,
  popup,
  viewport,
  gap = 8,
}: {
  lines: readonly Box[];
  scrollport: Box;
  column: Box;
  popup: { width: number; height: number };
  viewport: Box;
  gap?: number;
}): PopupPlace | null {
  if (!lines.length || popup.width <= 0 || popup.height <= 0) return null;
  const visible = lines
    .map((line) => intersectBox(line, scrollport))
    .filter((line): line is Box => line !== null);
  const source = visible.length ? visible : lines;
  const first = source[0];
  const last = source[source.length - 1];
  if (!first || !last) return null;

  const minLeft = column.left;
  const maxLeft = column.right - popup.width;
  const left =
    maxLeft >= minLeft
      ? Math.min(Math.max(first.left, minLeft), maxLeft)
      : minLeft;

  const belowTop = last.bottom + gap;
  const fitsBelow = belowTop + popup.height <= viewport.bottom;
  if (fitsBelow) return { left, top: belowTop, side: "below" };
  const aboveTop = first.top - gap - popup.height;
  return {
    left,
    top: Math.max(viewport.top, aboveTop),
    side: "above",
  };
}
