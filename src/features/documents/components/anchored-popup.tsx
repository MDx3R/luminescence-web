"use client";

import type { Editor } from "@tiptap/core";
import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { useAnchoredPopupPosition } from "@/features/documents/editor/selection-anchor";
import type { AnchorRange } from "@/features/documents/editor/selection-anchor";
import { cn } from "@/lib/utils";

/**
 * Попап в document.body, position: fixed, сразу над видимой частью выделения.
 * В поток колонки не входит и прокрутку документа не блокирует.
 */
export function AnchoredPopup({
  editor,
  article,
  scrollRef,
  range,
  label,
  className,
  onClose,
  dismissOnPointerDown = true,
  children,
}: {
  editor: Editor;
  article: RefObject<HTMLElement | null>;
  scrollRef: RefObject<HTMLElement | null>;
  range: AnchorRange;
  label: string;
  className?: string;
  onClose: () => void;
  /** Клик мимо закрывает окно. Escape закрывает в любом случае. */
  dismissOnPointerDown?: boolean;
  children: ReactNode;
}) {
  const popupRef = useRef<HTMLDivElement>(null);
  const place = useAnchoredPopupPosition(
    editor,
    article,
    scrollRef,
    range,
    popupRef
  );

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!dismissOnPointerDown) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (popupRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-editor-chrome]")) {
        return;
      }
      onClose();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dismissOnPointerDown, onClose]);

  return createPortal(
    <div
      ref={popupRef}
      role="dialog"
      data-anchored-popup=""
      aria-label={label}
      style={{
        position: "fixed",
        left: place?.left ?? 0,
        top: place?.top ?? 0,
        visibility: place ? "visible" : "hidden",
      }}
      className={cn("z-popover", className)}
    >
      {children}
    </div>,
    document.body
  );
}
