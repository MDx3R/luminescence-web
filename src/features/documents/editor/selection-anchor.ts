"use client";

import type { Editor } from "@tiptap/core";
import { type RefObject, useLayoutEffect, useState } from "react";

import {
  boxOf,
  keepLineHighlights,
  mergeLineRects,
  placeAnchoredPopup,
  withoutBlockRect,
  type Box,
  type LineHighlight,
} from "@/features/documents/editor/line-geometry";

export type AnchorRange = { from: number; to: number };

/**
 * Клиентские коробочки самого выделения, а не абзаца вокруг него.
 * Сторона позиции заходит в текст, пустые обрывки и коробочка
 * всего блока отбрасываются.
 */
export function rangeClientRects(editor: Editor, range: AnchorRange): Box[] {
  if (editor.isDestroyed) return [];
  try {
    const start = editor.view.domAtPos(range.from, 1);
    const end = editor.view.domAtPos(range.to, -1);
    const domRange = document.createRange();
    domRange.setStart(start.node, start.offset);
    domRange.setEnd(end.node, end.offset);
    const raw = Array.from(domRange.getClientRects())
      .map(boxOf)
      .filter((rect) => rect.width >= 1 && rect.height >= 1);
    return mergeLineRects(withoutBlockRect(raw));
  } catch {
    return [];
  }
}

function elementBox(element: HTMLElement): Box {
  return boxOf(element.getBoundingClientRect());
}

/**
 * Позиция попапа над видимой частью выделения. На скролл и resize
 * считается заново, колесо документа не перехватывается.
 */
export function useAnchoredPopupPosition(
  editor: Editor,
  article: RefObject<HTMLElement | null>,
  scrollRef: RefObject<HTMLElement | null>,
  range: AnchorRange | null,
  popup: RefObject<HTMLElement | null>
): { left: number; top: number } | null {
  const [place, setPlace] = useState<{ left: number; top: number } | null>(
    null
  );
  const from = range?.from;
  const to = range?.to;

  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    function measure() {
      const column = article.current;
      const popupEl = popup.current;
      if (!column || !popupEl || from === undefined || to === undefined) {
        setPlace(null);
        return;
      }
      const lines = rangeClientRects(editor, { from, to });
      const next = placeAnchoredPopup({
        lines,
        scrollport: elementBox(scroll ?? column),
        column: elementBox(column),
        popup: {
          width: popupEl.offsetWidth,
          height: popupEl.offsetHeight,
        },
        viewport: boxOf({
          left: 0,
          top: 0,
          right: window.innerWidth,
          bottom: window.innerHeight,
        }),
      });
      setPlace((prev) =>
        prev && next && prev.left === next.left && prev.top === next.top
          ? prev
          : next
      );
    }
    measure();
    const popupEl = popup.current;
    const observer =
      popupEl && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    if (popupEl) observer?.observe(popupEl);
    scroll?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("scroll", measure, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      scroll?.removeEventListener("scroll", measure);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [article, editor, from, popup, scrollRef, to]);

  return from === undefined ? null : place;
}

/**
 * Подсветка выделения по строкам. Пересечение с правкой агента строку
 * не выбрасывает; ореол гаснет только если прямоугольник целиком на правке.
 */
export function selectionLineRects(
  editor: Editor,
  range: AnchorRange
): LineHighlight[] {
  return keepLineHighlights(
    rangeClientRects(editor, range),
    agentChangeBoxes(editor)
  );
}

function agentChangeBoxes(editor: Editor): Box[] {
  if (editor.isDestroyed) return [];
  return Array.from(editor.view.dom.querySelectorAll(".agent-change")).flatMap(
    (node) => (node instanceof HTMLElement ? [elementBox(node)] : [])
  );
}
