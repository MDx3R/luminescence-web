"use client";

import type { Editor } from "@tiptap/core";
import { type RefObject, useLayoutEffect, useState } from "react";

import {
  boxOf,
  mergeLineRects,
  overlapsBox,
  placeAnchoredPopup,
  type Box,
} from "@/features/documents/editor/line-geometry";

export type AnchorRange = { from: number; to: number };

/** Клиентские коробочки диапазона. Пустые обрывки строк отбрасываются. */
export function rangeClientRects(editor: Editor, range: AnchorRange): Box[] {
  if (editor.isDestroyed) return [];
  try {
    const start = editor.view.domAtPos(range.from);
    const end = editor.view.domAtPos(range.to);
    const domRange = document.createRange();
    domRange.setStart(start.node, start.offset);
    domRange.setEnd(end.node, end.offset);
    return mergeLineRects(Array.from(domRange.getClientRects()));
  } catch {
    return [];
  }
}

function elementBox(element: HTMLElement): Box {
  return boxOf(element.getBoundingClientRect());
}

/**
 * Позиция попапа у живого выделения. На скролл и resize считается заново,
 * колесо документа не перехватывается.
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
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      scroll?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [article, editor, from, popup, scrollRef, to]);

  return from === undefined ? null : place;
}

/** Подсветка выделения по строкам, без коробочек поверх отдельных слов. */
export function selectionLineRects(editor: Editor, range: AnchorRange): Box[] {
  const blockers = agentChangeBoxes(editor);
  return rangeClientRects(editor, range).filter(
    (rect) => !blockers.some((blocker) => overlapsBox(rect, blocker))
  );
}

function agentChangeBoxes(editor: Editor): Box[] {
  if (editor.isDestroyed) return [];
  return Array.from(editor.view.dom.querySelectorAll(".agent-change")).flatMap(
    (node) => (node instanceof HTMLElement ? [elementBox(node)] : [])
  );
}
