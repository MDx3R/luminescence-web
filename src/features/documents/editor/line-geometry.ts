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
  /** Над видимой частью выделения или под ней, если сверху нет места. */
  side: "above" | "below";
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

/** Коробочка пересекается с чужой. */
export function overlapsBox(a: Box, b: Box): boolean {
  return intersectBox(a, b) !== null;
}

/**
 * Чужой прямоугольник накрывает строку целиком. Лёгкое пересечение
 * сюда не входит: строка при этом остаётся своей.
 */
export function coversBox(outer: Box, inner: Box): boolean {
  return (
    outer.left <= inner.left + 1 &&
    outer.top <= inner.top + 1 &&
    outer.right >= inner.right - 1 &&
    outer.bottom >= inner.bottom - 1
  );
}

export type LineHighlight = Box & {
  /** Ореол строки. Гаснет, когда прямоугольник целиком лежит на правке. */
  halo: boolean;
};

/**
 * Заливка строки остаётся, даже если правка её пересекает.
 * Ореол не рисуем только у прямоугольника, который правка накрыла
 * целиком, чтобы у выбранной правки не появился второй контур.
 */
export function keepLineHighlights(
  lines: readonly Box[],
  blockers: readonly Box[]
): LineHighlight[] {
  return lines.map((line) => ({
    ...line,
    halo: !blockers.some((blocker) => coversBox(blocker, line)),
  }));
}

/**
 * Коробочка всего блока выше строк текста: её не склеиваем с линиями,
 * иначе якорь уезжает к началу абзаца.
 */
export function withoutBlockRect(rects: readonly Box[]): Box[] {
  if (rects.length < 2) return [...rects];
  const shortest = Math.min(...rects.map((rect) => rect.height));
  if (shortest <= 0) return [...rects];
  const lines = rects.filter((rect) => rect.height <= shortest * 2);
  return lines.length ? lines : [...rects];
}

/**
 * Значки, попавшие в одну точку, разъезжаются вниз. Первый остаётся
 * на строке, следующий начинается после его высоты и зазора.
 * Одинаковая высота сохраняет порядок входа.
 */
export function spreadStackedTops<T extends { top: number }>(
  items: readonly T[],
  height: number,
  gap: number
): T[] {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const placed: T[] = [];
  let nextTop = Number.NEGATIVE_INFINITY;
  for (const item of sorted) {
    const top = Math.max(item.top, nextTop);
    placed.push({ ...item, top });
    nextTop = top + height + gap;
  }
  return placed;
}

/**
 * Попап сразу над видимой частью выделения. Горизонталь — от начала
 * этой части, но не дальше колонки редактора. Если над ней нет места
 * во вьюпорте, попап встаёт под видимой частью. Текст за краем окна
 * якорем не становится.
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
  const frame = intersectBox(scrollport, viewport);
  if (!frame) return null;
  const visible = lines
    .map((line) => intersectBox(line, frame))
    .filter((line): line is Box => line !== null);
  const first = visible[0];
  const last = visible[visible.length - 1];
  if (!first || !last) return null;

  const minLeft = column.left;
  const maxLeft = column.right - popup.width;
  const left =
    maxLeft >= minLeft
      ? Math.min(Math.max(first.left, minLeft), maxLeft)
      : minLeft;

  const aboveTop = first.top - gap - popup.height;
  if (aboveTop >= viewport.top) {
    return { left, top: aboveTop, side: "above" };
  }
  return { left, top: last.bottom + gap, side: "below" };
}
